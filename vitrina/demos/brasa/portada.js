// JC Motion · portada animada de Brasa Mayor (todo hecho con código: three.js + canvas)
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const $ = id => document.getElementById(id);
const TAU = Math.PI * 2, V2 = THREE.Vector2;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CARTA = (window.BM_CARTA && window.BM_CARTA.P) || [];
const fmt = n => '$' + Number(n).toLocaleString('es-CO');

/* ---------- los platos de la portada (salen de la carta) ---------- */
const SL = [
  { id: 'c1', w: 'PUNTA', cat: 'Cortes a la brasa', name: 'Punta de anca', line: 'Leña, sal gruesa y chimichurri de la casa.', c: '#e2621b', c2: '#8f300a', d: '#b8460f', dd: '#7a2606', dish: 'punta', ing: ['papa', 'perejil', 'aji', 'ajo', 'sal', 'papa'] },
  { id: 't1', w: 'BANDEJA', cat: 'Platos típicos', name: 'Bandeja paisa', line: 'Todo lo de la abuela, en un solo plato.', c: '#c9241c', c2: '#7a120d', d: '#9c1912', dd: '#690d08', dish: 'bandeja', ing: ['huevo', 'aguacate', 'frijol', 'chicharron', 'maduro', 'frijol'] },
  { id: 't2', w: 'AJIACO', cat: 'Platos típicos', name: 'Ajiaco santafereño', line: 'Guascas, tres papas y la crema al final.', c: '#4f8a2c', c2: '#24480f', d: '#376a1c', dd: '#22460e', dish: 'ajiaco', ing: ['mazorca', 'alcaparra', 'guasca', 'crema', 'papa', 'guasca'] },
  { id: 'c3', w: 'COSTILLAS', cat: 'Cortes a la brasa', name: 'Costillas BBQ', line: 'Ahumadas despacio, hasta que se sueltan del hueso.', c: '#7a3018', c2: '#3a130a', d: '#58200f', dd: '#3a1208', dish: 'costillas', ing: ['mazorca', 'romero', 'aji', 'ajo', 'sal', 'romero'] },
  { id: 'b1', w: 'LIMONADA', cat: 'Bebidas', name: 'Limonada de coco', line: 'Fría, cremosa y en vaso grande.', c: '#1f62b3', c2: '#0b2f66', d: '#174d8f', dd: '#0d3466', dish: 'limonada', ing: ['limon', 'coco', 'hielo', 'hierbabuena', 'limon', 'hielo'] },
];
SL.forEach(s => { const p = CARTA.find(x => x[0] === s.id); s.price = p ? p[4] : 0; if (p) s.full = p[2]; });

const stage = $('pmStage'), dripCv = $('pmDrip'), cv = $('pm3d');
let cur = -1, busy = false, timer = 0, paused = false, pauseUntil = 0, started = false;
const DUR = 4600;
// en modo grabación el tiempo lo mueve el que graba (window.__pmT) y se dibuja cuadro a cuadro
const NOW = () => (window.__pmT != null ? window.__pmT : performance.now());

