// 3D-Erklärvideo 01 – „Warum Brücken atmen“ (Dehnungsfugen & Lager)
import { THREE, W, H, renderer, scene, camera, mat, texMat, box, cyl, sphere, tree, car, water, particles,
  camPath, ease, easeOut, composite, subtitle, makeChunks, focusSun, skyTexture, ctx } from '../../engine3d/world.js';

const words = await (await fetch('/videos3d/e01/words.json')).json();
const norm = s => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
function wi(word, after = 0) { const n = norm(word); for (let i = after; i < words.length; i++) if (norm(words[i].w).startsWith(n)) return i; return after; }
const w = i => words[Math.min(i, words.length - 1)].s;
const chunks = makeChunks(words, { 'einem Kilometer': '1 Kilometer', 'ein halber Meter': '0,5 Meter' }, 4);
const DURATION = words[words.length - 1].e + 1.6;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;

// ---------- Anker ----------
const A = {};
A.sommer = wi('Sommer'); A.und = wi('Und', A.sommer); A.bei = wi('Bei', A.und); A.meter = wi('Meter', A.bei);
A.also1 = wi('Also', A.meter); A.sonst = wi('Sonst', A.also1); A.statt = wi('Stattdessen', A.sonst); A.aber1 = wi('Aber', A.statt);
A.also2 = wi('Also', A.aber1); A.zwei = wi('Zwei', A.also2); A.sommer2 = wi('Sommer', A.zwei); A.winter = wi('Winter', A.sommer2);
A.und2 = wi('Und', A.winter); A.aber2 = wi('Aber', A.und2); A.also3 = wi('Also', A.aber2); A.lager = wi('Lager', A.also3);
A.manche = wi('Manche', A.lager); A.rollt = wi('rollt', A.manche); A.darum = wi('Darum', A.rollt); A.du = wi('Du', A.darum); A.atmet = wi('atmet', A.du);

// ================= HAUPTWELT: Tal mit Fluss und Brücke =================
const grass = texMat('#6f9a4a', { var_: 26, repeat: 40 });
const rock = texMat('#8a7a64', { var_: 30, repeat: 20 });
const asphalt = texMat('#3d3f44', { var_: 14, repeat: 30, rough: 0.85 });
const concrete = texMat('#b9b4aa', { var_: 16, repeat: 6, rough: 0.9 });
const steel = mat(0x9aa3ad, { rough: 0.35, metal: 0.8 });
// Ufer
for (const sx of [-1, 1]) {
  box(400, 30, 600, rock, sx * 260.6, -15, 0, scene, false);
  const top = box(400, 0.4, 600, grass, sx * 260.6, 0.0, 0, scene, false); top.castShadow = false;
  box(400, 0.25, 13, asphalt, sx * 260.6, 0.25, 0);
  for (let i = 0; i < 40; i++) tree(sx * (70 + ((i * 37) % 330)), ((i * 71) % 520) - 260 + (Math.abs(((i * 71) % 520) - 260) < 14 ? 30 : 0), 1 + (i % 3) * 0.25);
}
box(120, 2, 600, texMat('#7a6a4a', { var_: 20 }), 0, -15, 0, scene, false);
water(122, 600, 0, -12.5, 0);
// Brücke
const bridge = new THREE.Group(); scene.add(bridge);
const deck = new THREE.Group(); bridge.add(deck);
box(119.0, 2.2, 12, concrete, 0, -1.1, 0, deck);
box(119.0, 0.2, 12, asphalt, 0, 0.1, 0, deck);
for (let x = -56; x < 58; x += 6) box(3, 0.03, 0.18, mat(0xffffff), x, 0.22, 0, deck, false);
for (const z of [-6.2, 6.2]) { box(119.2, 0.35, 0.15, steel, 0, 0.95, z, deck); for (let x = -58; x <= 58; x += 4) box(0.12, 0.9, 0.12, steel, x, 0.55, z, deck); }
const PIERS = [-30, 0, 30];
for (const x of PIERS) { box(3, 11.5, 9, concrete, x, -8.2, 0); box(4, 0.6, 10, concrete, x, -2.5, 0); }
for (const sx of [-1, 1]) { box(4, 14, 14, concrete, sx * 62.6, -7, 0); }
// Verkehr
const cars = [0xc83a34, 0x3a6ab0, 0xe8e8ec, 0x2a2a30, 0xf0b030].map((c, i) => { const m = car(c); m.userData = { lane: i % 2 ? -3 : 3, off: i * 70, speed: i % 2 ? -22 : 24 }; return m; });
function updateTraffic(t) { for (const c of cars) { const u = c.userData; let x = ((u.off + t * u.speed) % 400 + 400) % 400 - 200; c.position.set(x, 0.3, u.lane); c.rotation.y = u.speed > 0 ? 0 : Math.PI; } }
// Sonne als Sprite
function glowTex(inner = 'rgba(255,250,220,1)', outer = 'rgba(255,200,120,0)') { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, inner); gr.addColorStop(0.25, 'rgba(255,230,170,0.9)'); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); }
const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, fog: false })); sunSprite.scale.set(260, 260, 1); sunSprite.position.set(-500, 300, 300); scene.add(sunSprite);

