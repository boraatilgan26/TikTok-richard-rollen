// 3D-Erklärvideo 03 – „Warum liegt Schotter unter den Schienen?“
import { THREE, W, H, scene, camera, mat, texMat, box, cyl, sphere, tree, particles,
  camPath, ease, easeOut, composite, focusSun, skyTexture, sun, hemi,
  render3d, rbox, worker, animWorker, subtitle2, makeChunks2 } from '../../engine3d/world.js';

const words = await (await fetch('/videos3d/e03/words.json')).json();
const w = i => words[Math.min(i, words.length - 1)].s;
const chunks = makeChunks2(words, { 'tausend': '1.000', 'drei': '3', 'sechs': '6', 'sechzig': '60' }, 3);
const DURATION = words[words.length - 1].e + 1.8;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- Texturen / Materialien ----------
function canvasTex(draw, repeat = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); draw(g);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function speckle(base, n, cols, angular = false, rep = 2) {
  return new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(g => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < n; i++) {
      g.fillStyle = cols[Math.floor(rnd() * cols.length)]; const x = rnd() * 256, y = rnd() * 256, r = 3 + rnd() * 9;
      g.beginPath(); if (angular) { const k = 5 + Math.floor(rnd() * 3); for (let j = 0; j < k; j++) { const a = j / k * 6.28 + rnd() * 0.6; g.lineTo(x + Math.cos(a) * r * (0.6 + rnd() * 0.5), y + Math.sin(a) * r * (0.6 + rnd() * 0.5)); } }
      else g.ellipse(x, y, r * 0.5, r * 0.35, rnd() * 3, 0, 7);
      g.fill(); if (angular) { g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1.2; g.stroke(); }
    }
  }, rep) });
}
const ballastFaceM = speckle('#5d5a56', 900, ['#8c8984', '#6f6b66', '#a7a39c', '#4a4744', '#7d7468'], true, 2);
const pssM = speckle('#b39a6a', 400, ['#d2bd8a', '#8f7a52', '#e3d3a8'], false, 2);
const soilM = speckle('#6e4a2e', 300, ['#5a3a22', '#86603e', '#a07a50'], false, 1);
const grassM = texMat('#6fa04a', { var_: 30, repeat: 40 });
const concreteM = texMat('#b8b3aa', { var_: 14, repeat: 2, rough: 0.85 });
const railM = new THREE.MeshStandardMaterial({ color: 0x8d9299, metalness: 0.85, roughness: 0.32 });
const rockM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, flatShading: true });
const rockGeo = (() => { const g = new THREE.IcosahedronGeometry(1, 0); const p = g.attributes.position; const map = new Map();
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if (!map.has(k)) map.set(k, 0.75 + rnd() * 0.5); const s = map.get(k); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s * 0.8, p.getZ(i) * s); }
  g.computeVertexNormals(); return g; })();
const rockCols = [0x8c8984, 0x6f6b66, 0xa7a39c, 0x5a5753, 0x7d7468, 0x958a7c].map(c => new THREE.Color(c));
const dummy = new THREE.Object3D();
function rockField(n, gen, parent, geo = rockGeo, material = rockM, cols = rockCols) {
  const m = new THREE.InstancedMesh(geo, material, n); m.castShadow = true; m.receiveShadow = true; let k = 0;
  for (let i = 0; i < n * 4 && k < n; i++) { const r = gen(); if (!r) continue; dummy.position.set(r[0], r[1], r[2]); dummy.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); dummy.scale.setScalar(r[3]); dummy.updateMatrix(); m.setMatrixAt(k, dummy.matrix); m.setColorAt(k, cols[Math.floor(rnd() * cols.length)]); k++; }
  m.count = k; parent.add(m); return m;
}
function extrude(pts, depth, material, parent, z0 = 0) {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), material); m.position.z = z0 - depth; m.receiveShadow = true; m.castShadow = true; parent.add(m); return m;
}

