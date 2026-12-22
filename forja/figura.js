/* Forja Gym · figura 3D que hace cada ejercicio (demo de JC Motion)
   Todo está hecho con código (three.js): un maniquí de plastilina, la barra,
   las mancuernas, el banco y la polea. En la versión real, aquí va el video
   que grabamos en el gimnasio del cliente con su propio profe. */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const lerp = (a, b, t) => a + (b - a) * t;
const lv = (a, b, t) => a.clone().lerp(b, t);
const e = x => x * x * (3 - 2 * x);

/* Medidas del cuerpo (metros) */
const B = { hombro: .19, cadera: .1, torso: .52, brazo: .29, ante: .27, muslo: .45, pierna: .44 };

/* ---------- Movimientos base: s va de 0 (inicio) a 1 (máximo esfuerzo) ----------
   Cada ejercicio del catálogo usa uno de estos movimientos y le pone su implemento
   (barra, mancuernas, polea, máquina, smith...) con sus opciones (o). */
const T = B.torso, rad = d => d * Math.PI / 180, SD = [-1, 1];
function de_pie(extra) {
  return Object.assign({ P: V(0, .95, 0), N: V(0, 1.47, 0), pies: [V(-.12, .08, .02), V(.12, .08, .02)], rodilla: [V(-.2, 0, 1), V(.2, 0, 1)] }, extra);
}
function hombros(p) {
  const u = p.N.clone().sub(p.P).normalize();
  const base = p.N.clone().sub(u.clone().multiplyScalar(.03));
  return [base.clone().add(V(-B.hombro, 0, 0)), base.clone().add(V(B.hombro, 0, 0))];
}
/* inclinado hacia adelante a radianes desde la vertical */
function inclinadoPie(a, P = V(0, .95, 0)) { return { P, N: P.clone().add(V(0, Math.cos(a) * T, Math.sin(a) * T)) }; }
/* acostado o sentado en banco: ang 0 = plano, 38 = inclinado, -16 = declinado, >= 70 = sentado */
function enBanco(ang) {
  const a = rad(ang);
  if (ang >= 70) {
    const P = V(0, .56, .04), u = V(0, Math.sin(a), -Math.cos(a));
    return { P, N: P.clone().add(u.clone().multiplyScalar(T)), u, n: V(0, Math.cos(a), Math.sin(a)), pies: [V(-.22, .07, .52), V(.22, .07, .52)], rodilla: [V(0, 1, 1), V(0, 1, 1)], banco: 'sentado' };
  }
  const P = ang < -5 ? V(0, .66, .26) : ang > 10 ? V(0, .6, .28) : V(0, .56, .32);
  const u = V(0, Math.sin(a + rad(2)), -Math.cos(a + rad(2)));
  return { P, N: P.clone().add(u.clone().multiplyScalar(T)), u, n: V(0, Math.cos(a), Math.sin(a)), pies: [V(-.28, .07, .72), V(.28, .07, .72)], rodilla: [V(0, 1, .6), V(0, 1, .6)],
    banco: ang < -5 ? 'declinado' : ang > 10 ? 'inclinado' : 'plano' };
}
const sentado = () => enBanco(86);
const manosAbajo = (p, x = .23) => { const [r, l] = hombros(p); return [V(-x, r.y - .56, r.z + .04), V(x, l.y - .56, l.z + .04)]; };