/* ======================= 1. pintura que chorrea (canvas 2D) ======================= */
const dctx = dripCv.getContext('2d');
let DW = 0, DH = 0, DPR = Math.min(devicePixelRatio || 1, 2);
function sizeDrip() { const r = stage.getBoundingClientRect(); DW = r.width; DH = r.height; dripCv.width = Math.round(DW * DPR); dripCv.height = Math.round(DH * DPR); dctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function dripPlan() {
  const n = Math.max(9, Math.round(DW / 34));
  return { D: Array.from({ length: n }, (_, i) => ({ x: (i + .2 + Math.random() * .6) * DW / n, w: 10 + Math.random() * 22, L: DH * (.06 + Math.random() * .3), dl: Math.random() * .25 })),
    drops: Array.from({ length: 7 }, () => ({ x: Math.random() * DW, r: 3 + Math.random() * 6, dl: .35 + Math.random() * .3, v: 1.3 + Math.random() * .8 })) };
}
function drawDrip(t, s, P, layered) {
  const k = .09, e = ease(t), y = -DH * .35 + e * DH * 1.45;
  if (!layered) dctx.clearRect(0, 0, DW, DH);
  const pts = [];
  for (let x = -4; x <= DW + 4; x += 4) {
    let s2 = 1; // unión suave entre chorreones: queda gorda, como pintura
    for (const d of P.D) {
      const u = (x - d.x) / d.w; if (u * u >= 1) continue;
      const g = Math.max(0, Math.min(1, (t - d.dl) / (1 - d.dl)));
      s2 += Math.exp(k * d.L * Math.pow(g, .7) * Math.sqrt(1 - u * u));
    }
    pts.push([x, y + Math.log(s2) / k]);
  }
  dctx.beginPath(); dctx.moveTo(-4, -4);
  for (const q of pts) dctx.lineTo(q[0], q[1]);
  dctx.lineTo(DW + 4, -4); dctx.closePath();
  const gr = dctx.createLinearGradient(0, y - DH * .4, 0, y + DH * .3);
  gr.addColorStop(0, s.c); gr.addColorStop(1, s.d);
  dctx.fillStyle = gr; dctx.fill();
  dctx.save(); dctx.lineJoin = 'round';
  dctx.beginPath(); pts.forEach((q, i) => i ? dctx.lineTo(q[0], q[1] - 2) : dctx.moveTo(q[0], q[1] - 2));
  dctx.strokeStyle = s.dd; dctx.lineWidth = 4; dctx.globalAlpha = .55; dctx.stroke();
  dctx.beginPath(); pts.forEach((q, i) => i ? dctx.lineTo(q[0] - 3, q[1] - 9) : dctx.moveTo(q[0] - 3, q[1] - 9));
  dctx.strokeStyle = '#fff'; dctx.lineWidth = 2; dctx.globalAlpha = .22; dctx.stroke();
  dctx.restore();
  dctx.fillStyle = s.d;
  for (const d of P.drops) { const g = (t - d.dl) / (1 - d.dl); if (g <= 0) continue; const yy = y + DH * .25 + g * g * DH * d.v * .6; dctx.beginPath(); dctx.ellipse(d.x, yy, d.r, d.r * 1.35, 0, 0, TAU); dctx.fill(); }
}
/* ======================= 2. palabra gigante con relieve (dibujada en el mismo lienzo) ======================= */
const mctx = document.createElement('canvas').getContext('2d');
function fitWord(w) {
  mctx.font = '100px Anton, Impact, sans-serif';
  const wpx = mctx.measureText(w).width + 2 * (w.length - 1) + 16;
  return Math.round(Math.min(DW * .9 / wpx * 100, DH * .2, 230));
}
const backOut = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function drawWord(W0, now) {
  const s = W0.s, fs = W0.fs, el = now - W0.t0;
  dctx.font = fs + 'px Anton, Impact, sans-serif'; dctx.textBaseline = 'alphabetic';
  const ls = [...s.w], ws = ls.map(ch => dctx.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + fs * .02 * (ls.length - 1);
  const wt = (parseFloat(getComputedStyle(stage).getPropertyValue('--wt')) || 13) / 100;
  const base = wt * DH + fs * .84; let x = (DW - tot) / 2 - fs * .03; let anim = false;
  ls.forEach((ch, i) => {
    const p = Math.max(0, Math.min(1, (el - i * 55) / 950)); if (p < 1) anim = true; if (p <= 0) { x += ws[i] + fs * .02; return; }
    const e = backOut(p), sy = Math.max(.04, Math.min(1.08, e)), yo = -(1 - Math.min(1, e)) * fs * .7;
    dctx.save(); dctx.globalAlpha = Math.min(1, p * 3); dctx.translate(x, base + yo); dctx.scale(1, sy);
    const st = fs * .012;
    dctx.shadowColor = 'rgba(0,0,0,.35)'; dctx.shadowBlur = fs * .14; dctx.shadowOffsetY = fs * .1; dctx.fillStyle = s.dd; dctx.fillText(ch, st * 8, st * 8);
    dctx.shadowColor = 'transparent';
    for (let k = 7; k >= 1; k--) { dctx.fillStyle = k > 4 ? s.dd : s.d; dctx.fillText(ch, st * k, st * k); }
    dctx.fillStyle = '#fff6ea'; dctx.fillText(ch, 0, 0);
    dctx.restore(); x += ws[i] + fs * .02;
  });
  return anim;
}
// un solo lienzo: palabra de antes, pintura que chorrea encima y palabra nueva cayendo
let oldW = null, newW = null, dripJob = null, painting = false;
function paint(now) {
  now = NOW();
  dctx.clearRect(0, 0, DW, DH); let more = false;
  if (oldW && dripJob) drawWord(oldW, now + 1e5);
  if (dripJob) { const t = Math.min(1, (now - dripJob.T0) / 1150); drawDrip(t, dripJob.s, dripJob.P, true); if (t >= 1) { stage.style.setProperty('--c', dripJob.s.c); const d = dripJob.done; dripJob = null; oldW = null; d(); } else more = true; }
  if (newW && newW.t0 <= now + 1) { if (drawWord(newW, now)) more = true; } else if (newW) more = true;
  if (window.__pmT != null) { painting = false; return; }
  if (more) requestAnimationFrame(paint); else painting = false;
}
function kick() { if (!painting) { painting = true; requestAnimationFrame(paint); } }
function drip(s, done) {
  if (RM) { stage.style.setProperty('--c', s.c); done(); return; }
  dripJob = { s, P: dripPlan(), T0: NOW(), done }; kick();
}
function showWord(s, delay = 0) {
  const fs = fitWord(s.w); stage.style.setProperty('--fs', fs + 'px');
  if (newW && !oldW) oldW = newW;
  newW = { s, fs, t0: NOW() + delay }; kick();
}

/* ======================= 3. texto del plato ======================= */
const txt = $('pmTxt');
function showText(s, i) {
  txt.classList.add('fuera');
  setTimeout(() => {
    $('pmNum').textContent = String(i + 1).padStart(2, '0');
    $('pmCat').textContent = s.cat; $('pmName').textContent = s.name; $('pmLine').textContent = s.line;
    const b = $('pmAdd'); b.classList.remove('ok'); b.innerHTML = 'Pedir' + (s.price ? ' <b>' + fmt(s.price) + '</b>' : ' este plato');
    stage.style.setProperty('--c2', s.c2);
    txt.classList.remove('fuera');
  }, 260);
  [...$('pmDots').children].forEach((b, j) => { b.classList.toggle('on', j === i); b.classList.toggle('done', j < i); const k = b.firstChild; if (j === i) { k.style.animation = 'none'; void k.offsetWidth; k.style.animation = ''; } });
}

/* ======================= 4. escena 3D ======================= */
let R = null, scene, cam, board, boardRot = 0, boardTarget = 0, med, dishes = [], floats = [], slots = [], envT;
const clock = new THREE.Clock();
try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { R = null; cv.style.display = 'none'; }

const phys = o => new THREE.MeshPhysicalMaterial(Object.assign({ roughness: .5 }, o));
const mesh = (g, m, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); return k; };
const lathe = (pts, seg = 64, a0 = 0, al = TAU) => new THREE.LatheGeometry(pts.map(p => new V2(p[0], p[1])), seg, a0, al);
function tex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
function bumpy(g, amt, f = 4, s = 1) {
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * f + s) * Math.cos(v.z * f * 1.3 + s * 2) + .5 * Math.sin(v.y * f * 2.1 + v.x * 3 + s * 3);
    const l = v.length() || 1; v.multiplyScalar(1 + n * amt / l); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}
function planarUV(g, s) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / s + .5, p.getZ(i) / s + .5); uv.needsUpdate = true; return g; }
function bend(g, k, axis = 'x') { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i); if (axis === 'x') p.setY(i, b - k * a * a); else p.setX(i, a + k * b * b); } g.computeVertexNormals(); return g; }
const noiseDots = (x, w, h, n, cols, rmin, rmax) => { for (let i = 0; i < n; i++) { x.fillStyle = cols[i % cols.length]; x.globalAlpha = .25 + Math.random() * .6; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, rmin + Math.random() * (rmax - rmin), 0, TAU); x.fill(); } x.globalAlpha = 1; };

