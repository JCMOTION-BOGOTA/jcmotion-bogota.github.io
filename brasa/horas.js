/* JC Motion · Horas pico (módulo compartido por las apps del dueño)
   - Guarda cada mesa que se cierra con su hora de llegada y de salida (S.ocup).
   - Muestra: mesas ocupadas ahora, mapa de calor día × hora, barras del día elegido,
     la hora más llena y la más vacía, y una decisión en palabras simples.
   - Historial de 8 semanas de EJEMPLO para que la demo no salga vacía; lo real de hoy se dibuja encima.
   Uso: JCHoras.config({negocio,mesas,patron:'bar'|'rest'}); JCHoras.css();
        JCHoras.logClose(S,mesa,orders); JCHoras.view(S,orders) -> html; JCHoras.act(target) -> true si cambió algo. */
(function(){
 const J={},DIAS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'],DC=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
 let C={negocio:'',mesas:12,patron:'bar'},sel={},cell={};
 /* ---------- historial de ejemplo (fracción de mesas ocupadas por hora; la noche sigue contando para el día anterior) ---------- */
 const P={
  bar:{h0:15,h1:27,d:[
   null,
   {16:.15,17:.2,18:.3,19:.38,20:.45,21:.5,22:.48,23:.38,24:.25},
   {16:.16,17:.22,18:.35,19:.42,20:.52,21:.58,22:.55,23:.42,24:.28},
   {16:.18,17:.24,18:.4,19:.5,20:.62,21:.72,22:.75,23:.68,24:.5,25:.3},
   {15:.35,16:.62,17:1,18:1,19:.82,20:.7,21:.8,22:.88,23:.86,24:.8,25:.62,26:.4},
   {16:.3,17:.45,18:.55,19:.62,20:.75,21:.9,22:.96,23:.95,24:.92,25:.75,26:.5},
   {15:.45,16:.55,17:.6,18:.55,19:.45,20:.35,21:.25,22:.15}]},
  rest:{h0:11,h1:21,d:[
   {11:.2,12:.7,13:.75,14:.45,15:.18,16:.15,17:.22,18:.35,19:.38,20:.2},
   {11:.22,12:.78,13:.82,14:.5,15:.2,16:.15,17:.25,18:.4,19:.42,20:.22},
   {11:.22,12:.8,13:.85,14:.52,15:.2,16:.17,17:.25,18:.42,19:.45,20:.24},
   {11:.25,12:.82,13:.86,14:.55,15:.22,16:.18,17:.28,18:.48,19:.5,20:.28},
   {11:.28,12:.85,13:.88,14:.6,15:.3,16:.28,17:.4,18:.7,19:.78,20:.5},
   {11:.35,12:.8,13:.92,14:.9,15:.6,16:.4,17:.45,18:.72,19:.75,20:.45},
   {11:.45,12:.98,13:1,14:1,15:.75,16:.5,17:.4,18:.45,19:.35,20:.2}]}
 };
 const pat=()=>P[C.patron]||P.bar;
 /* app vendida (window.BM_REAL): nada de ejemplo, el promedio sale de las mesas reales de las últimas 8 semanas */
 const REAL=()=>!!window.BM_REAL;let RP=null;
 function realPat(S){const now=Date.now(),lim=now-56*864e5,m={},days={};
  (S.ocup||[]).forEach(x=>{if(x.b<lim)return;const d0=dayStart(x.a);for(let h=6;h<30;h++){const s=d0+h*3600e3,e=s+3600e3;if(x.a<e&&x.b>s){const k=d0+'|'+h;(m[k]=m[k]||new Set()).add(x.m)}}days[d0]=1});
  const out=[0,1,2,3,4,5,6].map(()=>null),cnt=[0,0,0,0,0,0,0];
  Object.keys(days).forEach(d0=>cnt[(new Date(+d0).getDay()+6)%7]++);
  Object.entries(m).forEach(([k,set])=>{const [d0,h]=k.split('|').map(Number),wd=(new Date(d0).getDay()+6)%7;out[wd]=out[wd]||{};out[wd][h]=(out[wd][h]||0)+set.size});
  out.forEach((r,wd)=>{if(r)Object.keys(r).forEach(h=>r[h]=Math.min(1,r[h]/cnt[wd]/C.mesas))});
  return {n:Object.keys(days).length,d:out}}
 const val=(d,h)=>{const r=REAL()?(RP&&RP.d[d]):pat().d[d];return r&&h in r?r[h]:null};
 const hrs=()=>{const p=pat(),a=[];for(let h=p.h0;h<p.h1;h++)a.push(h);return a};
 /* ---------- horas en texto ---------- */
 const h12=h=>{h=((h%24)+24)%24;return h===0?12:h>12?h-12:h};
 const suf=h=>{h=((h%24)+24)%24;return h<12?'am':'pm'};
 const short=h=>h12(h)+(suf(h)==='am'?'a':'p');
 const rango=(a,b)=>suf(a)===suf(b)?`de ${h12(a)} a ${h12(b)} ${suf(b)}`:`de ${h12(a)} ${suf(a)} a ${h12(b)} ${suf(b)}`;
 const RANGO=(a,b)=>`${h12(a)} a ${h12(b)} ${suf(b)}`.toUpperCase();
 const lista=ds=>{if(!ds.length)return'';const n=ds.map(d=>DIAS[d].toLowerCase());const seq=ds.every((d,i)=>!i||d===ds[i-1]+1);
  if(seq&&ds.length>2)return`de ${n[0]} a ${n[n.length-1]}`;return ds.length===1?`el ${n[0]}`:`${n.slice(0,-1).join(', ')} y ${n[n.length-1]}`};
 /* ---------- día "de trabajo": lo de la madrugada cuenta para la noche anterior ---------- */
 const slot=ts=>{const t=new Date(ts);let h=t.getHours(),d=(t.getDay()+6)%7;if(h<6){h+=24;d=(d+6)%7}return{d,h}};
 const dayStart=ts=>{const t=new Date(ts);if(t.getHours()<6)t.setDate(t.getDate()-1);t.setHours(0,0,0,0);return t.getTime()};
 /* ---------- registro real ---------- */
 J.config=o=>{C=Object.assign(C,o||{})};
 J.open=orders=>{const m={};(orders||[]).forEach(o=>{if(!o.closed&&o.mesa!=null&&o.id){m[o.mesa]=Math.min(m[o.mesa]||Infinity,o.id)}});return m};
 J.logClose=(S,mesa,orders)=>{const os=(orders||[]).filter(o=>o.mesa===mesa&&!o.closed&&o.id);if(!os.length)return;
  const a=Math.min(...os.map(o=>o.id));(S.ocup=S.ocup||[]).unshift({m:mesa,a,b:Date.now()});if(S.ocup.length>800)S.ocup.length=800};
 /* mesas que estuvieron ocupadas en cada hora de hoy (real) */
 function hoy(S,open){const now=Date.now(),d0=dayStart(now),ses=(S.ocup||[]).map(x=>[x.m,x.a,x.b]).concat(Object.entries(open).map(([m,a])=>[+m,a,now]));
  const out={};let n=0;ses.forEach(([m,a,b])=>{if(b<d0)return;n++;for(let h=6;h<30;h++){const s=d0+h*3600e3,e=s+3600e3;if(a<e&&b>s&&s<=now)(out[h]=out[h]||new Set()).add(m)}});
  const r={};Object.keys(out).forEach(h=>r[h]=out[h].size);return{r,n}}
 /* ---------- análisis ---------- */
 function pico(d){const hs=hrs().filter(h=>val(d,h)!=null);if(!hs.length)return null;const mx=Math.max(...hs.map(h=>val(d,h)));
  const top=hs.find(h=>val(d,h)===mx);let a=top,b=top;const ok=h=>val(d,h)!=null&&val(d,h)>=mx-.08;while(ok(a-1))a--;while(ok(b+1))b++;
  return{a,b:b+1,mx,avg:hs.reduce((s,h)=>s+val(d,h),0)/hs.length}}
 function semanaPico(){let best=null;for(let d=0;d<7;d++){const p=pico(d);if(!p)continue;const sum=(p.b-p.a)*p.mx;if(!best||p.mx>best.mx||(p.mx===best.mx&&sum>best.sum))best=Object.assign({d,sum},p)}return best}
 function semanaVacio(){let best=null;const hs=hrs();
  for(const s of hs){const days=[];let tot=0;for(let d=0;d<7;d++){const v1=val(d,s),v2=val(d,s+1);if(v1==null||v2==null)continue;const v=(v1+v2)/2;if(v<.35){days.push(d);tot+=v}}
   if(!days.length)continue;const avg=tot/days.length,score=days.length*(.35-avg);if(!best||score>best.score)best={a:s,b:s+2,days,avg,score}}
  return best}
 const mesasDe=f=>Math.round(f*C.mesas);
 /* ---------- vista ---------- */
 J.view=(S,orders)=>{
  const open=J.open(orders),now=Date.now(),occ=Object.keys(open).length,{d:td,h:th}=slot(now),Y=C.mesas;
  if(REAL())RP=realPat(S);
  if(REAL()&&!RP.n){const R=46,Cc=2*Math.PI*R,pct=Math.min(1,occ/Y);
   return `<div class="hp"><div class="hp-now"><div class="hp-ring"><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="${R}" fill="none" stroke="var(--card2)" stroke-width="12"/><circle cx="55" cy="55" r="${R}" fill="none" stroke="var(--acc)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(pct*Cc).toFixed(1)} ${Cc.toFixed(1)}" transform="rotate(-90 55 55)"/></svg><b style="position:absolute;inset:0;display:grid;place-items:center;font-size:28px">${occ}</b></div><div class="hp-nt"><small>AHORA MISMO</small><h3>${occ} de ${Y} mesas ocupadas</h3><p>Tus horas pico se arman solas: cada mesa que cierras queda guardada con su hora de llegada y de salida.</p></div></div><div class="note hp-note"><b>Todavía no hay días guardados.</b> Cuando cierres las primeras mesas, aquí vas a ver a qué hora se te llena el negocio, qué días están flojos para lanzar una promo y cuándo poner un mesero más.</div></div>`}
  const wp=semanaPico(),wv=semanaVacio();
  if(sel.d==null)sel.d=wp?wp.d:td;
  const d=sel.d,hs=hrs(),pk=pico(d),real=hoy(S,open),esHoy=d===td;
  const usual=val(td,th);
  const pct=Math.min(1,occ/Y),R=46,Cc=2*Math.PI*R;
  /* ahora */
  let h=`<div class="hp-now"><div class="hp-ring"><svg viewBox="0 0 110 110" aria-hidden="true"><defs><linearGradient id="hpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--acc2)"/><stop offset="1" stop-color="var(--acc)"/></linearGradient></defs><circle cx="55" cy="55" r="${R}" fill="none" stroke="var(--card2)" stroke-width="12"/><circle cx="55" cy="55" r="${R}" fill="none" stroke="url(#hpg)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(Cc*pct).toFixed(1)} ${Cc.toFixed(1)}" transform="rotate(-90 55 55)" class="hp-arc"/></svg><div><b>${occ}</b><small>de ${Y}</small></div></div>
  <div class="hp-nt"><small>AHORA MISMO</small><h3>${occ} de ${Y} mesas ocupadas</h3><p>${usual==null?`Un ${DIAS[td].toLowerCase()} a esta hora normalmente está cerrado.`:`Un ${DIAS[td].toLowerCase()} a esta hora sueles tener <b>${mesasDe(usual)} de ${Y}</b>.`}</p></div></div>`;
  /* resumen de la semana */
  h+=`<div class="hp-kp"><div><small>Se te llena</small><b>${wp?DC[wp.d]+' '+rango(wp.a,wp.b).replace(/^de /,''):'—'}</b><i>${wp?mesasDe(wp.mx)+' de '+Y+' mesas':''}</i></div><div><small>Más mesas libres</small><b>${wv?rango(wv.a,wv.b).replace(/^de /,''):'—'}</b><i>${wv?lista(wv.days).replace(/^el /,'').replace(/^de /,''):''}</i></div></div>`;
  /* días */
  h+=`<h2 class="sec">Mesas por hora<small class="hp-ej">${REAL()?'Promedio real · '+RP.n+(RP.n===1?' día':' días'):'Ejemplo · 8 semanas'}</small></h2><div class="hp-days" role="group" aria-label="Día">${DC.map((n,i)=>`<button data-hpd="${i}" aria-pressed="${i===d}"${(REAL()?RP.d[i]:pat().d[i])?'':' class="off"'}>${n}${i===td?'<i>Hoy</i>':''}</button>`).join('')}</div>`;
  /* barras del día */
  if(!(REAL()?RP.d[d]:pat().d[d]))h+=`<div class="hp-closed">${REAL()?`Todavía no hay ${DIAS[d].toLowerCase()}s guardados.`:`El ${DIAS[d].toLowerCase()} el negocio está cerrado.`}</div>`;
  else{const open_=hs.filter(x=>val(d,x)!=null),i0=hs.indexOf(open_[0]),n=hs.length;
   const full=pk&&pk.mx>=.95,box=pk&&pk.mx>=.8?`<div class="hp-box${full?' full':''}" style="left:${(hs.indexOf(pk.a)/n*100).toFixed(2)}%;width:${((pk.b-pk.a)/n*100).toFixed(2)}%"><span>${full?'LLENO':'PICO'} ${RANGO(pk.a,pk.b)}</span></div>`:'';
   h+=`<div class="hp-chart"><div class="hp-grid"><i></i><i></i><i></i><i></i></div><div class="hp-bars">${hs.map(x=>{const v=val(d,x),m=v==null?0:mesasDe(v),inPk=pk&&x>=pk.a&&x<pk.b&&pk.mx>=.8,rv=esHoy&&real.r[x]!=null?real.r[x]:null,sl=cell.d===d&&cell.h===x;
     return `<button class="hp-col${v==null?' cl':''}${inPk?' pk':''}${sl?' sel':''}" data-hpc="${d}-${x}" aria-label="${DIAS[d]} ${h12(x)} ${suf(x)}: ${v==null?'cerrado':m+' de '+Y+' mesas'}"><span class="hp-bar" style="height:${v==null?0:Math.max(4,v*100)}%">${v!=null?`<em>${m}</em>`:''}</span>${rv!=null?`<span class="hp-real" style="bottom:calc(26px + (100% - 26px) * ${Math.min(1,rv/Y).toFixed(3)})" title="Hoy: ${rv}"><b>${rv}</b></span>`:''}<small>${short(x)}</small></button>`}).join('')}${box}</div></div>`;
   if(esHoy&&real.n)h+=`<p class="hp-leg"><span class="hp-sw a"></span>${REAL()?'Promedio':'Promedio de ejemplo'} <span class="hp-sw b"></span>${REAL()?'Hoy':'Hoy, real en esta demo'}</p>`;
   if(cell.d===d&&cell.h!=null){const v=val(d,cell.h);h+=`<div class="hp-tip"><b>${DIAS[d]} ${h12(cell.h)} ${suf(cell.h)}</b> · ${v==null?'cerrado':`${mesasDe(v)} de ${Y} mesas ocupadas, ${Y-mesasDe(v)} libres`}${esHoy&&real.r[cell.h]!=null?` · hoy hubo ${real.r[cell.h]}`:''}</div>`}
   /* decisión del día */
   const dl=DIAS[d].toLowerCase();
   h+=pk&&pk.mx>=.8?`<div class="hp-dec ok"><small>DECISIÓN</small><h3>Un mesero más el ${dl} ${rango(pk.a,pk.b)}</h3><p>${full?`Ahí se te llenan las ${Y} mesas.`:`Ahí tienes ${mesasDe(pk.mx)} de ${Y} mesas ocupadas.`} Con una persona más, los pedidos salen rápido y ${C.patron==='bar'?'las mesas piden otra ronda':'la mesa se libera más rápido para el que espera'}.</p></div>`
    :`<div class="hp-dec"><small>DÍA TRANQUILO</small><h3>El ${dl} alcanza con el equipo de siempre</h3><p>Lo máximo son ${pk?mesasDe(pk.mx):0} de ${Y} mesas ${pk?rango(pk.a,pk.b):''}.</p></div>`;
  }
  if(wv)h+=`<div class="hp-dec gold"><small>PROMO</small><h3>Promo ${rango(wv.a,wv.b)}, ${lista(wv.days)}</h3><p>Es cuando más mesas libres tienes: en promedio ${Y-mesasDe(wv.avg)} de ${Y}. ${C.patron==='bar'?'Un 2x1 en cerveza o una hora feliz llena esas mesas.':'Un combo de media tarde o un descuento en jugos llena esas mesas.'}</p></div>`;
  /* mapa de calor */
  h+=`<h2 class="sec">Tu semana de un vistazo<small>toca un día</small></h2><div class="hp-heat" style="grid-template-columns:38px repeat(${hs.length},minmax(0,1fr))"><span></span>${hs.map((x,i)=>`<span class="hp-hh">${i%2?'':short(x)}</span>`).join('')}
  ${DC.map((n,di)=>`<button class="hp-dn${di===d?' on':''}" data-hpd="${di}">${n}</button>${hs.map(x=>{const v=val(di,x);return v==null?`<span class="hp-c cl"></span>`:`<button class="hp-c${v>=.9?' hot':''}" data-hpc="${di}-${x}" style="--v:${Math.round(12+v*88)}%" aria-label="${DIAS[di]} ${h12(x)} ${suf(x)}: ${mesasDe(v)} de ${Y}"></button>`}).join('')}`).join('')}</div>
  <div class="hp-scale"><span>Vacío</span><i></i><span>Lleno</span><span class="hp-cl">Cerrado</span></div>`;
  /* registro real */
  const ses=(S.ocup||[]).filter(x=>x.b>=dayStart(now)),dur=ses.length?Math.round(ses.reduce((s,x)=>s+(x.b-x.a),0)/ses.length/60000):0;
  h+=`<div class="note hp-note"><b>¿De dónde salen estos datos?</b> Cada mesa que abre un pedido y cada mesa que cierras queda guardada con su hora de llegada y de salida. Hoy van <b>${real.n} ${real.n===1?'mesa':'mesas'}</b>${ses.length?` y se quedan en promedio <b>${dur<60?dur+' min':Math.floor(dur/60)+' h '+(dur%60)+' min'}</b>`:''}. El historial de 8 semanas de esta demo es de ejemplo; con el negocio funcionando, el mapa se arma solo con tus mesas reales.</div>`;
  return `<div class="hp">${h}</div>`};
 J.act=t=>{const c=t.closest('[data-hpc]');if(c){const [d,x]=c.dataset.hpc.split('-').map(Number);if(cell.d===d&&cell.h===x)cell={};else{cell={d,h:x}}sel.d=d;return true}
  const b=t.closest('[data-hpd]');if(b){sel.d=+b.dataset.hpd;cell={};return true}return false};
 /* ---------- estilos (usan las variables de color de cada app) ---------- */
 J.css=()=>{if(document.getElementById('hp-css'))return;const s=document.createElement('style');s.id='hp-css';s.textContent=`
.hp-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;margin:14px 0 4px;border-radius:18px;background:var(--card);border:1px solid var(--line)}
.hp-seg button{min-height:44px;border-radius:14px;font-weight:800;font-size:15px;color:var(--mute);display:flex;align-items:center;justify-content:center;gap:6px}
.hp-seg button[aria-pressed=true]{color:var(--bg);background:linear-gradient(135deg,var(--acc2),color-mix(in srgb,var(--acc2) 70%,var(--acc)));box-shadow:0 6px 18px -8px var(--acc2),inset 0 1px 0 rgba(255,255,255,.45)}
.hp-seg svg{width:18px;height:18px}
.hp-now{display:grid;grid-template-columns:112px minmax(0,1fr);gap:14px;align-items:center;margin:14px 0 10px;padding:14px;border-radius:24px;border:1px solid var(--line);background:radial-gradient(120% 140% at 0% 0%,color-mix(in srgb,var(--acc) 30%,var(--card)),var(--card) 62%);box-shadow:0 18px 40px -22px color-mix(in srgb,var(--acc) 70%,transparent),inset 0 1px 0 rgba(255,255,255,.06)}
.hp-ring{position:relative;width:112px;height:112px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.45))}
.hp-ring svg{width:100%;height:100%}
.hp-arc{transition:stroke-dasharray .8s cubic-bezier(.3,1.2,.5,1)}
.hp-ring div{position:absolute;inset:0;display:grid;place-content:center;text-align:center;line-height:1}
.hp-ring b{font-size:34px;font-weight:800}.hp-ring small{font-size:13px;color:var(--mute);font-weight:700}
.hp-nt small,.hp-dec small{font-size:12px;font-weight:800;letter-spacing:.08em;color:var(--acc2)}
.hp-nt h3{font-size:20px;font-weight:800;margin:2px 0 4px}.hp-nt p{margin:0;color:var(--mute);font-size:14px;line-height:1.35}.hp-nt p b{color:var(--ink)}
.hp-kp{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.hp-kp div{position:relative;overflow:hidden;padding:12px;border-radius:18px;background:linear-gradient(160deg,var(--card2),var(--card));border:1px solid var(--line);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
.hp-kp div::after{content:"";position:absolute;right:-24px;top:-24px;width:72px;height:72px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--acc) 45%,transparent),transparent 70%)}
.hp-kp div+div::after{background:radial-gradient(circle,color-mix(in srgb,var(--ok) 45%,transparent),transparent 70%)}
.hp-kp small{display:block;font-size:12px;font-weight:800;color:var(--mute)}.hp-kp b{display:block;font-size:17px;font-weight:800;line-height:1.2;margin:2px 0}.hp-kp i{font-style:normal;font-size:13px;color:var(--mute)}
.hp-ej{padding:3px 9px;border-radius:999px;background:var(--card2);font-size:11.5px!important;font-weight:800!important;white-space:nowrap}
.hp-days{display:flex;gap:5px;margin:0 0 12px;padding-top:8px}
.hp-days button{flex:1 1 0;position:relative;min-width:0;min-height:42px;padding:0 2px;border-radius:14px;background:var(--card);border:1px solid var(--line);font-weight:800;font-size:14px}
.hp-days button.off{color:var(--mute);opacity:.7}
.hp-days button[aria-pressed=true]{background:var(--acc2);border-color:var(--acc2);color:var(--bg);box-shadow:0 6px 16px -8px var(--acc2)}
.hp-days i{position:absolute;top:-8px;left:50%;transform:translateX(-50%);font-style:normal;font-size:9.5px;padding:1px 5px;border-radius:999px;background:var(--acc);color:#fff;letter-spacing:.03em}
.hp-chart{position:relative;height:230px;padding:42px 4px 0;border-radius:22px;background:linear-gradient(180deg,var(--card),color-mix(in srgb,var(--card) 70%,var(--bg)));border:1px solid var(--line);box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 16px 30px -22px rgba(0,0,0,.8);overflow:hidden}
.hp-grid{position:absolute;left:8px;right:8px;top:42px;bottom:26px;display:grid;grid-template-rows:repeat(4,1fr)}
.hp-grid i{border-top:1px dashed color-mix(in srgb,var(--line) 85%,transparent)}
.hp-bars{position:relative;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);height:100%;align-items:end}
.hp-col{position:relative;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:0 2px 26px}
.hp-col small{position:absolute;bottom:4px;font-size:11px;font-weight:800;color:var(--mute)}
.hp-bar{position:relative;width:100%;max-width:30px;border-radius:9px 9px 5px 5px;background:linear-gradient(180deg,var(--hp-b1,#7f8cff),var(--hp-b2,#2c3a8f));box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset -4px 0 0 rgba(0,0,0,.18),0 8px 14px -8px rgba(0,0,0,.8);transform-origin:bottom;animation:hpUp .7s cubic-bezier(.3,1.3,.5,1) both}
.hp-col:nth-child(2) .hp-bar{animation-delay:.03s}.hp-col:nth-child(3) .hp-bar{animation-delay:.06s}.hp-col:nth-child(4) .hp-bar{animation-delay:.09s}.hp-col:nth-child(5) .hp-bar{animation-delay:.12s}.hp-col:nth-child(6) .hp-bar{animation-delay:.15s}.hp-col:nth-child(7) .hp-bar{animation-delay:.18s}.hp-col:nth-child(8) .hp-bar{animation-delay:.21s}.hp-col:nth-child(9) .hp-bar{animation-delay:.24s}.hp-col:nth-child(10) .hp-bar{animation-delay:.27s}.hp-col:nth-child(11) .hp-bar{animation-delay:.3s}.hp-col:nth-child(12) .hp-bar{animation-delay:.33s}
@keyframes hpUp{from{transform:scaleY(0)}}
.hp-bar em{position:absolute;top:-19px;left:50%;transform:translateX(-50%);font-style:normal;font-size:11.5px;font-weight:800;color:var(--mute)}
.hp-col.pk .hp-bar{background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 60%,#fff),var(--acc) 45%,color-mix(in srgb,var(--acc) 55%,#000));box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset -4px 0 0 rgba(0,0,0,.2),0 0 22px -4px var(--acc)}
.hp-col.pk .hp-bar em{color:var(--ink)}
.hp-col.sel .hp-bar{outline:2px solid var(--ink);outline-offset:2px}
.hp-col.cl small{opacity:.45}
.hp-real{position:absolute;left:50%;width:70%;max-width:26px;height:4px;transform:translate(-50%,2px);border-radius:3px;background:var(--acc2);box-shadow:0 0 10px var(--acc2);z-index:2}
.hp-real b{position:absolute;right:-6px;top:-8px;min-width:16px;height:16px;padding:0 3px;border-radius:8px;background:var(--acc2);color:var(--bg);font-size:10px;line-height:16px;text-align:center}
.hp-box{position:absolute;top:-12px;bottom:22px;border:3px dashed var(--acc2);border-radius:14px;pointer-events:none;animation:hpIn .5s .5s both}
.hp-box span{position:absolute;top:-1px;left:50%;transform:translate(-50%,-55%);white-space:nowrap;padding:4px 12px;border-radius:999px;background:var(--acc2);color:var(--bg);font-size:12px;font-weight:800;letter-spacing:.02em;box-shadow:0 6px 16px -6px var(--acc2)}
.hp-box:not(.full){border-color:color-mix(in srgb,var(--acc2) 65%,transparent)}
@keyframes hpIn{from{opacity:0;transform:scale(.92)}}
.hp-leg{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12.5px;color:var(--mute);margin:8px 2px 0}
.hp-sw{display:inline-block;width:14px;height:10px;border-radius:3px}.hp-sw.a{background:var(--hp-b2,#2c3a8f)}.hp-sw.b{background:var(--acc2);height:4px;margin-left:8px}
.hp-tip{margin:8px 0 0;padding:10px 12px;border-radius:14px;background:var(--card2);font-size:14px;color:var(--mute)}.hp-tip b{color:var(--ink)}
.hp-closed{padding:26px 16px;border-radius:22px;background:var(--card);border:1px dashed var(--line);text-align:center;color:var(--mute);font-weight:600}
.hp-dec{margin-top:10px;padding:14px 16px;border-radius:20px;background:linear-gradient(150deg,var(--card2),var(--card));border:2px solid var(--line);box-shadow:0 14px 28px -20px rgba(0,0,0,.9)}
.hp-dec h3{font-size:20px;font-weight:800;margin:3px 0 4px;line-height:1.2}.hp-dec p{margin:0;color:var(--mute);font-size:14px;line-height:1.4}
.hp-dec.ok{border-color:var(--ok);background:linear-gradient(150deg,color-mix(in srgb,var(--ok) 16%,var(--card2)),var(--card))}.hp-dec.ok small{color:var(--ok)}
.hp-dec.gold{border-color:color-mix(in srgb,var(--acc2) 70%,transparent);background:linear-gradient(150deg,color-mix(in srgb,var(--acc2) 14%,var(--card2)),var(--card))}
.hp-heat{display:grid;gap:4px;padding:12px;border-radius:22px;background:var(--card);border:1px solid var(--line);align-items:center}
.hp-hh{font-size:10.5px;font-weight:800;color:var(--mute);text-align:left;white-space:nowrap;overflow:visible}
.hp-dn{font-size:12.5px;font-weight:800;color:var(--mute);text-align:left;min-height:28px}.hp-dn.on{color:var(--acc2)}
.hp-c{height:26px;border-radius:7px;background:color-mix(in srgb,var(--acc) var(--v),var(--card2));box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
.hp-c.hot{background:linear-gradient(160deg,color-mix(in srgb,var(--acc2) 55%,var(--acc)),var(--acc));box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 0 12px -3px var(--acc)}
.hp-c.cl{background:repeating-linear-gradient(135deg,var(--card2) 0 3px,transparent 3px 7px);opacity:.55}
.hp-scale{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--mute);margin:8px 2px 0}
.hp-scale i{flex:1;max-width:140px;height:8px;border-radius:4px;background:linear-gradient(90deg,var(--card2),var(--acc),var(--acc2))}
.hp-cl{margin-left:auto;padding-left:22px;position:relative}.hp-cl::before{content:"";position:absolute;left:0;top:50%;width:16px;height:12px;transform:translateY(-50%);border-radius:4px;background:repeating-linear-gradient(135deg,var(--line) 0 3px,transparent 3px 7px)}
.hp-note{margin-top:14px}
`;document.head.appendChild(s)};
 window.JCHoras=J;
})();