export const MOVS = {
  press(s, o) {
    const b = enBanco(o.ang != null ? o.ang : 0), [r, l] = hombros(b), barra = /barra|smith|maquina/.test(o.imp);
    const w = o.cerrado ? .17 : barra ? .37 : lerp(.36, .22, s);
    const mano = (h, sx) => h.clone().add(b.n.clone().multiplyScalar(lerp(.17, .55, s))).add(b.u.clone().multiplyScalar(-.05)).setX(sx * w);
    return Object.assign(b, { manos: [mano(r, -1), mano(l, 1)], codo: SD.map(x => b.n.clone().multiplyScalar(-.7).add(V(x, 0, 0))),
      cable: o.imp === 'polea' ? { lados: 1, de: [V(-.95, .35, b.P.z - .2), V(.95, .35, b.P.z - .2)] } : null, stack: V(0, -.62) });
  },
  apertura(s, o) {
    const b = enBanco(o.ang != null ? o.ang : 0), [r, l] = hombros(b), t = lerp(1.38, .12, s);
    const mano = (h, sx) => h.clone().add(b.n.clone().multiplyScalar(Math.cos(t) * .5 + .02)).add(V(sx * Math.sin(t) * .5, 0, 0));
    return Object.assign(b, { manos: [mano(r, -1), mano(l, 1)], codo: SD.map(x => V(x, 0, 0).add(b.n.clone().multiplyScalar(-.5))), mancOri: 'z' });
  },
  pecdeck(s, o) {
    const b = sentado(), [r, l] = hombros(b), t = o.inverso ? lerp(.2, 1.45, s) : lerp(1.35, .12, s);
    const mano = (h, sx) => h.clone().add(V(sx * Math.sin(t) * .5, -.04, Math.cos(t) * .5));
    return Object.assign(b, { manos: [mano(r, -1), mano(l, 1)], codo: SD.map(x => V(x, -.4, -.3)), stack: V(0, -.62) });
  },
  cruce(s, o) {
    const p = de_pie(inclinadoPie(.18)), al = o.alto, e2 = e(s);
    const ini = x => V(x * .72, 1.05 + .6 * al, .02), fin = x => V(x * .07, 1.45 - .45 * al, .46);
    const m = SD.map(x => lv(ini(x), fin(x), e2).add(V(0, 0, Math.sin(Math.PI * s) * .08)));
    const h = .25 + 1.75 * al;
    return Object.assign(p, { manos: m, codo: SD.map(x => V(x, -.3, -.4)), pies: [V(-.13, .08, -.12), V(.13, .08, .18)], cable: { lados: 1, de: [V(-.95, h, -.05), V(.95, h, -.05)] } });
  },
  fondos(s, o) {
    const inc = o.incl || .2, y = lerp(1.26, 1.57, s), u = V(0, Math.cos(inc), Math.sin(inc));
    const N = V(0, y, .02 + inc * .25), P = N.clone().sub(u.clone().multiplyScalar(T));
    return { P, N, manos: [V(-.3, 1.03, .02), V(.3, 1.03, .02)], codo: [V(-.3, 0, -1), V(.3, 0, -1)],
      pies: [V(-.1, P.y - .6, P.z - .3), V(.1, P.y - .6, P.z - .3)], rodilla: [V(0, 0, 1), V(0, 0, 1)], pieDir: V(0, -1, -.3), paralelas: 1, stack: V(0, -.7) };
  },
  fondo_banco(s) {
    const P = V(0, lerp(.2, .48, s), -.12), N = P.clone().add(V(0, T, -.04));
    return { P, N, manos: [V(-.2, .47, -.36), V(.2, .47, -.36)], codo: [V(0, 0, -1), V(0, 0, -1)], pies: [V(-.13, .06, .78), V(.13, .06, .78)], rodilla: [V(0, 1, 0), V(0, 1, 0)], bancoX: 1 };
  },
  pullover(s, o) {
    const b = enBanco(0), [r, l] = hombros(b), th = lerp(.15, 1.45, s), w = o.una ? .05 : .2;
    const mano = (h, sx) => h.clone().add(b.u.clone().multiplyScalar(Math.cos(th) * .52)).add(b.n.clone().multiplyScalar(Math.sin(th) * .52)).setX(sx * w);
    return Object.assign(b, { manos: [mano(r, -1), mano(l, 1)], codo: SD.map(x => V(x, 0, 0)), mancOri: 'y', una: o.una });
  },
  pullover_polea(s) {
    const p = de_pie(inclinadoPie(.22)), [r, l] = hombros(p), f = lerp(.95, -1.25, s);
    const m = [r, l].map((h, i) => h.clone().add(V(0, Math.sin(f) * .54, Math.cos(f) * .54)).setX(SD[i] * .14));
    return Object.assign(p, { manos: m, codo: SD.map(x => V(x, 0, -1)), pies: [V(-.13, .08, -.12), V(.13, .08, -.12)], cable: { de: V(0, 2.05, .78), torre: V(0, 1.05) } });
  },
  jalon(s, o) {
    const b = sentado(), w = o.ancho || .4, z1 = o.nuca ? -.1 : .14;
    const m = SD.map(x => V(x * lerp(w, w * .8, s), lerp(1.72, 1.16, s), lerp(.06, z1, s)));
    return Object.assign(b, { manos: m, codo: SD.map(x => V(x, -1, -.2)), cable: { de: V(0, 2.15, .08), torre: V(0, -.42) } });
  },
  dominada(s, o) {
    const w = o.ancho || .34, y = lerp(1.66, 2.03, s), N = V(0, y, .03), P = N.clone().add(V(0, -T, -.06));
    return { P, N, manos: [V(-w, 2.24, .02), V(w, 2.24, .02)], codo: [V(-1, -.3, .4), V(1, -.3, .4)],
      pies: [V(-.07, P.y - .8, -.25), V(.07, P.y - .82, -.2)], rodilla: [V(0, .2, 1), V(0, .2, 1)], pieDir: V(0, -.8, .4), fija: 1, stack: V(0, -.75) };
  },
  colgado(s) { return MOVS.dominada(.02 + s * .05, { ancho: .32 }); },
  remo(s, o) {
    const a = o.pendlay ? 1.45 : o.apoyado ? 1.0 : 1.05, p = inclinadoPie(a, V(0, o.pendlay ? .9 : .88, -.12)), [r, l] = hombros(p);
    const w = o.tbar ? .08 : .05;
    const cuelga = [r.clone().add(V(-w, -.55, .03)), l.clone().add(V(w, -.55, .03))];
    const jala = [V(-.24, p.P.y + .06, p.P.z + .22), V(.24, p.P.y + .06, p.P.z + .22)];
    return Object.assign(p, { manos: [lv(cuelga[0], jala[0], s), lv(cuelga[1], jala[1], s)], codo: [V(-.3, 1, -.6), V(.3, 1, -.6)],
      pies: [V(-.14, .08, .12), V(.14, .08, .12)], rodilla: [V(0, 0, 1), V(0, 0, 1)], mancOri: 'z', banco: o.apoyado ? 'inclinado' : null });
  },
  remo_sentado(s) {
    const a = rad(lerp(62, 88, s)), P = V(0, .56, -.05), u = V(0, Math.sin(a), Math.cos(a)), N = P.clone().add(u.clone().multiplyScalar(T));
    const m = SD.map(x => V(x * lerp(.12, .17, s), .9, lerp(.74, .2, s)));
    return { P, N, manos: m, codo: SD.map(x => V(x * .4, 0, -1)), pies: [V(-.15, .34, .62), V(.15, .34, .62)], rodilla: [V(0, 1, .2), V(0, 1, .2)], pieDir: V(0, .6, 1),
      banco: 'bajo', cable: { de: V(0, .48, 1.18), torre: V(0, 1.3) }, stack: V(0, 1.3) };
  },
  peso_muerto(s, o) {
    const t = lerp(o.desde || 0, 1, s), a = lerp(1.0, .04, t), P = V(0, lerp(.62, .95, t), lerp(-.2, 0, t)), p = inclinadoPie(a, P), [r] = hombros(p);
    const x = o.sumo ? .16 : .24, y = r.y - .56;
    return Object.assign(p, { manos: [V(-x, y, r.z + .03), V(x, y, r.z + .03)], codo: [V(-.3, 0, -1), V(.3, 0, -1)],
      pies: o.sumo ? [V(-.32, .08, .02), V(.32, .08, .02)] : [V(-.13, .08, .04), V(.13, .08, .04)], rodilla: o.sumo ? [V(-.8, 0, 1), V(.8, 0, 1)] : [V(-.15, 0, 1), V(.15, 0, 1)], mancOri: 'z' });
  },
  rumano(s, o) {
    const a = lerp(.04, 1.2, s), p = inclinadoPie(a, V(0, lerp(.95, .92, s), lerp(0, -.13, s))), [r, l] = hombros(p);
    let m = [r.clone().add(V(-.04, -.6, .03)), l.clone().add(V(.04, -.6, .03))], codo = [V(-.3, 0, -1), V(.3, 0, -1)];
    if (o.espalda) { const u = p.N.clone().sub(p.P).normalize(), bk = V(0, Math.sin(a), -Math.cos(a)), bar = p.N.clone().add(u.multiplyScalar(-.03)).add(bk.multiplyScalar(.09)); m = [bar.clone().add(V(-.42, 0, 0)), bar.clone().add(V(.42, 0, 0))]; codo = [V(0, -1, -.6), V(0, -1, -.6)]; }
    return Object.assign(p, { manos: m, codo, pies: [V(-.12, .08, .04), V(.12, .08, .04)], rodilla: [V(0, 0, 1), V(0, 0, 1)], mancOri: 'z' });
  },
  hiperext(s) {
    const P = V(0, .86, .02), a = lerp(rad(-55), rad(35), s), u = V(0, Math.sin(a), Math.cos(a)), N = P.clone().add(u.clone().multiplyScalar(T));
    const [r, l] = hombros({ P, N });
    return { P, N, manos: [r.clone().lerp(l, .35).add(u.clone().multiplyScalar(-.1)).add(V(0, -.06, .05)), l.clone().lerp(r, .35).add(u.clone().multiplyScalar(-.1)).add(V(0, -.06, .05))],
      codo: [V(-1, -.5, 0), V(1, -.5, 0)], pies: [V(-.1, .18, -.6), V(.1, .18, -.6)], rodilla: [V(0, -1, 0), V(0, -1, 0)], pieDir: V(0, -.3, 1), romano: 1, stack: V(.0, -1.1) };
  },
  press_hombro(s, o) {
    const p = o.sent ? sentado() : de_pie(), [r] = hombros(p), barra = /barra|smith/.test(o.imp);
    const y = lerp(r.y + .06, r.y + .54, s), x = barra ? .3 : lerp(.31, .2, s), z = barra ? lerp(r.z + .12, r.z + .02, s) : r.z + .03;
    return Object.assign(p, { manos: [V(-x, y, z), V(x, y, z)], codo: [V(-1, -1, .15), V(1, -1, .15)], mancOri: o.arnold ? (s < .5 ? 'y' : 'x') : 'x', stack: V(0, -.62) });
  },
  lateral(s, o) {
    const t = lerp(.12, 1.42, s), p = o.sent ? sentado() : de_pie(), [r, l] = hombros(p);
    return Object.assign(p, { manos: [r.clone().add(V(-Math.sin(t) * .54, -Math.cos(t) * .54, .07)), l.clone().add(V(Math.sin(t) * .54, -Math.cos(t) * .54, .07))],
      codo: [V(0, -.3, -1), V(0, -.3, -1)], mancOri: 'z', cable: o.imp === 'polea' ? { lados: 1, cruza: 1, de: [V(.9, .14, -.02), V(-.9, .14, -.02)] } : null, stack: V(0, -.62) });
  },
  frontal(s, o) {
    const p = de_pie(), [r, l] = hombros(p), t = lerp(.15, 1.6, s), w = o.imp === 'disco' ? .1 : o.imp === 'barra' ? .26 : o.imp === 'cuerda' ? .08 : .2;
    const m = [r, l].map((h, i) => h.clone().add(V(0, -Math.cos(t) * .54, Math.sin(t) * .54 + .02)).setX(SD[i] * w));
    return Object.assign(p, { manos: m, codo: SD.map(x => V(x, -.6, -.3)), cable: /polea|cuerda/.test(o.imp) ? { de: V(0, .1, -.32) } : null });
  },
  pajaro(s, o) {
    const p = inclinadoPie(1.25, V(0, .88, -.1)), [r, l] = hombros(p), t = lerp(.15, 1.4, s);
    return Object.assign(p, { manos: [r.clone().add(V(-Math.sin(t) * .52, -Math.cos(t) * .52, .02)), l.clone().add(V(Math.sin(t) * .52, -Math.cos(t) * .52, .02))],
      codo: [V(-.3, 1, -.4), V(.3, 1, -.4)], pies: [V(-.14, .08, .12), V(.14, .08, .12)], rodilla: [V(0, 0, 1), V(0, 0, 1)], mancOri: 'z',
      cable: o.imp === 'polea' ? { lados: 1, cruza: 1, de: [V(.9, .14, .3), V(-.9, .14, .3)] } : null });
  },
  face_pull(s) {
    const p = de_pie(), m = SD.map(x => V(x * lerp(.08, .28, s), lerp(1.5, 1.56, s), lerp(.62, .1, s)));
    return Object.assign(p, { manos: m, codo: SD.map(x => V(x, 1, -.2)), pies: [V(-.13, .08, -.1), V(.13, .08, .12)], cable: { de: V(0, 1.62, 1.18), torre: V(0, 1.3) } });
  },
  encogimiento(s, o) {
    const p = de_pie({ N: V(0, 1.47 + .07 * s, 0) });
    return Object.assign(p, { manos: manosAbajo(p, o.imp === 'barra' || o.imp === 'smith' ? .24 : .25), codo: SD.map(x => V(x, 0, -1)), mancOri: o.ori || 'z', cable: o.bajo ? { de: V(0, .1, .55) } : null, stack: V(0, -.6) });
  },
  remo_cuello(s, o) {
    const p = de_pie(), m = SD.map(x => V(x * lerp(.12, .16, s), lerp(.88, 1.38, s), .14));
    return Object.assign(p, { manos: m, codo: SD.map(x => V(x, 1, 0)), cable: o.bajo ? { de: V(0, .1, .55) } : null });
  },
  granjero(s) {
    const z = lerp(-.16, .2, s), y = Math.sin(Math.PI * s) * .07;
    const p = de_pie({ P: V(0, .95 - y * .3, 0), pies: [V(-.12, .08 + y, z), V(.12, .08 + Math.max(0, -y) , -z + .04)] });
    return Object.assign(p, { manos: manosAbajo(p, .27), codo: SD.map(x => V(x, 0, -1)), mancOri: 'z', enManos: 1 });
  },
  curl(s, o) {
    let p = o.sent ? sentado() : de_pie();
    if (o.incl) p = enBanco(55);
    const [r, l] = hombros(p), w = /barra/.test(o.imp) ? .2 : .21;
    const fase = i => o.alterno ? (i ? s : 1 - s) : s;
    if (o.pred) {
      const m = [r, l].map((h, i) => { const E = h.clone().add(V(0, -.2, .22)), f = lerp(-.35, 1.75, fase(i)); return E.add(V(0, Math.sin(f) * .27, Math.cos(f) * .27)).setX(SD[i] * w); });
      return Object.assign(p, { manos: m, codo: SD.map(x => V(x * .2, -1, .4)), predicador: 1, mancOri: o.ori || 'x', cable: o.bajo ? { de: V(0, .1, .6) } : null });
    }
    const m = [r, l].map((h, i) => { const f = lerp(.15, 2.35, fase(i)); return h.clone().add(V(0, -.29, .03)).add(V(0, -Math.cos(f) * .27, Math.sin(f) * .27)).setX(SD[i] * w); });
    return Object.assign(p, { manos: m, codo: [V(0, -.3, -1), V(0, -.3, -1)], mancOri: o.ori || 'x', cable: o.bajo ? { de: V(0, .1, .62) } : null, stack: V(0, -.62) });
  },
  ext_polea(s, o) {
    const p = de_pie(inclinadoPie(.12)), x = o.imp === 'cuerda' ? lerp(.06, .12, s) : .09, y = lerp(1.2, .86, s), z = lerp(.3, .18, s);
    return Object.assign(p, { manos: [V(-x, y, z), V(x, y, z)], codo: [V(0, -1, -.6), V(0, -1, -.6)], cable: { de: V(0, 2.02, .62), torre: V(0, .8) } });
  },
  frances(s, o) {
    const b = enBanco(0), [r, l] = hombros(b), w = o.imp === 'manc' ? .16 : .12;
    const m = [r, l].map((h, i) => lv(h.clone().add(b.n.clone().multiplyScalar(.2)).add(b.u.clone().multiplyScalar(.26)), h.clone().add(b.n.clone().multiplyScalar(.53)).add(b.u.clone().multiplyScalar(.06)), s).setX(SD[i] * w));
    return Object.assign(b, { manos: m, codo: SD.map(() => b.u.clone().add(b.n)), mancOri: 'x', cable: /polea|cuerda/.test(o.imp) ? { de: V(0, .45, -.95) } : null });
  },
  copa(s, o) {
    const p = de_pie(), y0 = p.N.y + .1, y1 = p.N.y + .55, c = V(0, lerp(y0, y1, s), lerp(-.17, .02, s)), w = o.una ? .04 : .07;
    return Object.assign(p, { manos: [c.clone().add(V(-w, 0, 0)), c.clone().add(V(w, 0, 0))], codo: SD.map(x => V(x * .3, 1, .3)), mancOri: 'y', una: o.una,
      cable: /polea|cuerda/.test(o.imp) ? { de: V(0, .3, -.85) } : null });
  },
  patada_triceps(s, o) {
    const p = inclinadoPie(1.1, V(0, .88, -.08)), [r, l] = hombros(p), u = p.N.clone().sub(p.P).normalize();
    const m = [r, l].map(h => lv(h.clone().sub(u.clone().multiplyScalar(.29)).add(V(0, -.27, .02)), h.clone().sub(u.clone().multiplyScalar(.56)), s));
    return Object.assign(p, { manos: m, codo: SD.map(x => V(x * .2, 1, 0)), pies: [V(-.14, .08, .12), V(.14, .08, .12)], rodilla: [V(0, 0, 1), V(0, 0, 1)], mancOri: 'z',
      cable: o.imp === 'polea' ? { de: V(0, .3, .85) } : null });
  },
  muneca(s) {
    const b = sentado(), y = lerp(.6, .7, s);
    return Object.assign(b, { manos: [V(-.13, y, .52), V(.13, y, .52)], codo: SD.map(x => V(x * .3, -1, -.3)) });
  },
  crunch(s) {
    const c = lerp(.03, .6, s), P = V(0, .12, .1), u = V(0, Math.sin(c), -Math.cos(c)), N = P.clone().add(u.clone().multiplyScalar(T));
    const cab = N.clone().add(u.clone().multiplyScalar(.12));
    return { P, N, manos: [cab.clone().add(V(-.13, .02, .02)), cab.clone().add(V(.13, .02, .02))], codo: [V(-1, .3, 0), V(1, .3, 0)], pies: [V(-.13, .06, .5), V(.13, .06, .5)], rodilla: [V(0, 1, .3), V(0, 1, .3)] };
  },
  crunch_rodillas(s) {
    const c = lerp(.3, 1.25, s), P = V(0, .52, 0), u = V(0, Math.cos(c), Math.sin(c)), N = P.clone().add(u.clone().multiplyScalar(T));
    const m = SD.map(x => N.clone().add(u.clone().multiplyScalar(.12)).add(V(x * .1, 0, .07)));
    return { P, N, manos: m, codo: SD.map(x => V(x, -.5, .5)), pies: [V(-.12, .06, -.44), V(.12, .06, -.44)], rodilla: [V(0, -.5, 1), V(0, -.5, 1)], pieDir: V(0, -1, -.2),
      cable: { de: V(0, 2.05, .5), torre: V(0, .95) } };
  },
  elev_piernas(s, o) {
    let base;
    if (o.paralelas) { const N = V(0, 1.42, .0), P = N.clone().add(V(0, -T, 0)); base = { P, N, manos: [V(-.3, 1.18, .25), V(.3, 1.18, .25)], codo: [V(0, -1, -1), V(0, -1, -1)], paralelas: 1 }; }
    else base = MOVS.dominada(.02, { ancho: .32 });
    const t = lerp(.05, 1.45, s), P = base.P;
    return Object.assign(base, { pies: SD.map(x => P.clone().add(V(x * .1, -Math.cos(t) * .86, Math.sin(t) * .86))), rodilla: [V(0, .5, 1), V(0, .5, 1)], pieDir: V(0, -.3 + t * .3, 1) });
  },
  elev_tumbado(s) {
    const P = V(0, .1, 0), N = V(0, .1, -.52), t = lerp(.08, 1.5, s);
    return { P, N, manos: [V(-.27, .05, -.12), V(.27, .05, -.12)], codo: [V(-1, 1, 0), V(1, 1, 0)], pies: SD.map(x => P.clone().add(V(x * .1, Math.sin(t) * .86, Math.cos(t) * .86))), rodilla: [V(0, 1, 0), V(0, 1, 0)], pieDir: V(0, Math.cos(t), -Math.sin(t)) };
  },
  plancha(s) {
    const b = .2, F = V(0, .06, -.92), d = V(0, Math.sin(b), Math.cos(b)), P = F.clone().add(d.clone().multiplyScalar(.92)).add(V(0, .02 * s, 0)), N = F.clone().add(d.clone().multiplyScalar(1.44));
    return { P, N, manos: [V(-.1, .05, N.z + .26), V(.1, .05, N.z + .26)], codo: [V(-.2, -1, -.2), V(.2, -1, -.2)], pies: [V(-.1, .06, -.92), V(.1, .06, -.92)], rodilla: [V(0, -1, 0), V(0, -1, 0)], pieDir: V(0, -1, .2) };
  },
  rueda(s) {
    const c = lerp(1.0, .22, s), P = V(0, lerp(.5, .32, s), lerp(.04, .3, s)), u = V(0, Math.sin(c), Math.cos(c)), N = P.clone().add(u.clone().multiplyScalar(T));
    const z = lerp(N.z + .12, N.z + .5, s);
    return { P, N, manos: [V(-.12, .1, z), V(.12, .1, z)], codo: [V(-.3, 1, 0), V(.3, 1, 0)], pies: [V(-.11, .06, -.44), V(.11, .06, -.44)], rodilla: [V(0, -.8, 1), V(0, -.8, 1)], pieDir: V(0, -1, -.2), rueda: 1 };
  },
  rotacion(s) {
    const P = V(0, .14, 0), u = V(0, .84, -.54), N = P.clone().add(u.clone().multiplyScalar(T)), c = N.clone().add(V(lerp(-.32, .32, s), -.24, .32));
    return { P, N, manos: [c.clone().add(V(-.07, 0, 0)), c.clone().add(V(.07, 0, 0))], codo: SD.map(x => V(x, -.5, 0)), pies: [V(-.1, .26, .48), V(.1, .26, .48)], rodilla: [V(0, 1, .3), V(0, 1, .3)] };
  },
  lenador(s) {
    const p = de_pie({ pies: [V(-.22, .08, 0), V(.22, .08, 0)], rodilla: [V(-.4, 0, 1), V(.4, 0, 1)] }), c = lv(V(-.55, 1.85, .22), V(.42, .82, .36), e(s));
    return Object.assign(p, { manos: [c.clone().add(V(-.05, 0, 0)), c.clone().add(V(.05, 0, 0))], codo: SD.map(x => V(x, -.3, .4)), cable: { de: V(-.95, 1.95, 0) } });
  },
  lateral_tronco(s) {
    const t = lerp(-.05, .3, s), P = V(0, .95, 0), N = P.clone().add(V(Math.sin(t) * T, Math.cos(t) * T, 0)), p = de_pie({ P, N }), [r, l] = hombros(p);
    return Object.assign(p, { manos: [r.clone().add(V(-.02, -.55, .04)), l.clone().add(V(-.08, -.36, .1))], codo: [V(0, 0, -1), V(1, 0, -.3)], mancOri: 'z', soloMano: 0 });
  },
  sentadilla(s, o) {
    const a = lerp(.08, o.frontal || o.goblet ? .35 : .62, s), P = V(0, lerp(.95, .58, s), lerp(0, -.22, s));
    const u = V(0, Math.cos(a), Math.sin(a)), bk = V(0, Math.sin(a), -Math.cos(a)), N = P.clone().add(u.clone().multiplyScalar(T));
    const pies = o.sumo ? [V(-.33, .08, .04), V(.33, .08, .04)] : [V(-.17, .08, .06), V(.17, .08, .06)], rodilla = o.sumo ? [V(-.9, 0, 1), V(.9, 0, 1)] : [V(-.35, 0, 1), V(.35, 0, 1)];
    if (o.goblet) { const c = N.clone().add(u.clone().multiplyScalar(-.12)).add(bk.clone().multiplyScalar(-.2)); return { P, N, manos: [c.clone().add(V(-.06, 0, 0)), c.clone().add(V(.06, 0, 0))], codo: SD.map(x => V(x * .3, -1, .3)), pies, rodilla, mancOri: 'y', una: 1, stack: V(0, -.7) }; }
    if (o.frontal) { const bar = N.clone().add(u.clone().multiplyScalar(-.03)).add(bk.clone().multiplyScalar(-.13)); return { P, N, manos: [bar.clone().add(V(-.22, 0, 0)), bar.clone().add(V(.22, 0, 0))], codo: SD.map(x => V(x * .2, .2, 1)), pies, rodilla }; }
    const bar = N.clone().add(u.clone().multiplyScalar(-.03)).add(bk.clone().multiplyScalar(.09));
    return { P, N, manos: [bar.clone().add(V(-.42, 0, 0)), bar.clone().add(V(.42, 0, 0))], codo: [V(0, -1, -.6), V(0, -1, -.6)], pies, rodilla, stack: V(0, -.75) };
  },
  bulgara(s, o) {
    const P = V(0, lerp(.95, .62, s), lerp(-.04, -.14, s)), p = inclinadoPie(o.incl ? lerp(.15, .5, s) : .08, P);
    return Object.assign(p, { manos: manosAbajo(p, .25), codo: SD.map(x => V(x, 0, -1)), pies: [V(-.11, .47, -.66), V(.13, .08, .34)], rodilla: [V(0, -.4, 1), V(0, 0, 1)], pieDir: V(0, -.6, -.6), mancOri: 'z', cajon: V(-.11, -.66) });
  },
  step_up(s) {
    const P = V(0, lerp(.95, 1.36, s), lerp(.02, .22, s)), p = inclinadoPie(lerp(.25, .05, s), P);
    return Object.assign(p, { manos: manosAbajo(p, .25), codo: SD.map(x => V(x, 0, -1)), pies: [V(-.12, lerp(.08, .47, s), lerp(-.05, .3, s)), V(.12, .47, .32)], rodilla: [V(0, 0, 1), V(0, 0, 1)], mancOri: 'z', cajon: V(0, .32) });
  },
  zancada(s) {
    const P = V(0, lerp(.95, .56, s), lerp(-.02, -.06, s)), p = inclinadoPie(.05, P);
    return Object.assign(p, { manos: manosAbajo(p, .26), codo: SD.map(x => V(x, 0, -1)), pies: [V(-.12, .1, -.5), V(.12, .08, .4)], rodilla: [V(0, -.3, 1), V(0, 0, 1)], pieDir: V(0, -.7, .7), mancOri: 'z' });
  },
  prensa(s, o) {
    const P = V(0, .42, -.08), u = V(0, Math.sin(rad(48)), -Math.cos(rad(48))), N = P.clone().add(u.clone().multiplyScalar(T));
    const t = o.talones ? 1 : s, d = V(0, .62, .78).normalize(), pie = V(0, .52, .15).add(d.clone().multiplyScalar(lerp(.42, .86, t)));
    const pies = [pie.clone().setX(-.15), pie.clone().setX(.15)];
    return { P, N, manos: [V(-.33, .42, -.1), V(.33, .42, -.1)], codo: [V(-1, 0, 0), V(1, 0, 0)], pies, rodilla: [V(-.2, 1, 0), V(.2, 1, 0)], pieDir: o.talones ? V(0, .9 - s * .5, .5) : V(0, .78, -.62).negate().multiplyScalar(-1),
      banco: 'prensa', plataforma: { pos: pie.clone().add(d.clone().multiplyScalar(.07)), dir: d }, stack: V(.75, -.2) };
  },
  ext_cuad(s) {
    const b = sentado(), rod = V(0, .56, .5), f = lerp(.1, 1.48, s);
    return Object.assign(b, { manos: [V(-.27, .5, .02), V(.27, .5, .02)], codo: [V(-1, 0, 0), V(1, 0, 0)], pies: SD.map(x => rod.clone().add(V(x * .12, -Math.cos(f) * .44, Math.sin(f) * .44))), rodilla: [V(0, 1, .1), V(0, 1, .1)], pieDir: V(0, Math.sin(f), Math.cos(f)).applyAxisAngle(V(1, 0, 0), -Math.PI / 2).negate(), stack: V(0, -.62) });
  },
  femoral_sentado(s) {
    const b = sentado(), rod = V(0, .56, .5), f = lerp(1.45, .05, s);
    return Object.assign(b, { manos: [V(-.27, .5, .02), V(.27, .5, .02)], codo: [V(-1, 0, 0), V(1, 0, 0)], pies: SD.map(x => rod.clone().add(V(x * .12, -Math.cos(f) * .44, Math.sin(f) * .44))), rodilla: [V(0, 1, .1), V(0, 1, .1)], stack: V(0, -.62) });
  },
  curl_femoral(s) {
    const P = V(0, .55, -.08), N = V(0, .58, .44), f = lerp(.05, 1.75, s);
    const rod = V(0, .5, -.53);
    return { P, N, manos: [V(-.22, .45, .62), V(.22, .45, .62)], codo: [V(-1, 0, 0), V(1, 0, 0)], pies: SD.map(x => rod.clone().add(V(x * .1, Math.sin(f) * .44, -Math.cos(f) * .44))), rodilla: [V(0, -1, 0), V(0, -1, 0)], pieDir: V(0, -1, 0), banco: 'plano', stack: V(.7, -.7) };
  },
  patada_gluteo(s, o) {
    const p = de_pie(inclinadoPie(.28)), pie0 = o.femoral ? V(-.1, lerp(.08, .62, s), lerp(.02, -.3, s)) : V(-.1, lerp(.08, .55, s), lerp(.05, -.58, s));
    return Object.assign(p, { manos: [V(-.22, 1.18, .5), V(.22, 1.18, .5)], codo: SD.map(x => V(x, -1, 0)), pies: [pie0, V(.11, .08, .04)], rodilla: o.femoral ? [V(0, -1, .3), V(0, 0, 1)] : [V(0, -.4, 1), V(0, 0, 1)], pieDir: V(0, -.5, -1),
      cable: o.imp === 'polea' ? { de: V(-.1, .1, .95), a: 'pie0' } : null, stack: V(0, .95), maqA: 'pie0' });
  },
  nordico(s) {
    const t = lerp(.05, .95, s), d = V(0, Math.cos(t), Math.sin(t)), K = V(0, .06, 0), P = K.clone().add(d.clone().multiplyScalar(.45)), N = P.clone().add(d.clone().multiplyScalar(T));
    return { P, N, manos: [V(-.24, N.y - .35, N.z + .14), V(.24, N.y - .35, N.z + .14)], codo: [V(-1, -.5, -.3), V(1, -.5, -.3)], pies: [V(-.1, .06, -.44), V(.1, .06, -.44)], rodilla: [V(0, -1, 1), V(0, -1, 1)], pieDir: V(0, -1, -.2) };
  },
  abductor(s, o) {
    const b = sentado(), x = o.cierra ? 1 - s : s;
    return Object.assign(b, { manos: [V(-.27, .5, .02), V(.27, .5, .02)], codo: [V(-1, 0, 0), V(1, 0, 0)], pies: [V(-.24, .1, .48), V(.24, .1, .48)], rodilla: SD.map(sx => V(sx * lerp(.05, 1.6, x), 1, .5)), stack: V(0, -.62), banda: o.imp === 'banda' });
  },
  hip_thrust(s, o) {
    const N = o.piso ? V(0, .13, -.46) : V(0, .5, -.42), P = o.piso ? V(0, lerp(.13, .38, s), 0) : V(0, lerp(.22, .5, s), .02);
    const m = o.imp === 'cuerpo' ? [V(-.3, o.piso ? .05 : .46, -.3), V(.3, o.piso ? .05 : .46, -.3)] : [V(-.3, P.y + .12, P.z + .02), V(.3, P.y + .12, P.z + .02)];
    return { P, N, manos: m, codo: [V(-1, 0, 0), V(1, 0, 0)], pies: [V(-.18, .07, .44), V(.18, .07, .44)], rodilla: [V(0, 1, 0), V(0, 1, 0)], bancoX: !o.piso, stack: V(0, -1.1) };
  },
  talones(s, o) {
    const sube = .07 * s, p = de_pie({ P: V(0, .95 + sube, 0), N: V(0, 1.47 + sube, 0), pies: [V(-.12, .08 + sube * .9, .02), V(.12, .08 + sube * .9, .02)], pieDir: V(0, -s * .55, 1) });
    if (o.imp === 'smith' || o.imp === 'maquina') { const [r, l] = hombros(p); return Object.assign(p, { manos: [r.clone().add(V(-.1, .08, -.02)), l.clone().add(V(.1, .08, -.02))], codo: SD.map(x => V(x, -1, 0)), stack: V(0, -.6) }); }
    return Object.assign(p, { manos: manosAbajo(p, .26), codo: SD.map(x => V(x, 0, -1)), mancOri: 'z', escalon: 1 });
  },
  talones_sentado(s) {
    const b = sentado(), sube = .06 * s;
    return Object.assign(b, { manos: [V(-.15, .6 + sube, .5), V(.15, .6 + sube, .5)], codo: SD.map(x => V(x, 0, -1)), pies: [V(-.16, .08 + sube, .5), V(.16, .08 + sube, .5)], pieDir: V(0, -s * .55, 1), rodilla: [V(0, 1, 1), V(0, 1, 1)], discoEn: V(0, .64 + sube, .46), stack: V(0, -.62) });
  },
  /* cardio: s es la fase del ciclo (0 a 1, continuo) */
  trote(s, o) {
    const f = s * Math.PI * 2, k = (o.ritmo || 1) > 1.2 ? 1.3 : (o.ritmo || 1) < .8 ? .55 : 1, y0 = o.cardio === 'cinta' ? .13 : 0;
    const pie = sg => V(sg * .11, y0 + .08 + Math.max(0, Math.sin(f * 1 + (sg > 0 ? Math.PI : 0))) * .14 * k, Math.cos(f + (sg > 0 ? Math.PI : 0)) * .24 * k);
    const P = V(0, y0 + .93 + Math.abs(Math.sin(f)) * .025 * k, 0), p = inclinadoPie(.1 * k, P), [r, l] = hombros(p);
    return Object.assign(p, { pies: [pie(-1), pie(1)], rodilla: [V(0, 0, 1), V(0, 0, 1)],
      manos: [r.clone().add(V(-.04, -.4, Math.cos(f + Math.PI) * .2 * k + .08)), l.clone().add(V(.04, -.4, Math.cos(f) * .2 * k + .08))], codo: SD.map(x => V(x * .2, -.3, -1)), cinta: o.cardio === 'cinta' });
  },
  eliptica(s) {
    const f = s * Math.PI * 2, P = V(0, 1.2, -.05), p = inclinadoPie(.08, P);
    const pie = sg => V(sg * .13, .35 + Math.sin(f + (sg > 0 ? Math.PI : 0)) * .07, Math.cos(f + (sg > 0 ? Math.PI : 0)) * .2);
    return Object.assign(p, { pies: [pie(-1), pie(1)], rodilla: [V(0, 0, 1), V(0, 0, 1)], manos: [V(-.25, 1.25, .35 + Math.cos(f) * .12), V(.25, 1.25, .35 - Math.cos(f) * .12)], codo: SD.map(x => V(x, -1, -.3)), eliptica: 1 });
  },
  bici(s) {
    const f = s * Math.PI * 2, P = V(0, .9, -.16), p = inclinadoPie(.55, P), c = V(0, .34, .22);
    const pie = sg => c.clone().add(V(sg * .12, Math.cos(f + (sg > 0 ? Math.PI : 0)) * .17, Math.sin(f + (sg > 0 ? Math.PI : 0)) * .17));
    return Object.assign(p, { manos: [V(-.2, 1.07, .42), V(.2, 1.07, .42)], codo: SD.map(x => V(x, -.5, -.3)), pies: [pie(-1), pie(1)], rodilla: [V(0, .3, 1), V(0, .3, 1)], bici: 1 });
  },
  remo_ergo(s) {
    const f = s < .5 ? e(s * 2) : 1 - e((s - .5) * 2), z = lerp(.35, -.22, f), a = rad(lerp(-30, 15, f));
    const P = V(0, .32, z), u = V(0, Math.cos(a), -Math.sin(a)), N = P.clone().add(u.clone().multiplyScalar(T));
    const m = SD.map(x => V(x * .13, lerp(.5, .82, f), lerp(.85, N.z + .26, f)));
    return { P, N, manos: m, codo: SD.map(x => V(x * .5, 0, -1)), pies: [V(-.12, .3, .82), V(.12, .3, .82)], rodilla: [V(0, 1, 0), V(0, 1, 0)], pieDir: V(0, .7, .7), riel: 1, cable: { de: V(0, .5, 1.05) } };
  },
  escalera(s) {
    const f = s * Math.PI * 2, P = V(0, 1.15 + Math.abs(Math.sin(f)) * .03, 0), p = inclinadoPie(.15, P);
    const pie = sg => V(sg * .12, .3 + Math.max(0, Math.sin(f + (sg > 0 ? Math.PI : 0))) * .2, .1);
    return Object.assign(p, { pies: [pie(-1), pie(1)], rodilla: [V(0, 0, 1), V(0, 0, 1)], manos: [V(-.32, 1.02, .2), V(.32, 1.02, .2)], codo: SD.map(x => V(x, -1, 0)), escaladora: 1 });
  },
  ski(s) {
    const p = de_pie(inclinadoPie(lerp(.05, .75, s), V(0, lerp(.95, .85, s), lerp(0, -.1, s)))), m = SD.map(x => V(x * .2, lerp(1.92, .82, s), lerp(.38, .3, s)));
    return Object.assign(p, { manos: m, codo: SD.map(x => V(x, -.3, -.5)), rodilla: [V(0, 0, 1), V(0, 0, 1)], cable: { lados: 1, de: [V(-.2, 2.15, .55), V(.2, 2.15, .55)] } });
  },
  flexiones(s) {
    const b = lerp(.12, .42, s), F = V(0, .06, -.95), d = V(0, Math.sin(b), Math.cos(b));
    return {
      P: F.clone().add(d.clone().multiplyScalar(.92)), N: F.clone().add(d.clone().multiplyScalar(1.44)),
      manos: [V(-.3, .05, .42), V(.3, .05, .42)], codo: [V(-1, .6, -.5), V(1, .6, -.5)],
      pies: [V(-.1, .06, -.95), V(.1, .06, -.95)], rodilla: [V(0, -1, 0), V(0, -1, 0)], pieDir: V(0, -1, .2)
    };
  },
  /* festejo: salta con los brazos arriba (movimiento exagerado) */
  festejo(s) {
    const salto = Math.sin(s * Math.PI) * .32, ag = Math.sin(s * Math.PI);
    const P = V(0, .95 + salto - (1 - ag) * .12, 0), N = P.clone().add(V(0, B.torso, 0));
    const up = lerp(.9, 2.9, ag);
    return {
      P, N, manos: [V(-.22 - Math.sin(up) * .5, N.y - Math.cos(up) * .52, .1), V(.22 + Math.sin(up) * .5, N.y - Math.cos(up) * .52, .1)],
      codo: [V(-1, 0, -.4), V(1, 0, -.4)],
      pies: [V(-.15, .08 + salto * .85, .05 + salto * .2), V(.15, .08 + salto * .85, .05 + salto * .2)], rodilla: [V(-.2, 0, 1), V(.2, 0, 1)]
    };
  }
};
export const CONTINUO = ['trote', 'eliptica', 'bici', 'remo_ergo', 'escalera'];

