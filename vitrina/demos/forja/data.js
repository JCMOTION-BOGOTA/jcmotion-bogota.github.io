/* Forja Gym · datos y conexión entre la página del alumno y la app del profe
   (demo de JC Motion). Todos los alumnos, pagos y marcas son DE EJEMPLO.
   En esta demo los datos viven en este navegador: el alumno entra por una
   pestaña y el profe lo ve al instante en la otra. En la versión real van en
   un servidor (Supabase), igual que en las demos de restaurante. */
(function () {
  const M = window.MARCA || {};
  const KEY = M.clave || 'forja-gym-v1';
  const dia = 864e5;
  const hoy0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const fecha = n => { const d = hoy0(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const aDias = f => Math.round((new Date(f + 'T00:00:00') - hoy0()) / dia);
  const hora = (h, m) => { const d = hoy0(); d.setHours(h, m); return d.getTime(); };

  /* Biblioteca de ejercicios: sale de ejercicios.js (todo el catálogo por grupo y variante).
     Cada ejercicio: nombre, grupo, movimiento base que anima la figura, implemento,
     alternativa si la máquina está ocupada, cuánto subir y tres consejos del profe */
  const IMP = { barra: ['Barra', 20, 2.5], barraZ: ['Barra Z', 10, 2.5], manc: ['Mancuernas', 6, 2], kb: ['Kettlebell', 12, 4], disco: ['Disco', 5, 2.5],
    polea: ['Polea', 10, 2.5], cuerda: ['Polea con cuerda', 10, 2.5], maquina: ['Máquina', 20, 5], smith: ['Máquina smith', 20, 2.5], cuerpo: ['Peso corporal', 0, 0], banda: ['Banda', 0, 0], cardio: ['Cardio', 0, 0] };
  const SEG = ['plancha', 'colgado', 'granjero'];
  const EJ = {}, GRUPOS = [];
  (window.EJERCICIOS || []).forEach(([g, fam, mov, tips, vars]) => {
    if (!GRUPOS.includes(g)) GRUPOS.push(g);
    vars.forEach(([id, n, imp, o = {}]) => {
      const [eq, ini, paso] = IMP[imp] || IMP.cuerpo, m = o.mov || mov;
      EJ[id] = { n, g, fam, mov: m, imp, o, eq, ini: o.ini != null ? o.ini : ini, paso, tips, alt: null,
        unidad: imp === 'cardio' ? 'min' : SEG.includes(m) ? 'seg' : 'reps' };
    });
    // alternativa: otra variante de la misma familia, ojalá con otro implemento
    vars.forEach(([id], i) => { const otra = vars.find(([j, , imp]) => j !== id && imp !== EJ[id].imp) || vars.find(([j]) => j !== id); EJ[id].alt = otra ? otra[0] : null; });
  });
  const unidadTxt = (ej, n) => ej.unidad === 'min' ? n + ' min' : ej.unidad === 'seg' ? n + ' seg' : n + ' reps';

  /* Rutina por días: cada alumno tiene su plan semanal (lunes = 0 … domingo = 6). Cada día lleva sus ejercicios.
     Las plantillas son divisiones de 2 a 6 días que el profe usa de arranque y cambia ejercicio por ejercicio. */
  const it = (ej, series, reps, desc) => ({ ej, series, reps, desc });
  const DIAS7 = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const B = { // bloques por grupo
    pecho: [it('banca', 4, 10, 90), it('inclinado', 3, 12, 75), it('aperturas_manc', 3, 12, 60), it('cruce_medio', 3, 15, 45)],
    triceps: [it('triceps', 3, 12, 60), it('frances_z', 3, 12, 60)],
    espalda: [it('jalon_prono', 4, 10, 90), it('remo', 4, 10, 90), it('remo_gironda', 3, 12, 60), it('jalon_brazo_est', 3, 15, 45)],
    biceps: [it('curl_z', 3, 12, 60), it('martillo_manc', 3, 12, 60)],
    hombro: [it('militar', 4, 10, 90), it('lateral_manc', 3, 15, 45), it('frontal_disco', 3, 12, 45), it('pajaro_manc', 3, 15, 45)],
    antebrazo: [it('muneca_manc', 3, 15, 45), it('curl_inverso_z', 3, 12, 45)],
    trapecio: [it('encog_manc', 3, 15, 45)],
    pierna: [it('sentadilla', 4, 10, 120), it('prensa', 4, 12, 90), it('ext_cuad', 3, 15, 60), it('femoral_tumbado', 3, 12, 60)],
    gluteo: [it('hip_thrust_barra', 4, 12, 90), it('bulgara', 3, 10, 75), it('abductor_maq', 3, 15, 45)],
    pantorrilla: [it('talones_maq', 4, 15, 45)],
    abdomen: [it('crunch_polea', 3, 15, 45), it('plancha_frontal', 3, 30, 30)],
    cardio: [it('cinta_caminata', 1, 15, 0)],
    cuerpo: [it('sentadilla', 3, 10, 90), it('banca', 3, 10, 90), it('remo', 3, 10, 90), it('militar', 3, 10, 75), it('rumano', 3, 10, 90), it('curl', 2, 12, 60), it('triceps', 2, 12, 60)]
  };
  const diaR = (d, ...bl) => ({ d, items: [].concat(...bl.map(k => typeof k === 'string' ? B[k] : Array.isArray(k) ? k : [k])) });
  const RUTINAS = {
    d2: { nombre: '2 días · cuerpo completo', dias: [diaR(0, 'cuerpo', 'cardio'), diaR(3, 'cuerpo', 'abdomen', 'cardio')] },
    d3: { nombre: '3 días · empuje, jalón y pierna', dias: [diaR(0, B.pecho.slice(0, 2), B.hombro.slice(0, 2), 'triceps', 'cardio'), diaR(2, 'espalda', 'biceps', 'abdomen', 'cardio'), diaR(4, 'pierna', B.gluteo.slice(0, 1), 'pantorrilla', 'cardio')] },
    d4: { nombre: '4 días · por grupos', dias: [diaR(0, 'pecho', 'triceps', 'abdomen', 'cardio'), diaR(1, 'espalda', 'biceps', 'cardio'), diaR(3, 'hombro', 'antebrazo', 'abdomen'), diaR(4, 'pierna', 'gluteo', 'cardio')] },
    d5: { nombre: '5 días · por grupos', dias: [diaR(0, 'pecho', 'triceps', 'cardio'), diaR(1, 'espalda', 'biceps', 'cardio'), diaR(2, 'hombro', 'antebrazo', 'abdomen'), diaR(3, 'pierna', 'pantorrilla'), diaR(4, 'gluteo', B.pierna.slice(3), 'abdomen', 'cardio')] },
    d6: { nombre: '6 días · por grupos', dias: [diaR(0, 'pecho', 'abdomen', 'cardio'), diaR(1, 'espalda', 'trapecio', 'cardio'), diaR(2, 'hombro', 'antebrazo'), diaR(3, 'pierna', 'pantorrilla'), diaR(4, 'biceps', 'triceps', 'abdomen', 'cardio'), diaR(5, 'gluteo', 'cardio')] }
  };
  /* el objetivo cambia series y repeticiones: subir = más peso y menos reps, bajar = más reps, menos descanso y más cardio */
  function ajustar(dias, obj) {
    dias.forEach(d => d.items.forEach(x => {
      const u = (EJ[x.ej] || {}).unidad;
      if (u === 'min') { x.reps = obj === 'bajar' ? 25 : obj === 'subir' ? 10 : 15; return; }
      if (u === 'seg') return;
      if (obj === 'subir') { x.reps = Math.max(6, x.reps - 2); x.desc += 15; }
      if (obj === 'bajar') { x.reps = Math.min(20, x.reps + 3); x.desc = Math.max(30, x.desc - 30); x.series = Math.min(x.series, 3); }
    }));
    return dias;
  }
  const PLANT_DIAS = { 2: 'd2', 3: 'd3', 4: 'd4', 5: 'd5', 6: 'd6' };
  /* rutina propia del alumno a partir de una plantilla */
  const rutinaDe = (a, base, cambios) => {
    const r = JSON.parse(JSON.stringify(RUTINAS[base] || RUTINAS.d4));
    let dias = ajustar(r.dias, a.meta);
    if (cambios) dias = cambios(dias);
    return { nombre: 'Rutina de ' + a.nombre.split(' ')[0], de: a.id, base, dias };
  };
  const hoyN = () => (new Date().getDay() + 6) % 7;
  const diaDe = (r, d) => (r && r.dias || []).find(x => x.d === d) || null;
  const todos = r => [].concat(...(r && r.dias || []).map(x => x.items));
  function tituloDia(items) {
    const gs = []; items.forEach(x => { const g = EJ[x.ej].g; if (!gs.includes(g)) gs.push(g); });
    const main = gs.filter(g => g !== 'Cardio' && g !== 'Abdomen'), low = g => ({ 'Glúteos': 'glúteo', 'Bíceps': 'bíceps', 'Tríceps': 'tríceps' }[g] || g.toLowerCase());
    let t = main.length === 0 ? (gs.includes('Abdomen') ? 'Abdomen' : gs.includes('Cardio') ? 'Cardio' : 'Libre') : main.length >= 4 ? 'Cuerpo completo' : main.length === 1 ? main[0] : main.slice(0, -1).map((g, i) => i ? low(g) : g).join(', ') + ' y ' + low(main[main.length - 1]);
    const ext = []; if (main.length && gs.includes('Abdomen')) ext.push('abdomen'); if (main.length && gs.includes('Cardio')) ext.push('cardio');
    return t + (ext.length ? ' + ' + ext.join(' + ') : '');
  }

  const OBJ = { bajar: 'Bajar de peso', mantener: 'Mantenerse', subir: 'Subir masa muscular' };
  const RUT_OBJ = { bajar: 'd4', mantener: 'd4', subir: 'd5' };
  const MEDIDAS = [['pecho', 'Pecho'], ['cintura', 'Abdomen'], ['cadera', 'Cadera'], ['brazo', 'Brazo'], ['muslo', 'Muslo'], ['pantorrilla', 'Pantorrilla']];

  /* Suplementos de ejemplo (nombres genéricos, precios de ejemplo) */
  const PRODUCTOS = (M.productos) || [
    { id: 'whey2', n: 'Proteína whey', d: '2 lb · chocolate · 28 porciones', cat: 'Proteínas', precio: 139000, color: '#7a4a2a', obj: ['subir', 'mantener'], stock: 6 },
    { id: 'whey5', n: 'Proteína whey', d: '5 lb · vainilla · 70 porciones', cat: 'Proteínas', precio: 289000, color: '#e9d3a5', obj: ['subir'], stock: 3 },
    { id: 'iso', n: 'Proteína isolada', d: '2 lb · fresa · baja en grasa', cat: 'Proteínas', precio: 169000, color: '#ff7a9a', obj: ['bajar', 'mantener'], stock: 4 },
    { id: 'gainer', n: 'Ganador de peso', d: '6 lb · chocolate', cat: 'Proteínas', precio: 199000, color: '#3b2a22', obj: ['subir'], stock: 2 },
    { id: 'crea', n: 'Creatina monohidratada', d: '300 g · sin sabor · 60 porciones', cat: 'Creatina', precio: 95000, color: '#dfe6ee', obj: ['subir', 'mantener'], stock: 8 },
    { id: 'pre', n: 'Preentreno', d: '30 porciones · ponche de frutas', cat: 'Preentrenos', precio: 119000, color: '#ff5c39', obj: ['subir', 'bajar'], stock: 0 },
    { id: 'bcaa', n: 'Aminoácidos BCAA', d: '30 porciones · limón', cat: 'Aminoácidos', precio: 89000, color: '#d4ff3a', obj: ['bajar', 'mantener'], stock: 5 },
    { id: 'gluta', n: 'Glutamina', d: '300 g · sin sabor', cat: 'Aminoácidos', precio: 79000, color: '#53d8ff', obj: ['subir'], stock: 4 },
    { id: 'barra', n: 'Barra de proteína', d: '20 g de proteína · maní', cat: 'Snacks', precio: 7500, color: '#ffc23d', obj: ['bajar', 'mantener', 'subir'], stock: 24 },
    { id: 'shaker', n: 'Shaker ' + ((M.etiqueta || 'Forja').charAt(0) + (M.etiqueta || 'Forja').slice(1).toLowerCase()), d: '700 ml · con compartimento', cat: 'Accesorios', precio: 25000, color: '#2a2e37', obj: [], stock: 10 }
  ];

  /* El plan de alimentación vive en nutricion.js (metas y menú) con la tabla oficial de alimentos.js */
  const N = window.NUTRI;
  /* plan que el profe le asigna: metas calculadas con la última valoración */
  function planNutri(a, { objetivo, actividad, ajuste } = {}, cuando = 0, por) {
    const v = a.valoraciones[a.valoraciones.length - 1];
    const m = N.metas({ peso: v.peso, estatura: v.estatura, edad: a.edad, sexo: a.sexo, actividad: actividad || a.actividad || 1.55, objetivo: objetivo || a.meta, ajuste: ajuste || 15 });
    return Object.assign(m, { ajusteBajar: ajuste || 15, fecha: fecha(cuando), por: por || M.profe || 'Kevin', valoracion: v.fecha });
  }

  /* catálogo del gym: productos base + cambios del dueño + productos que él carga */
  const catalogo = s => (s.productos || []).map(e => Object.assign({ obj: [], color: '#d4ff3a', cat: 'Otro', d: '' }, PRODUCTOS.find(p => p.id === e.id) || {}, e));
  const imc = (peso, est) => peso / Math.pow(est / 100, 2);

  /* Visitas: días hacia atrás en que vino (0 = hoy) */
  const patron = (desde, cada, hasta = 42) => { const a = []; for (let d = desde; d < hasta; d += cada) a.push(fecha(-d)); return a; };
  const OBJ_DE = { 'Ganar masa muscular': 'subir', 'Fuerza': 'subir', 'Bajar de peso': 'bajar', 'Tonificar': 'mantener', 'Glúteo y pierna': 'mantener', 'Volver a entrenar': 'mantener' };
  const alumno = (id, nombre, cel, vence, visitas, rutina, objetivo, extra) => {
    const sexo = /a$/.test(nombre.split(' ')[0]) || /Karen/.test(nombre) ? 'm' : 'h';
    const peso = sexo === 'm' ? 62 : 76, est = sexo === 'm' ? 162 : 174;
    const val = [{ fecha: fecha(-40), peso, estatura: est, grasa: sexo === 'm' ? 27 : 19, medidas: sexo === 'm' ? { pecho: 90, cintura: 76, cadera: 100, brazo: 28, muslo: 56, pantorrilla: 35 } : { pecho: 98, cintura: 86, cadera: 98, brazo: 33, muslo: 57, pantorrilla: 37 } }];
    return Object.assign({ id, nombre, cel, plan: 'Mensualidad', precio: M.precio || 90000, vence: fecha(vence), visitas, rutina, objetivo, meta: OBJ_DE[objetivo] || 'mantener', edad: 27, sexo, actividad: 1.55, valoraciones: val, hist: {} }, extra);
  };

  function semilla() {
    const miguelVisitas = [1, 2, 3, 4, 6, 8, 9, 11, 13, 15, 16, 18, 20, 22, 23, 25, 27, 29, 30, 32].map(d => fecha(-d));
    const hist = {
      banca: [[-49, 30, 10], [-42, 32.5, 10], [-35, 32.5, 10], [-28, 35, 10], [-21, 37.5, 9], [-14, 37.5, 10], [-7, 40, 10]],
      inclinado: [[-35, 10, 12], [-28, 12, 12], [-21, 12, 12], [-14, 14, 10], [-7, 14, 12]],
      lateral_polea: [[-21, 5, 15], [-14, 5, 15], [-7, 7.5, 13]],
      militar: [[-28, 10, 10], [-21, 10, 10], [-14, 12, 9], [-7, 12, 10]],
      triceps: [[-21, 15, 12], [-14, 17.5, 12], [-7, 20, 11]],
      lateral_manc: [[-10, 6, 15]], flexiones: [[-30, 0, 18]],
      sentadilla: [[-26, 50, 8], [-19, 55, 8], [-12, 60, 8], [-5, 60, 8]], rumano: [[-26, 40, 10], [-12, 45, 10], [-5, 50, 10]],
      remo: [[-24, 30, 10], [-17, 32.5, 10], [-10, 35, 10]], curl: [[-24, 8, 12], [-10, 10, 12]]
    };
    for (const k in hist) hist[k] = hist[k].map(([d, kg, r]) => [fecha(d), kg, r]);
    const alumnos = [
      alumno('miguel', 'Miguel Rojas', '300 555 0101', 6, miguelVisitas, 'pecho', 'Ganar masa muscular', { hist, edad: 24, valoraciones: [
        { fecha: fecha(-62), peso: 66, estatura: 172, grasa: 18, medidas: { pecho: 92, cintura: 80, cadera: 94, brazo: 30, muslo: 53, pantorrilla: 35 } },
        { fecha: fecha(-32), peso: 68.5, estatura: 172, grasa: 17, medidas: { pecho: 95, cintura: 79, cadera: 95, brazo: 31.5, muslo: 55, pantorrilla: 35.5 } },
        { fecha: fecha(-2), peso: 70.4, estatura: 172, grasa: 16, medidas: { pecho: 98, cintura: 78, cadera: 95, brazo: 33, muslo: 57, pantorrilla: 36 } }] }),
      alumno('laura', 'Laura Pinzón', '300 555 0102', 12, patron(9, 3), 'pierna', 'Bajar de peso'),
      alumno('andres', 'Andrés Gómez', '300 555 0103', -3, patron(1, 2), 'espalda', 'Fuerza'),
      alumno('valentina', 'Valentina Ruiz', '300 555 0104', 2, patron(0, 2), 'pierna', 'Tonificar'),
      alumno('camilo', 'Camilo Herrera', '300 555 0105', -1, patron(14, 4), 'pecho', 'Ganar masa muscular'),
      alumno('daniela', 'Daniela Suárez', '300 555 0106', 20, patron(0, 1, 30).filter((_, i) => i % 7 !== 6), 'pierna', 'Glúteo y pierna'),
      alumno('jhon', 'Jhon Fredy Muñoz', '300 555 0107', 15, patron(0, 2), 'espalda', 'Fuerza'),
      alumno('paola', 'Paola Méndez', '300 555 0108', 4, patron(6, 3), 'pierna', 'Bajar de peso'),
      alumno('sebastian', 'Sebastián Ortiz', '300 555 0109', 25, patron(0, 1, 28).filter((_, i) => i % 3 !== 2), 'pecho', 'Ganar masa muscular'),
      alumno('natalia', 'Natalia Vargas', '300 555 0110', 0, patron(2, 2), 'pierna', 'Tonificar'),
      alumno('felipe', 'Felipe Arango', '300 555 0111', -8, patron(21, 5), 'espalda', 'Volver a entrenar'),
      alumno('karen', 'Karen López', '300 555 0112', 9, patron(0, 2), 'espalda', 'Fuerza')
    ];
    /* cada alumno tiene su propia rutina por días: una división según cuántos días entrena, con cambios del profe */
    const rutinas = JSON.parse(JSON.stringify(RUTINAS));
    const nDias = { miguel: 5, laura: 3, andres: 4, valentina: 4, camilo: 5, daniela: 6, jhon: 4, paola: 3, sebastian: 5, natalia: 3, felipe: 2, karen: 4 };
    alumnos.forEach((a, n) => {
      const r = rutinaDe(a, PLANT_DIAS[nDias[a.id] || 4], dias => dias.map(d => (d.items = d.items.map((x, i) => (i + n) % 4 === 1 && EJ[x.ej].alt && !d.items.some(y => y.ej === EJ[x.ej].alt) ? Object.assign(x, { ej: EJ[x.ej].alt }) : x), d)));
      rutinas['a_' + a.id] = r; a.rutina = 'a_' + a.id;
    });
    /* que Miguel tenga entreno hoy, sea el día que sea */
    { const r = rutinas.a_miguel, h = hoyN(); if (!diaDe(r, h)) { const libre = [0, 1, 2, 3, 4, 5, 6].find(d => !diaDe(r, d)); const x = r.dias.find(d => d.d === 4) || r.dias[r.dias.length - 1]; x.d = h; r.dias.sort((p, q) => p.d - q.d); } }
    /* el profe ya les asignó el plan de alimentación en la valoración (menos a Felipe, que volvió y le falta) */
    alumnos.forEach(a => { if (a.id !== 'felipe') a.nutri = planNutri(a, {}, -2); });
    /* entradas de ejemplo: hace un rato, para que se vean como de hoy a cualquier hora */
    const entradas = [['jhon', 118], ['sebastian', 96], ['daniela', 61], ['karen', 34], ['valentina', 12]]
      .map(([id, m]) => ({ id, ts: Date.now() - m * 60000, ejemplo: true }));
    const productos = PRODUCTOS.map(p => ({ id: p.id, stock: p.stock, agotado: p.stock === 0 }));
    return { v: 5, dia: fecha(0), llamadas: [], productos, pedidos: [], gym: { nombre: M.nombre || 'Forja Gym', profe: M.profe || 'Kevin', aforo: M.aforo || 40 }, alumnos, rutinas, entradas, sesiones: [], avisos: [] };
  }

  /* ---------- guardar y avisar entre pestañas ---------- */
  let cache = null;
  const leer = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  function get() {
    if (!cache) cache = leer();
    if (!cache || cache.v !== 5) { cache = semilla(); escribir(); }
    if (cache.dia !== fecha(0)) {         // nuevo día: las entradas de ejemplo se rehacen para hoy
      const s = semilla(); cache.dia = s.dia; cache.entradas = s.entradas; cache.alumnos.forEach(a => { const b = s.alumnos.find(x => x.id === a.id); if (b) { a.vence = b.vence; a.visitas = b.visitas; } }); escribir();
    }
    if (!cache.pedEj) {                   // pedidos de ejemplo para que la tienda del profe no arranque vacía
      cache.pedEj = true;
      cache.pedidos.unshift(
        { id: 'P-8K2D', alumno: 'camilo', items: [['whey5', 1], ['crea', 1]], total: 384000, ts: Date.now() - 95 * 60000, estado: 'entregado', ejemplo: true },
        { id: 'P-3QWX', alumno: 'laura', items: [['iso', 1], ['barra', 2]], total: 184000, ts: Date.now() - 25 * 60000, estado: 'pendiente', ejemplo: true });
      escribir();
    }
    return cache;
  }
  let bc = null; try { bc = new BroadcastChannel('forja-gym'); } catch (e) {}
  const fns = [];
  function escribir() { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) {} }
  function save(fn) { const s = get(); if (fn) fn(s); escribir(); try { bc && bc.postMessage('cambio'); } catch (e) {} fns.forEach(f => f('aqui')); }
  function on(f) { fns.push(f); }
  const recargar = () => { const n = leer(); if (n) cache = n; fns.forEach(f => f('otro')); };
  if (bc) bc.onmessage = recargar;
  addEventListener('storage', e => { if (e.key === KEY) recargar(); });
  function reset() { cache = semilla(); escribir(); try { bc && bc.postMessage('cambio'); } catch (e) {} fns.forEach(f => f('aqui')); }

  /* ---------- ayudas ---------- */
  const pesos = n => '$' + Math.round(n).toLocaleString('es-CO');
  const kg = n => (Math.round(n * 10) / 10).toLocaleString('es-CO') + ' kg';
  const hhmm = ts => new Date(ts).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }).replace(/\s?a\.\s?m\./, ' a. m.').replace(/\s?p\.\s?m\./, ' p. m.');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ultima = a => { const v = [...a.visitas].sort().pop(); return v ? -aDias(v) : 99; };
  /* racha: semanas seguidas viniendo al menos 2 veces */
  const racha = a => { const set = new Set(a.visitas); let n = 0; for (let w = 0; w < 26; w++) { let c = 0; for (let d = 0; d < 7; d++) if (set.has(fecha(-(w * 7 + d)))) c++; if (c >= 2 || (w === 0 && c >= 1)) n++; else break; } return n; };
  const mes = a => a.visitas.filter(v => aDias(v) > -30).length;
  const nombre1 = a => a.nombre.split(' ')[0];
  /* lo último que levantó y cuánto le toca hoy */
  function sugerido(a, item) {
    const h = (a.hist[item.ej] || []).slice(-1)[0];
    if (!h) return { kg: item.kg != null ? item.kg : (EJ[item.ej].ini || 0), ultimo: null, sube: false };
    const [, k, r] = h, sube = r >= item.reps && EJ[item.ej].paso > 0;
    return { kg: sube ? k + EJ[item.ej].paso : k, ultimo: h, sube };
  }
  function aviso(s, txt, tipo) { s.avisos.push({ ts: Date.now(), txt, tipo }); if (s.avisos.length > 30) s.avisos.shift(); }
  function sonido(tipo = 'ok') {
    try {
      const ctx = sonido.ctx || (sonido.ctx = new (window.AudioContext || window.webkitAudioContext)());
      const notas = tipo === 'record' ? [523, 659, 784, 1047] : tipo === 'aviso' ? [880, 660] : tipo === 'tic' ? [1200] : [660, 990];
      notas.forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * .09;
        o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .25);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .3);
      });
    } catch (e) {}
    try { navigator.vibrate && navigator.vibrate(tipo === 'record' ? [30, 40, 60] : 25); } catch (e) {}
  }

  window.FORJA = { N, planNutri, GRUPOS, IMP, RUTINAS, rutinaDe, DIAS7, PLANT_DIAS, hoyN, diaDe, todos, tituloDia, unidadTxt, DIAS: N.DIAS, menu: N.menu, mercado: N.mercado, texto: N.texto, catalogo, OBJ, RUT_OBJ, MEDIDAS, PRODUCTOS, imc, EJ, get, save, on, reset, fecha, aDias, pesos, kg, hhmm, esc, ultima, racha, mes, nombre1, sugerido, aviso, sonido };
})();
