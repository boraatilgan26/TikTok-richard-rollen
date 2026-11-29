// 3D-Erklärvideo 02 – „Warum deine Wasserleitung so tief liegt“ (Frostgrenze, Erdwärme, Absperrventil)
import { THREE, W, H, renderer, scene, camera, mat, texMat, noiseTexture, box, cyl, sphere, tree, car, particles,
  camPath, ease, easeOut, composite, focusSun, skyTexture, ctx, sun, hemi,
  render3d, rbox, worker, animWorker, subtitle2, makeChunks2 } from '../../engine3d/world.js';

const words = await (await fetch('/videos3d/e02/words.json')).json();
const norm = s => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
function wi(word, after = 0) { const n = norm(word); for (let i = after; i < words.length; i++) if (norm(words[i].w).startsWith(n)) return i; return after; }
const w = i => words[Math.min(i, words.length - 1)].s;
const chunks = makeChunks2(words, { 'neun': '9', 'achtzig': '80', 'zehn': '10' }, 3);
const DURATION = words[words.length - 1].e + 1.8;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;

// ---------- Anker ----------
const A = {};
A.winter = wi('Winter'); A.und = wi('Und', A.winter); A.prozent = wi('Prozent', A.und); A.das = wi('Das', A.prozent); A.platzt = wi('platzt', A.das);
A.also1 = wi('Also', A.platzt); A.aber1 = wi('Aber', A.also1); A.inD = wi('In', A.aber1); A.frost = wi('Frost', A.inD); A.achtzig = wi('achtzig', A.frost); A.meter1 = wi('Meter', A.achtzig);
A.darunter = wi('Darunter', A.meter1); A.denn = wi('Denn', A.darunter); A.je = wi('Je', A.denn); A.inZ = wi('In', A.je); A.grad = wi('Grad', A.inZ);
A.also2 = wi('Also', A.grad); A.anderthalb = wi('anderthalb', A.also2); A.unter = wi('Unter', A.anderthalb); A.und2 = wi('Und', A.unter); A.sommer = wi('Sommer', A.und2);
A.aber2 = wi('Aber', A.sommer); A.ins = wi('Ins', A.aber2); A.also3 = wi('Also', A.ins); A.erst = wi('Erst', A.also3); A.und3 = wi('Und', A.erst); A.der = wi('Der', A.und3 + 1);
A.ventil = wi('Absperrventil', A.der); A.im = wi('Im', A.ventil); A.leer = wi('leerlaufen', A.im); A.denn2 = wi('Denn', A.leer); A.dasW = wi('Das', A.denn2); A.fuessen = wi('Füßen', A.dasW);