/* Cámara por movimiento: [posición, a dónde mira] */
const C_BANCO = [[2.3, 1.65, 1.9], [0, .65, .1]], C_PIE = [[1.5, 1.45, 2.9], [0, 1.08, 0]], C_LADO = [[2.5, 1.4, 1.9], [0, .85, 0]], C_PISO = [[2.4, 1.15, 1.7], [0, .3, -.1]],
  C_ALTO = [[2.5, 1.85, 2.7], [0, 1.5, 0]], C_SENT = [[2.2, 1.45, 2.3], [0, .9, .15]];
const CAM = {
  press: C_BANCO, apertura: C_BANCO, pullover: C_BANCO, frances: C_BANCO, pecdeck: [[1.4, 1.6, 2.6], [0, 1.0, .1]], cruce: [[1.4, 1.5, 3.1], [0, 1.15, .1]],
  fondos: [[2.4, 1.6, 2.2], [0, 1.15, 0]], fondo_banco: [[2.3, 1.2, 1.9], [0, .55, .2]], pullover_polea: [[2.3, 1.55, 2.3], [0, 1.15, .25]], jalon: [[2.3, 1.55, 2.4], [0, 1.15, .1]],
  dominada: C_ALTO, colgado: C_ALTO, elev_piernas: C_ALTO, remo: C_LADO, remo_sentado: [[2.4, 1.3, 2.2], [0, .7, .35]], peso_muerto: C_LADO, rumano: [[2.5, 1.35, 1.7], [0, .82, 0]],
  hiperext: [[2.4, 1.3, 1.6], [0, .75, 0]], press_hombro: [[1.7, 1.75, 3.5], [0, 1.38, 0]], lateral: [[.9, 1.45, 3.05], [0, 1.08, 0]], frontal: [[2.4, 1.45, 2.2], [0, 1.1, .1]],
  pajaro: [[1.4, 1.5, 2.8], [0, .85, 0]], face_pull: [[2.4, 1.5, 2.2], [0, 1.25, .3]], encogimiento: C_PIE, remo_cuello: C_PIE, granjero: [[2.2, 1.4, 2.4], [0, .95, 0]],
  curl: [[1.6, 1.4, 2.7], [0, 1.1, 0]], ext_polea: [[2.6, 1.45, .7], [0, 1.08, .25]], copa: [[2.2, 1.6, 2.2], [0, 1.4, 0]], patada_triceps: C_LADO, muneca: C_SENT,
  crunch: C_PISO, crunch_rodillas: [[2.4, 1.35, 1.9], [0, .7, .1]], elev_tumbado: C_PISO, plancha: C_PISO, rueda: C_PISO, rotacion: [[1.8, 1.1, 2.0], [0, .35, .05]],
  lenador: [[1.2, 1.5, 3.1], [0, 1.1, 0]], lateral_tronco: C_PIE, sentadilla: [[2.3, 1.45, 2.3], [0, .92, 0]], bulgara: C_LADO, step_up: C_LADO, zancada: C_LADO,
  prensa: [[2.5, 1.35, 1.6], [0, .6, .25]], ext_cuad: C_SENT, femoral_sentado: C_SENT, curl_femoral: [[2.4, 1.35, 1.4], [0, .55, -.1]], patada_gluteo: C_LADO, nordico: C_LADO,
  abductor: [[1.2, 1.5, 2.6], [0, .6, .2]], hip_thrust: [[2.4, 1.2, 1.6], [0, .4, 0]], talones: C_PIE, talones_sentado: C_SENT,
  trote: [[2.4, 1.4, 2.0], [0, .95, 0]], eliptica: C_LADO, bici: [[2.4, 1.35, 1.9], [0, .8, .1]], remo_ergo: [[2.4, 1.2, 1.8], [0, .5, .3]], escalera: C_LADO, ski: C_LADO,
  flexiones: [[2.4, 1.2, 1.5], [0, .3, -.2]], festejo: [[1.2, 1.5, 3.2], [0, 1.15, 0]]
};

