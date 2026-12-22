/* JC Motion · almacén del negocio, EN VIVO: la página del cliente y la app del dueño
   comparten el estado por la base de datos (jcvivo.js), en celulares distintos.
   Misma forma que la versión de demo: const A = JCAlmacen('clave-v1', semilla);
   A.get(); A.save(s => {...}); A.on(fn); A.reservar(s => {... return false si ya no se puede}) */
window.JCAlmacen = function (KEY, semilla) {
  const V = JCVivo(KEY), fns = [], cola = [];
  let cache = null, temp = null;
  const vacio = v => !v || !Object.keys(v).length;
  // primera vez en este celular: hasta que llegue el servidor se muestra el negocio vacío y los cambios esperan
  const confiable = () => V.listo() || V.tuvoCache();
  function get() {
    if (confiable()) { if (!cache) { cache = V.get(); if (vacio(cache)) cache = semilla(); } return cache; }
    return temp || (temp = semilla());
  }
  V.ready(() => {
    let s = V.get(); const nuevo = vacio(s), habia = cola.length; if (nuevo) s = semilla();
    cola.splice(0).forEach(fn => { try { fn(s); } catch (e) { console.error(e); } });
    cache = s; temp = null; if (nuevo || habia) V.set(s);
    fns.forEach(f => f('otro'));
  });
  V.on(() => { cache = V.get(); if (vacio(cache)) cache = semilla(); fns.forEach(f => f('otro')); });
  function save(fn) {
    if (!confiable()) { if (fn) { cola.push(fn); fn(get()); } fns.forEach(f => f('aqui')); return; }
    const s = get(); if (fn) fn(s); V.set(s); fns.forEach(f => f('aqui'));
  }
  async function reservar(fn) {
    const ok = await V.atomico(s => { if (vacio(s)) Object.assign(s, semilla()); return fn(s); });
    cache = V.get(); fns.forEach(f => f('aqui')); return ok;
  }
  function reset() { cache = semilla(); V.set(cache); fns.forEach(f => f('aqui')); }
  return { get, save, reset, reservar, on: f => fns.push(f), estado: f => V.onStatus(f), vivo: V, buscar: V.buscar, mapa: V.mapa, esDueno: V.esDueno };
};
