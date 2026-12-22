/* JC Motion · clientes, sellos y varias personas por mesa
   Mismo archivo en cada demo. Lo configura cada negocio con JCClientes.config({...}).
   Los datos viven dentro del estado del negocio (S.clients, S.mdto, S.mp), así viajan
   por el mismo store.js que ya usan los pedidos. */
(function(){
const J={cfg:{unidad:'visitas',negocio:'el negocio',descuento:2000,soloPrimeraVez:true,meta:10,premio:'un premio'}};
J.config=o=>{Object.assign(J.cfg,o||{});return J};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cop=n=>'$'+Math.round(n).toLocaleString('es-CO');
J.esc=esc;J.cop=cop;
J.norm=v=>{let d=String(v||'').replace(/\D/g,'');if(d.length===12&&d.slice(0,2)==='57')d=d.slice(2);return /^3\d{9}$/.test(d)?d:null};
J.fmt=p=>p?p.slice(0,3)+' '+p.slice(3,6)+' '+p.slice(6):'';
const hoyTxt=t=>{if(!t)return '—';const d=new Date(t),n=new Date(),h=d.toLocaleTimeString('es-CO',{hour:'numeric',minute:'2-digit'});
 if(d.toDateString()===n.toDateString())return 'Hoy, '+h;const y=new Date(n);y.setDate(n.getDate()-1);if(d.toDateString()===y.toDateString())return 'Ayer, '+h;
 return d.toLocaleDateString('es-CO',{day:'numeric',month:'short'})};
J.when=hoyTxt;

/* ---------- la persona de este celular ---------- */
J.me=ns=>{for(const k of ['sessionStorage','localStorage']){try{const v=window[k].getItem(ns);if(v)return JSON.parse(v)}catch(e){}}return null};
J.setMe=(ns,o)=>{const s=JSON.stringify(o);try{sessionStorage.setItem(ns,s)}catch(e){}try{localStorage.setItem(ns,s)}catch(e){}return o};
J.pid=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
J.cache={};/* clientes que esta mesa buscó por su celular (el servidor no le entrega la lista completa) */
J.ensure=S=>{S.clients=S.clients||{};S.mdto=S.mdto||{};S.mp=S.mp||{};for(const k in J.cache)if(!S.clients[k])S.clients[k]=J.cache[k];return S};
J._pend=new Set();J.buscar=(ph,fn)=>{if(!ph||ph.length<10||!window.BrasaStore||!BrasaStore.mapa||(ph in J.cache)||J._pend.has(ph))return;J._pend.add(ph);BrasaStore.mapa('clients',ph).then(c=>{if(c){J.cache[ph]=c;fn&&fn()}}).catch(()=>{})};
J.join=(S,mesa,me)=>{J.ensure(S);const l=S.mp[mesa]=S.mp[mesa]||[];const p=l.find(x=>x.pid===me.pid);if(p)p.name=me.name;else l.push({pid:me.pid,name:me.name,t:Date.now()})};
J.guestName=(S,mesa)=>{J.ensure(S);const n=(S.mp[mesa]||[]).filter(p=>/^Invitado/.test(p.name)).length;return 'Invitado '+(n+1)};
J.nameOf=(S,mesa,pid)=>{const p=((S.mp||{})[mesa]||[]).find(x=>x.pid===pid);return p?p.name:''};
/* agrupa los pedidos abiertos de la mesa por persona */
J.people=(S,mesa,orders)=>{const map=new Map();((S.mp||{})[mesa]||[]).forEach(p=>map.set(p.pid,{pid:p.pid,name:p.name,os:[],due:0,cons:0}));
 orders.forEach(o=>{const k=o.pid||'_';if(!map.has(k))map.set(k,{pid:k,name:o.quien||'Mesa',os:[],due:0,cons:0});const g=map.get(k);g.os.push(o);g.cons+=o.total;if(!o.paid)g.due+=o.total});
 return [...map.values()]};

/* ---------- descuento y sellos ---------- */
J.claims=(S,mesa)=>((S.mdto||{})[mesa]||[]);
J.claimOf=(S,mesa,pid)=>J.claims(S,mesa).find(c=>c.pid===pid);
J.disc=(S,mesa,pid)=>J.claims(S,mesa).filter(c=>!c.used&&(pid==null||c.pid===pid)).reduce((s,c)=>s+c.amt,0);
const day=t=>new Date(t).toDateString();
/* un sello por compra cobrada, máximo uno por número y por día; al llenar la tarjeta queda "Premio listo" hasta que el dueño lo entrega */
function stamp(c){const now=Date.now();c.last=now;if(c.lastStamp&&day(c.lastStamp)===day(now))return {ok:false,why:'hoy'};
 if(c.pend)return {ok:false,why:'lleno'};c.visits=(c.visits||0)+1;c.stamps=Math.min(J.cfg.meta,(c.stamps||0)+1);c.lastStamp=now;
 if(c.stamps>=J.cfg.meta){c.pend=1;return {ok:true,won:true}}return {ok:true}}
J.stampedToday=c=>!!(c&&c.lastStamp&&day(c.lastStamp)===day(Date.now()));
function upsert(S,name,phone,src){J.ensure(S);let c=S.clients[phone];const isNew=!c;
 if(!c)c=S.clients[phone]={phone,name,src,first:Date.now(),okAt:new Date().toISOString(),promo:true,visits:0,spent:0,stamps:0,pend:0,given:0,dto:0};
 else{c.name=name;c.okAt=new Date().toISOString();}
 return {c,isNew}}
/* en la mesa: una vez por número y por mesa abierta */
J.claim=(S,{mesa,pid,name,phone,src})=>{J.ensure(S);const l=S.mdto[mesa]=S.mdto[mesa]||[];
 if(l.some(x=>x.phone===phone&&x.pid!==pid))return {err:'Ese número ya lo dejó otra persona de esta mesa.'};
 if(l.some(x=>x.pid===pid))return {err:'Ya dejaste tus datos en esta mesa.'};
 const {c,isNew}=upsert(S,name,phone,src||'mesa');
 const gets=J.cfg.soloPrimeraVez?(isNew||!c.dto):true;const amt=gets?J.cfg.descuento:0;
 if(amt)c.dto=(c.dto||0)+amt;
 l.push({pid,phone,name,amt,used:false,t:Date.now()});
 return {c,isNew,amt}};
/* domicilio: guarda al cliente y suma su sello (sin descuento) */
J.claimDomi=(S,{name,phone,src})=>upsert(S,name,phone,src||'domicilio');
/* domicilio entregado y pagado: suma lo gastado y el sello */
J.creditDomi=(S,o)=>{J.ensure(S);if(!o.cx||o.cxc)return null;const c=S.clients[o.cx];if(!c)return null;o.cxc=1;c.spent=(c.spent||0)+(o.total||0);return stamp(c)};
/* mesa: cuando el dueño cobra, cada persona que dejó su número suma lo que pagó y su sello */
J.credit=(S,mesa,orders,pid)=>{J.ensure(S);const out=[];J.claims(S,mesa).filter(x=>pid==null||x.pid===pid).forEach(x=>{const c=S.clients[x.phone];if(!c)return;
 const os=orders.filter(o=>String(o.mesa)===String(mesa)&&o.pid===x.pid&&o.paid&&!o.cxc);if(!os.length)return;os.forEach(o=>o.cxc=1);
 const sum=os.reduce((a,o)=>a+o.total,0)-(x.used&&!x.dc?x.amt:0);if(x.used)x.dc=1;c.spent=(c.spent||0)+Math.max(0,sum);const r=stamp(c);out.push({c,...r})});return out};
/* al cobrar: aplica los descuentos de esa persona (o de toda la mesa) */
J.settle=(S,mesa,pid,due)=>{let left=Math.max(0,due),ap=0;J.claims(S,mesa).filter(c=>!c.used&&(pid==null||c.pid===pid)).forEach(c=>{const a=Math.min(c.amt,left);left-=a;ap+=a;c.used=true;c.amt=a});return ap};
/* al cerrar la mesa: lo consumido queda como gastado de cada cliente */
J.closeMesa=(S,mesa,orders)=>{J.ensure(S);J.credit(S,mesa,orders,null);delete S.mdto[mesa];delete S.mp[mesa]};
J.liveSpent=(S,c)=>c.spent||0;

/* ---------- piezas para el cliente ---------- */
const SEAL='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l4 4.3 5.8-.9 1.6 5.6 5.4 2.4-1.9 5.6 1.9 5.6-5.4 2.4-1.6 5.6-5.8-.9L20 37l-4-4.3-5.8.9-1.6-5.6-5.4-2.4L5.1 20 3.2 14.4l5.4-2.4 1.6-5.6 5.8.9z" class="cx-sf"/><path d="M13 20.5l4.5 4.5 9.5-10" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
J.stamps=(c,big)=>{const n=c?c.stamps||0:0,m=J.cfg.meta;
 return `<div class="cx-st${big?' cx-lg':''}" role="img" aria-label="${n} de ${m} sellos">${[...Array(m)].map((_,i)=>`<i class="${i<n?'on':''}${i===m-1?' gift':''}" style="--i:${i}">${i<n?SEAL:i===m-1?'<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="8" y="16" width="24" height="18" rx="3" class="cx-gb"/><rect x="6" y="11" width="28" height="7" rx="2" class="cx-gb"/><path d="M20 11v23" stroke="currentColor" stroke-width="3"/><path d="M20 11c-3-6-9-5-8-1s8 1 8 1 7 3 8-1-5-5-8 1" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>':`<b>${i+1}</b>`}</i>`).join('')}</div>`};
J.stampLine=c=>{if(!c)return '';const m=J.cfg.meta,n=c.stamps||0;return c.pend?`¡Premio listo: ${esc(J.cfg.premio)}! Muéstrale esta pantalla al mesero.`:n?`Llevas ${n} de ${m} sellos. ${m-n===1?'¡A la próxima':'A las '+m+' '+J.cfg.unidad} te ganas ${esc(J.cfg.premio)}.`:`Llevas 0 de ${m} sellos. A las ${m} ${J.cfg.unidad} te ganas ${esc(J.cfg.premio)}.`};
const LEGAL=()=>`Autorizo a ${esc(J.cfg.negocio)} a guardar mi nombre y mi WhatsApp para llevar mis sellos de cliente y enviarme promociones por WhatsApp.`;
J.offer=({S,mesa,me,due,closedNo})=>{J.ensure(S);const cl=J.claimOf(S,mesa,me.pid),d=J.cfg.descuento;
 if(cl){const c=S.clients[cl.phone];return `<div class="cx-card ok"><div class="cx-hd"><span class="cx-badge">${cl.amt?'−'+cop(cl.amt):(c?c.stamps||0:0)+'/'+J.cfg.meta}</span><div><b>${cl.amt?`¡Listo, ${esc(cl.name)}! Te descontamos ${cop(cl.amt)}`:`¡Hola de nuevo, ${esc(cl.name)}! Llevas ${c?c.stamps||0:0} de ${J.cfg.meta}`}</b><small>${cl.amt?'Se ve en tu cuenta. ':(J.cfg.soloPrimeraVez&&c&&c.dto?`El descuento de ${cop(d)} fue para tu primera vez. `:'')}${J.stampedToday(c)?'Tu sello de hoy ya quedó.':'Tu sello de hoy se suma cuando pagues.'}</small></div></div>${J.stamps(c,true)}<p class="cx-line">${J.stampLine(c)}</p></div>`}
 if(closedNo)return `<button class="cx-re" data-cx="re">¿Cambiaste de idea? Deja tus datos y ${due>0?`ahorra ${cop(d)}`:'suma tu sello'}</button>`;
 const known=me.phone&&S.clients[me.phone];
 return `<div class="cx-card" id="cxForm"><div class="cx-hd"><span class="cx-badge">${due>0?'−'+cop(d):'Sello'}</span><div><b>${due>0?`¿Te descontamos ${cop(d)} hoy?`:'Suma tu sello de hoy'}</b><small>${due>0?'Déjanos tu nombre y tu WhatsApp y se descuenta de tu cuenta de una.':'Déjanos tu nombre y tu WhatsApp.'} A las ${J.cfg.meta} ${J.cfg.unidad} te ganas ${esc(J.cfg.premio)}.</small></div></div>
 ${J.stamps(known?S.clients[me.phone]:null)}
 <div class="cx-f"><label for="cxN">Nombre</label><input id="cxN" autocomplete="given-name" value="${esc(/^Invitado/.test(me.name||'')?'':me.name||'')}" placeholder="Tu nombre"></div>
 <div class="cx-f"><label for="cxP">WhatsApp</label><input id="cxP" inputmode="tel" autocomplete="tel" value="${esc(me.phone?J.fmt(me.phone):'')}" placeholder="300 123 4567"></div>
 <label class="cx-ok"><input type="checkbox" id="cxOk"><span>${LEGAL()} <button type="button" class="cx-more" data-cx="more">Ver aviso</button></span></label>
 <div class="cx-aviso" id="cxAv" hidden><b>Aviso de privacidad corto</b><br>Responsable: ${esc(J.cfg.negocio)}. Para qué: llevar tus sellos de cliente frecuente y mandarte promociones del negocio por WhatsApp. Tus derechos: conocer, actualizar, corregir o pedir que borren tus datos y retirar esta autorización cuando quieras (Ley 1581 de 2012). Para dejar de recibir mensajes, responde NO por WhatsApp. Tus datos no se venden ni se comparten.</div>
 <p class="cx-hi" id="cxHi" hidden></p>
 <p class="cx-err" id="cxErr" hidden></p>
 <div class="cx-acts"><button class="cx-go" data-cx="go">${due>0?`Aplicar descuento de ${cop(d)}`:'Sumar mi sello'}</button><button class="cx-no" data-cx="no">No, gracias</button></div></div>`};
/* conecta el formulario: onApply({name,phone}) guarda y devuelve un error o nada; redraw() vuelve a pintar */
J.bindOffer=(root,{onApply,onNo,onRe,S})=>{const pi=root.querySelector('#cxP'),hi=root.querySelector('#cxHi');
 if(pi&&hi&&S){const chk=()=>{const ph=J.norm(pi.value);if(ph&&!(S.clients||{})[ph])J.buscar(ph,()=>{J.ensure(S);chk()});const c=ph&&(S.clients||{})[ph];hi.hidden=!c;if(c)hi.innerHTML=`¡Hola, ${esc(c.name)}! Llevas <b>${c.stamps||0} de ${J.cfg.meta}</b> sellos${c.pend?' y tienes un premio listo':''}.${J.cfg.soloPrimeraVez&&c.dto?' El descuento ya lo usaste la primera vez.':''}`};pi.addEventListener('input',chk);chk()}
root.querySelectorAll('[data-cx]').forEach(b=>b.onclick=e=>{e.preventDefault();const k=b.dataset.cx;
 if(k==='more'){const a=root.querySelector('#cxAv');if(a)a.hidden=!a.hidden;return}
 if(k==='no'){onNo&&onNo();return}if(k==='re'){onRe&&onRe();return}
 if(k==='go'){const err=t=>{const p=root.querySelector('#cxErr');p.textContent=t;p.hidden=false};
  const name=(root.querySelector('#cxN').value||'').trim().replace(/\s+/g,' ').slice(0,30),phone=J.norm(root.querySelector('#cxP').value);
  if(!name){err('Escribe tu nombre.');root.querySelector('#cxN').focus();return}
  if(!phone){err('Escribe tu WhatsApp de 10 dígitos, que empiece por 3.');root.querySelector('#cxP').focus();return}
  if(!root.querySelector('#cxOk').checked){err('Marca la autorización para guardar tus datos.');return}
  const r=onApply({name,phone});if(r)err(r)}})};


/* ---------- tarjeta de sellos a la vista + aviso fijo ---------- */
J.seed=(S,list)=>{J.ensure(S);if(S.cxSeed)return false;const now=Date.now(),d=864e5;
 list.forEach(([name,phone,visits,stamps,pend,spent,ago,src])=>{if(!S.clients[phone])S.clients[phone]={phone,name,src:src||'mesa',first:now-d*(ago+25),okAt:'',promo:true,visits,spent,stamps,pend,given:0,dto:J.cfg.descuento,demo:true,last:now-d*ago}});S.cxSeed=1;return true};
let LC=null;
const myClient=(S,mesa,me)=>{if(!me)return null;const cl=J.claimOf(S,mesa,me.pid);return (cl&&S.clients[cl.phone])||(me.phone&&S.clients[me.phone])||null};
J.loyalty=(S,mesa,me)=>{const cl=J.claimOf(S,mesa,me.pid),c=myClient(S,mesa,me),d=J.cfg.descuento,n=c?c.stamps||0:0;
 return `<section class="cx-loy" aria-label="Tarjeta de sellos"><div class="cx-lh"><div><small>TARJETA DE SELLOS · ${esc(J.cfg.negocio).toUpperCase()}</small><b>${c&&c.pend?`¡${esc(me.name)}, tienes un premio!`:c?`${esc(me.name)}, llevas ${n} de ${J.cfg.meta} sellos`:`${esc(me.name)}, empieza tu tarjeta`}</b></div>${d&&!cl?`<span class="cx-coin"><small>AHORRA</small>${cop(d)}</span>`:''}</div>
 ${J.stamps(c,true)}
 <p class="cx-prz"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v10H4zM2 7h20v4H2zM12 7v14M12 7C10 2 6 3 7 6s5 1 5 1 4 2 5-1-3-4-5 1"/></svg>A las ${J.cfg.meta} ${J.cfg.unidad}: <b>${esc(J.cfg.premio)}</b></p>
 ${cl?`<p class="cx-done">✓ Ya dejaste tu WhatsApp${cl.amt?`: te descontamos ${cop(cl.amt)} al pagar.`:'.'} ${J.stampedToday(c)?'Tu sello de hoy ya quedó.':'Tu sello de hoy se suma cuando pagues.'}</p>`:`${d?`<p class="cx-promo">Deja tu WhatsApp al pagar y ahorra <b>${cop(d)}</b>. Cada vez que pagas sumas un sello.</p>`:''}<button class="cx-go" data-cxopen type="button">${d?`Dejar mi WhatsApp y ahorrar ${cop(d)}`:'Dejar mi WhatsApp y sumar sellos'}</button>`}</section>`};
J.mountLoyalty=ctx=>{J.css();LC=ctx;let p=document.getElementById('cxPill');if(!p){p=document.createElement('button');p.id='cxPill';p.type='button';p.className='cx-pill';document.body.appendChild(p);p.onclick=()=>J.openCard()}
 document.addEventListener('click',e=>{if(e.target.closest('[data-cxopen]')){e.preventDefault();J.openCard()}});
 /* el aviso fijo se esconde mientras la tarjeta está a la vista */
 const sl=document.getElementById(ctx.slot);if(sl&&window.IntersectionObserver)new IntersectionObserver(es=>{J._inView=es[0].isIntersecting&&es[0].intersectionRatio>.25;J.refreshLoyalty()},{threshold:[0,.25,.5]}).observe(sl);J.refreshLoyalty()};
J.refreshLoyalty=()=>{if(!LC)return;const S=LC.getS(),me=LC.me(),mesa=LC.mesa(),on=LC.visible()&&me&&mesa,slot=document.getElementById(LC.slot),p=document.getElementById('cxPill');
 if(slot)slot.innerHTML=on?J.loyalty(S,mesa,me):'';if(!p)return;p.hidden=!on||!!J._inView||!!document.getElementById('cxName');if(!on)return;
 const cl=J.claimOf(S,mesa,me.pid),c=myClient(S,mesa,me),d=J.cfg.descuento;
 p.innerHTML=cl||!d?`<span class="cx-pc">★</span><span><b>${c?c.stamps||0:0}/${J.cfg.meta}</b><small>sellos</small></span>`:`<span class="cx-pc">$</span><span><b>−${cop(d)}</b><small>deja tu WhatsApp</small></span>`;
 p.setAttribute('aria-label',cl||!d?'Ver mi tarjeta de sellos':`Ahorra ${cop(d)} dejando tu WhatsApp`)};
J.openCard=()=>{if(!LC)return;const me=LC.me(),mesa=LC.mesa();if(!me||!mesa)return;let o=document.getElementById('cxCard');if(o)o.remove();
 o=document.createElement('div');o.id='cxCard';o.className='cx-ov cx-bot';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Tarjeta de sellos');document.body.appendChild(o);
 const close=()=>{o.remove();J.refreshLoyalty()};let no=false;
 const draw=()=>{const S=LC.getS();o.innerHTML=`<div class="cx-sheet"><button class="cx-x" type="button" aria-label="Cerrar">×</button><h2>Tu tarjeta de sellos</h2><p class="cx-s">${J.cfg.descuento?`Deja tu nombre y tu WhatsApp y te descontamos ${cop(J.cfg.descuento)} cuando pidas la cuenta. `:''}Cada vez que pagas sumas un sello (uno por día).</p>${no?'<p class="cx-s">Listo, no pasa nada. Puedes dejarlo cuando pidas la cuenta.</p><button class="cx-no" type="button" data-cxc>Cerrar</button>':J.offer({S,mesa,me:LC.me(),due:J.cfg.descuento||0})}${J.claimOf(S,mesa,LC.me().pid)?'<button class="cx-no" type="button" data-cxc style="width:100%;margin-top:4px">Seguir viendo la carta</button>':''}</div>`;
  o.querySelector('.cx-x').onclick=close;o.querySelectorAll('[data-cxc]').forEach(b=>b.onclick=close);
  J.bindOffer(o,{S:LC.getS(),onApply:x=>{const r=LC.apply(x);if(r)return r;draw();J.refreshLoyalty()},onNo:()=>{no=true;draw()}})};
 o.onclick=e=>{if(e.target===o)close()};draw()};

/* ventana de bienvenida: el nombre de quien pide */
J.askName=({S,mesa,me,onDone,canClose,canSwap})=>{J.css();let o=document.getElementById('cxName');if(o)o.remove();
 const others=((S.mp||{})[mesa]||[]).filter(p=>!me||p.pid!==me.pid).map(p=>p.name);
 o=document.createElement('div');o.id='cxName';o.className='cx-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','cxNT');
 o.innerHTML=`<div class="cx-pane"><div class="cx-orb" aria-hidden="true"><span>${mesa}</span><small>MESA</small></div>
 <p class="cx-k">${esc(J.cfg.negocio)} · Mesa ${esc(mesa)}</p><h2 id="cxNT">¿Cómo te llamas?</h2>
 <p class="cx-s">Solo tu nombre, para saber qué pidió cada quien. Si vienen varios, cada uno escanea el código de la mesa con su celular.</p>
 ${others.length?`<div class="cx-who"><small>Ya están en la mesa</small><div>${others.map(n=>`<span>${esc(n)}</span>`).join('')}</div></div>`:''}
 <form id="cxNF"><input id="cxNI" autocomplete="given-name" maxlength="20" placeholder="Tu nombre" value="${esc(me&&!/^Invitado/.test(me.name)?me.name:'')}" aria-label="Tu nombre"><button class="cx-go" type="submit">Entrar a la mesa</button></form>
 <button class="cx-no" id="cxGuest" type="button">Entrar como invitado</button>${canSwap?'<button class="cx-more" id="cxSwap" type="button" style="margin-top:12px">Pasarle el celular a otra persona de la mesa</button>':''}${canClose?'<button class="cx-x" id="cxNX" type="button" aria-label="Cerrar">×</button>':''}</div>`;
 document.body.appendChild(o);const inp=o.querySelector('#cxNI');setTimeout(()=>{try{inp.focus()}catch(e){}},60);
 let nw=false;const fin=name=>{o.removeAttribute('id');o.classList.add('out');setTimeout(()=>o.remove(),260);onDone(name,nw)};
 const sw=o.querySelector('#cxSwap');if(sw)sw.onclick=()=>{nw=true;inp.value='';o.querySelector('#cxNT').textContent='¿Quién pide ahora?';sw.remove();inp.focus()};
 o.querySelector('#cxNF').onsubmit=e=>{e.preventDefault();const v=inp.value.trim().replace(/\s+/g,' ').split(' ')[0].slice(0,20);if(!v){inp.focus();inp.classList.add('bad');return}fin(v.charAt(0).toLocaleUpperCase('es-CO')+v.slice(1))};
 o.querySelector('#cxGuest').onclick=()=>fin(null);const x=o.querySelector('#cxNX');if(x)x.onclick=()=>{o.remove()}};

/* ---------- la pestaña Clientes de la app del dueño ---------- */
J.ownerView=S=>{J.ensure(S);const L=Object.values(S.clients).sort((a,b)=>(b.last||0)-(a.last||0));
 const pend=L.reduce((s,c)=>s+(c.pend||0),0),dto=L.reduce((s,c)=>s+(c.dto||0),0),nuevos=L.filter(c=>new Date(c.first).toDateString()===new Date().toDateString()).length;
 return `<div class="cx-k3"><div><b>${L.length}</b><small>Clientes</small></div><div><b>${nuevos}</b><small>Nuevos hoy</small></div><div><b>${pend}</b><small>Premios por entregar</small></div></div>
 <div class="cx-srch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="cxQ" type="search" placeholder="Buscar por nombre o número" aria-label="Buscar cliente"></div>
 <p class="cx-note">Aquí quedan quienes dejaron su nombre y WhatsApp y aceptaron la autorización. El sello se suma solo cuando cobras ${J.cfg.unidad==='pedidos'?'el pedido entregado':'la cuenta'}, máximo uno por día; a ${J.cfg.unidad==='pedidos'?'los':'las'} ${J.cfg.meta} se ganan <b>${esc(J.cfg.premio)}</b>.${J.cfg.descuento?` Descuentos dados: <b>${cop(dto)}</b>.`:''}</p>
 <div class="cx-list">${L.length?L.map(c=>{const sp=J.liveSpent(S,c);return `<article class="cx-cl${c.pend?' prize':''}" data-s="${esc((c.name+' '+c.phone).toLowerCase())}">
  <div class="cx-top"><span class="cx-av" aria-hidden="true">${esc((c.name||'?').trim().charAt(0).toUpperCase())}</span><div class="cx-nm"><b>${esc(c.name)}${c.demo?'<span class="cx-tagx">Ejemplo</span>':''}</b><small>${J.fmt(c.phone)} · ${c.src==='domicilio'?'Domicilio':'En el local'}${c.promo?'':' · <em>No quiere promociones</em>'}</small></div>${c.pend?`<span class="cx-pz">Premio</span>`:''}</div>
  <div class="cx-nums"><div><b>${c.visits||0}</b><small>${(c.visits||0)===1?'Visita':'Visitas'}</small></div><div><b>${cop(sp)}</b><small>Gastado</small></div><div><b>${hoyTxt(c.last)}</b><small>Última visita</small></div></div>
  ${J.stamps(c)}${c.pend?`<p class="cx-line">Premio listo por entregar: ${esc(J.cfg.premio)}.</p>`:''}
  <div class="cx-a">${c.pend?`<button class="cx-go" data-cxg="${c.phone}">Premio entregado</button>`:''}${c.promo?`<a class="cx-wa" href="https://wa.me/57${c.phone}" target="_blank" rel="noopener">WhatsApp</a>`:''}<button class="cx-sm" data-cxp="${c.phone}">${c.promo?'No quiere promociones':'Volver a enviarle promociones'}</button><button class="cx-sm del" data-cxd="${c.phone}">Borrar sus datos</button></div></article>`}).join(''):`<div class="cx-empty"><b>Todavía no hay clientes</b><span>Cuando alguien deje su nombre y WhatsApp al pedir la cuenta, aparece aquí con sus visitas y sellos.</span></div>`}</div>`};
/* búsqueda sin volver a pintar (no pierde el foco) */
J.bindOwner=root=>{const q=root.querySelector('#cxQ');if(q)q.oninput=()=>{const v=q.value.trim().toLowerCase().replace(/\s+/g,'');root.querySelectorAll('.cx-cl').forEach(a=>{a.hidden=!!v&&!a.dataset.s.replace(/\s+/g,'').includes(v)})}};
/* acciones del dueño: devuelve un texto si cambió algo (para guardar y avisar) */
J.ownerAct=(S,t)=>{J.ensure(S);
 const g=t.closest('[data-cxg]');if(g){const c=S.clients[g.dataset.cxg];if(c&&c.pend){c.pend=0;c.stamps=0;c.given=(c.given||0)+1;return `Premio entregado a ${esc(c.name)}. Su tarjeta vuelve a 0`}return null}
 const p=t.closest('[data-cxp]');if(p){const c=S.clients[p.dataset.cxp];if(c){c.promo=!c.promo;return c.promo?`${esc(c.name)} vuelve a recibir promociones`:`Listo, no le enviamos más promociones a ${esc(c.name)}`}return null}
 const d=t.closest('[data-cxd]');if(d){if(!d.dataset.arm){d.dataset.arm=1;d.textContent='Toca otra vez para borrar';return null}const c=S.clients[d.dataset.cxd];if(c){delete S.clients[d.dataset.cxd];return `Datos de ${esc(c.name)} borrados`}}
 return null};

/* ---------- estilos (toman los colores de cada página) ---------- */
J.css=()=>{if(document.getElementById('cxCss'))return;const s=document.createElement('style');s.id='cxCss';s.textContent=`
.cx-card{--a:var(--cx-acc,#ffc94d);position:relative;margin:14px 0;padding:16px;border-radius:22px;background:linear-gradient(160deg,color-mix(in srgb,var(--a) 16%,var(--cx-card,#1a1a1a)),var(--cx-card,#1a1a1a) 60%);border:1px solid color-mix(in srgb,var(--a) 45%,var(--cx-line,#333));box-shadow:0 18px 40px -22px color-mix(in srgb,var(--a) 70%,transparent),inset 0 1px 0 rgba(255,255,255,.08);overflow:hidden;text-align:left}
.cx-card::before{content:"";position:absolute;inset:-40% -20% auto auto;width:70%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--a) 35%,transparent),transparent 65%);pointer-events:none}
.cx-card.ok{--a:var(--cx-ok,#2fd27a)}
.cx-hd{position:relative;display:flex;gap:12px;align-items:center}
.cx-hd b{display:block;font-size:17px;line-height:1.2;color:var(--cx-ink,#fff)}
.cx-hd small{display:block;margin-top:3px;font-size:13.5px;line-height:1.35;color:var(--cx-mute,#bbb)}
.cx-badge{flex:none;display:grid;place-items:center;min-width:66px;height:66px;padding:0 8px;border-radius:20px;font-weight:900;font-size:16px;letter-spacing:-.02em;color:#140b05;background:linear-gradient(145deg,#fff6d6,var(--a) 55%,color-mix(in srgb,var(--a) 60%,#000));box-shadow:0 10px 22px -8px var(--a),inset 0 -4px 0 rgba(0,0,0,.18),inset 0 2px 0 rgba(255,255,255,.6);transform:rotate(-4deg)}
.cx-st{position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:14px 0 4px;justify-items:center}
.cx-st i{width:100%;max-width:50px;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--cx-ink,#fff) 6%,transparent);border:2px dashed color-mix(in srgb,var(--cx-ink,#fff) 22%,transparent);color:var(--cx-mute,#aaa);font-style:normal}
.cx-st i b{font-size:14px;font-weight:800;opacity:.7}
.cx-st i svg{width:72%;height:72%}
.cx-st i.on{border:0;background:none;filter:drop-shadow(0 6px 10px color-mix(in srgb,var(--cx-acc,#ffc94d) 50%,transparent));animation:cxPop .5s calc(var(--i)*.08s) cubic-bezier(.3,1.6,.5,1) both}
.cx-st i.on svg{width:100%;height:100%}
.cx-sf{fill:var(--cx-acc,#ffc94d);stroke:color-mix(in srgb,var(--cx-acc,#ffc94d) 60%,#000);stroke-width:1.2}
.cx-st i.gift{color:var(--cx-acc,#ffc94d);border-style:solid;border-color:color-mix(in srgb,var(--cx-acc,#ffc94d) 55%,transparent)}
.cx-gb{fill:color-mix(in srgb,var(--cx-acc,#ffc94d) 30%,transparent);stroke:currentColor;stroke-width:2.4}
.cx-st.cx-lg i{max-width:54px}
@keyframes cxPop{from{transform:scale(.2) rotate(-40deg);opacity:0}}
.cx-line{position:relative;margin:6px 0 0;font-size:14px;color:var(--cx-ink,#fff);font-weight:600}
.cx-f{position:relative;margin-top:10px}
.cx-f label{display:block;font-size:13px;font-weight:700;color:var(--cx-mute,#bbb);margin-bottom:4px}
.cx-f input,#cxNI{width:100%;min-height:50px;font:inherit;font-size:17px;padding:0 14px;border-radius:14px;border:1px solid var(--cx-line,#444);background:var(--cx-in,rgba(0,0,0,.25));color:var(--cx-ink,#fff)}
.cx-f input:focus,#cxNI:focus{outline:3px solid var(--cx-acc,#ffc94d);outline-offset:1px}
.cx-ok{position:relative;display:flex;gap:10px;align-items:flex-start;margin-top:12px;font-size:13px;line-height:1.4;color:var(--cx-mute,#bbb);cursor:pointer}
.cx-ok input{flex:none;width:22px;height:22px;margin:1px 0 0;accent-color:var(--cx-acc,#ffc94d)}
.cx-more{background:none;border:0;padding:0;font:inherit;font-weight:800;color:var(--cx-acc,#ffc94d);text-decoration:underline;cursor:pointer}
.cx-aviso{position:relative;margin-top:8px;padding:10px 12px;border-radius:12px;background:var(--cx-in,rgba(0,0,0,.25));font-size:12.5px;line-height:1.45;color:var(--cx-mute,#bbb)}
.cx-aviso b{color:var(--cx-ink,#fff)}
.cx-err{position:relative;margin:10px 0 0;font-size:14px;font-weight:700;color:#ff5a6e}
.cx-acts{position:relative;display:grid;grid-template-columns:1fr;gap:8px;margin-top:14px}
.cx-go{min-height:52px;border:0;border-radius:16px;font:inherit;font-weight:900;font-size:16px;cursor:pointer;color:#140b05;background:linear-gradient(180deg,color-mix(in srgb,var(--cx-acc,#ffc94d) 70%,#fff),var(--cx-acc,#ffc94d));box-shadow:0 10px 22px -10px var(--cx-acc,#ffc94d),inset 0 -3px 0 rgba(0,0,0,.18)}
.cx-no{min-height:48px;border-radius:16px;font:inherit;font-weight:800;font-size:15px;cursor:pointer;color:var(--cx-ink,#fff);background:transparent;border:1.5px solid var(--cx-line,#555)}
.cx-re{display:block;width:100%;margin:12px 0;min-height:46px;border-radius:14px;border:1.5px dashed color-mix(in srgb,var(--cx-acc,#ffc94d) 60%,transparent);background:transparent;color:var(--cx-acc,#ffc94d);font:inherit;font-weight:800;cursor:pointer}
.cx-ov{position:fixed;inset:0;z-index:90;display:grid;place-items:center;padding:18px;background:radial-gradient(ellipse at 50% 30%,color-mix(in srgb,var(--cx-acc,#ffc94d) 22%,rgba(0,0,0,.82)),rgba(0,0,0,.9) 70%);backdrop-filter:blur(8px);animation:cxIn .3s}
.cx-ov.out{opacity:0;transition:opacity .25s}
@keyframes cxIn{from{opacity:0}}
.cx-pane{position:relative;width:min(420px,100%);padding:26px 20px 20px;border-radius:28px;text-align:center;background:linear-gradient(170deg,color-mix(in srgb,var(--cx-acc,#ffc94d) 12%,var(--cx-card,#1b1b1b)),var(--cx-card,#1b1b1b));border:1px solid color-mix(in srgb,var(--cx-acc,#ffc94d) 40%,var(--cx-line,#333));box-shadow:0 30px 80px -20px rgba(0,0,0,.8);color:var(--cx-ink,#fff);animation:cxUp .45s cubic-bezier(.2,1.3,.4,1)}
@keyframes cxUp{from{transform:translateY(30px) scale(.96);opacity:0}}
.cx-orb{width:92px;height:92px;margin:-62px auto 10px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#140b05;background:radial-gradient(circle at 35% 30%,#fff8de,var(--cx-acc,#ffc94d) 50%,color-mix(in srgb,var(--cx-acc,#ffc94d) 50%,#000));box-shadow:0 16px 30px -8px var(--cx-acc,#ffc94d),inset 0 -6px 0 rgba(0,0,0,.2),0 0 0 6px color-mix(in srgb,var(--cx-acc,#ffc94d) 25%,transparent)}
.cx-orb span{font-size:36px;font-weight:900;line-height:1}.cx-orb small{font-size:10px;font-weight:900;letter-spacing:.14em}
.cx-k{margin:0;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--cx-acc,#ffc94d)}
.cx-pane h2{margin:6px 0 6px;font-size:30px;line-height:1.05;color:var(--cx-ink,#fff)}
.cx-s{margin:0 0 14px;color:var(--cx-mute,#bbb);font-size:15px;line-height:1.4}
.cx-who{margin:0 0 14px}.cx-who small{display:block;font-size:12px;font-weight:800;color:var(--cx-mute,#bbb);margin-bottom:6px}
.cx-who div{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.cx-who span{padding:5px 12px;border-radius:999px;background:color-mix(in srgb,var(--cx-acc,#ffc94d) 18%,transparent);font-weight:800;font-size:14px}
#cxNF{display:grid;gap:10px;margin-bottom:8px}#cxNI{text-align:center;font-size:20px;font-weight:700}#cxNI.bad{border-color:#ff5a6e}
.cx-pane .cx-no{width:100%}
.cx-x{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;background:none;font-size:28px;color:var(--cx-mute,#bbb);cursor:pointer}
.cx-k3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:4px 0 12px}
.cx-k3 div{padding:12px 10px;border-radius:18px;background:var(--cx-card,#1b1b1b);border:1px solid var(--cx-line,#333)}
.cx-k3 b{display:block;font-size:24px;font-weight:900;color:var(--cx-ink,#fff)}.cx-k3 small{font-size:12px;font-weight:700;color:var(--cx-mute,#bbb)}
.cx-srch{display:flex;align-items:center;gap:8px;padding:0 14px;border-radius:16px;background:var(--cx-card,#1b1b1b);border:1px solid var(--cx-line,#333);margin-bottom:10px}
.cx-srch svg{width:20px;height:20px;fill:none;stroke:var(--cx-mute,#bbb);stroke-width:2.4;stroke-linecap:round;flex:none}
.cx-srch input{flex:1;min-height:50px;border:0;background:none;font:inherit;font-size:16px;color:var(--cx-ink,#fff)}
.cx-srch input:focus{outline:none}.cx-srch:focus-within{outline:3px solid var(--cx-acc,#ffc94d)}
.cx-note{margin:0 0 12px;font-size:13.5px;color:var(--cx-mute,#bbb);line-height:1.45}.cx-note b{color:var(--cx-ink,#fff)}
.cx-list{display:grid;gap:10px}
.cx-cl{padding:14px;border-radius:20px;background:var(--cx-card,#1b1b1b);border:1px solid var(--cx-line,#333)}
.cx-cl.prize{border-color:var(--cx-acc,#ffc94d);box-shadow:0 0 0 1px var(--cx-acc,#ffc94d),0 14px 30px -18px var(--cx-acc,#ffc94d)}
.cx-top{display:flex;align-items:center;gap:12px}
.cx-av{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:20px;color:#140b05;background:linear-gradient(145deg,#fff2c9,var(--cx-acc,#ffc94d))}
.cx-nm{flex:1}.cx-nm b{display:block;font-size:17px;color:var(--cx-ink,#fff)}.cx-nm small{font-size:13px;color:var(--cx-mute,#bbb)}.cx-nm em{color:#ff7a8a;font-style:normal;font-weight:700}
.cx-pz{padding:4px 10px;border-radius:999px;font-size:12px;font-weight:900;color:#140b05;background:var(--cx-acc,#ffc94d);animation:cxPulse 1.6s ease-in-out infinite}
@keyframes cxPulse{50%{box-shadow:0 0 0 6px color-mix(in srgb,var(--cx-acc,#ffc94d) 25%,transparent)}}
.cx-nums{display:grid;grid-template-columns:.7fr 1fr 1.2fr;gap:6px;margin-top:12px}
.cx-nums div{padding:8px;border-radius:12px;background:var(--cx-in,rgba(255,255,255,.04))}
.cx-nums b{display:block;font-size:15px;color:var(--cx-ink,#fff)}.cx-nums small{font-size:11.5px;color:var(--cx-mute,#bbb);font-weight:700}
.cx-cl .cx-st{margin:12px 0 0;gap:6px}.cx-cl .cx-st i{max-width:34px}
.cx-hi{position:relative;margin:10px 0 0;padding:8px 12px;border-radius:12px;font-size:14px;font-weight:700;color:var(--cx-ink,#fff);background:color-mix(in srgb,var(--cx-ok,#2fd27a) 18%,transparent)}.cx-hi b{color:var(--cx-ok,#2fd27a)}
.cx-a{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.cx-a .cx-go{min-height:44px;padding:0 14px;font-size:14px}
.cx-wa{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:14px;font-weight:800;font-size:14px;text-decoration:none;color:#fff;background:#1fa855}
.cx-sm{min-height:44px;padding:0 12px;border-radius:14px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;color:var(--cx-mute,#bbb);background:transparent;border:1px solid var(--cx-line,#444)}
.cx-sm.del[data-arm]{color:#fff;background:#c8102e;border-color:#c8102e}
.cx-empty{display:grid;gap:4px;padding:28px 16px;text-align:center;border-radius:20px;border:1.5px dashed var(--cx-line,#444);color:var(--cx-mute,#bbb)}.cx-empty b{color:var(--cx-ink,#fff)}
.cx-pers{margin:12px 0 4px;padding:10px 12px;border-radius:16px;background:var(--cx-in,rgba(255,255,255,.04));border:1px solid var(--cx-line,#333)}
.cx-pers.me{border-color:color-mix(in srgb,var(--cx-acc,#ffc94d) 55%,var(--cx-line,#333))}
.cx-ph{display:flex;justify-content:space-between;gap:8px;align-items:baseline;font-weight:800;color:var(--cx-ink,#fff)}
.cx-ph small{font-weight:700;color:var(--cx-mute,#bbb);font-size:13px}
.cx-tg{margin:0 0 6px;font-size:13px;font-weight:800;color:var(--cx-mute,#bbb)}
.cx-seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:4px;border-radius:16px;background:var(--cx-in,rgba(255,255,255,.05));border:1px solid var(--cx-line,#333);margin:4px 0 10px}
.cx-seg button{min-height:48px;border-radius:12px;border:0;background:none;font:inherit;font-weight:800;font-size:14.5px;color:var(--cx-mute,#bbb);cursor:pointer;line-height:1.15}
.cx-seg button small{display:block;font-size:12px;font-weight:600}
.cx-seg button[aria-pressed=true]{background:var(--cx-acc,#ffc94d);color:#140b05}
.cx-yo{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 12px;border-radius:999px;font:inherit;font-weight:800;font-size:14px;cursor:pointer;color:var(--cx-ink,#fff);background:color-mix(in srgb,var(--cx-acc,#ffc94d) 18%,transparent);border:1px solid color-mix(in srgb,var(--cx-acc,#ffc94d) 50%,transparent)}
.cx-yo i{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:12px;color:#140b05;background:var(--cx-acc,#ffc94d)}

.cx-loy{position:relative;margin:16px 0 6px;padding:16px;border-radius:24px;text-align:left;overflow:hidden;color:var(--cx-ink,#fff);background:radial-gradient(120% 90% at 100% 0,color-mix(in srgb,var(--cx-acc,#ffc94d) 30%,transparent),transparent 55%),linear-gradient(160deg,color-mix(in srgb,var(--cx-acc,#ffc94d) 10%,var(--cx-card,#1b1b1b)),var(--cx-card,#1b1b1b));border:1px solid color-mix(in srgb,var(--cx-acc,#ffc94d) 50%,var(--cx-line,#333));box-shadow:0 22px 44px -24px color-mix(in srgb,var(--cx-acc,#ffc94d) 80%,transparent),inset 0 1px 0 rgba(255,255,255,.1)}
.cx-loy::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,transparent 0 18px,rgba(255,255,255,.025) 18px 19px);pointer-events:none}
.cx-lh{position:relative;display:flex;gap:10px;align-items:flex-start;justify-content:space-between}
.cx-lh small{display:block;font-size:11px;font-weight:900;letter-spacing:.1em;color:var(--cx-acc,#ffc94d)}
.cx-lh b{display:block;font-size:19px;line-height:1.2;margin-top:2px}
.cx-coin{flex:none;display:grid;place-items:center;width:78px;height:78px;border-radius:50%;font-weight:900;font-size:17px;line-height:1;color:#140b05;background:radial-gradient(circle at 32% 28%,#fff8dc,var(--cx-acc,#ffc94d) 52%,color-mix(in srgb,var(--cx-acc,#ffc94d) 55%,#000));box-shadow:0 12px 24px -8px var(--cx-acc,#ffc94d),inset 0 -5px 0 rgba(0,0,0,.2),0 0 0 4px color-mix(in srgb,var(--cx-acc,#ffc94d) 30%,transparent);transform:rotate(8deg);animation:cxBob 3s ease-in-out infinite;align-content:center}
.cx-coin small{font-size:9px;letter-spacing:.12em;margin-bottom:3px}
@keyframes cxBob{50%{transform:rotate(-4deg) translateY(-4px)}}
.cx-prz{position:relative;display:flex;gap:8px;align-items:center;margin:8px 0 0;font-size:14px;color:var(--cx-mute,#bbb)}.cx-prz b{color:var(--cx-ink,#fff)}
.cx-prz svg{flex:none;width:20px;height:20px;fill:none;stroke:var(--cx-acc,#ffc94d);stroke-width:2;stroke-linejoin:round}
.cx-promo{position:relative;margin:12px 0 10px;padding:10px 12px;border-radius:14px;font-size:14.5px;font-weight:600;background:color-mix(in srgb,var(--cx-acc,#ffc94d) 16%,transparent);border:1px dashed color-mix(in srgb,var(--cx-acc,#ffc94d) 60%,transparent)}
.cx-promo b{color:var(--cx-acc,#ffc94d);font-size:16px}
.cx-loy .cx-go{position:relative;width:100%}
.cx-done{position:relative;margin:12px 0 0;font-weight:800;color:var(--cx-ok,#2fd27a)}
.cx-pill{position:fixed;right:0;top:58%;z-index:15;display:flex;align-items:center;gap:7px;padding:6px 10px 6px 6px;border:0;border-radius:18px 0 0 18px;font:inherit;cursor:pointer;color:#140b05;text-align:left;line-height:1.05;background:linear-gradient(160deg,#fff4cf,var(--cx-acc,#ffc94d));box-shadow:-6px 10px 24px -8px rgba(0,0,0,.7),0 0 0 2px color-mix(in srgb,var(--cx-acc,#ffc94d) 40%,transparent);animation:cxNudge 4s ease-in-out infinite}
.cx-pill[hidden]{display:none}
.cx-pill b{display:block;font-size:15px;font-weight:900}.cx-pill small{display:block;font-size:10px;font-weight:800;max-width:64px}
.cx-pc{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#140b05;color:var(--cx-acc,#ffc94d);font-weight:900;font-size:17px}
@keyframes cxNudge{0%,80%,100%{transform:none}85%{transform:translateX(-6px)}90%{transform:none}95%{transform:translateX(-3px)}}
.cx-bot{place-items:end center;padding:0}
.cx-sheet{position:relative;width:min(560px,100%);max-height:92vh;overflow:auto;padding:22px 18px calc(22px + env(safe-area-inset-bottom));border-radius:26px 26px 0 0;background:var(--cx-card,#1b1b1b);color:var(--cx-ink,#fff);border:1px solid var(--cx-line,#333);animation:cxUp .35s cubic-bezier(.2,1.2,.4,1)}
.cx-sheet h2{margin:0 40px 6px 0;font-size:24px;line-height:1.1;color:var(--cx-ink,#fff)}
.cx-sheet .cx-s{text-align:left}
.cx-tagx{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;font-size:11px;font-weight:800;color:var(--cx-mute,#bbb);border:1px solid var(--cx-line,#444);vertical-align:middle}
@media (prefers-reduced-motion:reduce){.cx-coin,.cx-pill{animation:none}}
@media (prefers-reduced-motion:reduce){.cx-st i.on,.cx-pz,.cx-pane,.cx-ov{animation:none}}
`;document.head.appendChild(s)};
window.JCClientes=J;
})();
