/* Espuma Viva · productos de aseo (marca inventada para la demo de JC Motion).
   Todo lo del negocio está aquí: nombre, WhatsApp, domicilio, productos y precios (de ejemplo). */
window.TIENDA = {
  nombre: 'Espuma Viva',
  lema: 'Tu casa huele a limpio',
  ciudad: 'Bogotá',
  /* WhatsApp que recibe los pedidos (con 57 adelante). Para cambiarlo, solo esta línea. */
  whatsapp: '573203101817',
  jcmotion: '573134415153',
  domicilio: 6000,
  gratisDesde: 80000,
  kitDescuento: 0.05,   // 5 % al armar un kit con 3 productos distintos o más
  kitMinimo: 3,
  clave: 'espuma-viva-v1',
  pin: '1234',
  categorias: [
    { id: 'pisos', n: 'Pisos', c: '#9b6bff' },
    { id: 'bano', n: 'Baño', c: '#22b8e6' },
    { id: 'ropa', n: 'Ropa', c: '#3d7bff' },
    { id: 'cocina', n: 'Cocina', c: '#ffb020' },
    { id: 'autos', n: 'Autos', c: '#2c3a4f' }
  ],
  /* forma: galon | botella | spray | frasco */
  productos: [
    { id: 'lav-gal', cat: 'pisos', n: 'Limpiapisos lavanda', d: 'Galón 3,8 L · rinde 30 trapeadas', p: 24000, forma: 'galon', c: '#9b6bff', stock: 18, top: 1 },
    { id: 'bebe', cat: 'pisos', n: 'Limpiapisos bebé', d: 'Botella 1 L · aroma suave', p: 8500, forma: 'botella', c: '#ff8fc0', stock: 30 },
    { id: 'pino', cat: 'pisos', n: 'Desinfectante pino', d: 'Botella 1 L · elimina olores', p: 9000, forma: 'botella', c: '#2fbf71', stock: 24 },
    { id: 'cloro', cat: 'bano', n: 'Hipoclorito al 5 %', d: 'Galón 3,8 L · blanquea y desinfecta', p: 14000, forma: 'galon', c: '#e9f6ff', stock: 20, top: 1 },
    { id: 'antihongo', cat: 'bano', n: 'Antihongos para baño', d: 'Spray 500 ml · juntas y cortinas', p: 11000, forma: 'spray', c: '#22b8e6', stock: 15 },
    { id: 'deter', cat: 'ropa', n: 'Detergente líquido', d: 'Galón 3,8 L · ropa blanca y de color', p: 32000, forma: 'galon', c: '#3d7bff', stock: 12, top: 1 },
    { id: 'suav', cat: 'ropa', n: 'Suavizante primavera', d: 'Botella 1 L · ropa suave y perfumada', p: 10500, forma: 'botella', c: '#c99bff', stock: 22 },
    { id: 'oxi', cat: 'ropa', n: 'Quitamanchas oxígeno activo', d: 'Frasco 900 g · sin cloro', p: 18000, forma: 'frasco', c: '#ff7a2f', stock: 9 },
    { id: 'loza', cat: 'cocina', n: 'Lavaloza limón', d: 'Botella 1 L · corta la grasa', p: 9500, forma: 'botella', c: '#ffd21f', stock: 28, top: 1 },
    { id: 'desengr', cat: 'cocina', n: 'Desengrasante de cocina', d: 'Spray 500 ml · estufa y campana', p: 12000, forma: 'spray', c: '#ff4d5e', stock: 14 },
    { id: 'shampoo', cat: 'autos', n: 'Shampoo para carro', d: 'Botella 1 L · con cera', p: 15000, forma: 'botella', c: '#2c3a4f', stock: 10 },
    { id: 'llantas', cat: 'autos', n: 'Silicona para llantas', d: 'Spray 500 ml · negro brillante', p: 13000, forma: 'spray', c: '#111827', stock: 0 }
  ]
};