// ================= Hauptwelt: Gleis im Querschnitt (Schnitt bei z=0, Gleis läuft nach -z) =================
const L = 240, GROUND = -0.35;
const world = new THREE.Group(); scene.add(world);
// Untergrund
box(140, 5.4, L, soilM, 0, -3.35 - 0.3, -L / 2, world, false);
for (const s of [-1, 1]) { box(60, 0.3, L, soilM, s * (3.1 + 30), -0.5, -L / 2, world, false); box(60, 0.04, L + 200, grassM, s * (3.1 + 30), GROUND + 0.02, -L / 2 - 100, world, false); }
box(140, 0.04, 400, grassM, 0, GROUND - 0.28, -L - 200, world, false);
const PSS = extrude([[-3.1, -0.65], [3.1, -0.65], [2.6, GROUND], [-2.6, GROUND]], L, pssM, world);
const earthFill = extrude([[-3.1, -0.65], [3.1, -0.65], [3.1, GROUND], [-3.1, GROUND]], L, soilM, world);
const earthGrass = box(6.2, 0.04, L, grassM, 0, GROUND + 0.02, -L / 2, world, false);
// Schotterbett (Gruppe mit Pivot an der Unterkante)
const ballastG = new THREE.Group(); ballastG.position.y = GROUND; world.add(ballastG);
const PROFILE = [[-2.55, 0], [2.55, 0], [1.72, 0.55], [-1.72, 0.55]]; // relativ zu GROUND, Krone bei y=0.2 global
const ballastBody = extrude(PROFILE, L, ballastFaceM, ballastG);
function inProfile(x, y) { if (y < 0 || y > 0.55) return false; const half = lerp(2.55, 1.72, y / 0.55); return Math.abs(x) < half; }
const SLEEPER_Z = k => -0.135 - k * 0.6;
const onSleeper = (x, z) => Math.abs(x) < 1.33 && (((-z - 0.135) % 0.6) + 0.6) % 0.6 < 0.16 || (((-z - 0.135) % 0.6) + 0.6) % 0.6 > 0.44 && Math.abs(x) < 1.33;
rockField(1400, () => { const x = (rnd() - 0.5) * 5.1, y = rnd() * 0.55; if (!inProfile(x, y)) return null; return [x, y, -0.01 - rnd() * 0.02, 0.018 + rnd() * 0.016]; }, ballastG);
rockField(9000, () => { const x = (rnd() - 0.5) * 3.44, z = -rnd() * 9; if (onSleeper(x, z)) return null; return [x, 0.53 + rnd() * 0.03, z, 0.022 + rnd() * 0.02]; }, ballastG);
rockField(3500, () => { const s = rnd() < 0.5 ? -1 : 1, t = rnd(); const y = t * 0.55, z = -rnd() * 9; return [s * (lerp(2.55, 1.72, t) - 0.01), y, z, 0.022 + rnd() * 0.02]; }, ballastG);
// Schwellen (Instanced)
const NS = Math.floor(L / 0.6);
const sleeperGeo = new THREE.BoxGeometry(2.6, 0.22, 0.28); sleeperGeo.translate(0, 0.11, 0);
const sleepers = new THREE.InstancedMesh(sleeperGeo, concreteM, NS); sleepers.castShadow = sleepers.receiveShadow = true; world.add(sleepers);
// Schienen (Instanced Segmente, 1 m)
const railShape = new THREE.Shape([[-0.075, 0], [0.075, 0], [0.075, 0.012], [0.012, 0.03], [0.008, 0.13], [0.036, 0.14], [0.036, 0.172], [-0.036, 0.172], [-0.036, 0.14], [-0.008, 0.13], [-0.012, 0.03], [-0.075, 0.012]].map(p => new THREE.Vector2(p[0], p[1])));
const railGeo = new THREE.ExtrudeGeometry(railShape, { depth: 1.04, bevelEnabled: false }); railGeo.translate(0, 0, -0.52);
const rails = new THREE.InstancedMesh(railGeo, railM, L * 2); rails.castShadow = true; world.add(rails);
const GAUGE = 0.7175;
const track = { y: 0, n: NS, buckle: 0, pop: 1 };
function bx(z) { const u = (z + 42) / 6; return track.buckle * Math.sin(u * 1.2) * Math.exp(-u * u / 3); }
function updateTrack() {
  for (let k = 0; k < NS; k++) { const z = SLEEPER_Z(k); const vis = k < track.n; const pop = clamp(track.pop * NS - k * 1.0, 0, 1);
    dummy.position.set(bx(z), track.y + (vis ? 0 : -50), z); dummy.rotation.set(0, -Math.atan((bx(z - 0.3) - bx(z + 0.3)) / 0.6) * 0, 0); dummy.scale.setScalar(vis ? 1 : 0.001); if (track.pop < 1) { dummy.scale.set(1, easeOut(pop), 1); if (pop <= 0) dummy.position.y -= 50; }
    dummy.updateMatrix(); sleepers.setMatrixAt(k, dummy.matrix); }
  sleepers.instanceMatrix.needsUpdate = true;
  const ry = track.y + (track.n > 0 ? 0.23 : 0);
  for (let i = 0; i < L; i++) { const z = -i - 0.5 + 0.02; const ang = Math.atan2(bx(z + 0.5) - bx(z - 0.5), 1);
    for (let s = 0; s < 2; s++) { dummy.position.set(bx(z) + (s ? GAUGE : -GAUGE), ry, z); dummy.rotation.set(0, ang, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); rails.setMatrixAt(i * 2 + s, dummy.matrix); } }
  rails.instanceMatrix.needsUpdate = true;
}
// Umgebung
for (let i = 0; i < 70; i++) { const s = rnd() < 0.5 ? -1 : 1; tree(s * (9 + rnd() * 50), -10 - rnd() * 300, 0.8 + rnd() * 0.6, world, GROUND); }
for (let i = 0; i < 8; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(60 + rnd() * 40, 20, 10), mat(0x5d8a48)); h.position.set((rnd() - 0.5) * 600, -40, -500 - rnd() * 200); h.scale.y = 0.5; world.add(h); }
for (const x of [-6, 6]) for (let z = -20; z > -L; z -= 50) { cyl(0.08, 0.1, 7, mat(0x9aa0a6, { metal: 0.6, rough: 0.4 }), x * 0.9, GROUND + 3.5, z, world, 8); }
box(0.05, 0.05, L, mat(0x333333), -5.4, GROUND + 6.6, -L / 2, world, false); box(0.05, 0.05, L, mat(0x333333), 5.4, GROUND + 6.6, -L / 2, world, false);
// Pfützen für Regen-Shot
const puddles = []; for (let i = 0; i < 9; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(1.2 + rnd() * 2, 24), new THREE.MeshStandardMaterial({ color: 0x5a4a38, roughness: 0.1, metalness: 0.3 })); p.rotation.x = -Math.PI / 2; p.scale.y = 0.6; p.position.set((rnd() < 0.5 ? -1 : 1) * (5 + rnd() * 10), GROUND + 0.05, -8 - rnd() * 40); world.add(p); puddles.push(p); }

