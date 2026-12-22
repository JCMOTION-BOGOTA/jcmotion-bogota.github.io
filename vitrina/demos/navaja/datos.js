/* Navaja Barber Club (marca inventada para la demo de JC Motion).
   Todo lo del negocio está aquí: nombre, WhatsApp, horario, servicios, barberos y precios (de ejemplo). */
window.BARBER = {
  nombre: 'Navaja Barber Club',
  corto: 'NAVAJA',
  /* WhatsApp que recibe las citas (con 57 adelante). Para cambiarlo, solo esta línea. */
  whatsapp: '573203101817',
  jcmotion: '573134415153',
  abre: 9, cierra: 20,          // 9 a. m. a 8 p. m.
  cerradoDia: 0,                // 0 = domingo cerrado (getDay)
  paso: 30,                     // minutos entre horas
  sellosMeta: 10,               // a los 10 cortes, el siguiente es gratis
  clave: 'navaja-barber-v1',
  pin: '1234',
  servicios: [
    { id: 'corte', n: 'Corte clásico', d: 'Tijera y máquina, lavado incluido', min: 30, p: 22000, ic: 'tijera' },
    { id: 'fade', n: 'Fade con diseño', d: 'Degradado a navaja y diseño a mano', min: 60, p: 28000, ic: 'rayo', top: 1 },
    { id: 'combo', n: 'Corte + barba', d: 'El completo, con toalla caliente', min: 60, p: 32000, ic: 'corona', top: 1 },
    { id: 'barba', n: 'Barba y perfilado', d: 'Navaja, toalla caliente y aceite', min: 30, p: 15000, ic: 'navaja' },
    { id: 'nino', n: 'Corte niño', d: 'Hasta 12 años', min: 30, p: 18000, ic: 'estrella' },
    { id: 'cejas', n: 'Cejas + mascarilla', d: 'Perfilado de cejas y mascarilla negra', min: 30, p: 12000, ic: 'gota' }
  ],
  barberos: [
    { id: 'kevin', n: 'Kevin', t: 'Fades y diseños', c: '#d9a441', ini: 'K' },
    { id: 'jhon', n: 'Jhon', t: 'Barba y toalla caliente', c: '#e23b3b', ini: 'J' },
    { id: 'sebas', n: 'Sebas', t: 'Cortes clásicos y niños', c: '#2f6bff', ini: 'S' }
  ]
};
BARBER.pesos = n => '$' + Math.round(n).toLocaleString('es-CO');
BARBER.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
BARBER.hora = ts => new Date(ts).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }).replace(/\s?a\.\s?m\./, ' a. m.').replace(/\s?p\.\s?m\./, ' p. m.');
BARBER.dia0 = (off = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + off); return d.getTime(); };
BARBER.DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
BARBER.DIASL = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
BARBER.MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
BARBER.fecha = ts => { const d = new Date(ts); return `${BARBER.DIASL[d.getDay()]} ${d.getDate()} de ${BARBER.MESES[d.getMonth()]}`; };
BARBER.serv = id => BARBER.servicios.find(s => s.id === id);
BARBER.barb = id => BARBER.barberos.find(b => b.id === id);
/* ¿está libre ese barbero de ts a ts+min? */
BARBER.libre = (s, barbero, ts, min) => !s.citas.some(c => c.barbero === barbero && !['cancelada', 'novino'].includes(c.estado) && ts < c.ts + c.min * 60000 && c.ts < ts + min * 60000)
  && !(s.bloqueos || []).some(b => b.barbero === barbero && ts < b.hasta && b.desde < ts + min * 60000);

/* citas de ejemplo para que la agenda no salga vacía (marcadas como ejemplo) */
BARBER.semilla = function () {
  const B = BARBER, h = (off, hh, mm) => B.dia0(off) + (hh * 60 + mm) * 60000;
  let hoy = 0; if (new Date().getDay() === B.cerradoDia) hoy = 1;
  const c = (id, off, hh, mm, serv, barbero, nombre, cel, estado) => ({ id, ts: h(off, hh, mm), min: B.serv(serv).min, serv, barbero, nombre, cel, estado, total: B.serv(serv).p, ejemplo: true, creada: Date.now() - 86400000 });
  return {
    v: 1,
    citas: [
      c('NV-K21A', hoy, 9, 0, 'fade', 'kevin', 'Santiago Pardo', '310 555 0111', 'terminada'),
      c('NV-K22B', hoy, 10, 30, 'combo', 'jhon', 'Camilo Rojas', '320 555 0122', 'terminada'),
      c('NV-K23C', hoy, 15, 0, 'corte', 'sebas', 'Mateo Vargas', '301 555 0133', 'confirmada'),
      c('NV-K24D', hoy, 16, 0, 'fade', 'kevin', 'Brayan López', '315 555 0144', 'confirmada'),
      c('NV-K25E', hoy, 17, 30, 'barba', 'jhon', 'Andrés Gil', '300 555 0155', 'confirmada'),
      c('NV-K26F', hoy, 18, 0, 'nino', 'sebas', 'Tomás (hijo de Paola)', '311 555 0166', 'confirmada'),
      c('NV-K27G', hoy + 1, 11, 0, 'combo', 'kevin', 'Julián Ortiz', '312 555 0177', 'confirmada')
    ],
    bloqueos: [{ barbero: 'jhon', desde: h(hoy, 13, 0), hasta: h(hoy, 14, 0), motivo: 'Almuerzo' }],
    sellos: { '3105550111': 7, '3205550122': 9, '3015550133': 3 },
    pagos: { 'NV-K21A': 'Nequi', 'NV-K22B': 'Efectivo' }
  };
};
