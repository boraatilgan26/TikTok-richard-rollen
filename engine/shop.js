// TikTok-Shop-Videos: Figuren Ben & Mia, Produktfoto-Sticker, Hook-Titel, Wort-Untertitel, Warenkorb-Hinweis
import { W, H, OL, C, clamp, lerp, easeOut, bounce, box, circ, ell, poly, line, rr, text, emoji, alpha, scaled, person, wrap, FONT } from './chibi.js';
export const FLOOR = 1290;

// ---------- Figuren (feste Besetzung aller Shop-Videos) ----------
export const BEN = { hair: 'messy', hairColor: '#c8642a', shirt: '#ffc93c', pants: '#4a6fa5', shoes: '#ffffff' };
export const MIA = { hair: 'bob', hairColor: '#3a2430', shirt: '#ff6f61', pants: '#2f3e5c', shoes: '#ffffff' };

/** Pferdekopf mit Hals, Mitte bei (x,y). expr: neutral|angry|happy|shock */
export function horse(ctx, x, y, o = {}) {
  const s = o.s ?? 1, t = o.t ?? 0, e = o.expr || 'neutral';
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * 6); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(o.tilt || 0);
  const br = '#a8683a', dk = '#5a3320', mz = '#f0cfae';
  // Hals + Mähne
  poly(ctx, [[40, -40], [200, 20], [250, 420], [-20, 420], [-10, 120]], br);
  ctx.beginPath(); ctx.moveTo(60, -190); ctx.bezierCurveTo(200, -190, 250, -40, 230, 60); ctx.bezierCurveTo(300, 160, 270, 300, 290, 420); ctx.lineTo(200, 420); ctx.bezierCurveTo(200, 250, 160, 100, 90, -60); ctx.closePath(); ctx.fillStyle = dk; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.stroke();
  // Ohren
  for (const ex of [-30, 70]) { poly(ctx, [[ex - 26, -150], [ex + 4, -245 + (e === 'angry' ? 30 : 0)], [ex + 34, -150]], br); poly(ctx, [[ex - 8, -160], [ex + 4, -212 + (e === 'angry' ? 26 : 0)], [ex + 16, -160]], '#f0a8a0', 0); }
  // Kopf
  ell(ctx, 20, -70, 130, 112, br);
  ell(ctx, -20, 70, 122, 92, mz);
  // Pony
  ctx.beginPath(); ctx.moveTo(-30, -178); ctx.quadraticCurveTo(20, -215, 80, -170); ctx.quadraticCurveTo(40, -130, 40, -90); ctx.quadraticCurveTo(10, -130, -30, -178); ctx.fillStyle = dk; ctx.fill(); ctx.stroke();
  // Augen
  const big = e === 'shock' ? 1.35 : 1;
  for (const ex of [-46, 76]) {
    if (e === 'happy') { ctx.beginPath(); ctx.arc(ex, -56, 18, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 8; ctx.stroke(); continue; }
    ell(ctx, ex, -62, 20 * big, 25 * big, '#fff', 5); circ(ctx, ex - 4, -58, 11 * big, OL, 0); circ(ctx, ex, -64, 4, '#fff', 0);
    if (e === 'angry') { const d = ex < 0 ? 1 : -1; line(ctx, ex - 28, -96 - d * 10, ex + 28, -96 + d * 10, OL, 10); }
    if (e === 'neutral') { ctx.beginPath(); ctx.ellipse(ex, -62, 23, 27, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fillStyle = br; ctx.save(); ctx.clip(); ctx.fillRect(ex - 30, -95, 60, 26); ctx.restore(); line(ctx, ex - 22, -69, ex + 22, -69, OL, 6); }
  }
  // Nüstern + Maul
  ell(ctx, -62, 52, 13, 17, '#7a4a3a', 0); ell(ctx, 18, 52, 13, 17, '#7a4a3a', 0);
  const talk = o.talk ? Math.abs(Math.sin(t * 13)) : 0;
  if (talk > 0.15 || e === 'shock') ell(ctx, -22, 112, 26, 8 + (e === 'shock' ? 16 : talk * 16), '#8a2c2c', 6);
  else { ctx.beginPath(); if (e === 'angry') ctx.arc(-22, 136, 34, Math.PI * 1.2, Math.PI * 1.8); else ctx.arc(-22, 90, 34, Math.PI * 0.2, Math.PI * 0.8); ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.stroke(); }
  ctx.restore();
}

/** Ashwagandha-Wurzel */
export function root(ctx, x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const r = (x1, y1, cx, cy, x2, y2, w) => { for (const [c, d] of [[OL, 12], ['#cda574', 0]]) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.lineCap = 'round'; ctx.lineWidth = w + d; ctx.strokeStyle = c; ctx.stroke(); } };
  r(-10, 10, -80, 60, -90, 160, 18); r(10, 10, 90, 60, 80, 170, 18); r(0, -20, 10, 90, -6, 220, 34);
  for (const yy of [40, 85, 130]) line(ctx, -10, yy, 8, yy + 5, '#9a7446', 5);
  for (const a of [-0.9, -0.3, 0.35, 0.95]) { ctx.save(); ctx.rotate(a); ell(ctx, 0, -90, 28, 58, '#6fb344', 6); line(ctx, 0, -40, 0, -125, '#3f7a28', 5); ctx.restore(); }
  ctx.restore();
}
/** Gestank-Wellen */
export function stink(ctx, x, y, t, { n = 3, col = '#8fbf3a', h = 190, gap = 80 } = {}) {
  for (let i = 0; i < n; i++) { const p = (t * 0.9 + i / n) % 1; alpha(ctx, Math.sin(p * Math.PI), () => {
    ctx.beginPath(); for (let k = 0; k <= 20; k++) { const yy = y - p * 120 - k / 20 * h, xx = x + (i - (n - 1) / 2) * gap + Math.sin(k * 0.6 + t * 6) * 18; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); }); }
}

