// Folge 2 – „Wirecard: Wie 1,9 Milliarden Euro verschwanden“ (Richard 2.0, 16:9)
// Stand 01.12.2026: Urteil gegen Braun steht aus (Unschuldsvermutung). Marsalek flüchtig, mutmaßlich Moskau. Quellen siehe beschreibung.txt.
import {
  W, H, FLOOR, GOLD, RED, WHITE, GREEN, BLUE, TEAL, GRAY, x, clamp, lerp, easeOut, easeInOut, pop, fade, fadeOut,
  text, measure, pill, stamp, panel, neon, neonCircle, arrow, coin, coinFlow, bar, check, cross, strike, reflect, setup, wi, STATE,
} from '/engine/core.js';
import { actor } from '/engine/characters.js';
import { SETS, building, house, yacht, doc, chartLine, moneyStack, gift, hourglass, factory, calendar, paragraph, etfJar, scales, jet, wanted, terminal, payCard, newspaper, moscow } from '/engine/sets.js';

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


function chapterCardScene(ci, num, title, sub, iconFn) {
  const c = CH[ci]; toChapter(ci);
  S(c.card, { cut: 'none', sfx: [{ t: c.card + 0.05, type: 'rise' }, { t: c.card + 0.5, type: 'hit' }], stage: t => { SETS.stage(t, { a: 0.24, glow: RED }); iconFn && iconFn(t); }, ui: (t, lt) => { CHC = c.card; CHI = ci; card(t, lt, num, title, sub); } });
}
const ceo = (keys, o = {}) => actor('ceo', { x: 1400, keys, ...o });
const TAG = (s) => chapterTag(s);
function disclaimer(t) {
  const a = Math.min(fade(t, 0.6), fadeOut(t, 5.2)); if (a <= 0) return;
  panel(1560, 70, 640, 70, { color: GRAY, alpha: a, fill: 'rgba(8,8,12,0.75)', r: 14 });
  text('Nur zur Aufklärung · keine Rechts- oder Finanzberatung', 1560, 62, { size: 20, color: WHITE, weight: 700, glow: 0, alpha: a });
  text('Für alle Angeklagten gilt bis zum Urteil die Unschuldsvermutung', 1560, 88, { size: 17, color: GRAY, weight: 700, glow: 0, alpha: a });
}
function crash(t, x0, y0, w_, h_, pts, T, dur = 1.6, col = RED) { return chartLine(x0, y0, w_, h_, pts, col, clamp((t - T) / dur)); }

// =====================================================================
// INTRO
// =====================================================================
toChapter(0);
{
  const T0 = w('Im'), Tm = w('Milliarden'), Tg = w('geklaut'), Tv = w('verloren'), Td = w('Geld'), Te = w('existiert');
  S(0, {
    cam: push(1, 1.08), stage: t => SETS.stage(t, { glow: RED, a: 0.22 }),
    sfx: [{ t: 0.05, type: 'bass' }, { t: Tm, type: 'coins' }, { t: Tg, type: 'pop' }, { t: Tv, type: 'pop' }, { t: Te, type: 'hit' }],
    ui: t => {
      disclaimer(t);
      text('JUNI 2020', W / 2, 220, { size: 44, color: GRAY, spacing: 10, weight: 800, glow: 0, alpha: fade(t, 0.2) });
      const flick = t > Te ? (0.35 + 0.65 * Math.abs(Math.sin(t * 9)) * fadeOut(t, Te + 1.6, 1)) : 1;
      text('1.900.000.000 €', W / 2, 380, { size: 150, color: GOLD, weight: 900, glow: 0.6, scale: pop(t, 0.3), alpha: flick });
      if (t > Tg) { pill('GEKLAUT?', 720, 560, { size: 34, color: WHITE, scale: pop(t, Tg) }); cross(720, 560, 90, (t - Tg - 0.3) / 0.3); }
      if (t > Tv) { pill('VERLOREN?', 1200, 560, { size: 34, color: WHITE, scale: pop(t, Tv) }); cross(1200, 560, 90, (t - Tv - 0.3) / 0.3); }
      stamp('NIE EXISTIERT?', W / 2, 720, { size: 70, color: RED, scale: pop(t, Te) });
    },
  });
}
{
  const T0 = w('Ich'), Tf = w('Firmen'), Tw = w('Wirecard');
  const r = R([[T0, { expr: 'serious', armL: 'hip', x: 960 }], [Tf, { expr: 'thinking', armR: 'chin' }], [Tw, { expr: 'shock', armR: 'idle', armL: 'idle' }]]);
  S(T0 - 0.1, { cam: close(960, 470, 1.35, 1.5), stage: stageOf('office', [r]), sfx: [{ t: Tw, type: 'knock' }], ui: t => { pill('WIRECARD', 1460, 300, { size: 40, color: RED, scale: pop(t, Tw) }); } });
}
{
  const T0 = w('Heute'), Tg = w('größte'), Ts = w('Firmen'), Te = w('erkennst');
  const r = R([[T0, { expr: 'neutral', armR: 'present', x: 330 }], [Te, { expr: 'happy', armR: 'pointUp' }]], { s: 0.85 });
  const parts = ['Der Aufstieg', 'Die Warnsignale', 'Der Absturz', 'Der Mann, der verschwand', 'Die Abrechnung'];
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: stageOf('stage', [r]), sfx: parts.map((_, i) => ({ t: Tg + i * 0.25, type: 'pop' })).concat([{ t: Te, type: 'ding' }]),
    ui: t => {
      text('DER GRÖSSTE WIRTSCHAFTSSKANDAL DEUTSCHLANDS', 1150, 150, { size: 42, color: RED, weight: 900, glow: 0.4, scale: pop(t, Tg), spacing: 2 });
      parts.forEach((p, i) => { const s = pop(t, Tg + i * 0.25); if (s > 0) { text(`${i + 1}`, 820, 270 + i * 90, { size: 48, color: GOLD, weight: 900, glow: 0.4, scale: s }); text(p, 880, 270 + i * 90, { size: 46, weight: 800, glow: 0.1, align: 'left', scale: s }); } });
      if (t > Ts) box(1150, 780, 720, 110, '+ SO ERKENNST DU SOLCHE FIRMEN', { color: GREEN, scale: pop(t, Te - 0.3) });
    },
  });
}