// Dehnungs-Ghost (Originallänge) für Shot 3/4
const ghost = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(119.2, 2.4, 12.2)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
ghost.position.set(0, -1.0, 0); ghost.visible = false; scene.add(ghost);
const tape = box(0.01, 0.4, 0.6, mat(0xf5c400, { rough: 0.4 }), 59.6, 0.6, -5.2); tape.visible = false;

// ================= SET: Ausknicken (x=5000) =================
const BX = 5000;
box(300, 1, 300, grass, BX, -0.5, 0, scene, false);
for (const sx of [-1, 1]) box(6, 8, 14, concrete, BX + sx * 23, 4, 0);
const segs = []; const NS = 30;
for (let i = 0; i < NS; i++) { const m = box(40 / NS + 0.02, 1.4, 10, concrete, 0, 0, 0); const a = box(40 / NS + 0.02, 0.15, 10, asphalt, 0, 0.78, 0, m); segs.push(m); }
const cracks = []; for (let i = 0; i < 6; i++) { const c = box(0.08, 1.45, 10.1, mat(0x111111), 0, 0, 0); c.visible = false; cracks.push(c); }
function buckle(p) {
  const amp = p * 4.5;
  for (let i = 0; i < NS; i++) {
    const u = (i + 0.5) / NS, x = -20 + 40 * u;
    const y = 6 + Math.sin(Math.PI * u) * amp; const dy = Math.cos(Math.PI * u) * amp * Math.PI / 40;
    segs[i].position.set(BX + x, y, 0); segs[i].rotation.z = Math.atan(dy);
    segs[i].material.color.setRGB(1, 1 - p * 0.35, 1 - p * 0.35);
  }
  cracks.forEach((c, k) => { const u = 0.3 + k * 0.08; c.visible = p > 0.55; c.position.set(BX - 20 + 40 * u, 6 + Math.sin(Math.PI * u) * amp, 0); c.rotation.z = Math.atan(Math.cos(Math.PI * u) * amp * Math.PI / 40); });
}

// ================= SET: Fingerübergang / Kamm (x=6000) =================
const CX = 6000;
box(40, 1, 40, mat(0x6f9a4a), CX, -1.6, 0, scene, false);
const slabL = new THREE.Group(), slabR = new THREE.Group(); scene.add(slabL, slabR);
box(6, 1.2, 4, concrete, -3, -0.6, 0, slabL); box(6, 0.12, 4, asphalt, -3, 0.06, 0, slabL);
box(6, 1.2, 4, concrete, 3, -0.6, 0, slabR); box(6, 0.12, 4, asphalt, 3, 0.06, 0, slabR);
const steelPlate = mat(0xb8c0c8, { rough: 0.3, metal: 0.85 });
box(0.5, 0.14, 4, steelPlate, -0.25, 0.07, 0, slabL); box(0.5, 0.14, 4, steelPlate, 0.25, 0.07, 0, slabR);
const TEETH = 10;
for (let i = 0; i < TEETH; i++) {
  const z = -1.8 + i * 0.4;
  box(0.9, 0.13, 0.17, steelPlate, 0.45, 0.07, z, slabL);
  box(0.9, 0.13, 0.17, steelPlate, -0.45, 0.07, z + 0.2, slabR);
}
for (let i = 0; i < 6; i++) { box(0.5, 0.02, 0.12, mat(0xffffff), -4.5 + i * 0.9 - (i > 2 ? -1.8 : 0), 0.13, 0, i < 3 ? slabL : slabR, false); }
function comb(gap) { slabL.position.set(CX - gap / 2, 0, 0); slabR.position.set(CX + gap / 2, 0, 0); }
const snow = particles(600, [16, 8, 10], 0xffffff, 0.06); snow.position.set(CX, 0, 0); snow.visible = false;
const combCar = car(0x3a6ab0); combCar.scale.setScalar(0.9); combCar.visible = false;