// ---------- Materialien ----------
const grassM = texMat('#6fa04a', { var_: 30, repeat: 30 });
function strataTex(base, pebbles, pcolor, repeat = 4) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256); let s = 11;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(r() * 256, r() * 256, 2, 2); }
  for (let i = 0; i < pebbles; i++) { g.fillStyle = pcolor[Math.floor(r() * pcolor.length)]; g.beginPath(); g.ellipse(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 4, r() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
}
const LAYERS = [ // [top, bottom, material]
  [0, -0.12, mat(0x4d7a30, { rough: 0.9 })],
  [-0.12, -0.5, strataTex('#4a3322', 30, ['#2e2016', '#5a4030'])],
  [-0.5, -1.6, strataTex('#8a5a36', 60, ['#6a4428', '#a87850', '#c8a070'])],
  [-1.6, -3.2, strataTex('#b08a52', 80, ['#d8b880', '#8a6a3a', '#e8d0a0'])],
  [-3.2, -6.5, strataTex('#7d6a58', 140, ['#9a8a7a', '#5a4a3a', '#c8b8a8'])],
  [-6.5, -14, strataTex('#6a5e54', 90, ['#8a7e74', '#4a4038'])],
];
const pipeM = mat(0x2f6fd0, { rough: 0.35 });
const waterM = mat(0x5fd0ff, { rough: 0.1, emissive: 0x0a3050 });
const iceM = mat(0xe8f6ff, { rough: 0.2, emissive: 0x203040 });
const concrete = texMat('#b9b4aa', { var_: 16, repeat: 4, rough: 0.9 });

// ================= SET A: Garten-Querschnitt (Ursprung, Schnittfläche z=0) =================
const setA = new THREE.Group(); scene.add(setA);
function soilColumn(x0, x1, parent, z0 = -40) { // Schichten als Säule, Front bei z=0
  return LAYERS.map(([t, b, m]) => box(x1 - x0, t - b, -z0, m, (x0 + x1) / 2, (t + b) / 2, z0 / 2, parent, false));
}
soilColumn(-40, -0.55, setA); soilColumn(0.55, 40, setA);
const midCol = soilColumn(-0.55, 0.55, setA);
box(200, 0.2, 200, mat(0x4a3a2c), 0, -14.1, 60, setA, false); // Boden unter dem Schnitt
// Oberfläche hinter dem Schnitt
const lawn = box(200, 0.1, 160, grassM, 0, 0.0, -80, setA, false); lawn.receiveShadow = true;
for (let i = 0; i < 22; i++) tree(((i * 53) % 120) - 60, -12 - ((i * 37) % 60), 0.9 + (i % 3) * 0.3, setA);
// Haus im Hintergrund
const house = new THREE.Group(); house.position.set(9, 0, -22); setA.add(house);
rbox(10, 6, 8, mat(0xf2e6d6, { rough: 0.85 }), 0, 3, 0, house, 0.15);
const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 6.6, 3.6, 4, 1), mat(0xa8442e, { rough: 0.7 })); roof.rotation.y = Math.PI / 4; roof.scale.set(1.3, 1, 0.95); roof.position.set(0, 7.8, 0); roof.castShadow = true; house.add(roof);
for (const x of [-3, 0, 3]) box(1.4, 1.6, 0.1, mat(0x9ac8e8, { rough: 0.1, metal: 0.3 }), x, 3.6, 4.02, house);
box(1.4, 2.4, 0.1, mat(0x6a4a2e), -3.6, 1.2, 4.02, house);
// Zaun
for (let x = -30; x < 30; x += 1.2) box(0.12, 1, 0.12, mat(0xf0f0f0), x, 0.5, -6, setA);
box(60, 0.1, 0.06, mat(0xf0f0f0), 0, 0.8, -6, setA); box(60, 0.1, 0.06, mat(0xf0f0f0), 0, 0.35, -6, setA);
// Rohr (läuft in die Tiefe, z-Richtung) + Querschnittsscheiben
const pipeG = new THREE.Group(); setA.add(pipeG);
const pipe = cyl(0.11, 0.11, 40, pipeM, 0, 0, -20, pipeG, 28); pipe.rotation.x = Math.PI / 2;
const waterDisc = cyl(0.085, 0.085, 0.02, waterM, 0, 0, 0.02, pipeG, 28); waterDisc.rotation.x = Math.PI / 2;
const iceDisc = cyl(0.085, 0.085, 0.03, iceM, 0, 0, 0.03, pipeG, 28); iceDisc.rotation.x = Math.PI / 2;
const shards = []; for (let i = 0; i < 10; i++) { const s = box(0.06, 0.06, 0.06, i % 2 ? pipeM : iceM, 0, 0, 0, setA); s.visible = false; shards.push(s); }
// Frostschicht & Schnee
const frost = new THREE.Mesh(new THREE.BoxGeometry(80, 1, 40.1), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, roughness: 0.2, transparent: true, opacity: 0.3, depthWrite: false, emissive: 0x16304a }));
frost.position.set(0, -0.5, -20); setA.add(frost);
const snowTop = box(200, 0.08, 160, mat(0xf6f8fb, { rough: 0.6 }), 0, 0.08, -80, setA, false);
const snowFall = particles(1500, [16, 10, 16], 0xffffff, 0.05); snowFall.position.set(0, 0, 4);
const warm = new THREE.Mesh(new THREE.BoxGeometry(80, 1, 40.1), new THREE.MeshStandardMaterial({ color: 0xff9a3a, transparent: true, opacity: 0.0, depthWrite: false, emissive: 0x803000 }));
setA.add(warm);
const frostLine = box(80, 0.03, 0.05, mat(0x6ac8ff, { emissive: 0x2a6aa0 }), 0, -1, 0.06, setA, false);
// Maßstab (Lineal) an der Schnittfläche
const ruler = new THREE.Group(); ruler.position.set(1.1, 0, 0.08); setA.add(ruler);
for (let i = 0; i < 120; i++) box(0.12, 0.1, 0.03, mat(i % 2 ? 0x111111 : 0xf5c400, { rough: 0.5 }), 0, -0.05 - i * 0.1, 0, ruler, false);
// Arbeiter mit Spaten
const wk = worker({}, setA); wk.position.set(-1.0, 0, -1.2); wk.rotation.y = 0.5;
const spade = new THREE.Group(); wk.userData.arms[1].add(spade); spade.position.set(0, -0.55, 0.1);
cyl(0.025, 0.025, 1.1, mat(0x8a5a32), 0, 0, 0, spade, 8).rotation.x = 0.3; box(0.22, 0.28, 0.02, mat(0x9aa3ad, { metal: 0.8, rough: 0.3 }), 0, -0.55, 0.18, spade);
const dirt = particles(160, [1.2, 1.2, 1.2], 0x5a3a22, 0.07, setA); dirt.position.set(0, 0.2, -0.5); dirt.visible = false;
// Hausbewohner (Schluss)
const resident = worker({ shirt: 0x8a3a3a, pants: 0x2a2a3a, vestOn: false, helmetOn: false }, setA); resident.position.set(0, 0.08, -1.2); resident.visible = false;
const flowA = particles(120, [0.14, 0.14, 30], 0xbfefff, 0.05, setA); flowA.visible = false;

