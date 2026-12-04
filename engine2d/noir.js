// 2D-Engine „Meistgesucht“ (Flat-Vector, dunkel, Karten/Globus via d3-geo)
import { geoOrthographic, geoMercator, geoPath, geoCentroid, geoDistance } from 'd3-geo';
import { feature } from 'topojson-client';

export const W = 720, H = 1280;
export const out = document.getElementById('out'); export const octx = out.getContext('2d');
export const buf = document.createElement('canvas'); buf.width = W; buf.height = H; export const ctx = buf.getContext('2d');
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
export const ease = k => { k = clamp(k); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
export const back = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
export const YEL = '#ffd43b', RED = '#e8352b', CREAM = '#efe6d2';

// ---------- Geo-Daten ----------
const topo = await (await fetch('/node_modules/world-atlas/countries-50m.json')).json();
export const countries = feature(topo, topo.objects.countries).features;
export const land = feature(topo, topo.objects.land);
export const country = id => countries.find(f => f.id === id);
export const CITY = { wien: [16.37, 48.21], muenchen: [11.58, 48.14], aschheim: [11.72, 48.17], manila: [120.98, 14.6], minsk: [27.56, 53.9], moskau: [37.62, 55.75], london: [-0.13, 51.5], badvoeslau: [16.2, 47.97], singapur: [103.82, 1.35], berlin: [13.4, 52.52], zuerich: [8.54, 47.37], regensdorf: [8.47, 47.43], goldach: [9.47, 47.47], frauenfeld: [8.9, 47.56], lagomera: [-17.25, 28.1], rom: [12.5, 41.9], paris: [2.35, 48.86], palermo: [13.36, 38.12], castelvetrano: [12.79, 37.68], campobello: [12.75, 37.63], florenz: [11.26, 43.77], mailand: [9.19, 45.46], capaci: [13.24, 38.17] };

function noisePattern(c1, c2, c3, seed = 3, size = 256, blobs = 160) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); const r = rng(seed);
  g.fillStyle = c1; g.fillRect(0, 0, size, size);
  for (let i = 0; i < blobs; i++) { const x = r() * size, y = r() * size, rr = 8 + r() * 40; const gr = g.createRadialGradient(x, y, 0, x, y, rr); const col = r() < 0.5 ? c2 : c3; gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) { g.save(); g.translate(dx, dy); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); g.restore(); } }
  return c;
}
const landPat = ctx.createPattern(noisePattern('#6b7a3c', 'rgba(140,150,80,0.55)', 'rgba(70,85,40,0.6)', 5), 'repeat');
const seaPat = ctx.createPattern(noisePattern('#1d4f8f', 'rgba(40,100,170,0.5)', 'rgba(15,45,95,0.6)', 9), 'repeat');