// =====================================================================
// KAPITEL 1 – DER AUFSTIEG
// =====================================================================
chapterCardScene(1, 'KAPITEL 1', 'DER AUFSTIEG', '1999 – 2018', t => { x.save(); x.globalAlpha = 0.25; chartLine(1500, 760, 300, 300, [0.05, 0.2, 0.3, 0.55, 0.95], GOLD); x.restore(); });
{
  w('Aufstieg');
  const T0 = w('Wirecard'), Ta = w('Aschheim'), Ti = w('Internet'), Tk = w('Kunden'), Th = w('Händler'), Tv = w('verdient');
  const cu = actor('normal', { x: 330, s: 0.8, keys: [[T0, { expr: 'happy', armR: 'hold' }]] }), me = actor('normal', { x: 1600, s: 0.8, keys: [[T0, { expr: 'neutral' }], [Th, { expr: 'happy', armL: 'wave' }]] });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [cu, me], t => { terminal(960, 560, 1.1 * pop(t, Ti)); }, t => { if (t > Tk) coinFlow(t, 420, 450, 900, 480, { t0: Tk, n: 5, h: 90 }); if (t > Th) coinFlow(t, 1020, 480, 1520, 450, { t0: Th, n: 5, h: 90 }); }),
    sfx: [{ t: Ti, type: 'pop' }, { t: Tk, type: 'coins' }, { t: Tv, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 1 · AUFSTIEG');
      text('WIRECARD · ASCHHEIM 1999', W / 2, 130, { size: 52, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, Ta), spacing: 3 });
      chip(t, Ti, 'ZAHLUNGEN IM INTERNET', W / 2, 230, WHITE, 28);
      chip(t, Tk, 'KUNDE', 330, 330, WHITE, 24); chip(t, Th, 'HÄNDLER', 1600, 330, WHITE, 24);
      if (t > Tv) text('+ ein paar Cent pro Zahlung', W / 2, 760, { size: 40, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Tv) });
    },
  });
}
{
  const T0 = w('Am'), Tg = w('Glücksspiel-Seiten'), Te = w('Erotik-Portale'), Tf = w('feine'), Tw = w('wächst');
  const r = R([[T0, { expr: 'smug', armL: 'hip', x: 330 }], [Tf, { expr: 'wink' }]], { s: 0.85 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r]), sfx: [{ t: Tg, type: 'pop' }, { t: Te, type: 'pop' }, { t: Tw, type: 'rise' }],
    ui: t => {
      TAG('KAPITEL 1 · AUFSTIEG');
      text('DIE ERSTEN KUNDEN', 1150, 150, { size: 48, weight: 900, glow: 0.2, scale: pop(t, T0) });
      box(900, 360, 380, 120, 'GLÜCKSSPIEL', { color: RED, scale: pop(t, Tg) }); box(1400, 360, 380, 120, 'EROTIK-PORTALE', { color: RED, scale: pop(t, Te) });
      if (t > Tw) { chartLine(850, 800, 600, 220, [0.1, 0.18, 0.3, 0.5, 0.8], GOLD, clamp((t - Tw) / 1.2)); text('wächst', 1520, 600, { size: 40, color: GOLD, weight: 900, glow: 0.3, alpha: fade(t, Tw + 0.6) }); }
    },
  });
}
{
  const T0 = w('Zweitausendzwei'), Tm = w('Markus'), To = w('Österreicher'), Tr = w('Rollkragenpullover'), Tv = w('Visionen'), Tw = w('Welt');
  const c = ceo([[T0, { expr: 'neutral', x: 1250 }], [Tv, { expr: 'happy', armR: 'present' }], [Tw, { armR: 'up' }]], { enter: { t: T0, from: 'right' } });
  S(T0 - 0.1, {
    cam: push(1, 1.05, 1100), stage: stageOf('office', [c]), sfx: [{ t: Tm, type: 'pop' }, { t: Tw, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 1 · AUFSTIEG');
      text('2002', 520, 260, { size: 120, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, T0) });
      box(520, 470, 560, 150, 'MARKUS BRAUN', { color: WHITE, sub: 'Vorstandschef ab 2002', scale: pop(t, Tm) });
      chip(t, To, 'ÖSTERREICHER', 520, 620, WHITE, 26); chip(t, Tr, 'ROLLKRAGEN', 520, 700, WHITE, 26);
      if (t > Tw) text('Ziel: Weltkonzern', 520, 810, { size: 44, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Tw) });
    },
  });
}
{
  const T0 = w('Zweitausendfünf'), Tb = w('Börse'), Tk = w('Bank'), Tl = w('Banklizenz'), Te = w('Eindruck');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.bank(t); },
    sfx: [{ t: Tb, type: 'ding' }, { t: Tk, type: 'pop' }, { t: Te, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 1 · AUFSTIEG');
      box(460, 360, 420, 150, '2005', { color: GOLD, sub: 'Wirecard geht an die Börse', scale: pop(t, T0) });
      box(1460, 360, 420, 150, '2006', { color: BLUE, sub: 'kauft eine kleine Bank', scale: pop(t, Tk) });
      if (t > Tl) { panel(W / 2, 850, 760, 110, { color: GREEN, scale: pop(t, Tl) }); text('✓ EIGENE BANKLIZENZ', W / 2, 852, { size: 46, color: GREEN, weight: 900, glow: 0.3, scale: pop(t, Tl) }); }
    },
  });
}
{
  const T0 = w('Und'), Tu = w('Umsatz'), Tg = w('Gewinn'), Tw = w('Wachstum'), Ta = w('Anleger');
  const inv = [0, 1, 2].map(i => actor('normal', { x: 1300 + i * 170, s: 0.55, keys: [[Ta, { expr: 'happy', armR: i === 1 ? 'up' : 'idle', armL: i === 1 ? 'up' : 'idle' }]], enter: { t: Ta + i * 0.1, from: 'pop' } }));
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', inv),
    sfx: [{ t: Tu, type: 'pop' }, { t: Tg, type: 'pop' }, { t: Tw, type: 'pop' }, { t: Ta, type: 'coins' }],
    ui: t => {
      TAG('KAPITEL 1 · AUFSTIEG');
      text('Jedes Jahr mehr …', 640, 150, { size: 50, weight: 900, glow: 0.2, scale: pop(t, T0) });
      [[Tu, 'UMSATZ'], [Tg, 'GEWINN'], [Tw, 'WACHSTUM']].forEach(([T, l], i) => bar(380 + i * 260, 780, 160, 220 + i * 110, GOLD, l, '↑', { p: (t - T) / 0.6, alpha: fade(t, T) }));
      if (t > Ta) pill('ANLEGER LIEBEN DAS', 1470, 260, { size: 28, color: GOLD, scale: pop(t, Ta) });
    },
  });
}
{
  const T0 = w('Wirecard'), Ti = w('Indien'), Ts = w('Singapur'), Tin = w('Indonesien'), Tsa = w('Südafrika'), Tu = w('unübersichtlicher');
  const C = [[Ti, 'INDIEN', 520, 300], [Ts, 'SINGAPUR', 1400, 300], [Tin, 'INDONESIEN', 520, 720], [Tsa, 'SÜDAFRIKA', 1400, 720]];
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => SETS.stage(t, { glow: GOLD }),
    sfx: C.map(([T]) => ({ t: T, type: 'pop' })).concat([{ t: Tu, type: 'swipe' }]),
    ui: t => {
      TAG('KAPITEL 1 · AUFSTIEG');
      box(W / 2, 510, 340, 120, 'WIRECARD', { color: GOLD, scale: pop(t, T0) });
      C.forEach(([T, l, px, py]) => { if (t < T) return; neon([[[W / 2, 510], [px, py]]], 'rgba(245,200,75,0.5)', 3); box(px, py, 300, 100, l, { color: WHITE, scale: pop(t, T) }); });
      if (t > Tu) { const r_ = Math.floor(t * 4); for (let i = 0; i < 10; i++) { const a = (i * 2.3 + r_ * 0.1); neon([[[W / 2 + Math.cos(a) * 300, 510 + Math.sin(a * 1.3) * 250], [W / 2 + Math.cos(a + 2) * 420, 510 + Math.sin(a + 1) * 300]]], 'rgba(255,90,90,0.45)', 2); } text('immer unübersichtlicher', W / 2, 900, { size: 42, color: RED, weight: 900, glow: 0.3, scale: pop(t, Tu) }); }
    },
  });
}
{
  const T0 = w('Im'), Td = w('DAX'), Tc = w('Commerzbank'), Tb = w('Bank'), Tv = w('Vorort');
  const names = ['ADIDAS', 'ALLIANZ', 'BASF', 'BAYER', 'BMW', 'COMMERZBANK', 'DAIMLER', 'DEUTSCHE BANK', 'E.ON', 'SAP', 'SIEMENS', '…'];
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => SETS.stage(t, { glow: GOLD }),
    sfx: [{ t: Td, type: 'hit' }, { t: Tc, type: 'swipe' }, { t: Tv, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 1 · AUFSTIEG');
      text('SEPTEMBER 2018', W / 2, 120, { size: 42, color: GRAY, spacing: 8, weight: 800, glow: 0, alpha: fade(t, T0) });
      panel(W / 2, 520, 900, 640, { color: GOLD, scale: pop(t, Td) }); text('DAX', W / 2, 260, { size: 70, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, Td) });
      names.forEach((n, i) => { const px = W / 2 - 220 + (i % 2) * 440, py = 360 + Math.floor(i / 2) * 64; const isC = n === 'COMMERZBANK'; const k = fade(t, Td + 0.2 + i * 0.04); text(isC && t > Tc + 0.8 ? 'WIRECARD' : n, px, py, { size: 34, color: isC && t > Tc + 0.8 ? GOLD : WHITE, weight: 800, glow: isC && t > Tc + 0.8 ? 0.4 : 0.05, alpha: k, scale: isC && t > Tc + 0.8 ? pop(t, Tc + 0.8) : 1 }); if (isC && t > Tc && t < Tc + 0.8) strike(px - 120, py, 240, (t - Tc) / 0.5); });
      if (t > Tv) text('verdrängt von einem Zahlungsdienstleister aus dem Vorort', W / 2, 920, { size: 36, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Tv) });
    },
  });
}
{
  const T0 = w('Die'), Tz = w('zweihundert'), Tv = w('vierundzwanzig'), Td = w('Deutsche');
  const r = R([[T0, { expr: 'shock', armL: 'up', armR: 'up', x: 300 }], [Td, { expr: 'serious', armL: 'idle', armR: 'point' }]], { s: 0.8 });
  S(T0 - 0.1, {
    cam: push(1, 1.04, 1050), stage: stageOf('stage', [r]),
    sfx: [{ t: Tz, type: 'coins' }, { t: Tv, type: 'pop' }, { t: Td, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 1 · AUFSTIEG');
      if (t < Tv) { panel(1150, 480, 1000, 560, { color: GOLD }); const e = chartLine(720, 700, 860, 420, [0.05, 0.1, 0.16, 0.3, 0.42, 0.55, 0.8, 0.97], GOLD, clamp((t - T0) / 1.4)); if (t > Tz) text('≈ 200 €', 1480, 250, { size: 70, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, Tz) }); }
      else { text('BÖRSENWERT', 1150, 200, { size: 36, color: GRAY, spacing: 6, weight: 800, glow: 0 }); bar(950, 760, 240, 440, GOLD, 'WIRECARD', '≈ 24 Mrd. €', { p: (t - Tv) / 0.6 }); bar(1350, 760, 240, 360, BLUE, 'DEUTSCHE BANK', 'weniger', { p: (t - Td) / 0.6, alpha: fade(t, Td) }); }
    },
  });
}
{
  const T0 = w('Markus'), Tm = w('Milliardär'), Tk = w('Bundeskanzlerin'), Tc = w('China-Reise'), Tt = w('Tech');
  const c = ceo([[T0, { expr: 'happy', armL: 'hip', x: 520 }], [Tk, { armR: 'present' }]]);
  S(T0 - 0.1, {
    cam: push(1, 1.05), stage: stageOf('office', [c]), sfx: [{ t: Tm, type: 'coins' }, { t: Tk, type: 'pop' }, { t: Tt, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 1 · AUFSTIEG');
      chip(t, Tm, 'AUF DEM PAPIER MILLIARDÄR', 1300, 260, GOLD, 30);
      if (t > Tk) box(1300, 450, 620, 150, 'KANZLERIN', { color: WHITE, sub: 'wirbt 2019 in China für Wirecard', scale: pop(t, Tk) });
      stamp('DEUTSCHES TECH-WUNDER', 1300, 680, { size: 50, color: GOLD, scale: pop(t, Tt) });
    },
  });
}
{
  const T0 = w('Nur'), Tu = w('unbequeme'), Tw = w('Woher'), Tg = w('Geld');
  const r = R([[T0, { expr: 'thinking', armR: 'chin', x: 960 }], [Tw, { expr: 'serious', armR: 'pointUp' }]]);
  S(T0 - 0.1, { cam: close(960, 470, 1.35, 1.55), stage: stageOf('stage', [r]), sfx: [{ t: Tw, type: 'bass' }], ui: t => { text('?', 1460, 380, { size: 260, color: RED, weight: 900, glow: 0.6, scale: pop(t, Tw) }); text('Woher kommt das ganze Geld?', W / 2, 140, { size: 52, weight: 900, glow: 0.2, scale: pop(t, Tw + 0.2) }); } });
}

// =====================================================================
// KAPITEL 2 – DIE WARNSIGNALE
// =====================================================================
chapterCardScene(2, 'KAPITEL 2', 'DIE WARNSIGNALE', '2015 – 2020', t => { x.save(); x.globalAlpha = 0.25; newspaper(1650, 520, 0.6, 'FINANCIAL TIMES'); x.restore(); });
{
  w('Warnsignale');
  const T0 = w('Ein'), Td = w('Drittpartner'), Ta = w('Asien'), Tn = w('Nahen'), Tg = w('Gewinns');
  const P = [[Ta, 'ASIEN', 520, 300], [Tn, 'NAHER OSTEN', 520, 720], [Ta + 0.4, 'ASIEN', 1400, 300], [Tn + 0.4, '…', 1400, 720]];
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => SETS.stage(t, { glow: RED }),
    sfx: [{ t: Td, type: 'pop' }, { t: Tg, type: 'coins' }],
    ui: t => {
      TAG('KAPITEL 2 · WARNSIGNALE');
      box(W / 2, 510, 340, 120, 'WIRECARD', { color: GOLD, scale: pop(t, T0) });
      P.forEach(([T, l, px, py]) => { if (t < T) return; neon([[[W / 2, 510], [px, py]]], 'rgba(255,255,255,0.35)', 3, 1, 6); box(px, py, 320, 110, 'DRITTPARTNER', { color: WHITE, sub: l, scale: pop(t, T) }); });
      if (t > Tg) { P.forEach(([, , px, py], i) => coinFlow(t, px, py, W / 2, 510, { t0: Tg + i * 0.1, n: 4, h: 40, r: 12 })); text('= großer Teil des Gewinns', W / 2, 930, { size: 44, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Tg) }); }
    },
  });
}
{
  const T0 = w('Das'), Tn = w('niemand');
  const r = R([[T0, { expr: 'thinking', armR: 'chin', x: 330 }]], { s: 0.85 });
  S(T0 - 0.1, {
    cam: push(1, 1.05), stage: stageOf('stage', [r]), sfx: [{ t: Tn, type: 'knock' }],
    ui: t => {
      TAG('KAPITEL 2 · WARNSIGNALE');
      [[900, 330], [1500, 330], [900, 700], [1500, 700]].forEach(([px, py], i) => { box(px, py, 320, 110, '???', { color: GRAY, scale: pop(t, T0 + i * 0.12), alpha: 0.6 }); });
      stamp('VON AUSSEN NICHT PRÜFBAR', 1200, 515, { size: 54, color: RED, scale: pop(t, Tn) });
    },
  });
}
{
  const T0 = w('Ab'), Tf = w('Financial'), Td = w('Dan'), Tk = w('kritische'), Tu = w('überhaupt');
  const j = actor('journalist', { x: 520, keys: [[T0, { expr: 'thinking', armR: 'chin', look: 0.5 }], [Tu, { expr: 'serious', armR: 'pointUp' }]], enter: { t: T0, from: 'left' } });
  S(T0 - 0.1, {
    cam: push(1, 1.05), stage: stageOf('stage', [j], null, t => { if (t > Tf) newspaper(1300, 470, 1.15 * pop(t, Tf), 'FINANCIAL TIMES', t > Tu ? 'Gibt es diese|Geschäfte?' : ''); }),
    sfx: [{ t: Tf, type: 'pop' }, { t: Tu, type: 'ding' }],
    ui: t => { TAG('KAPITEL 2 · WARNSIGNALE'); chip(t, Td, 'DAN McCRUM · JOURNALIST', 520, 180, WHITE, 28); chip(t, T0, 'AB 2015', 1300, 150, GOLD, 30); },
  });
}
{
  const T0 = w('Zweitausendsechzehn'), Ta = w('anonyme'), Tb = w('bricht'), Te = w('erholt');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.stage(t, { glow: RED }); if (t > Ta) doc(480, 520, 1.2 * pop(t, Ta), 'BERICHT', RED); },
    sfx: [{ t: Ta, type: 'pop' }, { t: Tb, type: 'hit' }, { t: Te, type: 'rise' }],
    ui: t => {
      TAG('KAPITEL 2 · WARNSIGNALE');
      text('2016', 480, 200, { size: 90, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, T0) });
      chip(t, Ta, 'ANONYME ANALYSTEN', 480, 720, RED, 26);
      panel(1300, 500, 820, 520, { color: WHITE, alpha: fade(t, T0 + 0.3) });
      const pts = [0.6, 0.62, 0.65, 0.3, 0.35, 0.5, 0.62, 0.7]; const k = t < Tb ? 0.38 : t < Te ? 0.38 + clamp((t - Tb) / 0.5) * 0.12 : 0.5 + clamp((t - Te) / 1.2) * 0.5;
      chartLine(940, 700, 720, 380, pts, t > Te ? GOLD : RED, k);
      if (t > Te) text('Kurs erholt sich', 1300, 830, { size: 40, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Te) });
    },
  });
}
{
  const T0 = w('Zweitausendneunzehn'), Tu = w('Unterlagen'), Ts = w('Singapur'), Tp = w('Papier');
  S(T0 - 0.1, {
    cam: push(1, 1.05), stage: t => { SETS.stage(t, { glow: RED }); newspaper(600, 500, 1.1 * pop(t, T0), 'FINANCIAL TIMES', t > Ts ? 'Die Singapur-|Dokumente' : '2019'); if (t > Tu) { doc(1250, 470, 0.9 * pop(t, Tu), 'INTERN', WHITE); doc(1450, 520, 0.9 * pop(t, Tu + 0.2), 'INTERN', WHITE); } },
    sfx: [{ t: T0, type: 'pop' }, { t: Tu, type: 'swipe' }, { t: Tp, type: 'hit' }],
    ui: t => { TAG('KAPITEL 2 · WARNSIGNALE'); stamp('UMSÄTZE NUR AUF DEM PAPIER?', 1350, 800, { size: 46, color: RED, scale: pop(t, Tp) }); },
  });
}
{
  const T0 = w('Und'), Tw = w('Wer'), Tn = w('Nicht'), Tk = w('Kritiker');
  const r = R([[T0, { expr: 'serious', armL: 'hip', x: 960 }], [Tn, { expr: 'shock', armL: 'up', armR: 'up' }]]);
  S(T0 - 0.1, { cam: close(960, 470, 1.3, 1.45), stage: stageOf('stage', [r]), sfx: [{ t: Tn, type: 'hit' }], ui: t => { text('Wer wird untersucht?', W / 2, 140, { size: 56, weight: 900, glow: 0.2, scale: pop(t, Tw) }); if (t > Tn) { pill('WIRECARD?', 480, 360, { size: 34, color: WHITE, scale: pop(t, Tn) }); cross(480, 360, 90, (t - Tn - 0.3) / 0.3); } if (t > Tk) pill('DIE KRITIKER!', 1440, 360, { size: 36, color: RED, scale: pop(t, Tk) }); } });
}
{
  const T0 = w('Die'), Tv = w('verbietet'), Te = w('ersten'), Ts = w('Staatsanwaltschaft'), Tm = w('Marktmanipulation');
  const j = actor('journalist', { x: 1500, keys: [[Ts, { expr: 'worried', armL: 'shrug', armR: 'shrug' }]], enter: { t: Ts, from: 'right' } });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [j], t => { building(480, FLOOR, 220, 380, BLUE, 7, 3); }),
    sfx: [{ t: Tv, type: 'knock' }, { t: Te, type: 'pop' }, { t: Ts, type: 'bass' }],
    ui: t => {
      TAG('KAPITEL 2 · WARNSIGNALE');
      pill('BaFin · FINANZAUFSICHT', 560, 320, { size: 28, color: BLUE, scale: pop(t, T0) });
      if (t > Tv) { panel(1000, 200, 760, 140, { color: RED, scale: pop(t, Tv) }); text('VERBOT: WETTEN AUF', 1000, 180, { size: 38, color: RED, weight: 900, glow: 0.3, scale: pop(t, Tv) }); text('FALLENDE WIRECARD-KURSE', 1000, 228, { size: 38, color: RED, weight: 900, glow: 0.3, scale: pop(t, Tv) }); }
      chip(t, Te, 'ERSTMALS FÜR EINE EINZELNE AKTIE · FEB. 2019', 1000, 330, WHITE, 22);
      if (t > Ts) { pill('ERMITTLUNGEN GEGEN JOURNALISTEN', 1350, 880, { size: 26, color: RED, scale: pop(t, Ts) }); }
    },
  });
}
{
  const T0 = w('Die'), Td = w('Deutschland');
  S(T0 - 0.1, { cam: push(1, 1.06), stage: t => SETS.stage(t, { glow: RED, a: 0.25 }), sfx: [{ t: T0, type: 'bass' }], ui: t => { TAG('KAPITEL 2 · WARNSIGNALE'); text('DIE BOTSCHAFT', W / 2, 300, { size: 34, color: GRAY, spacing: 12, weight: 800, glow: 0, alpha: fade(t, T0) }); text('Wer Wirecard angreift,', W / 2, 430, { size: 76, weight: 900, glow: 0.25, scale: pop(t, T0 + 0.2) }); text('greift Deutschland an.', W / 2, 540, { size: 86, color: RED, weight: 900, glow: 0.5, scale: pop(t, Td) }); } });
}
{
  const T0 = w('Und'), Ts = w('Softbank'), Tn = w('neunhundert'), Tb = w('Beweis'), Tf = w('faul');
  const inv = [0, 1, 2].map(i => actor('normal', { x: 1300 + i * 170, s: 0.55, keys: [[Tb, { expr: 'happy', armR: i === 1 ? 'up' : 'idle' }]], enter: { t: Tb + i * 0.1, from: 'pop' } }));
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', inv, null, t => { if (t > Tn) coinFlow(t, 420, 420, 900, 420, { t0: Tn, n: 8, h: 80 }); }),
    sfx: [{ t: Ts, type: 'pop' }, { t: Tn, type: 'coins' }, { t: Tf, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 2 · WARNSIGNALE');
      box(420, 420, 380, 150, 'SOFTBANK', { color: WHITE, sub: 'Großinvestor aus Japan · 2019', scale: pop(t, Ts) });
      box(1000, 420, 300, 120, 'WIRECARD', { color: GOLD, scale: pop(t, Ts + 0.3) });
      text('≈ 900 Mio. €', 700, 260, { size: 60, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, Tn) });
      if (t > Tb) pill('„DA KANN JA NICHTS FAUL SEIN“', 1470, 230, { size: 24, color: GOLD, scale: pop(t, Tb) });
    },
  });
}
{
  const T0 = w('Die'), Tz = w('zehn'), Te = w('Einschränkung');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.stage(t, { glow: GOLD }); doc(480, 520, 1.3, 'BILANZ', GOLD); },
    sfx: [{ t: Tz, type: 'pop' }, { t: Te, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 2 · WARNSIGNALE');
      pill('PRÜFER: EY', 480, 260, { size: 28, color: WHITE, scale: pop(t, T0) });
      for (let i = 0; i < 10; i++) { const T = T0 + 0.5 + i * 0.22, px = 960 + (i % 5) * 170, py = 360 + Math.floor(i / 5) * 200; if (t < T) continue; text(String(2009 + i), px, py - 50, { size: 26, color: GRAY, weight: 800, glow: 0, alpha: fade(t, T) }); check(px, py + 10, 60, (t - T) / 0.3, GREEN); }
      if (t > Te) text('Testat – ohne Einschränkung', 1300, 820, { size: 44, color: GREEN, weight: 900, glow: 0.3, scale: pop(t, Te) });
    },
  });
}
{
  const T0 = w('Erst'), Tk = w('KPMG'), Tw = w('weder'), Tu = w('Unterlagen');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.stage(t, { glow: WHITE, a: 0.14 }); if (t > Tk) doc(480, 520, 1.3 * pop(t, Tk), 'KPMG', WHITE); },
    sfx: [{ t: Tk, type: 'pop' }, { t: Tw, type: 'knock' }, { t: Tu, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 2 · WARNSIGNALE');
      text('Der Druck wächst …', 1250, 220, { size: 50, weight: 900, glow: 0.2, scale: pop(t, T0) });
      chip(t, Tk, 'KPMG · APRIL 2020', 480, 260, WHITE, 28);
      if (t > Tw) { pill('BESTÄTIGT?', 1100, 400, { size: 34, color: WHITE, scale: pop(t, Tw) }); cross(1100, 400, 80, (t - Tw - 0.3) / 0.3); pill('WIDERLEGT?', 1500, 400, { size: 34, color: WHITE, scale: pop(t, Tw + 0.4) }); cross(1500, 400, 80, (t - Tw - 0.7) / 0.3); }
      stamp('UNTERLAGEN FEHLEN', 1300, 640, { size: 56, color: RED, scale: pop(t, Tu) });
    },
  });
}
{
  const T0 = w('Und'), Te = w('Entlastung');
  const c = ceo([[T0, { expr: 'happy', armR: 'present', x: 800 }]]);
  S(T0 - 0.1, { cam: push(1.05, 1.15, 900, 520), stage: stageOf('office', [c]), sfx: [{ t: Te, type: 'ding' }], ui: t => { TAG('KAPITEL 2 · WARNSIGNALE'); stamp('ENTLASTUNG?', 1420, 380, { size: 70, color: GOLD, scale: pop(t, Te) }); } });
}

