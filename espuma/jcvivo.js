/* JC Motion · conexión en vivo con la base de datos (Supabase).
   Todos los celulares comparten el mismo estado del negocio: el cliente pide en su
   celular y la app del dueño lo ve al instante. Misma base que Brasa Mayor, cada
   negocio en su propia fila (KEY).
   - get()      lee al instante (lo último que se supo, guardado también en el celular)
   - set(v)     guarda: si otro celular guardó antes, se mezclan los cambios de los dos
   - on(fn)     avisa cuando algo cambió en cualquier celular
   - ready(fn)  corre fn cuando ya llegó el estado del servidor
   - atomico(fn) cambio que no se puede mezclar (ej. apartar una hora): lee lo último
                 del servidor, fn(estado) devuelve false si ya no se puede, y solo guarda
                 si nadie escribió en el medio. Devuelve una promesa con true o false.
   Si no hay internet, sigue funcionando en este celular y se sincroniza al volver. */
window.JCVivo = function (KEY) {
 const URL='https://lxfgrcqcprmiamnzgaob.supabase.co',PK='sb_publishable_yhcg4S3vNKsLTMPeUpSuxQ_PI_jjlpl',CK='jcvivo-'+KEY;
 const H={apikey:PK,'Content-Type':'application/json'},PIN='jcpin-'+KEY;
 const pin=()=>{try{return localStorage.getItem(PIN)||null}catch(e){return null}};
 let dueno=false;
 const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
 const fns=[],readyFns=[],stFns=[];let isReady=false;
 let base={},ver=0,latest={},dirty=false,busy=false,tuvoCache=false;
 try{const c=JSON.parse(localStorage.getItem(CK)||'null');if(c&&c.val){base=c.val;ver=c.ver||0;latest=clone(c.pend||c.val);dirty=!!c.pend;tuvoCache=ver>0}}catch(e){}
 const keep=()=>{try{localStorage.setItem(CK,JSON.stringify({val:base,ver,pend:dirty?latest:null}))}catch(e){}};
 let bc=null;try{bc=new BroadcastChannel(CK)}catch(e){}
 const fire=()=>fns.forEach(f=>{try{f()}catch(e){console.error(e)}});

 /* mezcla de tres vías: lo que cambió aquí + lo que cambió allá (lo nuevo de aquí va al final de las listas) */
 const eq=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
 const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const byId=a=>Array.isArray(a)&&a.length>0&&a.every(x=>isObj(x)&&x.id!=null);
 const prim=a=>Array.isArray(a)&&a.every(x=>x===null||typeof x!=='object');
 function merge(b,l,r){
  if(eq(l,b))return clone(r);
  if(eq(r,b)||r===undefined)return clone(l);
  if(isObj(l)&&isObj(r)){b=isObj(b)?b:{};const o={};
   new Set([...Object.keys(r),...Object.keys(l)]).forEach(k=>{
    const inB=k in b,inL=k in l,inR=k in r;
    if(!inL&&inB){if(inR&&!eq(r[k],b[k]))o[k]=clone(r[k]);return}
    if(!inR&&inB){if(inL&&!eq(l[k],b[k]))o[k]=clone(l[k]);return}
    const v=merge(b[k],l[k],r[k]);if(v!==undefined)o[k]=v});
   return o}
  if(Array.isArray(l)&&Array.isArray(r)&&(byId(l)||byId(r))&&(!l.length||byId(l))&&(!r.length||byId(r))){
   const B=new Map((Array.isArray(b)?b:[]).filter(x=>isObj(x)&&x.id!=null).map(x=>[x.id,x])),L=new Map(l.map(x=>[x.id,x])),R=new Map(r.map(x=>[x.id,x]));
   const out=[],seen=new Set(),take=id=>{if(seen.has(id))return;seen.add(id);
    const inB=B.has(id),inL=L.has(id),inR=R.has(id);
    if(inB&&!inL){if(inR&&!eq(R.get(id),B.get(id)))out.push(clone(R.get(id)));return}
    if(inB&&!inR){if(inL&&!eq(L.get(id),B.get(id)))out.push(clone(L.get(id)));return}
    if(inL&&inR)out.push(merge(B.get(id),L.get(id),R.get(id)));else out.push(clone(inL?L.get(id):R.get(id)))};
   r.forEach(x=>take(x.id));l.forEach(x=>take(x.id));
   return out}
  if(prim(l)&&prim(r)){const bs=new Set(Array.isArray(b)?b:[]),ls=new Set(l),rs=new Set(r);
   return [...r.filter(x=>!(bs.has(x)&&!ls.has(x))),...l.filter(x=>!bs.has(x)&&!rs.has(x))]}
  if(typeof l==='number'&&typeof r==='number'&&typeof b==='number')return r+(l-b); // contadores (ej. inventario): se suman los dos cambios
  return clone(l)}

 const api=(path,opt)=>fetch(URL+path,Object.assign({headers:H,cache:'no-store'},opt||{})).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
 /* el servidor solo le entrega los datos completos al dueño (con su clave); al resto le llegan sin celulares ni direcciones */
 const pull=()=>api('/rest/v1/rpc/demo_state_get',{method:'POST',body:JSON.stringify({k:KEY,pin:pin()})}).then(r=>{dueno=!!r.dueno;return {val:r.val||{},ver:r.ver||0}});
 const push=(v,expected)=>api('/rest/v1/rpc/demo_state_set',{method:'POST',body:JSON.stringify({k:KEY,v,expected,pin:pin()})});
 const rpc=(f,b)=>api('/rest/v1/rpc/'+f,{method:'POST',body:JSON.stringify(b)});

 function adopt(row){
  if(row.ver<ver)return false;
  if(dirty){latest=merge(base,latest,row.val)}else latest=clone(row.val);
  base=clone(row.val);ver=row.ver;keep();return true}

 async function flush(){
  if(busy||!dirty||!isReady)return;busy=true;
  try{
   for(let i=0;i<6&&dirty;i++){
    const send=clone(latest),n=await push(send,ver);
    if(n>0){base=send;ver=n;if(eq(latest,send))dirty=false;keep();status('ok');if(bc)bc.postMessage(1)}
    else{const row=await pull();adopt(row);fire();if(bc)bc.postMessage(1)}
   }
  }catch(e){status('off');setTimeout(flush,4000)}
  busy=false;if(dirty)setTimeout(flush,50)}

 async function sync(forzar){
  try{const row=await pull();if(forzar){ver=0}if(!isReady||row.ver!==ver){if(adopt(row)&&isReady)fire()}status('ok');return true}
  catch(e){status('off');return false}}

 async function atomico(fn){
  for(let i=0;i<8;i++){
   const row=await pull(),val=clone(row.val);
   if(fn(val)===false){adopt(row);fire();return false}
   const n=await push(val,row.ver);
   if(n>0){adopt({val,ver:n});status('ok');fire();if(bc)bc.postMessage(1);if(dirty)flush();return true}
  }
  throw new Error('ocupado')}

 let rt=null,rtOk=false;
 function realtime(){
  if(!window.supabase||rt)return;
  try{
   const c=window.supabase.createClient(URL,PK,{auth:{persistSession:false}});
   rt=c.channel('jc-'+KEY).on('broadcast',{event:'cambio'},p=>{const n=(p&&p.payload)||{};if(!(n.ver<=ver))sync()})
    .subscribe(s=>{rtOk=s==='SUBSCRIBED';if(rtOk)sync()});
  }catch(e){}}
 function loadLib(){if(window.supabase){realtime();return}const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js';s.onload=realtime;document.head.appendChild(s)}

 let st='';function status(s){if(s!==st){st=s;stFns.forEach(f=>{try{f(s)}catch(e){}})}}

 (async()=>{
  for(let i=0;i<3&&!(await sync());i++)await new Promise(r=>setTimeout(r,1200));
  isReady=true;readyFns.splice(0).forEach(f=>{try{f()}catch(e){console.error(e)}});
  fire();if(dirty)flush();loadLib();
 })();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync();if(rt&&!rtOk){try{rt.subscribe()}catch(e){}}}});
 addEventListener('online',()=>{sync();flush()});
 setInterval(()=>{if(!document.hidden&&!rtOk)sync()},6000);
 if(bc)bc.onmessage=()=>sync();
 addEventListener('jc-clave-ok',e=>{if(e.detail===KEY)sync(true)});

 return {
  get:()=>clone(latest),
  set:v=>{latest=clone(v);dirty=true;keep();if(isReady)flush()},
  on:f=>fns.push(f),
  ready:f=>{if(isReady)f();else readyFns.push(f)},
  listo:()=>isReady,
  tuvoCache:()=>tuvoCache,
  onStatus:f=>{stFns.push(f);if(st)f(st)},
  atomico,KEY,URL,PK,_merge:merge,
  esDueno:()=>dueno,
  buscar:(lista,cel)=>rpc('jc_buscar_cel',{k:KEY,lista,cel}),
  mapa:(m,clave)=>rpc('jc_mapa',{k:KEY,mapa:m,clave})
 };
};