// ---------- Hintergründe ----------
export function bg(top, bottom) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
const starPts = (() => { const r = rng(42); return Array.from({ length: 220 }, () => [r() * W, r() * H, r() * 1.6 + 0.3, r()]); })();
export function stars(T = 0, a = 1) { for (const [x, y, s, p] of starPts) { ctx.globalAlpha = a * (0.4 + 0.6 * Math.abs(Math.sin(T * 1.5 + p * 9))); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, s, s); } ctx.globalAlpha = 1; }
export function glow(x, y, r, col) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
export function beams(T, col = 'rgba(255,255,255,0.07)') { for (const [x, a] of [[W * 0.25, -0.35], [W * 0.75, 0.35]]) { ctx.save(); ctx.translate(x, -40); ctx.rotate(a + Math.sin(T * 0.6 + x) * 0.08); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(160, H); ctx.lineTo(-160, H); ctx.fill(); ctx.restore(); } }
export function ground(y, col = '#2a2420') { ctx.fillStyle = col; ctx.fillRect(0, y, W, H - y); }
export function skyline(y, { seed = 1, col = '#7a5a50', win = '#2a2030', lit = '#ffd98a', dark = false, spire = false } = {}) {
  const r = rng(seed); let x = -20;
  while (x < W + 20) { const w = 70 + r() * 70, h = 90 + r() * 150; ctx.fillStyle = col; ctx.fillRect(x, y - h, w, h); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + w - 8, y - h, 8, h);
    ctx.fillStyle = dark ? '#3a3036' : '#5a4048'; ctx.beginPath(); ctx.moveTo(x - 6, y - h); ctx.lineTo(x + w / 2, y - h - 26); ctx.lineTo(x + w + 6, y - h); ctx.fill();
    for (let wy = y - h + 18; wy < y - 24; wy += 34) for (let wx = x + 12; wx < x + w - 18; wx += 26) { ctx.fillStyle = r() < (dark ? 0.35 : 0.15) ? lit : win; ctx.fillRect(wx, wy, 13, 17); }
    x += w + 4; }
  if (spire) { ctx.fillStyle = '#3a2a38'; ctx.beginPath(); ctx.moveTo(W * 0.78, y - 520); ctx.lineTo(W * 0.74, y); ctx.lineTo(W * 0.82, y); ctx.fill(); }
}
export function tower(x, y, w, h, label, T = 0) {
  ctx.fillStyle = '#2c4a7a'; ctx.fillRect(x, y - h, w, h); ctx.fillStyle = '#20385e'; ctx.fillRect(x + w, y - h + 14, 26, h - 14);
  const r = rng(7); for (let wy = y - h + 70; wy < y - 10; wy += 22) for (let wx = x + 12; wx < x + w - 10; wx += 18) { ctx.fillStyle = r() < 0.55 ? '#ffe08a' : '#3e5f92'; ctx.fillRect(wx, wy, 10, 13); }
  ctx.fillStyle = '#16233a'; ctx.fillRect(x + w * 0.12, y - h + 14, w * 0.76, 40); txt(label, x + w / 2, y - h + 35, 30, '#fff', { stroke: 0 });
}
export function windowFrame(x, y, w, h, sky = ['#9ccbe8', '#e8d0a0']) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#4a3428'; ctx.lineWidth = 12; ctx.strokeRect(x, y, w, h); ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.lineWidth = 7; ctx.stroke(); }
export function moon(x, y, r) { glow(x, y, r * 3, 'rgba(255,250,220,0.18)'); ctx.fillStyle = '#f4efd8'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.25, 0, 7); ctx.arc(x + r * 0.35, y + r * 0.3, r * 0.15, 0, 7); ctx.fill(); }

// ---------- Text ----------
export function txt(s, x, y, size, fill = '#fff', { stroke = 0.16, align = 'center', font = 'Anton', rot = 0, shadow = true, alpha = 1 } = {}) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (shadow) { ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = size * 0.25; ctx.shadowOffsetY = size * 0.06; }
  if (stroke) { ctx.lineWidth = size * stroke; ctx.strokeStyle = '#111'; ctx.strokeText(s, 0, 0); ctx.shadowColor = 'transparent'; }
  ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
