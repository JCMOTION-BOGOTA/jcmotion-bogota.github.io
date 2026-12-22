/* Forja Gym · avisos, confeti y logo (demo de JC Motion) */
(function () {
  const LOGO = '<svg viewBox="0 0 24 24" fill="#10130a"><rect x="1" y="9" width="3" height="6" rx="1"/><rect x="4" y="6.5" width="3.4" height="11" rx="1.2"/><rect x="7.4" y="10.8" width="9.2" height="2.4" rx="1"/><rect x="16.6" y="6.5" width="3.4" height="11" rx="1.2"/><rect x="20" y="9" width="3" height="6" rx="1"/></svg>';
  let tEl, tTimer;
  function toast(txt, icono = '✓', color) {
    if (!tEl) { tEl = document.createElement('div'); tEl.className = 'toast'; tEl.setAttribute('role', 'status'); document.body.appendChild(tEl); }
    tEl.innerHTML = '<i></i><span></span>';
    tEl.querySelector('i').textContent = icono;
    if (color) tEl.querySelector('i').style.background = color;
    tEl.querySelector('span').textContent = txt;
    requestAnimationFrame(() => tEl.classList.add('ver'));
    clearTimeout(tTimer); tTimer = setTimeout(() => tEl.classList.remove('ver'), 3200);
  }
  /* confeti exagerado: sale disparado desde abajo y cae girando */
  function confeti(n = 140) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let c = document.getElementById('confeti');
    if (!c) { c = document.createElement('canvas'); c.id = 'confeti'; document.body.appendChild(c); }
    const dpr = Math.min(2, devicePixelRatio || 1), W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr, x = c.getContext('2d');
    const col = ['#d4ff3a', '#ff5c39', '#ffffff', '#53d8ff', '#ffc23d'];
    const ps = Array.from({ length: n }, () => ({ x: W * (.2 + Math.random() * .6), y: H + 20, vx: (Math.random() - .5) * 26 * dpr, vy: -(18 + Math.random() * 22) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .5, w: (6 + Math.random() * 8) * dpr, h: (4 + Math.random() * 6) * dpr, c: col[n * Math.random() % col.length | 0] }));
    let f = 0;
    (function paso() {
      x.clearRect(0, 0, W, H);
      ps.forEach(p => { p.vy += .55 * dpr; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); x.restore(); });
      if (++f < 200) requestAnimationFrame(paso); else x.clearRect(0, 0, W, H);
    })();
  }
  /* número que sube contando y salta al final */
  function contar(el, hasta, fmt = v => Math.round(v).toLocaleString('es-CO'), ms = 900) {
    const t0 = performance.now();
    (function p(n) { const k = Math.min(1, (n - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(hasta * e); if (k < 1) requestAnimationFrame(p); else { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } })(t0);
  }
  /* frasco, barra o shaker dibujado con código para la tienda */
  function tarro(p) {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const g = 'g' + p.id;
  if (p.cat === 'Snacks') return `<svg viewBox="0 0 120 120"><defs><linearGradient id="${g}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff3"/><stop offset=".5" stop-color="#0000"/><stop offset="1" stop-color="#0005"/></linearGradient></defs><ellipse cx="60" cy="98" rx="40" ry="6" fill="#0006"/><g transform="rotate(-14 60 60)"><rect x="16" y="44" width="88" height="32" rx="8" fill="${p.color}"/><rect x="16" y="44" width="88" height="32" rx="8" fill="url(#${g})"/><path d="M16 50l-6-4v28l6-4M104 50l6-4v28l-6-4" fill="${p.color}"/><text x="60" y="65" text-anchor="middle" font-family="Anton,Impact" font-size="14" fill="#10130a">PROTEIN</text></g></svg>`;
  if (p.cat === 'Accesorios') return `<svg viewBox="0 0 120 120"><defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#fff2"/><stop offset=".35" stop-color="#fff5"/><stop offset="1" stop-color="#0006"/></linearGradient></defs><ellipse cx="60" cy="104" rx="26" ry="5" fill="#0006"/><path d="M40 34h40l-4 66a6 6 0 0 1-6 5H50a6 6 0 0 1-6-5z" fill="#2a2e37"/><path d="M40 34h40l-4 66a6 6 0 0 1-6 5H50a6 6 0 0 1-6-5z" fill="url(#${g})"/><rect x="38" y="20" width="44" height="16" rx="5" fill="#d4ff3a"/><rect x="54" y="12" width="12" height="10" rx="3" fill="#d4ff3a"/><text x="60" y="74" text-anchor="middle" font-family="Anton,Impact" font-size="12" fill="#d4ff3a">${esc((window.MARCA || {}).etiqueta || 'FORJA')}</text></svg>`;
  const claro = /^#(e|d|f)/i.test(p.color);
  return `<svg viewBox="0 0 120 120"><defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#0005"/><stop offset=".3" stop-color="#fff4"/><stop offset=".45" stop-color="#fff1"/><stop offset="1" stop-color="#0007"/></linearGradient></defs>
    <ellipse cx="60" cy="104" rx="34" ry="7" fill="#0007"/><rect x="28" y="34" width="64" height="68" rx="10" fill="${p.color}"/><rect x="28" y="54" width="64" height="30" fill="${claro ? '#10130a' : '#f3f5f8'}"/>
    <text x="60" y="70" text-anchor="middle" font-family="Anton,Impact" font-size="13" fill="${claro ? '#d4ff3a' : '#10130a'}">${esc((window.MARCA || {}).etiqueta || 'FORJA')}</text><text x="60" y="80" text-anchor="middle" font-family="Inter" font-size="7" font-weight="800" fill="${claro ? '#fff' : '#333'}">${esc(p.n.split(' ')[0].toUpperCase())}</text>
    <rect x="28" y="34" width="64" height="68" rx="10" fill="url(#${g})"/><rect x="26" y="22" width="68" height="16" rx="6" fill="#1d2027"/><rect x="26" y="22" width="68" height="16" rx="6" fill="url(#${g})"/></svg>`;
}
  /* pone el nombre, la sede y el logo de la marca en la página */
  function aplicarMarca() {
    const M = window.MARCA || {};
    const sedeTxt = M.sede ? 'Sede ' + M.sede : '';
    const val = { nombre: M.nombre, corto: M.corto, etiqueta: M.etiqueta, sede: M.sede, sedeChip: sedeTxt, sedeTxt, lema: M.lema, direccion: M.direccion || '' };
    document.querySelectorAll('[data-m]').forEach(el => { const v = val[el.dataset.m]; if (v) { el.textContent = v; el.hidden = false; } else if (el.dataset.m.startsWith('sede') || el.dataset.m === 'lema' || el.dataset.m === 'direccion') el.hidden = true; });
    if (M.logo) document.querySelectorAll('.marca:not(.jcm)').forEach(m => { m.innerHTML = `<img src="${M.logo}" alt="${M.nombre}" style="height:38px;width:auto;display:block">`; });
    document.title = document.title.replace('Forja Gym', M.nombre + (M.sede ? ' ' + M.sede : ''));
  }

  /* fotos de ejercicios: una por figura distinta, hechas de a poco para no trabar la página */
  function galeria() {
    const cache = {}, cola = [], pend = new Set(); let fig = null, corre = false;
    const clave = id => { const e = window.FORJA.EJ[id]; const t = e ? e.mov + '|' + e.imp + '|' + JSON.stringify(e.o || {}) : String(id); let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return 'f' + (h >>> 0).toString(36); };
    function tick() {
      if (corre || !fig || !cola.length) return; corre = true;
      requestAnimationFrame(function paso() {
        const t0 = performance.now();
        while (cola.length && performance.now() - t0 < 14) { const [k, id] = cola.shift(); cache[k] = fig.foto(id, .65); document.querySelectorAll('img[data-f="' + k + '"]').forEach(im => { im.src = cache[k]; }); }
        if (cola.length) requestAnimationFrame(paso); else corre = false;
      });
    }
    function src(id) { const k = clave(id); if (cache[k]) return cache[k]; if (!pend.has(k)) pend.add(k); else { const j = cola.findIndex(x => x[0] === k); if (j >= 0) cola.splice(j, 1); } cola.unshift([k, id]); tick(); return ''; }
    function img(id, attrs = '') { const s = src(id); return '<img data-f="' + clave(id) + '"' + (s ? ' src="' + s + '"' : '') + ' alt="" ' + attrs + '>'; }
    return { src, img, usar(f) { fig = f; tick(); } };
  }
  window.UI = { LOGO, toast, confeti, contar, tarro, aplicarMarca, galeria };
})();