/* --- materiales compartidos --- */
const M = {};
function mats() {
  M.plato = phys({ color: 0xfbf7f0, roughness: .18, clearcoat: 1, clearcoatRoughness: .08 });
  M.filo = phys({ color: 0xe2621b, roughness: .3, clearcoat: 1 });
  M.papa = phys({ color: 0xf0bd3a, roughness: .42, clearcoat: .6, clearcoatRoughness: .3, map: tex(128, 128, (x, w, h) => { x.fillStyle = '#f2c246'; x.fillRect(0, 0, w, h); noiseDots(x, w, h, 70, ['#c8891e', '#ffe08a', '#a86d18'], 1, 4); }) });
  M.hoja = phys({ color: 0x3f8f2a, roughness: .45, clearcoat: .5, side: THREE.DoubleSide });
  M.hojaClara = phys({ color: 0x5cbd3c, roughness: .4, clearcoat: .6, side: THREE.DoubleSide });
  M.aji = phys({ color: 0xd31a12, roughness: .2, clearcoat: 1, clearcoatRoughness: .05 });
  M.tallo = phys({ color: 0x3d7a1f, roughness: .6 });
  M.ajo = phys({ color: 0xf5eee0, roughness: .45, sheen: .6, sheenColor: new THREE.Color(0xffffff) });
  M.sal = phys({ color: 0xffffff, roughness: .2, transparent: true, opacity: .85, clearcoat: 1 });
  M.clara = phys({ color: 0xfffdf8, roughness: .25, clearcoat: .8 });
  M.yema = phys({ color: 0xf7a10f, roughness: .15, clearcoat: 1, clearcoatRoughness: .05, emissive: 0x6a2c00, emissiveIntensity: .12 });
  M.aguaPiel = phys({ color: 0x1f3a12, roughness: .55, clearcoat: .4 });
  M.aguaPulpa = phys({ color: 0xd4dc6a, roughness: .35, clearcoat: .5, map: tex(256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h * .55, 10, w / 2, h * .55, w * .55); g.addColorStop(0, '#f4f0a0'); g.addColorStop(.7, '#cfe06a'); g.addColorStop(1, '#5d9a2a'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) });
  M.pepa = phys({ color: 0x7a4a24, roughness: .3, clearcoat: .8 });
  M.frijol = phys({ color: 0x6e1f17, roughness: .22, clearcoat: 1, clearcoatRoughness: .1 });
  M.piel = phys({ color: 0xb86d24, roughness: .35, clearcoat: .9, clearcoatRoughness: .2 });
  M.grasa = phys({ color: 0xf3e2c2, roughness: .45 });
  M.carneC = phys({ color: 0x8c4a2a, roughness: .55 });
  M.maduro = phys({ color: 0xc8741c, roughness: .25, clearcoat: 1, clearcoatRoughness: .15 });
  M.mazorca = phys({ roughness: .3, clearcoat: .7, map: tex(256, 256, (x, w, h) => { x.fillStyle = '#c79417'; x.fillRect(0, 0, w, h); const cw = w / 16, ch = h / 10; for (let i = 0; i < 16; i++) for (let j = 0; j < 10; j++) { const gx = i * cw + (j % 2) * cw / 2, gy = j * ch; const g = x.createRadialGradient(gx + cw * .4, gy + ch * .35, 1, gx + cw / 2, gy + ch / 2, cw * .7); g.addColorStop(0, '#fff3a6'); g.addColorStop(.5, '#f6cf3c'); g.addColorStop(1, '#d9a41c'); x.fillStyle = g; x.beginPath(); x.roundRect(gx + 1.5, gy + 1.5, cw - 3, ch - 3, 5); x.fill(); } }, [1, 1]) });
  M.tusa = phys({ color: 0xf2e7b8, roughness: .7 });
  M.alcaparra = phys({ color: 0x6c7d2a, roughness: .3, clearcoat: .8 });
  M.crema = phys({ color: 0xfffaf0, roughness: .2, clearcoat: .9, sheen: .4 });
  M.romero = phys({ color: 0x3f6a32, roughness: .5 });
  M.ramita = phys({ color: 0x6b4a2a, roughness: .7 });
  M.limonPiel = phys({ color: 0x3e9a1e, roughness: .3, clearcoat: .8 });
  M.limonCara = phys({ roughness: .25, clearcoat: .6, map: tex(256, 256, (x, w, h) => { x.fillStyle = '#3e9a1e'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2f6d8'; x.beginPath(); x.arc(128, 128, 118, 0, TAU); x.fill(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; const g = x.createRadialGradient(128, 128, 8, 128, 128, 108); g.addColorStop(0, '#e8f59a'); g.addColorStop(1, '#a8d84a'); x.fillStyle = g; x.beginPath(); x.moveTo(128 + Math.cos(a + .05) * 10, 128 + Math.sin(a + .05) * 10); x.arc(128, 128, 106, a + .07, a + TAU / 9 - .07); x.closePath(); x.fill(); } x.fillStyle = '#fbffe8'; x.beginPath(); x.arc(128, 128, 9, 0, TAU); x.fill(); }) });
  M.cocoPiel = phys({ roughness: .9, map: tex(256, 256, (x, w, h) => { x.fillStyle = '#5a3a1e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { x.strokeStyle = ['#7a5230', '#3a230f', '#8f6a3e'][i % 3]; x.globalAlpha = .5; x.lineWidth = 1 + Math.random() * 2; const yy = Math.random() * h; x.beginPath(); x.moveTo(Math.random() * w, yy); x.lineTo(Math.random() * w, yy + (Math.random() - .5) * 20); x.stroke(); } }) });
  M.cocoCarne = phys({ color: 0xfffdf6, roughness: .35, clearcoat: .4 });
  M.hielo = phys({ color: 0xe8f7ff, transparent: true, opacity: .55, roughness: .05, clearcoat: 1, envMapIntensity: 2.4, emissive: 0xbfe6ff, emissiveIntensity: .08 });
  M.vidrio = phys({ color: 0xffffff, transparent: true, opacity: .2, roughness: .03, metalness: .1, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 2.6, depthWrite: false, side: THREE.DoubleSide });
  M.limonada = phys({ color: 0xf1f3dd, roughness: .25, clearcoat: .6, transparent: true, opacity: .95 });
  M.pitillo = phys({ roughness: .3, clearcoat: 1, map: tex(64, 256, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ff5a1a'; x.fillRect(0, i * 16, w, 16); } }) });
  M.res = phys({ roughness: .45, clearcoat: .8, clearcoatRoughness: .3, map: tex(256, 256, (x, w, h) => { const g = x.createRadialGradient(128, 128, 20, 128, 128, 150); g.addColorStop(0, '#9a4524'); g.addColorStop(1, '#5c220e'); x.fillStyle = g; x.fillRect(0, 0, w, h); noiseDots(x, w, h, 160, ['#3a1408', '#b45a30', '#2a0e05'], 1, 4); x.save(); x.translate(128, 128); x.rotate(-.6); for (let i = -3; i <= 3; i++) { const gg = x.createLinearGradient(0, i * 34 - 8, 0, i * 34 + 8); gg.addColorStop(0, 'rgba(26,8,2,0)'); gg.addColorStop(.5, 'rgba(26,8,2,.95)'); gg.addColorStop(1, 'rgba(26,8,2,0)'); x.fillStyle = gg; x.fillRect(-200, i * 34 - 8, 400, 16); } x.restore(); }) });
  M.costilla = phys({ roughness: .3, clearcoat: 1, clearcoatRoughness: .18, map: tex(256, 256, (x, w, h) => { x.fillStyle = '#5a1c0b'; x.fillRect(0, 0, w, h); noiseDots(x, w, h, 200, ['#2a0b03', '#8a2e12', '#a8401c', '#1a0602'], 2, 7); }) });
  M.hueso = phys({ color: 0xf1e4c9, roughness: .5 });
  M.arepa = phys({ roughness: .55, map: tex(128, 128, (x, w, h) => { x.fillStyle = '#efcf86'; x.fillRect(0, 0, w, h); noiseDots(x, w, h, 40, ['#7a4a16', '#a8691f', '#fff0c0'], 2, 7); }) });
  M.arroz = phys({ roughness: .6, map: tex(256, 256, (x, w, h) => { x.fillStyle = '#f8f4ea'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = ['#ffffff', '#e9e1cf', '#fffaf0'][i % 3]; x.save(); x.translate(Math.random() * w, Math.random() * h); x.rotate(Math.random() * TAU); x.beginPath(); x.ellipse(0, 0, 4, 1.6, 0, 0, TAU); x.fill(); x.restore(); } }) });
  M.molida = phys({ color: 0x6a3519, roughness: .7 });
  M.chorizo = phys({ color: 0x9a2c1a, roughness: .25, clearcoat: 1 });
  M.barro = phys({ roughness: .6, map: tex(128, 128, (x, w, h) => { x.fillStyle = '#a24a24'; x.fillRect(0, 0, w, h); noiseDots(x, w, h, 120, ['#7a3216', '#c0663a', '#5a220c'], 1, 3); }) });
  M.ajiacoSopa = phys({ roughness: .2, clearcoat: .7, map: tex(256, 256, (x, w, h) => { x.fillStyle = '#e8c04e'; x.fillRect(0, 0, w, h); noiseDots(x, w, h, 26, ['#f6e3a0', '#fbefc4'], 10, 22); for (let i = 0; i < 60; i++) { x.strokeStyle = '#fff2d6'; x.globalAlpha = .7; x.lineWidth = 3; const xx = Math.random() * w, yy = Math.random() * h; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + (Math.random() - .5) * 26, yy + (Math.random() - .5) * 10); x.stroke(); } x.globalAlpha = 1; noiseDots(x, w, h, 90, ['#3e7a1c', '#2d5a12'], 1.5, 3); }) });
  M.chimi = phys({ color: 0x2f6b1a, roughness: .35, clearcoat: .8, map: tex(64, 64, (x, w, h) => { x.fillStyle = '#3a7a20'; x.fillRect(0, 0, w, h); noiseDots(x, w, h, 60, ['#1f4a0f', '#c23a12', '#7fae3a'], 1, 3); }) });
  M.cuenco = phys({ color: 0x2a1a12, roughness: .35, clearcoat: .8 });
  M.sombra = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.6, 'rgba(0,0,0,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) });
}
const sombra = (r, y = .003) => { const m = mesh(new THREE.PlaneGeometry(r * 2, r * 2), M.sombra, 0, y, 0); m.rotation.x = -Math.PI / 2; m.renderOrder = -1; return m; };

/* --- ingredientes --- */
function hojaG(len = .5, wid = .22, serr = 0) {
  const s = new THREE.Shape(); s.moveTo(0, 0);
  const n = 14; const pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(t * Math.PI) * wid * (1 - .3 * t) * (serr && i % 2 ? .82 : 1); pts.push([t * len, w]); }
  pts.forEach(p => s.lineTo(p[0], p[1])); for (let i = n; i >= 0; i--) s.lineTo(pts[i][0], -pts[i][1]);
  const g = new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 1 });
  g.translate(-len / 2, 0, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, p.getZ(i) + .18 * (x * x) - .25 * Math.abs(y)); }
  g.computeVertexNormals(); return g;
}
const ING = {
  papa: () => mesh(bumpy(new THREE.SphereGeometry(.26, 32, 20).scale(1, .85, .9), .025, 7, Math.random() * 9), M.papa),
  perejil: () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const h = mesh(hojaG(.42, .2, 1), M.hoja); h.rotation.set(.3, i * 2.1, .4 * i); g.add(h); } return g; },
  guasca: () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const h = mesh(hojaG(.3, .12, 0), M.hojaClara); h.rotation.set(.2, i * 2.1, .2); h.position.x = Math.cos(i * 2.1) * .12; g.add(h); } return g; },
  hierbabuena: () => { const g = new THREE.Group(); for (let i = 0; i < 2; i++) { const h = mesh(hojaG(.55, .26, 1), M.hojaClara); h.rotation.set(.4, i * 2.6, .3); g.add(h); } return g; },
  aji: () => { const g = new THREE.Group(); const b = lathe([[0, -.42], [.05, -.36], [.1, -.2], [.12, 0], [.12, .2], [.08, .26], [0, .27]], 24); bend(b, .9, 'y'); g.add(mesh(b, M.aji)); const t = mesh(new THREE.CylinderGeometry(.025, .03, .16, 8), M.tallo, 0, .33, 0); t.rotation.z = .4; g.add(t); return g; },
  ajo: () => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = t * Math.PI; pts.push([Math.sin(a) * .26 * (1 - .35 * t * t), -Math.cos(a) * .24 + (t > .85 ? (t - .85) * .7 : 0)]); } const g = lathe(pts, 48); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + .07 * Math.cos(a * 8); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return mesh(g, M.ajo); },
  sal: () => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const c = mesh(new RoundedBoxGeometry(.09, .09, .09, 2, .015), M.sal, (Math.random() - .5) * .35, (Math.random() - .5) * .35, (Math.random() - .5) * .2); c.rotation.set(Math.random() * 3, Math.random() * 3, 0); g.add(c); } return g; },
  huevo: () => { const s = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = .32 * (1 + .1 * Math.sin(a * 3 + 1) + .06 * Math.sin(a * 7)); i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const g = new THREE.Group(); const cg = new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 3 }); const c = mesh(cg, M.clara); c.rotation.x = -Math.PI / 2; g.add(c); const y = mesh(new THREE.SphereGeometry(.13, 32, 16, 0, TAU, 0, Math.PI / 2).scale(1, .6, 1), M.yema, .04, .05, -.02); g.add(y); return g; },
  aguacate: () => { const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20, a = t * Math.PI; pts.push([Math.max(.001, Math.sin(a) * (.2 + .12 * (1 - t))), -Math.cos(a) * .4 + .05]); } const g = new THREE.Group(); g.add(mesh(lathe(pts, 32, 0, Math.PI), M.aguaPiel)); const sh = new THREE.Shape(); pts.forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])); for (let i = pts.length - 1; i >= 0; i--) sh.lineTo(-pts[i][0], pts[i][1]); const f = new THREE.ShapeGeometry(sh, 24); const uv = f.attributes.uv, pp = f.attributes.position; for (let i = 0; i < pp.count; i++) uv.setXY(i, pp.getX(i) / .7 + .5, (pp.getY(i) + .4) / .9); const face = mesh(f, M.aguaPulpa); face.rotation.y = -Math.PI / 2; g.add(face); g.add(mesh(new THREE.SphereGeometry(.12, 24, 16), M.pepa, -.02, -.12, 0)); const w = new THREE.Group(); g.rotation.y = Math.PI / 2; w.add(g); return w; },
  frijol: () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(.09, 20, 12).scale(1.5, .9, 1), M.frijol, (i - 1) * .2, Math.sin(i * 2) * .08, Math.cos(i) * .06); b.rotation.set(i, i * 2, 0); g.add(b); } return g; },
  chicharron: () => { const g = new THREE.Group(); const sk = bumpy(new RoundedBoxGeometry(.7, .14, .3, 3, .06), .02, 14, 2); bend(sk, .5); g.add(mesh(sk, M.piel, 0, .14, 0)); const fa = new RoundedBoxGeometry(.66, .1, .28, 2, .03); bend(fa, .5); g.add(mesh(fa, M.grasa, 0, .03, 0)); const me = new RoundedBoxGeometry(.64, .12, .27, 2, .04); bend(me, .5); g.add(mesh(me, M.carneC, 0, -.07, 0)); return g; },
  maduro: () => { const m = mesh(new THREE.CapsuleGeometry(.12, .5, 8, 16).scale(1, 1, .45), M.maduro); m.rotation.z = Math.PI / 2; const g = new THREE.Group(); g.add(m); return g; },
  mazorca: () => { const g = new THREE.Group(); const c = bumpy(new THREE.CylinderGeometry(.2, .19, .5, 32, 8), .012, 30, 1); g.add(mesh(c, M.mazorca)); const tc = mesh(new THREE.CircleGeometry(.07, 16), M.tusa, 0, .252, 0); tc.rotation.x = -Math.PI / 2; g.add(tc); return g; },
  alcaparra: () => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) g.add(mesh(new THREE.SphereGeometry(.055, 14, 10), M.alcaparra, Math.cos(i * 1.3) * .14, Math.sin(i * 2.1) * .1, Math.sin(i * 1.3) * .1)); return g; },
  crema: () => { const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push([.26 * Math.pow(1 - t, .7) * (1 + .08 * Math.sin(t * 18)), t * .32]); } return mesh(lathe(pts, 40), M.crema); },
  romero: () => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(.014, .018, .8, 6), M.ramita)); for (let i = 0; i < 18; i++) { const n = mesh(new THREE.CapsuleGeometry(.018, .14, 3, 6), M.romero, 0, -.34 + i * .04, 0); n.rotation.set(0, i * 2.4, (i % 2 ? 1 : -1) * 1.1); n.translateY(.06); g.add(n); } return g; },
  limon: () => { const g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(.26, 32, 16, 0, TAU, 0, Math.PI / 2), M.limonPiel)); const f = mesh(new THREE.CircleGeometry(.255, 40), M.limonCara, 0, .001, 0); f.rotation.x = Math.PI / 2; g.add(f); g.rotation.x = Math.PI; return g; },
  coco: () => { const g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(.34, 32, 16, 0, TAU, 0, Math.PI / 2), M.cocoPiel)); const r = mesh(new THREE.RingGeometry(.24, .335, 40), M.cocoCarne, 0, .002, 0); r.rotation.x = -Math.PI / 2; g.add(r); const ins = mesh(new THREE.SphereGeometry(.24, 32, 12, 0, TAU, 0, Math.PI / 2), phys({ color: 0xfff8ea, side: THREE.BackSide, roughness: .4 })); g.add(ins); g.rotation.x = Math.PI * .85; return g; },
  hielo: () => { const m = mesh(new RoundedBoxGeometry(.32, .32, .32, 3, .06), M.hielo); return m; },
};

