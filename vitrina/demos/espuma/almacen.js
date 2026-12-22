/* JC Motion · almacén compartido entre la página del cliente y la app del dueño.
   En esta demo los dos lados se hablan dentro del mismo navegador (localStorage + BroadcastChannel).
   Para dos celulares distintos se cambia este archivo por la conexión a la base de datos (Supabase),
   sin tocar las páginas. Uso: const A = JCAlmacen('clave-v1', semilla); A.get(); A.save(s => {...}); A.on(fn); */
window.JCAlmacen = function (KEY, semilla) {
  let cache = null, bc = null; const fns = [];
  const leer = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const escribir = () => { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) {} };
  function get() { if (!cache) cache = leer(); if (!cache) { cache = semilla(); escribir(); } return cache; }
  try { bc = new BroadcastChannel(KEY); bc.onmessage = () => { const n = leer(); if (n) cache = n; fns.forEach(f => f('otro')); }; } catch (e) {}
  addEventListener('storage', e => { if (e.key === KEY) { const n = leer(); if (n) cache = n; fns.forEach(f => f('otro')); } });
  function save(fn) { const s = get(); if (fn) fn(s); escribir(); try { bc && bc.postMessage(1); } catch (e) {} fns.forEach(f => f('aqui')); }
  function reset() { cache = semilla(); escribir(); try { bc && bc.postMessage(1); } catch (e) {} fns.forEach(f => f('aqui')); }
  return { get, save, reset, on: f => fns.push(f) };
};
