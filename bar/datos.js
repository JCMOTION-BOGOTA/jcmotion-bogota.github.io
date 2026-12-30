// Datos de ejemplo de la demo: carta, mesas y pedidos. Aquí se cambian precios y recetas.
export const WA = '573134415153';
export const plata = n => '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// sabor: dulce, ácido, amargo, fuerza (0 a 5)
export const COCTELES = [
  { id: 'mojito', n: 'Mojito', p: 28000, bg: '#0f8f5a', bg2: '#0a5c3c', f: 'Fresco y herbal', d: 'El de las noches de calor: hierbabuena recién golpeada, limón y mucha burbuja.', vaso: 'Vaso alto', s: [3, 4, 1, 2],
    r: [['Ron blanco', 45, 'ml', '#f4f0df'], ['Jugo de limón', 20, 'ml', '#c9e265'], ['Azúcar', 2, 'cditas', '#ffffff'], ['Soda', 60, 'ml', '#bfe9f5']], x: 'Hierbabuena',
    pasos: ['Macerar suave la hierbabuena con azúcar y limón', 'Echar el ron y llenar de hielo', 'Completar con soda y decorar'] },
  { id: 'margarita', n: 'Margarita', p: 30000, bg: '#d6b400', bg2: '#8f6f00', f: 'Cítrico con borde de sal', d: 'Tequila, limón y ese borde de sal que hace pedir el segundo.', vaso: 'Copa margarita', s: [2, 5, 1, 4],
    r: [['Tequila', 50, 'ml', '#f3e3a6'], ['Triple sec', 20, 'ml', '#ffc46b'], ['Jugo de limón', 15, 'ml', '#c9e265']], x: 'Sal en el borde',
    pasos: ['Escarchar la copa con limón y sal', 'Agitar todo con hielo', 'Colar en la copa bien fría'] },
  { id: 'pina', n: 'Piña colada', p: 29000, bg: '#ff8a1f', bg2: '#c24a00', f: 'Cremosa y tropical', d: 'Piña, coco y ron licuados hasta quedar como una nube.', vaso: 'Copa huracán', s: [5, 2, 0, 2],
    r: [['Jugo de piña', 50, 'ml', '#ffd84a'], ['Ron blanco', 50, 'ml', '#f4f0df'], ['Crema de coco', 30, 'ml', '#ffffff']], x: 'Piña y cereza',
    pasos: ['Licuar todo con bastante hielo', 'Servir en la copa huracán', 'Coronar con piña y cereza'] },
  { id: 'spritz', n: 'Spritz de naranja', p: 32000, bg: '#e8336d', bg2: '#95123f', f: 'Burbujeante y suave', d: 'Espumoso, aperitivo de naranja y hielo. El que sale en todas las fotos.', vaso: 'Copa de vino', s: [3, 2, 3, 1],
    r: [['Vino espumoso', 90, 'ml', '#ffe9a8'], ['Aperitivo de naranja', 60, 'ml', '#ff5a1f'], ['Soda', 15, 'ml', '#bfe9f5']], x: 'Rodaja de naranja',
    pasos: ['Llenar la copa de hielo', 'Echar el espumoso y luego el aperitivo', 'Un toque de soda y naranja'] },
  { id: 'negroni', n: 'Negroni', p: 32000, bg: '#c2261a', bg2: '#6d0d0a', f: 'Amargo y elegante', d: 'Tres partes iguales y un hielo grande. Para tomarlo despacio.', vaso: 'Vaso corto', s: [2, 1, 5, 5],
    r: [['Ginebra', 30, 'ml', '#e8f3f5'], ['Bíter rojo', 30, 'ml', '#d61f12'], ['Vermut rojo', 30, 'ml', '#7a1410']], x: 'Cáscara de naranja',
    pasos: ['Echar todo sobre un hielo grande', 'Revolver unos 20 segundos', 'Exprimir la cáscara de naranja encima'] },
  { id: 'martini', n: 'Espresso martini', p: 31000, bg: '#7a4a2a', bg2: '#3a1d0e', f: 'Café con carácter', d: 'Café recién hecho, vodka y una espuma que aguanta tres granos.', vaso: 'Copa martini', s: [3, 0, 3, 4],
    r: [['Vodka', 50, 'ml', '#eef4f7'], ['Licor de café', 30, 'ml', '#4a2412'], ['Espresso', 30, 'ml', '#1f0d06'], ['Almíbar', 10, 'ml', '#ffe2a0']], x: 'Granos de café',
    pasos: ['Hacer el espresso al momento', 'Agitar muy duro con hielo', 'Colar para que suba la espuma'] },
  { id: 'coco', n: 'Limonada de coco', p: 14000, bg: '#12a7a0', bg2: '#06605f', f: 'Sin alcohol', d: 'La consentida de la casa: limón, coco y hielo frapé. Para el que maneja.', vaso: 'Vaso alto', s: [4, 4, 0, 0],
    r: [['Crema de coco', 60, 'ml', '#ffffff'], ['Jugo de limón', 40, 'ml', '#c9e265'], ['Leche', 60, 'ml', '#f6f3ea'], ['Azúcar', 2, 'cditas', '#ffffff']], x: 'Ralladura de limón', sin: 1,
    pasos: ['Licuar todo con hielo', 'Servir en vaso escarchado con coco', 'Terminar con ralladura de limón'] },
  { id: 'michelada', n: 'Michelada', p: 18000, bg: '#f0a000', bg2: '#9c4a00', f: 'Fría, ácida y picosita', d: 'Cerveza helada con limón y borde de sal y ají.', vaso: 'Jarra', s: [1, 4, 2, 1],
    r: [['Cerveza', 330, 'ml', '#ffb52e'], ['Jugo de limón', 30, 'ml', '#c9e265'], ['Salsa picante', 3, 'gotas', '#e0321e']], x: 'Sal y ají en el borde',
    pasos: ['Escarchar la jarra con sal y ají', 'Echar el limón y la salsa', 'Servir la cerveza bien fría'] }
];

export const MESAS = [
  { n: 1, a: 'Los del parche' }, { n: 2, a: 'Las comadres' }, { n: 3, a: 'Cumple de Juli' },
  { n: 4, a: 'Tu mesa', yo: 1 }, { n: 5, a: 'Oficina 302' }, { n: 6, a: 'Team tusa', no: 1 },
  { n: 7, a: 'Los primos' }, { n: 8, a: 'La esquina' }, { n: 9, a: 'Las del viernes' }
];

export const RONDAS = [
  { id: 'cerv', n: '4 cervezas', p: 32000, k: 'cerveza' },
  { id: 'moj', n: '3 mojitos', p: 78000, k: 'mojito' },
  { id: 'coco', n: '3 limonadas de coco', p: 39000, k: 'coco', sin: 1 },
  { id: 'pic', n: 'Picada para compartir', p: 38000, k: 'picada', sin: 2 }
];
export const MENSAJES = ['¡Salud, vecinos!', '¡Feliz cumpleaños!', 'Los retamos a bailar', 'Esa mesa está muy seria'];

export const HORAS = [['5 pm', 4], ['6 pm', 7], ['7 pm', 12], ['8 pm', 19], ['9 pm', 31], ['10 pm', 38], ['11 pm', 27]];
