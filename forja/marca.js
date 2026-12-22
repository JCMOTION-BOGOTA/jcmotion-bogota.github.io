/* Marca y datos de la sede (demo de JC Motion).
   Para hacer la app de otro gimnasio o de otra sede, se cambia este archivo:
   nombre, sede, logo, dirección, horarios, profe, precio de la mensualidad y productos.
   Los colores se cambian con el script nueva-sede.py. */
window.MARCA = {
  nombre: 'Forja Gym',          // nombre completo
  corto: 'FORJA GYM',           // como va en la cabecera si no hay logo
  etiqueta: 'FORJA',            // palabra corta: "Hoy en FORJA", etiqueta de los frascos
  sede: '',                     // ej. 'Bosa Recreo'
  lema: '',
  logo: null,                   // archivo de imagen del logo, ej. 'logo.png'
  direccion: '',
  horarios: [],                 // [['Lunes a viernes', '5 a. m. a 10 p. m.'], ...]
  horariosEjemplo: true,
  profe: 'Kevin',
  aforo: 40,
  precio: 90000,                // mensualidad de ejemplo
  clave: 'forja-gym-v1',        // dónde guarda la demo en el navegador
  productos: null,              // null = catálogo de ejemplo; o una lista propia
  /* bienvenida del alumno (lo que ve al escanear el QR). Lo que esté vacío no se muestra. */
  descripcion: 'Gimnasio de barrio con máquinas nuevas, profes en piso todo el día y tu rutina en el celular.',
  totalSedes: 3,
  sedes: [
    { nombre: 'Chapinero', dir: 'Dirección de ejemplo', tuya: true },
    { nombre: 'Kennedy', dir: 'Dirección de ejemplo' },
    { nombre: 'Suba', dir: 'Dirección de ejemplo' }
  ],
  servicios: [
    ['pesas', 'Zona de pesas y máquinas', 'Máquinas de placas, poleas, barras y mancuernas.'],
    ['clases', 'Clases grupales', 'Rumba, spinning y funcional todos los días.'],
    ['valoracion', 'Valoración física', 'Te medimos el primer día y cada mes vemos tu avance.'],
    ['profe', 'Profes en piso', 'Te corrigen la técnica y te ajustan la rutina.'],
    ['nutricion', 'Plan de alimentación', 'Comida fácil de conseguir, según tu objetivo.'],
    ['tienda', 'Tienda de suplementos', 'Proteína, creatina y más, para recoger en recepción.']
  ],
  whatsapp: '320 310 1817',      // número del gym: en la demo es el de JC Motion para probar
  /* WhatsApp que recibe los pedidos de la tienda (con 57 adelante). Para cambiarlo, solo esta línea. */
  waPedidos: '573203101817',
  instagram: 'forjagym',         // usuario sin @
  datosEjemplo: false            // true = muestra el aviso de datos de ejemplo
};