// ---------- Produktfoto ----------
export async function loadImg(url) { return createImageBitmap(await (await fetch(url)).blob()); }
/** Produktfoto, Unterkante bei y, Höhe h. crop: [sx,sy,sw,sh] in Bildpixeln (Ausschnitt siehe zoomCard) */
export function product(ctx, img, x, y, h, { rot = 0, k = 1, glow = true } = {}) {
  if (k <= 0.001) return; const w = h * img.width / img.height;
  ctx.save(); ctx.translate(x, y - h / 2); ctx.rotate(rot); ctx.scale(k, k);
  ctx.save(); ctx.globalAlpha = 0.25; ell(ctx, 0, h / 2 - 6, w * 0.45, h * 0.03, '#000', 0); ctx.restore();
  if (glow) { ctx.shadowColor = 'rgba(255,255,255,0.95)'; ctx.shadowBlur = 40; ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
}
/** Runde Lupe auf ein Detail des Produktfotos (cx,cy,r in Bildpixeln) */
export function lens(ctx, img, x, y, r, src, t, { ring = '#fff' } = {}) {
  const k = bounce(t, 0, 0.3); if (k <= 0) return;
  scaled(ctx, x, y, k, () => {
    ctx.save(); ctx.translate(x + r * 0.7, y + r * 0.7); ctx.rotate(-Math.PI / 4); box(ctx, -24, 0, 48, r * 0.95, 20, '#4a3a5a'); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip(); ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, src[0] - src[2], src[1] - src[2], src[2] * 2, src[2] * 2, x - r, y - r, r * 2, r * 2); ctx.restore();
    circ(ctx, x, y, r, null, 34); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.lineWidth = 20; ctx.strokeStyle = ring; ctx.stroke();
  });
}

// ---------- Hintergründe ----------
export function burst(ctx, t, a, b, cy = 850) {
  ctx.fillStyle = a; ctx.fillRect(0, 0, W, H); ctx.fillStyle = b;
  for (let i = 0; i < 14; i++) { const an = t * 0.25 + i * Math.PI / 7; ctx.beginPath(); ctx.moveTo(W / 2, cy); ctx.arc(W / 2, cy, 1700, an, an + Math.PI / 14); ctx.fill(); }
}
export function stage(ctx, wall, floor, dots = 'rgba(255,255,255,0.16)') {
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, FLOOR); ctx.fillStyle = dots;
  for (let y = 60, r = 0; y < FLOOR; y += 110, r++) for (let x = r % 2 ? 60 : 120; x < W; x += 130) { ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); }
  ctx.fillStyle = floor; ctx.fillRect(0, FLOOR, W, H); ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fillRect(0, FLOOR, W, 10); ctx.fillStyle = '#000';
}

