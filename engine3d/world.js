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
