/* JC Motion · Inventario inteligente (demo Brasa Mayor)
   - Foto de la factura: la IA lee producto, cantidad y precio; el dueño confirma y la bodega sube.
     En esta demo la lectura es simulada con una factura de ejemplo (la IA real se conecta después).
   - Receta de cada plato (cuánta carne, cuántas rodajas de tomate...): cada venta descuenta sola.
   - Semáforo por ingrediente, "te alcanza para N platos" y pedido al proveedor por WhatsApp.
   - Costo y margen de cada plato con los precios de la última factura.
   Todo vive en S.ag.bod (versión 2) dentro del estado del negocio. API: window.JCInv */
(function(){
const I={};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cop=n=>'$'+Math.round(n||0).toLocaleString('es-CO');
const r2=n=>Math.round(n*1000)/1000;
const qf=n=>(Math.round(n*100)/100).toLocaleString('es-CO',{maximumFractionDigits:2});
const num=v=>{const n=parseFloat(String(v==null?'':v).replace(/\s/g,'').replace(/\.(?=\d{3}\b)/g,'').replace(',','.'));return isFinite(n)?n:NaN};
const val=id=>{const e=document.getElementById(id);return e?e.value:''};
const NEG=()=>(window.JCAgentes&&JCAgentes.cfg&&JCAgentes.cfg.negocio)||'Brasa Mayor';
const PROV_TEL='573203101817';

/* ---------- arranque (valores de ejemplo, se usan una sola vez) ----------
   [clave, nombre, unidad, grupo, precio de compra por unidad, bodega llena, hoy, avisar en, porción] */
const ING=[
 ['res','Carne de res','kg','Carnes',32000,40,15,8],
 ['pollo','Pechuga de pollo','kg','Carnes',14000,30,18,6],
 ['cerdo','Cerdo y costilla','kg','Carnes',22000,25,9,5],
 ['chorizo','Chorizo santarrosano','und','Carnes',2500,60,20,12],
 ['tocineta','Tocineta','kg','Carnes',38000,5,.6,.8,['tira',18]],
 ['pan','Pan de hamburguesa','und','Panadería',1200,60,9,12],
 ['arepa','Arepas','und','Panadería',600,120,85,30],
 ['queso','Queso cheddar','kg','Lácteos',30000,4,2.2,.6,['tajada',24]],
 ['huevo','Huevos','und','Lácteos',600,90,52,20],
 ['tomate','Tomate','kg','Verduras',4500,15,9,3,['rodaja',24]],
 ['cebolla','Cebolla morada','kg','Verduras',4000,10,3.4,2,['rodaja',30]],
 ['lechuga','Lechuga','kg','Verduras',6000,6,3,1,['hoja',40]],
 ['aguacate','Aguacate','und','Verduras',3000,40,13,8,['mitad',2]],
 ['platano','Plátano maduro','und','Verduras',1200,60,34,15],
 ['papa','Papa pastusa','kg','Verduras',2200,50,30,10],
 ['criolla','Papa criolla','kg','Verduras',3500,20,11,5],
 ['arroz','Arroz','kg','Despensa',4200,50,28,10],
 ['frijol','Fríjol','kg','Despensa',8000,20,8,5]];
/* porciones: una libra = 500 g. Q.x(n) = n porciones de x en kilos */
const LB=.5,Q={tom:n=>r3(n*LB/24),ceb:n=>r3(n*LB/30),lec:n=>r3(n*LB/40),toc:n=>r3(n*LB/18),qso:n=>r3(n*LB/24)};
function r3(n){return Math.round(n*10000)/10000}
const REC={
 c1:{res:.3,criolla:.15,arepa:1},
 c2:{res:.35,papa:.25,tomate:Q.tom(2),lechuga:Q.lec(2)},
 c3:{cerdo:.5,papa:.2},
 c4:{pollo:.35,arroz:.12,platano:1,tomate:Q.tom(2),lechuga:Q.lec(2)},
 c5:{res:.4,cerdo:.3,pollo:.3,chorizo:2,criolla:.4,arepa:4,aguacate:1},
 a1:{res:.2,arroz:.15,frijol:.08,tomate:Q.tom(2),lechuga:Q.lec(2)},
 a2:{res:.25,arroz:.15,frijol:.08,platano:1},
 t1:{res:.15,cerdo:.2,chorizo:1,frijol:.15,arroz:.15,huevo:1,platano:1,aguacate:.5,arepa:1},
 t2:{pollo:.25,papa:.3,criolla:.15,arroz:.1,aguacate:.5},
 t3:{res:.3,papa:.2,arroz:.15,tomate:Q.tom(2),cebolla:Q.ceb(2)},
 e1:{chorizo:2,arepa:2},
 e2:{platano:2,tomate:Q.tom(3),cebolla:Q.ceb(2)},
 e3:{res:.1,papa:.1},
 'arma:burger:res':{pan:1,res:.2,tomate:Q.tom(2),cebolla:Q.ceb(2),lechuga:Q.lec(2)},
 'arma:burger:pollo':{pan:1,pollo:.2,tomate:Q.tom(2),cebolla:Q.ceb(2),lechuga:Q.lec(2)},
 'arma:burger:cerdo':{pan:1,cerdo:.15,chorizo:1,tomate:Q.tom(2),cebolla:Q.ceb(2),lechuga:Q.lec(2)},
 'arma:burger:doble':{pan:1,res:.4,queso:Q.qso(1),tomate:Q.tom(2),cebolla:Q.ceb(2),lechuga:Q.lec(2)},
 'arma:carne:churrasco':{res:.35},
 'arma:carne:costillas':{cerdo:.5},
 'x:queso':{queso:Q.qso(1)},'x:tocineta':{tocineta:Q.toc(2)},'x:huevo':{huevo:1},'x:maduro':{platano:.5},'x:aguacate':{aguacate:.5},
 'x:combo':{papa:.25},'x:arepa':{arepa:1},'x:papasalada':{papa:.2},'x:papafrancesa':{papa:.25},'x:ensalada':{tomate:Q.tom(2),lechuga:Q.lec(2)}};
/* arma tu plato: precios y nombres como en la carta */
const ARMA=[['arma:burger:res','Hamburguesa de res',22900],['arma:burger:pollo','Hamburguesa de pollo',19900],['arma:burger:cerdo','Hamburguesa de cerdo y chorizo',21900],['arma:burger:doble','Hamburguesa doble carne',29900],['arma:carne:churrasco','Churrasco armado',34900],['arma:carne:costillas','Costillas armadas',32900]];
const EXTRAS=[['x:queso','Queso cheddar',3000],['x:tocineta','Tocineta',4000],['x:huevo','Huevo frito',2500],['x:maduro','Maduro',3000],['x:aguacate','Aguacate',4000],['x:combo','Combo papas a la francesa',9000],['x:arepa','Arepa',3000],['x:papasalada','Papa salada',4000],['x:papafrancesa','Papa francesa',6000],['x:ensalada','Ensalada',5000]];
const BASEN={'Res a la brasa':'res','Pollo a la brasa':'pollo','Cerdo y chorizo':'cerdo','Doble carne de res':'doble'};
const XN={'queso cheddar':'x:queso','tocineta':'x:tocineta','huevo frito':'x:huevo','maduro':'x:maduro','aguacate':'x:aguacate','arepa':'x:arepa','papa salada':'x:papasalada','papa francesa':'x:papafrancesa','ensalada':'x:ensalada'};
const VEG={'tomate':'tomate','cebolla morada':'cebolla','lechuga':'lechuga'};

/* ---------- factura de ejemplo (lo que "lee" la IA en la demo) ---------- */
const FACT={prov:'Cárnicos La Sabana',no:'FE-20418',lines:[
 {t:'CARNE RES PUNTA ANCA KG',q:12,u:'KG',pu:34900,k:'res',f:1},
 {t:'PECHUGA POLLO S/HUESO KG',q:8,u:'KG',pu:14500,k:'pollo',f:1},
 {t:'TOCINETA AHUMADA 1 KG',q:2,u:'UND',pu:38000,k:'tocineta',f:1},
 {t:'PAN HAMBURGUESA AJONJOLÍ X12',q:4,u:'PAQ',pu:13200,k:'pan',f:12},
 {t:'QUESO CHEDDAR TAJADO 500 G',q:2,u:'UND',pu:14500,k:'queso',f:.5,dud:true},
 {t:'CHORIZO SANTARROSANO X10',q:3,u:'PAQ',pu:26000,k:'chorizo',f:10}]};
const factTotal=()=>FACT.lines.reduce((s,l)=>s+l.q*l.pu,0);

/* ---------- estado ---------- */
I.bod=S=>{S.ag=S.ag||{};const g=S.ag;
 if(!g.bod||g.bod.v!==3){const now=Date.now(),old=g.bod||{};
  g.bod={v:3,items:ING.map(([k,n,u,cat,cost,full,hoy,min,por])=>({id:k,k,n,u,cat,cost,cost0:0,full,base:window.BM_REAL?full:hoy,at:now,min,por:por?mkPor(u,por[0],por[1]):null})),
   rec:JSON.parse(JSON.stringify(REC)),compras:[],alerts:null,counted:false,
   prov:Object.assign({n:'Proveedor',tel:PROV_TEL},old.prov&&old.prov.tel?{n:old.prov.n||'Proveedor',tel:old.prov.tel}:{},{st:'',at:0,list:[]})}}
 const b=g.bod;b.items=b.items||[];b.rec=b.rec||{};b.compras=b.compras||[];b.prov=b.prov||{n:'Proveedor',tel:PROV_TEL,st:'',at:0,list:[]};return b};
const mkPor=(u,n,y)=>({n,y,q:r3((u==='kg'?LB:1)/y)});
const PORS=['rodaja','tira','tajada','hoja','porción','mitad','presa','cucharada'];
const baseTxt=u=>u==='kg'?'1 libra (500 g)':u==='lt'?'1 litro':'1 unidad';
const porHint=(u,n,y)=>{if(!n||!(y>0))return u==='kg'?'En las recetas se pone en gramos.':u==='lt'?'En las recetas se pone en mililitros.':'En las recetas se pone en unidades.';const q=(u==='kg'?LB:1)/y;return `1 ${n} ≈ ${u==='kg'?Math.round(q*1000)+' g':u==='lt'?Math.round(q*1000)+' ml':qf(Math.round(q*100)/100)+' de unidad'}. En las recetas se pone en ${pl(2,n)}.`};
const item=(b,k)=>b.items.find(x=>x.k===k);
/* receta de una línea de pedido (incluye lo que el cliente armó) */
const recOfItem=(b,i)=>{if(b.rec[i.id])return b.rec[i.id];const n=String(i.n||''),l=i.l||[];let r=null;
 const m=n.match(/^Hamburguesa armada · (.+)$/);
 if(m){r=Object.assign({},b.rec['arma:burger:'+(BASEN[m[1]]||'res')]||{});
  l.forEach(t=>{const s=String(t);if(/^SIN /i.test(s)){const v=VEG[s.slice(4).trim().toLowerCase()];if(v)delete r[v]}else if(/^COMBO/i.test(s))add(r,b.rec['x:combo']);else if(s.startsWith('+ '))add(r,b.rec[XN[s.slice(2).trim().toLowerCase()]])})}
 else if(/ armado$/.test(n)){r=Object.assign({},b.rec[/^Costillas/i.test(n)?'arma:carne:costillas':'arma:carne:churrasco']||{});l.forEach(t=>{const s=String(t);if(s.startsWith('+ '))add(r,b.rec[XN[s.slice(2).trim().toLowerCase()]])})}
 return r};
const add=(r,x)=>{if(x)Object.keys(x).forEach(k=>r[k]=(r[k]||0)+x[k])};
I.stock=S=>{const b=I.bod(S),os=[...(S.orders||[]),...(S.domis||[])],ev=[];
 os.forEach(o=>{const t=+o.id||0;(o.items||[]).forEach(i=>{const r=recOfItem(b,i);if(r)ev.push([t,r,i.q||1])})});
 return b.items.map(it=>{let used=0,buy=0;
  ev.forEach(([t,r,q])=>{if(t>it.at&&r[it.k])used+=r[it.k]*q});
  b.compras.forEach(c=>{if(c.at>it.at&&c.lines&&c.lines[it.k])buy+=c.lines[it.k]});
  const qty=Math.max(0,it.base+buy-used),full=it.full||Math.max(it.base,1),min=it.min||0;
  const sem=qty<=min?'r':qty<=min*2?'a':'v';
  return Object.assign({},it,{qty,full,min,used,lv:Math.min(1,qty/full),sem,bajo:sem==='r',pedir:sem!=='v',falta:Math.max(0,full-qty)})})};
/* platos que se pueden vender (carta sin bebidas + arma tu plato) */
const platos=()=>{const P=(window.BM_CARTA&&BM_CARTA.P)||[];return P.filter(p=>p[1]!=='bebida'&&p[1]!=='postre').map(p=>[p[0],p[2],p[4],p[1]]).concat(ARMA.map(a=>[a[0],a[1],a[2],'arma']))};
I.platosDe=(S,k)=>{const r=I.bod(S).rec;return Object.keys(r).filter(id=>!id.startsWith('arma:')&&!id.startsWith('x:')&&r[id][k])};
const costo=(b,r)=>Object.keys(r||{}).reduce((s,k)=>{const it=item(b,k);return s+(it?it.cost*r[k]:0)},0);
const alcanza=(r,st)=>{let n=Infinity,lim=null;Object.keys(r||{}).forEach(k=>{const s=st.find(x=>x.k===k);if(!s||!(r[k]>0))return;const c=Math.floor(s.qty/r[k]+1e-9);if(c<n){n=c;lim=s}});return {n:n===Infinity?null:n,lim}};
I.provList=S=>{const b=I.bod(S);if(b.prov.st==='enviado')return b.prov.list||[];
 return I.stock(S).filter(x=>x.pedir).map(x=>{let q=x.falta;q=x.u==='kg'?Math.ceil(q*2)/2:Math.ceil(q);return [x.k,q]}).filter(x=>x[1]>0)};
const nomK=(S,k)=>{const it=item(I.bod(S),k);return it?[it.n,it.u]:[k,'']};
I.nomK=nomK;I.qf=qf;
const waTxt=S=>{const b=I.bod(S),l=I.provList(S);return `Hola${b.prov.n&&b.prov.n!=='Proveedor'?' '+b.prov.n:''}, le escribo de ${NEG()}. Le hago el siguiente pedido:\n\n${l.map(([k,q])=>{const [n,u]=nomK(S,k);return `• ${n}: ${qf(q)} ${u}`}).join('\n')}\n\n¿Me confirma para cuándo llega? Gracias.`};
const waUrl=S=>`https://wa.me/${String(I.bod(S).prov.tel||PROV_TEL).replace(/\D/g,'')}?text=${encodeURIComponent(waTxt(S))}`;
const telTxt=t=>{const d=String(t||'').replace(/\D/g,'').replace(/^57(?=3\d{9}$)/,'');return d.length===10?`${d.slice(0,3)} ${d.slice(3,6)} ${d.slice(6)}`:d};

/* ---------- cómo se muestran las cantidades ---------- */
const fq=(q,u)=>u==='kg'?(q<1?`${Math.round(q*1000)} g`:`${qf(q)} kg`):u==='lt'?(q<1?`${Math.round(q*1000)} ml`:`${qf(q)} lt`):`${qf(q)} und`;
const pl=(n,w)=>n===1?w:/[aeiouáéó]$/.test(w)?w+'s':/ón$/.test(w)?w.slice(0,-2)+'ones':w+'es';
const fr=(q,it)=>{if(it&&it.por&&it.por.q>0){const n=Math.round(q/it.por.q*10)/10;return `${qf(n)} ${pl(n,it.por.n)}`}return fq(q,it?it.u:'')};
const perU=it=>it.u==='kg'?'kg':it.u==='lt'?'litro':'unidad';
const SEM={r:['Pide ya','#ff4d5e'],a:['Pide pronto','#ffb347'],v:['Bien','#3ecf6e']};
const mgC=p=>p>=.65?'v':p>=.5?'a':'r';
const IC={
 cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>',
 wa:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l1.9.9c.3.1.4.2.5.3.1.2.1.7-.1 1.2z"/></svg>',
 chef:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 14a4 4 0 1 1 1.5-7.7A4 4 0 0 1 16 6.3 4 4 0 1 1 17 14v5H7z"/><path d="M7 17h10"/></svg>',
 list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',
 doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 14l5-5 5 5"/></svg>',
 down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>'};
const X='<button class="x" data-close aria-label="Cerrar">×</button>';
const back=(a,t)=>`<button class="iv-back" data-aga="${a}">‹ ${t}</button>`;

/* ---------- vista principal (pestaña Inventario) ---------- */
I.view=S=>{const b=I.bod(S),st=I.stock(S),P=platos();
 const rojo=st.filter(x=>x.sem==='r'),amar=st.filter(x=>x.sem==='a'),verde=st.filter(x=>x.sem==='v');
 const valor=st.reduce((s,x)=>s+x.qty*x.cost,0),pl2=I.provList(S),sent=b.prov.st==='enviado';
 const alc=P.map(p=>{const r=b.rec[p[0]];const a=alcanza(r,st);return {id:p[0],n:p[1],a:a.n,lim:a.lim}}).filter(x=>x.a!=null).sort((x,y)=>x.a-y.a);
 const marg=P.map(p=>{const c=costo(b,b.rec[p[0]]);return {id:p[0],n:p[1],c,p:p[2],m:p[2]?1-c/p[2]:0}}).filter(x=>x.c>0);
 const best=marg.slice().sort((x,y)=>y.m-x.m)[0],worst=marg.slice().sort((x,y)=>x.m-y.m)[0];
 const al=b.alerts&&Date.now()-b.alerts.at<6*864e5?b.alerts:null;
 const PX=P.concat(EXTRAS.map(e=>[e[0],'Adicional de '+e[1].toLowerCase(),e[2],'x']));const row=x=>{const ps=PX.filter(p=>(b.rec[p[0]]||{})[x.k]).map(p=>[p[1],Math.floor(x.qty/b.rec[p[0]][x.k]+1e-9)]).sort((a,c)=>a[1]-c[1]);const top=ps[0];
  return `<button class="iv-row ${x.sem}" data-aga="iv-ing" data-k="${esc(x.k)}" aria-label="${esc(x.n)}: ${esc(fq(x.qty,x.u))}, ${SEM[x.sem][0]}"><i class="iv-dot"></i><span class="iv-n">${esc(x.n)}<small>${top?`${esc(short(top[0]))}: alcanza para ${top[1]}`:'Ningún plato lo usa todavía'}</small></span><span class="iv-q"><b>${esc(fq(x.qty,x.u))}</b><i><em style="width:${Math.max(3,x.lv*100)}%"></em></i></span></button>`};
 return `<h2 class="sec">Inventario<small>se descuenta solo con cada venta</small></h2>
 <section class="iv-hero"><div class="iv-glow"></div>
  <p class="iv-cap">Tu cocina hoy</p>
  <h3 class="iv-big">${rojo.length?`<em>${rojo.length}</em> ${pl(rojo.length,'cosa')} por pedir ya`:amar.length?`Todo bien, <em>${amar.length}</em> por pedir pronto`:'Tu bodega está <em>completa</em>'}</h3>
  <div class="iv-sem"><span class="r"><b>${rojo.length}</b>Pide ya</span><span class="a"><b>${amar.length}</b>Pronto</span><span class="v"><b>${verde.length}</b>Bien</span><span class="m"><b>${cop(valor)}</b>en bodega</span></div>
  <label class="iv-cta" for="ivFoto">${IC.cam}<span>Tomar foto de la factura<small>La IA lee productos, cantidades y precios</small></span></label>
  <input type="file" id="ivFoto" accept="image/*" capture="environment" class="iv-file">
  <button class="iv-demo" data-aga="iv-scan" data-demo="1">o prueba con una factura de ejemplo</button>
  <button class="hide" id="ivGo" data-aga="iv-scan"></button>
 </section>`+
 (al?`<div class="iv-alert ${al.up?'up':'down'}"><b>${al.up?IC.up:IC.down}${esc(al.t)}</b><p>${esc(al.d)}</p></div>`:'')+
 (alc.length?`<h3 class="iv-h3">Te alcanza para<small>con lo que hay en bodega</small></h3><div class="iv-alc">${alc.slice(0,8).map(x=>`<button class="${x.a<=10?'r':x.a<=25?'a':'v'}" data-aga="iv-rec" data-id="${esc(x.id)}"><b>${x.a}</b><span>${esc(short(x.n))}</span><small>${x.lim?'se acaba: '+esc(x.lim.n.toLowerCase()):''}</small></button>`).join('')}</div>`:'')+
 `<h3 class="iv-h3">Tu bodega<small>toca uno para contarlo o cambiarlo</small></h3>`+
 (rojo.length?`<div class="iv-grp r">Pide ya</div>${rojo.map(row).join('')}`:'')+
 (amar.length?`<div class="iv-grp a">Pide pronto</div>${amar.map(row).join('')}`:'')+
 (verde.length?`<details class="iv-more"${rojo.length+amar.length?'':' open'}><summary><span class="iv-grp v">Bien</span><small>${verde.length} ingredientes</small></summary>${verde.map(row).join('')}</details>`:'')+
 (pl2.length||sent?`<div class="iv-prov"><p class="iv-pt">${sent?'Pedido enviado al proveedor':'Pedido listo para tu proveedor'}</p><small>${esc(b.prov.n||'Proveedor')} · WhatsApp ${esc(telTxt(b.prov.tel))} <button class="iv-lk" data-aga="iv-prov">Cambiar</button></small>
  <ul>${pl2.map(([k,q])=>{const [n,u]=nomK(S,k);return `<li><span>${esc(n)}</span><b>${esc(fq(q,u))}</b></li>`}).join('')}</ul>
  ${sent?`<p class="iv-sent">${IC.check} Enviado · ${new Date(b.prov.at).toLocaleString('es-CO',{weekday:'short',hour:'numeric',minute:'2-digit'})}</p><label class="iv-pb" for="ivFoto">${IC.cam}Llegó: tomar foto de la factura</label><button class="iv-lk c" data-aga="inv-cancel">Cancelar este pedido</button>`
  :`<a class="iv-pb wa" href="${esc(waUrl(S))}" target="_blank" rel="noopener" data-aga="inv-send">${IC.wa}Enviar pedido por WhatsApp</a><p class="iv-lk2">Se abre WhatsApp con el pedido escrito. Tú lo revisas y lo envías.</p>`}</div>`:'')+
 `<div class="iv-tools">
  <button data-aga="iv-recs">${IC.chef}<b>Recetas y costos</b><small>${best?`Más te deja: ${esc(short(best.n))} (${Math.round(best.m*100)} %)`:'Lo que lleva cada plato'}</small></button>
  <button data-aga="iv-count">${IC.list}<b>Contar la bodega</b><small>${b.counted?'Corrige lo que no cuadre':'Haz tu primer conteo'}</small></button>
  <button data-aga="iv-facts">${IC.doc}<b>Facturas</b><small>${b.compras.length?`${b.compras.length} ${pl(b.compras.length,'registrada')}`:'Aún no hay facturas'}</small></button>
  <button data-aga="iv-ing" data-k="">${IC.plus}<b>Ingrediente nuevo</b><small>Agrega lo que compres</small></button>
 </div>`+
 (worst&&worst.m<.6?`<div class="iv-alert warn"><b>${esc(worst.n)} es el plato que menos te deja</b><p>Te cuesta ${cop(worst.c)} y lo vendes en ${cop(worst.p)}: te quedan ${cop(worst.p-worst.c)} (${Math.round(worst.m*100)} %). <button class="iv-lk" data-aga="iv-rec" data-id="${esc(worst.id)}">Ver receta</button></p></div>`:'')+
 `<p class="iv-tip">Cada plato que se vende descuenta lo que dice su receta, también lo que el cliente arma (si pide tocineta, se descuenta la tocineta). Con cada factura se suma la mercancía y se actualizan los precios de compra.</p>`};
const short=n=>String(n).replace(/\s*\(.*?\)\s*/g,'').replace(/ santafereño| en salsa criolla| con arepa| con hogao/gi,'').replace(/^Hamburguesa de /,'Hamburguesa ').trim();

/* ---------- hojas ---------- */
let foto=null,pend=null;
const invoiceHTML=()=>{const d=new Date();return `<div class="iv-paper"><div class="iv-ph"><b>CÁRNICOS LA SABANA</b><small>Factura de venta ${FACT.no} · ${d.toLocaleDateString('es-CO')}</small><small>FACTURA DE EJEMPLO</small></div>
 <table><thead><tr><th>Descripción</th><th>Cant</th><th>V. unit</th><th>Total</th></tr></thead><tbody>${FACT.lines.map((l,i)=>`<tr style="--d:${.5+i*.28}s"><td>${esc(l.t)}</td><td>${l.q} ${l.u}</td><td>${qf(l.pu)}</td><td>${qf(l.q*l.pu)}</td></tr>`).join('')}</tbody></table>
 <div class="iv-pt2"><span>TOTAL A PAGAR</span><b>${cop(factTotal())}</b></div></div>`};
I.sheet=(S,kind,arg)=>{const b=I.bod(S),st=I.stock(S);
 if(kind==='scan')return `<h2>Leyendo tu factura${X}</h2><div class="iv-scan" id="ivScan"><div class="iv-frame">${foto?`<img src="${foto}" alt="Foto de tu factura">`:invoiceHTML()}<i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i><i class="iv-laser"></i></div>
  <p class="iv-st"><span>Buscando la factura…</span><span>Leyendo productos y cantidades…</span><span>Comparando con tus precios…</span></p></div>`;
 if(kind==='review'){const L=pend.lines;const tot=L.reduce((s,l)=>s+l.q*l.pu,0);
  return `<h2>Encontré ${L.length} productos${X}</h2>
  <div class="iv-rh"><div><small>Proveedor</small><b>${esc(FACT.prov)}</b></div><div><small>Factura</small><b>${esc(FACT.no)}</b></div><div><small>Total</small><b>${cop(tot)}</b></div></div>
  ${pend.foto?`<p class="iv-demo-n">Demo: en la versión real la IA lee tu foto. Aquí te mostramos lo que saldría con una factura de ejemplo.</p>`:''}
  <p class="iv-sub">Revisa y corrige si algo no cuadra. Al confirmar, se suma a tu bodega y se actualizan tus precios.</p>
  <div class="iv-lines">${L.map((l,i)=>{const it=item(b,l.k),q=l.q*l.f,c=l.pu/l.f,ch=it&&it.cost?c/it.cost-1:0;
   return `<div class="iv-line${l.dud?' dud':''}" style="--d:${i*.07}s"><div class="iv-lt"><label class="iv-ck"><input type="checkbox" id="ivL-on-${i}" checked><i></i></label><code>${esc(l.t)}</code><small>${l.q} ${l.u} × ${cop(l.pu)}</small></div>
    ${l.dud?`<p class="iv-dud">Revisa: no leí bien si son 2 paquetes de 500 g o 2 kg.</p>`:''}
    <div class="iv-lg"><label>Va a<select id="ivL-k-${i}">${b.items.map(x=>`<option value="${esc(x.k)}"${x.k===l.k?' selected':''}>${esc(x.n)}</option>`).join('')}</select></label>
    <label>${it&&it.u==='kg'?'Kilos':it&&it.u==='lt'?'Litros':'Unidades'}<input id="ivL-q-${i}" inputmode="decimal" value="${qf(q)}"></label>
    <label>Precio por ${esc(it?perU(it):'unidad')}<input id="ivL-c-${i}" inputmode="decimal" value="${Math.round(c)}"></label></div>
    ${it&&Math.abs(ch)>=.02?`<p class="iv-ch ${ch>0?'up':'down'}">${ch>0?IC.up:IC.down}${ch>0?'Subió':'Bajó'} ${Math.round(Math.abs(ch)*100)} % · antes ${cop(it.cost)} por ${esc(perU(it))}</p>`:''}</div>`}).join('')}</div>
  <button class="btn iv-go" data-aga="iv-confirm">${IC.check}Sumar a la bodega</button><p class="iv-lk2">Nada se suma hasta que confirmes.</p>`}
 if(kind==='done'){const R=arg||{};return `<div class="iv-done"><div class="iv-ok">${IC.check}</div><h2>Bodega actualizada</h2><p class="iv-sub">${R.n} ${pl(R.n,'producto')} de ${esc(FACT.prov)} · ${cop(R.tot)}</p>
  <ul class="iv-dl">${(R.rows||[]).map(r=>`<li><span>${esc(r[0])}</span><b>+${esc(r[1])}</b><small>ahora ${esc(r[2])}</small></li>`).join('')}</ul>
  ${R.al?`<div class="iv-alert ${R.al.up?'up':'down'}"><b>${R.al.up?IC.up:IC.down}${esc(R.al.t)}</b><p>${esc(R.al.d)}</p></div>`:''}
  <button class="btn" style="width:100%" data-close>Listo</button></div>`}
 if(kind==='ing'){const it=item(b,arg),s=st.find(x=>x.k===arg);const P=platos();
  const uses=it?P.filter(p=>(b.rec[p[0]]||{})[it.k]).map(p=>[p[1],b.rec[p[0]][it.k],Math.floor(s.qty/b.rec[p[0]][it.k]+1e-9)]):[];
  return `<h2>${it?esc(it.n):'Ingrediente nuevo'}${X}</h2>
  ${s?`<div class="iv-ih ${s.sem}"><i class="iv-dot"></i><div><b>${esc(fq(s.qty,s.u))}</b><small>${SEM[s.sem][0]} · avisa en ${esc(fq(s.min,s.u))}</small></div><span>${cop(s.cost)}<small>por ${esc(perU(s))}</small></span></div>`:''}
  <div class="ag-form">
   <label class="ag-fl" for="ivN">Nombre<input id="ivN" value="${esc(it?it.n:'')}" autocomplete="off" maxlength="40"></label>
   <label class="ag-fl" for="ivU">Se compra por<select id="ivU">${['kg','und','lt'].map(u=>`<option value="${u}"${it&&it.u===u?' selected':''}>${u==='kg'?'kilo':u==='und'?'unidad':'litro'}</option>`).join('')}</select></label>
   <label class="ag-fl" for="ivQ">Lo que tienes hoy <small>(cuéntalo)</small><input id="ivQ" inputmode="decimal" value="${s?qf(Math.round(s.qty*100)/100):''}"></label>
   <label class="ag-fl" for="ivM">Avísame cuando queden<input id="ivM" inputmode="decimal" value="${it?qf(it.min):''}"></label>
   <label class="ag-fl" for="ivF">Bodega llena<input id="ivF" inputmode="decimal" value="${it?qf(it.full):''}"></label>
   <label class="ag-fl" for="ivC">Precio de compra <small>(por kilo, unidad o litro)</small><input id="ivC" inputmode="numeric" value="${it?Math.round(it.cost):''}"></label>
   <div class="iv-por"><p class="iv-pt3">Cómo se usa en los platos</p>
    <label class="ag-fl" for="ivPn">Se sirve en<select id="ivPn"><option value="">${!it||it.u==='kg'?'gramos':it.u==='lt'?'mililitros':'unidades enteras'}</option>${PORS.map(n=>`<option value="${n}"${it&&it.por&&it.por.n===n?' selected':''}>${pl(2,n)}</option>`).join('')}</select></label>
    <label class="ag-fl${it&&it.por?'':' hide'}" for="ivPy" id="ivPyL"><span id="ivPyT">De ${baseTxt(it?it.u:'kg')} salen</span><input id="ivPy" inputmode="decimal" value="${it&&it.por&&it.por.y?qf(it.por.y):''}" placeholder="Ej: 24"></label>
    <p class="iv-lk2 l" id="ivPh">${esc(porHint(it?it.u:'kg',it&&it.por?it.por.n:'',it&&it.por?it.por.y:0))}</p>
    <p class="iv-lk2 l">Cuéntalo una vez: corta ${it&&it.u==='und'?'una unidad':it&&it.u==='lt'?'un litro':'una libra'} y cuenta cuántas porciones salen. Desde ahí cada receta descuenta el peso real.</p></div>
   <button class="btn" data-aga="iv-ing-save" data-k="${it?esc(it.k):''}">Guardar</button>
   ${it?`<button class="btn soft" data-aga="iv-ing-del" data-k="${esc(it.k)}">Quitar este ingrediente</button>`:''}</div>
  ${uses.length?`<h3 class="iv-h3">Platos que lo usan</h3><div class="iv-uses">${uses.map(u=>`<div><span>${esc(u[0])}</span><small>${esc(fr(u[1],it))} por plato</small><b>${u[2]}</b></div>`).join('')}</div><p class="iv-lk2">El número es cuántos platos más te alcanzan.</p>`:''}`}
 if(kind==='recs'){const P=platos(),rowP=p=>{const r=b.rec[p[0]]||{},c=costo(b,r),m=p[2]?1-c/p[2]:0,a=alcanza(r,st).n;
   return `<button class="iv-pr" data-aga="iv-rec" data-id="${esc(p[0])}"><span class="iv-n">${esc(p[1])}<small>${c?`Te cuesta ${cop(c)} · la vendes ${cop(p[2])}`:'Sin receta: tócalo para armarla'}${a!=null?` · alcanza para ${a}`:''}</small></span>${c?`<em class="${mgC(m)}">${Math.round(m*100)} %</em>`:'<em class="n">+</em>'}</button>`};
  const ms=P.map(p=>{const c=costo(b,b.rec[p[0]]);return c&&p[2]?c/p[2]:null}).filter(x=>x!=null);const avg=ms.reduce((s,x)=>s+x,0)/(ms.length||1);
  return `<h2>Recetas y costos${X}</h2><p class="iv-sub">Lo que lleva cada plato y cuánto te deja. Cada venta descuenta esto de la bodega.</p>
  <div class="iv-sum"><div><b>${Math.round(avg*100)} %</b><small>de lo que cobras se va en ingredientes</small></div><div><b class="${avg<=.35?'v':avg<=.45?'a':'r'}">${avg<=.35?'Sano':avg<=.45?'Ajustado':'Alto'}</b><small>lo ideal es 35 % o menos</small></div></div>
  <div class="iv-grp n">De la carta</div>${P.filter(p=>p[3]!=='arma').map(rowP).join('')}
  <div class="iv-grp n">Arma tu plato</div>${P.filter(p=>p[3]==='arma').map(rowP).join('')}
  <div class="iv-grp n">Adicionales que el cliente agrega</div>${EXTRAS.map(x=>rowP([x[0],x[1],x[2],'x'])).join('')}
  <p class="iv-tip">El % es lo que te queda de cada venta después de pagar los ingredientes (sin contar arriendo, gas ni personal). Precios de compra de ejemplo: se actualizan solos con cada factura.</p>`}
 if(kind==='rec'){const id=arg,p=platos().concat(EXTRAS.map(x=>[x[0],x[1],x[2],'x'])).find(x=>x[0]===id);if(!p)return '';
  const r=b.rec[id]||{},c=costo(b,r),m=p[2]?1-c/p[2]:0,fc=p[2]?c/p[2]:0,a=alcanza(r,st);const ks=Object.keys(r);
  return `${back('iv-recs','Recetas')}<h2>${esc(p[1])}${X}</h2>
  <div class="iv-kp"><div><small>Te cuesta</small><b>${cop(c)}</b></div><div><small>La vendes</small><b>${cop(p[2])}</b></div><div class="${mgC(m)}"><small>Te deja</small><b>${cop(p[2]-c)}</b><em>${Math.round(m*100)} %</em></div></div>
  <div class="iv-fc"><i style="width:${Math.min(100,fc*100)}%" class="${fc<=.35?'v':fc<=.45?'a':'r'}"></i><span style="left:35%"></span></div><p class="iv-fcl">Los ingredientes son el ${Math.round(fc*100)} % del precio · meta 35 %</p>
  ${a.n!=null?`<p class="iv-al ${a.n<=10?'r':a.n<=25?'a':'v'}">Te alcanza para <b>${a.n}</b> más${a.lim?` · lo primero que se acaba: ${esc(a.lim.n.toLowerCase())}`:''}</p>`:''}
  ${id.startsWith('x:')?'':`<p class="iv-hint">¿${esc(p[1])} lleva más carne? Toca el número y escribe los gramos, por ejemplo 250. Las verduras van en rodajas u hojas: cuántas salen de una libra se cambia en Inventario, tocando el ingrediente.</p>`}
  <div class="iv-rl">${ks.map(k=>{const it=item(b,k);if(!it)return '';const q=r[k];
   return `<div class="iv-ri"><span class="iv-n">${esc(it.n)}<small>${esc(fr(q,it))}${it.por?` · ${esc(fq(q,'kg'))}`:''} · ${cop(it.cost*q)}</small></span>
    <span class="iv-stp"><button data-aga="iv-rq" data-id="${esc(id)}" data-k="${esc(k)}" data-d="-1" aria-label="Menos ${esc(it.n)}">−</button><label class="iv-qv"><input data-ivq="${esc(id)}|${esc(k)}" inputmode="decimal" value="${esc(inUnit(q,it))}" aria-label="Cantidad de ${esc(it.n)} en ${esc(unitW(q,it))}"><small>${esc(unitW(q,it))}</small></label><button data-aga="iv-rq" data-id="${esc(id)}" data-k="${esc(k)}" data-d="1" aria-label="Más ${esc(it.n)}">+</button></span>
    <button class="iv-del" data-aga="iv-rdel" data-id="${esc(id)}" data-k="${esc(k)}" aria-label="Quitar ${esc(it.n)}">×</button></div>`}).join('')}
   <button class="hide" id="ivRqSet" data-aga="iv-rq-set"></button></div>
  <details class="iv-add"><summary>${IC.plus}Agregar ingrediente</summary><div class="iv-chips">${b.items.filter(x=>!(x.k in r)).map(x=>`<button data-aga="iv-radd" data-id="${esc(id)}" data-k="${esc(x.k)}">${esc(x.n)}</button>`).join('')}</div></details>
  <p class="iv-tip">${id.startsWith('arma:')?'Esta es la base. Lo que el cliente agrega (tocineta, queso...) se descuenta aparte, y lo que quita (sin tomate) no se descuenta.':id.startsWith('x:')?'Esto se descuenta cada vez que el cliente lo agrega a su plato.':'Cada vez que se vende este plato, se descuenta esto de la bodega.'} Los cambios se guardan al instante.</p>`}
 if(kind==='count'){return `<h2>Contar la bodega${X}</h2><p class="iv-sub">Pon lo que hay de verdad. Solo cambia lo que no cuadre; lo demás déjalo igual.</p>
  <div class="ag-form iv-cnt">${st.map(x=>`<label class="ag-fl ${x.sem}" for="ivK-${esc(x.k)}"><span><i class="iv-dot"></i>${esc(x.n)} <small>(${esc(x.u)})</small></span><input id="ivK-${esc(x.k)}" inputmode="decimal" value="${qf(Math.round(x.qty*100)/100)}"></label>`).join('')}
  <button class="btn" data-aga="iv-count-save">Guardar conteo</button></div>`}
 if(kind==='facts'){return `<h2>Facturas${X}</h2>${b.compras.length?`<div class="iv-fl">${b.compras.slice(0,30).map(c=>{const n=Object.keys(c.lines||{}).length;return `<div><span>${esc(c.prov||'Compra')}${c.no?` · ${esc(c.no)}`:''}<small>${new Date(c.at).toLocaleString('es-CO',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})} · ${n} ${pl(n,'producto')}${c.foto?' · desde foto':''}</small></span><b>${c.tot?cop(c.tot):''}</b></div>`}).join('')}</div>`:`<p class="iv-sub">Aún no hay facturas. Tómale foto a la próxima que llegue y queda aquí.</p>`}
  <label class="btn" for="ivFoto">${IC.cam}Tomar foto de una factura</label><button class="btn soft" style="margin-top:8px;width:100%" data-aga="iv-scan" data-demo="1">Probar con la factura de ejemplo</button>`}
 if(kind==='prov')return `<h2>Tu proveedor${X}</h2><div class="ag-form"><label class="ag-fl" for="ivPN">Nombre<input id="ivPN" value="${esc(b.prov.n||'')}" autocomplete="off" maxlength="40"></label><label class="ag-fl" for="ivPT">WhatsApp<input id="ivPT" value="${esc(telTxt(b.prov.tel))}" inputmode="tel" autocomplete="off"></label><p class="iv-lk2">A este número se abre el pedido en WhatsApp.</p><button class="btn" data-aga="iv-prov-save">Guardar</button></div>`;
 return ''};
/* cantidad de receta en la unidad que entiende el cocinero */
const unitW=(q,it)=>it.por&&it.por.q>0?pl(Math.round(q/it.por.q*10)/10,it.por.n):it.u==='kg'?'gramos':it.u==='lt'?'ml':'und';
const inUnit=(q,it)=>it.por&&it.por.q>0?qf(Math.round(q/it.por.q*10)/10):it.u==='kg'||it.u==='lt'?String(Math.round(q*1000)):qf(q);
const fromUnit=(v,it)=>it.por&&it.por.q>0?v*it.por.q:it.u==='kg'||it.u==='lt'?v/1000:v;
const stepOf=(q,it)=>it.por&&it.por.q>0?it.por.q:it.u==='kg'||it.u==='lt'?(q<.1?.01:.025):(it.k==='aguacate'||it.k==='platano'?.5:1);

/* ---------- acciones ---------- */
const sch=f=>setTimeout(f,0);
I.act=(S,el)=>{const a=el.dataset.aga,b=I.bod(S);
 switch(a){
 case 'iv-scan':{if(el.dataset.demo)foto=null;pend=null;
  const tok=Date.now();I._tok=tok;
  setTimeout(()=>{if(I._tok!==tok||!document.getElementById('ivScan'))return;pend={lines:JSON.parse(JSON.stringify(FACT.lines)),foto:!!foto};const box=document.getElementById('sheetIn');if(box){box.innerHTML=I.sheet(S,'review');box.scrollTop=0}},3300);
  return {sheet:I.sheet(S,'scan'),nosave:true}}
 case 'iv-confirm':{if(!pend)return {msg:'Vuelve a tomar la foto',nosave:true};const lines={},cost={},rows=[];let n=0,tot=0;const before=I.stock(S);
  pend.lines.forEach((l,i)=>{if(!document.getElementById('ivL-on-'+i)||!document.getElementById('ivL-on-'+i).checked)return;const k=val('ivL-k-'+i)||l.k,q=num(val('ivL-q-'+i)),c=num(val('ivL-c-'+i));if(!(q>0))return;
   lines[k]=(lines[k]||0)+q;if(c>0)cost[k]=c;n++;tot+=q*(c>0?c:0)});
  if(!n)return {msg:'Marca al menos un producto',nosave:true};
  /* precios: el que más cambió se vuelve aviso */
  let al=null,big=0;Object.keys(cost).forEach(k=>{const it=item(b,k);if(!it)return;const ch=it.cost?cost[k]/it.cost-1:0;
   if(Math.abs(ch)>=.03&&Math.abs(ch)>Math.abs(big)){const P=platos(),hit=P.find(p=>(b.rec[p[0]]||{})[k]);let d=`Pasó de ${cop(it.cost)} a ${cop(cost[k])} por ${perU(it)}.`;
     if(hit){const r=b.rec[hit[0]],c0=costo(b,r),c1=c0+(cost[k]-it.cost)*r[k];d+=` Tu ${short(hit[1]).toLowerCase()} ahora te cuesta ${cop(c1)} (antes ${cop(c0)}).`}
     big=ch;al={k,up:ch>0,t:`${it.n} ${ch>0?'subió':'bajó'} ${Math.round(Math.abs(ch)*100)} %`,d,at:Date.now()}}
   it.cost0=it.cost;it.cost=cost[k]});
  const now=Date.now();b.compras.unshift({id:now,at:now,lines,prov:FACT.prov,no:FACT.no,tot,foto:!!pend.foto});if(b.compras.length>200)b.compras.length=200;
  if(al)b.alerts=al;if(b.prov.st==='enviado')b.prov=Object.assign({},b.prov,{st:'',at:0,list:[]});
  const after=I.stock(S);Object.keys(lines).forEach(k=>{const it=item(b,k),s=after.find(x=>x.k===k);if(it&&s)rows.push([it.n,fq(lines[k],it.u),fq(s.qty,it.u)])});
  pend=null;foto=null;return {sheet:I.sheet(S,'done',{n,tot,rows,al}),save:true,msg:`Sumamos ${n} ${pl(n,'producto')} a la bodega`}}
 case 'iv-ing':return {sheet:I.sheet(S,'ing',el.dataset.k||''),nosave:true};
 case 'iv-recs':return {sheet:I.sheet(S,'recs'),nosave:true};
 case 'iv-rec':return {sheet:I.sheet(S,'rec',el.dataset.id),nosave:true};
 case 'iv-count':return {sheet:I.sheet(S,'count'),nosave:true};
 case 'iv-facts':return {sheet:I.sheet(S,'facts'),nosave:true};
 case 'iv-prov':return {sheet:I.sheet(S,'prov'),nosave:true};
 case 'iv-rq':case 'iv-rq-set':case 'iv-radd':case 'iv-rdel':{const id=el.dataset.id,k=el.dataset.k,it=item(b,k);if(!it)return null;const r=b.rec[id]=b.rec[id]||{};
  if(a==='iv-rdel')delete r[k];
  else if(a==='iv-radd')r[k]=it.por?it.por.q:it.u==='und'?1:.1;
  else if(a==='iv-rq-set'){const v=num(el.dataset.v);if(!(v>=0))return {msg:'Escribe un número',nosave:true};if(v===0)delete r[k];else r[k]=r2(fromUnit(v,it))}
  else{const q=r[k]||0,s=stepOf(q,it),nq=r2(q+s*(+el.dataset.d));if(nq<=0)delete r[k];else r[k]=nq}
  return {sheet:I.sheet(S,'rec',id),save:true,keep:true}}
 case 'iv-ing-save':{const k=el.dataset.k,n=val('ivN').trim(),u=val('ivU')||'kg',q=num(val('ivQ')),mn=num(val('ivM')),fu=num(val('ivF')),c=num(val('ivC'));
  if(!n)return {msg:'Ponle nombre al ingrediente',nosave:true};if(!(q>=0))return {msg:'Escribe cuánto tienes hoy (puede ser 0)',nosave:true};
  const now=Date.now();let it=item(b,k);const cur=it?(I.stock(S).find(x=>x.k===it.k)||{}).qty:null;
  if(!it){const nk='i'+now.toString(36);it={id:nk,k:nk,n,u,cat:'Otros',cost:0,cost0:0,full:0,base:q,at:now,min:0,por:null};b.items.push(it)}
  it.n=n;it.u=u;if(cur==null||Math.abs(cur-q)>1e-6){it.base=q;it.at=now}
  it.full=fu>0?fu:Math.max(q,it.full||0,1);it.min=mn>=0?mn:Math.round(it.full*.25*10)/10;if(c>=0)it.cost=c;b.counted=true;
  {const pn=val('ivPn'),py=num(val('ivPy'));if(pn&&!(py>0))return {msg:`Escribe cuántas ${pl(2,pn)} salen de ${baseTxt(u)}`,nosave:true};
   const np=pn?mkPor(u,pn,py):null,op=it.por;
   /* la receta dice "2 rodajas": si cambia lo que pesa cada rodaja, se mantienen las 2 rodajas */
   if(op&&np&&op.q>0&&Math.abs(op.q-np.q)>1e-9)Object.values(b.rec).forEach(r=>{if(r[it.k])r[it.k]=r3(r[it.k]/op.q*np.q)});
   it.por=np}
  return {msg:`${n}: ${fq(q,u)}`,close:true}}
 case 'iv-ing-del':{const k=el.dataset.k,it=item(b,k);if(!it)return null;
  if(el.dataset.ok!=='1'){el.dataset.ok='1';el.textContent='Toca otra vez para quitarlo';return {nosave:true}}
  b.items=b.items.filter(x=>x.k!==k);Object.values(b.rec).forEach(r=>delete r[k]);return {msg:`Quitamos ${it.n}`,close:true}}
 case 'iv-count-save':{const now=Date.now();let n=0;I.stock(S).forEach(s=>{const q=num(val('ivK-'+s.k));if(!(q>=0))return;if(Math.abs(q-Math.round(s.qty*100)/100)>1e-6){const it=item(b,s.k);it.base=q;it.at=now;n++}});
  b.counted=true;return {msg:n?`Conteo guardado: ${n} ${pl(n,'cambio')}`:'Todo cuadraba',close:true}}
 case 'iv-prov-save':{let t=val('ivPT').replace(/\D/g,'');if(t.length===10&&t[0]==='3')t='57'+t;
  if(t.length<10)return {msg:'Revisa el número de WhatsApp',nosave:true};b.prov=Object.assign({},b.prov,{n:val('ivPN').trim()||'Proveedor',tel:t});return {msg:'Proveedor guardado',close:true}}
 case 'inv-send':{const l=I.provList(S);if(!l.length)return null;b.prov=Object.assign({},b.prov,{st:'enviado',at:Date.now(),list:l});return {msg:'Abriendo WhatsApp con el pedido'}}
 case 'inv-cancel':{b.prov=Object.assign({},b.prov,{st:'',at:0,list:[]});return {msg:'Pedido cancelado'}}
 }
 return null};

/* la foto: al escogerla se abre el escáner con ella */
const porLive=()=>{const u=val('ivU')||'kg',n=val('ivPn'),y=num(val('ivPy'));const L=document.getElementById('ivPyL'),T=document.getElementById('ivPyT'),H=document.getElementById('ivPh');if(!L)return;L.classList.toggle('hide',!n);if(T)T.textContent=`De ${baseTxt(u)} salen`;if(H)H.textContent=porHint(u,n,y)};
document.addEventListener('input',e=>{const t=e.target;if(t&&['ivU','ivPn','ivPy'].includes(t.id))porLive()});
document.addEventListener('change',e=>{const t=e.target;if(t&&['ivU','ivPn'].includes(t.id))porLive();
 if(t&&t.id==='ivFoto'&&t.files&&t.files[0]){if(foto)try{URL.revokeObjectURL(foto)}catch(_){}foto=URL.createObjectURL(t.files[0]);t.value='';const go=document.getElementById('ivGo');
  if(go)go.click();else{const s=document.getElementById('sheetIn');const g=document.createElement('button');g.className='hide';g.dataset.aga='iv-scan';(s||document.body).appendChild(g);g.click()}}
 if(t&&t.dataset&&t.dataset.ivq){const [id,k]=t.dataset.ivq.split('|'),bt=document.getElementById('ivRqSet');if(bt){bt.dataset.id=id;bt.dataset.k=k;bt.dataset.v=t.value;bt.click()}}});

/* ---------- estilos ---------- */
I.css=()=>{if(document.getElementById('ivCss'))return;const s=document.createElement('style');s.id='ivCss';s.textContent=`
.iv-hero{position:relative;overflow:hidden;margin:6px 0 14px;padding:20px 18px 16px;border-radius:28px;background:radial-gradient(120% 90% at 100% 0%,#4a230f 0%,#1d1511 55%,#140f0c 100%);border:1px solid #3a3029;box-shadow:0 30px 60px -30px #000,inset 0 1px 0 #ffffff14}
.iv-glow{position:absolute;right:-70px;top:-90px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,#ff6a1a66,transparent 65%);pointer-events:none;animation:ivBreath 5s ease-in-out infinite}
@keyframes ivBreath{50%{transform:scale(1.12);opacity:.75}}
.iv-cap{margin:0;font:600 11px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.08em;color:#c9a585;text-transform:uppercase}
.iv-big{font:400 33px/1.04 "Instrument Serif",Georgia,serif;margin:6px 0 14px;color:#f6ebdc;position:relative}
.iv-big em{color:#ffb347;font-style:italic}
.iv-sem{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;position:relative}
.iv-sem span{display:flex;flex-direction:column;padding:9px 8px;border-radius:15px;background:#ffffff0b;border:1px solid #ffffff12;font-size:11px;font-weight:700;color:var(--mute)}
.iv-sem b{font-size:20px;line-height:1.1;color:var(--ink)}
.iv-sem .r b{color:#ff6b78}.iv-sem .a b{color:#ffc168}.iv-sem .v b{color:#5fe08a}.iv-sem .m b{font-size:14px;line-height:1.6}
.iv-cta{position:relative;display:flex;align-items:center;gap:12px;margin-top:14px;padding:14px 16px;border-radius:20px;background:linear-gradient(135deg,#ff8a3d,#ff5a14);color:#1a0b03;font-weight:800;cursor:pointer;box-shadow:0 14px 30px -14px #ff6a1a,inset 0 1px 0 #fff6;overflow:hidden}
.iv-cta::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,#fff7 50%,transparent 65%);transform:translateX(-100%);animation:ivShine 3.6s ease-in-out infinite}
@keyframes ivShine{60%,100%{transform:translateX(100%)}}
.iv-cta svg{width:34px;height:34px;flex:none;padding:6px;border-radius:12px;background:#ffffff40}
.iv-cta span{font-size:17px;line-height:1.15}.iv-cta small{display:block;font-size:12.5px;font-weight:600;opacity:.8;margin-top:2px}
.iv-file{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.iv-demo{display:block;margin:10px auto 0;color:#ffcfa8;font-weight:700;font-size:13.5px;text-decoration:underline;text-underline-offset:3px;min-height:36px;position:relative}
.iv-h3{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:17px;font-weight:800;margin:18px 2px 10px}
.iv-h3 small{font-size:12px;color:var(--mute);font-weight:600}
.iv-alc{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -14px;padding:2px 14px 6px}
.iv-alc button{flex:none;width:118px;text-align:left;padding:12px;border-radius:18px;background:var(--card);border:1px solid var(--line);position:relative;overflow:hidden}
.iv-alc button::before{content:"";position:absolute;inset:auto 0 0 0;height:3px;background:var(--c)}
.iv-alc .r{--c:#ff4d5e}.iv-alc .a{--c:#ffb347}.iv-alc .v{--c:#3ecf6e}
.iv-alc b{display:block;font:400 34px/1 "Instrument Serif",Georgia,serif;color:var(--c)}
.iv-alc span{display:block;font-weight:800;font-size:13px;line-height:1.2;margin-top:4px}
.iv-alc small{display:block;color:var(--mute);font-size:11px;line-height:1.25;margin-top:4px}
.iv-grp{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--c,var(--mute));margin:12px 2px 8px}
.iv-grp::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--c,var(--mute));box-shadow:0 0 10px var(--c,transparent)}
.iv-grp.r{--c:#ff5d6b}.iv-grp.a{--c:#ffb347}.iv-grp.v{--c:#3ecf6e}.iv-grp.n{display:flex;--c:#bfae98}.iv-grp.n::before{box-shadow:none}
.iv-row{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:12px 14px;margin-bottom:8px;border-radius:18px;background:var(--card);border:1px solid var(--line);--c:#3ecf6e}
.iv-row.r{--c:#ff4d5e;background:linear-gradient(90deg,#ff4d5e14,var(--card) 45%);border-color:#ff4d5e44}.iv-row.a{--c:#ffb347}
.iv-dot{flex:none;width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:0 0 0 4px color-mix(in srgb,var(--c) 22%,transparent),0 0 14px var(--c)}
.iv-row.r .iv-dot{animation:ivPulse 1.6s ease-in-out infinite}
@keyframes ivPulse{50%{box-shadow:0 0 0 7px color-mix(in srgb,var(--c) 10%,transparent),0 0 18px var(--c)}}
.iv-n{flex:1;font-weight:800;font-size:15.5px;line-height:1.2}.iv-n small{display:block;color:var(--mute);font-weight:600;font-size:12.5px;margin-top:3px}
.iv-q{flex:none;width:86px;text-align:right}.iv-q b{display:block;font-size:15px}
.iv-q i{display:block;height:6px;border-radius:9px;background:#ffffff12;margin-top:6px;overflow:hidden}.iv-q em{display:block;height:100%;border-radius:9px;background:var(--c)}
.iv-more{margin-bottom:6px}.iv-more summary{list-style:none;display:flex;align-items:center;justify-content:space-between;cursor:pointer;min-height:44px}
.iv-more summary::-webkit-details-marker{display:none}.iv-more summary small{color:var(--mute);font-weight:700;font-size:13px}
.iv-more summary small::after{content:" ▾"}.iv-more[open] summary small::after{content:" ▴"}
.iv-prov{margin:14px 0;padding:16px;border-radius:22px;background:linear-gradient(160deg,#16271b,#121a14);border:1px solid #2f5a3a}
.iv-pt{margin:0 0 4px;font-weight:800;font-size:17px}.iv-prov>small{color:#a9c7af;font-size:12.5px}
.iv-prov ul{list-style:none;margin:10px 0 12px;padding:0}.iv-prov li{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px dashed #ffffff18;font-size:14.5px}
.iv-pb{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;border-radius:16px;background:#3ecf6e;color:#04150a;font-weight:800;font-size:16px;text-decoration:none;cursor:pointer}
.iv-pb svg{width:22px;height:22px}
.iv-sent{display:flex;align-items:center;gap:6px;color:#8fe0a6;font-weight:700;font-size:14px;margin:0 0 10px}.iv-sent svg{width:16px;height:16px}
.iv-lk{color:var(--acc2);font-weight:800;text-decoration:underline;text-underline-offset:3px;min-height:32px}.iv-lk.c{display:block;margin:8px auto 0}
.iv-lk2{color:var(--mute);font-size:12.5px;text-align:center;margin:8px 0 0}
.iv-tools{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:16px 0}
.iv-tools button{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:14px;min-height:104px;border-radius:20px;background:var(--card);border:1px solid var(--line)}
.iv-tools svg{width:26px;height:26px;color:var(--acc2);margin-bottom:4px}.iv-tools b{font-size:15px;line-height:1.2}.iv-tools small{color:var(--mute);font-size:12px;line-height:1.3}
.iv-alert{margin:0 0 12px;padding:13px 15px;border-radius:18px;border:1px solid;font-size:14px}
.iv-alert b{display:flex;align-items:center;gap:6px;font-size:15px}.iv-alert b svg{width:18px;height:18px;flex:none}.iv-alert p{margin:4px 0 0;color:var(--mute)}
.iv-alert.up{background:#ff4d5e12;border-color:#ff4d5e55}.iv-alert.up b{color:#ff8a94}
.iv-alert.down{background:#3ecf6e12;border-color:#3ecf6e55}.iv-alert.down b{color:#7fe3a0}
.iv-alert.warn{background:#ffb34712;border-color:#ffb34755}.iv-alert.warn b{color:#ffc977}
.iv-tip{color:var(--mute);font-size:13px;line-height:1.45;margin:10px 2px 18px}
.iv-sub{color:var(--mute);font-size:14px;margin:0 0 12px}
.iv-back{color:var(--acc2);font-weight:800;min-height:36px;margin-bottom:2px}
/* escáner */
.iv-scan{display:flex;flex-direction:column;align-items:center}
.iv-frame{position:relative;width:min(100%,360px);aspect-ratio:3/4;border-radius:22px;overflow:hidden;background:#0c0907;display:grid;place-items:center;box-shadow:0 30px 60px -20px #000}
.iv-frame img{width:100%;height:100%;object-fit:cover;filter:saturate(.9) contrast(1.05)}
.iv-frame>i[class^=c]{position:absolute;width:34px;height:34px;border:3px solid #ffb347;z-index:3}
.iv-frame .c1{top:12px;left:12px;border-right:0;border-bottom:0;border-radius:10px 0 0 0}.iv-frame .c2{top:12px;right:12px;border-left:0;border-bottom:0;border-radius:0 10px 0 0}
.iv-frame .c3{bottom:12px;left:12px;border-right:0;border-top:0;border-radius:0 0 0 10px}.iv-frame .c4{bottom:12px;right:12px;border-left:0;border-top:0;border-radius:0 0 10px 0}
.iv-laser{position:absolute;left:0;right:0;top:0;height:90px;z-index:2;background:linear-gradient(180deg,transparent,#ff6a1a33 70%,#ffb347cc 96%,#fff 100%);border-bottom:2px solid #fff;box-shadow:0 6px 24px #ff6a1a;animation:ivLaser 1.6s ease-in-out infinite alternate}
@keyframes ivLaser{from{transform:translateY(-90px)}to{transform:translateY(calc(min(100vw,360px)*4/3 - 20px))}}
.iv-paper{width:86%;transform:rotate(-2.5deg);background:linear-gradient(#fbf7ee,#f1eadb);color:#2b241d;border-radius:6px;padding:14px 12px 16px;font:600 9.5px/1.35 ui-monospace,SFMono-Regular,Menlo,monospace;box-shadow:0 18px 30px -12px #000a}
.iv-ph{text-align:center;border-bottom:1px dashed #9b8e7a;padding-bottom:8px;margin-bottom:8px}.iv-ph b{display:block;font-size:12px;letter-spacing:.06em}.iv-ph small{display:block;color:#7b6f5f}
.iv-paper table{width:100%;border-collapse:collapse}.iv-paper th{text-align:left;font-size:8.5px;color:#7b6f5f;border-bottom:1px solid #cfc4b0;padding:3px 2px}
.iv-paper td{padding:4px 2px;border-bottom:1px dotted #d9cfbd;vertical-align:top;animation:ivHit .5s var(--d) both}
.iv-paper td:not(:first-child),.iv-paper th:not(:first-child){text-align:right;white-space:nowrap}
@keyframes ivHit{0%{background:transparent}40%{background:#ffb34766}100%{background:#ffb3471f}}
.iv-pt2{display:flex;justify-content:space-between;margin-top:8px;font-size:11px}
.iv-st{position:relative;height:24px;margin:16px 0 4px;width:100%;text-align:center;font-weight:800;color:#ffcfa8}
.iv-st span{position:absolute;inset:0;opacity:0;animation:ivSt 3.3s linear both}.iv-st span:nth-child(2){animation-delay:1.1s}.iv-st span:nth-child(3){animation-delay:2.2s}
@keyframes ivSt{0%{opacity:0;transform:translateY(6px)}8%,30%{opacity:1;transform:none}36%,100%{opacity:0}}
.iv-st span:nth-child(3){animation-name:ivSt3}@keyframes ivSt3{0%{opacity:0;transform:translateY(6px)}20%,100%{opacity:1;transform:none}}
/* revisión */
.iv-rh{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:6px;margin-bottom:10px}
.iv-rh div{padding:9px 10px;border-radius:14px;background:var(--card2)}.iv-rh small{display:block;color:var(--mute);font-size:11px;font-weight:700}.iv-rh b{font-size:14px}
.iv-demo-n{background:#4c8dff18;border:1px solid #4c8dff55;color:#b9d0ff;border-radius:14px;padding:10px 12px;font-size:13px;margin:0 0 10px}
.iv-lines{display:flex;flex-direction:column;gap:8px;margin-bottom:12px}
.iv-line{padding:12px;border-radius:18px;background:var(--card2);border:1px solid var(--line);animation:ivIn .45s var(--d) both}
@keyframes ivIn{from{opacity:0;transform:translateY(10px)}}
.iv-line.dud{border-color:#ffb347aa;box-shadow:0 0 0 3px #ffb3471a}
.iv-lt{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center}
.iv-lt code{font:700 12.5px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;color:#f6ebdc}.iv-lt small{grid-column:2;color:var(--mute);font-size:12px}
.iv-ck{grid-row:span 2;position:relative;width:26px;height:26px}.iv-ck input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}
.iv-ck i{position:absolute;inset:0;border-radius:8px;border:2px solid #ffffff44;pointer-events:none}.iv-ck input:checked+i{background:#3ecf6e;border-color:#3ecf6e}
.iv-ck input:checked+i::after{content:"";position:absolute;left:8px;top:3px;width:6px;height:12px;border:solid #04150a;border-width:0 3px 3px 0;transform:rotate(45deg)}
.iv-dud{margin:8px 0 0;color:#ffc977;font-size:12.5px;font-weight:700}
.iv-lg{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:6px;margin-top:10px}
.iv-lg label{display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:700;color:var(--mute)}.iv-lg small{font-weight:600}
.iv-lg select,.iv-lg input{min-height:42px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:0 8px;font:700 14px "DM Sans",sans-serif;width:100%}
.iv-ch{display:flex;align-items:center;gap:4px;margin:8px 0 0;font-size:12.5px;font-weight:800}.iv-ch svg{width:15px;height:15px}
.iv-ch.up{color:#ff8a94}.iv-ch.down{color:#7fe3a0}
.iv-go{width:100%;position:sticky;bottom:0;box-shadow:0 -10px 24px var(--card)}.iv-go svg{width:20px;height:20px}
.iv-done{text-align:center;padding-top:6px}.iv-done h2{justify-content:center!important}
.iv-ok{width:76px;height:76px;margin:4px auto 12px;border-radius:50%;display:grid;place-items:center;background:#3ecf6e;color:#04150a;box-shadow:0 0 0 10px #3ecf6e22,0 0 40px #3ecf6e88;animation:ivPop .6s cubic-bezier(.2,1.6,.4,1) both}
.iv-ok svg{width:40px;height:40px;stroke-dasharray:30;stroke-dashoffset:30;animation:ivDraw .5s .35s forwards}
@keyframes ivPop{from{transform:scale(.2);opacity:0}}@keyframes ivDraw{to{stroke-dashoffset:0}}
.iv-dl{list-style:none;padding:0;margin:0 0 14px;text-align:left}.iv-dl li{display:grid;grid-template-columns:1fr auto;padding:9px 2px;border-bottom:1px solid var(--line);animation:ivIn .4s both}
.iv-dl li:nth-child(2){animation-delay:.08s}.iv-dl li:nth-child(3){animation-delay:.16s}.iv-dl li:nth-child(4){animation-delay:.24s}.iv-dl li:nth-child(5){animation-delay:.32s}.iv-dl li:nth-child(6){animation-delay:.4s}
.iv-dl b{color:#5fe08a}.iv-dl small{grid-column:1/3;color:var(--mute);font-size:12px}
/* ingrediente */
.iv-ih{display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;background:var(--card2);margin-bottom:12px;--c:#3ecf6e}.iv-ih.r{--c:#ff4d5e}.iv-ih.a{--c:#ffb347}
.iv-ih div{flex:1}.iv-ih b{font-size:22px}.iv-ih small{display:block;color:var(--mute);font-size:12.5px}.iv-ih>span{text-align:right;font-weight:800}
.iv-uses div{display:grid;grid-template-columns:1fr auto;padding:9px 2px;border-bottom:1px solid var(--line)}.iv-uses small{color:var(--mute);font-size:12px}.iv-uses b{grid-row:1/3;grid-column:2;align-self:center;font-size:18px}
/* recetas */
.iv-sum{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px}.iv-sum div{padding:12px;border-radius:16px;background:var(--card2)}
.iv-sum b{display:block;font:400 30px/1 "Instrument Serif",Georgia,serif}.iv-sum small{color:var(--mute);font-size:12px}
.iv-sum .v{color:#5fe08a}.iv-sum .a{color:#ffc168}.iv-sum .r{color:#ff6b78}
.iv-pr{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:12px 4px;border-bottom:1px solid var(--line)}
.iv-pr em{flex:none;font-style:normal;font-weight:800;font-size:14px;min-width:58px;text-align:center;padding:6px 8px;border-radius:999px}
.iv-pr em.v,.iv-kp .v em{background:#3ecf6e22;color:#5fe08a}.iv-pr em.a,.iv-kp .a em{background:#ffb34722;color:#ffc168}.iv-pr em.r,.iv-kp .r em{background:#ff4d5e22;color:#ff6b78}.iv-pr em.n{background:var(--card2);color:var(--acc2)}
.iv-kp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:4px 0 12px}
.iv-kp div{padding:11px 10px;border-radius:16px;background:var(--card2)}.iv-kp small{display:block;color:var(--mute);font-size:11.5px;font-weight:700}
.iv-kp b{display:block;font-size:clamp(16px,4.6vw,20px);font-weight:800}.iv-kp em{display:inline-block;font-style:normal;font-size:12px;font-weight:800;padding:2px 7px;border-radius:99px;margin-top:4px}
.iv-fc{position:relative;height:10px;border-radius:99px;background:#ffffff12}.iv-fc i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;transition:width .4s}
.iv-fc i.v{background:linear-gradient(90deg,#2aa556,#5fe08a)}.iv-fc i.a{background:linear-gradient(90deg,#d68a1a,#ffc168)}.iv-fc i.r{background:linear-gradient(90deg,#c2283a,#ff6b78)}
.iv-fc span{position:absolute;top:-4px;bottom:-4px;width:2px;background:#fff;border-radius:2px}
.iv-fcl{color:var(--mute);font-size:12.5px;margin:6px 0 10px}
.iv-al{padding:10px 12px;border-radius:14px;font-size:14px;margin:0 0 10px;--c:#3ecf6e;background:color-mix(in srgb,var(--c) 12%,transparent);color:color-mix(in srgb,var(--c) 70%,#fff)}.iv-al.r{--c:#ff4d5e}.iv-al.a{--c:#ffb347}
.iv-al b{font-size:18px}
.iv-ri{display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--line)}
.iv-stp{display:flex;align-items:center;border-radius:14px;background:var(--card2);border:1px solid var(--line);flex:none}
.iv-stp button{width:40px;height:42px;font-size:22px;font-weight:800;color:var(--acc2)}
.iv-qv{display:flex;flex-direction:column;align-items:center;width:62px;cursor:text}.iv-qv input{width:60px;height:26px;margin-top:4px;text-align:center;border:0;background:transparent;color:var(--ink);font:800 17px "DM Sans",sans-serif;padding:0}.iv-qv small{font-size:10.5px;font-weight:700;color:var(--mute);line-height:1;margin-bottom:5px}
.iv-hint{font-size:13px;color:#ffd9b0;background:#ff6a1a14;border:1px solid #ff6a1a40;border-radius:14px;padding:10px 12px;margin:0 0 6px}
.iv-por{margin:4px 0 6px;padding:12px;border-radius:18px;background:var(--card2);border:1px solid var(--line)}.iv-pt3{margin:0 0 6px;font-weight:800;font-size:15px}.iv-lk2.l{text-align:left}
.iv-del{width:34px;height:42px;color:var(--mute);font-size:22px;flex:none}
.iv-add{margin:12px 0}.iv-add summary{list-style:none;display:flex;align-items:center;gap:8px;min-height:48px;padding:0 14px;border-radius:16px;border:1.5px dashed #ffb34788;color:var(--acc2);font-weight:800;cursor:pointer}
.iv-add summary::-webkit-details-marker{display:none}.iv-add summary svg{width:18px;height:18px}
.iv-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.iv-chips button{min-height:40px;padding:0 12px;border-radius:999px;background:var(--card2);border:1px solid var(--line);font-weight:700;font-size:14px}
.iv-cnt label span{display:flex;align-items:center;gap:8px}.iv-cnt label{--c:#3ecf6e}.iv-cnt label.r{--c:#ff4d5e}.iv-cnt label.a{--c:#ffb347}.iv-cnt .iv-dot{width:9px;height:9px}
.iv-fl div{display:flex;justify-content:space-between;gap:10px;padding:11px 2px;border-bottom:1px solid var(--line)}.iv-fl span{font-weight:800}.iv-fl small{display:block;color:var(--mute);font-weight:600;font-size:12px}
.sheet label.btn{display:flex;width:100%;cursor:pointer}.sheet label.btn svg{width:22px;height:22px}
`;document.head.appendChild(s)};
if(typeof document!=='undefined')I.css();
window.JCInv=I;
})();