// ---------- Züge ----------
function bogie(parent, z) { const g = new THREE.Group(); g.position.z = z; parent.add(g); box(2.2, 0.35, 2.6, mat(0x222222), 0, 0.75, 0, g);
  for (const dz of [-0.9, 0.9]) for (const sx of [-1, 1]) { const wh = cyl(0.46, 0.46, 0.14, mat(0x333333, { metal: 0.6, rough: 0.4 }), sx * GAUGE, 0.46 + 0.4, dz, g, 18); wh.rotation.z = Math.PI / 2; } return g; }
function freightTrain() {
  const g = new THREE.Group(); world.add(g); const red = mat(0xb8322a, { rough: 0.45, metal: 0.2 });
  rbox(3.0, 3.4, 18, red, 0, 2.95, -9, g, 0.25); box(2.6, 0.9, 0.1, mat(0x203040, { rough: 0.1, metal: 0.5 }), 0, 3.8, -0.03, g); box(3.05, 0.25, 18.1, mat(0x222222), 0, 1.3, -9, g);
  bogie(g, -3); bogie(g, -15);
  const cols = [0x6b4a34, 0x5a5f66, 0x6b4a34, 0x3f5f4a, 0x5a5f66, 0x6b4a34, 0x5a5f66, 0x6b4a34];
  cols.forEach((c, i) => { const z0 = -19 - i * 15; rbox(2.9, 2.7, 14, mat(c, { rough: 0.8 }), 0, 2.65, z0 - 7, g, 0.1); for (let r = 0; r < 4; r++) box(2.95, 0.08, 14.05, mat(0x000000, { opacity: 1 }), 0, 1.6 + r * 0.7, z0 - 7, g, false); bogie(g, z0 - 2.5); bogie(g, z0 - 11.5); });
  return g;
}
function passengerTrain() {
  const g = new THREE.Group(); world.add(g); const white = mat(0xf2f3f4, { rough: 0.3, metal: 0.2 }), stripe = mat(0xc8202a, { rough: 0.4 }), glass = mat(0x1a2530, { rough: 0.05, metal: 0.6 });
  for (let i = 0; i < 4; i++) { const z0 = -i * 26.5; rbox(2.95, 3.3, 26, white, 0, 2.85, z0 - 13, g, 0.4); box(3.0, 0.22, 26, stripe, 0, 1.75, z0 - 13, g, false); box(3.0, 0.7, 24, glass, 0, 3.25, z0 - 13, g, false); bogie(g, z0 - 4); bogie(g, z0 - 22); }
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 1.5, 4, 4, 1), white); nose.rotation.x = -Math.PI / 2; nose.rotation.y = Math.PI / 4; nose.scale.set(1.35, 1, 1.0); nose.position.set(0, 2.5, 1.8); g.add(nose);
  return g;
}
const freight = freightTrain(), ice = passengerTrain();
// Stopfmaschine
const tamper = new THREE.Group(); world.add(tamper);
const yellow = mat(0xf2b705, { rough: 0.5, metal: 0.2 });
rbox(3.0, 2.6, 20, yellow, 0, 2.8, -10, tamper, 0.2); rbox(3.0, 1.2, 4, mat(0x2a2a2a), 0, 4.6, -2, tamper, 0.2); box(2.7, 0.8, 0.1, mat(0x203040, { rough: 0.1, metal: 0.5 }), 0, 4.7, 0.0, tamper);
box(3.05, 0.3, 20, mat(0x333333), 0, 1.45, -10, tamper); bogie(tamper, -2.5); bogie(tamper, -17.5);
for (let i = 0; i < 4; i++) box(3.05, 0.08, 0.6, mat(0x222222), 0, 3.4, -5 - i * 3, tamper, false);
const tines = new THREE.Group(); tines.position.set(0, 0, -9); tamper.add(tines);
for (const x of [-1.0, -0.45, 0.45, 1.0]) for (const dz of [-0.25, 0.25]) { box(0.06, 1.1, 0.06, mat(0x8a8f96, { metal: 0.8, rough: 0.3 }), x, 0.55, dz, tines); box(0.1, 0.08, 0.12, mat(0x8a8f96, { metal: 0.8, rough: 0.3 }), x, 0.02, dz, tines); }
box(2.6, 0.3, 0.9, mat(0xd99a00), 0, 1.15, 0, tines);
const dust = particles(220, [3, 1, 1.2], 0xb0a090, 0.05, world); dust.visible = false;
// Arbeiter (Hook)
const wk = worker({}, world); wk.visible = false;

// Schweißen
const sparks = particles(260, [0.9, 0.9, 0.9], 0xffb040, 0.035, world); sparks.visible = false;
const weldGlow = sphere(0.05, mat(0xffffff, { emissive: 0xffa040 }), 0, 0, 0, world); weldGlow.visible = false;
const weldLight = new THREE.PointLight(0xffa040, 0, 6, 1.5); world.add(weldLight);
// Regen
const rain = particles(2500, [20, 14, 30], 0xcfe4ff, 0.04, world); rain.visible = false;
const drops = []; for (let i = 0; i < 46; i++) { const d = sphere(0.022, mat(0x6fd0ff, { emissive: 0x1a5070 }), 0, 0, 0, world); d.userData = { x: (rnd() - 0.5) * 3.2, ph: rnd() }; drops.push(d); }
// Last-Pyramide (Querschnitt-Overlay in 3D)
const pyrM = new THREE.MeshStandardMaterial({ color: 0xff9a2a, transparent: true, opacity: 0.45, emissive: 0x803000, depthWrite: false, side: THREE.DoubleSide });
const pyramid = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-1.3, 0], [1.3, 0], [2.7, -0.9], [-2.7, -0.9]].map(p => new THREE.Vector2(p[0], p[1])))), pyrM);
pyramid.position.z = 0.03; world.add(pyramid);
const spreadM = pyrM.clone(); const spread = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-0.06, 0.22], [0.06, 0.22], [0.5, 0], [-0.5, 0]].map(p => new THREE.Vector2(p[0], p[1])))), spreadM);
const spread2 = spread.clone(); world.add(spread, spread2);

