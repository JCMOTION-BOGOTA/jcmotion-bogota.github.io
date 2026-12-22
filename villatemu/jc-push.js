/* JC Motion · avisos con la app cerrada (notificaciones push) para la app del dueño.
   Uso: JCPush({ key:'navaja-barber-v1', nombre:'Navaja', color:'#d9a441', que:'Te suena cada cita nueva…' })
   En iPhone solo funciona con la app instalada en la pantalla de inicio (Safari → Compartir → Agregar a inicio). */
window.JCPush = function (o) {
  const URL = 'https://lxfgrcqcprmiamnzgaob.supabase.co', PK = 'sb_publishable_yhcg4S3vNKsLTMPeUpSuxQ_PI_jjlpl', FN = URL + '/functions/v1/jc-push';
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const canPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const LS = 'jcpush-cerrado-' + o.key;
  let reg = null;
  const css = document.createElement('style');
  css.textContent = `.jcp{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:9000;display:flex;gap:12px;align-items:center;padding:14px 14px 14px 16px;border-radius:20px;background:#15121a;color:#fff7ef;font:600 15px/1.35 system-ui,sans-serif;box-shadow:0 18px 40px -10px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.08);animation:jcpIn .6s cubic-bezier(.2,1.4,.4,1) both;max-width:520px;margin:0 auto;cursor:pointer}
  .jcp i{flex:none;width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:${o.color};animation:jcpBell 2.4s ease-in-out infinite}
  .jcp i svg{width:22px;height:22px}.jcp b{display:block;font-size:15.5px}.jcp small{display:block;font-weight:500;opacity:.75;font-size:13.5px;margin-top:2px}
  .jcp .x{flex:none;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:inherit;font-size:20px;cursor:pointer}
  .jcp-hoja{position:fixed;inset:0;z-index:9001;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}
  .jcp-hoja div{width:100%;max-width:520px;background:#15121a;color:#fff7ef;border-radius:26px 26px 0 0;padding:24px 22px calc(26px + env(safe-area-inset-bottom));font:16px/1.5 system-ui,sans-serif;animation:jcpUp .45s cubic-bezier(.2,1.3,.4,1)}
  .jcp-hoja h3{margin:0 0 10px;font-size:21px}.jcp-hoja ol{padding-left:22px;margin:0 0 12px}.jcp-hoja li{margin:7px 0}.jcp-hoja button{width:100%;min-height:52px;border:0;border-radius:16px;background:${o.color};color:#111;font-weight:800;font-size:16px;margin-top:6px}
  @keyframes jcpIn{from{opacity:0;transform:translateY(40px) scale(.95)}}@keyframes jcpUp{from{transform:translateY(100%)}}
  @keyframes jcpBell{0%,80%,100%{transform:rotate(0)}85%{transform:rotate(14deg)}90%{transform:rotate(-12deg)}95%{transform:rotate(8deg)}}`;
  document.head.appendChild(css);
  const BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round"><path d="M6 8a6 6 0 0 1 12 0c0 5 2 7 2 7H4s2-2 2-7"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>';
  const b64 = s => { const r = atob((s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
  const guardar = sub => fetch(URL + '/rest/v1/rpc/push_subscribe', { method: 'POST', headers: { apikey: PK, 'Content-Type': 'application/json' }, body: JSON.stringify({ sub: sub.toJSON(), negocio: o.key, ua: navigator.userAgent.slice(0, 200), pin: localStorage.getItem('jcpin-' + o.key) }) });
  const aviso = t => { const d = document.createElement('div'); d.className = 'jcp'; d.style.cursor = 'default'; d.innerHTML = `<i>${BELL}</i><span><b>${t}</b></span>`; document.body.appendChild(d); setTimeout(() => d.remove(), 3500); };
  function hoja(html) { const h = document.createElement('div'); h.className = 'jcp-hoja'; h.innerHTML = `<div>${html}<button type="button">Entendido</button></div>`; h.onclick = e => { if (e.target === h || e.target.tagName === 'BUTTON') h.remove(); }; document.body.appendChild(h); }
  function tarjeta(t, s, fn) {
    if (document.querySelector('.jcp')) document.querySelector('.jcp').remove();
    try { if (+localStorage.getItem(LS) > Date.now()) return; } catch (e) {}
    const d = document.createElement('div'); d.className = 'jcp'; d.setAttribute('role', 'button');
    d.innerHTML = `<i>${BELL}</i><span style="flex:1"><b>${t}</b><small>${s}</small></span><button class="x" aria-label="Ahora no">×</button>`;
    d.onclick = e => { if (e.target.closest('.x')) { try { localStorage.setItem(LS, Date.now() + 3 * 864e5); } catch (_) {} d.remove(); return; } d.remove(); fn(); };
    document.body.appendChild(d);
  }
  async function activar() {
    try {
      const p = await Notification.requestPermission();
      if (p !== 'granted') { aviso('No se activaron los avisos'); return; }
      const r = reg || await navigator.serviceWorker.ready;
      const { vapid } = await (await fetch(FN)).json();
      let sub = await r.pushManager.getSubscription();
      if (!sub) sub = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(vapid) });
      const g = await guardar(sub); if (!g.ok) throw new Error('guardar ' + g.status);
      await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ test: true, negocio: o.key, endpoint: sub.endpoint }) });
      aviso('Listo: te van a sonar aunque cierres la app');
    } catch (e) { console.error(e); aviso('No se pudieron activar. Revisa el internet e intenta otra vez.'); }
  }
  async function revisar() {
    if (isIOS && !standalone) return tarjeta('Que te suene con la app cerrada', 'Instálala primero en la pantalla de inicio. Toca aquí y te digo cómo.', () => hoja(`<h3>Instala la app</h3><ol><li>Abre este link en <b>Safari</b>.</li><li>Toca <b>Compartir</b> (el cuadro con la flecha).</li><li>Toca <b>Agregar a inicio</b> y luego <b>Agregar</b>.</li><li>Abre <b>${o.nombre}</b> desde el ícono y toca <b>Activar avisos</b>.</li></ol><p style="opacity:.75">El iPhone solo deja sonar los avisos con la app cerrada cuando está instalada así.</p>`));
    if (!canPush) return;
    if (Notification.permission === 'denied') return tarjeta('Los avisos están bloqueados', `Actívalos en Ajustes del celular, Notificaciones, ${o.nombre}.`, () => {});
    const sub = reg && await reg.pushManager.getSubscription();
    if (sub && Notification.permission === 'granted') { guardar(sub).catch(() => {}); return; }
    tarjeta('Activar avisos con la app cerrada', o.que, activar);
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(r => { reg = r; revisar(); }).catch(revisar);
  else revisar();
  return { activar, revisar };
};