// =====================================================================
// KAPITEL 3 – DER ABSTURZ
// =====================================================================
chapterCardScene(3, 'KAPITEL 3', 'DER ABSTURZ', 'Juni 2020', t => { x.save(); x.globalAlpha = 0.25; chartLine(1450, 760, 340, 320, [0.95, 0.9, 0.4, 0.1, 0.02], RED); x.restore(); });
{
  w('Absturz');
  const T0 = w('Juni'), Tb = w('Bilanz'), Tp = w('Prüfer'), Tw = w('Wo');
  const p = actor('banker', { x: 1450, keys: [[Tp, { expr: 'serious', armL: 'hold', look: -0.5 }], [Tw, { armL: 'point' }]], enter: { t: Tp, from: 'right' } });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('office', [p], t => { if (t > Tb) doc(700, 560, pop(t, Tb), 'BILANZ 2019', GOLD); }),
    sfx: [{ t: T0, type: 'pop' }, { t: Tw, type: 'knock' }],
    ui: t => { TAG('KAPITEL 3 · ABSTURZ'); calendar(400, 300, pop(t, T0) * 0.9, 'JUNI'); text('2020', 400, 430, { size: 40, color: GOLD, weight: 900, glow: 0.3, alpha: fade(t, T0) }); chip(t, Tp, 'PRÜFER', 1450, 200, WHITE, 26); if (t > Tw) bubble(1450, 300, 'Wo ist das Geld?', { tail: 'center', scale: pop(t, Tw), width: 420 }); },
  });
}
{
  const T0 = w('Wirecard'), Te = w('Eins'), Tt = w('Treuhandkonten'), Tz = w('zwei'), Tp = w('Philippinen');
  S(T0 - 0.1, {
    cam: push(1, 1.05), stage: t => { SETS.stage(t, { glow: GOLD }); if (t > Tz) { building(1250, FLOOR, 160, 300, BLUE, 6, 2); building(1600, FLOOR, 160, 260, BLUE, 5, 2); } },
    sfx: [{ t: Te, type: 'coins' }, { t: Tz, type: 'pop' }, { t: Tp, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 3 · ABSTURZ');
      text('„1,9 Mrd. € liegen auf', 560, 300, { size: 52, weight: 900, glow: 0.2, scale: pop(t, Te) }); text('Treuhandkonten“', 560, 380, { size: 60, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, Tt) });
      if (t > Tz) { pill('BANK 1', 1250, 420, { size: 24, color: BLUE, scale: pop(t, Tz) }); pill('BANK 2', 1600, 460, { size: 24, color: BLUE, scale: pop(t, Tz + 0.2) }); }
      chip(t, Tp, 'PHILIPPINEN', 1420, 200, GOLD, 34);
    },
  });
}
{
  const T0 = w('Also'), Ta = w('Antwort'), Tb = w('Bestätigungen'), Tg = w('gefälscht');
  const b = actor('banker', { x: 1400, keys: [[T0, { expr: 'neutral', look: -0.4 }], [Ta, { expr: 'worried', armL: 'shrug', armR: 'shrug' }]] });
  const p = actor('normal', { x: 520, keys: [[T0, { expr: 'thinking', armR: 'phone', look: 0.5 }], [Tg, { expr: 'shock', armR: 'up', armL: 'up' }]] });
  S(T0 - 0.1, {
    cam: push(1, 1.05), stage: stageOf('bank', [p, b]), sfx: [{ t: Ta, type: 'knock' }, { t: Tg, type: 'hit' }],
    ui: t => { TAG('KAPITEL 3 · ABSTURZ'); chip(t, T0, 'PRÜFER', 520, 200, WHITE, 24); chip(t, T0 + 0.3, 'BANK (PHILIPPINEN)', 1400, 200, BLUE, 24); if (t > Ta) bubble(1400, 300, 'Diese Konten gibt es bei uns nicht.', { tail: 'center', color: BLUE, scale: pop(t, Ta), width: 520 }); stamp('BESTÄTIGUNGEN GEFÄLSCHT', W / 2, 820, { size: 54, color: RED, scale: pop(t, Tg) }); },
  });
}
{
  const T0 = w('Am'), Tv = w('verweigert'), Tb = w('Betrug'), Ts = w('sechzig');
  S(T0 - 0.1, {
    cam: push(1, 1.05), stage: t => SETS.stage(t, { glow: RED, a: 0.25 }),
    sfx: [{ t: Tv, type: 'knock' }, { t: Ts, type: 'bass' }],
    ui: t => {
      TAG('KAPITEL 3 · ABSTURZ');
      calendar(380, 320, pop(t, T0), '18.06.');
      stamp('KEIN TESTAT', 380, 560, { size: 56, color: RED, scale: pop(t, Tv) });
      if (t > Tb) chip(t, Tb, 'HINWEISE AUF UMFASSENDEN BETRUG', 380, 700, RED, 20);
      panel(1200, 470, 900, 560, { color: RED, alpha: fade(t, T0 + 0.3) });
      const pts = [0.85, 0.86, 0.84, 0.83, 0.82, 0.34]; chartLine(800, 690, 800, 400, pts, RED, t < Ts ? 0.8 : 0.8 + clamp((t - Ts) / 0.5) * 0.2);
      text('−60 %', 1450, 330, { size: 110, color: RED, weight: 900, glow: 0.6, scale: pop(t, Ts) });
      text('an einem Tag', 1450, 430, { size: 36, color: WHITE, weight: 800, glow: 0.1, alpha: fade(t, Ts + 0.3) });
    },
  });
}
{
  const T0 = w('Am'), Tv = w('Videobotschaft'), To = w('Opfer'), Tz = w('zurück');
  const c = ceo([[T0, { expr: 'serious', x: 760 }], [To, { expr: 'worried', armR: 'shrug', armL: 'shrug' }], [Tz, { expr: 'sad', armR: 'idle', armL: 'idle' }]]);
  S(T0 - 0.1, {
    cam: push(1, 1.05, 900), stage: stageOf('office', [c]), sfx: [{ t: Tv, type: 'pop' }, { t: Tz, type: 'hit' }],
    ui: t => { TAG('KAPITEL 3 · ABSTURZ'); chip(t, Tv, '● VIDEOBOTSCHAFT', 760, 200, RED, 26); if (t > To) bubble(1400, 360, 'Möglicherweise selbst Opfer eines Betrugs', { tail: 'left', scale: pop(t, To), width: 520, size: 32 }); stamp('RÜCKTRITT', 1400, 620, { size: 70, color: RED, scale: pop(t, Tz) }); },
  });
}
{
  const T0 = w('Ein'), Tm = w('Mit'), Te = w('existiert'), Tf = w('festgenommen');
  S(T0 - 0.1, {
    cam: push(1, 1.06), stage: t => SETS.stage(t, { glow: RED, a: 0.22 }), sfx: [{ t: Te, type: 'hit' }, { t: Tf, type: 'knock' }],
    ui: t => {
      TAG('KAPITEL 3 · ABSTURZ');
      text('WIRECARD RÄUMT EIN:', W / 2, 260, { size: 36, color: GRAY, spacing: 6, weight: 800, glow: 0, alpha: fade(t, T0) });
      text('„Mit überwiegender Wahrscheinlichkeit', W / 2, 390, { size: 60, weight: 900, glow: 0.2, scale: pop(t, Tm) });
      text('existiert das Geld nicht.“', W / 2, 480, { size: 70, color: RED, weight: 900, glow: 0.5, scale: pop(t, Te) });
      stamp('BRAUN FESTGENOMMEN', W / 2, 680, { size: 56, color: RED, scale: pop(t, Tf) });
    },
  });
}
{
  const T0 = w('Am'), Ti = w('Insolvenz'), Td = w('DAX'), Tp = w('pleite');
  S(T0 - 0.1, {
    cam: push(1, 1.05), stage: t => { SETS.stage(t, { glow: RED }); x.save(); if (t > Ti) { x.translate(Math.sin(t * 40) * 3 * fadeOut(t, Ti + 0.6), 0); } building(1300, FLOOR, 260, 440, t > Ti ? RED : GOLD, 8, 3); if (t > Ti) neon([[[1220, FLOOR - 440], [1260, FLOOR - 300], [1210, FLOOR - 200], [1280, FLOOR - 60]]], RED, 5); x.restore(); },
    sfx: [{ t: Ti, type: 'hit' }, { t: Tp, type: 'bass' }],
    ui: t => { TAG('KAPITEL 3 · ABSTURZ'); calendar(450, 330, pop(t, T0), '25.06.'); stamp('INSOLVENZ', 450, 560, { size: 70, color: RED, scale: pop(t, Ti) }); if (t > Td) text('Erste DAX-Pleite der Geschichte', 760, 900, { size: 46, color: RED, weight: 900, glow: 0.4, scale: pop(t, Td) }); },
  });
}
{
  const T0 = w('Innerhalb'), Tf = w('fünfundneunzig'), Th = w('hundert'), Tp = w('paar');
  S(T0 - 0.1, {
    cam: push(1, 1.05), stage: t => SETS.stage(t, { glow: RED }), sfx: [{ t: T0, type: 'swipe' }, { t: Tf, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 3 · ABSTURZ');
      panel(W / 2, 480, 1300, 600, { color: RED });
      chartLine(400, 720, 1100, 460, [0.9, 0.88, 0.35, 0.2, 0.12, 0.03, 0.02], RED, clamp((t - T0) / 2.2));
      text('−95 %', 1450, 300, { size: 120, color: RED, weight: 900, glow: 0.6, scale: pop(t, Tf) });
      chip(t, Th, '> 100 €', 470, 260, WHITE, 30); chip(t, Tp, 'ein paar €', 1450, 640, RED, 30);
    },
  });
}
{
  const T0 = w('Zehntausende'), Tb = w('Banken'), Tn = w('nie');
  const inv = [0, 1, 2, 3].map(i => actor('normal', { x: 330 + i * 170, s: 0.55, keys: [[T0, { expr: i % 2 ? 'sad' : 'worried', armL: i === 2 ? 'shrug' : 'idle', armR: i === 2 ? 'shrug' : 'idle' }]], enter: { t: T0 + i * 0.1, from: 'pop' } }));
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', inv, t => { if (t > Tb) building(1400, FLOOR, 240, 360, BLUE, 7, 3); }), sfx: [{ t: T0, type: 'pop' }, { t: Tn, type: 'hit' }],
    ui: t => { TAG('KAPITEL 3 · ABSTURZ'); pill('ZEHNTAUSENDE KLEINANLEGER', 590, 280, { size: 28, color: RED, scale: pop(t, T0) }); if (t > Tb) pill('BANKEN', 1400, 300, { size: 26, color: BLUE, scale: pop(t, Tb) }); stamp('KREDITE WEG', 1400, 560, { size: 54, color: RED, scale: pop(t, Tn) }); },
  });
}
{
  const T0 = w('Und'), Tz = w('Zentralbank'), Tn = w('nie'), Ta = w('Anklage'), Te = w('erfunden');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.stage(t, { glow: RED }); if (t > Ta) doc(1450, 500, 1.2 * pop(t, Ta), 'ANKLAGE', RED); },
    sfx: [{ t: Tz, type: 'pop' }, { t: Tn, type: 'hit' }, { t: Ta, type: 'knock' }],
    ui: t => {
      TAG('KAPITEL 3 · ABSTURZ');
      box(560, 330, 560, 150, 'ZENTRALBANK', { color: BLUE, sub: 'Philippinen', scale: pop(t, Tz) });
      if (t > Tn) { coin(560, 560, 50, 0); cross(560, 560, 130, (t - Tn) / 0.4); text('Geld kam nie im Land an', 560, 700, { size: 40, color: RED, weight: 900, glow: 0.3, scale: pop(t, Tn) }); }
      if (t > Te) pill('LAUT ANKLAGE: GESCHÄFT WEITGEHEND ERFUNDEN', 1300, 860, { size: 24, color: RED, scale: pop(t, Te) });
    },
  });
}
{
  const T0 = w('Die'), Tn = w('nie');
  const r = R([[T0, { expr: 'serious', armL: 'hip', x: 520 }], [Tn, { expr: 'thinking', armR: 'chin' }]]);
  S(T0 - 0.1, { cam: push(1, 1.06), stage: stageOf('stage', [r], null), sfx: [{ t: Tn, type: 'bass' }], ui: t => { const a = t > Tn ? 0.25 + 0.75 * fadeOut(t, Tn + 0.2, 1.2) : 1; text('1,9 Mrd. €', 1300, 420, { size: 150, color: GOLD, weight: 900, glow: 0.6, alpha: a, scale: pop(t, T0) }); if (t > Tn) text('Es gab sie wohl nie.', 1300, 600, { size: 56, color: RED, weight: 900, glow: 0.4, scale: pop(t, Tn) }); } });
}

