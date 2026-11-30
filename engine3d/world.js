// 3D-Erklärvideo-Engine (Stil: stilisierte 3D-Renderings, ständige Kamerabewegung, Whip-Übergänge)
import * as THREE from 'three';
export { THREE };
export const W = 720, H = 1280;

export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 4000);

// Himmel als Verlaufstextur
export function skyTexture(top = '#3f86d8', mid = '#9cc8ef', bottom = '#e8f2f8') {
  const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
scene.background = skyTexture();
scene.fog = new THREE.Fog(0xcfe3f2, 250, 1400);

export const hemi = new THREE.HemisphereLight(0xdfefff, 0x6a5a3a, 0.9); scene.add(hemi);
export const sun = new THREE.DirectionalLight(0xfff2dc, 2.6);
sun.position.set(-160, 260, 140); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
const sc = sun.shadow.camera; sc.left = -140; sc.right = 140; sc.top = 140; sc.bottom = -140; sc.near = 10; sc.far = 800;
scene.add(sun); scene.add(sun.target);
/** Schatten-Kamera auf einen Punkt zentrieren (für Nahaufnahme-Sets) */
export function focusSun(x, y, z, size = 140, dir = [-160, 260, 140]) {
  sun.position.set(x + dir[0], y + dir[1], z + dir[2]); sun.target.position.set(x, y, z);
  sc.left = -size; sc.right = size; sc.top = size; sc.bottom = -size; sc.updateProjectionMatrix();
}

// ---------- Materialien ----------
const M = {};
export function mat(color, { rough = 0.8, metal = 0, emissive = 0x000000, opacity = 1 } = {}) {
  const key = [color, rough, metal, emissive, opacity].join('|');
  if (!M[key]) M[key] = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive, transparent: opacity < 1, opacity });
  return M[key];
}
export function noiseTexture(base, var_ = 18, size = 256, repeat = 8) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  const img = g.getImageData(0, 0, size, size); let s = 7;
  for (let i = 0; i < img.data.length; i += 4) { s = (s * 16807) % 2147483647; const n = ((s / 2147483647) - 0.5) * var_; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function texMat(base, { var_ = 18, repeat = 8, rough = 0.9, metal = 0 } = {}) {
  return new THREE.MeshStandardMaterial({ map: noiseTexture(base, var_, 256, repeat), roughness: rough, metalness: metal });
}

// ---------- Bausteine ----------
export function box(w, h, d, material, x = 0, y = 0, z = 0, parent = scene, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
}
export function cyl(rt, rb, h, material, x = 0, y = 0, z = 0, parent = scene, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
export function sphere(r, material, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), material); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}

export function tree(x, z, s = 1, parent = scene, y = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  cyl(0.35, 0.5, 4, mat(0x6a4a2e), 0, 2, 0, g, 8);
  const leaf = mat(0x3f7a3a, { rough: 0.9 });
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5, 10), leaf); c1.position.y = 5.5; c1.castShadow = true; g.add(c1);
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(2.0, 4, 10), leaf); c2.position.y = 8; c2.castShadow = true; g.add(c2);
  return g;
}

export function car(color = 0xc83a34, parent = scene) {
  const g = new THREE.Group(); parent.add(g);
  const body = mat(color, { rough: 0.35, metal: 0.4 });
  box(4.4, 0.9, 1.9, body, 0, 0.75, 0, g);
  box(2.4, 0.75, 1.7, body, -0.2, 1.55, 0, g);
  box(2.2, 0.6, 1.72, mat(0x223344, { rough: 0.1, metal: 0.6 }), -0.2, 1.58, 0, g);
  for (const [x, z] of [[1.4, 0.95], [1.4, -0.95], [-1.4, 0.95], [-1.4, -0.95]]) { const w = cyl(0.38, 0.38, 0.3, mat(0x1a1a1a), x, 0.38, z, g, 16); w.rotation.x = Math.PI / 2; }
  box(0.1, 0.2, 0.5, mat(0xffffee, { emissive: 0x444433 }), 2.2, 0.85, 0.6, g); box(0.1, 0.2, 0.5, mat(0xffffee, { emissive: 0x444433 }), 2.2, 0.85, -0.6, g);
  return g;
}

export function water(w, d, x, y, z, parent = scene) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d, 1, 1), new THREE.MeshStandardMaterial({ color: 0x2f7fa8, roughness: 0.15, metalness: 0.3 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; parent.add(m); return m;
}

// Partikel (Schnee / Funken)
export function particles(n, spread, color = 0xffffff, size = 0.4, parent = scene) {
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * spread[0]; pos[i * 3 + 1] = Math.random() * spread[1]; pos[i * 3 + 2] = (Math.random() - 0.5) * spread[2]; }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.9 })); parent.add(p); p.userData.spread = spread; return p;
}