function setTrench(d) { // Grabentiefe d (m) im mittleren Streifen
  midCol.forEach((m, i) => { const [t, b] = LAYERS[i]; const top = Math.min(t, -d); if (top <= b) { m.visible = false; return; } m.visible = true; m.scale.y = (top - b) / (t - b); m.position.y = (top + b) / 2; });
}
function setPipe(depth) { pipeG.position.set(0, -depth + 0.11, 0); }
function setFrost(f) { frost.visible = f > 0.01; frost.scale.y = Math.max(0.01, f); frost.position.y = -f / 2 + 0.05; frostLine.visible = f > 0.05; frostLine.position.y = -f; }

// ================= SET B: Haus-Querschnitt (x=3000) =================
const BX = 3000;
const setB = new THREE.Group(); setB.position.set(BX, 0, 0); scene.add(setB);
// Boden: links vom Haus, rechts, unter dem Keller
const colsB = [[-40, -1.2], [11.2, 40]]; colsB.forEach(([a, b]) => soilColumn(a, b, setB));
LAYERS.forEach(([t, b, m]) => { const top = Math.min(t, -3.5); if (top > b) box(12.4, top - b, 40, m, 5, (top + b) / 2, -20, setB, false); });
box(200, 0.1, 160, grassM, 0, 0.0, -80, setB, false);
for (let i = 0; i < 14; i++) tree(-30 + ((i * 47) % 70) - (i % 2 ? 0 : 10), -14 - ((i * 31) % 40), 1 + (i % 3) * 0.25, setB);
// Keller + Fundament + Haus (aufgeschnitten)
box(12.4, 0.5, 12, concrete, 5, -3.25, -6, setB);                // Fundament
box(0.4, 3.0, 12, concrete, -1.0, -1.5, -6, setB); box(0.4, 3.0, 12, concrete, 11.0, -1.5, -6, setB); box(12.4, 3.0, 0.4, concrete, 5, -1.5, -12, setB);
box(11.6, 2.9, 0.1, mat(0xf0e2c8), 5, -1.5, -11.75, setB);         // Kellerwand innen
box(11.6, 0.1, 11.6, mat(0xb8a890), 5, -2.95, -6, setB);           // Kellerboden
const warmLight = new THREE.PointLight(0xffb060, 60, 16, 1.4); warmLight.position.set(5, -1, -3); setB.add(warmLight);
box(12.4, 0.3, 12, concrete, 5, 0.15, -6, setB);                  // Decke EG
const wallM = mat(0xf2e6d6, { rough: 0.85 });
box(0.3, 5.5, 12, wallM, -1.0, 3.0, -6, setB); box(0.3, 5.5, 12, wallM, 11.0, 3.0, -6, setB); box(12.4, 5.5, 0.3, wallM, 5, 3.0, -12, setB);
const roofB = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 8.6, 3.6, 4, 1), mat(0xa8442e, { rough: 0.7 })); roofB.rotation.y = Math.PI / 4; roofB.scale.set(1.05, 1, 1); roofB.position.set(5, 7.5, -6); roofB.castShadow = true; setB.add(roofB);
// Leitung entlang der Schnittfläche
const PATH = [[-40, -1.3], [-2.5, -1.3], [-2.5, -4.2], [4.5, -4.2], [4.5, -2.0], [6.5, -2.0]];
const pipeMeshes = [];
function seg(a, b, r = 0.13, m = pipeM) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); const c = cyl(r, r, L + r * 0.4, m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.16, setB, 20); c.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; pipeMeshes.push(c); return c; }
for (let i = 0; i < PATH.length - 1; i++) seg(PATH[i], PATH[i + 1]);
rbox(0.8, 0.6, 0.5, mat(0x2f8a5a), 6.9, -2.0, 0.2, setB, 0.08); // Wasserzähler
cyl(0.18, 0.18, 0.06, mat(0xffffff, { emissive: 0x333333 }), 6.9, -2.0, 0.47, setB).rotation.x = Math.PI / 2;
// Abzweig zum Gartenhahn
const BR = [[5.2, -2.0], [5.2, -0.6], [-1.6, -0.6], [-1.6, 0.7]];
for (let i = 0; i < BR.length - 1; i++) seg(BR[i], BR[i + 1], 0.09, mat(0x9aa3ad, { metal: 0.7, rough: 0.35 }));
const branchWater = []; for (let i = 0; i < BR.length - 1; i++) { const a = BR[i], b = BR[i + 1]; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); const c = cyl(0.055, 0.055, L, waterM, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.26, setB, 12); c.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; c.userData = { a, b, L }; branchWater.push(c); }
const faucet = new THREE.Group(); faucet.position.set(-1.6, 0.85, 0.16); setB.add(faucet);
rbox(0.3, 0.18, 0.18, mat(0xc8a040, { metal: 0.9, rough: 0.3 }), -0.12, 0, 0, faucet, 0.04); cyl(0.05, 0.05, 0.2, mat(0xc8a040, { metal: 0.9, rough: 0.3 }), -0.25, -0.12, 0, faucet, 10);
const valve = new THREE.Group(); valve.position.set(4.2, -0.6, 0.3); setB.add(valve);
rbox(0.26, 0.26, 0.26, mat(0xb03030, { rough: 0.4 }), 0, 0, 0, valve, 0.05);
const handle = box(0.5, 0.06, 0.06, mat(0xd04040, { rough: 0.4 }), 0, 0.18, 0.05, valve);
const flowB = []; for (let i = 0; i < 40; i++) { const p = sphere(0.045, mat(0xbfefff, { emissive: 0x2a6080 }), 0, 0, 0, setB); p.userData.ph = i / 40; flowB.push(p); }
const drips = particles(60, [0.05, 1.2, 0.05], 0x8fdfff, 0.06, setB); drips.position.set(-1.85, -0.4, 0.16); drips.visible = false;
const cumLen = []; let acc = 0; for (let i = 0; i < PATH.length - 1; i++) { cumLen.push(acc); acc += Math.hypot(PATH[i + 1][0] - PATH[i][0], PATH[i + 1][1] - PATH[i][1]); } const totalLen = acc;
function pathPoint(u) { let d = u * totalLen; for (let i = 0; i < PATH.length - 1; i++) { const L = Math.hypot(PATH[i + 1][0] - PATH[i][0], PATH[i + 1][1] - PATH[i][1]); if (d <= L || i === PATH.length - 2) { const k = Math.min(1, d / L); return [lerp(PATH[i][0], PATH[i + 1][0], k), lerp(PATH[i][1], PATH[i + 1][1], k)]; } d -= L; } }
function flowStep(T) { flowB.forEach(p => { const u = (p.userData.ph + T * 0.04) % 1; const [x, y] = pathPoint(u); p.position.set(x, y, 0.32); }); }
function branchFill(f) { // 1 = voll, 0 = leer (von oben her leer)
  branchWater.forEach((c, i) => { const vis = f > i / branchWater.length * 0.999 - 0.0001; c.visible = vis && f > 0.02; });
  const last = branchWater[branchWater.length - 1]; if (last) { last.scale.y = clamp(f * 3 - 2, 0.01, 1); }
  const mid = branchWater[1]; if (mid) mid.scale.y = clamp(f * 3 - 1, 0.01, 1);
  const first = branchWater[0]; if (first) first.scale.y = clamp(f * 3, 0.01, 1);
}