/* --- platos sobre la tabla --- */
function plato(r = 1) { const g = new THREE.Group(); const pr = [[0, 0], [.6, 0], [.64, .02], [.68, .05], [.86, .1], [1, .16], [1.04, .17], [1.02, .14], [.86, .08], [.66, .045], [0, .045]].map(p => [p[0] * r, p[1] * r]); g.add(mesh(lathe(pr, 72), M.plato)); const f = mesh(new THREE.TorusGeometry(.94 * r, .012, 6, 72), M.filo, 0, .145 * r, 0); f.rotation.x = Math.PI / 2; g.add(f); g.add(sombra(r * 1.15, -.01)); return g; }
const DISH = {
  punta() {
    const g = plato(); const r = bumpy(new THREE.SphereGeometry(.5, 48, 24).scale(1.15, .32, .78), .02, 6, 3); planarUV(r, 1.2);
    const c = mesh(r, M.res, -.08, .18, -.05); c.rotation.y = -.25; g.add(c);
    const fat = bend(new THREE.CapsuleGeometry(.05, .8, 4, 12), 0); const fm = mesh(fat, M.grasa, -.05, .19, -.42); fm.rotation.set(0, -.25, Math.PI / 2); g.add(fm);
    [[.5, .12, .35], [.62, .12, .05], [.42, .12, .55], [.3, .11, .62]].forEach(p => g.add(mesh(bumpy(new THREE.SphereGeometry(.11, 20, 14), .01, 9, p[0] * 9), M.papa, ...p)));
    const a = mesh(new THREE.CylinderGeometry(.27, .27, .07, 32), M.arepa, -.5, .1, .5); g.add(a);
    const b = mesh(lathe([[0, 0], [.16, 0], [.2, .14], [.18, .14], [.14, .03], [0, .03]], 32), M.cuenco, .55, .05, -.45); g.add(b); g.add(mesh(new THREE.CircleGeometry(.17, 24).rotateX(-Math.PI / 2), M.chimi, .55, .17, -.45));
    return g;
  },
  bandeja() {
    const g = plato(1.06);
    const ar = bumpy(new THREE.SphereGeometry(.38, 40, 20, 0, TAU, 0, Math.PI / 2).scale(1, .62, 1), .012, 18, 2); planarUV(ar, .8); g.add(mesh(ar, M.arroz, -.22, .05, .12));
    const h = ING.huevo(); h.scale.setScalar(.85); h.position.set(-.22, .27, .12); h.rotation.set(-.15, 0, 0); g.add(h);
    const cb = mesh(lathe([[0, 0], [.2, 0], [.27, .2], [.25, .2], [.18, .03], [0, .03]], 32), M.barro, .42, .05, -.38); g.add(cb);
    g.add(mesh(bumpy(new THREE.SphereGeometry(.24, 24, 12, 0, TAU, 0, Math.PI / 2).scale(1, .3, 1), .01, 20, 1), M.frijol, .42, .2, -.38));
    const ch = ING.chicharron(); ch.scale.setScalar(.75); ch.position.set(.42, .18, .3); ch.rotation.y = -.6; g.add(ch);
    const md = ING.maduro(); md.scale.setScalar(.85); md.position.set(-.15, .12, .62); md.rotation.y = .3; g.add(md);
    const ag = ING.aguacate(); ag.scale.setScalar(.55); ag.position.set(-.62, .14, -.32); ag.rotation.set(-Math.PI / 2 + .3, 0, .6); g.add(ag);
    g.add(mesh(bumpy(new THREE.SphereGeometry(.22, 24, 12, 0, TAU, 0, Math.PI / 2).scale(1.2, .35, 1), .025, 22, 4), M.molida, .02, .06, -.55));
    const cz = mesh(new THREE.CapsuleGeometry(.08, .22, 6, 12), M.chorizo, .68, .12, -.02); cz.rotation.set(Math.PI / 2, 0, .4); g.add(cz);
    return g;
  },
  ajiaco() {
    const g = plato(); const b = mesh(lathe([[0, 0], [.42, 0], [.6, .3], [.66, .44], [.62, .45], [.55, .32], [.4, .06], [0, .06]], 56), M.barro, 0, .05, 0); g.add(b);
    const s = mesh(new THREE.CircleGeometry(.6, 48).rotateX(-Math.PI / 2), M.ajiacoSopa, 0, .4, 0); g.add(s);
    const mz = ING.mazorca(); mz.scale.setScalar(.75); mz.position.set(.18, .45, .05); mz.rotation.set(.3, 0, 1.1); g.add(mz);
    const cr = ING.crema(); cr.scale.setScalar(.6); cr.position.set(-.18, .4, .12); g.add(cr);
    const al = ING.alcaparra(); al.scale.setScalar(.8); al.position.set(-.12, .43, -.25); g.add(al);
    const gu = ING.guasca(); gu.scale.setScalar(.7); gu.position.set(.1, .44, -.28); g.add(gu);
    const ag = ING.aguacate(); ag.scale.setScalar(.45); ag.position.set(.72, .14, .45); ag.rotation.set(-Math.PI / 2 + .25, 0, -.5); g.add(ag);
    return g;
  },
  costillas() {
    const g = plato(); const rk = new THREE.Group();
    const body = bumpy(new RoundedBoxGeometry(1.15, .26, .62, 4, .12), .025, 8, 5); planarUV(body, 1.2); bend(body, .12); rk.add(mesh(body, M.costilla, 0, .2, 0));
    for (let i = 0; i < 5; i++) { const b = mesh(new THREE.CapsuleGeometry(.04, .78, 4, 10), M.hueso, -.44 + i * .22, .2, 0); b.rotation.x = Math.PI / 2; rk.add(b); }
    rk.rotation.y = .35; rk.position.set(-.05, 0, -.08); g.add(rk);
    const mz = ING.mazorca(); mz.scale.setScalar(.7); mz.position.set(.5, .2, .58); mz.rotation.set(Math.PI / 2, 0, .9); g.add(mz);
    [[-.55, .13, .55], [-.35, .12, .7]].forEach(p => g.add(mesh(bumpy(new THREE.SphereGeometry(.12, 20, 14), .012, 9, 3), M.papa, ...p)));
    return g;
  },
  limonada() {
    const g = new THREE.Group(); const co = mesh(new THREE.CylinderGeometry(.62, .62, .06, 48), M.arepa, 0, .03, 0); co.material = phys({ color: 0x6b3b1c, roughness: .5, clearcoat: .5 }); g.add(co); g.add(sombra(.8, -.01));
    const gl = new THREE.Group(); gl.position.y = .06;
    gl.add(mesh(lathe([[0, 0], [.34, 0], [.36, .03], [.44, 1.45], [.455, 1.46]], 48), M.vidrio));
    const lq = mesh(lathe([[0, .04], [.32, .04], [.41, 1.2], [0, 1.2]], 48), M.limonada); gl.add(lq);
    const fo = mesh(new THREE.CircleGeometry(.41, 40).rotateX(-Math.PI / 2), phys({ color: 0xfffff6, roughness: .6 }), 0, 1.205, 0); gl.add(fo);
    [[.12, 1.18, .08], [-.15, 1.16, -.05]].forEach(p => { const h = ING.hielo(); h.scale.setScalar(.6); h.position.set(...p); h.rotation.set(.4, p[0] * 5, .2); gl.add(h); });
    const pi = mesh(new THREE.CylinderGeometry(.035, .035, 1.7, 12), M.pitillo, .12, 1.25, -.05); pi.rotation.z = -.28; gl.add(pi);
    const ld = new THREE.Group(); const disk = mesh(new THREE.CylinderGeometry(.24, .24, .05, 40), [M.limonPiel, M.limonCara, M.limonCara]); disk.rotation.x = Math.PI / 2; ld.add(disk); ld.position.set(-.36, 1.42, .1); ld.rotation.y = .9; gl.add(ld);
    g.add(gl); g.scale.setScalar(1.05); return g;
  },
};