// ================= Makro-Set (x=5000): Steine in echter Größe =================
const MX = 5000; const macro = new THREE.Group(); macro.position.set(MX, 0, 0); scene.add(macro);
box(6, 0.1, 6, speckle('#6a655e', 900, ['#8c8984', '#5a5753', '#a7a39c'], true, 12), 0, 0.0, 0, macro, false);
const angular = rockField(9000, () => { const x = (rnd() - 0.5) * 3.0 + 0.4, z = (rnd() - 0.5) * 2.6; return [x, 0.015 + rnd() * 0.05, z, 0.016 + rnd() * 0.015]; }, macro);
const roundM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
const roundCols = [0xc8b49a, 0xa89878, 0xd8ccb8, 0x9a8a70, 0xb8a080].map(c => new THREE.Color(c));
const ROUND = []; const roundMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), roundM, 7000); roundMesh.castShadow = roundMesh.receiveShadow = true; macro.add(roundMesh);
for (let i = 0; i < 7000; i++) { const r = 0.016 + rnd() * 0.013; ROUND.push({ x: (rnd() - 0.5) * 3.0 + 0.4, y: r + rnd() * 0.04, z: (rnd() - 0.5) * 2.6, r, v: (rnd() - 0.5) }); roundMesh.setColorAt(i, roundCols[i % 5]); }
function updateRound(k) { ROUND.forEach((p, i) => { const near = Math.abs(p.z) < 0.4 && p.x > -0.3 && p.x < 0.9; const dx = near ? Math.sign(p.x - 0.3 + 0.001) * k * (0.25 + Math.abs(p.v) * 0.4) : 0;
  dummy.position.set(p.x + dx, p.y - (near ? k * 0.02 : 0), p.z + (near ? p.v * k * 0.2 : 0)); dummy.rotation.set(0, 0, -dx / p.r); dummy.scale.setScalar(p.r); dummy.updateMatrix(); roundMesh.setMatrixAt(i, dummy.matrix); }); roundMesh.instanceMatrix.needsUpdate = true; }
updateRound(0);
const mSleeper = box(1.2, 0.22, 0.28, texMat('#8f8a82', { var_: 14, repeat: 2, rough: 0.9 }), 0.3, 0.06 + 0.11, 0, macro);
const mRuler = new THREE.Group(); mRuler.position.set(-0.62, 0.075, 0.2); macro.add(mRuler);
for (let i = 0; i < 10; i++) box(0.01, 0.004, 0.025, mat(i % 2 ? 0x111111 : 0xf5c400, { rough: 0.5 }), i * 0.01 + 0.005, 0, 0, mRuler, false);
const big = new THREE.Mesh(rockGeo, mat(0xa7a39c, { rough: 0.8 })); big.material.flatShading = true; big.scale.setScalar(0.03); big.position.set(-0.62 + 0.03, 0.11, 0.2 - 0.06); big.rotation.set(0.4, 0.8, 0.2); macro.add(big);
const small = new THREE.Mesh(rockGeo, mat(0x8c8984, { rough: 0.8 })); small.material.flatShading = true; small.scale.setScalar(0.015); small.position.set(-0.62 + 0.015, 0.095, 0.2 + 0.05); small.rotation.set(1.4, 0.3, 0.9); macro.add(small);
const macroLight = new THREE.PointLight(0xfff0e0, 0.8, 3, 1.2); macroLight.position.set(-0.4, 0.6, 0.8); macro.add(macroLight);

// ================= Stimmungen =================
const daySky = skyTexture('#3f86d8', '#9cc8ef', '#e8f2f8'), rainSky = skyTexture('#5a6470', '#8a949e', '#b8c0c8'), hotSky = skyTexture('#2a6ed0', '#9cc8f2', '#fff0d0'), eveSky = skyTexture('#2a3f80', '#d88a5a', '#ffd7a0');
function mood(m) {
  scene.background = { day: daySky, rain: rainSky, hot: hotSky, eve: eveSky }[m];
  const c = { day: [2.6, 0xfff2dc, 0.9, 0xcfe3f2], rain: [0.9, 0xdde6f0, 1.1, 0x9aa4ae], hot: [3.4, 0xffe0a8, 0.9, 0xf0e2c8], eve: [2.0, 0xffb880, 0.8, 0xe0b090] }[m];
  sun.intensity = c[0]; sun.color.set(c[1]); hemi.intensity = c[2]; scene.fog.color.set(c[3]);
}