// ---------- Kamera-Helfer ----------
export const ease = k => { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
export const easeOut = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
/** Kamera zwischen zwei Posen interpolieren: pose = [px,py,pz, lx,ly,lz] */
export function camPath(a, b, k, fov) {
  k = ease(k);
  camera.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
  v1.set(a[3] + (b[3] - a[3]) * k, a[4] + (b[4] - a[4]) * k, a[5] + (b[5] - a[5]) * k);
  camera.lookAt(v1);
  if (fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
}

// ---------- 2D-Kompositor: Whip-Blur, Tönung, Untertitel ----------
const out = document.getElementById('out'); const ctx = out.getContext('2d');
export { out, ctx };
export function composite({ blur = 0, dir = [1, 0], zoom = 0, tint = null, overlay = null } = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const src = renderer.domElement;
  if (blur <= 0.5 && zoom <= 0.001) ctx.drawImage(src, 0, 0, W, H);
  else {
    const n = 8; ctx.drawImage(src, 0, 0, W, H);
    for (let i = 1; i <= n; i++) {
      const f = i / n; ctx.globalAlpha = 0.22;
      const s = 1 + zoom * f; const dx = dir[0] * blur * f, dy = dir[1] * blur * f;
      ctx.drawImage(src, (W - W * s) / 2 + dx, (H - H * s) / 2 + dy, W * s, H * s);
    }
    ctx.globalAlpha = 1;
  }
  if (tint) { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (overlay) overlay(ctx);
  // leichte Vignette
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

export function wrapLines(text, max) {
  ctx.font = '400 40px "Liberation Sans", Arial, sans-serif';
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (ctx.measureText(n).width > max && cur) { lines.push(cur); cur = w; } else cur = n; }
  if (cur) lines.push(cur); return lines;
}
export function subtitle(text, y = H * 0.67) {
  if (window.NO_SUBS) return;
  if (!text) return;
  const lines = wrapLines(text, 400);
  ctx.font = '400 40px "Liberation Sans", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => {
    const yy = y + (i - (lines.length - 1) / 2) * 48;
    ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#fff'; ctx.fillText(l, W / 2, yy);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  });
}

// ---------- Untertitel-Chunks: kurze Phrasen (2–5 Wörter), Bruch an Satzzeichen ----------
export function makeChunks(words, capMap = {}, maxWords = 4) {
  const chunks = []; let cur = null;
  words.forEach((x, i) => {
    if (!cur) cur = { s: x.s, words: [] };
    cur.words.push(x.w); cur.e = x.e;
    const punct = /[.,?!:;]$/.test(x.w);
    if (punct || cur.words.length >= maxWords) { chunks.push(cur); cur = null; }
  });
  if (cur) chunks.push(cur);
  // zu kurze Einwort-Reste an den vorherigen hängen, wenn kein Satzende dazwischen
  for (const c of chunks) { let s = c.words.join(' '); for (const [a, b] of Object.entries(capMap)) s = s.split(a).join(b); c.text = s; }
  chunks.forEach((c, i) => { c.end = i + 1 < chunks.length ? chunks[i + 1].s : c.e + 0.8; });
  return chunks;
}

// ======================= v2: realistischere Optik =======================
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

export const composer = new EffectComposer(renderer);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
export const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.0, maxblur: 0.008 });
composer.addPass(bokeh);
export const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.18, 0.5, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());
/** Rendern mit Nachbearbeitung. dof = { focus, aperture } oder null */
export function render3d(dof = null) {
  bokeh.enabled = !!dof;
  if (dof) { bokeh.uniforms.focus.value = dof.focus; bokeh.uniforms.aperture.value = dof.aperture ?? 0.0025; bokeh.uniforms.maxblur.value = dof.maxblur ?? 0.01; }
  composer.render();
}

/** abgerundete Box (wirkt wie gerendert) */
export function rbox(w, h, d, material, x = 0, y = 0, z = 0, parent = scene, r = null) {
  const rad = r ?? Math.min(w, h, d) * 0.12;
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, rad), material); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}