// ---------- Text ----------
/** Mehrzeiliger Titel. lines: [{s,size,color,bg}] */
export function title(ctx, lines, y, t = 1, { rot = -0.03 } = {}) {
  let yy = y; lines.forEach((l, i) => {
    let size = l.size || 90; ctx.letterSpacing = '0px'; ctx.font = `900 ${size}px ${FONT}`; while (ctx.measureText(l.s).width > W - 130) { size -= 2; ctx.font = `900 ${size}px ${FONT}`; }
    const w = ctx.measureText(l.s).width, k = l.t0 === undefined ? 1 : bounce(t, l.t0, 0.25), cy = yy + size * 0.7;
    if (k > 0) { ctx.save(); ctx.translate(W / 2, cy); ctx.rotate(rot); ctx.scale(k, k);
      if (l.bg) box(ctx, -w / 2 - 34, -size * 0.68, w + 68, size * 1.36, 24, l.bg, 8);
      text(ctx, l.s, 0, 4, { size, color: l.color || '#fff', stroke: l.bg ? 0 : size * 0.24 }); ctx.restore(); }
    yy += size * 1.36 + 14; });
}
export function adLabel(ctx) { ctx.save(); ctx.globalAlpha = 0.85; box(ctx, 40, 150, 150, 46, 12, 'rgba(0,0,0,0.55)', 0); text(ctx, 'Anzeige', 115, 174, { size: 30, weight: 800 }); ctx.restore(); }
export function disclaimer(ctx, lines, y = 1425) {
  box(ctx, 40, y, 850, lines.length * 36 + 24, 16, 'rgba(0,0,0,0.55)', 0);
  lines.forEach((l, i) => text(ctx, l, 62, y + 32 + i * 36, { size: 26, weight: 800, align: 'left' }));
}
/** Vorteil-Zeile: grüner Haken + Pill, linksbündig */
export function fact(ctx, s, i, t, size = 56) { if (t < 0) return; const y = 290 + i * 118; ctx.letterSpacing = '0px'; ctx.font = `900 ${size}px ${FONT}`; const w = ctx.measureText(s).width + 110;
  scaled(ctx, 60 + w / 2, y, bounce(t, 0, 0.25), () => { box(ctx, 66, y - 46, w, 92, 34, '#0b7a8c', 6); text(ctx, s, 142, y + 3, { size, align: 'left' }); }); check(ctx, 84, y, 42, t); }
export function check(ctx, x, y, r, t) { const k = bounce(t, 0, 0.25); if (k <= 0) return; scaled(ctx, x, y, k, () => { circ(ctx, x, y, r, '#2fa84f', 7); ctx.beginPath(); ctx.moveTo(x - r * 0.45, y); ctx.lineTo(x - r * 0.1, y + r * 0.38); ctx.lineTo(x + r * 0.5, y - r * 0.38); ctx.lineWidth = r * 0.26; ctx.strokeStyle = '#fff'; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(); }); }
export function cross(ctx, x, y, r, t) { if (t < 0) return; const k = lerp(2, 1, easeOut(clamp(t / 0.15))); scaled(ctx, x, y, k, () => { for (const [c, w] of [[OL, 62], ['#ff3b3b', 42]]) { line(ctx, x - r, y - r, x + r, y + r, c, w); line(ctx, x + r, y - r, x - r, y + r, c, w); } }); }

/** Hinweis auf den Warenkorb unten links (dort liegt der Produktlink in TikTok) */
export function cart(ctx, t) {
  const k = bounce(t, 0, 0.3); if (k <= 0) return; const p = 1 + Math.sin(t * 8) * 0.03, bob = Math.abs(Math.sin(t * 5)) * 26;
  ctx.save(); ctx.translate(0, -115);
  scaled(ctx, 380, 1440, k * p, () => {
    box(ctx, 60, 1375, 640, 130, 65, '#ff8a00', 9); circ(ctx, 128, 1440, 48, '#fff', 0);
    // Einkaufswagen
    ctx.beginPath(); ctx.moveTo(98, 1418); ctx.lineTo(110, 1418); ctx.lineTo(120, 1452); ctx.lineTo(148, 1452); ctx.lineTo(157, 1426); ctx.lineTo(113, 1426); ctx.lineWidth = 7; ctx.strokeStyle = '#ff8a00'; ctx.lineJoin = 'round'; ctx.stroke(); circ(ctx, 124, 1466, 5, '#ff8a00', 0); circ(ctx, 145, 1466, 5, '#ff8a00', 0);
    text(ctx, 'Hier im Warenkorb', 436, 1443, { size: 54 });
  });
  ctx.restore();
  const y = 1540 + bob; alpha(ctx, clamp(t / 0.2), () => poly(ctx, [[180, y], [250, y], [250, y + 80], [300, y + 80], [215, y + 170], [130, y + 80], [180, y + 80]], '#ff3b3b', 9));
}