// =====================================================================
// KAPITEL 4 – DER MANN, DER VERSCHWAND
// =====================================================================
chapterCardScene(4, 'KAPITEL 4', 'DER MANN, DER VERSCHWAND', 'Jan Marsalek', t => { x.save(); x.globalAlpha = 0.22; jet(1550, 300, 0.6); x.restore(); });
{
  w('verschwand');
  const T0 = w('Es'), Tj = w('Jan'), Tv = w('Vorstand'), Td = w('Drittpartner');
  const m = actor('shadow', { x: 640, keys: [[T0, { expr: 'serious', look: 0.4 }], [Td, { armR: 'point' }]], enter: { t: T0, from: 'fade' } });
  S(T0 - 0.1, {
    cam: push(1, 1.05, 900), stage: stageOf('stage', [m]), sfx: [{ t: Tj, type: 'bass' }, { t: Td, type: 'pop' }],
    ui: t => { TAG('KAPITEL 4 · MARSALEK'); box(1350, 330, 640, 160, 'JAN MARSALEK', { color: RED, sub: 'Vorstand operatives Geschäft', scale: pop(t, Tj) }); if (t > Td) { box(1200, 640, 300, 100, 'DRITTPARTNER', { color: WHITE, sub: 'Asien', scale: pop(t, Td) }); box(1550, 640, 300, 100, 'DRITTPARTNER', { color: WHITE, sub: 'Asien', scale: pop(t, Td + 0.2) }); } },
  });
}
{
  const T0 = w('Marsalek'), Tv = w('Villa'), Tg = w('Generalkonsulat'), Tr = w('reist'), Th = w('Händlern'), Tn = w('Nowitschok');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.stage(t, { glow: RED }); if (t > Tv) house(560, FLOOR, 1.5 * pop(t, Tv), GOLD); if (t > Tg) building(1350, FLOOR, 260, 360, RED, 6, 3); if (t > Tr && t < Th + 0.5) jet(lerp(-300, 2200, clamp((t - Tr) / 3)), 200, 0.5); },
    sfx: [{ t: Tv, type: 'pop' }, { t: Tg, type: 'knock' }, { t: Tr, type: 'whoosh' }, { t: Th, type: 'pop' }],
    ui: t => {
      TAG('KAPITEL 4 · MARSALEK');
      text('Ein Mann mit vielen Geheimnissen', W / 2, 150, { size: 50, color: WHITE, weight: 900, glow: 0.2, scale: pop(t, T0), alpha: fadeOut(t, Th) });
      chip(t, Tv, 'VILLA IN MÜNCHEN', 560, 420, GOLD, 24); chip(t, Tg, 'RUSS. GENERALKONSULAT', 1350, 380, RED, 24);
      if (t > Tg) arrow(760, 650, 1150, 650, { color: WHITE, p: easeOut((t - Tg) / 0.5), dash: true });
      if (t > Th) { doc(960, 560, 0.75 * pop(t, Th), 'GEHEIM', RED); pill('ANGEBLICH', 960, 760, { size: 22, color: RED, scale: pop(t, Tn) }); }
    },
  });
}
{
  const T0 = w('Mitte'), Tf = w('freigestellt'), Tv = w('verschwunden');
  const m = actor('shadow', { x: 960, keys: [[T0, { expr: 'serious' }]], exit: { t: Tv, to: 'fade' } });
  S(T0 - 0.1, { cam: push(1, 1.06), stage: stageOf('office', [m]), sfx: [{ t: Tf, type: 'knock' }, { t: Tv, type: 'whoosh' }], ui: t => { TAG('KAPITEL 4 · MARSALEK'); stamp('FREIGESTELLT', 1450, 330, { size: 60, color: RED, scale: pop(t, Tf) }); if (t > Tv + 0.4) text('… verschwunden.', W / 2, 640, { size: 64, color: WHITE, weight: 900, glow: 0.3, scale: pop(t, Tv + 0.4) }); } });
}
{
  const T0 = w('Ein'), To = w('Österreich'), Tm = w('Minsk'), Ts = w('Spur');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => SETS.stage(t, { glow: BLUE, a: 0.14 }), sfx: [{ t: T0, type: 'whoosh' }, { t: Tm, type: 'ding' }, { t: Ts, type: 'bass' }],
    ui: t => {
      TAG('KAPITEL 4 · MARSALEK');
      const A = [420, 700], B = [1500, 330], k = clamp((t - T0) / Math.max(1, Tm - T0 + 0.3));
      neonCircle(A[0], A[1], 14, GOLD, 5); text('ÖSTERREICH', A[0], A[1] + 60, { size: 34, color: GOLD, weight: 900, glow: 0.3, alpha: fade(t, To) });
      neonCircle(B[0], B[1], 14, RED, 5, fade(t, Tm)); text('MINSK', B[0], B[1] - 60, { size: 40, color: RED, weight: 900, glow: 0.4, alpha: fade(t, Tm) });
      const px = lerp(A[0], B[0], k), py = lerp(A[1], B[1], k) - Math.sin(k * Math.PI) * 120;
      x.save(); x.setLineDash([12, 14]); x.strokeStyle = 'rgba(255,255,255,0.45)'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 30; i++) { const q = i / 30 * k; const qx = lerp(A[0], B[0], q), qy = lerp(A[1], B[1], q) - Math.sin(q * Math.PI) * 120; i ? x.lineTo(qx, qy) : x.moveTo(qx, qy); } x.stroke(); x.restore();
      if (k < 1) jet(px, py, 0.35);
      if (t > Ts) { const a = fade(t, Ts); x.save(); x.globalAlpha = a; x.setLineDash([6, 18]); x.strokeStyle = 'rgba(255,90,90,0.6)'; x.lineWidth = 3; x.beginPath(); x.moveTo(B[0], B[1]); x.lineTo(B[0] + 220, B[1] - 60); x.stroke(); x.restore(); text('?', B[0] + 280, B[1] - 70, { size: 90, color: RED, weight: 900, glow: 0.5, scale: pop(t, Ts) }); text('Spur verliert sich', W / 2, 880, { size: 44, color: RED, weight: 900, glow: 0.3, scale: pop(t, Ts) }); }
    },
  });
}
{
  const T0 = w('Seitdem'), Tm = w('meistgesuchten');
  S(T0 - 0.1, { cam: push(1, 1.08), stage: t => { SETS.stage(t, { glow: RED, a: 0.24 }); wanted(W / 2, 470, 1.25 * pop(t, T0 + 0.1), 'JAN MARSALEK'); }, sfx: [{ t: T0, type: 'hit' }], ui: t => { TAG('KAPITEL 4 · MARSALEK'); } });
}
{
  const T0 = w('Und'), Ts = w('Spionage-Thriller'), Tm = w('Moskau'), Tw = w('Westliche'), Tg = w('Geheimdienst');
  const m = actor('shadow', { x: 520, keys: [[T0, { expr: 'serious', armL: 'phone', look: 0.4 }]], enter: { t: Tm, from: 'fade' } });
  S(T0 - 0.1, {
    cam: push(1, 1.05), stage: stageOf('stage', [m], t => { SETS.stage(t, { glow: RED, a: 0.2 }); if (t > Tm) moscow(1350, FLOOR, 1.5 * pop(t, Tm)); }),
    sfx: [{ t: Ts, type: 'bass' }, { t: Tm, type: 'pop' }, { t: Tg, type: 'knock' }],
    ui: t => { TAG('KAPITEL 4 · MARSALEK'); text('SPIONAGE-THRILLER', W / 2, 140, { size: 60, color: RED, weight: 900, glow: 0.5, scale: pop(t, Ts), spacing: 4 }); chip(t, Tm, 'MOSKAU (laut Recherchen)', 1350, 330, RED, 26); if (t > Tg) pill('MUTMASSLICH RUSSISCHER GEHEIMDIENST', 960, 880, { size: 26, color: RED, scale: pop(t, Tg) }); },
  });
}
{
  const T0 = w('In'), Tz = w('zweitausendfünfundzwanzig'), Tv = w('verurteilt'), Tf = w('Ferne');
  const ring = [0, 1, 2].map(i => actor('normal', { x: 1200 + i * 190, s: 0.5, keys: [[Tv, { expr: 'sad' }]], enter: { t: Tv + i * 0.1, from: 'pop' } }));
  const m = actor('shadow', { x: 400, s: 0.8, keys: [[T0, { expr: 'serious', armR: 'point' }]] });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [m, ...ring], t => { SETS.stage(t, { glow: RED, a: 0.18 }); }),
    sfx: [{ t: Tz, type: 'pop' }, { t: Tv, type: 'knock' }, { t: Tf, type: 'whoosh' }],
    ui: t => {
      TAG('KAPITEL 4 · MARSALEK');
      chip(t, T0, 'GROSSBRITANNIEN', 1390, 160, WHITE, 28); chip(t, Tz, '2025', 1390, 240, GOLD, 30);
      stamp('SPIONAGERING VERURTEILT', 1390, 380, { size: 42, color: RED, scale: pop(t, Tv) });
      if (t > Tf) { arrow(560, 600, 1090, 600, { color: RED, p: easeOut((t - Tf) / 0.6), dash: true }); pill('GESTEUERT AUS DER FERNE (LAUT ERMITTLERN)', 820, 880, { size: 22, color: RED, scale: pop(t, Tf) }); }
    },
  });
}
{
  const T0 = w('Russland');
  S(T0 - 0.1, { cam: push(1, 1.05), stage: t => { SETS.stage(t, { glow: RED, a: 0.2 }); moscow(W / 2, FLOOR, 1.6); }, sfx: [{ t: T0 + 0.3, type: 'knock' }], ui: t => { TAG('KAPITEL 4 · MARSALEK'); stamp('RUSSLAND BESTREITET', W / 2, 260, { size: 64, color: RED, scale: pop(t, T0 + 0.2) }); } });
}
{
  const T0 = w('Ein'), Ta = w('Agent'), Tf = w('Film'), Tr = w('Realität');
  const r = R([[T0, { expr: 'shock', armL: 'up', armR: 'up', x: 960 }], [Tf, { expr: 'thinking', armR: 'chin', armL: 'idle' }], [Tr, { expr: 'serious', armR: 'pointUp' }]]);
  S(T0 - 0.1, { cam: close(960, 470, 1.3, 1.45), stage: stageOf('stage', [r]), sfx: [{ t: Ta, type: 'hit' }, { t: Tr, type: 'bass' }], ui: t => { text('DAX-Vorstand → mutmaßlich Agent', W / 2, 140, { size: 52, weight: 900, glow: 0.2, scale: pop(t, Ta) }); if (t > Tr) pill('REALITÄT', 1450, 330, { size: 36, color: RED, scale: pop(t, Tr) }); } });
}
{
  const T0 = w('Und'), Ta = w('ausliefert'), Tg = w('Gericht');
  S(T0 - 0.1, { cam: push(1, 1.05), stage: t => { SETS.stage(t, { glow: RED, a: 0.2 }); wanted(560, 470, 1.05, 'JAN MARSALEK'); }, sfx: [{ t: Tg, type: 'knock' }], ui: t => { TAG('KAPITEL 4 · MARSALEK'); text('Keine Auslieferung', 1300, 400, { size: 60, color: WHITE, weight: 900, glow: 0.2, scale: pop(t, Ta) }); text('= kein Prozess in Deutschland', 1300, 500, { size: 46, color: RED, weight: 900, glow: 0.4, scale: pop(t, Tg) }); } });
}