// ================= SET: Lager / Rollen (x=7000) =================
const LX = 7000;
box(60, 1, 60, mat(0x6f9a4a), LX, -12.5, 0, scene, false);
box(4, 10, 6, concrete, LX, -7, 0);              // Pfeilerkopf
box(3.2, 0.25, 3.6, steel, LX, -1.88, 0);         // Grundplatte
const rollers = []; for (let i = 0; i < 5; i++) { const r = cyl(0.2, 0.2, 3.2, steel, LX - 1 + i * 0.5, -1.55, 0, scene, 20); r.rotation.x = Math.PI / 2; rollers.push(r); }
const fill = new THREE.PointLight(0xfff0dd, 60, 30, 1.6); fill.position.set(LX + 3, -0.5, 6); scene.add(fill);
const topPlate = box(3.2, 0.25, 3.6, steel, LX, -1.22, 0);
const girder = new THREE.Group(); scene.add(girder);
box(30, 2.2, 7, concrete, 0, 0, 0, girder); box(30, 0.2, 7, asphalt, 0, 1.2, 0, girder);
const marks = []; for (let i = 0; i < 2; i++) marks.push(box(0.05, 0.6, 0.05, mat(0xe8504a), LX - 1.65 + i * 3.3, -1.0, 1.85));
function bearing(off) { topPlate.position.x = LX + off; girder.position.set(LX + off, 0, 0); rollers.forEach((r, i) => { r.position.x = LX - 1 + i * 0.5 + off / 2; r.rotation.y = -off / 0.2 / 2; }); }