function boardMesh() {
  const g = new THREE.Group();
  const top = tex(1024, 1024, (x, w, h) => {
    const cx = w / 2; const gr = x.createRadialGradient(cx, cx, 0, cx, cx, cx); gr.addColorStop(0, '#c98a4e'); gr.addColorStop(.85, '#a8642f'); gr.addColorStop(1, '#6a3514'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { x.strokeStyle = i % 3 ? 'rgba(90,40,12,.22)' : 'rgba(255,220,170,.12)'; x.lineWidth = 1 + Math.random() * 3; x.beginPath(); const r = 8 + i * 7 + Math.random() * 4; for (let a = 0; a <= 64; a++) { const t = a / 64 * TAU, rr = r * (1 + .025 * Math.sin(t * 5 + i) + .015 * Math.sin(t * 13)); a ? x.lineTo(cx + Math.cos(t) * rr, cx + Math.sin(t) * rr) : x.moveTo(cx + Math.cos(t) * rr, cx + Math.sin(t) * rr); } x.stroke(); }
    x.strokeStyle = 'rgba(40,16,4,.5)'; x.lineWidth = 10; x.beginPath(); x.arc(cx, cx, cx - 8, 0, TAU); x.stroke();
  });
  const side = tex(512, 64, (x, w, h) => { x.fillStyle = '#7a3f18'; x.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { x.strokeStyle = ['rgba(40,16,4,.35)', 'rgba(220,160,100,.18)'][i % 2]; x.lineWidth = 1 + Math.random() * 2; const xx = Math.random() * w; x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx + (Math.random() - .5) * 8, h); x.stroke(); } }, [6, 1]);
  const wm = phys({ map: side, roughness: .45, clearcoat: .7, clearcoatRoughness: .25 }), tm = phys({ map: top, roughness: .4, clearcoat: .8, clearcoatRoughness: .2 });
  const cyl = new THREE.CylinderGeometry(3.1, 3.05, .26, 120); g.add(mesh(cyl, [wm, tm, wm], 0, -.13, 0));
  g.add(mesh(new THREE.CylinderGeometry(2.2, 2.4, .3, 64), phys({ color: 0x1c120c, roughness: .4, clearcoat: .6 }), 0, -.41, 0));
  return g;
}
function medallon() {
  const t = tex(1024, 1024, (x, w, h) => {
    const c = w / 2; x.fillStyle = '#f7eedd'; x.beginPath(); x.arc(c, c, c, 0, TAU); x.fill();
    const ink = '#2a1810', fire = '#e2621b';
    x.strokeStyle = ink; x.lineWidth = 14; x.beginPath(); x.arc(c, c, c - 40, 0, TAU); x.stroke();
    x.lineWidth = 5; x.beginPath(); x.arc(c, c, c - 62, 0, TAU); x.stroke();
    for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; x.fillStyle = i % 2 ? fire : ink; x.beginPath(); x.arc(c + Math.cos(a) * (c - 88), c + Math.sin(a) * (c - 88), 11, 0, TAU); x.fill(); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; x.save(); x.translate(c, c); x.rotate(a); x.fillStyle = ink; x.beginPath(); x.moveTo(0, -120); x.quadraticCurveTo(52, -250, 0, -380); x.quadraticCurveTo(-52, -250, 0, -120); x.fill(); x.fillStyle = '#f7eedd'; x.beginPath(); x.moveTo(0, -165); x.quadraticCurveTo(22, -250, 0, -330); x.quadraticCurveTo(-22, -250, 0, -165); x.fill(); x.fillStyle = fire; x.beginPath(); x.arc(0, -400, 13, 0, TAU); x.fill(); x.restore(); }
    x.fillStyle = ink; x.beginPath(); x.arc(c, c, 100, 0, TAU); x.fill(); x.fillStyle = fire; x.beginPath(); x.arc(c, c, 62, 0, TAU); x.fill();
    x.fillStyle = '#f7eedd'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; x.beginPath(); x.arc(c + Math.cos(a) * 82, c + Math.sin(a) * 82, 7, 0, TAU); x.fill(); }
  });
  const pr = [[0, .1], [2.2, .1], [2.5, .05], [2.75, .22], [2.8, .2], [2.6, 0], [0, 0]];
  const g = lathe(pr, 96); const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 5.6 + .5, p.getZ(i) / 5.6 + .5);
  const m = mesh(g, phys({ map: t, roughness: .22, clearcoat: 1, clearcoatRoughness: .1 })); m.rotation.x = Math.PI / 2;
  const grp = new THREE.Group(); grp.add(m); return grp;
}