// =====================================================================
// KAPITEL 5 – DIE ABRECHNUNG
// =====================================================================
chapterCardScene(5, 'KAPITEL 5', 'DIE ABRECHNUNG', 'Prozess & Konsequenzen', t => { x.save(); x.globalAlpha = 0.25; scales(1650, 520, 0.8, GOLD); x.restore(); });
{
  w('Abrechnung');
  const T0 = w('Seit'), Tm = w('München'), Tg = w('größten'), Ts = w('Stadelheim'), Tu = w('Über');
  const judges = [0, 1, 2].map(i => actor('judge', { x: 760 + i * 200, s: 0.62, y: 760, keys: [[T0, { expr: 'serious', look: (i - 1) * 0.3 }]] }));
  S(T0 - 0.1, {
    cam: { from: { z: 1, cx: 960, cy: 540 }, to: { z: 1.06, cx: 960, cy: 500 } }, stage: t => { SETS.court(t); judges.forEach(j => j.draw(t)); x.fillStyle = 'rgba(20,6,8,0.95)'; x.fillRect(360, 620, 1200, 140); neon([[[340, 620], [1580, 620]]], RED, 5); },
    sfx: [{ t: T0, type: 'bass' }, { t: Ts, type: 'pop' }, { t: Tu, type: 'ding' }],
    ui: t => { calendar(250, 320, pop(t, T0) * 0.85, 'DEZ.'); text('2022', 250, 440, { size: 38, color: GOLD, weight: 900, glow: 0.3, alpha: fade(t, T0) }); chip(t, Ts, 'GESICHERTER SAAL · STADELHEIM', 960, 880, WHITE, 26); if (t > Tu) text('> 100 Verhandlungstage', 1650, 320, { size: 40, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Tu) }); },
  });
}
{
  const T0 = w('Angeklagt'), Tw = w('zwei'), Tg = w('gewerbsmäßiger'), Tu = w('Untreue'), Tb = w('Bilanzfälschung'), Tm = w('Marktmanipulation'), Tgu = w('gut');
  const c = ceo([[T0, { expr: 'serious', x: 360 }]], { s: 0.8 });
  const m2 = [0, 1].map(i => actor('normal', { x: 600 + i * 190, s: 0.7, keys: [[Tw, { expr: 'serious' }]], enter: { t: Tw + i * 0.1, from: 'pop' } }));
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [c, ...m2], t => SETS.stage(t, { glow: RED, a: 0.16 })),
    sfx: [{ t: Tg, type: 'pop' }, { t: Tu, type: 'pop' }, { t: Tb, type: 'pop' }, { t: Tm, type: 'pop' }, { t: Tgu, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 5 · ABRECHNUNG');
      chip(t, T0, 'BRAUN', 360, 300, WHITE, 24); chip(t, Tw, '2 WEITERE MANAGER', 700, 360, WHITE, 22);
      [[Tg, 'BANDENBETRUG'], [Tu, 'UNTREUE'], [Tb, 'BILANZFÄLSCHUNG'], [Tm, 'MARKTMANIPULATION']].forEach(([T, l], i) => chip(t, T, l, 1450, 200 + i * 100, RED, 30));
      if (t > Tgu) { panel(1450, 700, 720, 150, { color: RED, scale: pop(t, Tgu) }); text('Schaden laut Anklage', 1450, 670, { size: 32, color: WHITE, weight: 800, glow: 0, scale: pop(t, Tgu) }); text('> 3 Mrd. €', 1450, 730, { size: 60, color: RED, weight: 900, glow: 0.5, scale: pop(t, Tgu) }); }
    },
  });
}
{
  const T0 = w('Einer'), Td = w('Dubai'), Tg = w('gestanden'), Tbe = w('belastet'), Tb = w('bestreitet'), Tt = w('getäuscht');
  const k = actor('normal', { x: 480, keys: [[T0, { expr: 'sad', look: 0.4 }], [Tbe, { armR: 'point' }]] });
  const c = ceo([[T0, { expr: 'serious', x: 1440, look: -0.4 }], [Tb, { expr: 'angry', armL: 'cross', armR: 'cross' }], [Tt, { expr: 'worried', armL: 'shrug', armR: 'shrug' }]]);
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [k, c]), sfx: [{ t: Tg, type: 'ding' }, { t: Tb, type: 'knock' }],
    ui: t => {
      TAG('KAPITEL 5 · ABRECHNUNG');
      chip(t, Td, 'MITANGEKLAGTER (EX-DUBAI)', 480, 180, WHITE, 24);
      if (t > Tg) { pill('GESTÄNDNIS', 480, 260, { size: 30, color: GREEN, scale: pop(t, Tg) }); }
      if (t > Tbe) arrow(640, 520, 1240, 520, { color: RED, p: easeOut((t - Tbe) / 0.5) });
      chip(t, Tb, 'BRAUN BESTREITET ALLES', 1440, 180, RED, 26);
      if (t > Tt) pill('SIEHT SICH SELBST ALS GETÄUSCHT', 1440, 260, { size: 22, color: WHITE, scale: pop(t, Tt) });
    },
  });
}
{
  const T0 = w('Braun'), Tf = w('fünf'), Tu = w('Urteil'), Tw = w('Weihnachten'), Ts = w('Unschuldsvermutung');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => SETS.stage(t, { glow: RED, a: 0.16 }), sfx: [{ t: Tf, type: 'pop' }, { t: Tu, type: 'knock' }, { t: Ts, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 5 · ABRECHNUNG');
      text('> 5 JAHRE', 560, 360, { size: 110, color: WHITE, weight: 900, glow: 0.3, scale: pop(t, Tf) }); text('UNTERSUCHUNGSHAFT', 560, 460, { size: 40, color: GRAY, spacing: 6, weight: 800, glow: 0, alpha: fade(t, Tf + 0.2) });
      stamp('URTEIL: OFFEN', 1350, 330, { size: 60, color: RED, scale: pop(t, Tu) });
      chip(t, Tw, 'MÖGLICH: NOCH VOR WEIHNACHTEN', 1350, 480, GOLD, 24);
      if (t > Ts) { panel(W / 2, 760, 1100, 130, { color: WHITE, scale: pop(t, Ts) }); text('Es gilt die Unschuldsvermutung', W / 2, 762, { size: 50, weight: 900, glow: 0.2, scale: pop(t, Ts) }); }
    },
  });
}
{
  const T0 = w('Und'), Tk = w('Konsequenzen');
  const r = R([[T0, { expr: 'thinking', armR: 'chin', x: 960 }], [Tk, { expr: 'serious', armR: 'pointUp' }]]);
  S(T0 - 0.1, { cam: close(960, 470, 1.3, 1.4), stage: stageOf('office', [r]), sfx: [{ t: Tk, type: 'ding' }], ui: t => { text('Und der Staat?', W / 2, 140, { size: 56, weight: 900, glow: 0.2, scale: pop(t, T0) }); } });
}
{
  const T0 = w('Der'), Tu = w('Untersuchungsausschuss'), Te = w('EY'), Tz = w('zwei');
  const items = [[T0, 'BaFin-Chef muss gehen'], [Tu, 'Untersuchungsausschuss im Bundestag'], [Te, 'EY: Geldbuße'], [Tz, 'EY: 2 Jahre keine neuen Prüfaufträge (große Börsenfirmen)']];
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t, { glow: GOLD, a: 0.14 }), sfx: items.map(([T]) => ({ t: T, type: 'pop' })),
    ui: t => { TAG('KAPITEL 5 · ABRECHNUNG'); text('KONSEQUENZEN', W / 2, 150, { size: 56, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, T0), spacing: 6 }); items.forEach(([T, l], i) => { if (t < T) return; check(330, 310 + i * 130, 56, (t - T) / 0.4, GREEN); text(l, 400, 310 + i * 130, { size: 44, weight: 800, glow: 0.05, align: 'left', alpha: fade(t, T) }); }); },
  });
}
{
  const T0 = w('Seit'), Tz = w('zehn'), Th = w('haften'), Tb = w('Befugnisse');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.stage(t, { glow: GOLD, a: 0.14 }); doc(430, 520, 1.3 * pop(t, T0), 'GESETZ 2021', GOLD); },
    sfx: [{ t: Tz, type: 'pop' }, { t: Th, type: 'pop' }, { t: Tb, type: 'pop' }],
    ui: t => {
      TAG('KAPITEL 5 · ABRECHNUNG');
      [[Tz, 'Prüferwechsel spätestens nach 10 Jahren'], [Th, 'Prüfer haften stärker'], [Tb, 'BaFin mit mehr Befugnissen']].forEach(([T, l], i) => { if (t < T) return; check(800, 330 + i * 150, 56, (t - T) / 0.4, GOLD); text(l, 870, 330 + i * 150, { size: 46, weight: 800, glow: 0.05, align: 'left', alpha: fade(t, T) }); });
    },
  });
}
{
  const T0 = w('Und'), Tv = w('vierzig'), Ts = w('strengeren');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => SETS.stage(t, { glow: GOLD }), sfx: [{ t: Tv, type: 'ding' }, { t: Ts, type: 'pop' }],
    ui: t => {
      TAG('KAPITEL 5 · ABRECHNUNG');
      text(t > Tv ? 'DAX 40' : 'DAX 30', W / 2, 180, { size: 90, color: GOLD, weight: 900, glow: 0.5, scale: t > Tv ? pop(t, Tv) : pop(t, T0) });
      const n = t > Tv ? Math.min(40, 30 + Math.floor((t - Tv) * 20)) : 30;
      for (let i = 0; i < n; i++) { const px = 460 + (i % 10) * 110, py = 340 + Math.floor(i / 10) * 110; x.save(); x.strokeStyle = i >= 30 ? GOLD : 'rgba(255,255,255,0.5)'; x.lineWidth = 3; x.shadowColor = i >= 30 ? GOLD : 'transparent'; x.shadowBlur = 14; x.beginPath(); x.roundRect(px - 40, py - 40, 80, 80, 12); x.stroke(); x.restore(); }
      if (t > Ts) pill('STRENGERE AUFNAHMEREGELN', W / 2, 860, { size: 30, color: GOLD, scale: pop(t, Ts) });
    },
  });
}