// ================= POV: Armaturenbrett als 2D-Overlay =================
function dashboard(c, t, shake = 0) {
  c.save(); c.translate(0, shake);
  c.fillStyle = '#16181c'; c.beginPath(); c.moveTo(0, H * 0.78); c.quadraticCurveTo(W / 2, H * 0.72, W, H * 0.78); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.strokeStyle = '#0c0d10'; c.lineWidth = 34; c.beginPath(); c.arc(W * 0.3, H * 0.93, 150, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  c.fillStyle = '#16181c'; c.fillRect(0, 0, W, 40); c.beginPath(); c.moveTo(0, 0); c.lineTo(70, 0); c.lineTo(0, H * 0.6); c.fill(); c.beginPath(); c.moveTo(W, 0); c.lineTo(W - 70, 0); c.lineTo(W, H * 0.6); c.fill();
  c.restore();
}

// ================= SHOTS =================
// pose = [px,py,pz, lx,ly,lz]
const shots = [
  { t0: 0, setup() { focusSun(0, 0, 0, 140); }, cam: [[-140, 55, 120, 0, -2, 0], [-60, 28, 60, 30, -2, 0]], fov: 50 },
  { t0: w(A.sommer), setup() { focusSun(0, 0, 0, 140); }, cam: [[30, 1.6, -8, -500, 280, 300], [10, 1.4, -6, -500, 300, 300]], fov: 55, tint: 'rgba(255,140,40,0.55)', shimmer: true },
  { t0: w(A.und), setup() { focusSun(0, 0, 0, 140); ghost.visible = true; }, cam: [[0, -4, -120, 0, -2, 0], [0, -3, -100, 0, -2, 0]], fov: 60,
    update(lt, T) { const k = easeOut((lt - 0.3) / 2.2); deck.scale.x = 1 + 0.03 * k; deck.position.x = 119.2 * 0.03 * k / 2; } },
  { t0: w(A.bei), setup() { focusSun(60, 0, 0, 40); ghost.visible = true; tape.visible = true; deck.scale.x = 1.03; deck.position.x = 1.79; }, cam: [[48, 9, -18, 60, -0.5, -4], [52, 6, -14, 60.5, -0.5, -4]], fov: 45,
    update(lt) { const k = easeOut((lt - 0.4) / 2.4); tape.scale.x = Math.max(0.01, k * 360); tape.position.x = 59.6 + k * 1.8; deck.scale.x = 1 + 0.03 * k; deck.position.x = 1.79 * k; },
    overlay(c, lt) { if (lt > 1.2) { c.font = '700 54px "Liberation Sans"'; c.textAlign = 'center'; c.fillStyle = '#f5c400'; c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 10; c.fillText('+ 50 cm', W / 2, H * 0.36); c.shadowBlur = 0; } } },
  { t0: w(A.also1), setup() { focusSun(BX, 0, 0, 40); }, cam: [[BX - 26, 9, 34, BX, 6, 0], [BX - 14, 8, 26, BX, 7, 0]], fov: 50,
    update(lt) { const p = easeOut((lt - (w(A.sonst) - w(A.also1)) + 0.2) / 1.6); buckle(clamp(p)); } },
  { t0: w(A.statt), setup() { focusSun(60, 0, 0, 30); deck.scale.x = 1; deck.position.x = 0; }, cam: [[56, 7, 7, 60, -0.5, 1], [57.5, 4.5, 5, 60, -0.8, 1]], fov: 45 },
  { t0: w(A.aber1), setup() { focusSun(60, 0, 0, 30); }, cam: [[50, 3, 16, 58, 0.5, 3], [53, 2.6, 14, 59, 0.5, 3]], fov: 45,
    update(lt) { const x = lerp(44, 60.2, clamp(lt / 2.2)); dropCar.position.set(x, 0.3, 3); const d = clamp((x - 59.4) / 0.6); dropCar.rotation.z = -0.18 * Math.sin(Math.PI * d) * (x > 59.4 ? 1 : 0); dropCar.position.y = 0.3 - 0.25 * Math.sin(Math.PI * d) * (x > 59.4 ? 1 : 0); } },
  { t0: w(A.also2), setup() { focusSun(CX, 0, 0, 12); comb(0.25); }, cam: [[CX - 0.2, 6, 0.6, CX, 0, 0], [CX + 1.6, 2.4, 3.4, CX, 0, 0]], fov: 45 },
  { t0: w(A.sommer2), setup() { focusSun(CX, 0, 0, 12); }, cam: [[CX + 2.4, 2.2, 2.6, CX, 0, 0], [CX + 1.4, 3.4, 2.0, CX, 0, 0]], fov: 45,
    update(lt, T) { const kS = clamp((T - w(A.sommer2)) / 1.0), kW = clamp((T - w(A.winter)) / 1.0); comb(lerp(lerp(0.25, -0.35, easeOut(kS)), 0.75, easeOut(kW))); snow.visible = T > w(A.winter); if (snow.visible) snow.position.y = -((T * 2) % 4); },
    tintFn: T => T < w(A.winter) ? 'rgba(255,140,40,0.45)' : 'rgba(80,150,255,0.45)' },
  { t0: w(A.und2), setup() { focusSun(CX, 0, 0, 12); comb(0.3); snow.visible = false; combCar.visible = true; }, cam: [[CX + 3.5, 0.9, 5, CX, 0.3, 0.5], [CX + 2.6, 0.8, 4.6, CX - 1, 0.4, 0.5]], fov: 50,
    update(lt) { combCar.position.set(CX - 6 + lt * 5, 0.27, 0.9); } },
  { t0: w(A.aber2), setup() { focusSun(LX, 0, 0, 20); combCar.visible = false; }, cam: [[LX - 18, -4, 18, LX, -2, 0], [LX - 7, -2.2, 8, LX, -1.6, 0]], fov: 45,
    update(lt) { bearing(Math.sin(lt * 1.2) * 0.12); } },
  { t0: w(A.manche), setup() { focusSun(LX, 0, 0, 20); }, cam: [[LX + 2.6, -1.5, 5, LX, -1.6, 0], [LX + 1.8, -1.45, 4.2, LX, -1.55, 0]], fov: 40,
    update(lt) { bearing(Math.sin(lt * 1.6) * 0.35); } },
  { t0: w(A.darum), setup() { focusSun(30, 0, 0, 80); }, pov: true,
    update(lt, T) { const x = 20 + lt * 13; camera.position.set(x, 1.25 + (Math.abs(x - 60.1) < 0.6 ? 0.06 : 0), -3); camera.lookAt(x + 40, 0.8, -3); camera.fov = 70; camera.updateProjectionMatrix(); } },
  { t0: w(A.du) + 0.4, setup() { focusSun(0, 0, 0, 140); }, cam: [[64, 3, -10, 60, 0, -3], [140, 70, -150, 20, -4, 0]], fov: 50, long: true },
];
const dropCar = car(0xe8e8ec); dropCar.visible = false;
shots[6].setup = (orig => () => { orig(); dropCar.visible = true; })(shots[6].setup);
shots[7].setup = (orig => () => { orig(); dropCar.visible = false; })(shots[7].setup);
shots.forEach((s, i) => s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION);

// SFX
const SFX = [];
shots.slice(1).forEach(s => SFX.push({ t: Math.max(0, s.t0 - 0.12), type: 'whoosh' }));
SFX.push({ t: w(A.sonst) + 0.3, type: 'hit' }, { t: w(A.aber1) + 1.9, type: 'knock' }, { t: w(A.darum) + (60.1 - 20) / 13, type: 'knock' }, { t: w(A.darum) + (60.1 - 20) / 13 + 0.12, type: 'knock' }, { t: w(A.meter) - 0.2, type: 'ding' });
window.SFX_EVENTS = SFX.sort((a, b) => a.t - b.t);
window.DURATION = DURATION;

let cur = -1;
window.renderFrame = (T, q = 0.9) => {
  let idx = 0; for (let i = 0; i < shots.length; i++) if (T >= shots[i].t0) idx = i;
  const s = shots[idx];
  if (idx !== cur || true) { // Zustand jedes Frame zurücksetzen (deterministisch)
    ghost.visible = false; tape.visible = false; deck.scale.x = 1; deck.position.x = 0; snow.visible = false; combCar.visible = false; dropCar.visible = false;
    s.setup(); cur = idx;
  }
  const lt = T - s.t0, dur = s.t1 - s.t0;
  updateTraffic(T);
  if (s.cam) { const k = s.long ? clamp(lt / dur) : clamp(lt / Math.max(dur, 2.5)); camPath(s.cam[0], s.cam[1], k * 0.85 + 0.15 * clamp(lt / 0.25), s.fov); }
  if (s.update) s.update(lt, T);
  renderer.render(scene, camera);
  const whip = idx > 0 ? clamp(1 - lt / 0.22) : 0;
  const tint = s.tintFn ? s.tintFn(T) : s.tint;
  composite({ blur: whip * 120, dir: idx % 2 ? [1, 0] : [0, 1], zoom: whip * 0.12, tint, overlay: c => {
    if (s.shimmer) { /* leichtes Hitzeflimmern */ const src = c.getImageData(0, Math.round(H * 0.45), W, Math.round(H * 0.25)); for (let y = 0; y < src.height; y += 3) { const off = Math.round(Math.sin(y * 0.15 + T * 18) * 3); c.putImageData(src, off, Math.round(H * 0.45), 0, y, W, 3); } }
    if (s.pov) dashboard(c, T, Math.abs((20 + lt * 13) - 60.1) < 0.6 ? 6 : 0);
    if (s.overlay) s.overlay(c, lt);
  } });
  const ch = chunks.find(c => T >= c.s - 0.05 && T < c.end);
  if (ch) subtitle(ch.text);
  return document.getElementById('out').toDataURL('image/jpeg', q);
};