function build() {
  if (!R) return;
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(R); envT = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environment = envT; scene.environmentIntensity = .9;
  cam = new THREE.PerspectiveCamera(34, 1, .1, 100);
  const key = new THREE.DirectionalLight(0xfff0dc, 2.2); key.position.set(-4, 8, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc28a, 1.2); rim.position.set(5, 3, -6); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0x3a1a0c, .6));
  mats();
  med = medallon(); scene.add(med);
  board = new THREE.Group(); board.add(boardMesh()); scene.add(board);
  const sh = sombra(4.2, -.58); sh.scale.set(1.15, 1, 1); scene.add(sh);
  SL.forEach((s, i) => { const d = DISH[s.dish](); const a = i / SL.length * TAU, rr = 1.95; const holder = new THREE.Group(); holder.position.set(Math.sin(a) * rr, 0, Math.cos(a) * rr); holder.rotation.y = a; holder.add(d); holder.userData = { lift: 0 }; board.add(holder); dishes.push(holder); });
  board.position.y = -3; board.scale.setScalar(.6);
  resize();
}

/* --- encuadre: la tabla llena el ancho en celular; en computador va a la derecha --- */
const tmpV = new THREE.Vector3();
let camBase = new THREE.Vector3(), lookY = .4, medTopNdc = .25, portrait = true;
function ndcToPlane(nx, ny, z) { tmpV.set(nx, ny, .5).unproject(cam); const dir = tmpV.sub(cam.position).normalize(); const t = (z - cam.position.z) / dir.z; return cam.position.clone().add(dir.multiplyScalar(t)); }
function resize() {
  sizeDrip();
  if (!R) return;
  const W = DW, H = DH; R.setSize(W, H, false); cam.aspect = W / H;
  portrait = W / H < .9;
  const elev = .62; // radianes sobre la mesa
  const wordTop = parseFloat(getComputedStyle(stage).getPropertyValue('--wt')) / 100 || .13;
  const fs = parseFloat(stage.style.getPropertyValue('--fs')) || 120;
  let tgt, dist, offX = 0;
  if (portrait) { cam.fov = 38; const hf = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect); dist = 2.6 / Math.tan(hf); tgt = .53; }
  else { cam.fov = 30; dist = 15; tgt = .56; offX = -W * .16; }
  camBase.set(0, Math.sin(elev) * dist, Math.cos(elev) * dist); lookY = 0;
  cam.clearViewOffset(); cam.position.copy(camBase); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const o = new THREE.Vector3(0, 0, 0).project(cam); const py = (1 - o.y) / 2 * H;
  cam.setViewOffset(W, H, offX, py - tgt * H, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // medallón: asoma detrás de la tabla y tapa la parte baja de la palabra
  const topPx = wordTop * H + fs * .66; const ny = 1 - 2 * topPx / H;
  const z = -3.5; const pt = ndcToPlane(portrait ? 0 : .3, ny, z);
  const mr = Math.max(1.6, Math.min(portrait ? 2.3 : 2.7, (pt.y + .7) / 2)); med.scale.setScalar(mr / 2.8); med.position.set(pt.x, pt.y - mr, z);
  // lugares de los ingredientes alrededor de la palabra
  const S = portrait
    ? [[-.72, .5, .4], [.74, .56, .2], [-.8, .06, 1.4], [.8, .1, 1.6], [.42, .82, -1], [-.38, .84, -.8]]
    : [[-.52, .42, .4], [.56, .55, .2], [.92, .2, 1.4], [.4, -.08, 1.6], [.78, .86, -1], [-.75, .82, -.8]];
  slots = S.map(([x, y, z]) => ({ p: ndcToPlane(x, y, z), s: (portrait ? 1.55 : 1.6) * (1 + z * .08) }));
  floats.forEach((f, i) => { const sl = slots[i % slots.length]; f.userData.home = sl.p; });
}

