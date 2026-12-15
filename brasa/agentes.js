/* JC Motion · Asistentes del restaurante (demo)
   8 asistentes en la app del dueño: Reservas, Pedidos, Inasistencias, Reseñas,
   Promos, Inventario, Turnos y Página diaria. Todo vive dentro del estado del
   negocio (S), igual que clientes.js y horas.js. Los datos de ejemplo van marcados.
   API: JCAgentes.config({...}), css(), seed(S), ensure(S), hoy(S), sheet(key,S),
   act(S,el) -> {msg,keep}, pend(S), invView(S), asignar(S,{pers,fecha,hora}),
   reservar(S,{...}), resOf(S,mesa), resenar(S,{...}). */
(function(){
const A={cfg:{negocio:'Brasa Mayor',mesas:15,dueno:'Chef',carta:null}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cop=n=>'$'+Math.round(n||0).toLocaleString('es-CO');
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>{d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const hoyS=()=>ymd();
const DIAS=['L','M','M','J','V','S','D'],DIASL=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const dow=d=>((d||new Date()).getDay()+6)%7; /* 0 = lunes */
A.config=o=>{Object.assign(A.cfg,o||{});return A};
A.esc=esc;A.cop=cop;A.hoyS=hoyS;

/* ---------- horas ---------- */
A.HORAS=['12:00 m.','1:00 p. m.','2:00 p. m.','6:00 p. m.','7:00 p. m.','7:30 p. m.','8:00 p. m.','9:00 p. m.'];
const mins=h=>{const m=String(h||'').match(/(\d{1,2}):(\d{2})\s*(a|p|m)?/i);if(!m)return 0;let H=+m[1]%12;const t=(m[3]||'').toLowerCase();if(t==='p')H+=12;if(t==='m'&&+m[1]===12)H=12;return H*60+ +m[2]};
A.mins=mins;

/* ---------- mesas y reservas ---------- */
/* capacidad por mesa: 1-4 de 2, 5-10 de 4, 11-13 de 6, 14-15 de 10 */
const cap=m=>m<=4?2:m<=10?4:m<=13?6:10;A.cap=cap;
const vivas=r=>!['liberada','nollego','espera','cancelada'].includes(r.st);
A.asignar=(S,{pers,fecha,hora,skip})=>{A.ensure(S);const t=mins(hora);
 const busy=new Set(S.reservas.filter(r=>r.fecha===fecha&&vivas(r)&&r.id!==skip&&Math.abs(mins(r.hora)-t)<120).map(r=>r.mesa));
 for(let m=1;m<=A.cfg.mesas;m++)if(cap(m)>=pers&&!busy.has(m))return m;return 0};
A.reservar=(S,{nom,tel,pers,fecha,hora,oca,src})=>{A.ensure(S);const mesa=A.asignar(S,{pers,fecha,hora});
 const r={id:Date.now(),nom,tel:tel||'',pers,fecha,hora,oca:oca||'',mesa,st:mesa?'confirmada':'espera',src:src||'web',at:Date.now()};
 S.reservas.unshift(r);return r};
A.resOf=(S,mesa)=>{const d=hoyS();return (S.reservas||[]).filter(r=>r.fecha===d&&r.mesa===mesa&&['confirmada','esperando','ofrecida','sin'].includes(r.st)).sort((a,b)=>mins(a.hora)-mins(b.hora))[0]||null};
A.resenar=(S,{n,stars,txt,mesa,src})=>{A.ensure(S);const v={id:Date.now(),n:n||'Cliente',stars,txt:txt||'',mesa:mesa||'',src:src||'mesa',pub:'',at:Date.now(),resp:false};S.resenas.unshift(v);return v};

/* ---------- inventario real: bodega, recetas, compras y pedido al proveedor ---------- */
// Valores de arranque (se usan una sola vez; luego el dueño los cuenta y los cambia)
const ING=[['res','Carne de res','kg',40,.82],['pollo','Pollo','kg',30,.16],['cerdo','Cerdo y costilla','kg',25,.64],['criolla','Papa criolla','kg',20,.45],['aguacate','Aguacate','und',50,.22],['arepa','Arepas','und',120,.7],['platano','Plátano maduro','und',60,.58]];
const REC={c1:{res:.3,criolla:.15,arepa:1},c2:{res:.35},c3:{cerdo:.5},c4:{pollo:.35,platano:1},c5:{res:.4,cerdo:.3,pollo:.3,criolla:.4,arepa:4,aguacate:1},a1:{res:.2},a2:{res:.2},t1:{res:.15,cerdo:.2,aguacate:.5,platano:1,arepa:1},t2:{pollo:.25,aguacate:.5},t3:{res:.3},e1:{cerdo:.2,arepa:2},e2:{platano:2},e3:{res:.1}};
const PROV_TEL='573203101817';
const UNI=['kg','lb','g','und','lt','paquete','caja'];
const num=v=>{const n=parseFloat(String(v==null?'':v).replace(/\s/g,'').replace(',','.'));return isFinite(n)?n:NaN};
const qf=n=>(Math.round(n*100)/100).toLocaleString('es-CO',{maximumFractionDigits:2});
const bod=S=>{A.ensure(S);const g=S.ag;if(!g.bod){const now=Date.now();
  g.bod={items:ING.map(([k,n,u,cp,lv])=>({id:k,k,n,u,base:Math.round(cp*lv*10)/10,at:now,min:Math.round(cp*.25*10)/10,full:cp})),rec:JSON.parse(JSON.stringify(REC)),compras:[],prov:{n:'Proveedor',tel:PROV_TEL,st:'',at:0,list:[]},counted:false}}
 const b=g.bod;b.items=b.items||[];b.items.forEach(x=>{if(x.id==null)x.id=x.k});b.rec=b.rec||{};b.compras=b.compras||[];b.prov=b.prov||{n:'Proveedor',tel:PROV_TEL,st:'',at:0,list:[]};return b};
const recOf=(b,i)=>b.rec[i.id]||(/hamburguesa/i.test(i.n||'')&&b.items.some(x=>x.k==='res')?{res:.18}:/carne/i.test(i.n||'')&&!i.id&&b.items.some(x=>x.k==='res')?{res:.3,criolla:.15}:null);
A.stock=S=>{const b=bod(S),os=[...(S.orders||[]),...(S.domis||[])];
 return b.items.map(it=>{let used=0,buy=0;
  os.forEach(o=>{if((+o.id||0)<=it.at)return;(o.items||[]).forEach(i=>{const r=recOf(b,i);if(r&&r[it.k])used+=r[it.k]*(i.q||1)})});
  b.compras.forEach(c=>{if(c.at>it.at&&c.lines&&c.lines[it.k])buy+=c.lines[it.k]});
  const qty=Math.max(0,it.base+buy-used),full=it.full||Math.max(it.base,1);
  return {k:it.k,n:it.n,u:it.u,qty,min:it.min,full,used,lv:Math.min(1,qty/full),bajo:qty<=it.min,falta:Math.max(0,Math.ceil(full-qty))}})};
const bajos=S=>A.stock(S).filter(x=>x.bajo);
const platosDe=(S,k)=>{const r=bod(S).rec;return Object.keys(r).filter(id=>r[id][k])};
const provList=S=>{const b=bod(S);return b.prov.st==='enviado'?b.prov.list:bajos(S).filter(x=>x.falta>0).map(x=>[x.k,x.falta])};
const nomK=(S,k)=>{const it=bod(S).items.find(x=>x.k===k);return it?[it.n,it.u]:[k,'']};
const waTxt=S=>{const b=bod(S),l=provList(S);return `Hola${b.prov.n&&b.prov.n!=='Proveedor'?' '+b.prov.n:''}, le escribo de ${A.cfg.negocio||'Brasa Mayor'}. Le hago el siguiente pedido:\n\n${l.map(([k,q])=>{const [n,u]=nomK(S,k);return `• ${n}: ${qf(q)} ${u}`}).join('\n')}\n\n¿Me confirma para cuándo llega? Gracias.`};
const waUrl=S=>`https://wa.me/${String(bod(S).prov.tel||PROV_TEL).replace(/\D/g,'')}?text=${encodeURIComponent(waTxt(S))}`;
const telTxt=t=>{const d=String(t||'').replace(/\D/g,'').replace(/^57(?=3\d{9}$)/,'');return d.length===10?`${d.slice(0,3)} ${d.slice(3,6)} ${d.slice(6)}`:d};
const val=id=>{const e=document.getElementById(id);return e?e.value:''};

/* ---------- turnos ---------- */
const STAFF=[['Ana','Parrilla',[1,1,0,1,1,1,1]],['Luis','Mesero',[1,1,1,0,1,1,1]],['Sara','Caja',[1,0,1,1,1,1,1]],['Juan','Mesero',[0,1,1,1,1,1,1]],['Kevin','Mesero de refuerzo',[0,0,0,0,1,0,1]]];
const PICO=[4,5,6];
const works=(p,d)=>STAFF.find(s=>s[0]===p)[2][d]===1;
const cubre=(S,p,d)=>{const role=STAFF.find(s=>s[0]===p)[1];const free=STAFF.filter(s=>s[0]!==p&&!works(s[0],d)&&!Object.values(S.ag.inc).some(c=>c.d===d&&c.cover===s[0]));
 const same=free.find(s=>s[1].split(' ')[0]===role.split(' ')[0]);return (same||free[0]||[''])[0]};

/* ---------- datos de ejemplo ---------- */
A.ensure=S=>{S.reservas=S.reservas||[];S.resenas=S.resenas||[];S.ag=S.ag||{};const g=S.ag;
 g.inv=g.inv||{lv:{},since:0};g.prov=g.prov||{st:'',at:0};g.inc=g.inc||{};g.promo=g.promo||{sent:0};g.ext=g.ext||[];g.done=g.done||{};return S};
A.seed=S=>{A.ensure(S);const d=hoyS(),now=Date.now(),H=36e5;
 if(S.agSeed){/* las reservas de ejemplo siempre son de hoy */const old=S.reservas.filter(r=>r.demo&&r.fecha<d);if(!old.length)return false;
  old.forEach(r=>{r.fecha=d;r.rec=false;r.st=r.nom==='Paola'?'espera':'confirmada';r.mesa=0;r.hora=r.nom==='Camila'?'7:30 p. m.':'8:00 p. m.'});
  old.forEach(r=>{if(r.st!=='espera')r.mesa=A.asignar(S,{pers:r.pers,fecha:d,hora:r.hora,skip:r.id})});return true}
 const R=[['Camila','3001112233',2,'7:30 p. m.','conf'],['Andrés','3104445566',4,'8:00 p. m.','conf'],['Felipe','3157778899',6,'8:00 p. m.','sin']];
 R.forEach(([nom,tel,pers,hora,sim],i)=>{const mesa=A.asignar(S,{pers,fecha:d,hora});S.reservas.push({id:now-9e5+i,nom,tel,pers,fecha:d,hora,oca:'',mesa,st:'confirmada',src:i===1?'whatsapp':'web',sim,demo:true,at:now-H*(20-i*3)})});
 S.reservas.push({id:now-8e5,nom:'Paola',tel:'3009990011',pers:6,fecha:d,hora:'8:00 p. m.',oca:'Cumpleaños',mesa:0,st:'espera',src:'whatsapp',demo:true,at:now-H*5});
 [['Sara',5,'Todo delicioso','google',1],['Mateo',5,'La punta de anca, brutal. Volvemos el domingo','google',2],['Laura',3,'La comida bien, esperamos 40 min','',1],['Andrés',4,'Muy rico, pero la música estaba muy alta','google',3]].forEach(([n,stars,txt,pub,ago],i)=>S.resenas.push({id:now-864e5*ago-i,n,stars,txt,mesa:'',src:'mesa',pub,at:now-864e5*ago,resp:pub==='google'&&i!==3,demo:true}));
 S.ag.ext=[{id:'r1042',ch:'rappi',n:'Bandeja paisa',q:1,total:32900,st:'nuevo',h:'hace 4 min'},{id:'d1043',ch:'didi',n:'Ajiaco santafereño',q:1,total:26900,st:'nuevo',h:'hace 6 min'},{id:'r1045',ch:'rappi',n:'Costillas BBQ',q:2,total:77800,st:'cocina',h:'hace 15 min'}];
 S.ag.inc={'Juan-5':{p:'Juan',d:5,cover:'Kevin',ok:false,demo:true}};
 S.agSeed=1;return true};

/* ---------- lo que espera al dueño ---------- */
A.cosas=S=>{A.ensure(S);const d=hoyS(),out=[];
 const nuevas=S.reservas.filter(r=>!r.demo&&!S.ag.done['r'+r.id]&&r.st!=='liberada');
 nuevas.slice(0,2).forEach(r=>out.push(['reservas',`Nueva reserva: ${r.nom}, ${r.pers} ${r.pers===1?'persona':'personas'}`,r.mesa?`Mesa ${r.mesa} · ${r.fecha===d?'hoy':fechaTxt(r.fecha)} ${r.hora}`:'Sin mesa libre: quedó en lista de espera']));
 const sin=S.reservas.filter(r=>r.fecha===d&&r.st==='sin');if(sin.length)out.push(['inasistencias',`${sin[0].nom} no confirmó su reserva`,`Mesa ${sin[0].mesa} · ${sin[0].hora}. Puedes liberarla y ofrecerla.`]);
 const of=S.reservas.filter(r=>r.st==='ofrecida');if(of.length)out.push(['inasistencias',`Mesa ofrecida a ${of[0].nom}`,'Marca si aceptó la mesa que se liberó.']);
 {const pl=provList(S);if(pl.length&&bod(S).prov.st!=='enviado')out.push(['inventario','Pedir al proveedor por WhatsApp',pl.map(([k,q])=>{const [n,u]=nomK(S,k);return `${n} ${qf(q)} ${u}`}).join(' · ')])}
 const neg=S.resenas.filter(v=>v.stars<=3&&!v.resp);if(neg.length)out.push(['resenas',`Responder reseña de ${neg[0].stars}★`,`${neg[0].n}: “${neg[0].txt.slice(0,60)}”`]);
 const inc=Object.values(S.ag.inc).filter(c=>!c.ok);if(inc.length)out.push(['turnos',`${inc[0].p} no viene el ${DIASL[inc[0].d]}`,inc[0].cover?`${inc[0].cover} puede cubrir el turno`:'Nadie libre: busca refuerzo']);
 if(!S.ag.promo.sent)out.push(['promos','Promo del martes lista para enviar','Los martes llegan 48 % menos clientes']);
 return out};
A.pend=S=>A.cosas(S).length;

/* ---------- piezas visuales ---------- */
const COL={reservas:'#4c8dff',pedidos:'#ff6a1a',inasistencias:'#ff4d5e',resenas:'#ffb347',promos:'#9b6bff',inventario:'#3ecf6e',turnos:'#2fd3df',pagina:'#7fb2ff'};
const NOM={reservas:'Reservas',pedidos:'Pedidos',inasistencias:'Inasistencias',resenas:'Reseñas',promos:'Promos',inventario:'Inventario',turnos:'Turnos',pagina:'Página diaria'};
const ORD=['reservas','pedidos','inasistencias','resenas','promos','inventario','turnos','pagina'];
const IC={
 reservas:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M8 15h3"/></svg>',
 pedidos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
 inasistencias:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>',
 resenas:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>',
 promos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V13M9 20V8M14 20V11M19 20V4"/></svg>',
 inventario:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/></svg>',
 turnos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 19a5.5 5.5 0 0 1 11 0M13.5 19a4 4 0 0 1 8 0"/></svg>',
 pagina:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v2M4.9 6.9l1.4 1.4M3 14h2M19 14h2M17.7 8.3l1.4-1.4"/><path d="M7 14a5 5 0 0 1 10 0M3 18h18M7 21h10"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>'
};
const EJ='<span class="ag-ej">Ejemplo</span>';
const win=(label,right,body,cls)=>`<div class="ag-win ${cls||''}"><div class="ag-wh"><i></i><i></i><i></i><span>${label}</span>${right?`<em>${right}</em>`:''}</div><div class="ag-wb">${body}</div></div>`;
const stars=n=>'<span class="ag-st">'+[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}">★</i>`).join('')+'</span>';
const fechaTxt=f=>{try{return new Date(f+'T12:00:00').toLocaleDateString('es-CO',{weekday:'short',day:'numeric',month:'short'})}catch(e){return f}};
const saludo=()=>{const h=new Date().getHours();return h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches'};
const flame=`<svg viewBox="0 0 120 120" class="ag-flame" aria-hidden="true"><defs><radialGradient id="agF1" cx="50%" cy="78%" r="70%"><stop offset="0" stop-color="#fff6c8"/><stop offset=".3" stop-color="#ffd46b"/><stop offset=".62" stop-color="#ff6a1a"/><stop offset="1" stop-color="#9a1d08"/></radialGradient><linearGradient id="agF2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a20"/><stop offset="1" stop-color="#120c09"/></linearGradient></defs>
 <ellipse cx="60" cy="104" rx="40" ry="8" fill="#000" opacity=".45"/><path d="M20 90h80a6 6 0 0 1 0 12H20a6 6 0 0 1 0-12z" fill="url(#agF2)" stroke="#5a4334"/>
 <path class="ag-fl" d="M60 14c6 14 24 22 24 46a24 24 0 0 1-48 0c0-13 8-19 11-29 3 8 8 11 11 11-4-9-2-19 2-28z" fill="url(#agF1)"/><path d="M60 52c3 7 11 10 11 20a11 11 0 0 1-22 0c0-7 6-10 11-20z" fill="#fff3c0" opacity=".85"/></svg>`;

/* mini dibujo de cada tarjeta del mapa */
function mini(k,S){const c=COL[k];
 if(k==='reservas'){const t=S.reservas.filter(r=>r.fecha===hoyS()&&vivas(r));const set=new Set(t.map(r=>r.mesa));return `<div class="ag-mg">${[...Array(12)].map((_,i)=>`<i style="${set.has(i+1)?`background:${c};box-shadow:0 0 8px ${c}`:''}"></i>`).join('')}</div>`}
 if(k==='pedidos')return `<div class="ag-ml"><i style="width:80%;background:#ff4d5e"></i><i style="width:55%;background:#ff9f1a"></i><i style="width:68%;background:#4c8dff"></i></div>`;
 if(k==='inasistencias')return `<div class="ag-ml r"><i style="width:70%;background:#3ecf6e"></i><i style="width:70%;background:#3ecf6e"></i><i style="width:70%;background:${S.reservas.some(r=>r.st==='sin')?'#ff4d5e':'#3ecf6e'}"></i></div>`;
 if(k==='resenas'){const v=prom(S);return `<div class="ag-big">${v.toFixed(1).replace('.',',')}</div>${stars(Math.round(v))}`}
 if(k==='promos')return `<div class="ag-mb">${[62,32,58,66,88,120,134].map((v,i)=>`<i style="height:${v/134*100}%;background:${i===1?'#ff4d5e':c}"></i>`).join('')}</div>`;
 if(k==='inventario')return `<div class="ag-ml">${A.stock(S).slice(0,4).map(x=>`<i style="width:${Math.max(6,x.lv*100)}%;background:${x.bajo?'#ff4d5e':c}"></i>`).join('')}</div>`;
 if(k==='turnos')return `<div class="ag-mt">${STAFF.slice(0,4).map(s=>s[2].map(w=>`<i style="${w?`background:${c}`:''}"></i>`).join('')).join('')}</div>`;
 return `<div class="ag-mp"><b>${S.reservas.filter(r=>r.fecha===hoyS()&&vivas(r)).length}</b><b>${(S.orders||[]).length+(S.domis||[]).length}</b><b class="g">${cop(ventas(S)).replace('$','$')}</b></div>`}
const prom=S=>{const L=S.resenas;const base=4.8*312;const sum=base+L.filter(v=>!v.demo).reduce((s,v)=>s+v.stars,0);return sum/(312+L.filter(v=>!v.demo).length)};
const ventas=S=>(S.orders||[]).reduce((s,o)=>s+o.total,0)+(S.domis||[]).reduce((s,o)=>s+o.total,0);
function estado(k,S){const d=hoyS();
 if(k==='reservas'){const t=S.reservas.filter(r=>r.fecha===d&&vivas(r)).sort((a,b)=>mins(a.hora)-mins(b.hora));return t.length?`${t.length} hoy · la próxima ${t[0].hora}`:'Sin reservas hoy'}
 if(k==='pedidos'){const n=(S.orders||[]).filter(o=>!o.closed&&o.st!=='entregado').length+(S.domis||[]).filter(o=>o.st!=='entregado').length+S.ag.ext.filter(o=>o.st!=='listo').length;return `${n} en una sola fila`}
 if(k==='inasistencias'){const s=S.reservas.filter(r=>r.fecha===d&&r.st==='sin').length;return s?`${s} sin confirmar`:'Todo confirmado'}
 if(k==='resenas'){const n=S.resenas.filter(v=>v.stars<=3&&!v.resp).length;return n?`${n} por responder`:'Todas respondidas'}
 if(k==='promos')return S.ag.promo.sent?'Promo enviada':'Caída el martes';
 if(k==='inventario'){const b=bajos(S);return b.length?`${b.length} por pedir`:'Todo en orden'}
 if(k==='turnos'){const i=Object.values(S.ag.inc).filter(c=>!c.ok).length;return i?`${i} turno por cubrir`:'Semana armada'}
 return 'Cada día 7:00 a. m.'}

/* ---------- vista Hoy ---------- */
A.hoy=S=>{A.ensure(S);const d=hoyS(),co=A.cosas(S),rh=S.reservas.filter(r=>r.fecha===d&&vivas(r)).length;
 const card=(k,i)=>`<button class="ag-c" data-ag="${k}" style="--c:${COL[k]};--i:${i}"><span class="ag-n">${pad(i+1)}</span><span class="ag-ic">${IC[k]}</span><b>${NOM[k]}</b><span class="ag-v">${mini(k,S)}</span><small>${esc(estado(k,S))}</small></button>`;
 const cells=ORD.map((k,i)=>card(k,i));cells.splice(4,0,`<div class="ag-core" aria-hidden="true"><div class="ag-halo"></div>${flame}<span>${esc(A.cfg.negocio)}</span></div>`);
 return `<section class="ag-hero"><div class="ag-glow"></div>
  <p class="ag-cap">Resumen · ${new Date().toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'})}</p>
  <h2 class="ag-hi">${saludo()},<br><em>${esc(A.cfg.dueno)}</em></h2>
  <div class="ag-k"><div><b>${rh}</b><small>Reservas hoy</small></div><div><b>${(S.orders||[]).length+(S.domis||[]).length}</b><small>Pedidos hoy</small></div><div><b class="g">${cop(ventas(S))}</b><small>Ventas hoy</small></div></div>
  <p class="ag-yest">Ayer: 12 reservas · 96 pedidos · <b>$3.480.000</b> ${EJ}</p>
  ${co.length?`<p class="ag-for">${co.length} ${co.length===1?'cosa':'cosas'} para ti</p><div class="ag-todo">${co.map(([k,t,s])=>`<button data-ag="${k}" style="--c:${COL[k]}"><i>${IC[k]}</i><span><b>${esc(t)}</b><small>${esc(s)}</small></span><em>›</em></button>`).join('')}</div>`:`<p class="ag-for ok">${IC.check} Nada pendiente. Tus asistentes van al día.</p>`}
 </section>
 <h2 class="sec">Tus 8 asistentes<small>toca uno para verlo trabajar</small></h2>
 <div class="ag-map"><div class="ag-grid">${cells.join('')}</div></div>
 <div class="note" style="margin-top:14px">Estos asistentes trabajan solos con lo que pasa en el restaurante: reservas, pedidos de las mesas, domicilios y cuentas. Lo marcado <b>Ejemplo</b> es para que la demo no salga vacía.</div>`};

/* ---------- hojas de cada asistente ---------- */
const head=(k,sub)=>`<h2><span class="ag-sh" style="--c:${COL[k]}"><i>${IC[k]}</i>${NOM[k]}</span><button class="x" data-close aria-label="Cerrar">×</button></h2><p class="ag-sub">${sub}</p>`;
const RST={confirmada:['Confirmada','ok'],esperando:['Esperando','wait'],sin:['Sin respuesta','bad'],liberada:['Liberada','off'],espera:['Lista de espera','wait'],ofrecida:['Mesa ofrecida','wait'],llego:['Llegó','ok'],nollego:['No llegó','off']};
const pill=st=>{const [t,c]=RST[st]||[st,''];return `<span class="ag-p ${c}">${t}</span>`};
const plano=(S,hi,fecha,hora)=>{const t=mins(hora);const occ=new Set((S.reservas||[]).filter(r=>r.fecha===fecha&&vivas(r)&&Math.abs(mins(r.hora)-t)<120&&r.mesa!==hi).map(r=>r.mesa));
 return `<div class="ag-plano">${[...Array(A.cfg.mesas)].map((_,i)=>{const m=i+1;return `<span class="${m===hi?'hi':occ.has(m)?'oc':''}" style="--w:${cap(m)>=6?2:1}">T${m}<small>${cap(m)}p</small></span>`}).join('')}</div>`};

const SH={};
SH.reservas=S=>{const d=hoyS(),L=S.reservas.filter(r=>r.fecha>=d).sort((a,b)=>a.fecha.localeCompare(b.fecha)||mins(a.hora)-mins(b.hora));const r0=S.reservas.find(r=>r.src==='whatsapp'&&r.demo)||L[0];
 return head('reservas','Contesta a cualquier hora, mira el plano del salón y asigna la mesa que le sirve a cada grupo.')+
 (r0?win('WhatsApp · Restaurante','11:58 p. m.',`<div class="ag-chat"><p class="in">¡Hola! ¿Mesa para ${r0.pers} ${r0.fecha===d?'hoy':'el '+fechaTxt(r0.fecha)} a las ${esc(r0.hora)}?</p><p class="out">Listo, revisando el plano…</p><p class="out ok">${IC.check} Mesa ${r0.mesa} · ${r0.pers} personas · ${esc(r0.hora)}</p></div>`,'ag-wa')+
  win('Plano del salón',`${r0.fecha===d?'Hoy':fechaTxt(r0.fecha)} · ${esc(r0.hora)}`,plano(S,r0.mesa,r0.fecha,r0.hora)+`<p class="ag-leg"><i class="hi"></i>Asignada <i class="oc"></i>Reservada a esa hora <i></i>Libre</p>`):'')+
 `<h3 class="ag-h3">Próximas reservas</h3><div class="ag-rl">${L.length?L.map(r=>`<div class="ag-r"><b class="ag-av" style="--c:${COL.reservas}">${esc(r.nom[0]||'?')}</b><span><b>${esc(r.nom)}${r.demo?' '+EJ:''}</b><small>${r.pers} pers · ${r.fecha===d?'hoy':esc(fechaTxt(r.fecha))} ${esc(r.hora)}${r.mesa?' · mesa '+r.mesa:''}${r.oca?' · '+esc(r.oca):''} · ${r.src==='whatsapp'?'por WhatsApp':'por la página'}</small></span>${pill(r.st)}</div>`).join(''):'<p class="ag-sub">Todavía no hay reservas. Pide una desde la carta, botón Reservar mi mesa.</p>'}</div>
 <p class="ag-tip">Pruébalo: en la carta toca <b>Reservar mi mesa</b>. La reserva cae aquí con su mesa asignada y la mesa sale como reservada en la pestaña Mesas.</p>`+mark(S,'r')};
const mark=(S,p)=>{S.reservas.filter(r=>!r.demo).forEach(r=>S.ag.done['r'+r.id]=1);return ''};

SH.inasistencias=S=>{const d=hoyS(),L=S.reservas.filter(r=>r.fecha===d).sort((a,b)=>mins(a.hora)-mins(b.hora));const any=L.some(r=>['confirmada'].includes(r.st)&&!r.rec);
 return head('inasistencias','2 horas antes le pide a cada reserva que confirme. Si no responde, libera la mesa y se la ofrece al siguiente en la lista de espera.')+
 win('Reservas de hoy','Auto-confirmación',`<div class="ag-rl">${L.length?L.map(r=>`<div class="ag-r${r.st==='liberada'?' off':''}"><b class="ag-av" style="--c:${COL.inasistencias}">${esc(r.nom[0]||'?')}</b><span><b>${esc(r.nom)}${r.demo?' '+EJ:''}</b><small>${r.pers} pers · ${esc(r.hora)}${r.mesa?' · mesa '+r.mesa:''}${r.rec?' · recordatorio enviado':''}</small></span>${pill(r.st)}</div>
  ${r.st==='sin'?`<div class="ag-acts"><button class="btn warn" data-aga="lib" data-id="${r.id}">Liberar la mesa ${r.mesa} y ofrecerla</button></div>`:''}
  ${r.st==='esperando'?`<div class="ag-acts"><button class="btn ok" data-aga="conf" data-id="${r.id}">Confirmó</button><button class="btn soft" data-aga="sin" data-id="${r.id}">No respondió</button></div>`:''}
  ${r.st==='ofrecida'?`<div class="ag-acts"><button class="btn ok" data-aga="acepta" data-id="${r.id}">${esc(r.nom)} aceptó la mesa ${r.mesa}</button></div>`:''}
  ${r.st==='confirmada'&&r.rec?`<div class="ag-acts"><button class="btn soft" data-aga="llego" data-id="${r.id}">Llegó</button><button class="btn soft" data-aga="nollego" data-id="${r.id}">No llegó</button></div>`:''}`).join(''):'<p class="ag-sub">No hay reservas para hoy.</p>'}</div>`)+
 (any?`<div class="ag-acts"><button class="btn" data-aga="rec">${IC.inasistencias}Simular: faltan 2 horas</button></div>`:'<p class="ag-clock">⏱ 2:00 h antes de cada reserva</p>')+
 `<p class="ag-tip">Así una mesa de 6 que no llega no se pierde un viernes: pasa a quien estaba esperando.</p>`};

SH.pedidos=S=>{const os=(S.orders||[]).filter(o=>!o.closed&&o.st!=='entregado').map(o=>({ch:'mesa',t:`Mesa ${o.mesa} · ${o.items.map(i=>i.q+'× '+i.n).join(', ')}`,total:o.total,st:o.st}));
 const ds=(S.domis||[]).filter(o=>o.st!=='entregado').map(o=>({ch:'web',t:`${o.nom} · ${o.items.map(i=>i.q+'× '+i.n).join(', ')}`,total:o.total,st:o.st}));
 const ex=S.ag.ext.map(o=>({ch:o.ch,t:`#${o.id.slice(1)} · ${o.q}× ${o.n}`,total:o.total,st:o.st,id:o.id,demo:1}));
 const CH={mesa:['Mesa QR','#ff6a1a'],web:['Domicilio web','#4c8dff'],rappi:['Rappi','#ff4d5e'],didi:['DiDi Food','#ff9f1a']};
 const all=[...os,...ds,...ex];
 return head('pedidos','Junta en una sola fila los pedidos de las mesas, de tu página de domicilios y de las apps de domicilio, y los manda a la parrilla.')+
 `<div class="ag-chs">${Object.values(CH).map(([n,c])=>`<span style="--c:${c}">${n}</span>`).join('')}</div>`+
 win('Una sola fila · todos los canales',`${all.length} activos`,`<div class="ag-rl">${all.map(x=>`<div class="ag-r"><span class="ag-b" style="--c:${CH[x.ch][1]}">${CH[x.ch][0]}</span><span><b>${esc(x.t)}${x.demo?' '+EJ:''}</b><small>${cop(x.total)}</small></span>${x.id&&x.st==='nuevo'?`<button class="ag-mini" data-aga="ext" data-id="${x.id}">A la parrilla</button>`:`<span class="ag-p ${x.st==='nuevo'?'wait':'ok'}">${x.st==='nuevo'?'Nuevo':'En la parrilla'}</span>`}</div>`).join('')}</div>`)+
 win('Aviso al cliente','',`<div class="ag-notif"><i>${IC.pedidos}</i><span><b>Tu pedido va en camino</b><small>El domiciliario llega en 12 min</small></span></div>`)+
 `<p class="ag-tip">Las mesas y tu página de domicilios ya llegan solas. Rappi y DiDi Food salen de ejemplo: conectarlos depende de que esas apps lo permitan para el restaurante.</p>`};

SH.resenas=S=>{const L=S.resenas.slice().sort((a,b)=>b.at-a.at),neg=L.filter(v=>v.stars<=3&&!v.resp);
 return head('resenas','Al otro día le escribe a cada cliente. Le pide a todos la reseña en Google y lo que no salió bien te llega a ti para que respondas rápido.')+
 win('Seguimiento · día siguiente','9:00 a. m.',`<div class="ag-chat"><p class="out">¡Buenos días, Sara! ¿Qué tal la cena de anoche?</p><p class="in">${stars(5)} Todo delicioso</p><p class="out ok">Gracias, Sara. ¿Nos dejas tu reseña en Google? <span class="ag-g">Google ${IC.check}</span></p></div>`,'ag-wa')+
 win('Reseña privada','Solo para ti',`<div class="ag-chat"><p class="in">${stars(3)} La comida bien, esperamos 40 min</p><p class="ag-lock">🔒 Te llega a ti primero para que la arregles a tiempo</p></div>`)+
 `<div class="ag-score"><b>${prom(S).toFixed(1).replace('.',',')}</b>${stars(5)}<small>312 reseñas en Google ${EJ}</small></div>`+
 `<h3 class="ag-h3">Lo que dicen los clientes</h3><div class="ag-rl">${L.map(v=>`<div class="ag-r col"><div class="ag-rh"><b>${esc(v.n)}${v.demo?' '+EJ:''}</b>${stars(v.stars)}</div><p>${esc(v.txt||'Sin comentario')}</p><small>${v.src==='sugerencia'?'Sugerencia desde la carta':v.mesa?'Mesa '+esc(v.mesa):'Mesa'} · ${new Date(v.at).toLocaleDateString('es-CO',{day:'numeric',month:'short'})}${v.pub==='google'?' · también en Google':''}</small>
  ${v.stars<=3&&!v.resp?`<div class="ag-draft"><small>Respuesta que te propone el asistente</small><p>Hola ${esc(v.n)}, gracias por contarnos. Tienes razón y ya lo estamos corrigiendo. Te esperamos de nuevo para que la próxima vez salga perfecto.</p><button class="btn ok" data-aga="resp" data-id="${v.id}">${IC.check}Marcar como respondida</button></div>`:v.resp?'<span class="ag-p ok">Respondida</span>':''}</div>`).join('')}</div>
 <p class="ag-tip">Google no permite pedirle la reseña solo a los clientes contentos. Por eso aquí se le pide a todos: la diferencia es que lo malo te llega a ti al instante.</p>`};

SH.promos=S=>{const W=[62,32,58,66,88,120,134],aud=214+Object.values(S.clients||{}).filter(c=>c.promo&&!c.demo).length,txt='Hoy martes: almuerzo especial a $19.900 (antes $23.900), de 12 m. a 3 p. m. Solo mostrando este mensaje.';
 return head('promos','Detecta los días flojos y te deja lista la promo para tus clientes que autorizaron su WhatsApp.')+
 win('Clientes esta semana','Almuerzo',`<div class="ag-alert">−48 % martes · caída detectada</div><div class="ag-bars">${W.map((v,i)=>`<div><i style="height:${v/134*100}%;${i===1?'background:linear-gradient(#ff7a85,#c2283a)':''}"></i><small>${DIAS[i]}</small></div>`).join('')}</div>`)+
 win(`Difusión · ${aud} clientes frecuentes`,'',`<div class="ag-chat"><p class="out ${S.ag.promo.sent?'ok':''}">${esc(txt)}</p></div>${S.ag.promo.sent?`<p class="ag-sent">${IC.check} Enviada · ${new Date(S.ag.promo.sent).toLocaleTimeString('es-CO',{hour:'numeric',minute:'2-digit'})}</p>`:`<div class="ag-acts"><button class="btn" data-aga="promo">Enviar a ${aud} clientes</button></div>`}`)+
 `<p class="ag-tip">Solo le llega a quien marcó la casilla de autorización al dejar su WhatsApp. ${aud-214?`${aud-214} de esta demo y `:''}214 de ejemplo.</p>`};

A.invView=S=>{const b=bod(S),st=A.stock(S),lo=st.filter(x=>x.bajo),cero=st.filter(x=>x.qty<=0),pl=provList(S),sent=b.prov.st==='enviado';
 return `<h2 class="sec">Inventario<small>se descuenta con cada pedido</small></h2>`+
 (!b.counted?`<div class="note"><b>Primero cuenta tu bodega.</b> Toca cada ingrediente y pon cuánto tienes hoy. Desde ahí, cada plato que se venda lo descuenta solo.</div>`:'')+
 win('Tu bodega · en vivo',`${st.length} ingredientes`,`<div class="ag-inv">${st.map(x=>`<button class="ag-ir" data-aga="inv-ed" data-k="${esc(x.k)}" aria-label="Editar ${esc(x.n)}"><span>${esc(x.n)}<small>${qf(x.qty)} ${esc(x.u)}${x.bajo?' · pedir':''}</small></span><i><b style="width:${Math.max(2,x.lv*100)}%;${x.bajo?'background:linear-gradient(90deg,#c2283a,#ff4d5e)':''}"></b></i><em class="${x.bajo?'bad':''}">${Math.round(x.lv*100)}%</em></button>`).join('')}</div>
  <div class="ag-ib"><button data-aga="inv-ed" data-k="">+ Ingrediente</button><button data-aga="inv-buy">Registrar compra</button><button data-aga="inv-rec">Recetas</button></div>`)+
 (pl.length||sent?`<div class="ag-prov"><p class="ag-pt">Pedido al proveedor</p><small>${esc(b.prov.n||'Proveedor')} · WhatsApp ${esc(telTxt(b.prov.tel))} <button class="ag-lk" data-aga="inv-prov">Cambiar</button></small><ul>${pl.map(([k,q])=>{const [n,u]=nomK(S,k);return `<li>${esc(n)} · ${qf(q)} ${esc(u)}</li>`}).join('')}</ul>
  ${sent?`<p class="ag-sent dark">${IC.check} Enviado por WhatsApp · ${new Date(b.prov.at).toLocaleString('es-CO',{weekday:'short',hour:'numeric',minute:'2-digit'})}</p><button class="ag-pb" data-aga="inv-arrive">Llegó el pedido</button><button class="ag-lk" style="margin-top:8px" data-aga="inv-cancel">Cancelar este pedido</button>`
  :`<a class="ag-pb" href="${esc(waUrl(S))}" target="_blank" rel="noopener" data-aga="inv-send">Enviar pedido por WhatsApp</a><p class="ag-lk2">Se abre WhatsApp con el pedido escrito. Tú lo revisas y lo envías.</p>`}</div>`:'')+
 (cero.length?`<div class="note"><b>Se acabó: ${cero.map(x=>esc(x.n)).join(', ')}.</b> <button class="btn warn" style="margin-top:8px;width:100%" data-aga="agot" data-k="${cero.map(x=>esc(x.k)).join(',')}">Marcar agotados los platos que lo llevan</button></div>`:'')+
 `<p class="ag-tip">Cada plato que se vende descuenta lo que dice su receta. Cuando un ingrediente llega a tu mínimo, te arma el pedido al proveedor. Cuando llega la mercancía, toca <b>Llegó el pedido</b> y se suma a la bodega.</p>`};
SH.inventario=S=>head('inventario','Lleva la cuenta de lo que queda en la bodega y te arma el pedido al proveedor por WhatsApp.')+A.invView(S).replace(/^<h2 class="sec">.*?<\/h2>/,'');
/* hojas del inventario */
const X='<button class="x" data-close aria-label="Cerrar">×</button>';
const fld=(id,lb,v,attrs)=>`<label class="ag-fl" for="${id}">${lb}<input id="${id}" value="${esc(v)}" ${attrs||'inputmode="decimal"'}></label>`;
A.invSheet=(S,kind,arg)=>{const b=bod(S),st=A.stock(S);
 if(kind==='ed'){const it=b.items.find(x=>x.k===arg),s=st.find(x=>x.k===arg);
  return `<h2>${it?esc(it.n):'Nuevo ingrediente'}${X}</h2><div class="ag-form">${fld('ivN','Nombre',it?it.n:'','autocomplete="off" maxlength="40"')}
  <label class="ag-fl" for="ivU">Unidad<select id="ivU">${UNI.map(u=>`<option ${it&&it.u===u?'selected':''}>${u}</option>`).join('')}</select></label>
  ${fld('ivQ','Lo que tienes hoy',s?qf(s.qty):'')}${fld('ivM','Avísame cuando quede',it?qf(it.min):'')}${fld('ivF','Bodega llena',it?qf(it.full):'')}
  <p class="ag-lk2">Lo que tienes hoy es tu conteo: desde ahora se descuenta con cada pedido.</p>
  <button class="btn" data-aga="inv-save" data-k="${it?esc(it.k):''}">Guardar</button>${it?`<button class="btn soft" data-aga="inv-del" data-k="${esc(it.k)}">Quitar este ingrediente</button>`:''}</div>`}
 if(kind==='buy'){const pre={};if(arg==='prov')(b.prov.list||[]).forEach(([k,q])=>pre[k]=q);
  return `<h2>${arg==='prov'?'Llegó el pedido':'Registrar compra'}${X}</h2><p class="ag-sub">Pon cuánto llegó de cada cosa. Se suma a lo que tienes.</p><div class="ag-form">${b.items.map(it=>fld('ivB-'+it.k,`${esc(it.n)} <small>(${esc(it.u)})</small>`,pre[it.k]!=null?qf(pre[it.k]):'','inputmode="decimal" placeholder="0"')).join('')}
  <button class="btn" data-aga="inv-buy-save" data-src="${arg==='prov'?'prov':''}">Sumar a la bodega</button></div>`}
 if(kind==='rec'){const P=(window.BM_CARTA&&BM_CARTA.P)||[];
  return `<h2>Recetas${X}</h2><p class="ag-sub">Cuánto gasta cada plato de cada ingrediente. Deja vacío lo que no lleva.</p><div class="ag-form">${P.filter(p=>p[1]!=='bebida').map(p=>{const r=b.rec[p[0]]||{};const n=Object.keys(r).length;
   return `<details class="ag-rd"><summary>${esc(p[2])}<small>${n?n+' ingrediente'+(n>1?'s':''):'sin receta'}</small></summary>${b.items.map(it=>fld(`ivR-${p[0]}-${it.k}`,`${esc(it.n)} <small>(${esc(it.u)})</small>`,r[it.k]!=null?qf(r[it.k]):'','inputmode="decimal" placeholder="0"')).join('')}</details>`}).join('')}
  <button class="btn" data-aga="inv-rec-save">Guardar recetas</button></div>`}
 if(kind==='prov')return `<h2>Tu proveedor${X}</h2><div class="ag-form">${fld('ivPN','Nombre',b.prov.n||'','autocomplete="off" maxlength="40"')}${fld('ivPT','WhatsApp',telTxt(b.prov.tel),'inputmode="tel" autocomplete="off"')}<p class="ag-lk2">A este número se abre el pedido en WhatsApp.</p><button class="btn" data-aga="inv-prov-save">Guardar</button></div>`;
 return ''};

SH.turnos=S=>{const inc=S.ag.inc,td=dow();
 return head('turnos','Arma los turnos de la semana pensando en las horas pico y cubre las incapacidades solo.')+
 win('Turnos · esta semana','Auto',`<div class="ag-tg"><span></span>${DIAS.map((x,i)=>`<b class="${PICO.includes(i)?'pk':''}${i===td?' td':''}">${x}</b>`).join('')}
  ${STAFF.map(([p,r,w])=>`<span>${p}<small>${r}</small></span>${w.map((on,i)=>{const c=inc[p+'-'+i],cov=Object.values(inc).find(x=>x.cover===p&&x.d===i);return `<button data-aga="inc" data-p="${p}" data-d="${i}" class="${c?'x':on?'on':cov?'cv':''}" aria-label="${p} ${DIASL[i]}${c?' incapacidad':on?' trabaja':' libre'}">${c?'✕':cov?'+':''}</button>`}).join('')}`).join('')}
  <span></span>${DIAS.map((x,i)=>`<small class="pkl">${PICO.includes(i)?'pico':''}</small>`).join('')}</div>`)+
 `${Object.values(inc).map(c=>`<div class="ag-inc"><b>${c.p} · incapacidad (${DIASL[c.d]})</b><small>${c.cover?`${c.cover} cubre el turno`:'Nadie libre ese día: toca buscar un refuerzo'}${c.demo?' · '+EJ:''}</small>${!c.ok&&c.cover?`<button class="btn ok" data-aga="incok" data-k="${c.p}-${c.d}">Avisarle a ${c.cover}</button>`:c.ok?'<span class="ag-p ok">Avisado</span>':''}</div>`).join('')}`+
 `<p class="ag-tip">Toca un turno para marcar que esa persona no viene. El asistente busca quién está libre ese día, primero alguien del mismo puesto. Kevin entra de refuerzo viernes y domingo porque son los días más llenos.</p>`};

SH.pagina=S=>{const co=A.cosas(S);
 return head('pagina','Cada mañana a las 7:00 a. m. te llega una sola página con lo que necesitas saber del día.')+
 `<div class="ag-phone"><div class="ag-notch"></div><p class="ag-cap">Resumen · 7:00 a. m.</p><h3 class="ag-hi sm">Buenos días,<br><em>${esc(A.cfg.dueno)}</em></h3>
 <div class="ag-pk"><div><b>${S.reservas.filter(r=>r.fecha===hoyS()&&vivas(r)).length}</b><small>Reservas hoy</small></div><div><b>96</b><small>Pedidos ayer</small></div><div><b class="g">$3.480.000</b><small>Ventas ayer</small></div></div>
 ${co.length?`<p class="ag-for">${co.length} ${co.length===1?'cosa':'cosas'} para ti</p>${co.slice(0,3).map(([k,t])=>`<div class="ag-pl">${esc(t)}</div>`).join('')}`:''}</div>
 <p class="ag-tip">En la versión real llega como mensaje de WhatsApp al dueño. Las ventas de ayer son de ejemplo.</p>`};

A.sheet=(k,S)=>{A.ensure(S);return (SH[k]||SH.pagina)(S)};

/* ---------- acciones ---------- */
A.act=(S,el)=>{A.ensure(S);const a=el.dataset.aga,id=el.dataset.id,r=S.reservas.find(x=>String(x.id)===String(id)),d=hoyS();
 switch(a){
 case 'rec':{let n=0;S.reservas.filter(x=>x.fecha===d&&x.st==='confirmada'&&!x.rec).forEach(x=>{x.rec=true;n++;x.st=x.sim==='sin'?'sin':x.sim==='conf'?'confirmada':'esperando'});return {msg:`Recordatorio enviado a ${n} ${n===1?'reserva':'reservas'}`}}
 case 'conf':if(r){r.st='confirmada';return {msg:`${r.nom} confirmó`}}break;
 case 'sin':if(r){r.st='sin';return {msg:`${r.nom} no respondió`}}break;
 case 'lib':if(r){const m=r.mesa;r.st='liberada';const w=S.reservas.find(x=>x.st==='espera'&&x.fecha===r.fecha&&x.pers<=cap(m));
  if(w){w.st='ofrecida';w.mesa=m;w.hora=r.hora;return {msg:`Mesa ${m} liberada y ofrecida a ${w.nom}`}}return {msg:`Mesa ${m} liberada`}}break;
 case 'acepta':if(r){r.st='confirmada';r.rec=true;return {msg:`${r.nom} tiene la mesa ${r.mesa}`}}break;
 case 'llego':if(r){r.st='llego';return {msg:`${r.nom} llegó`}}
  S.ag.inv={lv:{},since:Date.now()};ING.forEach(([k])=>S.ag.inv.lv[k]=1);S.ag.prov={st:'',at:0};return {msg:'Bodega llena otra vez'};
 case 'nollego':if(r){r.st='nollego';return {msg:`${r.nom} no llegó`}}break;
 case 'ext':{const o=S.ag.ext.find(x=>x.id===id);if(o){o.st='cocina';return {msg:'Pedido a la parrilla'}}break}
 case 'resp':{const v=S.resenas.find(x=>String(x.id)===String(id));if(v){v.resp=true;return {msg:`Reseña de ${v.n} respondida`}}break}
 case 'promo':S.ag.promo.sent=Date.now();return {msg:'Promo lista. En la versión real sale por WhatsApp'};
 case 'inv-ed':return {sheet:A.invSheet(S,'ed',el.dataset.k||''),nosave:true};
 case 'inv-buy':return {sheet:A.invSheet(S,'buy'),nosave:true};
 case 'inv-arrive':return {sheet:A.invSheet(S,'buy','prov'),nosave:true};
 case 'inv-rec':return {sheet:A.invSheet(S,'rec'),nosave:true};
 case 'inv-prov':return {sheet:A.invSheet(S,'prov'),nosave:true};
 case 'inv-save':{const b=bod(S),k=el.dataset.k,n=val('ivN').trim(),u=val('ivU')||'kg',q=num(val('ivQ')),mn=num(val('ivM')),fu=num(val('ivF'));
  if(!n)return {msg:'Ponle nombre al ingrediente',nosave:true};if(!(q>=0))return {msg:'Escribe cuánto tienes hoy (puede ser 0)',nosave:true};
  const now=Date.now();let it=b.items.find(x=>x.k===k);
  if(!it){const nk='i'+now.toString(36);it={id:nk,k:nk,n,u,base:q,at:now,min:0,full:0};b.items.push(it)}
  const cur=(A.stock(S).find(x=>x.k===it.k)||{}).qty;
  it.n=n;it.u=u;if(cur==null||Math.abs(cur-q)>1e-6||it.at===now){it.base=q;it.at=now}
  it.full=fu>0?fu:Math.max(q,it.full||0,1);it.min=mn>=0?mn:Math.round(it.full*.25*10)/10;b.counted=true;
  return {msg:`${n}: ${qf(q)} ${u}`,close:true}}
 case 'inv-del':{const b=bod(S),k=el.dataset.k,it=b.items.find(x=>x.k===k);if(!it)return null;
  if(el.dataset.ok!=='1'){el.dataset.ok='1';el.textContent='Toca otra vez para quitarlo';return {nosave:true}}
  b.items=b.items.filter(x=>x.k!==k);Object.values(b.rec).forEach(r=>delete r[k]);return {msg:`Quitamos ${it.n}`,close:true}}
 case 'inv-buy-save':{const b=bod(S),lines={};let n=0;b.items.forEach(it=>{const q=num(val('ivB-'+it.k));if(q>0){lines[it.k]=q;n++}});
  if(!n)return {msg:'Escribe cuánto llegó de al menos una cosa',nosave:true};
  const now=Date.now();b.compras.unshift({id:now,at:now,lines});if(b.compras.length>300)b.compras.length=300;
  if(el.dataset.src==='prov')b.prov=Object.assign({},b.prov,{st:'',at:0,list:[]});
  return {msg:`Sumamos ${n} ${n===1?'cosa':'cosas'} a la bodega`,close:true}}
 case 'inv-rec-save':{const b=bod(S),P=(window.BM_CARTA&&BM_CARTA.P)||[];P.filter(p=>p[1]!=='bebida').forEach(p=>{const r={};b.items.forEach(it=>{const q=num(val(`ivR-${p[0]}-${it.k}`));if(q>0)r[it.k]=q});if(Object.keys(r).length)b.rec[p[0]]=r;else delete b.rec[p[0]]});
  return {msg:'Recetas guardadas',close:true}}
 case 'inv-prov-save':{const b=bod(S);let t=val('ivPT').replace(/\D/g,'');if(t.length===10&&t[0]==='3')t='57'+t;
  if(t.length<10)return {msg:'Revisa el número de WhatsApp',nosave:true};b.prov=Object.assign({},b.prov,{n:val('ivPN').trim()||'Proveedor',tel:t});return {msg:'Proveedor guardado',close:true}}
 case 'inv-send':{const b=bod(S),l=provList(S);if(!l.length)return null;b.prov=Object.assign({},b.prov,{st:'enviado',at:Date.now(),list:l});return {msg:'Abriendo WhatsApp con el pedido'}}
 case 'inv-cancel':{const b=bod(S);b.prov=Object.assign({},b.prov,{st:'',at:0,list:[]});return {msg:'Pedido cancelado'}}
 case 'aprobar':{const b=bajos(S);S.ag.prov={st:'aprobado',at:Date.now(),list:b.map(x=>[x.n,x.falta,x.u])};return {msg:'Pedido al proveedor aprobado'}}
 case 'agot':{const ks=(el.dataset.k||'').split(',');S.out=S.out||[];ks.forEach(k=>platosDe(S,k).forEach(p=>{if(!S.out.includes(p))S.out.push(p)}));return {msg:'Platos marcados agotados'}}
 case 'inc':{const p=el.dataset.p,dd=+el.dataset.d,key=p+'-'+dd;if(S.ag.inc[key]){delete S.ag.inc[key];return {msg:`${p} vuelve al turno del ${DIASL[dd]}`}}
  if(!works(p,dd))return {msg:`${p} descansa el ${DIASL[dd]}`};const c=cubre(S,p,dd);S.ag.inc[key]={p,d:dd,cover:c,ok:false};return {msg:c?`${c} cubre a ${p} el ${DIASL[dd]}`:`Nadie libre el ${DIASL[dd]}`}}
 case 'incok':{const c=S.ag.inc[el.dataset.k];if(c){c.ok=true;return {msg:`Le avisamos a ${c.cover}`}}break}
 }
 return null};

/* ---------- estilos ---------- */
A.css=()=>{if(document.getElementById('agCss'))return;const s=document.createElement('style');s.id='agCss';s.textContent=`
.ag-ej{display:inline-block;font:800 10px/1 "DM Sans",sans-serif;letter-spacing:.04em;padding:3px 6px;border-radius:6px;background:#ffffff14;color:#bfae98;vertical-align:middle;margin-left:4px}
.ag-hero{position:relative;overflow:hidden;margin:14px 0 6px;padding:20px 18px 18px;border-radius:28px;background:linear-gradient(160deg,#241a14 0%,#140f0c 60%);border:1px solid #3a3029;box-shadow:0 30px 60px -30px #000,inset 0 1px 0 #ffffff12}
.ag-glow{position:absolute;right:-60px;top:-80px;width:240px;height:240px;border-radius:50%;background:radial-gradient(circle,#ff6a1a55,transparent 65%);pointer-events:none}
.ag-cap{margin:0;font:600 11px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.06em;color:#9c8b77;text-transform:capitalize}
.ag-hi{font:400 40px/1.02 "Instrument Serif",Georgia,serif;margin:6px 0 14px;color:#f6ebdc}
.ag-hi em{color:#ffb347;font-style:italic}.ag-hi.sm{font-size:30px;margin:4px 0 12px}
.ag-k,.ag-pk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.ag-k div,.ag-pk div{padding:10px;border-radius:16px;background:#ffffff0a;border:1px solid #ffffff12}
.ag-k b,.ag-pk b{display:block;font-size:clamp(17px,5vw,24px);font-weight:800;line-height:1.1}
.ag-k b.g,.ag-pk b.g,.ag-mp b.g{color:#5fe08a}
.ag-k small,.ag-pk small{color:#9c8b77;font-size:12px;font-weight:600}
.ag-yest{margin:10px 0 0;font-size:13px;color:#bfae98}
.ag-for{margin:16px 0 8px;font-weight:800;font-size:13px;letter-spacing:.03em;color:#ffb347;text-transform:uppercase}
.ag-for.ok{display:flex;align-items:center;gap:8px;color:#6fae4f;text-transform:none;font-size:15px}.ag-for.ok svg{width:20px;height:20px}
.ag-todo{display:flex;flex-direction:column;gap:6px}
.ag-todo button{display:flex;align-items:center;gap:12px;text-align:left;width:100%;min-height:58px;padding:10px 12px;border-radius:16px;background:#ffffff08;border:1px solid #ffffff14;position:relative;overflow:hidden}
.ag-todo button::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--c)}
.ag-todo i{flex:none;width:36px;height:36px;border-radius:11px;display:grid;place-items:center;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent)}
.ag-todo i svg{width:20px;height:20px}
.ag-todo span{flex:1}.ag-todo b{display:block;font-size:15px;line-height:1.25}.ag-todo small{display:block;color:#9c8b77;font-size:13px;line-height:1.3}
.ag-todo em{font-style:normal;font-size:24px;color:#6b5a4a}
.ag-map{perspective:1100px;padding:6px 0 18px}
.ag-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;transform:rotateX(14deg);transform-style:preserve-3d;transform-origin:50% 0;animation:agTilt 9s ease-in-out infinite alternate}
@keyframes agTilt{from{transform:rotateX(14deg) rotateY(-3deg)}to{transform:rotateX(10deg) rotateY(3deg)}}
.ag-c{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:5px;text-align:left;padding:11px 10px 10px;min-height:142px;border-radius:20px;background:linear-gradient(165deg,color-mix(in srgb,var(--c) 14%,#1f1915),#15110e 70%);border:1px solid color-mix(in srgb,var(--c) 35%,#3a3029);box-shadow:0 18px 30px -18px #000,0 0 0 1px #ffffff05 inset,0 1px 0 #ffffff14 inset;transform:translateZ(0);transition:transform .25s,box-shadow .25s;animation:agIn .6s cubic-bezier(.2,1.3,.5,1) both;animation-delay:calc(var(--i)*60ms)}
@keyframes agIn{from{opacity:0;transform:translateZ(-60px) translateY(14px)}}
.ag-c:hover,.ag-c:focus-visible{transform:translateZ(24px);box-shadow:0 26px 40px -18px #000,0 0 26px -8px var(--c)}
.ag-c .ag-n{position:absolute;right:10px;top:9px;font:700 10px ui-monospace,monospace;color:#6b5a4a}
.ag-ic{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;color:#fff;background:linear-gradient(145deg,var(--c),color-mix(in srgb,var(--c) 55%,#000));box-shadow:0 6px 14px -6px var(--c),inset 0 1px 0 #ffffff40}
.ag-ic svg{width:17px;height:17px}
.ag-c b{font-size:13px;line-height:1.15;font-weight:800}
.ag-c small{font-size:11px;line-height:1.25;color:#bfae98;font-weight:600;margin-top:auto}
.ag-v{width:100%;min-height:30px;display:flex;flex-direction:column;justify-content:center}
.ag-mg{display:grid;grid-template-columns:repeat(4,1fr);gap:3px}.ag-mg i{height:9px;border-radius:3px;background:#ffffff14}
.ag-ml{display:flex;flex-direction:column;gap:4px}.ag-ml i{height:5px;border-radius:9px}.ag-ml.r i{align-self:flex-end}
.ag-mb{display:flex;align-items:flex-end;gap:3px;height:30px}.ag-mb i{flex:1;border-radius:3px 3px 1px 1px}
.ag-mt{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}.ag-mt i{height:5px;border-radius:2px;background:#ffffff12}
.ag-mp{display:flex;flex-direction:column;font-size:11px;line-height:1.2}.ag-mp b{font-size:11px}
.ag-big{font-size:22px;font-weight:800;line-height:1}
.ag-st i{font-style:normal;color:#4a3d33;font-size:12px}.ag-st i.on{color:#ffb347}
.ag-core{position:relative;display:grid;place-items:center;align-content:center;gap:4px;min-height:142px;border-radius:24px;background:radial-gradient(circle at 50% 45%,#3a1a0c,#140f0c 70%);border:1px solid #ff6a1a44;transform:translateZ(30px);box-shadow:0 30px 50px -20px #000,0 0 50px -10px #ff6a1a88}
.ag-core span{font:400 13px/1 "Alfa Slab One",serif;color:#ffd9a8;letter-spacing:.02em;text-align:center}
.ag-halo{position:absolute;inset:14px;border-radius:50%;background:radial-gradient(circle,#ff6a1a66,transparent 65%);animation:agPulse 2.4s ease-in-out infinite}
@keyframes agPulse{50%{transform:scale(1.15);opacity:.6}}
.ag-flame{position:relative;width:74px;height:74px;filter:drop-shadow(0 8px 14px #ff6a1a88)}
.ag-fl{transform-origin:60px 90px;animation:agFl 1.3s ease-in-out infinite alternate}
@keyframes agFl{from{transform:scaleY(.94) skewX(-3deg)}to{transform:scaleY(1.05) skewX(3deg)}}
@media(max-width:380px){.ag-c{padding:9px 8px;min-height:132px}.ag-c b{font-size:12px}}
.ag-sh{display:inline-flex;align-items:center;gap:10px}.ag-sh i{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;color:#fff;background:linear-gradient(145deg,var(--c),color-mix(in srgb,var(--c) 55%,#000))}.ag-sh i svg{width:19px;height:19px}
.ag-sub{color:#bfae98;margin:0 0 12px;font-size:15px}
.ag-win{margin:10px 0;border-radius:18px;background:linear-gradient(180deg,#171210,#0e0b09);border:1px solid #2f2721;box-shadow:0 18px 36px -22px #000,inset 0 1px 0 #ffffff0d;overflow:hidden}
.ag-wh{display:flex;align-items:center;gap:6px;padding:9px 12px;border-bottom:1px solid #ffffff0d;font:600 11px ui-monospace,SFMono-Regular,Menlo,monospace;color:#8a7a68}
.ag-wh i{width:8px;height:8px;border-radius:50%;background:#ff5f57}.ag-wh i:nth-child(2){background:#febc2e}.ag-wh i:nth-child(3){background:#28c840;margin-right:6px}
.ag-wh em{margin-left:auto;font-style:normal;padding:2px 8px;border-radius:999px;background:#4c8dff22;color:#8fb5ff}
.ag-wb{padding:12px}
.ag-chat{display:flex;flex-direction:column;gap:8px}
.ag-chat p{margin:0;max-width:86%;padding:9px 12px;border-radius:16px;font-size:14px;line-height:1.35}
.ag-chat .in{align-self:flex-start;background:#262019;border-bottom-left-radius:5px}
.ag-chat .out{align-self:flex-end;background:linear-gradient(135deg,#3b6fe0,#2a54b8);color:#fff;border-bottom-right-radius:5px}
.ag-chat .out.ok{background:linear-gradient(135deg,#2f9e57,#1f7a40);display:flex;align-items:center;gap:6px}
.ag-chat svg{width:16px;height:16px;flex:none}
.ag-wa .ag-wh{background:#0f1a14}
.ag-g{display:inline-flex;align-items:center;gap:4px;margin-left:6px;padding:2px 8px;border-radius:999px;background:#ffffff2a;font-weight:800;font-size:12px}
.ag-lock{align-self:center!important;background:#3a2a10!important;color:#ffcf7a;font-size:12px!important;font-weight:700}
.ag-plano{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.ag-plano span{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:42px;border-radius:10px;background:#ffffff0a;border:1px solid #ffffff12;font-weight:800;font-size:13px;color:#bfae98}
.ag-plano small{font-size:9px;font-weight:600;opacity:.7}
.ag-plano .oc{background:#7a2c1d55;border-color:#ff6a1a55;color:#ffb38a}
.ag-plano .hi{background:linear-gradient(145deg,#4c8dff,#2a54b8);border-color:#8fb5ff;color:#fff;box-shadow:0 0 18px -4px #4c8dff;animation:agPick 1.6s ease-in-out infinite}
@keyframes agPick{50%{transform:translateY(-3px)}}
.ag-leg{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;margin:10px 0 0;font-size:12px;color:#9c8b77}
.ag-leg i{display:inline-block;width:12px;height:12px;border-radius:4px;background:#ffffff14;margin-right:-6px}.ag-leg i.hi{background:#4c8dff}.ag-leg i.oc{background:#7a2c1d}
.ag-h3{font-size:17px;font-weight:800;margin:16px 0 8px}
.ag-rl{display:flex;flex-direction:column;gap:6px}
.ag-r{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:14px;background:#ffffff08;border:1px solid #ffffff10}
.ag-r.off{opacity:.5}.ag-r.off b{text-decoration:line-through}
.ag-r>span:not(.ag-p):not(.ag-b){flex:1}.ag-r b{display:block;font-size:14px;line-height:1.25}.ag-r small{display:block;color:#9c8b77;font-size:12px}
.ag-r.col{flex-direction:column;align-items:stretch;gap:4px}.ag-r.col p{margin:0;font-size:14px}
.ag-rh{display:flex;justify-content:space-between;align-items:center;gap:8px}
.ag-av{flex:none;width:32px;height:32px;border-radius:50%;display:grid!important;place-items:center;color:#fff;background:var(--c);font-size:14px!important}
.ag-p{flex:none;font-size:11px;font-weight:800;padding:4px 9px;border-radius:999px;background:#ffffff12;color:#bfae98;white-space:nowrap}
.ag-p.ok{background:#2f9e5733;color:#6fe39a}.ag-p.wait{background:#ffb34726;color:#ffcf7a}.ag-p.bad{background:#ff4d5e2e;color:#ff8a95}.ag-p.off{background:#ffffff0d;color:#7d6d5d}
.ag-b{flex:none;font-size:11px;font-weight:800;padding:4px 8px;border-radius:8px;background:var(--c);color:#fff;white-space:nowrap}
.ag-mini{flex:none;min-height:36px;padding:0 10px;border-radius:10px;background:#ff6a1a;color:#fff;font-weight:800;font-size:12px}
.ag-acts{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 4px}
.ag-acts .btn svg{width:20px;height:20px}
.ag-clock{text-align:center;margin:10px 0;color:#8fb5ff;font-weight:800;font-size:13px}
.ag-tip{margin:12px 0 0;padding:10px 12px;border-radius:14px;background:#ffffff08;color:#bfae98;font-size:13px}
.ag-tip b{color:#f6ebdc}
.ag-chs{display:flex;gap:6px;flex-wrap:wrap}.ag-chs span{padding:5px 11px;border-radius:999px;background:var(--c);color:#fff;font-weight:800;font-size:12px;box-shadow:0 6px 14px -6px var(--c);animation:agIn .5s both}
.ag-notif{display:flex;align-items:center;gap:12px}.ag-notif i{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#2f9e57;color:#fff}.ag-notif i svg{width:22px;height:22px}.ag-notif b{display:block}.ag-notif small{color:#9c8b77}
.ag-score{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:12px 0 0;padding:12px 14px;border-radius:18px;background:linear-gradient(135deg,#ffb34722,#ffffff05);border:1px solid #ffb34744}
.ag-score>b{font-size:34px;font-weight:800;line-height:1}.ag-score .ag-st i{font-size:18px}.ag-score small{color:#bfae98;font-size:12px;width:100%}
.ag-draft{margin-top:6px;padding:10px;border-radius:12px;background:#4c8dff14;border:1px dashed #4c8dff66}.ag-draft small{color:#8fb5ff;font-weight:800}.ag-draft p{margin:4px 0 8px;font-size:14px}
.ag-alert{display:inline-block;margin-bottom:10px;padding:4px 10px;border-radius:999px;background:#ff4d5e26;color:#ff8a95;font-weight:800;font-size:12px}
.ag-bars{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;height:130px;align-items:end}
.ag-bars div{display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}
.ag-bars i{width:100%;border-radius:8px 8px 3px 3px;background:linear-gradient(#b89cff,#6b3fd6);box-shadow:0 8px 16px -8px #9b6bff;animation:agGrow .8s cubic-bezier(.2,1.2,.4,1) both;transform-origin:bottom}
@keyframes agGrow{from{transform:scaleY(0)}}
.ag-bars small{font-size:11px;color:#9c8b77;font-weight:800}
.ag-sent{display:flex;align-items:center;gap:6px;margin:8px 0 0;color:#6fe39a;font-weight:800;font-size:14px}.ag-sent svg{width:18px;height:18px}.ag-sent.dark{color:#1f7a40}
.ag-inv>div{display:grid;grid-template-columns:110px minmax(0,1fr) 42px;align-items:center;gap:10px;padding:6px 0}
.ag-inv span{font-weight:700;font-size:14px}
.ag-inv i{height:10px;border-radius:9px;background:#ffffff10;overflow:hidden}
.ag-inv i b{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#2f9e57,#5fe08a);transition:width .6s}
.ag-inv em{font-style:normal;text-align:right;font-weight:800;font-size:13px;color:#6fe39a}.ag-inv em.bad{color:#ff8a95}
.ag-prov{margin:10px 0;padding:16px;border-radius:18px;background:linear-gradient(160deg,#f4ead8,#e6d6bb);color:#2a1d12;box-shadow:0 20px 40px -20px #000,inset 0 1px 0 #fff}
.ag-pt{margin:0;font:400 24px/1.1 "Instrument Serif",Georgia,serif}.ag-prov small{color:#6b5a4a;font-size:12px}.ag-prov small .ag-ej{background:#0000001a;color:#6b5a4a}
.ag-prov ul{margin:8px 0 12px;padding-left:18px;font-weight:600}
.ag-inv>.ag-ir{display:grid;grid-template-columns:minmax(0,130px) minmax(0,1fr) 42px;align-items:center;gap:10px;padding:9px 0;width:100%;text-align:left;border-bottom:1px solid #ffffff0d;min-height:44px}
.ag-inv>.ag-ir:last-child{border-bottom:0}.ag-inv span small{display:block;color:#bfae98;font-weight:600;font-size:12px}
.ag-ib{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.ag-ib button{flex:1 1 30%;min-height:44px;border-radius:14px;background:#ffffff12;border:1px solid #ffffff1a;font-weight:800;font-size:14px}
a.ag-pb{display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
.ag-lk{background:none;border:0;padding:4px 0;font-weight:800;text-decoration:underline;color:inherit;font-size:13px;min-height:32px}
.ag-lk2{margin:8px 0 0;font-size:13px;color:#6b5a4a}.ag-form .ag-lk2{color:#bfae98}
.ag-form{display:grid;gap:10px}.ag-form .btn{width:100%}
.ag-fl{display:grid;gap:4px;font-weight:700;font-size:14px}.ag-fl small{color:#bfae98;font-weight:500}
.ag-fl input,.ag-fl select{min-height:46px;border-radius:12px;border:1px solid #ffffff26;background:#ffffff0d;padding:0 12px;font-size:16px;color:inherit}
.ag-rd{border:1px solid #ffffff1a;border-radius:14px;padding:0 12px}.ag-rd summary{min-height:46px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:800;cursor:pointer}.ag-rd summary small{color:#bfae98;font-weight:600}.ag-rd[open]{padding-bottom:12px}.ag-rd .ag-fl{margin-top:8px}
.ag-pb{min-height:46px;padding:0 22px;border-radius:999px;background:#1d1612;color:#f6ebdc;font-weight:800}
.ag-tg{display:grid;grid-template-columns:78px repeat(7,minmax(0,1fr));gap:4px;align-items:center}
.ag-tg>b{text-align:center;font-size:12px;color:#9c8b77;padding:4px 0;border-radius:8px}.ag-tg>b.pk{color:#ffcf7a;background:#ffb34714;box-shadow:inset 0 0 0 1px #ffb34755}.ag-tg>b.td{text-decoration:underline}
.ag-tg>span{font-weight:800;font-size:13px;line-height:1.1}.ag-tg>span small{display:block;font-size:10px;color:#8a7a68;font-weight:600}
.ag-tg>button{height:30px;border-radius:8px;background:#ffffff0a;border:1px solid #ffffff0d;color:#fff;font-weight:800;font-size:13px}
.ag-tg>button.on{background:linear-gradient(145deg,#2fd3df,#1b8f99);border-color:#7fe9f0;box-shadow:0 4px 10px -4px #2fd3df}
.ag-tg>button.x{background:#ff4d5e33;border-color:#ff4d5e;color:#ff8a95}
.ag-tg>button.cv{background:linear-gradient(145deg,#ffb347,#c27a1d);border-color:#ffd38a;color:#2a1d12}
.ag-tg .pkl{text-align:center;font-size:9px;color:#ffcf7a;font-weight:800}
.ag-inc{display:flex;flex-direction:column;gap:6px;margin:8px 0;padding:12px;border-radius:16px;background:#ff4d5e12;border:1px solid #ff4d5e44}.ag-inc small{color:#bfae98}
.ag-phone{position:relative;margin:6px auto;max-width:300px;padding:34px 16px 18px;border-radius:38px;background:linear-gradient(180deg,#191411,#0e0b09);border:2px solid #3a3029;box-shadow:0 40px 60px -30px #000,inset 0 0 0 6px #0a0807}
.ag-notch{position:absolute;top:10px;left:50%;transform:translateX(-50%);width:90px;height:22px;border-radius:999px;background:#000}
.ag-pk{grid-template-columns:minmax(0,1fr);gap:6px}.ag-pk div{display:flex;justify-content:space-between;align-items:baseline}
.ag-pl{margin:6px 0 0;padding:9px 11px;border-radius:12px;background:#ffffff0a;border:1px solid #ffffff14;font-size:13px;font-weight:600}
`;document.head.appendChild(s)};

window.JCAgentes=A;
})();