export function popTxt(s, x, y, size, fill, k, opts = {}) { const sc = back(k); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); txt(s, 0, 0, size, fill, opts); ctx.restore(); }
export function seriesTitle(a = 1) { txt('JEDES LAND UND SEINE', W / 2, 92, 34, '#fff', { alpha: a }); txt('MEISTGESUCHTE PERSON', W / 2, 140, 62, YEL, { alpha: a }); }
export function locLabel(l1, l2, lt) { // Schreibmaschinen-Label oben links
  const n1 = Math.floor(clamp(lt / 0.6) * l1.length), n2 = Math.floor(clamp((lt - 0.5) / 0.6) * (l2 || '').length);
  ctx.save(); ctx.font = '27px JBMono'; const w = Math.max(ctx.measureText(l1).width, 160) + 44; const h = l2 ? 76 : 56;
  ctx.fillStyle = 'rgba(14,14,20,0.85)'; ctx.fillRect(56, 104, w, h); ctx.fillStyle = YEL; ctx.fillRect(56, 104, 5, h);
  ctx.fillStyle = '#f2f2f2'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(l1.slice(0, n1), 76, 132);
  if (l2) { ctx.font = '17px JBMono'; ctx.fillStyle = '#a8a8a8'; ctx.fillText(l2.slice(0, n2), 76, 160); } ctx.restore();
}
export function stamp(s, x, y, k, { rot = -0.08, col = RED, size = 40, fill = null } = {}) {
  if (k <= 0) return; const sc = lerp(2.2, 1, easeOut(k)); ctx.save(); ctx.globalAlpha = clamp(k * 3); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `${size}px Anton`; const w = ctx.measureText(s).width + 30, h = size * 1.35;
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(-w / 2, -h / 2, w, h); }
  ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.fillStyle = fill ? '#fff' : col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 2); ctx.restore();
}
// Untertitel: 1–3 Wörter, aktives Wort gelb (oder Schlüsselwörter immer gelb)
export function makeChunks(words, capMap = {}, maxWords = 3) {
  const out = []; let cur = [];
  const flush = () => { if (cur.length) out.push({ s: cur[0].s, e: cur[cur.length - 1].e, wordsT: cur }); cur = []; };
  for (const x of words) { cur.push({ w: capMap[x.w.replace(/[.,!?:]/g, '').toLowerCase()] ? capMap[x.w.replace(/[.,!?:]/g, '').toLowerCase()] + (x.w.match(/[.,!?:]$/) || [''])[0] : x.w, s: x.s, e: x.e }); if (cur.length >= maxWords || /[.!?:,]$/.test(x.w)) flush(); }
  flush(); out.forEach((c, i) => c.end = i + 1 < out.length ? out[i + 1].s : c.e + 1.2); return out;
}
export function caption(ch, T, y = H * 0.36, keys = []) {
  if (!ch || window.NO_SUBS) return; const size = 60; octx.save(); octx.font = `${size}px Anton`; octx.textBaseline = 'middle'; octx.lineJoin = 'round';
  const sp = octx.measureText(' ').width; const ws = ch.wordsT.map(x => ({ ...x, wW: octx.measureText(x.w).width }));
  const lines = [[]]; let lw = 0; for (const x of ws) { if (lw + x.wW > 600 && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push(x); lw += x.wW + sp; }
  const k = clamp((T - ch.s + 0.04) / 0.1); const sc = 0.88 + 0.12 * easeOut(k);
  octx.translate(W / 2, y); octx.scale(sc, sc); octx.translate(-W / 2, -y);
  lines.forEach((ln, li) => { const tw = ln.reduce((a, x) => a + x.wW, 0) + sp * (ln.length - 1); let x = W / 2 - tw / 2; const yy = y + (li - (lines.length - 1) / 2) * size * 1.08;
    for (const wd of ln) { const key = keys.some(kk => wd.w.toLowerCase().startsWith(kk)); const active = T >= wd.s - 0.03;
      if (!active) { x += wd.wW + sp; continue; }
      octx.shadowColor = 'rgba(0,0,0,0.6)'; octx.shadowBlur = 14; octx.shadowOffsetY = 4; octx.lineWidth = 10; octx.strokeStyle = '#111'; octx.strokeText(wd.w, x, yy); octx.shadowColor = 'transparent';
      octx.fillStyle = key ? YEL : '#fff'; octx.fillText(wd.w, x, yy); x += wd.wW + sp; } });
  octx.restore();
}

// ---------- Figuren ----------
export function person(x, y, s = 1, { shirt = '#3a5a9a', pants = '#22252e', hair = '#3a2a20', skin = '#f0c8a0', suit = false, tie = null, walk = 0, T = 0, sil = false, cassock = false, hairLong = false, glasses = false, armUp = 0, box = false } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * 1.18, s * 1.18);
  const sw = walk ? Math.sin(T * 7) * 0.45 * walk : 0; const bob = walk ? Math.abs(Math.sin(T * 7)) * 3 : 0; ctx.translate(0, -bob);
  const C = c => sil ? '#050505' : c;
  if (sil) { ctx.shadowColor = 'rgba(255,190,60,0.9)'; ctx.shadowBlur = 10; }
  // Beine
  for (const [dx, a] of [[-11, sw], [11, -sw]]) { ctx.save(); ctx.translate(dx, -92); ctx.rotate(a); ctx.fillStyle = C(cassock ? '#111' : pants); ctx.fillRect(-9, 0, 18, 88); ctx.fillStyle = C('#15120f'); ctx.fillRect(-11, 84, 24, 9); ctx.restore(); }
  // Körper
  if (cassock) { ctx.fillStyle = C('#121212'); ctx.beginPath(); ctx.moveTo(-30, -168); ctx.lineTo(30, -168); ctx.lineTo(40, -10); ctx.lineTo(-40, -10); ctx.fill(); if (!sil) { ctx.fillStyle = '#d8b040'; ctx.fillRect(-3, -150, 6, 34); ctx.fillRect(-12, -140, 24, 6); } }
  else { ctx.fillStyle = C(suit ? '#1c1f28' : shirt); roundRect(-30, -170, 60, 84, 12); ctx.fill();
    if (suit && !sil) { ctx.fillStyle = '#f2f2f2'; ctx.beginPath(); ctx.moveTo(-10, -170); ctx.lineTo(10, -170); ctx.lineTo(0, -132); ctx.fill(); if (tie) { ctx.fillStyle = tie; ctx.beginPath(); ctx.moveTo(-4, -166); ctx.lineTo(4, -166); ctx.lineTo(6, -128); ctx.lineTo(0, -120); ctx.lineTo(-6, -128); ctx.fill(); } } }
  // Arme
  for (const [dx, a] of [[-36, -sw * 0.8], [36, sw * 0.8 - armUp]]) { ctx.save(); ctx.translate(dx, -164); ctx.rotate(a); ctx.fillStyle = C(cassock ? '#121212' : suit ? '#1c1f28' : shirt); roundRect(-8, 0, 16, 70, 7); ctx.fill(); ctx.fillStyle = C(skin); ctx.beginPath(); ctx.arc(0, 74, 9, 0, 7); ctx.fill(); ctx.restore(); }
  if (box && !sil) { ctx.fillStyle = '#b08850'; ctx.fillRect(-26, -112, 52, 40); ctx.fillStyle = '#8a6a3a'; ctx.fillRect(-26, -112, 52, 7); }
  // Kopf
  ctx.fillStyle = C(skin); ctx.fillRect(-7, -184, 14, 16); ctx.beginPath(); ctx.ellipse(0, -208, 25, 29, 0, 0, 7); ctx.fill();
  ctx.fillStyle = C(hair); ctx.beginPath(); ctx.ellipse(0, -222, 27, 18, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-27, -224, 10, 22);
  if (cassock && !sil) { ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.ellipse(0, -186, 20, 18, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#111'; ctx.fillRect(-26, -258, 52, 34); ctx.fillRect(-32, -228, 64, 6); }
  if (hairLong && !sil) { ctx.fillRect(-28, -222, 12, 50); ctx.fillRect(16, -222, 12, 50); }
  if (!sil) { ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(-8, -206, 2.6, 0, 7); ctx.arc(9, -206, 2.6, 0, 7); ctx.fill(); if (glasses) { ctx.fillStyle = '#111'; ctx.fillRect(-19, -211, 16, 9); ctx.fillRect(3, -211, 16, 9); ctx.fillRect(-3, -208, 6, 2); } ctx.strokeStyle = '#7a4a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-5, -192); ctx.lineTo(5, -192); ctx.stroke(); }
  ctx.restore();
}
export function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function silhouette(x, y, s, variant, T) { // Hook-Silhouetten
  const o = [{ box: true }, { armUp: 2.4 }, {}, { walk: 0.6 }, { armUp: 0.6 }, {}][variant % 6];
  person(x, y, s, { ...o, sil: true, T });
}

// ---------- Requisiten ----------
export function coin(x, y, r, spin = 0, label = '€') { const sx = Math.abs(Math.cos(spin)) * 0.85 + 0.15; ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1); glow(0, 0, r * 2, 'rgba(255,200,60,0.15)');
  ctx.fillStyle = '#c99a1e'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.fillStyle = '#f2c43a'; ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, 7); ctx.fill();
  ctx.fillStyle = '#b98a10'; ctx.font = `${r * 1.1}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 2); ctx.restore(); }
export function bill(x, y, rot, s = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = '#3f8a4a'; ctx.fillRect(-26, -13, 52, 26); ctx.strokeStyle = '#2a6a34'; ctx.lineWidth = 3; ctx.strokeRect(-21, -9, 42, 18); ctx.fillStyle = '#2a6a34'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, 7); ctx.fill(); ctx.restore(); }
export function moneyRain(T, n = 40, s = 1) { const r = rng(11); for (let i = 0; i < n; i++) { const x = r() * W, sp = 120 + r() * 160, y = ((r() * H + T * sp) % (H + 80)) - 40; bill(x + Math.sin(T * 2 + i) * 20, y, T * (r() - 0.5) * 3 + i, s * (0.7 + r() * 0.6)); } }
export function paper(x, y, w, h, rot, title = '', { sub = '', lines = 9, col = CREAM, redLines = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  let yy = -h / 2 + 30; if (title) { ctx.fillStyle = '#222'; ctx.font = `${Math.min(34, w / 9)}px Anton`; ctx.textAlign = 'center'; ctx.fillText(title, 0, yy + 10); yy += 34; }
  if (sub) { ctx.fillStyle = RED; ctx.font = '14px JBMono'; ctx.textAlign = 'center'; ctx.fillText(sub, 0, yy); yy += 22; }
  for (let i = 0; i < lines; i++) { ctx.fillStyle = i < redLines ? 'rgba(220,60,40,0.75)' : 'rgba(60,60,70,0.55)'; ctx.fillRect(-w / 2 + 22, yy + i * 22, (w - 44) * (i % 3 === 2 ? 0.6 : 0.95), 7); }
  ctx.restore();
}
export function face(x, y, s = 1, { hair = '#3a2a20', skin = '#f0c8a0', suit = true } = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = suit ? '#1c2a48' : '#3a5a9a'; ctx.beginPath(); ctx.ellipse(0, 46, 46, 30, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-9, 18); ctx.lineTo(9, 18); ctx.lineTo(0, 40); ctx.fill();
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(0, -4, 24, 28, 0, 0, 7); ctx.fill(); ctx.fillStyle = hair; ctx.beginPath(); ctx.ellipse(0, -18, 26, 16, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-26, -20, 9, 16);
  ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(-8, -3, 2.6, 0, 7); ctx.arc(8, -3, 2.6, 0, 7); ctx.fill(); ctx.restore(); }
export function poster(x, y, s, name, sub = 'GESUCHT VON DEUTSCHLAND', rot = 0, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#efe2c2'; ctx.fillRect(-110, -150, 220, 300); ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; ctx.strokeRect(-100, -140, 200, 280);
  ctx.fillStyle = '#b8261e'; ctx.font = '48px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('GESUCHT', 0, -106);
  ctx.fillStyle = '#c9c2b0'; ctx.fillRect(-62, -78, 124, 116); ctx.save(); ctx.beginPath(); ctx.rect(-62, -78, 124, 116); ctx.clip(); face(0, -14, 1.25); ctx.restore(); ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.strokeRect(-62, -78, 124, 116);
  ctx.fillStyle = '#222'; ctx.font = '26px Anton'; ctx.fillText(name, 0, 66); ctx.fillStyle = '#b8261e'; ctx.font = '11px JBMono'; ctx.fillText(sub, 0, 92); ctx.restore();
}
export function passport(x, y, rot, s = 1, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * back(k), s * back(k)); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 16; ctx.fillStyle = '#7a1c22'; ctx.fillRect(-70, -95, 140, 190); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#d8a94a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -20, 30, 0, 7); ctx.stroke(); ctx.fillStyle = '#d8a94a'; ctx.font = '26px Anton'; ctx.textAlign = 'center'; ctx.fillText('PASS', 0, 46); ctx.font = '11px JBMono'; ctx.fillText('NAME: ?????', 0, 70); ctx.restore(); }
export function magnifier(x, y, r, rot = 0.6) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(200,230,255,0.12)'; ctx.fill(); ctx.rotate(rot); ctx.fillStyle = '#ddd'; ctx.fillRect(r, -8, r * 0.9, 16); ctx.restore(); }
export function jet(x, y, rot, s = 1, col = '#f2f2f2') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(0, 0, 28, 6, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-8, -24); ctx.lineTo(-14, -24); ctx.lineTo(-6, 0); ctx.lineTo(-14, 24); ctx.lineTo(-8, 24); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-28, -10); ctx.lineTo(-31, -10); ctx.lineTo(-27, 0); ctx.lineTo(-31, 10); ctx.lineTo(-28, 10); ctx.fill(); ctx.restore(); }
export function board(x, y, rows, hi, lt) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#121418'; ctx.fillRect(-300, -160, 600, 330); ctx.strokeStyle = '#333'; ctx.lineWidth = 4; ctx.strokeRect(-300, -160, 600, 330);
  ctx.fillStyle = YEL; ctx.font = '30px Anton'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('ABFLUG', -280, -128);
  rows.forEach((r, i) => { const yy = -78 + i * 52; if (i === hi) { ctx.fillStyle = 'rgba(80,200,90,0.18)'; ctx.fillRect(-292, yy - 22, 584, 44); }
    ctx.font = '22px JBMono'; ctx.fillStyle = '#f0f0f0'; ctx.fillText(r[0], -280, yy); ctx.fillText(r[1], -170, yy); ctx.fillStyle = i === hi ? '#6ee07a' : r[2] === 'VERSPÄTET' ? '#ff7a5a' : '#bbb'; ctx.fillText(r[2], 110, yy); }); ctx.restore(); }
export function bars(x, y, w, h) { ctx.fillStyle = '#3a3e46'; for (let i = 0; i <= 8; i++) ctx.fillRect(x + i * w / 8 - 6, y, 12, h); ctx.fillRect(x - 10, y, w + 20, 14); ctx.fillRect(x - 10, y + h - 14, w + 20, 14); }

// ---------- Flaggen ----------
export function flag(code, x, y, w, h, g = ctx) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const F = (c, a, b, cc, d) => { g.fillStyle = c; g.fillRect(a, b, cc, d); };
  if (code === 'de') { F('#111', x, y, w, h / 3); F('#dd0000', x, y + h / 3, w, h / 3); F('#ffce00', x, y + 2 * h / 3, w, h / 3 + 1); }
  else if (code === 'at') { F('#c8102e', x, y, w, h); F('#fff', x, y + h / 3, w, h / 3); }
  else if (code === 'fr') { F('#0055a4', x, y, w / 3, h); F('#fff', x + w / 3, y, w / 3, h); F('#ef4135', x + 2 * w / 3, y, w / 3 + 1, h); }
  else if (code === 'it') { F('#009246', x, y, w / 3, h); F('#fff', x + w / 3, y, w / 3, h); F('#ce2b37', x + 2 * w / 3, y, w / 3 + 1, h); }
  else if (code === 'jp') { F('#fff', x, y, w, h); g.fillStyle = '#bc002d'; g.beginPath(); g.arc(x + w / 2, y + h / 2, h * 0.3, 0, 7); g.fill(); }
  else if (code === 'fi') { F('#fff', x, y, w, h); F('#003580', x, y + h * 0.39, w, h * 0.22); F('#003580', x + w * 0.28, y, h * 0.22, h); }
  else if (code === 'us') { for (let i = 0; i < 13; i++) F(i % 2 ? '#fff' : '#b22234', x, y + i * h / 13, w, h / 13 + 1); F('#3c3b6e', x, y, w * 0.4, h * 7 / 13); g.fillStyle = '#fff'; for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) { g.beginPath(); g.arc(x + w * 0.4 * ((c + (r % 2 ? 1 : 0.5)) / 6), y + h * 7 / 13 * ((r + 0.7) / 10), h * 0.012, 0, 7); g.fill(); } }
  else if (code === 'gb') { F('#012169', x, y, w, h); g.strokeStyle = '#fff'; g.lineWidth = h * 0.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + h); g.moveTo(x + w, y); g.lineTo(x, y + h); g.stroke(); g.strokeStyle = '#c8102e'; g.lineWidth = h * 0.07; g.stroke(); F('#fff', x, y + h * 0.37, w, h * 0.26); F('#fff', x + w / 2 - h * 0.13, y, h * 0.26, h); F('#c8102e', x, y + h * 0.42, w, h * 0.16); F('#c8102e', x + w / 2 - h * 0.08, y, h * 0.16, h); }
  else if (code === 'br') { F('#009c3b', x, y, w, h); g.fillStyle = '#ffdf00'; g.beginPath(); g.moveTo(x + w * 0.08, y + h / 2); g.lineTo(x + w / 2, y + h * 0.1); g.lineTo(x + w * 0.92, y + h / 2); g.lineTo(x + w / 2, y + h * 0.9); g.fill(); g.fillStyle = '#002776'; g.beginPath(); g.arc(x + w / 2, y + h / 2, h * 0.24, 0, 7); g.fill(); }
  else if (code === 'ch') { F('#da291c', x, y, w, h); const a = h * 0.62, t = a * 0.3, cx = x + w / 2, cy = y + h / 2; F('#fff', cx - t / 2, cy - a / 2, t, a); F('#fff', cx - a / 2, cy - t / 2, a, t); }
  else if (code === 'es') { F('#aa151b', x, y, w, h); F('#f1bf00', x, y + h / 4, w, h / 2); }
  else if (code === 'ru') { F('#fff', x, y, w, h / 3); F('#0039a6', x, y + h / 3, w, h / 3); F('#d52b1e', x, y + 2 * h / 3, w, h / 3 + 1); }
  g.restore();
}
export function wavyFlag(code, T, y0 = 140, h = 380) { // wehende Flagge über volle Breite
  const off = document.createElement('canvas'); off.width = W; off.height = h; const o = off.getContext('2d'); const save = ctx;
  flag(code, 0, 0, W, h, o);
  for (let x = 0; x < W; x += 6) { const dy = Math.sin(x * 0.012 + T * 3) * 14; const sh = 0.82 + 0.18 * Math.sin(x * 0.012 + T * 3 + 1); ctx.drawImage(off, x, 0, 6, h, x, y0 + dy, 6, h); ctx.fillStyle = `rgba(0,0,0,${(1 - sh) * 1.2})`; ctx.fillRect(x, y0 + dy, 6, h); }
  const g = ctx.createLinearGradient(0, y0 + h * 0.55, 0, y0 + h + 20); g.addColorStop(0, 'rgba(8,8,10,0)'); g.addColorStop(1, 'rgba(8,8,10,1)'); ctx.fillStyle = g; ctx.fillRect(0, y0, W, h + 30);
}
// ---------- Globus / Karten ----------
export function globe(cx, cy, r, lon, lat, { cross = null, hl = null, hlCol = 'rgba(255,255,255,0.9)' } = {}) {
  const proj = geoOrthographic().scale(r).translate([cx, cy]).rotate([-lon, -lat]).clipAngle(90); const path = geoPath(proj, ctx);
  glow(cx, cy, r * 1.35, 'rgba(80,150,255,0.25)');
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); ctx.fillStyle = seaPat; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  ctx.beginPath(); path(land); ctx.fillStyle = landPat; ctx.fill();
  if (hl) { ctx.beginPath(); path(country(hl)); ctx.fillStyle = hlCol; ctx.fill(); }
  const sh = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r); sh.addColorStop(0, 'rgba(255,255,255,0.12)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,30,0.55)'); ctx.fillStyle = sh; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  ctx.restore(); ctx.strokeStyle = 'rgba(140,190,255,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  if (cross) { const p = proj(cross); if (p) crosshair(p[0], p[1], 22); }
  return proj;
}
export function crosshair(x, y, r, col = YEL) { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.moveTo(x - r * 1.5, y); ctx.lineTo(x - r * 0.4, y); ctx.moveTo(x + r * 0.4, y); ctx.lineTo(x + r * 1.5, y); ctx.moveTo(x, y - r * 1.5); ctx.lineTo(x, y - r * 0.4); ctx.moveTo(x, y + r * 0.4); ctx.lineTo(x, y + r * 1.5); ctx.stroke(); }
export function mapView(center, scale, { hl = [], dim = false } = {}) {
  const proj = geoMercator().center(center).scale(scale).translate([W / 2, H / 2]); const path = geoPath(proj, ctx);
  ctx.fillStyle = seaPat; ctx.fillRect(0, 0, W, H); ctx.beginPath(); path(land); ctx.fillStyle = landPat; ctx.fill();
  ctx.strokeStyle = 'rgba(30,40,20,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (const f of countries) path(f); ctx.stroke();
  for (const [id, col] of hl) { ctx.beginPath(); path(country(id)); ctx.fillStyle = col; ctx.fill(); }
  if (dim) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, H); }
  return proj;
}
export function countryFlag(proj, id, code, k = 1) { // Land in Flaggenfarben + weiße Kontur + Zielrahmen
  const f = country(id); const path = geoPath(proj, ctx); const b = path.bounds(f); const cx = (b[0][0] + b[1][0]) / 2, cy = (b[0][1] + b[1][1]) / 2;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(back(k), back(k)); ctx.translate(-cx, -cy);
  ctx.beginPath(); path(f); ctx.save(); ctx.clip(); flag(code, b[0][0], b[0][1], b[1][0] - b[0][0], b[1][1] - b[0][1]); ctx.restore();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); path(f); ctx.stroke(); ctx.restore();
  const R = Math.max(b[1][0] - b[0][0], b[1][1] - b[0][1]) * 0.75; ctx.strokeStyle = 'rgba(255,220,120,0.5)'; ctx.lineWidth = 2; for (const m of [1, 1.45, 1.9]) { ctx.beginPath(); ctx.arc(cx, cy, R * m, 0, 7); ctx.stroke(); }
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; const q = R * 1.05, L = 34; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.beginPath(); ctx.moveTo(cx + sx * q, cy + sy * q - sy * L); ctx.lineTo(cx + sx * q, cy + sy * q); ctx.lineTo(cx + sx * q - sx * L, cy + sy * q); ctx.stroke(); }
}
export function cityDot(proj, ll, name, col = '#fff') { const [x, y] = proj(ll); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.stroke(); ctx.font = '18px JBMono'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6; ctx.fillText(name, x + 14, y); ctx.shadowBlur = 0; return [x, y]; }
export function flight(proj, a, b, k, { col = RED, plane = true, curve = 0.25 } = {}) {
  const [x1, y1] = proj(a), [x2, y2] = proj(b); const mx = (x1 + x2) / 2 - (y2 - y1) * curve, my = (y1 + y2) / 2 + (x2 - x1) * curve; const P = t => [(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2];
  ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.setLineDash([16, 10]); ctx.beginPath(); for (let t = 0; t <= k; t += 0.01) { const p = P(t); t === 0 ? ctx.moveTo(...p) : ctx.lineTo(...p); } ctx.stroke(); ctx.setLineDash([]);
  if (plane && k > 0.02) { const p = P(k), q = P(Math.max(0, k - 0.02)); jet(p[0], p[1], Math.atan2(p[1] - q[1], p[0] - q[0]), 1.1); }
}

// ---------- Komposition ----------
const grainC = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const id = g.createImageData(256, 256); const r = rng(77); for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 9; } g.putImageData(id, 0, 0); return c; })();
export function compose(T, { zoom = 1, whip = 0, dir = 0, flash = 0 } = {}) {
  octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const draw = (dx, dy, a) => { octx.globalAlpha = a; octx.save(); octx.translate(W / 2 + dx, H / 2 + dy); octx.scale(zoom, zoom); octx.drawImage(buf, -W / 2, -H / 2); octx.restore(); };
  if (whip > 0.01) { const n = 7; for (let i = 0; i < n; i++) { const o = (i / (n - 1) - 0.5) * whip * 160; draw(dir ? 0 : o, dir ? o : 0, 1 / n * 1.6); } octx.globalAlpha = 1; } else draw(0, 0, 1);
  octx.globalAlpha = 1;
  const vg = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  octx.save(); octx.globalAlpha = 0.9; const ox = (T * 997) % 256, oy = (T * 613) % 256; octx.translate(-ox, -oy); octx.fillStyle = octx.createPattern(grainC, 'repeat'); octx.fillRect(0, 0, W + 256, H + 256); octx.restore();
  if (flash > 0) { octx.fillStyle = `rgba(255,255,255,${flash})`; octx.fillRect(0, 0, W, H); }
}