// ================= Licht-Stimmungen =================
const daySky = skyTexture('#3f86d8', '#9cc8ef', '#e8f2f8'), winterSky = skyTexture('#8aa4c0', '#c8d6e4', '#eef2f6'), nightSky = skyTexture('#0a1030', '#1c2a58', '#3a4a7a'), summerSky = skyTexture('#2a76d8', '#8cc4f2', '#fff2d8');
function mood(m) {
  if (m === 'day') { scene.background = daySky; sun.intensity = 2.6; sun.color.set(0xfff2dc); hemi.intensity = 0.9; scene.fog.color.set(0xcfe3f2); }
  if (m === 'winter') { scene.background = winterSky; sun.intensity = 1.4; sun.color.set(0xe8f0ff); hemi.intensity = 1.0; scene.fog.color.set(0xdce6f0); }
  if (m === 'summer') { scene.background = summerSky; sun.intensity = 3.2; sun.color.set(0xffe2b0); hemi.intensity = 0.9; scene.fog.color.set(0xf0e6d0); }
  if (m === 'night') { scene.background = nightSky; sun.intensity = 0.5; sun.color.set(0x8aa8ff); hemi.intensity = 0.35; scene.fog.color.set(0x1c2a58); }
}

// ---------- Overlay-Helfer ----------
const vtmp = new THREE.Vector3();
function project(x, y, z) { vtmp.set(x, y, z).project(camera); return [(vtmp.x + 1) / 2 * W, (1 - vtmp.y) / 2 * H, vtmp.z]; }
function tag(c, txt, x, y, { bg = 'rgba(15,20,30,0.82)', col = '#fff', size = 30, align = 'left' } = {}) {
  c.font = `800 ${size}px Montserrat, sans-serif`; const tw = c.measureText(txt).width; const px = align === 'left' ? x : x - tw / 2 - 14;
  c.fillStyle = bg; c.beginPath(); c.roundRect(px, y - size * 0.75, tw + 28, size * 1.5, 12); c.fill();
  c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt, px + 14, y + 1);
}
function depthTag(c, depth, txt, opts) { const [x, y, z] = project(1.25, -depth, 0.1); if (z < 1) tag(c, txt, x + 6, y, opts); }