// ---------- Timeline ----------
export async function setup(dir, { capMap = {}, tail = 1.0 } = {}) {
  const words = await (await fetch(`/${dir}/words.json`)).json();
  const norm = s => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
  let cur = 0;
  /** nächster Wortbeginn mit diesem Anfang (fortlaufend suchend) → Zeit in s */
  const at = (p, { peek = false } = {}) => { for (let i = cur; i < words.length; i++) if (norm(words[i].w).startsWith(norm(p))) { if (!peek) cur = i + 1; return words[i].s; } throw new Error('Wort nicht gefunden: ' + p); };
  for (const w of words) w.c = capMap[w.w] ?? w.w;
  const chunks = []; let c = null;
  words.forEach((w, i) => { if (!c) chunks.push(c = { s: w.s, ws: [] }); c.ws.push(w); c.e = w.e; const nx = words[i + 1];
    if (/[.?!:,…]$/.test(w.w) || c.ws.length >= 3 || c.ws.map(x => x.c).join(' ').length > 15 || (nx && nx.s - w.e > 0.35)) c = null; });
  chunks.forEach((x, i) => { x.end = Math.min(chunks[i + 1]?.s ?? 1e9, x.e + 0.5); });
  return { words, at, chunks, duration: words[words.length - 1].e + tail };
}
function subs(ctx, c, t, y) {
  const gap = 22, size0 = 88; ctx.letterSpacing = '0px'; let size = size0; const ws = c.ws.map(w => w.c);
  const meas = () => { ctx.font = `900 ${size}px ${FONT}`; return ws.map(s => ctx.measureText(s).width); };
  let m = meas(); while (m.reduce((a, b) => a + b, 0) + gap * (ws.length - 1) > 940) { size -= 2; m = meas(); }
  let x = W / 2 - (m.reduce((a, b) => a + b, 0) + gap * (ws.length - 1)) / 2; const k = 0.85 + 0.15 * easeOut(clamp((t - c.s + 0.05) / 0.12));
  scaled(ctx, W / 2, y, k, () => c.ws.forEach((w, i) => { const next = c.ws[i + 1]; const on = t >= w.s - 0.03 && (!next || t < next.s - 0.03);
    text(ctx, w.c, x + m[i] / 2, y, { size, color: on ? '#ffe14a' : '#fff', stroke: size * 0.26, strokeColor: '#1d1424' }); x += m[i] + gap; }));
}
/** scenes: [{start, draw(ctx,lt,t), punch, subY, noSubs}] */
export function run({ scenes, chunks, duration, sfx = [], shakes = [], subY = 1370, over }) {
  const ctx = document.getElementById('out').getContext('2d'); scenes.sort((a, b) => a.start - b.start);
  window.DURATION = duration;
  window.SFX_EVENTS = [...sfx, ...scenes.slice(1).filter(s => !s.noWhoosh).map(s => ({ t: Math.max(0, s.start - 0.06), type: 'swipe' }))].sort((a, b) => a.t - b.t);
  const cover = new URLSearchParams(location.search).get('cover');
  window.renderFrame = (t, q = 0.9) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const s = [...scenes].reverse().find(s => t >= s.start) || scenes[0], lt = t - s.start;
    // Punch-Zoom beim Schnitt + langsames Heranfahren + Wackler
    const z = 1 + 0.10 * Math.pow(1 - clamp(lt / 0.22), 2) + Math.min(0.03, lt * 0.012); let sx = 0, sy = 0;
    for (const q of shakes) if (t >= q && t < q + 0.35) { const a = 22 * (1 - (t - q) / 0.35); sx += Math.sin(t * 95) * a; sy += Math.cos(t * 80) * a; }
    ctx.save(); ctx.translate(W / 2 + sx, 900 + sy); ctx.scale(z, z); ctx.translate(-W / 2, -900); s.draw(ctx, lt, t); ctx.restore();
    if (s.over) s.over(ctx, lt, t);
    if (!window.NO_SUBS) { const c = chunks.find(c => t >= c.s - 0.05 && t < c.end - 0.05); if (c && !s.noSubs) subs(ctx, c, t, s.subY || subY); }
    adLabel(ctx);
    return ctx.canvas.toDataURL('image/jpeg', q);
  };
}