// ---------- Overlay-Helfer ----------
const vt = new THREE.Vector3();
function P(x, y, z) { vt.set(x, y, z).project(camera); return [(vt.x + 1) / 2 * W, (1 - vt.y) / 2 * H, vt.z]; }
function tag(c, txt, x, y, { bg = 'rgba(15,20,30,0.85)', col = '#fff', size = 32, align = 'center' } = {}) {
  c.font = `800 ${size}px Montserrat, sans-serif`; const tw = c.measureText(txt).width; const px = align === 'left' ? x : x - tw / 2 - 14;
  c.fillStyle = bg; c.beginPath(); c.roundRect(px, y - size * 0.75, tw + 28, size * 1.5, 12); c.fill();
  c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt, px + 14, y + 1);
}
function arrow(c, x1, y1, x2, y2, col = '#ff4a3a', wd = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), hl = wd * 2.6; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = wd; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(a) * hl * 0.6, y2 - Math.sin(a) * hl * 0.6); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - 0.45) * hl, y2 - Math.sin(a - 0.45) * hl); c.lineTo(x2 - Math.cos(a + 0.45) * hl, y2 - Math.sin(a + 0.45) * hl); c.closePath(); c.fill();
}
function arrow3(c, a, b, col, wd) { const p = P(...a), q = P(...b); if (p[2] < 1 && q[2] < 1) arrow(c, p[0], p[1], q[0], q[1], col, wd); }
const pop = (lt, d = 0) => easeOut((lt - d) / 0.3);

// ================= SHOTS =================
const S = []; const sh = (i, o) => S.push({ t0: typeof i === 'number' && i < 1000 ? w(i) : i, ...o });
const BARE = { ballast: false, n: 0, y: GROUND };
// 0 Hook: Schienen auf blanker Erde
S.push({ t0: 0, mood: 'day', st: BARE, cam: [[1.6, 0.0, 3.0, 0, -0.3, -6], [1.0, -0.1, 1.6, 0, -0.32, -8]], dof: { focus: 2.2, aperture: 0.002 },
  update(lt) { wk.visible = true; wk.position.set(-1.6, GROUND, -4); wk.rotation.y = 0.7; animWorker(wk, lt, 'idle'); } });
// 13 Güterzug
sh(13, { mood: 'day', st: BARE, cam: [[6, 2.2, -28, 0, 1.8, -90], [5, 1.8, -32, 0, 1.8, -80]], long: true,
  update(lt) { freight.visible = true; freight.position.set(0, GROUND - 0.23, lerp(-210, -42, lt / 3.4)); },
  overlay(c, lt) { if (lt > 1.6) tag(c, '> 1.000 t', W / 2, H * 0.3, { bg: 'rgba(200,50,40,0.92)', size: 52 }); } });
// 20 Versinken (Querschnitt)
sh(20, { mood: 'day', st: BARE, cam: [[0.4, 0.4, 3.2, 0, -0.5, 0], [0.2, 0.0, 2.4, 0, -0.6, 0]],
  update(lt) { track.y = GROUND - 0.23 - easeOut((lt - 0.8) / 2) * 0.32; },
  overlay(c, lt) { for (const x of [-GAUGE, GAUGE]) arrow3(c, [x, track.y + 0.23 + 0.7, 0.05], [x, track.y + 0.23 + 0.22, 0.05], '#ff4a3a', 12); } });
// 29 Schwellen erscheinen
sh(29, { mood: 'day', st: { ballast: false, n: NS, y: GROUND }, cam: [[2.6, 1.0, 1.2, 0, -0.2, -6], [2.0, 0.7, -0.2, 0, -0.25, -8]],
  update(lt) { track.pop = clamp(lt / 1.6) * 0.06 + (lt > 1.6 ? 1 : 0); } });
// 35 Gewicht verteilen
sh(35, { mood: 'day', st: { ballast: false, n: NS, y: GROUND }, cam: [[0, 0.3, 3.0, 0, -0.3, 0], [0, 0.15, 2.5, 0, -0.32, 0]],
  update(lt) { const k = easeOut((lt - 0.3) / 1); spread.visible = spread2.visible = true; for (const [m, x] of [[spread, -GAUGE], [spread2, GAUGE]]) { m.position.set(x, GROUND, 0.02); m.scale.set(lerp(0.2, 2.6, k), 1, 1); } },
  overlay(c, lt) { if (lt > 1.0) { const p = P(0, GROUND - 0.05, 0); tag(c, 'breitere Fläche', p[0], p[1] + 70, { bg: 'rgba(230,120,30,0.92)' }); } } });
// 43 Schwellen sinken
sh(43, { mood: 'day', st: { ballast: false, n: NS, y: GROUND }, cam: [[-2.4, 0.6, 2.2, 0, -0.3, -2], [-1.8, 0.4, 1.6, 0, -0.35, -2]],
  update(lt) { track.y = GROUND - easeOut((lt - 0.4) / 1.6) * 0.1; },
  overlay(c, lt) { if (lt > 0.8) { const p = P(0, GROUND, 0); tag(c, '?', p[0], p[1] - 220, { bg: 'rgba(255,217,61,0.95)', col: '#111', size: 60 }); } } });
// 50 Schotter füllt sich
sh(50, { mood: 'day', st: { ballast: true, n: NS, y: 0 }, cam: [[3.4, 1.4, 4.2, 0, -0.1, -1], [2.2, 0.8, 3.0, 0, -0.05, -1]],
  update(lt) { const k = easeOut(lt / 1.4); ballastG.scale.y = Math.max(0.01, k); track.y = lerp(GROUND, 0, k); } });