// ================= SHOTS =================
const S = [];
const sh = (t0, o) => S.push({ t0, ...o });
sh(0, { mood: 'day', cam: [[2.6, 1.8, 4.2, 0, -0.3, -0.6], [1.6, 0.9, 3.0, 0, -0.25, -0.8]], dof: { focus: 3.2, aperture: 0.002 },
  st: { trench: 0.35, pipe: 0.32, frost: 0 }, update(lt) { animWorker(wk, lt, 'dig'); } });
sh(w(A.winter), { mood: 'winter', cam: [[0, 2.2, 7, 0, -0.6, 0], [0, 1.6, 5.5, 0, -0.7, 0]], st: { trench: 0.0, pipe: 0.32 }, snow: true,
  update(lt) { setFrost(easeOut(lt / 1.6) * 0.9); } });
sh(w(A.und), { mood: 'winter', cam: [[0.6, -0.1, 1.0, 0, -0.21, 0], [0.35, -0.15, 0.7, 0, -0.21, 0]], st: { pipe: 0.32, frost: 0 }, dof: { focus: 0.7, aperture: 0.004 }, snow: true,
  update(lt) { const k = easeOut((lt - 0.3) / 2.6); iceDisc.visible = true; iceDisc.scale.set(0.2 + k * 0.9, 1, 0.2 + k * 0.9); pipe.scale.set(1 + k * 0.09, 1, 1 + k * 0.09); },
  overlay(c, lt) { if (lt > 1.4) tag(c, '+ 9 % Volumen', W / 2, H * 0.32, { bg: 'rgba(30,110,200,0.9)', size: 40, align: 'center' }); } });