// =====================================================================
// KAPITEL 6 – WAS DU DARAUS LERNST
// =====================================================================
chapterCardScene(6, 'UND DU?', 'SO ERKENNST DU WARNSIGNALE', '5 Regeln für deine Aktien', t => { x.save(); x.globalAlpha = 0.25; etfJar(1650, 800, 1.2, 0.6); x.restore(); });
const TIPS = ['Zu gut, um wahr zu sein?', 'Kommt Gewinn als Geld an?', 'Große Namen ≠ Sicherheit', 'Kritik ernst nehmen', 'Nie alles auf eine Karte'];
function tipList(t, active, px = 1480) { text(String(active + 1), 1080, 560, { size: 420, color: GOLD, weight: 900, glow: 0.2, alpha: 0.1 }); TIPS.forEach((l, i) => { const on = i <= active; text(`${i + 1}. ${l}`, px - 250, 170 + i * 58, { size: 30, color: i === active ? GOLD : on ? WHITE : GRAY, weight: 800, glow: i === active ? 0.3 : 0, align: 'left', alpha: on ? 1 : 0.45 }); }); }
{
  w('lernst');
  const T0 = w('Erstens'), Ts = w('schneller'), Te = w('erklären'), Tv = w('verstehst');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }], [Tv, { expr: 'neutral', armR: 'pointUp' }]], { s: 0.9 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r]), sfx: [{ t: T0, type: 'ding' }, { t: Te, type: 'pop' }],
    ui: t => { tipList(t, 0); if (t > Ts) { chartLine(700, 820, 520, 380, [0.05, 0.12, 0.25, 0.5, 0.9, 1], GOLD, clamp((t - Ts) / 1)); } if (t > Te) text('?', 1300, 560, { size: 200, color: RED, weight: 900, glow: 0.5, scale: pop(t, Te) }); if (t > Tv) pill('NICHT VERSTANDEN? NICHT KAUFEN.', 1100, 930, { size: 26, color: GOLD, scale: pop(t, Tv) }); },
  });
}
{
  const T0 = w('Zweitens'), Tp = w('Papier'), Tb = w('Bargeld'), Tk = w('Kritiker');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }]], { s: 0.9 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r]), sfx: [{ t: T0, type: 'ding' }, { t: Tb, type: 'hit' }],
    ui: t => { tipList(t, 1); bar(950, 860, 220, 420, GOLD, 'GEWINN (PAPIER)', 'hoch', { p: (t - Tp) / 0.6, alpha: fade(t, Tp) }); bar(1350, 860, 220, 60, RED, 'ECHTES BARGELD', 'wenig', { p: (t - Tb) / 0.6, alpha: fade(t, Tb) }); },
  });
}
{
  const T0 = w('Drittens'), Tk = w('Kanzlerin'), Tg = w('Großinvestor'), Tp = w('Prüfgesellschaften'), Ts = w('stimmte');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }]], { s: 0.9 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r]), sfx: [{ t: Tk, type: 'pop' }, { t: Tg, type: 'pop' }, { t: Tp, type: 'pop' }, { t: Ts, type: 'hit' }],
    ui: t => { tipList(t, 2); [[Tk, 'KANZLERIN'], [Tg, 'GROSSINVESTOR'], [Tp, 'PRÜFER']].forEach(([T, l], i) => { box(820 + i * 300, 620, 270, 110, l, { color: WHITE, scale: pop(t, T) }); if (t > Ts) cross(820 + i * 300, 620, 90, (t - Ts - i * 0.15) / 0.3); }); },
  });
}
{
  const T0 = w('Viertens'), Tw = w('Warnung');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }]], { s: 0.9 });
  const j = actor('journalist', { x: 900, s: 0.8, keys: [[T0, { expr: 'serious', armR: 'pointUp' }]] });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r, j], null, t => newspaper(1380, 650, 0.72, 'FINANCIAL TIMES', 'Gibt es diese|Geschäfte?')), sfx: [{ t: T0, type: 'ding' }, { t: Tw, type: 'ding' }],
    ui: t => { tipList(t, 3); stamp('WARNUNG – KEIN ANGRIFF', 1100, 900, { size: 40, color: GOLD, scale: pop(t, Tw) }); },
  });
}
{
  const T0 = w('Fünftens'), Te = w('ETF'), Tk = w('Kratzer'), Ta = w('alles');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }], [Tk, { expr: 'smug', armR: 'idle', armL: 'hip' }]], { s: 0.9 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r], t => { etfJar(950, FLOOR, 1.2, 0.85, GOLD, t); }), sfx: [{ t: T0, type: 'ding' }, { t: Te, type: 'coins' }, { t: Ta, type: 'hit' }],
    ui: t => {
      tipList(t, 4);
      chip(t, Te, 'WELT-ETF · > 1.000 FIRMEN', 950, 480, GOLD, 24);
      if (t > Tk) pill('WIRECARD = WINZIGER ANTEIL', 950, 880, { size: 22, color: GREEN, scale: pop(t, Tk) });
      if (t > Ta) { coin(1450, 640, 60, 0); cross(1450, 640, 160, (t - Ta - 0.3) / 0.4); text('alles in 1 Aktie', 1450, 780, { size: 38, color: RED, weight: 900, glow: 0.3, scale: pop(t, Ta) }); }
    },
  });
}
{
  const T0 = w('Das'), Tw1 = w('Wir'), Tw2 = w('Wir');
  const r = R([[T0, { expr: 'serious', armR: 'pointUp', x: 1720 }], [Tw2, { expr: 'wink', armR: 'idle', armL: 'hip' }]], { s: 0.68 });
  S(T0 - 0.1, { cam: push(1, 1.03), stage: stageOf('stage', [r]), sfx: [{ t: T0, type: 'bass' }, { t: Tw2, type: 'ding' }], ui: t => bigMerke(t, Tw1 - 0.3, 'Wir verlieben uns nicht in eine Aktie.', { s: 'Wir verteilen das Risiko.', t: Tw2 }) });
}
{
  const T0 = w('Wenn'), Ta = w('abonnier'), Tn = w('nächsten'), Tf = w('Familienstiftung');
  const r = R([[T0, { expr: 'happy', armR: 'pointDown', x: 420 }], [Tn, { expr: 'smug', armR: 'present' }]]);
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r]), sfx: [{ t: Ta, type: 'pop' }, { t: Tf, type: 'ding' }],
    ui: t => {
      const s = pop(t, Ta); if (s > 0 && t < Tn + 0.3) { x.save(); x.translate(1250, 470); x.scale(s, s); x.beginPath(); x.roundRect(-260, -70, 520, 140, 30); x.fillStyle = '#e52d27'; x.shadowColor = '#e52d27'; x.shadowBlur = 30; x.fill(); x.restore(); text('ABONNIEREN', 1250, 472, { size: 56, weight: 900, glow: 0.1, scale: s }); }
      if (t > Tn) { panel(1250, 470, 900, 420, { color: GOLD, scale: pop(t, Tn) }); text('NÄCHSTES VIDEO', 1250, 330, { size: 34, color: GRAY, weight: 800, spacing: 8, glow: 0, scale: pop(t, Tn) }); text('DIE FAMILIENSTIFTUNG', 1250, 460, { size: 70, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, Tf) }); text('Vermögen über Generationen schützen', 1250, 560, { size: 34, weight: 800, glow: 0.1, scale: pop(t, Tf + 0.4) }); }
    },
  });
}
{
  const T0 = w('Ich'), Tr = w('Richard'), Tb = w('Bis');
  const r = R([[T0, { expr: 'happy', armR: 'wave', x: 960 }], [Tb, { expr: 'smug', armR: 'wave' }]]);
  S(T0 - 0.1, { cam: push(1.1, 1.18, 960, 520), stage: stageOf('office', [r]), ui: t => { text('RICHARD', 960, 140, { size: 60, color: GOLD, weight: 900, glow: 0.5, spacing: 10, scale: pop(t, Tr) }); } });
}

const capMap = {
  zweitausendzwanzig: '2020', neunzehnhundertneunundneunzig: '1999', zweitausendzwei: '2002', zweitausendfünf: '2005', zweitausendachtzehn: '2018',
  hundertfünfzig: '150', zweihundert: '200', vierundzwanzig: '24', zweitausendfünfzehn: '2015', zweitausendsechzehn: '2016', zweitausendneunzehn: '2019',
  neunhundert: '900', zehn: '10', achtzehnten: '18.', sechzig: '60', fünfundzwanzigsten: '25.', fünfundneunzig: '95', hundert: '100',
  zweitausendfünfundzwanzig: '2025', zweitausendzweiundzwanzig: '2022', drei: '3', fünf: '5', zweitausendeinundzwanzig: '2021', dreißig: '30', vierzig: '40',
  eins: '1', neun: '9', zwei: '2', prozent: '%',
};
setup({ words, mouth, chapters, scenes: sc, duration: DURATION, capMap });