// 55 Pyramide
sh(55, { mood: 'day', st: { ballast: true, n: NS, y: 0 }, cam: [[0, 0.5, 4.6, 0, -0.3, 0], [0, 0.3, 4.0, 0, -0.35, 0]],
  update(lt) { pyramid.visible = true; pyramid.scale.set(1, easeOut((lt - 0.2) / 1.6), 1); pyramid.position.y = 0; pyrM.opacity = 0.45; },
  overlay(c, lt) { const k = easeOut((lt - 0.2) / 1.6); for (const x of [-1.8, -0.6, 0.6, 1.8]) arrow3(c, [x * 0.7, 0.05, 0.05], [x * lerp(0.7, 1.4, k), -0.05 - 0.75 * k, 0.05], '#ffd93d', 8); } });
// 65 Regen durch den Schotter
sh(65, { mood: 'rain', st: { ballast: true, n: NS, y: 0 }, rain: true, cam: [[0.8, 0.6, 3.2, 0, -0.15, 0], [0.5, 0.4, 2.6, 0, -0.2, 0]],
  update(lt, T) { drops.forEach(d => { d.visible = true; const u = (d.userData.ph + T * 0.35) % 1; let x = d.userData.x, y;
    if (u < 0.6) { y = 0.5 - u / 0.6 * 0.88; x += Math.sin(u * 40 + d.userData.ph * 9) * 0.04; } else { y = GROUND - 0.01; x = x + Math.sign(x || 1) * (u - 0.6) / 0.4 * 2.2; }
    d.position.set(x, y, 0.05); }); } });
// 73 Nie im Matsch
sh(73, { mood: 'rain', st: { ballast: true, n: NS, y: 0 }, rain: true, cam: [[12, 4, -2, 0, 0, -30], [10, 3, -6, 0, 0, -32]],
  update() { puddles.forEach(p => p.visible = true); },
  overlay(c, lt) { if (lt > 0.6) { const p = P(0, 0.4, -20); tag(c, 'trocken ✓', p[0], p[1] - 60, { bg: 'rgba(40,150,80,0.95)' }); const q = P(10, GROUND, -20); tag(c, 'Matsch', q[0], q[1], { bg: 'rgba(110,74,46,0.95)' }); } } });
// 79 Runde Kiesel?
sh(79, { mood: 'day', macro: true, round: 0, cam: [[MX + 1.75, 0.5, 1.0, MX + 0.45, 0.05, 0], [MX + 1.6, 0.42, 0.85, MX + 0.45, 0.05, 0]], dof: { focus: 1.4, aperture: 0.006, maxblur: 0.012 },
  overlay(c, lt) { if (lt > 1.2) tag(c, '?', W / 2, H * 0.28, { bg: 'rgba(255,217,61,0.95)', col: '#111', size: 70 }); } });
// 84 Wegrollen
sh(84, { mood: 'day', macro: true, cam: [[MX + 1.7, 0.45, 0.95, MX + 0.45, 0.05, 0], [MX + 1.8, 0.5, 1.05, MX + 0.45, 0.05, 0]], dof: { focus: 1.5, aperture: 0.005, maxblur: 0.012 },
  update(lt) { const k = easeOut((lt - 0.2) / 1.4); updateRound(k); mSleeper.position.y = 0.17 - k * 0.04; mSleeper.rotation.z = -k * 0.12; },
  overlay(c, lt) { if (lt > 0.9) tag(c, 'rollt weg ✗', W / 2, H * 0.28, { bg: 'rgba(200,50,40,0.92)', size: 40 }); } });
// 88 Gebrochenes Gestein + Lineal
sh(88, { mood: 'day', macro: true, angular: true, cam: [[MX - 0.72, 0.2, 0.45, MX - 0.58, 0.08, 0.18], [MX - 0.66, 0.17, 0.38, MX - 0.58, 0.08, 0.18]], dof: { focus: 0.24, aperture: 0.01, maxblur: 0.014 },
  overlay(c, lt, T) { if (T > w(92)) { tag(c, '3–6 cm', W / 2, H * 0.24, { bg: 'rgba(30,110,200,0.92)', size: 46 }); } if (T > w(97)) tag(c, 'scharfe Kanten', W / 2, H * 0.32, { bg: 'rgba(15,20,30,0.88)', size: 34 }); } });
// 100 Verkeilen
sh(100, { mood: 'day', macro: true, angular: true, cam: [[MX + 1.75, 0.5, 1.0, MX + 0.45, 0.05, 0], [MX + 1.6, 0.42, 0.85, MX + 0.45, 0.05, 0]], dof: { focus: 1.4, aperture: 0.004, maxblur: 0.01 },
  update(lt) { mSleeper.position.x = 0.3 + Math.sin(lt * 30) * 0.002 * clamp(lt - 1.2); },
  overlay(c, lt) { if (lt > 1.0) { const p = P(MX + 0.5, 0.17, 0.16); arrow(c, p[0] - 180, p[1], p[0] - 10, p[1], '#ff4a3a', 14); } if (lt > 2.0) tag(c, 'hält ✓', W / 2, H * 0.28, { bg: 'rgba(40,150,80,0.95)', size: 44 }); } });
// 110 Weitwinkel
sh(110, { mood: 'day', st: { ballast: true, n: NS, y: 0 }, cam: [[4, 6, 6, 0, 0, -40], [3, 5, 2, 0, 0, -50]] });
// 114 Schweißen + endlose Schiene
sh(114, { mood: 'day', st: { ballast: true, n: NS, y: 0 }, cam: [[0.8, 0.7, -2.2, GAUGE, 0.35, -4], [0.9, 0.6, -2.6, GAUGE, 0.35, -4]], dof: { focus: 1.6, aperture: 0.003 },
  update(lt, T) { if (T < w(120)) { sparks.visible = weldGlow.visible = true; const f = (T * 3) % 1; sparks.position.set(GAUGE, 0.33, -4); sparks.scale.setScalar(0.3 + f * 1.2); sparks.material.opacity = 1 - f; weldGlow.position.set(GAUGE, 0.38, -4); weldLight.position.set(GAUGE + 0.2, 0.6, -3.8); weldLight.intensity = 8 + Math.sin(T * 50) * 3; }
    else camPath([0.8, 0.7, -2.2, GAUGE, 0.35, -4], [GAUGE + 0.3, 1.2, -1, GAUGE, 0.3, -160], easeOut((T - w(120)) / 1.4), 45); } });
