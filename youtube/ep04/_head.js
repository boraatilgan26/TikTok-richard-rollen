// Folge 4 – „Immobilien nach 10 Jahren steuerfrei verkaufen“ (Richard 2.0, 16:9). Fakten: § 23 Abs. 1 Nr. 1 EStG (10 J., Notarvertrag→Notarvertrag),
// Eigennutzung (Verkaufsjahr + 2 Vorjahre), Freigrenze 1.000 € (§ 23 Abs. 3 S. 5), AfA-Hinzurechnung (§ 23 Abs. 3 S. 4), 3-Objekt-Grenze (gewerbl. Grundstückshandel), Gesamtrechtsnachfolge.
import {
  W, H, FLOOR, GOLD, RED, WHITE, GREEN, BLUE, TEAL, GRAY, x, clamp, lerp, easeOut, easeInOut, pop, fade, fadeOut,
  text, measure, pill, stamp, panel, neon, neonCircle, arrow, coin, coinFlow, bar, check, cross, strike, reflect, setup, wi, STATE,
} from '/engine/core.js';
import { actor } from '/engine/characters.js';
import { SETS, palm, building, house, yacht, doc, chartLine, moneyStack, gift, hourglass, factory, calendar, paragraph, etfJar, scales, jet, wanted, terminal, payCard, newspaper, moscow } from '/engine/sets.js';

const base = new URL('.', import.meta.url);
const load = async f => (await fetch(new URL(f, base))).json();
const [words, mouth, chapters] = await Promise.all([load('words.json'), load('mouth.json'), load('chapters.json')]);
STATE.words = words;
const DURATION = words[words.length - 1].e + 1.6;

// ---------- Anker: Wörter in Skript-Reihenfolge ----------
let CUR = 0;
/** Startzeit des nächsten Worts, das mit prefix beginnt (Cursor läuft weiter) */
const w = prefix => { const i = wi(prefix, CUR); CUR = i + 1; return words[i].s; };
const toChapter = ci => { CUR = words.findIndex(q => q.c === ci); };
const CH = chapters;

// ---------- UI-Helfer ----------
function bubble(px, py, str, { width = 520, size = 34, color = WHITE, alpha = 1, scale = 1, tail = 'left' } = {}) {
  if (alpha <= 0.001 || scale <= 0.001) return;
  x.save(); x.font = `800 ${size}px Inter`;
  const wordsArr = str.split(' '), lines = []; let line = '';
  for (const q of wordsArr) { const tst = line ? line + ' ' + q : q; if (x.measureText(tst).width > width - 50 && line) { lines.push(line); line = q; } else line = tst; }
  lines.push(line);
  const bw = Math.min(width, Math.max(...lines.map(l => x.measureText(l).width)) + 56), bh = lines.length * size * 1.3 + 36;
  x.globalAlpha *= alpha; x.translate(px, py); x.scale(scale, scale);
  x.beginPath(); x.roundRect(-bw / 2, -bh, bw, bh, 22);
  const tx = tail === 'left' ? -bw / 2 + 40 : tail === 'right' ? bw / 2 - 40 : 0;
  x.moveTo(tx - 14, 0); x.lineTo(tx + (tail === 'right' ? 20 : -20), 30); x.lineTo(tx + 14, 0);
  x.fillStyle = 'rgba(10,10,14,0.92)'; x.fill(); x.strokeStyle = color; x.lineWidth = 4; x.shadowColor = color; x.shadowBlur = 18; x.stroke();
  x.restore();
  lines.forEach((l, i) => text(l, px, py - bh * scale + (36 / 2 + size * 0.65 + i * size * 1.3) * scale, { size: size * scale, color, glow: 0.1, alpha }));
}
function box(px, py, w_, h_, label, { color = GOLD, sub = '', scale = 1, alpha = 1 } = {}) {
  if (scale <= 0.001) return;
  panel(px, py, w_, h_, { color, scale, alpha });
  const ls = Math.min(38, 38 * (w_ - 36) / measure(label, 38, 900, 2));
  text(label, px, py - (sub ? 16 : 0) * scale, { size: ls * scale, color, weight: 900, glow: 0.3, alpha, spacing: 2 });
  if (sub) text(sub, px, py + 26 * scale, { size: 24 * scale, color: WHITE, weight: 700, glow: 0.05, alpha: alpha * 0.85 });
}
function chapterTag(label) { pill(label, 40 + measure(label, 22, 800, 2.6) / 2 + 24, 52, { size: 22, color: GOLD }); }
function calc(lines, px, py, t, { size = 54, gap = 78, align = 'center' } = {}) {
  lines.forEach((l, i) => { const s = pop(t, l.t); if (s > 0) text(l.s, px, py + i * gap, { size: l.size || size, color: l.c || WHITE, weight: l.weight || 900, glow: 0.35, scale: s, align }); });
}
function bigMerke(t, T, l1, l2) {
  const cx = 840;
  text('MERKE', cx, 250, { size: 34, color: GRAY, spacing: 14, weight: 800, glow: 0, alpha: fade(t, T) });
  text(l1, cx, 370, { size: 70, color: WHITE, weight: 900, glow: 0.25, scale: pop(t, T + 0.25) });
  text(l2.s, cx, 480, { size: 84, color: GOLD, weight: 900, glow: 0.55, scale: pop(t, l2.t) });
}
function card(t, lt, num, title, sub) {
  const k = pop(t, CHC + 0.05, 0.5);
  text(num, W / 2, 330, { size: 40, color: GOLD, spacing: 18, weight: 800, glow: 0.4, alpha: fade(t, CHC) });
  neon([[[W / 2 - 300 * easeOut(lt / 0.6), 385], [W / 2 + 300 * easeOut(lt / 0.6), 385]]], GOLD, 4);
  text(title, W / 2, 470, { size: 104, color: WHITE, weight: 900, glow: 0.3, scale: k });
  if (sub) text(sub, W / 2, 570, { size: 44, color: GOLD, weight: 800, glow: 0.3, alpha: fade(t, CHC + 0.4) });
  // Fortschritt
  for (let i = 0; i < NCH; i++) { const on = i <= CHI; x.save(); x.fillStyle = on ? GOLD : 'rgba(255,255,255,0.18)'; if (on) { x.shadowColor = GOLD; x.shadowBlur = 14; } x.beginPath(); x.arc(W / 2 - (NCH - 1) * 25 + i * 50, 680, i === CHI ? 11 : 7, 0, Math.PI * 2); x.fill(); x.restore(); }
}
let CHC = 0, CHI = 0; const NCH = CH.length;
const chip = (t, T, s, px, py, color = GOLD, size = 30) => pill(s, px, py, { size, color, scale: pop(t, T) });
const R = (keys, o = {}) => actor('richard', { x: 480, talk: true, keys, ...o });
const sc = [];
const S = (start, def) => sc.push({ start, ...def });
const stageOf = (set, actors, extra, after) => t => { SETS[set](t); extra && extra(t); reflect(() => actors.forEach(a => a.draw(t))); after && after(t); };
const push = (z0 = 1, z1 = 1.06, cx = W / 2, cy = H / 2) => ({ from: { z: z0, cx, cy }, to: { z: z1, cx, cy } });
const close = (cx, cy = 470, z0 = 1.55, z1 = 1.65) => ({ from: { z: z0, cx, cy }, to: { z: z1, cx, cy } });

