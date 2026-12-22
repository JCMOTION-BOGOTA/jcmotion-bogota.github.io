/* JC Motion · clave del dueño, revisada en el servidor (no en la página).
   Uso: JCClave({ key:'navaja-barber-v1', nombre:'Navaja', color:'#d9a441', fondo:'#0c0a08', tinta:'#fff', alEntrar(){} })
   Con la clave inicial (1234) obliga a crear una propia de 4 números. Hasta entonces los datos de los clientes no se ven. */
window.JCClave = function (o) {
  const URL = 'https://lxfgrcqcprmiamnzgaob.supabase.co', PK = 'sb_publishable_yhcg4S3vNKsLTMPeUpSuxQ_PI_jjlpl', LS = 'jcpin-' + o.key;
  const rpc = (f, b) => fetch(URL + '/rest/v1/rpc/' + f, { method: 'POST', headers: { apikey: PK, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const guardado = () => { try { return localStorage.getItem(LS); } catch (e) { return null; } };
  const snd = k => { try { window.JCSound && JCSound[k] && JCSound[k](); } catch (e) {} };
  let modo = 'entrar', pin = '', viejo = '', nuevo1 = '', caja = null;
  const css = document.createElement('style');
  css.textContent = `.jck{position:fixed;inset:0;z-index:9500;background:${o.fondo || '#0e0a14'};color:${o.tinta || '#fff7ef'};display:grid;place-items:center;padding:24px;font:16px/1.45 system-ui,sans-serif;animation:jckIn .4s ease both}
  .jck .in{width:100%;max-width:340px;text-align:center}.jck .lg{width:72px;height:72px;margin:0 auto 14px;border-radius:24px;background:${o.color};display:grid;place-items:center;animation:jckGira 6s linear infinite}
  .jck .lg svg{width:34px;height:34px}.jck h1{font-size:26px;margin:0 0 6px;font-weight:800}.jck p{margin:0 0 18px;opacity:.75}
  .jck .pt{display:flex;gap:14px;justify-content:center;margin:0 0 22px}.jck .pt i{width:16px;height:16px;border-radius:50%;border:2px solid ${o.color};transition:transform .25s cubic-bezier(.2,1.6,.4,1),background .2s}
  .jck .pt i.on{background:${o.color};transform:scale(1.25)}.jck.mal .pt{animation:jckTiembla .4s}
  .jck .tc{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.jck .tc button{min-height:64px;border-radius:20px;border:0;background:rgba(255,255,255,.08);color:inherit;font-size:24px;font-weight:700;transition:transform .2s cubic-bezier(.2,1.6,.4,1)}
  .jck .tc button:active{transform:scale(.9);background:${o.color};color:#111}.jck .ms{min-height:22px;margin-top:14px;font-weight:700;color:${o.color}}
  @keyframes jckIn{from{opacity:0}}@keyframes jckGira{50%{transform:rotate(8deg) scale(1.05)}}@keyframes jckTiembla{25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}`;
  document.head.appendChild(css);
  const CAND = '<svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const textos = { entrar: ['Escribe tu clave para entrar', ''], crear: ['Crea tu clave', 'Cuatro números que solo sepas tú. Así nadie más ve los datos de tus clientes.'], repetir: ['Repite tu clave nueva', ''] };
  function pintar(msg) {
    if (!caja) { caja = document.createElement('div'); caja.className = 'jck'; document.body.appendChild(caja); }
    const [t, s] = textos[modo];
    caja.innerHTML = `<div class="in"><div class="lg">${CAND}</div><h1>${o.nombre}</h1><p>${t}${s ? '<br><small>' + s + '</small>' : ''}</p>
      <div class="pt">${[0, 1, 2, 3].map(i => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join('')}</div>
      <div class="tc">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button type="button" data-k="${k}" aria-label="${k === '⌫' ? 'Borrar' : k}">${k}</button>`).join('')}</div>
      <div class="ms" role="status">${msg || ''}</div></div>`;
  }
  const mal = msg => { pin = ''; pintar(msg); caja.classList.remove('mal'); void caja.offsetWidth; caja.classList.add('mal'); snd('error'); };
  function listo(p) {
    try { localStorage.setItem(LS, p); } catch (e) {}
    dispatchEvent(new CustomEvent('jc-clave-ok', { detail: o.key }));
    snd('ok'); if (caja) { caja.style.transition = 'opacity .35s'; caja.style.opacity = '0'; setTimeout(() => { caja && caja.remove(); caja = null; }, 360); }
    o.alEntrar && o.alEntrar();
  }
  async function cuatro() {
    const p = pin;
    try {
      if (modo === 'entrar') {
        const e = await rpc('jc_pin_estado', { k: o.key, pin: p });
        if (e === 'ok') return listo(p);
        if (e === 'cambiar') { viejo = p; modo = 'crear'; pin = ''; snd('pop'); return pintar(); }
        return mal(e === 'bloqueado' ? 'Muchos intentos. Espera 10 minutos.' : 'Clave incorrecta');
      }
      if (modo === 'crear') { nuevo1 = p; modo = 'repetir'; pin = ''; snd('pop'); return pintar(); }
      if (modo === 'repetir') {
        if (p !== nuevo1) { modo = 'crear'; return mal('No coinciden. Escríbela otra vez.'); }
        const e = await rpc('jc_pin_cambiar', { k: o.key, pin: viejo, nuevo: p });
        if (e === 'ok') return listo(p);
        modo = 'crear'; return mal(e === 'debil' ? 'Muy fácil de adivinar. Escoge otra.' : 'No se pudo guardar. Intenta otra vez.');
      }
    } catch (err) { mal('Sin conexión. Revisa el internet.'); }
  }
  addEventListener('click', e => {
    const b = caja && e.target.closest('.jck [data-k]'); if (!b) return;
    const k = b.dataset.k; snd('tic');
    if (k === '⌫') pin = pin.slice(0, -1); else if (pin.length < 4) pin += k;
    pintar(); if (pin.length === 4) setTimeout(cuatro, 150);
  });
  const g = guardado();
  if (g) { rpc('jc_pin_estado', { k: o.key, pin: g }).then(e => { if (e === 'ok') { o.alEntrar && o.alEntrar(); } else { try { localStorage.removeItem(LS); } catch (_) {} pintar(e === 'bloqueado' ? 'Muchos intentos. Espera 10 minutos.' : ''); } }).catch(() => o.alEntrar && o.alEntrar()); }
  else pintar();
  return { salir() { try { localStorage.removeItem(LS); } catch (e) {} location.reload(); } };
};