/* --- ingredientes flotando --- */
function swapFloats(s) {
  floats.forEach(f => { f.userData.out = NOW(); });
  const now = NOW();
  s.ing.forEach((k, i) => {
    const o = ING[k](); const g = new THREE.Group(); g.add(o); const sl = slots[i % slots.length];
    g.userData = { home: sl.p, base: (i === 4 || i === 5 ? .7 : 1) * sl.s * (k === 'sal' ? 1.4 : 1), born: now + 280 + i * 70, ax: new THREE.Vector3(Math.random() - .5, 1, Math.random() - .5).normalize(), sp: .4 + Math.random() * .5, ph: Math.random() * TAU };
    g.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); g.scale.setScalar(.001); g.position.copy(sl.p);
    scene.add(g); floats.push(g);
  });
}
const elastic = t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (TAU / 3)) + 1;

let visible = true, scrollP = 0, intro0 = 0;
let lastNow = 0;
function loop() {
  if (window.__pmT == null) requestAnimationFrame(loop);
  if (!R || !visible || document.hidden) return;
  const now = NOW(); const dt = Math.min(Math.max(0, (now - (lastNow || now)) / 1000), .05), t = now / 1000; lastNow = now;
  // tabla: gira al plato elegido + vaivén + giro al bajar
  boardRot += (boardTarget - boardRot) * Math.min(1, dt * 4.2);
  const ip = intro0 ? Math.min(1, (now - intro0) / 1400) : 0, ie = 1 - Math.pow(1 - ip, 3);
  board.position.y = -3 * (1 - ie) + Math.sin(t * 1.3) * .03; board.scale.setScalar(.6 + .4 * ie);
  board.rotation.y = boardRot + (1 - ie) * 2.4 + Math.sin(t * .5) * .05 + scrollP * 1.6;
  dishes.forEach((d, i) => { const on = i === cur; d.userData.lift += ((on ? 1 : 0) - d.userData.lift) * Math.min(1, dt * 5); const l = d.userData.lift; d.position.y = l * .16; d.scale.setScalar(1 + l * .14); });
  med.rotation.z = t * .06; med.children[0].rotation.y = 0;
  // cámara sube al bajar la página ("todo gira")
  cam.position.set(camBase.x, camBase.y + scrollP * 5, camBase.z - scrollP * 3); cam.lookAt(0, lookY, 0);
  // ingredientes
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i], u = f.userData;
    if (u.out) { const k = Math.min(1, (now - u.out) / 450); f.scale.setScalar(Math.max(.001, u.base * (1 - k))); f.position.y += dt * 4 * k; f.rotation.y += dt * 6; if (k >= 1) { scene.remove(f); floats.splice(i, 1); f.traverse(o => o.geometry && o.geometry.dispose()); } continue; }
    const k = Math.max(0, (now - u.born) / 900); f.scale.setScalar(Math.max(.001, u.base * elastic(Math.min(1, k))));
    f.position.set(u.home.x, u.home.y + Math.sin(t * u.sp * 2 + u.ph) * .12 + scrollP * 2.5 * (u.home.z + 2) * .3, u.home.z);
    f.rotateOnAxis(u.ax, dt * u.sp);
  }
  R.render(scene, cam);
}

