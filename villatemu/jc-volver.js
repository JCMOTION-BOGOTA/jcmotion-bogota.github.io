/* JC Motion · botón para volver.
   Aparece arriba a la izquierda cuando se llegó a esta pantalla desde otra página de JC Motion
   (la Vitrina, el otro lado de la app, etc.), también con la app guardada en inicio, donde no hay barra de Safari.
   Si se abrió directo (QR, app instalada), no aparece: no hay a dónde volver.
   La página index.html de cada app guarda de dónde venía antes de redirigir (sessionStorage 'jc-ref'). */
(function () {
  if (window.top !== window) return;
  var dir = location.pathname.replace(/[^/]*$/, ''), K = 'jc-volver:' + location.pathname;
  function mismo(href) {
    try { var u = new URL(href); if (u.origin !== location.origin) return null;
      if (u.pathname === location.pathname) return null;
      if (u.pathname === dir || u.pathname === dir + 'index.html') return null;
      return u.href; } catch (e) { return null; }
  }
  var dest = null, guardado = null;
  try { guardado = sessionStorage.getItem(K); } catch (e) {}
  dest = mismo(document.referrer || '');
  if (!dest) { try { dest = mismo(sessionStorage.getItem('jc-ref') || ''); } catch (e) {} }
  if (!dest && guardado) dest = mismo(guardado);
  if (!dest) return;
  try { sessionStorage.setItem(K, dest); sessionStorage.removeItem('jc-ref'); } catch (e) {}

  var css = '.jcv-b{position:fixed;z-index:2147483000;top:calc(10px + env(safe-area-inset-top));left:10px;width:44px;height:44px;border-radius:50%;border:0;padding:0;cursor:pointer;' +
    'display:grid;place-items:center;color:#fff;background:rgba(20,17,20,.62);-webkit-backdrop-filter:blur(12px) saturate(1.4);backdrop-filter:blur(12px) saturate(1.4);' +
    'box-shadow:0 6px 18px -6px rgba(0,0,0,.55),inset 0 0 0 1px rgba(255,255,255,.18);animation:jcvIn .55s cubic-bezier(.2,1.5,.4,1) both .15s;-webkit-tap-highlight-color:transparent}' +
    '.jcv-b svg{width:22px;height:22px;transition:transform .35s cubic-bezier(.2,1.5,.4,1)}' +
    '.jcv-b:active{transform:scale(.88)}.jcv-b:active svg{transform:translateX(-4px)}' +
    '.jcv-b.va svg{transform:translateX(-10px) rotate(-8deg)}' +
    '@keyframes jcvIn{from{opacity:0;transform:translateX(-30px) rotate(-90deg) scale(.4)}}' +
    'html.jcv-sale body{transition:opacity .22s,transform .22s;opacity:0;transform:translateX(24px)}' +
    /* deja espacio en las barras de arriba para que el botón no tape el logo */
    'html.jcv header .w,html.jcv header .wrap,html.jcv header.top>.w,html.jcv header.top .wrap,html.jcv .jcv-espacio{padding-left:62px!important}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  document.documentElement.classList.add('jcv');

  var T = null;
  addEventListener('pagehide', function () { if (T) { clearTimeout(T); T = null; } });
  function poner() {
    if (document.querySelector('.jcv-b')) return;
    var b = document.createElement('button');
    b.className = 'jcv-b'; b.type = 'button'; b.setAttribute('aria-label', 'Volver');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
    b.addEventListener('click', function () {
      try { window.JCSound && JCSound.quitar && JCSound.quitar(); } catch (e) {}
      b.classList.add('va'); document.documentElement.classList.add('jcv-sale');
      setTimeout(function () {
        var r = mismo(document.referrer || '');
        if (history.length > 1 && r) history.back(); else location.href = dest;
        /* si history.back no se movió (pestaña nueva), ir directo */
        T = setTimeout(function () { location.href = dest; }, 700);
      }, 180);
    });
    document.body.appendChild(b);
  }
  if (document.body) poner(); else document.addEventListener('DOMContentLoaded', poner);
  /* al volver con el botón atrás del navegador (página en caché), quitar el desvanecido */
  addEventListener('pageshow', function () { document.documentElement.classList.remove('jcv-sale'); var b = document.querySelector('.jcv-b'); if (b) b.classList.remove('va'); });
})();