sh(w(A.das), { mood: 'winter', cam: [[0.45, -0.12, 0.8, 0, -0.21, 0], [0.55, -0.05, 1.1, 0, -0.21, 0]], st: { pipe: 0.32, frost: 0 }, snow: true, shake: 0.5,
  update(lt) { pipeG.visible = lt < 0.12; shards.forEach((s, i) => { s.visible = true; s.scale.setScalar(0.8); const a = i / shards.length * Math.PI * 2; const r = 0.1 + easeOut(lt / 1.0) * 0.22; s.position.set(Math.cos(a) * r, -0.21 + Math.sin(a) * r - lt * lt * 0.15, 0.1 + i * 0.01); s.rotation.set(lt * 5 + i, lt * 3, i); }); },
  overlay(c, lt) { if (lt > 0.1) { c.save(); c.translate(W / 2, H * 0.3); c.rotate(-0.08); tag(c, 'GEPLATZT', 0, 0, { bg: 'rgba(210,40,40,0.95)', size: 48, align: 'center' }); c.restore(); } } });
sh(w(A.also1), { mood: 'day', cam: [[-2.6, 1.4, 3.6, -0.5, 0.2, -1], [-1.8, 1.1, 2.6, -0.5, 0, -1]], dof: { focus: 2.6, aperture: 0.0025 },
  update(lt) { animWorker(wk, lt, 'dig'); setTrench(0.35 + easeOut(lt / 2) * 0.9); dirt.visible = true; dirt.position.y = 0.3 + (lt * 2 % 1) * 0.8; setPipe(-5); } });
sh(w(A.aber1), { mood: 'day', cam: [[0, 1.2, 3.5, 0, -0.5, 0], [0, -0.6, 1.8, 0, -1.2, 0]], st: { trench: 1.6, pipe: -5 },
  overlay(c, lt) { if (lt > 0.4) { c.font = '900 160px Montserrat'; c.textAlign = 'center'; c.fillStyle = '#ffd93d'; c.strokeStyle = '#000'; c.lineWidth = 10; c.strokeText('?', W / 2, H * 0.35); c.fillText('?', W / 2, H * 0.35); } } });
sh(w(A.inD), { mood: 'winter', cam: [[3.2, 0.4, 6.5, 0, -0.8, 0], [2.4, 0.1, 5.2, 0, -0.9, 0]], st: { trench: 1.6, pipe: -5 }, snow: true,
  update(lt, T) { setFrost(T < w(A.achtzig) ? 0.3 : lerp(0.8, 1.1, clamp((T - w(A.meter1)) / 0.8))); },
  overlay(c, lt, T) { if (T > w(A.achtzig)) depthTag(c, 0.8, '0,80 m', { bg: 'rgba(30,110,200,0.9)' }); if (T > w(A.meter1)) depthTag(c, 1.1, '1,10 m', { bg: 'rgba(30,110,200,0.9)' }); } });
sh(w(A.darunter), { mood: 'summer', cam: [[-3, 0.6, 7, 0, -1.6, 0], [-2.2, 0.2, 6, 0, -1.8, 0]], st: { trench: 1.6, pipe: -5, frost: 1.1 },
  update(lt, T) { warm.material.opacity = 0.22 * clamp(lt / 1); warm.scale.y = 12; warm.position.set(0, -1.1 - 6, -20); },
  overlay(c, lt, T) { if (T > w(A.denn)) { const k = (T * 0.5) % 1; for (let i = 0; i < 4; i++) { const yy = H * (0.25 + ((k + i * 0.25) % 1) * 0.4); c.strokeStyle = `rgba(255,170,60,${0.6 * (1 - ((k + i * 0.25) % 1))})`; c.lineWidth = 6; c.beginPath(); for (let x = 60; x < W - 60; x += 10) c.lineTo(x, yy + Math.sin(x * 0.03 + T * 4) * 8); c.stroke(); } } } });
sh(w(A.je), { mood: 'day', cam: [[3.5, -0.5, 9, 0, -1.5, 0], [3.5, -8, 11, 0, -9, 0]], long: true, st: { trench: 0, pipe: -5 },
  overlay(c, lt, T) {
    const swing = Math.sin(T * 1.3); const t0 = Math.round(lerp(-8, 28, (swing + 1) / 2)); const t1 = Math.round(lerp(2, 16, (swing + 1) / 2)); const t3 = Math.round(lerp(8, 12, (swing + 1) / 2));
    depthTag(c, 0.05, `${t0} °C`, { bg: t0 < 5 ? 'rgba(30,110,200,0.9)' : 'rgba(220,90,30,0.9)' });
    depthTag(c, 1.0, `${t1} °C`, { bg: 'rgba(40,40,50,0.85)' }); depthTag(c, 4, `${t3} °C`, { bg: 'rgba(40,40,50,0.85)' });
    if (T > w(A.inZ)) depthTag(c, 10, '10 m · ≈ 10 °C', { bg: 'rgba(40,150,80,0.95)', size: 34 });
  } });