// 124 Hitze
sh(124, { mood: 'hot', st: { ballast: true, n: NS, y: 0 }, cam: [[1.4, 0.6, -1.5, GAUGE, 0.3, -8], [1.1, 0.5, -2.2, GAUGE, 0.3, -9]], dof: { focus: 4, aperture: 0.002 },
  update(lt) { railM.emissive.setRGB(0.9 * easeOut(lt / 2.5), 0.25 * easeOut(lt / 2.5), 0); },
  overlay(c, lt, T) { if (T > w(130)) tag(c, '🌡 60 °C', W / 2, H * 0.26, { bg: 'rgba(220,70,30,0.95)', size: 50 }); const k = (T * 0.6) % 1; for (let i = 0; i < 3; i++) { const yy = H * (0.5 - ((k + i / 3) % 1) * 0.3); c.strokeStyle = `rgba(255,170,60,${0.5 * (1 - ((k + i / 3) % 1))})`; c.lineWidth = 5; c.beginPath(); for (let x = 80; x < W - 80; x += 10) c.lineTo(x, yy + Math.sin(x * 0.04 + T * 5) * 7); c.stroke(); } } });
// 133 Ausdehnen
sh(133, { mood: 'hot', st: { ballast: true, n: NS, y: 0 }, hot: 1, cam: [[0.2, 9, -10, 0, 0, -10.01], [0.2, 7.5, -10, 0, 0, -10.01]],
  overlay(c, lt, T) { const k = easeOut((lt - 0.3) / 0.8); for (const x of [-GAUGE, GAUGE]) { arrow3(c, [x, 0.4, -10], [x, 0.4, -10 + 4 * k], '#ffd93d', 12); arrow3(c, [x, 0.4, -10], [x, 0.4, -10 - 4 * k], '#ffd93d', 12); }
    if (T > w(138)) { tag(c, '✗', W / 2, H * 0.14, { bg: 'rgba(200,50,40,0.95)', size: 60 }); tag(c, '✗', W / 2, H * 0.86 - 200, { bg: 'rgba(200,50,40,0.95)', size: 60 }); } } });
// 141 Druckkräfte
sh(141, { mood: 'hot', st: { ballast: true, n: NS, y: 0 }, hot: 1, shake: 1, cam: [[2.2, 1.0, -4, 0, 0.3, -14], [1.8, 0.9, -5, 0, 0.3, -15]],
  overlay(c, lt, T) { const k = 0.5 + 0.5 * Math.sin(T * 10); for (const x of [-GAUGE, GAUGE]) { arrow3(c, [x, 0.5, -24], [x, 0.5, -16 - k * 0.6], '#ff3a2a', 16); arrow3(c, [x, 0.5, -6], [x, 0.5, -12 + k * 0.6], '#ff3a2a', 16); } if (lt > 0.8) tag(c, 'DRUCK', W / 2, H * 0.24, { bg: 'rgba(200,40,30,0.95)', size: 56 }); } });
// 145 Schotter hält
sh(145, { mood: 'hot', st: { ballast: true, n: NS, y: 0 }, hot: 0.6, cam: [[3.2, 1.0, 1.6, 0, 0.1, -3], [2.6, 0.8, 0.9, 0, 0.1, -3.5]],
  update(lt, T) { const g = 0.3 + 0.3 * Math.sin(T * 6); rockM.emissive.setRGB(g * 0.5, g * 0.4, 0); ballastFaceM.emissive.setRGB(g * 0.3, g * 0.25, 0); },
  overlay(c, lt) { const k = easeOut((lt - 0.3) / 0.6); for (const s of [-1, 1]) for (const z of [-1.5, -3, -4.5]) arrow3(c, [s * (2.6 + 0.6 * k), 0.15, z], [s * 1.75, 0.1, z], '#3ad06a', 10); if (lt > 1.0) tag(c, 'hält die Spur ✓', W / 2, H * 0.24, { bg: 'rgba(40,150,80,0.95)', size: 40 }); } });
// 155 Gleisverwerfung
sh(155, { mood: 'hot', st: { ballast: true, n: NS, y: 0 }, hot: 0.4, cam: [[4, 10, -28, 0, 0, -44], [3.5, 8.5, -31, 0, 0, -44]],
  update(lt, T) { track.buckle = easeOut((T - w(161)) / 1.2) * 1.0; },
  overlay(c, lt, T) { if (T > w(157)) { const p = P(3.2, 0.3, -42); tag(c, 'locker', p[0], p[1], { bg: 'rgba(200,50,40,0.92)' }); } } });
// 164 Stopfmaschine
sh(164, { mood: 'day', st: { ballast: true, n: NS, y: 0 }, cam: [[6, 3.5, -4, 0, 2, -30], [5, 3, -8, 0, 2, -30]],
  update(lt, T) { tamper.visible = true; tamper.position.z = lerp(-60, -14, easeOut(lt / 3.2)); tines.position.y = Math.max(0, Math.sin(T * 6)) * 0.3; } });
