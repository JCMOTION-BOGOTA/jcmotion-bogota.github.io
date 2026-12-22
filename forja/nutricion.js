/* Plan de alimentación que el profe le asigna a cada alumno.
   1. Metas: Mifflin-St Jeor x actividad. Bajar = 15 o 20 % menos, mantener = igual, subir = 10 % más.
      Nunca por debajo del metabolismo basal ni de 1.200 kcal (mujer) o 1.500 kcal (hombre). Proteína 1,6 a 2,2 g/kg, grasa 0,8 a 1 g/kg (mínimo 20 % de las calorías), el resto carbohidratos.
   2. Menú: cada porción se calcula con la tabla de alimentos.js (valores oficiales del USDA por 100 g),
      se redondea a medidas de la casa y se ajusta hasta quedar cerca de la meta de esa comida.
   La verificación automática está en verificar-nutricion.mjs. */
(function () {
  const A = window.ALIMENTOS;
  const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const OBJ = { bajar: 'Bajar de peso', mantener: 'Mantenerse', subir: 'Subir masa muscular' };
  const ACT = [[1.2, 'Casi no se mueve fuera del gym'], [1.375, 'Entrena 1 a 3 días por semana'], [1.55, 'Entrena 3 a 5 días por semana'], [1.725, 'Entrena 6 o 7 días por semana']];
  const PROT = { bajar: 2.0, mantener: 1.6, subir: 1.8 };   // g por kg
  const GRASA = { bajar: 0.8, mantener: 0.9, subir: 1.0 };  // g por kg
  const r1 = x => Math.round(x * 10) / 10;

  function metas({ peso, estatura, edad, sexo, actividad, objetivo, ajuste }) {
    const bmr = 10 * peso + 6.25 * estatura - 5 * edad + (sexo === 'm' ? -161 : 5);
    const act = actividad || 1.55, tdee = bmr * act;
    const pct = objetivo === 'bajar' ? -(ajuste || 15) : objetivo === 'subir' ? 10 : 0;
    let kcal = tdee * (1 + pct / 100);
    const minimo = Math.max(bmr, sexo === 'm' ? 1200 : 1500);   // nunca menos que el basal ni que el mínimo usual (1.200 mujer, 1.500 hombre)
    const piso = kcal < minimo; if (piso) kcal = minimo;
    kcal = Math.round(kcal / 10) * 10;
    const imc = peso / Math.pow(estatura / 100, 2);
    const pesoRef = imc >= 30 ? Math.round(25 * Math.pow(estatura / 100, 2)) : peso;   // con obesidad, proteína y grasa sobre el peso a IMC 25
    const p = Math.round(Math.max(pesoRef * 1.6, Math.min(pesoRef * PROT[objetivo || 'mantener'], kcal * .35 / 4)));   // la proteína no pasa del 35 % de las calorías, salvo que haga falta para llegar a 1,6 g/kg
    const g = Math.round(Math.max(pesoRef * GRASA[objetivo || 'mantener'], kcal * .2 / 9));   // y nunca menos del 20 % de las calorías
    const c = Math.max(0, Math.round((kcal - p * 4 - g * 9) / 4));
    return { objetivo: objetivo || 'mantener', actividad: act, ajuste: pct, bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, p, c, g, pesoRef, peso, piso,
      gkgP: PROT[objetivo || 'mantener'], gkgG: GRASA[objetivo || 'mantener'] };
  }

  /* valor de una porción: q = número de medidas caseras */
  function valor(id, q) { const a = A[id], gr = q * a.med[0]; return { gr, k: a.k * gr / 100, p: a.p * gr / 100, c: a.c * gr / 100, g: a.g * gr / 100 }; }
  function totales(items) {
    return items.reduce((s, [id, q]) => { const v = valor(id, q); return { k: s.k + v.k, p: s.p + v.p, c: s.c + v.c, g: s.g + v.g }; }, { k: 0, p: 0, c: 0, g: 0 });
  }

  /* Opciones de cada comida. Rol: P = fuente de proteína (se ajusta a la proteína), C = carbohidrato (se ajusta a las calorías), F = fijo */
  const COMIDAS = [
    { n: 'Desayuno', hora: '7 a. m.', kc: .25, pr: .25, ops: [
      [['huevo', 1, 'P'], ['clara', 2, 'P'], ['arepa', 1, 'C'], ['papaya', 1, 'O'], ['aceite', 1, 'G']],
      [['huevo', 1, 'P'], ['clara', 2, 'P'], ['avena', 1, 'C'], ['leche', 1, 'F'], ['mani', 0, 'G']],
      [['huevo', 1, 'P'], ['clara', 2, 'P'], ['pan', 2, 'C'], ['queso', 1, 'G']],
      [['huevo', 1, 'P'], ['clara', 2, 'P'], ['arroz', .5, 'C'], ['frijol', .5, 'O'], ['aceite', 1, 'G']],
      [['griego', 1, 'P'], ['avena', 1, 'C'], ['banano', .5, 'O'], ['mani', 0, 'G']],
      [['huevo', 2, 'P'], ['clara', 1, 'P'], ['arepa', 1, 'C'], ['aguacate', 1, 'G']]
    ] },
    { n: 'Media mañana', hora: '10 a. m.', kc: .10, pr: .08, ops: [
      [['griego', 1, 'P'], ['banano', 1, 'C'], ['mani', 0, 'G']],
      [['huevo', 1, 'P'], ['pan', 1, 'C']],
      [['griego', 1, 'P'], ['manzana', 1, 'C'], ['mani', 0, 'G']],
      [['leche', 1, 'P'], ['manzana', 1, 'C'], ['mani', 0, 'G']],
      [['yogur', 1, 'P'], ['papaya', 1, 'C'], ['mani', 0, 'G']]
    ] },
    { n: 'Almuerzo', hora: '1 p. m.', kc: .32, pr: .33, ops: [
      [['pollo', 120, 'P'], ['arroz', 1, 'C'], ['frijol', .5, 'O'], ['lechuga', 1, 'F'], ['tomate', 1, 'F'], ['aceite', 1, 'G']],
      [['carne', 110, 'P'], ['papa', 1, 'C'], ['arroz', .5, 'O'], ['lechuga', 1, 'F'], ['tomate', 1, 'F'], ['aceite', 1, 'G']],
      [['pollo', 120, 'P'], ['pasta', 1, 'C'], ['tomate', 1, 'F'], ['aceite', 1, 'G']],
      [['atun', 1, 'P'], ['arroz', 1, 'C'], ['platano', 1, 'O'], ['lechuga', 1, 'F'], ['aceite', 1, 'G']],
      [['carne', 110, 'P'], ['yuca', 1.5, 'C'], ['arroz', 0, 'O'], ['lechuga', 1, 'F'], ['tomate', 1, 'F'], ['aceite', 1, 'G']],
      [['pollo', 90, 'P'], ['lenteja', 1, 'O'], ['arroz', 1, 'C'], ['aceite', 1, 'G']]
    ] },
    { n: 'Algo', hora: '4 p. m.', kc: .08, pr: .08, ops: [
      [['leche', 1, 'P'], ['banano', 1, 'C'], ['mani', 0, 'G']],
      [['griego', 1, 'P'], ['papaya', 1, 'C'], ['mani', 0, 'G']],
      [['huevo', 1, 'P'], ['arepa', .5, 'C']],
      [['queso', 1, 'P'], ['pan', 1, 'C']],
      [['yogur', 1, 'P'], ['manzana', 1, 'C'], ['mani', 0, 'G']]
    ] },
    { n: 'Cena', hora: '7 p. m.', kc: .25, pr: .26, ops: [
      [['pollo', 100, 'P'], ['papa', 1, 'C'], ['arroz', 0, 'O'], ['brocoli', 1, 'F'], ['aceite', 1, 'G']],
      [['huevo', 2, 'P'], ['clara', 2, 'P'], ['arepa', 1, 'C'], ['tomate', 1, 'F'], ['aceite', 1, 'G']],
      [['atun', 1, 'P'], ['arroz', .5, 'C'], ['lechuga', 1, 'F'], ['tomate', 1, 'F'], ['aguacate', 1, 'G']],
      [['carne', 100, 'P'], ['platano', 1, 'C'], ['arroz', 0, 'O'], ['lechuga', 1, 'F'], ['aceite', 1, 'G']],
      [['pollo', 100, 'P'], ['pan', 2, 'C'], ['lechuga', 1, 'F'], ['tomate', 1, 'F']],
      [['pollo', 100, 'P'], ['arroz', 1, 'C'], ['brocoli', 1, 'F'], ['aceite', 1, 'G']]
    ] }
  ];

  const ajustarPaso = (id, q) => { const a = A[id]; const x = Math.round(q / a.paso) * a.paso; return Math.min(a.max, Math.max(a.min, Math.round(x * 100) / 100)); };
  const err = (t, mk, mp, mg) => Math.abs(t.k - mk) / mk + 1.0 * Math.max(0, mp - t.p) / mp + 0.15 * Math.max(0, t.p - mp * 1.3) / mp + (mg ? 0.5 * Math.abs(t.g - mg) / Math.max(mg, 4) : 0);

  /* resuelve una opción: escala proteínas y carbohidratos para acercarse a kcal y proteína de esa comida */
  function resolver(plantilla, mk, mp, mg) {
    const grupo = rol => plantilla.filter(x => x[2] === rol || (rol === 'F' && 'OG'.includes(x[2]))).reduce((s, [id, q]) => { const v = valor(id, q); return { k: s.k + v.k, p: s.p + v.p }; }, { k: 0, p: 0 });
    const P = grupo('P'), C = grupo('C'), Fx = grupo('F');
    let a = 1, b = 1;
    const det = P.p * C.k - C.p * P.k;
    if (P.k && C.k && Math.abs(det) > 1e-9) { a = ((mp - Fx.p) * C.k - C.p * (mk - Fx.k)) / det; b = (P.p * (mk - Fx.k) - P.k * (mp - Fx.p)) / det; }
    a = Math.min(3, Math.max(.4, a));
    if (C.k) b = Math.min(4, Math.max(.3, (mk - Fx.k - a * P.k) / C.k)); else b = 1;
    let items = plantilla.map(([id, q, rol]) => [id, q === 0 ? 0 : ajustarPaso(id, rol === 'P' ? q * a : rol === 'C' ? q * b : q), rol]);
    // búsqueda local: sube o baja una medida donde más acerque a la meta
    for (let it = 0; it < 30; it++) {
      let mejor = err(totales(items), mk, mp, mg), cambio = null;
      items.forEach((x, i) => {
        if (x[2] === 'F') return;
        [-1, 1].forEach(sg => {
          let q = (x[2] === 'O' || x[2] === 'G') && x[1] === 0 ? (sg > 0 ? A[x[0]].min : 0) : ajustarPaso(x[0], x[1] + sg * A[x[0]].paso);
          if ((x[2] === 'O' || x[2] === 'G') && sg < 0 && x[1] - A[x[0]].paso < A[x[0]].min - 1e-9) q = 0;
          if (q === x[1]) return;
          const prueba = items.map((y, j) => j === i ? [y[0], q, y[2]] : y), e = err(totales(prueba), mk, mp, mg);
          if (e < mejor - 1e-6) { mejor = e; cambio = prueba; }
        });
      });
      if (!cambio) break;
      items = cambio;
    }
    const t = totales(items);
    return { items: items.filter(x => x[1] > 0).map(([id, q]) => [id, q]), k: Math.round(t.k), p: r1(t.p), c: r1(t.c), g: r1(t.g) };
  }

  /* Se arma el día en orden: primero las comidas pequeñas y al final el almuerzo, que absorbe lo que sobró o faltó.
     Así el total del día queda cerca de la meta con cualquier combinación de opciones. */
  const ORDEN = [1, 3, 0, 4, 2];
  const memo = {};
  function menu(m) {
    const key = [m.kcal, m.p, m.g].join('|');
    if (memo[key]) return memo[key];
    const res = DIAS.map((dia, d) => {
      let rk = m.kcal, rp = m.p, rg = m.g, rs = 1, rsp = 1;
      const comidas = [];
      ORDEN.forEach(k => {
        const co = COMIDAS[k], n = co.ops.length, ia = (d + k * 2) % n, ib = (ia + Math.ceil(n / 2)) % n;
        const lim = (x, base) => Math.min(base * 1.5, Math.max(base * .6, x));
        const mk = lim(rk * co.kc / rs, m.kcal * co.kc), mp = Math.min(m.p * co.pr * 1.5, Math.max(m.p * co.pr * (co.kc >= .25 ? 1 : .85), rp * co.pr / rsp));
        const mg = lim(rg * co.kc / rs, m.g * co.kc);
        // si una opción queda lejos de la meta (porciones mínimas), se cambia por otra de la lista que sí cuadre
        const usadas = new Set();
        const op = [ia, ib].map(i => {
          let o = resolver(co.ops[i], mk, mp, mg), mejorE = err(o, mk, mp, mg);
          if (Math.abs(o.k / mk - 1) > .08 || o.p < mp * .85) co.ops.forEach((t, j) => {
            if (j === ia || j === ib || usadas.has(j)) return;
            const x = resolver(t, mk, mp, mg), e = err(x, mk, mp, mg);
            if (e < mejorE - .02) { mejorE = e; o = x; o.j = j; }
          });
          if (o.j != null) usadas.add(o.j);
          return o;
        });
        rk -= (op[0].k + op[1].k) / 2; rp -= Math.min(op[0].p, op[1].p); rg -= (op[0].g + op[1].g) / 2; rs -= co.kc; rsp -= co.pr;
        comidas[k] = { n: co.n, hora: co.hora, meta: { k: Math.round(mk), p: Math.round(mp) }, op };
      });
      return { dia, comidas };
    });
    return (memo[key] = res);
  }

  /* texto de una porción: "2 huevos (100 g)" */
  const frac = n => { const e = Math.floor(n + 1e-9), r = n - e; const f = r > .7 ? ' 3/4' : r > .4 ? ' 1/2' : r > .2 ? ' 1/4' : ''; return e ? e + (f ? ' y' + f : '') : (f.trim() || '0'); };
  function texto(id, q) {
    const a = A[id], [gm, s1, pl] = a.med, gr = Math.round(q * gm);
    if (s1 === 'g') return `${gr} g de ${a.n.toLowerCase()}`;
    if (id === 'platano') return q === 1 ? `Medio plátano maduro cocido (${gr} g)` : `${frac(q / 2)} plátanos maduros cocidos (${gr} g)`;
    if (id === 'avena') return `${frac(q / 2)} taza${q > 2 ? 's' : ''} de avena en hojuelas (${gr} g)`;
    if (id === 'brocoli') return `${frac(q / 2)} taza${q > 2 ? 's' : ''} de brócoli cocido (${gr} g)`;
    if (id === 'lechuga') return `Lechuga, ${frac(q / 2)} taza${q > 2 ? 's' : ''} (${gr} g)`;
    if (id === 'tomate') return `Tomate picado, ${frac(q / 2)} taza${q > 2 ? 's' : ''} (${gr} g)`;
    if (id === 'aguacate') return `${q === 1 ? 'Un cuarto de aguacate' : 'Medio aguacate'} (${gr} g)`;
    const nom = q > 1 ? pl : s1, cant = q === 1 ? '1' : frac(q);
    const fem = /^(taza|tajada|arepa|papa|manzana|lata|clara|cucharadita)/.test(s1);
    const txt = q < 1 ? `${fem ? 'Media' : 'Medio'} ${s1}` : `${cant} ${nom}`;
    return `${txt.charAt(0).toUpperCase() + txt.slice(1)} (${id === 'leche' ? Math.round(q * 240) + ' ml' : gr + ' g'})`;
  }

  /* lista de mercado de la semana: suma lo que escogió y lo pasa a cómo se compra (cantidades aproximadas) */
  const COMPRA = {   // gramos cocidos -> gramos crudos aproximados (rendimiento típico al cocinar)
    arroz: 1 / 2.6, pasta: 1 / 2.3, frijol: 1 / 2.4, lenteja: 1 / 2.5, pollo: 1 / .75, carne: 1 / .75
  };
  function mercado(m, sel) {
    const gr = {};
    m.forEach((d, i) => d.comidas.forEach((c, k) => c.op[(sel || {})[i + '-' + k] || 0].items.forEach(([id, q]) => gr[id] = (gr[id] || 0) + q * A[id].med[0])));
    const kgs = g => { const r = Math.ceil(g / 50) * 50; return r < 1000 ? r + ' g' : (Math.round(r / 100) / 10).toLocaleString('es-CO') + ' kg'; };
    const und = (id, n) => Math.ceil(gr[id] / A[id].med[0] - 1e-9);
    const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
    const L = {
      huevo: () => `${und('huevo') + (gr.clara ? und('clara') : 0)} huevos${gr.clara ? ` (de ${und('clara')} solo se usa la clara; también sirven claras en caja)` : ''}`, clara: () => null,
      griego: () => `${kgs(gr.griego)} de yogur griego natural sin azúcar`, arepa: () => `${kgs(gr.arepa)} de harina de maíz blanca precocida`, pan: () => pl(und('pan'), 'tajada de pan blanco', 'tajadas de pan blanco'),
      queso: () => `${kgs(gr.queso)} de queso campesino`, avena: () => `${kgs(gr.avena)} de avena en hojuelas`, leche: () => `${Math.ceil(gr.leche / 1000 * 2) / 2} litros de leche`.replace('.', ','),
      yogur: () => `${kgs(gr.yogur)} de yogur natural sin azúcar`, banano: () => pl(und('banano'), 'banano', 'bananos'), papaya: () => `${kgs(gr.papaya)} de papaya (ya pelada)`,
      manzana: () => pl(und('manzana'), 'manzana', 'manzanas'), mani: () => `${kgs(gr.mani)} de maní sin sal`, arroz: () => `${kgs(gr.arroz * COMPRA.arroz)} de arroz (crudo)`,
      pasta: () => `${kgs(gr.pasta * COMPRA.pasta)} de pasta (cruda)`, papa: () => pl(und('papa'), 'papa mediana', 'papas medianas'), platano: () => pl(Math.ceil(gr.platano / 160), 'plátano maduro', 'plátanos maduros'),
      yuca: () => `${kgs(gr.yuca * 1.2)} de yuca (con cáscara)`, frijol: () => `${kgs(gr.frijol * COMPRA.frijol)} de fríjol rojo (seco)`, lenteja: () => `${kgs(gr.lenteja * COMPRA.lenteja)} de lenteja (seca)`,
      pollo: () => `${kgs(gr.pollo * COMPRA.pollo)} de pechuga de pollo (cruda)`, carne: () => `${kgs(gr.carne * COMPRA.carne)} de carne molida magra (cruda)`, atun: () => pl(und('atun'), 'lata de atún en agua', 'latas de atún en agua'),
      aguacate: () => `${Math.ceil(gr.aguacate / 200)} aguacate${gr.aguacate > 200 ? 's' : ''}`, brocoli: () => `${kgs(gr.brocoli)} de brócoli`, lechuga: () => `${Math.ceil(gr.lechuga / 400)} lechuga${gr.lechuga > 400 ? 's' : ''}`,
      tomate: () => pl(Math.ceil(gr.tomate / 120), 'tomate', 'tomates'), aceite: () => `${Math.round(gr.aceite)} g de aceite (unas ${Math.round(gr.aceite / 5)} cucharaditas)`
    };
    if (gr.clara && !gr.huevo) gr.huevo = 0.0001;
    return Object.keys(A).filter(id => gr[id]).map(id => L[id]()).filter(Boolean);
  }

  window.NUTRI = { DIAS, OBJ, ACT, metas, menu, mercado, texto, totales, valor, COMIDAS };
})();