sh(w(A.also2), { mood: 'winter', cam: [[1.8, 0.8, 4.5, 0, -1.0, 0], [1.4, 0.3, 3.4, 0, -1.2, 0]], st: { trench: 1.6, frost: 1.0 }, dof: { focus: 3.6, aperture: 0.0018 },
  update(lt, T) { setPipe(lerp(-0.6, 1.45, easeOut(lt / 2.2))); },
  overlay(c, lt, T) { depthTag(c, 1.0, '1,0 m'); depthTag(c, 1.5, '1,5 m'); if (T > w(A.unter)) { const [x, y] = project(-2.4, -1.0, 0.1); tag(c, 'Frostgrenze', x - 20, y - 36, { bg: 'rgba(30,110,200,0.9)', size: 28 }); } } });
sh(w(A.und2), { mood: 'summer', cam: [[-1.2, 0.2, 2.6, 0, -1.3, 0], [-0.7, -0.6, 1.6, 0, -1.34, 0]], st: { trench: 1.6, pipe: 1.45 }, dof: { focus: 1.7, aperture: 0.003 },
  update(lt) { flowA.visible = true; flowA.position.set(0, -1.34, -15 + ((lt * 4) % 2)); },
  overlay(c, lt) { tag(c, '☀ 30 °C', 60, H * 0.2, { bg: 'rgba(220,90,30,0.9)', size: 34 }); const [x, y] = project(0, -1.34, 0.1); tag(c, '💧 kühl', x + 40, y, { bg: 'rgba(30,110,200,0.9)', size: 30 }); } });
sh(w(A.aber2), { mood: 'day', setB: true, cam: [[BX - 22, 1.5, 10, BX - 14, -1.2, 0], [BX - 6, 1.5, 17, BX + 2, -1.6, 0]], update(lt, T) { flowStep(T); } });
sh(w(A.also3), { mood: 'day', setB: true, cam: [[BX + 1, -2.2, 9, BX + 2, -3.2, 0], [BX + 6, -1.2, 7.5, BX + 5, -2.4, 0]], dof: { focus: 8, aperture: 0.0012 }, update(lt, T) { flowStep(T); },
  overlay(c, lt, T) { if (T > w(A.erst)) { const [x, y] = project(BX + 6.9, -1.4, 0.3); tag(c, 'Keller ≈ 15 °C', x - 120, y - 40, { bg: 'rgba(220,120,40,0.92)', size: 28 }); } } });
sh(w(A.und3), { mood: 'winter', setB: true, snow: true, cam: [[BX - 3.5, 1.4, 3.2, BX - 1.7, 0.8, 0], [BX - 2.6, 1.1, 2.2, BX - 1.7, 0.8, 0]], dof: { focus: 2.4, aperture: 0.003 },
  update(lt, T) { flowStep(T); if (T > w(A.der)) { camPath([BX - 3.5, 1.4, 3.2, BX - 1.7, 0.8, 0], [BX + 3.4, -0.3, 2.4, BX + 4.2, -0.6, 0], easeOut((T - w(A.der)) / 1.2), 45); } } });
sh(w(A.im), { mood: 'winter', setB: true, cam: [[BX + 1.5, 0.2, 4.4, BX + 1.4, -0.4, 0], [BX + 1.2, 0.3, 5.2, BX + 1.2, -0.2, 0]],
  update(lt, T) { flowStep(T); if (T > w(A.leer) - 0.6) camPath([BX + 1.5, 0.2, 4.4, BX + 1.4, -0.4, 0], [BX - 0.9, 0.2, 3.2, BX - 1.6, 0.0, 0], easeOut((T - w(A.leer) + 0.6) / 1.2), 45); const k = easeOut((lt - 0.2) / 0.9); handle.rotation.z = -k * Math.PI / 2; const f = 1 - clamp((T - w(A.leer) + 0.3) / 2.2); branchFill(f); drips.visible = f < 0.95 && f > 0.02; if (drips.visible) drips.position.y = -0.4 - ((T * 1.5) % 1) * 0.3; },
  overlay(c, lt, T) { if (T > w(A.denn2) + 0.3) tag(c, 'leer = sicher ✓', W / 2, H * 0.3, { bg: 'rgba(40,150,80,0.95)', size: 38, align: 'center' }); } });