// 172 Stopfen Nahaufnahme
sh(172, { mood: 'day', st: { ballast: true, n: NS, y: 0 }, shake: 0.3, cam: [[2.1, 0.9, -6.6, 0.9, 0.3, -9.1], [1.9, 0.8, -7.0, 0.9, 0.25, -9.1]], dof: { focus: 2.6, aperture: 0.003 },
  update(lt, T) { tamper.visible = true; tamper.position.z = -0.135 - 15 * 0.6 + 9; const d = clamp(0.5 + 0.5 * Math.sin(T * 3)); tines.position.y = 0.55 - d * 0.6 + Math.sin(T * 70) * 0.01; dust.visible = true; dust.position.set(0, 0.2, -9.1 - 0.6); dust.scale.setScalar(0.6 + d * 0.5); } });
// 178 Zug fährt drüber
sh(178, { mood: 'eve', st: { ballast: true, n: NS, y: 0 }, cam: [[2.4, 0.45, -6, 0, 1.2, -40], [2.5, 0.42, -6.5, 0, 1.4, -30]], dof: { focus: 18, aperture: 0.0012 },
  update(lt) { ice.visible = true; ice.rotation.y = 0; ice.position.set(0, 0, lerp(-170, -9, easeOut(lt / 3.6) * 0.6 + lt / 3.6 * 0.4)); } });
// 187 Schluss: Querschnitt-Rückfahrt
sh(187, { mood: 'eve', st: { ballast: true, n: NS, y: 0 }, long: true, cam: [[0, 1.3, 4.2, 0, 0.3, -3], [0, 3.2, 11, 0, 1.2, -8]],
  update(lt) { ice.visible = true; ice.rotation.y = Math.PI; ice.position.set(0, 0, -112 - lt * 3); } });
S.forEach((s, i) => s.t1 = i + 1 < S.length ? S[i + 1].t0 : DURATION);

// SFX
const SFX = [];
S.slice(1).forEach(s => SFX.push({ t: Math.max(0, s.t0 - 0.1), type: 'whoosh' }));
SFX.push({ t: w(20) + 0.8, type: 'bass' }, { t: w(29) + 0.2, type: 'pop' }, { t: w(50) + 0.1, type: 'rise' }, { t: w(84) + 0.3, type: 'swipe' }, { t: w(100) + 2.0, type: 'ding' },
  { t: w(114), type: 'magic' }, { t: w(141), type: 'hit' }, { t: w(145) + 1.0, type: 'ding' }, { t: w(162), type: 'hit' }, { t: w(172), type: 'knock' });
window.SFX_EVENTS = SFX.sort((a, b) => a.t - b.t);
window.DURATION = DURATION;

window.renderFrame = (T, q = 0.9) => {
  let idx = 0; for (let i = 0; i < S.length; i++) if (T >= S[i].t0) idx = i;
  const s = S[idx]; const lt = T - s.t0, dur = s.t1 - s.t0;
  mood(s.mood || 'day');
  world.visible = !s.macro; macro.visible = !!s.macro;
  if (s.macro) focusSun(MX, 0, 0, 2); else focusSun(0, 0, -10, 40);
  // Grundzustand
  const st = s.st || { ballast: true, n: NS, y: 0 };
  ballastG.visible = st.ballast; ballastG.scale.y = 1; PSS.visible = st.ballast; earthFill.visible = earthGrass.visible = !st.ballast;
  track.y = st.y; track.n = st.n; track.buckle = 0; track.pop = 1;
  freight.visible = ice.visible = tamper.visible = false; wk.visible = false; dust.visible = false;
  sparks.visible = weldGlow.visible = false; weldLight.intensity = 0; rain.visible = !!s.rain; drops.forEach(d => d.visible = false);
  puddles.forEach(p => p.visible = false); pyramid.visible = spread.visible = spread2.visible = false;
  const heat = s.hot ?? 0; railM.emissive.setRGB(0.9 * heat, 0.25 * heat, 0); rockM.emissive.setRGB(0, 0, 0); ballastFaceM.emissive.setRGB(0, 0, 0);
  angular.visible = !!s.angular; roundMesh.visible = !s.angular; updateRound(0); mSleeper.position.set(0.3, 0.17, 0); mSleeper.rotation.set(0, 0, 0);
  if (s.cam) { const k = s.long ? clamp(lt / dur) : clamp(lt / Math.max(dur, 2.5)); camPath(s.cam[0], s.cam[1], k, 45); }
  if (s.update) s.update(lt, T);
  if (!s.macro) updateTrack();
  if (s.rain) rain.position.set(camera.position.x, -((T * 9) % 14) + 8, camera.position.z - 10);
  if (s.shake) { const a = s.shake * 0.03; camera.position.x += Math.sin(T * 61) * a; camera.position.y += Math.cos(T * 53) * a; }
  render3d(s.dof || null);
  const whip = idx > 0 ? clamp(1 - lt / 0.25) : 0;
  composite({ blur: whip * 140, dir: idx % 2 ? [1, 0] : [0, 1], zoom: whip * 0.14, tint: s.mood === 'rain' ? 'rgba(60,80,110,0.25)' : null, overlay: c => { if (s.overlay) s.overlay(c, lt, T); } });
  const ch = chunks.find(c => T >= c.s - 0.05 && T < c.end);
  if (ch) subtitle2(ch, T);
  return document.getElementById('out').toDataURL('image/jpeg', q);
};