/* frascos dibujados con código: cada uno con su color, brillo y etiqueta */
TIENDA.svg = function (p, extra) {
  const id = 'g' + p.id + (extra || ''), claro = /^#(e|f|ff[d-f])/i.test(p.c), tinta = claro ? '#0b3b3a' : '#ffffff';
  const etiqueta = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${claro ? '#0b3b3a' : '#ffffff'}" opacity=".95"/>
    <text x="${x + w / 2}" y="${y + h * .45}" text-anchor="middle" font-family="Outfit,system-ui" font-weight="800" font-size="${Math.min(11, w / 5.4)}" fill="${claro ? '#5ff2cf' : p.c === '#ffd21f' ? '#7a5a00' : p.c}">ESPUMA</text>
    <text x="${x + w / 2}" y="${y + h * .78}" text-anchor="middle" font-family="Outfit,system-ui" font-weight="700" font-size="${Math.min(7, w / 8)}" fill="${claro ? '#e9fffa' : '#33405a'}">VIVA</text>`;
  const brillo = `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".22" stop-color="#fff" stop-opacity=".55"/><stop offset=".34" stop-color="#fff" stop-opacity=".08"/><stop offset=".8" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>`;
  const sombra = '<ellipse cx="60" cy="112" rx="30" ry="5" fill="#0b3b3a" opacity=".18"/>';
  let cuerpo = '';
  if (p.forma === 'galon') cuerpo = `<path d="M30 40 Q30 30 40 30 L66 30 L70 20 L84 20 L86 30 Q92 30 92 40 L92 104 Q92 110 86 110 L36 110 Q30 110 30 104 Z" fill="${p.c}"/>
    <path d="M70 20 L84 20 L84 12 L70 12 Z" fill="${claro ? '#22b8e6' : '#1f2937'}"/><path d="M38 32 Q52 18 66 30" stroke="${claro ? '#22b8e6' : '#ffffff55'}" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${etiqueta(38, 56, 46, 36)}<path d="M30 40 Q30 30 40 30 L66 30 L70 20 L84 20 L86 30 Q92 30 92 40 L92 104 Q92 110 86 110 L36 110 Q30 110 30 104 Z" fill="url(#${id})"/>`;
  else if (p.forma === 'spray') cuerpo = `<path d="M42 44 L78 44 L80 104 Q80 110 74 110 L46 110 Q40 110 40 104 Z" fill="${p.c}"/>
    <path d="M48 44 L48 30 L72 30 L72 44 Z" fill="${claro ? '#22b8e6' : '#e5e7eb'}"/><path d="M44 30 L82 30 L90 22 L52 18 Z" fill="${claro ? '#0b3b3a' : '#f3f4f6'}"/><path d="M60 30 L64 42 L70 42 L68 30" fill="${claro ? '#0b3b3a' : '#d1d5db'}"/>
    ${etiqueta(45, 62, 30, 30)}<path d="M42 44 L78 44 L80 104 Q80 110 74 110 L46 110 Q40 110 40 104 Z" fill="url(#${id})"/>`;
  else if (p.forma === 'frasco') cuerpo = `<rect x="32" y="40" width="56" height="70" rx="12" fill="${p.c}"/><rect x="30" y="28" width="60" height="16" rx="6" fill="${claro ? '#0b3b3a' : '#1f2937'}"/>
    ${etiqueta(38, 58, 44, 34)}<rect x="32" y="40" width="56" height="70" rx="12" fill="url(#${id})"/><rect x="30" y="28" width="60" height="16" rx="6" fill="url(#${id})"/>`;
  else cuerpo = `<path d="M44 46 Q44 34 54 30 L54 20 L66 20 L66 30 Q76 34 76 46 L78 104 Q78 110 72 110 L48 110 Q42 110 42 104 Z" fill="${p.c}"/>
    <rect x="52" y="10" width="16" height="12" rx="3" fill="${claro ? '#22b8e6' : '#1f2937'}"/>
    ${etiqueta(46, 56, 28, 34)}<path d="M44 46 Q44 34 54 30 L54 20 L66 20 L66 30 Q76 34 76 46 L78 104 Q78 110 72 110 L48 110 Q42 110 42 104 Z" fill="url(#${id})"/>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs>${brillo}</defs>${sombra}${cuerpo}</svg>`;
};
TIENDA.pesos = n => '$' + Math.round(n).toLocaleString('es-CO');
TIENDA.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
TIENDA.hora = ts => new Date(ts).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });

/* lo que comparten la página y la app del dueño */
TIENDA.semilla = function () {
  const now = Date.now(), m = 60000;
  return {
    v: 1,
    stock: Object.fromEntries(TIENDA.productos.map(p => [p.id, p.stock])),
    precios: {},
    pedidos: [
      { id: 'EV-7K2Q', ts: now - 140 * m, nombre: 'Luz Marina Rodríguez', cel: '310 555 0142', dir: 'Calle 63 sur # 78-21', barrio: 'Bosa Piamonte', pago: 'Efectivo', items: [['lav-gal', 1], ['cloro', 1], ['loza', 2]], sub: 57000, desc: 2850, envio: 6000, total: 60150, estado: 'entregado', ejemplo: true },
      { id: 'EV-3MPA', ts: now - 55 * m, nombre: 'Andrés Castillo', cel: '320 555 0177', dir: 'Carrera 80 # 59-10 sur', barrio: 'Bosa Recreo', pago: 'Nequi', items: [['deter', 1], ['suav', 2], ['oxi', 1]], sub: 71000, desc: 3550, envio: 6000, total: 73450, estado: 'camino', ejemplo: true },
      { id: 'EV-9TRD', ts: now - 12 * m, nombre: 'Paola Méndez', cel: '301 555 0199', dir: 'Calle 49 sur # 88-05', barrio: 'Kennedy', pago: 'Bre-B', items: [['antihongo', 2], ['desengr', 1], ['pino', 1]], sub: 43000, desc: 2150, envio: 6000, total: 46850, estado: 'nuevo', ejemplo: true }
    ]
  };
};