/** stilisierte Person (Arbeiter). Füße bei y=0, Höhe ~1.8. Gibt Gruppe mit .arms zurück */
export function worker({ shirt = 0x2f4f8a, pants = 0x2a3550, vest = 0xff7a1a, helmet = 0xf5c400, skin = 0xe8b894, hair = 0x3a2a20, vestOn = true, helmetOn = true } = {}, parent = scene) {
  const g = new THREE.Group(); parent.add(g);
  const mSkin = mat(skin, { rough: 0.6 }), mShirt = mat(shirt, { rough: 0.85 }), mPants = mat(pants, { rough: 0.9 });
  const legL = rbox(0.17, 0.85, 0.2, mPants, -0.11, 0.45, 0, g), legR = rbox(0.17, 0.85, 0.2, mPants, 0.11, 0.45, 0, g);
  rbox(0.2, 0.12, 0.32, mat(0x2a2018), -0.11, 0.06, 0.05, g); rbox(0.2, 0.12, 0.32, mat(0x2a2018), 0.11, 0.06, 0.05, g);
  const torso = rbox(0.46, 0.62, 0.26, mShirt, 0, 1.18, 0, g, 0.08);
  if (vestOn) { rbox(0.48, 0.5, 0.28, mat(vest, { rough: 0.7, emissive: 0x2a1000 }), 0, 1.22, 0, g, 0.07); for (const y of [1.12, 1.3]) box(0.49, 0.04, 0.29, mat(0xe8e8e8, { rough: 0.3, metal: 0.4 }), 0, y, 0, g, false); }
  const arms = [];
  for (const sx of [-1, 1]) { const a = new THREE.Group(); a.position.set(sx * 0.29, 1.45, 0); g.add(a); rbox(0.13, 0.55, 0.14, mShirt, 0, -0.27, 0, a, 0.05); sphere(0.075, mSkin, 0, -0.58, 0, a); arms.push(a); }
  const head = new THREE.Group(); head.position.y = 1.65; g.add(head);
  sphere(0.14, mSkin, 0, 0, 0, head).scale.set(1, 1.12, 1);
  if (helmetOn) { const hm = new THREE.Mesh(new THREE.SphereGeometry(0.165, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(helmet, { rough: 0.35 })); hm.position.y = 0.03; hm.castShadow = true; head.add(hm); cyl(0.2, 0.2, 0.02, mat(helmet, { rough: 0.35 }), 0, 0.03, 0.02, head); }
  else { const hr = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.2), mat(hair)); hr.position.y = 0.02; head.add(hr); }
  g.userData = { arms, legL, legR, head };
  return g;
}
/** einfache Lauf-/Arbeits-Animation */
export function animWorker(wk, t, mode = 'idle') {
  const { arms, legL, legR } = wk.userData;
  if (mode === 'walk') { const s = Math.sin(t * 7); arms[0].rotation.x = s * 0.6; arms[1].rotation.x = -s * 0.6; legL.rotation.x = -s * 0.5; legR.rotation.x = s * 0.5; }
  else if (mode === 'dig') { const s = Math.sin(t * 4); arms[0].rotation.x = -1.2 + s * 0.6; arms[1].rotation.x = -1.2 + s * 0.6; wk.rotation.x = 0.15 + s * 0.08; }
  else { arms[0].rotation.x = Math.sin(t * 1.5) * 0.05; arms[1].rotation.x = -Math.sin(t * 1.5) * 0.05; }
}

// ---------- Untertitel v2: fett, Kontur, aktives Wort gelb, Pop-in ----------
export function subtitle2(chunk, T, y = H * 0.66) {
  if (!chunk || window.NO_SUBS) return;
  const F = 'Montserrat, "Liberation Sans", sans-serif';
  const size = 50; ctx.font = `900 ${size}px ${F}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const ws = chunk.wordsT; // [{w,s,e}]
  // Zeilen umbrechen (max 560px)
  const lines = [[]]; let lw = 0; const space = ctx.measureText(' ').width;
  for (const x of ws) { const wW = ctx.measureText(x.w).width; if (lw + wW > 560 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...x, wW }); lw += wW + space; }
  const k = Math.min(1, (T - chunk.s + 0.05) / 0.12); const pop = 0.85 + 0.15 * (1 - Math.pow(1 - k, 3)) + Math.sin(Math.min(1, k) * Math.PI) * 0.05;
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(pop, pop); ctx.translate(-W / 2, -y);
  lines.forEach((ln, li) => {
    const total = ln.reduce((a, x) => a + x.wW, 0) + space * (ln.length - 1);
    let x0 = W / 2 - total / 2; const yy = y + (li - (lines.length - 1) / 2) * (size * 1.2);
    for (const x of ln) {
      const active = T >= x.s - 0.03 && T < x.e + 0.08;
      ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.92)';
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
      ctx.strokeText(x.w, x0, yy); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.fillStyle = active ? '#ffd93d' : '#ffffff'; ctx.fillText(x.w, x0, yy);
      x0 += x.wW + space;
    }
  });
  ctx.restore();
}
/** Chunks mit Wortzeiten (für subtitle2) */
export function makeChunks2(words, capMap = {}, maxWords = 3) {
  const out = []; let cur = null;
  words.forEach(x => {
    if (!cur) cur = { s: x.s, wordsT: [] };
    let w = x.w; for (const [a, b] of Object.entries(capMap)) if (w === a) w = b;
    cur.wordsT.push({ w, s: x.s, e: x.e }); cur.e = x.e;
    if (/[.,?!:;]$/.test(x.w) || cur.wordsT.length >= maxWords) { out.push(cur); cur = null; }
  });
  if (cur) out.push(cur);
  out.forEach((c, i) => { c.end = i + 1 < out.length ? out[i + 1].s : c.e + 0.8; });
  return out;
}