/* ======================= 5. cambio de plato ======================= */
function go(i, user) {
  if (busy || i === cur) return; busy = true;
  const prev = cur, s = SL[i]; const n = SL.length;
  const steps = prev < 0 ? 0 : ((i - prev) % n + n) % n;
  cur = i; boardTarget -= steps * TAU / n;
  if (user) { pauseUntil = Math.max(pauseUntil, NOW() + 9000); }
  if (R) swapFloats(s);
  showText(s, i);
  if (prev < 0) { stage.style.setProperty('--c', s.c); showWord(s); busy = false; }
  else { showWord(s, 430); drip(s, () => { busy = false; }); }
  stage.style.setProperty('--c2', s.c2);
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = s.c;
  schedule();
}
function schedule() { clearTimeout(timer); if (RM) return; timer = setTimeout(tick, DUR); }
function tick() { if (paused || NOW() < pauseUntil) { timer = setTimeout(tick, 600); return; } go((cur + 1) % SL.length); }

/* ======================= 6. montaje ======================= */
$('pmDots').innerHTML = SL.map((s, i) => `<button aria-label="Ver ${s.name}"><i></i></button>`).join('');
$('pmDots').style.setProperty('--dur', DUR + 'ms');
[...$('pmDots').children].forEach((b, i) => b.onclick = () => go(i, true));
$('pmAdd').onclick = () => {
  const s = SL[Math.max(0, cur)]; const btn = document.querySelector(`#menu .qty[data-id="${s.id}"] button[data-a="${s.id}"]`);
  if (!btn) { document.querySelector('.mode')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  const before = btn.closest('.prod').classList.contains('out');
  btn.click(); pauseUntil = NOW() + 9000;
  if (!before) { const b = $('pmAdd'); b.classList.add('ok'); b.textContent = '✓ Agregado'; }
};
$('pmVer').onclick = e => { e.preventDefault(); const t = document.querySelector('.mode') || $('menu'); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
// deslizar con el dedo para cambiar de plato
let sx = 0, sy = 0;
stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
stage.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4 && !e.target.closest('button,a')) go((cur + (dx < 0 ? 1 : SL.length - 1)) % SL.length, true); }, { passive: true });
new IntersectionObserver(es => { visible = es[0].isIntersecting; paused = !visible; $('pmDots').classList.toggle('pausa', !visible); }).observe(stage);
addEventListener('scroll', () => { const h = stage.offsetHeight; scrollP = Math.max(0, Math.min(1, scrollY / h)); dripCv.style.transform = scrollP ? `translateY(${-scrollP * 22}%)` : ''; }, { passive: true });
let rzT = 0; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { resize(); if (newW) { newW.fs = fitWord(newW.s.w); stage.style.setProperty('--fs', newW.fs + 'px'); newW.t0 = -1e6; resize(); kick(); } }, 150); });

// sección "cinco platos"
const mz = $('mz'); if (mz) { mz.querySelectorAll('span').forEach(sp => { let k = 0; sp.innerHTML = [...sp.textContent].map(ch => ch === ' ' ? ' ' : `<b style="--i:${k++}">${ch}</b>`).join(''); }); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { mz.classList.add('si'); o.disconnect(); } }, { threshold: .3 }).observe(mz); }
const mc = $('mchips'); if (mc) {
  mc.innerHTML = SL.map((s, i) => `<button data-pm="${i}" style="--k:${s.c};--k2:${s.c2}">${s.name}<small>${s.cat}</small><em>${s.price ? fmt(s.price) : ''}</em></button>`).join('');
  mc.onclick = e => { const b = e.target.closest('[data-pm]'); if (!b) return; const s = SL[+b.dataset.pm]; const p = document.querySelector(`#menu [data-prod="${s.id}"]`); if (p) { p.scrollIntoView({ behavior: 'smooth', block: 'center' }); p.classList.remove('pm-luz'); void p.offsetWidth; p.classList.add('pm-luz'); } };
}

document.querySelectorAll('#hero > .smoke, #hero > .ember').forEach(e => stage.appendChild(e));
sizeDrip();
const fontsOk = document.fonts && document.fonts.load ? document.fonts.load('100px Anton') : Promise.resolve();
try { build(); } catch (e) { console.error(e); R = null; cv.style.display = 'none'; }
requestAnimationFrame(loop);
// arranca cuando se va la intro de la carta
function waitIntro() { // espera a que se vaya la intro y, si sale, la ventana del nombre de la mesa
  return new Promise(r => { let gone = 0; const iv = setInterval(() => { if ($('intro')) return; gone = gone || NOW(); if (NOW() - gone < 250) return; if (document.getElementById('cxName')) return; const ss = $('setupSheet'); if (ss && !ss.classList.contains('hide')) return; clearInterval(iv); r(); }, 80); });
}
Promise.all([fontsOk.catch(() => 0), waitIntro()]).then(() => { if (R) resize(); intro0 = NOW(); started = true; go(0); });
window.PM = { go, get cur() { return cur; }, hold() { pauseUntil = 1e12; }, frame(t) { window.__pmT = t; paint(); loop(); }, restart(t) { intro0 = t; board.position.y = -3; }, dripAt(i, t) { if (newW) drawWord(newW, 1e9); drawDrip(t, SL[i], dripPlan(), true); }, clearDrip() { dctx.clearRect(0, 0, DW, DH); } };
