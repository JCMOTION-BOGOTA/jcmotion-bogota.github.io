/* Brasa Mayor · conexión en vivo (demo de JC Motion)
   Todos los celulares comparten el mismo estado en Supabase:
   la mesa pide en su celular y la app del dueño lo ve al instante.
   - get() lee (al instante, desde lo último que se supo)
   - set() guarda: si otro celular guardó antes, se mezclan los cambios de los dos
   - on() avisa cuando algo cambió en cualquier celular
   - ready(fn) corre fn cuando ya llegó el estado del servidor
   Si no hay internet, sigue funcionando en este celular y se sincroniza al volver. */
(function(){
 const URL='https://lxfgrcqcprmiamnzgaob.supabase.co',PK='sb_publishable_yhcg4S3vNKsLTMPeUpSuxQ_PI_jjlpl',KEY='brasa-mayor-v1',CK='brasa-live-'+KEY;
 const H={apikey:PK,'Content-Type':'application/json'};
 const pin=()=>{try{return localStorage.getItem('jcpin-'+KEY)||null}catch(e){return null}};
 const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
 const ch={},readyFns=[];let isReady=false;
 // lo último confirmado por el servidor (base) y lo que ve este celular (latest)
 let base={},ver=0,latest={},dirty=false,busy=false;
 try{const c=JSON.parse(localStorage.getItem(CK)||'null');if(c&&c.val){base=c.val;ver=c.ver||0;latest=clone(c.pend||c.val);dirty=!!c.pend}}catch(e){}
 const keep=()=>{try{localStorage.setItem(CK,JSON.stringify({val:base,ver,pend:dirty?latest:null}))}catch(e){}};
 let bc=null;try{bc=new BroadcastChannel('brasa-live')}catch(e){}
 const fire=k=>(ch[k]||[]).forEach(f=>{try{f()}catch(e){console.error(e)}});

 /* ---------- mezcla de tres vías: lo que cambió aquí + lo que cambió allá ---------- */
 const eq=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
 const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const byId=a=>Array.isArray(a)&&a.length>0&&a.every(x=>isObj(x)&&x.id!=null);
 const prim=a=>Array.isArray(a)&&a.every(x=>x===null||typeof x!=='object');
 function merge(b,l,r){
  if(eq(l,b))return clone(r);
  if(eq(r,b)||r===undefined)return clone(l);
  if(isObj(l)&&isObj(r)){b=isObj(b)?b:{};const o={};
   new Set([...Object.keys(l),...Object.keys(r)]).forEach(k=>{
    const inB=k in b,inL=k in l,inR=k in r;
    if(!inL&&inB){if(inR&&!eq(r[k],b[k]))o[k]=clone(r[k]);return}   // lo borré aquí
    if(!inR&&inB){if(inL&&!eq(l[k],b[k]))o[k]=clone(l[k]);return}   // lo borraron allá
    const v=merge(b[k],l[k],r[k]);if(v!==undefined)o[k]=v});
   return o}
  if(Array.isArray(l)&&Array.isArray(r)&&(byId(l)||byId(r))&&(!l.length||byId(l))&&(!r.length||byId(r))){
   const B=new Map((Array.isArray(b)?b:[]).filter(x=>isObj(x)&&x.id!=null).map(x=>[x.id,x])),L=new Map(l.map(x=>[x.id,x])),R=new Map(r.map(x=>[x.id,x]));
   const out=[],seen=new Set(),take=id=>{if(seen.has(id))return;seen.add(id);
    const inB=B.has(id),inL=L.has(id),inR=R.has(id);
    if(inB&&!inL){if(inR&&!eq(R.get(id),B.get(id)))out.push(clone(R.get(id)));return}
    if(inB&&!inR){if(inL&&!eq(L.get(id),B.get(id)))out.push(clone(L.get(id)));return}
    if(inL&&inR)out.push(merge(B.get(id),L.get(id),R.get(id)));else out.push(clone(inL?L.get(id):R.get(id)))};
   // lo nuevo de aquí que no estaba antes va primero (las listas van de lo más nuevo a lo más viejo)
   l.forEach(x=>{if(!B.has(x.id)&&!R.has(x.id))take(x.id)});
   r.forEach(x=>take(x.id));l.forEach(x=>take(x.id));
   return out}
  if(prim(l)&&prim(r)){const bs=new Set(Array.isArray(b)?b:[]),ls=new Set(l),rs=new Set(r);
   return [...r.filter(x=>!(bs.has(x)&&!ls.has(x))),...l.filter(x=>!bs.has(x)&&!rs.has(x))]}
  return clone(l)}  // cambió en los dos lados: gana este celular

 /* ---------- servidor ---------- */
 const api=(path,opt)=>fetch(URL+path,Object.assign({headers:H,cache:'no-store'},opt||{})).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
 /* el servidor solo le entrega los datos completos al dueño (con su clave); a las mesas les llegan sin celulares ni direcciones */
 const pull=()=>api('/rest/v1/rpc/demo_state_get',{method:'POST',body:JSON.stringify({k:KEY,pin:pin()})}).then(r=>({val:r.val||{},ver:r.ver||0}));
 const push=(v,expected)=>api('/rest/v1/rpc/demo_state_set',{method:'POST',body:JSON.stringify({k:KEY,v,expected,pin:pin()})});

 function adopt(row){ // llegó algo más nuevo del servidor
  if(row.ver<ver)return false;
  if(dirty){latest=merge(base,latest,row.val)}else latest=clone(row.val);
  base=clone(row.val);ver=row.ver;keep();return true}

 async function flush(){
  if(busy||!dirty)return;busy=true;
  try{
   for(let i=0;i<6&&dirty;i++){
    const send=clone(latest),n=await push(send,ver);
    if(n>0){base=send;ver=n;if(eq(latest,send))dirty=false;keep();status('ok');if(bc)bc.postMessage(KEY)}
    else{const row=await pull();adopt(row);fire(KEY);if(bc)bc.postMessage(KEY)}
   }
  }catch(e){status('off');setTimeout(flush,4000)}
  busy=false;if(dirty)setTimeout(flush,50)}

 async function sync(why){
  try{const row=await pull();if(why==='clave')ver=0;if(!isReady||row.ver!==ver){if(adopt(row)&&isReady)fire(KEY)}status('ok');return true}
  catch(e){status('off');return false}}

 /* ---------- tiempo real ---------- */
 let rt=null,rtOk=false;
 function realtime(){
  if(!window.supabase||rt)return;
  try{
   const c=window.supabase.createClient(URL,PK,{auth:{persistSession:false}});
   rt=c.channel('jc-'+KEY).on('broadcast',{event:'cambio'},p=>{const n=(p&&p.payload)||{};if(!(n.ver<=ver))sync('rt')})
    .subscribe(s=>{rtOk=s==='SUBSCRIBED';if(rtOk)sync('sub')});
  }catch(e){}}
 function loadLib(){if(window.supabase){realtime();return}const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js';s.onload=realtime;document.head.appendChild(s)}

 /* ---------- estado de conexión (para la página) ---------- */
 let st='';const stFns=[];function status(s){if(s!==st){st=s;stFns.forEach(f=>{try{f(s)}catch(e){}})}}

 /* ---------- arranque ---------- */
 (async()=>{
  for(let i=0;i<3&&!(await sync('start'));i++)await new Promise(r=>setTimeout(r,1200));
  isReady=true;readyFns.splice(0).forEach(f=>{try{f()}catch(e){console.error(e)}});
  fire(KEY);if(dirty)flush();loadLib();
 })();
 // al volver a la app (iPhone la pausa), traer lo último
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync('vis');if(rt&&!rtOk){try{rt.subscribe()}catch(e){}}}});
 addEventListener('online',()=>{sync('on');flush()});
 // por si el tiempo real se cae: revisar cada 6 s mientras la pantalla está prendida
 setInterval(()=>{if(!document.hidden&&!rtOk)sync('poll')},6000);
 if(bc)bc.onmessage=()=>sync('bc');
 addEventListener('jc-clave-ok',e=>{if(e.detail===KEY)sync('clave')});
 /* datos de un solo cliente por su celular (para sus sellos), sin ver la lista completa */
 const mapa=(m,clave)=>api('/rest/v1/rpc/jc_mapa',{method:'POST',body:JSON.stringify({k:KEY,mapa:m,clave})});

 function get(key,def){if(key!==KEY){try{const v=localStorage.getItem(key);if(v!=null)return JSON.parse(v)}catch(e){}return def}return clone(latest)||def}
 function set(key,val){if(key!==KEY){try{localStorage.setItem(key,JSON.stringify(val))}catch(e){}return}
  latest=clone(val);dirty=true;keep();if(isReady)flush()}
 function on(key,cb){(ch[key]=ch[key]||[]).push(cb)}
 function ready(fn){if(isReady)fn();else readyFns.push(fn)}
 function onStatus(fn){stFns.push(fn);if(st)fn(st)}
 window.BrasaStore={get,set,on,ready,onStatus,mapa,pin,KEY,URL,PK,_merge:merge};
})();
