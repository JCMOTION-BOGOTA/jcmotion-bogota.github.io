/* Villa Temu · tecnología, hogar y tendencias (Villa del Río, Bogotá).
   Demo de JC Motion para mostrarle a la tienda. Los precios son de ejemplo: la dueña los cambia en su app. */
window.VT = {
  nombre: 'Villa Temu',
  lema: 'Tecnología, hogar y tendencias',
  donde: 'Villa del Río, al lado de Jumbo Pan',
  /* WhatsApp que recibe los pedidos (con 57 adelante). En la demo es el de JC Motion. */
  whatsapp: '573203101817',
  jcmotion: '573134415153',
  clave: 'villa-temu-v1',
  categorias: [
    { id: 'tec', n: 'Tecnología', c: '#ff7a45' },
    { id: 'audio', n: 'Audio', c: '#ffb23d' },
    { id: 'belleza', n: 'Belleza', c: '#ff5c8a' },
    { id: 'hogar', n: 'Hogar', c: '#3ad1a0' }
  ],
  productos: [
    { id: 'proyector', palabra: 'PROYECTOR', mundo: '#E45E3C', tinta: '#fff', cat: 'tec', n: 'Proyector 2 en 1 con 2 controles', d: 'Películas y juegos retro en la pared', p: 289000, img: 'img/proyector.jpg', stock: 6, top: 1 },
    { id: 'diadema', palabra: 'AUDÍFONOS', mundo: '#5b47ff', tinta: '#fff', cat: 'audio', n: 'Audífonos de diadema', d: 'Inalámbricos · 4 colores', p: 89000, img: 'img/diadema.jpg', stock: 12, top: 1 },
    { id: 'botones', palabra: 'ESTUCHE', mundo: '#12b886', tinta: '#06281d', cat: 'audio', n: 'Audífonos con pantalla en el estuche', d: 'Inalámbricos · controla la música desde el estuche', p: 79000, img: 'img/botones.jpg', stock: 10 },
    { id: 'powerbank', palabra: 'CARGA', mundo: '#ffb23d', tinta: '#2b1407', cat: 'tec', n: 'Power bank magnético', d: 'Se pega al celular · blanco o negro', p: 69000, img: 'img/powerbank.jpg', stock: 15 },
    { id: 'control', palabra: 'CONTROL', mundo: '#2f7bff', tinta: '#fff', cat: 'tec', n: 'Control inalámbrico', d: 'Para el proyector y el computador', p: 45000, img: 'img/control.jpg', stock: 20 },
    { id: 'plancha', palabra: 'PLANCHA', mundo: '#ff4f8b', tinta: '#fff', cat: 'belleza', n: 'Plancha alisadora', d: 'Temperatura con pantalla LED', p: 75000, img: 'img/plancha.jpg', stock: 8 },
    { id: 'taladro', palabra: 'TALADRO', mundo: '#ffc61a', tinta: '#2b1d00', cat: 'hogar', n: 'Kit taladro inalámbrico 48 V', d: 'Con maletín y herramientas', p: 189000, img: 'img/taladro.jpg', stock: 5 },
    { id: 'ahumador', palabra: 'AHUMADOR', mundo: '#1f8f7a', tinta: '#fff', cat: 'hogar', n: 'Ahumador de barril', d: 'Asa y ahúma en el patio', p: 159000, img: 'img/ahumador.jpg', stock: 4 }
  ],
  /* ruleta: cada casilla con su descuento y qué tan seguido sale (peso). La dueña la puede cambiar aquí. */
  ruleta: [
    { t: '5 %', pct: 5, w: 30, c: '#ff7a45' }, { t: '10 %', pct: 10, w: 22, c: '#1c1a20' }, { t: '15 %', pct: 15, w: 10, c: '#ffb23d' }, { t: '5 %', pct: 5, w: 30, c: '#1c1a20' },
    { t: '20 %', pct: 20, w: 3, c: '#ff5c8a' }, { t: '10 %', pct: 10, w: 22, c: '#1c1a20' }, { t: '5 %', pct: 5, w: 30, c: '#3ad1a0' }, { t: '10 %', pct: 10, w: 22, c: '#1c1a20' }
  ],
  topeDescuento: 40000,   // el descuento de la ruleta llega máximo a esto
  diasPremio: 7
};
VT.semilla = () => ({ v: 1, stock: Object.fromEntries(VT.productos.map(p => [p.id, p.stock])), precios: {}, pedidos: [], premios: [] });
VT.pesos = n => '$' + Math.round(n).toLocaleString('es-CO');
VT.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
VT.hora = ts => new Date(ts).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
VT.fecha = ts => new Date(ts).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
/* logo: la caja con etiqueta de la marca, en blanco */
VT.caja = (c = '#fff', tag = '#E45E3C') => `<svg viewBox="0 0 120 120" fill="none" stroke="${c}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M18 46 L58 62 L58 106 L18 90 Z"/><path d="M58 62 L98 46 L98 90 L58 106"/><path d="M18 46 L6 30 L46 14 L58 30 L70 14 L110 30 L98 46"/><path d="M58 30 L58 62"/><path d="M76 80 L92 73 L101 82 L96 97 L80 104 Z" fill="${tag}"/><circle cx="85" cy="85" r="3.5" fill="${c}" stroke="none"/></svg>`;