sh(w(A.dasW), { mood: 'night', snow: true, cam: [[0, 1.7, 5.5, 0, 1.0, -1.2], [0.6, -0.6, 3.4, 0, -1.3, -1.2]], long: true, st: { trench: 0, pipe: 1.45, frost: 1.0 },
  update(lt, T) { resident.visible = true; flowA.visible = true; flowA.position.set(0, -1.34, -15 + ((lt * 4) % 2)); },
  overlay(c, lt, T) { if (T > w(A.fuessen) - 1.2) { const [x, y] = project(1.25, -1.34, 0.1); tag(c, '1,3 m', x + 6, y, { bg: 'rgba(30,110,200,0.9)' }); } } });
S.forEach((s, i) => s.t1 = i + 1 < S.length ? S[i + 1].t0 : DURATION);

// SFX
const SFX = [];
S.slice(1).forEach(s => SFX.push({ t: Math.max(0, s.t0 - 0.1), type: 'whoosh' }));
SFX.push({ t: w(A.das) + 0.05, type: 'hit' }, { t: w(A.prozent), type: 'rise' }, { t: w(A.aber1) + 0.3, type: 'pop' }, { t: w(A.grad), type: 'ding' }, { t: w(A.im) + 0.2, type: 'knock' }, { t: w(A.denn2) + 0.3, type: 'ding' });
window.SFX_EVENTS = SFX.sort((a, b) => a.t - b.t);
window.DURATION = DURATION;

window.renderFrame = (T, q = 0.9) => {
  let idx = 0; for (let i = 0; i < S.length; i++) if (T >= S[i].t0) idx = i;
  const s = S[idx]; const lt = T - s.t0, dur = s.t1 - s.t0;
  // Grundzustand
  mood(s.mood || 'day');
  setA.visible = !s.setB; setB.visible = !!s.setB;
  focusSun(s.setB ? BX : 0, 0, 0, s.setB ? 30 : 12);
  const st = s.st || {}; setTrench(st.trench ?? 0.35); setPipe(st.pipe ?? 0.32); setFrost(st.frost ?? 0);
  pipeG.visible = true; pipe.scale.set(1, 1, 1); iceDisc.visible = false; shards.forEach(x => x.visible = false); dirt.visible = false; warm.material.opacity = 0;
  const winterish = s.mood === 'winter' || s.mood === 'night'; snowTop.visible = winterish; snowFall.visible = !!s.snow; snowFall.position.set(s.setB ? BX : 0, -((T * 1.2) % 10) + 2, 4);
  resident.visible = false; flowA.visible = false; drips.visible = false; branchFill(1); handle.rotation.z = 0;
  wk.visible = !s.setB && idx <= 5; animWorker(wk, T, 'idle');
  if (s.cam) { const k = s.long ? clamp(lt / dur) : clamp(lt / Math.max(dur, 2.5)); camPath(s.cam[0], s.cam[1], k * 0.85 + 0.15 * clamp(lt / 0.25), 45); }
  if (s.update) s.update(lt, T);
  if (s.shake) { camera.position.x += Math.sin(T * 60) * 0.02 * clamp(1 - lt / 0.6); camera.position.y += Math.cos(T * 55) * 0.02 * clamp(1 - lt / 0.6); }
  render3d(s.dof || null);
  const whip = idx > 0 ? clamp(1 - lt / 0.25) : 0;
  composite({ blur: whip * 140, dir: idx % 2 ? [1, 0] : [0, 1], zoom: whip * 0.14, tint: s.mood === 'night' ? 'rgba(30,50,140,0.35)' : null, overlay: c => { if (s.overlay) s.overlay(c, lt, T); } });
  const ch = chunks.find(c => T >= c.s - 0.05 && T < c.end);
  if (ch) subtitle2(ch, T);
  return document.getElementById('out').toDataURL('image/jpeg', q);
};