/* ---------- Cinemática de dos huesos ---------- */
function ik(S, T, a, b, pole) {
  const d = T.clone().sub(S);
  let dist = d.length();
  const max = a + b - 1e-4, min = Math.abs(a - b) + 1e-3;
  if (dist > max) { d.setLength(max); dist = max; }
  if (dist < min) { d.setLength(min); dist = min; }
  const dir = d.clone().normalize();
  const along = (a * a - b * b + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0, a * a - along * along));
  const p = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  return [S.clone().add(dir.multiplyScalar(along)).add(p.multiplyScalar(h)), S.clone().add(d)];
}

export async function crearFigura(canvas, op = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!op.fotos });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(renderer), .04).texture;
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x1a1c22, .55));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2);
  sol.position.set(2.5, 4.5, 3);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -1, near: .5, far: 12 });
  scene.add(sol);
  const borde = new THREE.DirectionalLight(0xd4ff3a, 1.6);
  borde.position.set(-2.5, 2.2, -2.5);
  scene.add(borde);
  const calido = new THREE.PointLight(0xff5c39, 2.2, 6);
  calido.position.set(1.8, .6, -1.6);
  scene.add(calido);

  const cam = new THREE.PerspectiveCamera(34, 1, .05, 30);

  /* Materiales de plastilina */
  const M = (color, r = .62, m = 0) => new THREE.MeshStandardMaterial({ color, roughness: r, metalness: m });
  const piel = M(0xd9cfc2, .7), camisa = M(0xc8f53a, .55), short = M(0x2a2e37, .7), tenis = M(0xff5c39, .5),
    acero = M(0xb9c0cc, .28, .85), negro = M(0x1d2027, .5, .3), naranja = M(0xff5c39, .45), cojin = M(0x23262e, .55), cuerda = M(0x34383f, .8);

  const sombra = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
  const add = o => { scene.add(sombra(o)); return o; };
  const capsula = (r, l, mat) => add(new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), mat));
  const esfera = (r, mat) => add(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), mat));

  /* Piso con tapete */
  const piso = new THREE.Mesh(new THREE.CircleGeometry(2.4, 64), M(0x15171c, .9));
  piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; scene.add(piso);
  const tapete = new THREE.Mesh(new RoundedBoxGeometry(1.6, .02, 2.2, 2, .01), M(0x202329, .95));
  tapete.position.y = .01; tapete.receiveShadow = true; scene.add(tapete);

  /* Cuerpo */
  const cuerpo = {
    torso: capsula(.14, .3, camisa), pelvis: esfera(.13, short), cuello: capsula(.045, .06, piel), cabeza: esfera(.105, piel),
    banda: add(new THREE.Mesh(new THREE.TorusGeometry(.104, .018, 10, 32), camisa)),
    brazo: [capsula(.055, .2, camisa), capsula(.055, .2, camisa)], ante: [capsula(.047, .2, piel), capsula(.047, .2, piel)],
    codo: [esfera(.05, piel), esfera(.05, piel)], mano: [esfera(.052, piel), esfera(.052, piel)],
    muslo: [capsula(.078, .32, short), capsula(.078, .32, short)], pierna: [capsula(.06, .34, piel), capsula(.06, .34, piel)],
    rodilla: [esfera(.065, piel), esfera(.065, piel)], pie: [0, 1].map(() => add(new THREE.Mesh(new RoundedBoxGeometry(.11, .08, .24, 3, .035), tenis)))
  };
  cuerpo.torso.scale.set(1.35, 1, .82);
  cuerpo.pelvis.scale.set(1.3, .8, .9);

  /* Equipo */
  const cil = (r, h, mat, seg = 28) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
  const caja = (x, y, z, mat, r = .02) => new THREE.Mesh(new RoundedBoxGeometry(x, y, z, 2, r), mat);
  const patas = M(0x3a3f4a, .4, .6);
  function hacerBarra(r, largo = 1.75) {
    const g = new THREE.Group();
    const bar = cil(.016, largo, acero); bar.rotation.z = Math.PI / 2; g.add(bar);
    [-1, 1].forEach(sd => {
      [[.6, r, naranja], [.66, r * .82, negro]].forEach(([x, rr, m]) => { const d = cil(rr, .05, m, 40); d.rotation.z = Math.PI / 2; d.position.x = sd * x * largo / 1.75; g.add(d); });
      const tope = cil(.03, .025, acero); tope.rotation.z = Math.PI / 2; tope.position.x = sd * .55 * largo / 1.75; g.add(tope);
    });
    return add(g);
  }
  const barra = hacerBarra(.2), barraZ = hacerBarra(.13, 1.25);
  function hacerMancuerna() {
    const g = new THREE.Group();
    const h = cil(.016, .16, acero); h.rotation.z = Math.PI / 2; g.add(h);
    [-1, 1].forEach(sd => { const c = cil(.058, .065, negro, 6); c.rotation.z = Math.PI / 2; c.position.x = sd * .1; g.add(c); });
    return add(g);
  }
  const manc = [hacerMancuerna(), hacerMancuerna()];
  function hacerKb() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 20, 14), negro); b.position.y = -.1; g.add(b); const a = new THREE.Mesh(new THREE.TorusGeometry(.055, .014, 8, 20, Math.PI), acero); a.position.y = -.03; g.add(a); return add(g); }
  const kbs = [hacerKb(), hacerKb()];
  const hacerDisco = r => { const d = cil(r, .035, naranja, 40); d.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(d); const c = cil(r * .3, .04, negro, 20); c.rotation.x = Math.PI / 2; g.add(c); return add(g); };
  const discos = [hacerDisco(.16), hacerDisco(.16)], rueda = hacerDisco(.1);

  const grupo = (...hijos) => { const g = new THREE.Group(); hijos.forEach(([m, x, y, z, rx = 0]) => { m.position.set(x, y, z); m.rotation.x = rx; g.add(m); }); return add(g); };
  const bancoPlano = () => grupo([caja(.34, .08, 1.08, cojin, .035), 0, .41, .02], [caja(.38, .37, .06, patas, .015), 0, .185, -.38], [caja(.38, .37, .06, patas, .015), 0, .185, .42]);
  const banco = bancoPlano();
  const ai = 40 * Math.PI / 180;
  const inclinado = grupo([caja(.34, .08, .42, cojin, .035), 0, .41, .38], [caja(.34, .08, .82, cojin, .035), 0, .45 + Math.sin(ai) * .4 - Math.cos(ai) * .1, .2 - Math.cos(ai) * .4 - Math.sin(ai) * .1, ai], [caja(.3, .33, .9, patas), 0, .17, .05]);
  const declinado = bancoPlano(); declinado.children.forEach(c => c.position.y += .12); declinado.rotation.x = -16 * Math.PI / 180; declinado.position.set(0, .02, .02);
  const sentadoB = grupo([caja(.4, .08, .42, cojin, .035), 0, .41, .1], [caja(.4, .72, .08, cojin, .035), 0, .82, -.15, -.08], [caja(.3, .37, .3, patas), 0, .185, .05]);
  const bajo = grupo([caja(.34, .08, .5, cojin, .035), 0, .41, -.05], [caja(.3, .37, .3, patas), 0, .185, -.05]);
  const bancoX = grupo([caja(1.08, .08, .34, cojin, .035), 0, .41, -.52], [caja(.06, .37, .3, patas), -.42, .185, -.52], [caja(.06, .37, .3, patas), .42, .185, -.52]);
  const romano = grupo([caja(.4, .1, .2, cojin, .04), 0, .74, .06], [caja(.3, .1, .14, cojin, .04), 0, .12, -.62], [caja(.08, .7, .08, patas), 0, .38, -.2, .5]);
  const prensaM = grupo([caja(.5, .08, .55, cojin, .035), 0, .3, .0, .3], [caja(.5, .08, .7, cojin, .035), 0, .6, -.38, .85], [caja(.12, .3, 1.4, patas), 0, .15, .2]);
  const plataforma = add(caja(.62, .04, .4, patas));
  const predicador = grupo([caja(.5, .06, .3, cojin, .03), 0, 1.02, .3, -.7], [caja(.08, 1.0, .08, patas), 0, .5, .38]);
  const cajon = add(caja(.42, .45, .4, patas, .03));
  const escalon = grupo([caja(.6, .08, .3, patas), 0, .04, .05]);
  const fija = grupo([caja(.08, 2.35, .08, patas), -.8, 1.17, -.05], [caja(.08, 2.35, .08, patas), .8, 1.17, -.05]);
  const fijaBar = cil(.017, 1.7, acero); fijaBar.rotation.z = Math.PI / 2; fijaBar.position.set(0, 2.25, .02); fija.add(fijaBar);
  const paralelas = grupo([caja(.06, 1.02, .06, patas), -.3, .5, -.3], [caja(.06, 1.02, .06, patas), .3, .5, -.3], [caja(.06, 1.02, .06, patas), -.3, .5, .35], [caja(.06, 1.02, .06, patas), .3, .5, .35]);
  [-.3, .3].forEach(x => { const b = cil(.025, .75, acero); b.rotation.x = Math.PI / 2; b.position.set(x, 1.02, .03); paralelas.add(b); });
  const cinta = grupo([caja(.66, .12, 1.55, negro, .03), 0, .06, 0], [caja(.06, 1.0, .06, patas), -.32, .6, .72], [caja(.06, 1.0, .06, patas), .32, .6, .72], [caja(.7, .08, .2, patas), 0, 1.12, .74]);
  const bici = grupo([caja(.08, .7, .08, patas), 0, .45, -.18, -.25], [caja(.26, .06, .3, cojin), 0, .84, -.2], [caja(.08, .9, .08, patas), 0, .55, .45, .3], [caja(.5, .05, .06, acero), 0, 1.05, .45], [caja(.12, .06, 1.0, patas), 0, .05, .1]);
  const volante = cil(.22, .05, negro, 32); volante.rotation.z = Math.PI / 2; volante.position.set(0, .34, .22); bici.add(volante);
  const eliptica = grupo([caja(.5, .06, 1.2, patas), 0, .03, 0], [caja(.06, 1.2, .06, patas), 0, .6, .5]);
  const escaladora = grupo([caja(.7, .3, .6, patas), 0, .15, .1], [caja(.06, 1.0, .06, patas), -.34, .5, .3], [caja(.06, 1.0, .06, patas), .34, .5, .3]);
  const riel = grupo([caja(.16, .06, 2.0, patas), 0, .26, .3], [caja(.3, .06, .3, cojin), 0, .3, .0], [caja(.4, .5, .25, negro), 0, .3, 1.15]);
  const smith = grupo([cil(.025, 2.2, acero), -.82, 1.1, 0], [cil(.025, 2.2, acero), .82, 1.1, 0]);
  /* máquina: torre de discos (pila de pesas) */
  const stack = new THREE.Group();
  { const fondo = caja(.46, 2.0, .1, patas); fondo.position.set(0, 1.0, -.12); stack.add(fondo); }
  for (let i = 0; i < 9; i++) { const pl = caja(.34, .07, .16, i % 2 ? negro : naranja, .01); pl.position.set(0, .12 + i * .085, 0); stack.add(pl); }
  [-.21, .21].forEach(x => { const t = caja(.05, 2.0, .05, acero, .01); t.position.set(x, 1.0, 0); stack.add(t); });
  add(stack);
  const torres = [0, 1].map(() => add(caja(.16, 1, .16, patas, .03)));
  const vigas = [0, 1].map(() => add(cil(.03, 1, patas, 10)));
  const cable = [0, 1, 2].map(() => add(cil(.008, 1, negro, 8)));
  const lazo = [0, 1].map(() => add(cil(.02, 1, cuerda, 10)));
  const banda = add(new THREE.Mesh(new THREE.TorusGeometry(.17, .015, 8, 30), naranja));

  /* Colocar un cilindro/cápsula entre dos puntos */
  function entre(m, A, Bp, escalar) {
    m.position.copy(A).add(Bp).multiplyScalar(.5);
    const d = Bp.clone().sub(A), len = d.length();
    m.quaternion.setFromUnitVectors(UP, d.normalize());
    if (escalar) m.scale.y = len;
  }
  const info = id => { const ej = (window.FORJA && window.FORJA.EJ[id]) || null; return ej ? { mov: ej.mov, o: Object.assign({ imp: ej.imp }, ej.o) } : { mov: MOVS[id] ? id : 'press', o: { imp: 'barra' } }; };

  let ejActual = 'banca';
  let bob = 0;
  function pose(id, s) {
    const { mov, o } = id === 'festejo' ? { mov: 'festejo', o: {} } : info(id);
    const p = MOVS[mov](s, o), imp = o.imp;
    if (bob) { [p.P, p.N, ...p.manos].forEach(v => v.y += bob); }
    const u = p.N.clone().sub(p.P).normalize();
    const [hr, hl] = hombros(p), H = [hr, hl];
    const lado = V(1, 0, 0).sub(u.clone().multiplyScalar(u.x)).normalize();
    const cad = [p.P.clone().add(lado.clone().multiplyScalar(-B.cadera)), p.P.clone().add(lado.clone().multiplyScalar(B.cadera))];
    entre(cuerpo.torso, p.P.clone().add(u.clone().multiplyScalar(.05)), p.N.clone().sub(u.clone().multiplyScalar(.04)));
    const sq = 1 + Math.max(0, s - .85) * .5;
    cuerpo.torso.scale.set(1.35 * (2 - sq) ** .5, sq, .82);
    cuerpo.pelvis.position.copy(p.P);
    cuerpo.pelvis.quaternion.setFromUnitVectors(UP, u);
    const cab = p.N.clone().add(u.clone().multiplyScalar(.16));
    entre(cuerpo.cuello, p.N, cab);
    cuerpo.cabeza.position.copy(cab);
    cuerpo.banda.position.copy(cab).add(u.clone().multiplyScalar(.02));
    cuerpo.banda.quaternion.setFromUnitVectors(V(0, 0, 1), u);
    const MN = [], PI2 = [];
    for (let i = 0; i < 2; i++) {
      const [E, M2] = ik(H[i], p.manos[i], B.brazo, B.ante, p.codo[i]);
      entre(cuerpo.brazo[i], H[i], E); entre(cuerpo.ante[i], E, M2);
      cuerpo.codo[i].position.copy(E); cuerpo.mano[i].position.copy(M2); MN.push(M2);
      const [K, F] = ik(cad[i], p.pies[i], B.muslo, B.pierna, p.rodilla[i]);
      entre(cuerpo.muslo[i], cad[i], K); entre(cuerpo.pierna[i], K, F);
      cuerpo.rodilla[i].position.copy(K); PI2.push(F);
      const pd = (p.pieDir || V(0, 0, 1)).clone().normalize();
      cuerpo.pie[i].position.copy(F).add(pd.clone().multiplyScalar(.07)).add(V(0, -.03, 0));
      cuerpo.pie[i].quaternion.setFromUnitVectors(V(0, 0, 1), pd);
    }
    const centro = MN[0].clone().lerp(MN[1], .5);
    /* implemento */
    const conBarra = /^(barra|smith)$/.test(imp) && mov !== 'curl' || imp === 'barra' && mov === 'curl', conZ = imp === 'barraZ';
    barra.visible = conBarra; barraZ.visible = conZ;
    if (conBarra) barra.position.copy(centro); if (conZ) barraZ.position.copy(centro);
    smith.visible = imp === 'smith'; if (smith.visible) smith.position.set(0, 0, centro.z);
    const ori = p.mancOri || 'x', rot = ori === 'z' ? [0, Math.PI / 2, 0] : ori === 'y' ? [0, 0, Math.PI / 2] : [0, 0, 0];
    manc.forEach((m, i) => { m.visible = imp === 'manc' && !(p.una && i) && !(p.soloMano != null && p.soloMano !== i); if (m.visible) { m.position.copy(p.una ? centro : MN[i]); m.rotation.set(...rot); } });
    kbs.forEach((k, i) => { k.visible = imp === 'kb' && !(p.una && i); if (k.visible) { k.position.copy(p.una ? centro : MN[i]); k.rotation.set(0, 0, p.una ? Math.PI : 0); } });
    discos.forEach((d, i) => { d.visible = false; });
    if (imp === 'disco') {
      if (p.discoEn) { discos[0].visible = true; discos[0].position.copy(p.discoEn); discos[0].rotation.set(-Math.PI / 2, 0, 0); }
      else if (p.enManos) MN.forEach((m, i) => { discos[i].visible = true; discos[i].position.copy(m).add(V(0, -.12, 0)); discos[i].rotation.set(0, Math.PI / 2, 0); });
      else { discos[0].visible = true; discos[0].position.copy(centro); discos[0].rotation.set(0, 0, 0); }
    }
    rueda.visible = !!p.rueda; if (rueda.visible) { rueda.position.copy(centro).add(V(0, -.02, 0)); rueda.rotation.set(0, Math.PI / 2, 0); }
    banda.visible = !!p.banda;
    /* bancos y equipo del movimiento */
    banco.visible = p.banco === 'plano'; inclinado.visible = p.banco === 'inclinado'; declinado.visible = p.banco === 'declinado';
    sentadoB.visible = p.banco === 'sentado'; bajo.visible = p.banco === 'bajo'; prensaM.visible = p.banco === 'prensa';
    bancoX.visible = !!p.bancoX; romano.visible = !!p.romano; predicador.visible = !!p.predicador; fija.visible = !!p.fija; paralelas.visible = !!p.paralelas;
    cajon.visible = !!p.cajon; if (p.cajon) cajon.position.set(p.cajon.x, .225, p.cajon.y);
    escalon.visible = !!p.escalon; cinta.visible = !!p.cinta; bici.visible = !!p.bici; eliptica.visible = !!p.eliptica; escaladora.visible = !!p.escaladora; riel.visible = !!p.riel;
    plataforma.visible = !!p.plataforma; if (p.plataforma) { plataforma.position.copy(p.plataforma.pos); plataforma.quaternion.setFromUnitVectors(UP, p.plataforma.dir); }
    /* poleas y máquinas */
    stack.visible = imp === 'maquina'; if (stack.visible) { const st = p.stack || V(0, -.7); stack.position.set(st.x, 0, st.y); }
    torres.forEach(t => t.visible = false); vigas.forEach(t => t.visible = false); cable.forEach(c => c.visible = false); lazo.forEach(c => c.visible = false);
    const cb = /polea|cuerda/.test(imp) ? p.cable : imp === 'maquina' && p.cable && mov !== 'press' ? p.cable : null;
    if (cb) {
      const des = cb.lados ? cb.de : [cb.de];
      des.forEach((d, i) => {
        const tz = cb.torre ? cb.torre.y : d.z, tx = cb.torre ? cb.torre.x : d.x + (cb.lados ? Math.sign(d.x) * .06 : 0), alto = Math.max(d.y + .12, .5);
        torres[i].visible = true; torres[i].scale.y = alto; torres[i].position.set(tx, alto / 2, tz);
        if (cb.torre) { vigas[i].visible = true; entre(vigas[i], V(tx, d.y + .05, tz), V(d.x, d.y + .05, d.z), true); }
        const meta = cb.a === 'pie0' ? PI2[0] : cb.lados ? MN[cb.cruza ? 1 - i : i] : imp === 'cuerda' ? centro.clone().add(V(0, .1, 0)) : centro;
        entre(cable[i], d, meta, true); cable[i].visible = true;
      });
      if (imp === 'cuerda' && !cb.lados) { const nudo = centro.clone().add(V(0, .1, 0)); for (let i = 0; i < 2; i++) { entre(lazo[i], nudo, MN[i], true); lazo[i].visible = true; } }
    }
  }

  const zoom = op.zoom || 1.12;
  const movDe = id => id === 'festejo' ? 'festejo' : info(id).mov;
  function camara(id) {
    const [pp, t] = CAM[movDe(id)] || C_PIE;
    cam.position.set(t[0] + (pp[0] - t[0]) * zoom, t[1] + (pp[1] - t[1]) * zoom, t[2] + (pp[2] - t[2]) * zoom);
    cam.lookAt(...t);
  }
  function tam() {
    const w = canvas.clientWidth || 300, h = canvas.clientHeight || 300;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  new ResizeObserver(tam).observe(canvas);
  tam();

  /* Una repetición con movimiento EXAGERADO: sube con impulso y se pasa un poco
     (rebote), aguanta, baja y rebota abajo. */
  const backOut = x => { const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const e = x => x * x * (3 - 2 * x);
  const curva = t => {
    const c = t % 2.6;
    if (c < .75) return backOut(c / .75);
    if (c < 1.05) return 1;
    if (c < 2.1) return 1 - e((c - 1.05) / 1.05);
    const r = (c - 2.1) / .5;                       // rebote abajo
    return -Math.sin(r * Math.PI) * .08 * (1 - r);
  };
  let corre = false, t0 = 0, giro = 0, raf = 0, fiesta = 0;
  function cuadro(now) {
    if (!corre) return;
    const t = (now - t0) / 1000;
    if (fiesta) {
      const f = (now - fiesta) / 1000;
      if (f < 2.4) { camara('festejo'); pose('festejo', (f % .8) / .8); renderer.render(scene, cam); raf = requestAnimationFrame(cuadro); return; }
      fiesta = 0; camara(ejActual); t0 = now;
    }
    const inf = info(ejActual), cont = CONTINUO.includes(inf.mov);
    const s = cont ? (t * .9 * (inf.o.ritmo || 1)) % 1 : curva(t);
    bob = cont ? 0 : Math.sin(t * Math.PI * 2 / 2.6 * 2) * .015;
    pose(ejActual, cont ? s : Math.min(1.12, s));
    if (op.girar) {
      giro = Math.sin(t * .25) * .35;
      const [pp, tg] = CAM[movDe(ejActual)] || C_PIE;
      const v = V(pp[0] - tg[0], pp[1] - tg[1], pp[2] - tg[2]).multiplyScalar(zoom).applyAxisAngle(UP, giro);
      cam.position.set(tg[0] + v.x, tg[1] + v.y, tg[2] + v.z); cam.lookAt(...tg);
    }
    renderer.render(scene, cam);
    raf = requestAnimationFrame(cuadro);
  }

  return {
    poner(id) { ejActual = id; camara(ejActual); pose(ejActual, 0); renderer.render(scene, cam); },
    play() { if (corre) return; corre = true; t0 = performance.now(); raf = requestAnimationFrame(cuadro); },
    stop() { corre = false; cancelAnimationFrame(raf); },
    festejar() { fiesta = performance.now(); if (!corre) this.play(); },
    foto(id, s = .6) { bob = 0; camara(id); pose(id, s); renderer.render(scene, cam); return canvas.toDataURL('image/png'); },
    cuadroEn(id, s) { bob = 0; ejActual = id; camara(id); pose(id, s); renderer.render(scene, cam); }
  };
}
