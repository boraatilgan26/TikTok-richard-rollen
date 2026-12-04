// Folge 3 – „Die Familienstiftung“ (Richard 2.0, 16:9). Fakten: § 1 Abs. 1 Nr. 4, § 15 Abs. 2, § 24 ErbStG (Erbersatzsteuer alle 30 J., 2×400k, Satz für halbes Vermögen, Verrentung 30 Raten);
// KSt 15 % + Soli = 15,825 %, vermögensverwaltend keine GewSt; Ausschüttung § 20 Abs. 1 Nr. 9 EStG 26,375 %; § 2325 BGB Abschmelzung 10 J.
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
  S(c.card, { cut: 'none', sfx: [{ t: c.card + 0.05, type: 'rise' }, { t: c.card + 0.5, type: 'hit' }], stage: t => { SETS.stage(t, { a: 0.24 }); iconFn && iconFn(t); }, ui: (t, lt) => { CHC = c.card; CHI = ci; card(t, lt, num, title, sub); } });
}
const TAG = s => chapterTag(s);
function disclaimer(t) {
  const a = Math.min(fade(t, 0.6), fadeOut(t, 5.2)); if (a <= 0) return;
  panel(1580, 66, 600, 62, { color: GRAY, alpha: a, fill: 'rgba(8,8,12,0.75)', r: 14 });
  text('Keine Steuer- oder Rechtsberatung · Zahlen vereinfacht', 1580, 66, { size: 20, color: WHITE, weight: 700, glow: 0, alpha: a });
}
/** Stiftungsgebäude (Tempel mit Giebel) */
function foundation(cx, fy, s = 1, color = GOLD, label = 'STIFTUNG') {
  x.save(); x.translate(cx, fy); x.scale(s, s);
  x.fillStyle = 'rgba(245,200,75,0.06)'; x.fillRect(-220, -330, 440, 330);
  const P = [[[-260, -330], [0, -460], [260, -330], [-260, -330]], [[-240, -330], [240, -330]], [[-250, 0], [250, 0]], [[-260, 20], [260, 20]]];
  for (let i = 0; i < 5; i++) { const px = -180 + i * 90; P.push([[px - 18, -310], [px - 18, -10]], [[px + 18, -310], [px + 18, -10]]); }
  neon(P, color, 5);
  text(label, 0, -375, { size: 34, color, weight: 900, glow: 0.4, spacing: 4 });
  x.restore();
}
function lockIcon(cx, cy, s = 1, color = GOLD) {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  x.beginPath(); x.roundRect(-50, -10, 100, 80, 12); x.fillStyle = 'rgba(10,10,14,0.9)'; x.fill();
  neon([[[-50, -10], [50, -10], [50, 70], [-50, 70], [-50, -10]]], color, 5);
  x.strokeStyle = color; x.lineWidth = 9; x.shadowColor = color; x.shadowBlur = 18; x.beginPath(); x.arc(0, -10, 34, Math.PI, 0); x.stroke();
  x.restore();
}
const node = (t, T, px, py, l, c = WHITE, r = 40) => { const s = pop(t, T); if (s <= 0) return; neonCircle(px, py, r * s, c, 4); text(l, px, py, { size: r * 0.5 * s, color: c, weight: 900, glow: 0.2 }); };

// =====================================================================
// INTRO
// =====================================================================
toChapter(0);
{
  const T0 = w('Die'), Ta = w('Aldi'), Tv = w('Vermögen'), Tg = w('gehört'), Td = w('direkt'), Ts = w('Stiftungen');
  const fam = [0, 1, 2].map(i => actor('normal', { x: 360 + i * 150, s: 0.55, keys: [[T0, { expr: 'happy' }], [Tg, { expr: 'shock' }]], enter: { t: T0 + 0.3 + i * 0.1, from: 'pop' } }));
  S(0, {
    cam: push(1, 1.06), stage: stageOf('stage', fam, t => { if (t > Ta) { building(1150, FLOOR, 200, 300, BLUE, 6, 3); building(1550, FLOOR, 200, 300, BLUE, 6, 3); } if (t > Ts) { foundation(1350, 420, 0.45 * pop(t, Ts)); } }),
    sfx: [{ t: 0.05, type: 'bass' }, { t: Ta, type: 'pop' }, { t: Tg, type: 'hit' }, { t: Ts, type: 'magic' }],
    ui: t => {
      disclaimer(t);
      pill('FAMILIE ALBRECHT', 510, 260, { size: 28, color: WHITE, scale: pop(t, T0 + 0.3) });
      if (t > Ta) { pill('ALDI NORD', 1150, 400, { size: 26, color: BLUE, scale: pop(t, Ta) }); pill('ALDI SÜD', 1550, 400, { size: 26, color: BLUE, scale: pop(t, Ta + 0.2) }); }
      if (t > Tv) text('eines der größten Vermögen Deutschlands', W / 2, 140, { size: 44, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, Tv) });
      if (t > Tg) { arrow(700, 520, 1020, 520, { color: RED, p: easeOut((t - Tg) / 0.4) }); cross(860, 520, 90, (t - Tg - 0.3) / 0.3); }
      if (t > Ts) stamp('GEHÖRT STIFTUNGEN', 1350, 920, { size: 46, color: GOLD, scale: pop(t, Ts + 0.2) });
    },
  });
}
{
  const T0 = w('Ich'), Tv = w('verschenken'), Th = w('haben'), Tl = w('lernen');
  const r = R([[T0, { expr: 'smug', armL: 'hip', x: 760 }], [Tv, { expr: 'happy', armR: 'give' }], [Tl, { expr: 'wink', armR: 'pointUp' }]], { prop: { side: 'R', draw: () => {} } });
  S(T0 - 0.1, { cam: close(820, 470, 1.3, 1.45), stage: stageOf('office', [r], null, t => { if (t > Tv) gift(1150, 640, 0.9 * pop(t, Tv)); }), sfx: [{ t: Tv, type: 'magic' }, { t: Tl, type: 'ding' }], ui: t => { if (t > Th) pill('WAS SIE DAVON HABEN', 1420, 280, { size: 28, color: GOLD, scale: pop(t, Th) }); if (t > Tl) pill('WAS DU DARAUS LERNST', 1420, 360, { size: 28, color: GREEN, scale: pop(t, Tl) }); } });
}

// =====================================================================
// KAPITEL 1 – WAS IST EINE FAMILIENSTIFTUNG?
// =====================================================================
chapterCardScene(1, 'KAPITEL 1', 'WAS IST EINE FAMILIENSTIFTUNG?', 'Ein Vermögen, das sich selbst gehört', t => { x.save(); x.globalAlpha = 0.25; foundation(1650, 820, 0.6); x.restore(); });
{
  w('Familienstiftung');
  const T0 = w('Eine'), Te = w('Eigentümer'), Tg = w('Gesellschafter'), Ta = w('Aktionäre'), Ts = w('selbst');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.stage(t); etfJar(560, FLOOR, 1.6, 0.75, GOLD, t); },
    sfx: [{ t: T0, type: 'coins' }, { t: Te, type: 'pop' }, { t: Tg, type: 'pop' }, { t: Ta, type: 'pop' }, { t: Ts, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 1 · DIE STIFTUNG');
      pill('STIFTUNG', 560, 380, { size: 30, color: GOLD, scale: pop(t, T0) });
      [[Te, 'EIGENTÜMER'], [Tg, 'GESELLSCHAFTER'], [Ta, 'AKTIONÄRE']].forEach(([T, l], i) => { if (t < T) return; box(1300, 260 + i * 160, 440, 110, l, { color: WHITE, scale: pop(t, T) }); cross(1300, 260 + i * 160, 80, (t - T - 0.3) / 0.3); });
      if (t > Ts) stamp('GEHÖRT SICH SELBST', 1300, 820, { size: 50, color: GOLD, scale: pop(t, Ts) });
    },
  });
}
{
  const T0 = w('Wenn'), Ta = w('Aktien'), Ti = w('Immobilien'), Tf = w('Firmenanteile'), Ts = w('Satzung');
  const r = R([[T0, { expr: 'happy', armR: 'give', x: 360 }], [Ts, { armR: 'pointUp' }]], { s: 0.85 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r], t => foundation(1350, FLOOR, 1), t => { if (t > T0) coinFlow(t, 480, 460, 1250, 520, { t0: T0, n: 8, h: 120 }); }),
    sfx: [{ t: Ta, type: 'pop' }, { t: Ti, type: 'pop' }, { t: Tf, type: 'pop' }, { t: Ts, type: 'magic' }],
    ui: t => { TAG('KAPITEL 1 · DIE STIFTUNG'); chip(t, Ta, 'AKTIEN', 760, 220, WHITE, 26); chip(t, Ti, 'IMMOBILIEN', 960, 300, WHITE, 26); chip(t, Tf, 'FIRMENANTEILE', 760, 380, WHITE, 26); if (t > Ts) { doc(1650, 300, 0.7 * pop(t, Ts), 'SATZUNG', GOLD); } },
  });
}
{
  const T0 = w('Bei'), Tf = w('Forschung'), Tfa = w('Familienstiftung'), Tm = w('Familie'), Tb = w('Begünstigte'), Td = w('Destinatäre');
  const fam = [0, 1, 2, 3].map(i => actor(i === 0 ? 'son' : i === 1 ? 'daughter' : 'normal', { x: 1150 + i * 150, s: 0.5, keys: [[Tm, { expr: 'happy', armR: i === 1 ? 'wave' : 'idle' }]], enter: { t: Tm + i * 0.12, from: 'pop' } }));
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', fam),
    sfx: [{ t: Tf, type: 'pop' }, { t: Tfa, type: 'pop' }, { t: Td, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 1 · DIE STIFTUNG');
      box(480, 360, 560, 200, 'GEMEINNÜTZIG', { color: GREEN, sub: 'Forschung · Kultur · Soziales', scale: pop(t, Tf) });
      box(1380, 300, 640, 180, 'FAMILIENSTIFTUNG', { color: GOLD, sub: 'Zweck: die eigene Familie', scale: pop(t, Tfa) });
      chip(t, Tb, 'BEGÜNSTIGTE', 1380, 440, WHITE, 24);
      if (t > Td) pill('= DESTINATÄRE', 1380, 520, { size: 26, color: GOLD, scale: pop(t, Td) });
    },
  });
}
{
  const T0 = w('Das'), Tm = w('mir'), Ts = w('Stiftung'), Tf = w('immer'), Tb = w('Behörde'), Tv = w('Vorstand'), Tl = w('lebe');
  const r = R([[T0, { expr: 'serious', armR: 'present', x: 330 }], [Tm, { expr: 'worried', armR: 'shrug', armL: 'shrug' }], [Tf, { expr: 'smug', armR: 'idle', armL: 'hip' }]], { s: 0.85 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r], t => { foundation(1150, FLOOR, 0.95); if (t > Tf) lockIcon(1150, 560, 0.9 * pop(t, Tf)); }),
    sfx: [{ t: Tm, type: 'knock' }, { t: Tf, type: 'hit' }, { t: Tb, type: 'pop' }, { t: Tv, type: 'pop' }],
    ui: t => {
      TAG('KAPITEL 1 · DIE STIFTUNG');
      if (t > Tm && t < Ts + 1.5) { pill('GEHÖRT NICHT MEHR MIR', 330, 260, { size: 26, color: RED, scale: pop(t, Tm) }); }
      if (t > Tf) text('FÜR IMMER', 1150, 140, { size: 60, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, Tf), spacing: 6 });
      chip(t, Tb, 'ANERKANNT DURCH BEHÖRDE', 1620, 330, WHITE, 22);
      chip(t, Tv, 'VORSTAND VERWALTET NACH SATZUNG', 1560, 420, GOLD, 22);
      if (t > Tl) pill('AUCH NACH MEINEM TOD', 1560, 510, { size: 22, color: WHITE, scale: pop(t, Tl) });
    },
  });
}
{
  const T0 = w('Gründen'), Tg = w('Stiftungsgeschäft'), Ts = w('Satzung'), Ta = w('Anerkennung'), Tm = w('Mindestvermögen'), Tr = w('reichen');
  const items = [[Tg, 'Schriftliches Stiftungsgeschäft'], [Ts, 'Satzung'], [Ta, 'Anerkennung durch die Landesbehörde']];
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t, { glow: GOLD, a: 0.14 }), sfx: items.map(([T]) => ({ t: T, type: 'pop' })).concat([{ t: Tm, type: 'ding' }]),
    ui: t => {
      TAG('KAPITEL 1 · DIE STIFTUNG');
      text('SO WIRD GEGRÜNDET', W / 2, 150, { size: 56, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, T0), spacing: 4 });
      items.forEach(([T, l], i) => { if (t < T) return; check(460, 300 + i * 120, 56, (t - T) / 0.4, GREEN); text(l, 530, 300 + i * 120, { size: 46, weight: 800, glow: 0.05, align: 'left', alpha: fade(t, T) }); });
      if (t > Tm) { panel(W / 2, 760, 1100, 150, { color: WHITE, scale: pop(t, Tm) }); text('Kein gesetzliches Mindestvermögen', W / 2, 735, { size: 44, weight: 900, glow: 0.2, scale: pop(t, Tm) }); text('aber: muss den Zweck dauerhaft tragen', W / 2, 795, { size: 32, color: GRAY, weight: 800, glow: 0, alpha: fade(t, Tr) }); }
    },
  });
}
{
  const T0 = w('Das'), Tb = w('behalten');
  const r = R([[T0, { expr: 'serious', armR: 'pointUp', x: 1720 }], [Tb, { expr: 'smug', armR: 'idle', armL: 'hip' }]], { s: 0.68 });
  S(T0 - 0.1, { cam: push(1, 1.03), stage: stageOf('stage', [r]), sfx: [{ t: T0, type: 'bass' }, { t: Tb, type: 'ding' }], ui: t => bigMerke(t, T0, 'Ich gebe mein Vermögen ab,', { s: 'um es zu behalten.', t: Tb }) });
}
{
  const T0 = w('Und'), Ta = w('Aldi'), Tb = w('Aldi'), Tm = w('Mittelständler');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.stage(t); if (t > Tm) { factory(1500, FLOOR, 0.6, GOLD, t); factory(1750, FLOOR, 0.5, GOLD, t); } },
    sfx: [{ t: Ta, type: 'pop' }, { t: Tb, type: 'pop' }, { t: Tm, type: 'pop' }],
    ui: t => {
      TAG('KAPITEL 1 · DIE STIFTUNG');
      box(520, 300, 560, 170, 'ALDI NORD', { color: BLUE, sub: 'größtenteils 3 Familienstiftungen', scale: pop(t, Ta) });
      box(520, 560, 560, 170, 'ALDI SÜD', { color: BLUE, sub: 'Familienstiftungen', scale: pop(t, Tb) });
      chip(t, Tm, 'VIELE MITTELSTÄNDLER', 1620, 420, GOLD, 26);
    },
  });
}
{
  const T0 = w('Aber'), Td = w('drei'), Tw = w('wichtigsten');
  const r = R([[T0, { expr: 'thinking', armR: 'chin', x: 960 }], [Td, { expr: 'happy', armR: 'count' }]]);
  S(T0 - 0.1, { cam: close(960, 470, 1.3, 1.45), stage: stageOf('stage', [r]), sfx: [{ t: Td, type: 'ding' }], ui: t => { text('Warum machen die das?', W / 2, 140, { size: 54, weight: 900, glow: 0.2, scale: pop(t, T0) }); text('3', 1450, 400, { size: 240, color: GOLD, weight: 900, glow: 0.6, scale: pop(t, Td) }); if (t > Td) text('GRÜNDE', 1450, 560, { size: 46, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Td + 0.2), spacing: 6 }); } });
}

// =====================================================================
// KAPITEL 2 – DAS VERMÖGEN BLEIBT ZUSAMMEN
// =====================================================================
chapterCardScene(2, 'KAPITEL 2', 'DAS VERMÖGEN BLEIBT ZUSAMMEN', 'Grund Nr. 1', t => { x.save(); x.globalAlpha = 0.25; factory(1650, 800, 0.9, GOLD, t); x.restore(); });
{
  w('zusammen');
  const T0 = w('Stell'), Td = w('drei'), Tdr = w('Drittel');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.stage(t); factory(W / 2, 480, 0.8, GOLD, t); },
    sfx: [{ t: Td, type: 'pop' }, { t: Tdr, type: 'swipe' }],
    ui: t => {
      TAG('KAPITEL 2 · ZUSAMMENHALTEN');
      pill('MEINE FIRMA', W / 2, 140, { size: 30, color: GOLD, scale: pop(t, T0) });
      [560, 960, 1360].forEach((px, i) => { if (t < Td) return; neon([[[W / 2, 500], [px, 640]]], 'rgba(255,255,255,0.35)', 3); node(t, Td + i * 0.15, px, 700, 'KIND'); });
      if (t > Tdr) [560, 960, 1360].forEach((px, i) => text('⅓', px, 800, { size: 46, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Tdr + i * 0.1) }));
    },
  });
}
{
  const T0 = w('Dann'), Tn = w('neun'), Ts = w('siebenundzwanzig');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t), sfx: [{ t: Tn, type: 'pop' }, { t: Ts, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 2 · ZUSAMMENHALTEN');
      node(t, T0, W / 2, 170, 'FIRMA', GOLD, 50);
      [560, 960, 1360].forEach((px, i) => { neon([[[W / 2, 220], [px, 310]]], 'rgba(255,255,255,0.3)', 3); node(t, T0 + 0.2, px, 340, '1/3', WHITE, 34); });
      for (let i = 0; i < 9; i++) { const px = 300 + i * 165; if (t > Tn) neon([[[560 + Math.floor(i / 3) * 400, 374], [px, 500]]], 'rgba(255,255,255,0.25)', 2); node(t, Tn + i * 0.05, px, 525, '1/9', WHITE, 28); }
      for (let i = 0; i < 27; i++) { const px = 200 + i * 58; if (t > Ts) neon([[[300 + Math.floor(i / 3) * 165, 553], [px, 700]]], 'rgba(255,90,90,0.25)', 1.5); node(t, Ts + i * 0.03, px, 720, '', RED, 14); }
      if (t > Ts) text('27 Eigentümer', W / 2, 840, { size: 54, color: RED, weight: 900, glow: 0.4, scale: pop(t, Ts + 0.5) });
    },
  });
}
{
  const T0 = w('Einer'), Tv = w('verkaufen'), Ts = w('scheiden'), Tsc = w('Schulden'), Tst = w('streiten'), Tz = w('zerfallen'), Tsp = w('Spruch'), Tva = w('Vater'), Tso = w('Sohn'), Te = w('Enkel');
  const fam = [0, 1, 2, 3].map(i => actor('normal', { x: 330 + i * 200, s: 0.55, keys: [[T0, { expr: 'neutral' }], [[Tv, Ts, Tsc, Tst][i], { expr: ['smug', 'sad', 'worried', 'angry'][i] }]] }));
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', fam), sfx: [{ t: Tv, type: 'pop' }, { t: Ts, type: 'pop' }, { t: Tsc, type: 'pop' }, { t: Tst, type: 'hit' }, { t: Tsp, type: 'bass' }],
    ui: t => {
      TAG('KAPITEL 2 · ZUSAMMENHALTEN');
      [[Tv, 'VERKAUFEN'], [Ts, 'SCHEIDUNG'], [Tsc, 'SCHULDEN'], [Tst, 'STREIT']].forEach(([T, l], i) => chip(t, T, l, 330 + i * 200, 300, RED, 20));
      if (t > Tsp) { panel(1460, 450, 760, 420, { color: GOLD, scale: pop(t, Tsp) }); text('ALTER SPRUCH', 1460, 290, { size: 26, color: GRAY, spacing: 8, weight: 800, glow: 0, scale: pop(t, Tsp) }); }
      text('Der Vater erstellt’s,', 1460, 380, { size: 42, weight: 900, glow: 0.2, scale: pop(t, Tva) });
      text('der Sohn erhält’s,', 1460, 460, { size: 42, weight: 900, glow: 0.2, scale: pop(t, Tso) });
      text('beim Enkel zerfällt’s.', 1460, 550, { size: 46, color: RED, weight: 900, glow: 0.4, scale: pop(t, Te) });
    },
  });
}
{
  const T0 = w('Mit'), Ta = w('Anteil'), Te = w('Ex-Partner'), Tg = w('Gläubiger');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.stage(t, { glow: GOLD }); foundation(W / 2, FLOOR, 1.05); },
    sfx: [{ t: T0, type: 'magic' }, { t: Ta, type: 'knock' }, { t: Te, type: 'knock' }, { t: Tg, type: 'knock' }],
    ui: t => {
      TAG('KAPITEL 2 · ZUSAMMENHALTEN');
      text('Die Firma gehört der Stiftung', W / 2, 140, { size: 50, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, T0) });
      [[Ta, 'Kind verkauft Anteil', 340], [Te, 'Ex-Partner bei Scheidung', 340], [Tg, 'Gläubiger eines Enkels', 1580]].forEach(([T, l, px], i) => { if (t < T) return; const py = i === 1 ? 640 : 400; box(px, py, 440, 110, l, { color: RED, scale: pop(t, T) }); cross(px, py, 80, (t - T - 0.3) / 0.3); });
    },
  });
}
{
  const T0 = w('Eine'), Tp = w('Pflichtteil'), Tz = w('zehn'), Tze = w('Zehntel'), Tf = w('früh');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t), sfx: [{ t: Tp, type: 'knock' }, { t: Tz, type: 'pop' }, { t: Tf, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 2 · ZUSAMMENHALTEN');
      text('Eine Einschränkung …', W / 2, 150, { size: 50, weight: 900, glow: 0.2, scale: pop(t, T0), alpha: fadeOut(t, Tp - 0.2) });
      if (t > Tp) text('EINSCHRÄNKUNG: PFLICHTTEIL', W / 2, 150, { size: 50, color: RED, weight: 900, glow: 0.4, scale: pop(t, Tp), spacing: 2 });
      for (let i = 0; i < 10; i++) { const T = Tz + i * 0.18, h = 380 * (10 - i) / 10; if (t < T) continue; const px = 420 + i * 120; x.save(); x.beginPath(); x.roundRect(px - 40, 760 - h * easeOut((t - T) / 0.4), 80, h * easeOut((t - T) / 0.4), 10); x.fillStyle = 'rgba(255,90,90,0.3)'; x.fill(); x.strokeStyle = RED; x.lineWidth = 3; x.stroke(); x.restore(); text(`J${i + 1}`, px, 800, { size: 24, color: GRAY, weight: 800, glow: 0 }); }
      if (t > Tze) text('jedes Jahr 1/10 weniger', 1450, 300, { size: 38, color: WHITE, weight: 900, glow: 0.2, scale: pop(t, Tze) });
      if (t > Tf) pill('FRÜH GRÜNDEN = SICHER', W / 2, 900, { size: 30, color: GREEN, scale: pop(t, Tf) });
    },
  });
}
{
  const T0 = w('Die'), Ta = w('Ausschüttungen'), Tz = w('zusammen'), Tg = w('Generationen');
  const fam = [0, 1, 2, 3].map(i => actor('normal', { x: 1150 + i * 160, s: 0.5, keys: [[Ta, { expr: 'happy', armR: i === 2 ? 'up' : 'idle' }]] }));
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', fam, t => foundation(560, FLOOR, 0.95), t => { if (t > Ta) coinFlow(t, 700, 420, 1350, 480, { t0: Ta, n: 6, h: 100, speed: 0.6 }); }),
    sfx: [{ t: Ta, type: 'coins' }, { t: Tg, type: 'ding' }],
    ui: t => { TAG('KAPITEL 2 · ZUSAMMENHALTEN'); chip(t, Ta, 'AUSSCHÜTTUNGEN', 1390, 260, GOLD, 28); if (t > Tz) pill('VERMÖGEN BLEIBT ZUSAMMEN', 560, 140, { size: 28, color: GREEN, scale: pop(t, Tz) }); if (t > Tg) text('über Generationen', 560, 220, { size: 36, color: WHITE, weight: 900, glow: 0.2, scale: pop(t, Tg) }); },
  });
}
{
  const T0 = w('Und'), Tv = w('Vorstand'), Ta = w('ausgeschüttet'), Tau = w('Ausbildung'), Tg = w('Grab');
  const r = R([[T0, { expr: 'smug', armR: 'present', x: 330 }], [Tg, { expr: 'wink', armR: 'idle', armL: 'hip' }]], { s: 0.85 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r], t => doc(820, 520, 1.2, 'SATZUNG', GOLD)),
    sfx: [{ t: Tv, type: 'pop' }, { t: Ta, type: 'pop' }, { t: Tau, type: 'pop' }, { t: Tg, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 2 · ZUSAMMENHALTEN');
      [[Tv, 'Wer im Vorstand sitzt'], [Ta, 'Wie viel ausgeschüttet wird'], [Tau, 'Mitreden nur mit Ausbildung']].forEach(([T, l], i) => { if (t < T) return; check(1120, 330 + i * 120, 50, (t - T) / 0.4, GOLD); text(l, 1180, 330 + i * 120, { size: 40, weight: 800, glow: 0.05, align: 'left', alpha: fade(t, T) }); });
      if (t > Tg) stamp('REGIEREN AUS DEM GRAB', 1350, 780, { size: 46, color: GOLD, scale: pop(t, Tg) });
    },
  });
}
{
  const T0 = w('Merke'), Tf = w('Familie');
  const r = R([[T0, { expr: 'serious', armR: 'pointUp', x: 1720 }], [Tf, { expr: 'smug', armR: 'idle', armL: 'hip' }]], { s: 0.68 });
  S(T0 - 0.1, { cam: push(1, 1.03), stage: stageOf('stage', [r]), sfx: [{ t: T0, type: 'bass' }, { t: Tf, type: 'ding' }], ui: t => bigMerke(t, T0, 'Eine Stiftung schützt das Vermögen', { s: 'vor der eigenen Familie.', t: Tf - 0.6 }) });
}

// =====================================================================
// KAPITEL 3 – WENIGER STEUERN
// =====================================================================
chapterCardScene(3, 'KAPITEL 3', 'WENIGER STEUERN – JEDES JAHR', 'Grund Nr. 2', t => { x.save(); x.globalAlpha = 0.25; house(1650, 800, 1.2); x.restore(); });
{
  w('Jahr');
  const T0 = w('Nehmen'), Tm = w('Million');
  S(T0 - 0.1, { cam: push(1, 1.05), stage: t => { SETS.stage(t); house(700, FLOOR, 1.3); house(1000, FLOOR, 1.1); house(1260, FLOOR, 1.25); }, sfx: [{ t: Tm, type: 'coins' }], ui: t => { TAG('KAPITEL 3 · STEUERN'); pill('MIETSHÄUSER', 980, 360, { size: 28, color: GOLD, scale: pop(t, T0) }); text('1.000.000 € Gewinn / Jahr', W / 2, 160, { size: 64, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, Tm) }); } });
}
{
  const T0 = w('Gehören'), Ts = w('Spitzensatz'), Tf = w('Fünfundvierzig'), Tv = w('vierhundertfünfundsiebzigtausend'), Tg = w('Gehören'), Tk = w('Körperschaftsteuer'), Tge = w('Gewerbesteuer'), Th = w('hundertsechzigtausend');
  const r = R([[T0, { expr: 'worried', armR: 'present', x: 260 }], [Tg, { expr: 'happy', armR: 'present' }], [Th, { expr: 'smug', armR: 'idle', armL: 'hip' }]], { s: 0.8 });
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: stageOf('stage', [r]), sfx: [{ t: Tf, type: 'pop' }, { t: Tv, type: 'hit' }, { t: Tk, type: 'pop' }, { t: Th, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 3 · STEUERN');
      bar(820, 800, 260, 470, RED, 'PRIVAT (45 % + SOLI)', '≈ 475.000 €', { p: (t - Tf) / 0.6, alpha: fade(t, T0) });
      chip(t, Ts, 'SPITZENSTEUERSATZ', 820, 200, RED, 22);
      bar(1400, 800, 260, 160, GOLD, 'STIFTUNG (15 % + SOLI)', '≈ 160.000 €', { p: (t - Tk) / 0.6, alpha: fade(t, Tg) });
      chip(t, Tk, 'KÖRPERSCHAFTSTEUER', 1400, 200, GOLD, 22);
      if (t > Tge) { pill('GEWERBESTEUER', 1400, 280, { size: 22, color: WHITE, scale: pop(t, Tge) }); cross(1400, 280, 60, (t - Tge - 0.3) / 0.3); }
    },
  });
}
{
  const T0 = w('Vierhundertfünfundsiebzigtausend'), Tg = w('gegen');
  const r = R([[T0, { expr: 'laugh', armR: 'up', armL: 'up', x: 260 }]], { s: 0.8 });
  S(T0 - 0.1, { cam: push(1, 1.05, 1050), stage: stageOf('stage', [r]), sfx: [{ t: Tg, type: 'hit' }], ui: t => { TAG('KAPITEL 3 · STEUERN'); text('475.000 €', 720, 400, { size: 110, color: RED, weight: 900, glow: 0.5, scale: pop(t, T0) }); text('gegen', 1130, 400, { size: 40, color: GRAY, weight: 800, glow: 0, alpha: fade(t, Tg) }); text('160.000 €', 1560, 400, { size: 110, color: GOLD, weight: 900, glow: 0.6, scale: pop(t, Tg + 0.3) }); stamp('−315.000 € PRO JAHR', 1150, 640, { size: 56, color: GOLD, scale: pop(t, Tg + 0.8) }); } });
}
{
  const T0 = w('Jetzt'), Ts = w('sechsundzwanzig'), Ta = w('achtunddreißig'), Tsi = w('siebenundvierzig');
  const fam = [0, 1, 2].map(i => actor('normal', { x: 1450 + i * 150, s: 0.5, keys: [[T0, { expr: 'happy' }]] }));
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: stageOf('stage', fam, t => foundation(460, FLOOR, 0.8), t => coinFlow(t, 600, 460, 1500, 500, { t0: T0, n: 6, h: 100, speed: 0.6 })),
    sfx: [{ t: T0, type: 'knock' }, { t: Ts, type: 'pop' }, { t: Ta, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 3 · STEUERN');
      text('DER HAKEN: AUSSCHÜTTUNG', 1000, 140, { size: 48, color: RED, weight: 900, glow: 0.4, scale: pop(t, T0), spacing: 2 });
      chip(t, Ts, '26,4 % AUF AUSSCHÜTTUNGEN', 1000, 260, RED, 26);
      if (t > Ta) { panel(1000, 820, 900, 150, { color: GOLD, scale: pop(t, Ta) }); text('Alles ausgeschüttet: ≈ 38 %', 1000, 795, { size: 46, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Ta) }); text('privat: 47,5 %', 1000, 855, { size: 34, color: RED, weight: 800, glow: 0.1, alpha: fade(t, Tsi) }); }
    },
  });
}
{
  const T0 = w('Aber'), Tb = w('behält'), Th = w('Holding'), Ts = w('sechzehn');
  const r = R([[T0, { expr: 'smug', armR: 'pointUp', x: 330 }], [Tb, { expr: 'happy', armR: 'present' }]], { s: 0.85 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r], t => etfJar(1150, FLOOR, 1.5, clamp((t - Tb) / 6) * 0.6 + 0.3, GOLD, t)),
    sfx: [{ t: Tb, type: 'coins' }, { t: Ts, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 3 · STEUERN');
      text('DER EIGENTLICHE TRICK', 1150, 140, { size: 52, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, T0), spacing: 3 });
      chip(t, Tb, 'NICHT AUSSCHÜTTEN → WIEDER ANLEGEN', 1150, 230, WHITE, 24);
      chip(t, Th, 'WIE DIE HOLDING (FOLGE 1)', 1600, 420, GOLD, 22);
      if (t > Ts) text('≈ 16 % statt fast 50 %', 1150, 880, { size: 52, color: GREEN, weight: 900, glow: 0.3, scale: pop(t, Ts) });
    },
  });
}
{
  const T0 = w('Und'), Td = w('Dividenden'), Tf = w('fünfundneunzig');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.stage(t); factory(500, FLOOR, 1.1, GOLD, t); foundation(1400, FLOOR, 0.8); }, sfx: [{ t: Td, type: 'coins' }, { t: Tf, type: 'ding' }],
    ui: t => { TAG('KAPITEL 3 · STEUERN'); if (t > Td) coinFlow(t, 640, 480, 1300, 520, { t0: Td, n: 7, h: 110 }); text('95 % STEUERFREI', W / 2, 160, { size: 70, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, Tf) }); if (t > Tf) pill('§ 8b KStG · bei größeren Beteiligungen', W / 2, 250, { size: 24, color: WHITE, scale: pop(t, Tf + 0.3) }); },
  });
}
{
  const T0 = w('Über'), Td = w('dreihundertfünfzehntausend'), Tm = w('dreißig'), Tn = w('neun'), Tz = w('Zinseszins');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => SETS.stage(t, { glow: GOLD }), sfx: [{ t: Td, type: 'pop' }, { t: Tm, type: 'pop' }, { t: Tn, type: 'hit' }],
    ui: t => { TAG('KAPITEL 3 · STEUERN'); text('ÜBER 30 JAHRE', W / 2, 160, { size: 52, color: GRAY, weight: 800, spacing: 8, glow: 0, alpha: fade(t, T0) }); calc([{ t: Td, s: '315.000 € pro Jahr', c: WHITE }, { t: Tm, s: '× 30 Jahre', c: WHITE }, { t: Tn, s: '> 9.000.000 €', c: GOLD, size: 110 }], W / 2, 330, t, { gap: 150 }); if (t > Tz) pill('NOCH OHNE ZINSESZINS', W / 2, 820, { size: 30, color: GREEN, scale: pop(t, Tz) }); },
  });
}
{
  const T0 = w('Mehr'), Tg = w('Generation');
  const r = R([[T0, { expr: 'happy', armR: 'present', x: 300 }], [Tg, { expr: 'smug', armR: 'idle', armL: 'hip' }]], { s: 0.8 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r]), sfx: [{ t: Tg, type: 'ding' }],
    ui: t => { TAG('KAPITEL 3 · STEUERN'); panel(1150, 480, 1000, 560, { color: GOLD }); chartLine(720, 700, 860, 400, [0.05, 0.1, 0.18, 0.3, 0.45, 0.65, 0.95], GOLD, clamp((t - T0) / 3)); chartLine(720, 700, 860, 400, [0.05, 0.08, 0.12, 0.17, 0.23, 0.3, 0.4], RED, clamp((t - T0) / 3), 5); text('STIFTUNG', 1500, 260, { size: 32, color: GOLD, weight: 900, glow: 0.3, alpha: fade(t, T0 + 2.5) }); text('PRIVAT', 1520, 560, { size: 30, color: RED, weight: 900, glow: 0.3, alpha: fade(t, T0 + 2.5) }); },
  });
}

// =====================================================================
// KAPITEL 4 – ERBERSATZSTEUER
// =====================================================================
chapterCardScene(4, 'KAPITEL 4', 'DER HAKEN: ERBERSATZSTEUER', 'Alle 30 Jahre', t => { x.save(); x.globalAlpha = 0.25; calendar(1650, 520, 1, '30 J.'); x.restore(); });
{
  w('Erbersatzsteuer');
  const T0 = w('Jetzt'), Tm = w('Moment'), Te = w('Erbschaftsteuer');
  const v = actor('normal', { x: 1420, keys: [[T0, { expr: 'thinking', armR: 'chin', look: -0.5 }], [Te, { expr: 'happy', armR: 'pointUp' }]] });
  const r = R([[T0, { expr: 'smug', armL: 'hip', x: 520, look: 0.5 }]]);
  S(T0 - 0.1, { cam: push(1, 1.05), stage: stageOf('stage', [r, v]), cut: 'soft', ui: t => { TAG('KAPITEL 4 · ERBERSATZSTEUER'); bubble(1420, 300, t < Te ? 'Moment …' : 'Stiftung stirbt nie – also nie Erbschaftsteuer?', { tail: 'center', scale: pop(t, Tm), width: 560 }); } });
}
{
  const T0 = w('Genau'), Te = w('Erbersatzsteuer');
  const f = actor('finanzamt', { x: 1380, keys: [[T0, { expr: 'smug', armL: 'hold', look: -0.5 }], [Te, { armR: 'pointUp' }]] });
  S(T0 - 0.1, { cam: push(1, 1.05), stage: stageOf('finanzamt', [f]), sfx: [{ t: Te, type: 'hit' }], ui: t => { TAG('KAPITEL 4 · ERBERSATZSTEUER'); text('ERBERSATZSTEUER', 640, 470, { size: 80, color: RED, weight: 900, glow: 0.5, scale: pop(t, Te), spacing: 2 }); pill('§ 1 Abs. 1 Nr. 4 ErbStG', 640, 580, { size: 24, color: WHITE, scale: pop(t, Te + 0.3) }); } });
}
{
  const T0 = w('Alle'), Tz = w('zwei'), Tf = w('Fiktiv'), Ts = w('Steuer');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t, { glow: RED, a: 0.16 }), sfx: [{ t: T0, type: 'pop' }, { t: Tf, type: 'knock' }, { t: Ts, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 4 · ERBERSATZSTEUER');
      neon([[[260, 420], [260 + 1400 * easeOut((t - T0) / 1.5), 420]]], 'rgba(255,255,255,0.5)', 4);
      ['GRÜNDUNG', '+30 J.', '+60 J.', '+90 J.'].forEach((l, i) => { const px = 300 + i * 440, T = T0 + 0.3 + i * 0.35; if (t < T) return; neonCircle(px, 420, 16, i ? RED : GOLD, 5); text(l, px, 360, { size: 32, color: i ? RED : GOLD, weight: 900, glow: 0.3, scale: pop(t, T) }); if (i) text('Steuer', px, 490, { size: 28, color: RED, weight: 800, glow: 0.2, alpha: fade(t, Ts) }); });
      if (t > Tz) { panel(W / 2, 720, 1000, 150, { color: RED, scale: pop(t, Tz) }); text('Fiktiver Erbfall an 2 Kinder', W / 2, 720, { size: 50, weight: 900, glow: 0.2, scale: pop(t, Tz) }); }
      if (t > Tf) stamp('ES STIRBT NIEMAND', W / 2, 900, { size: 40, color: GOLD, scale: pop(t, Tf) });
    },
  });
}
{
  const T0 = w('Ein'), Tz = w('zwanzig'), Ta = w('achthunderttausend'), Tn = w('neunzehn'), Th = w('Hälfte'), Td = w('dreiundzwanzig'), Tv = w('vier');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => { SETS.stage(t, { glow: GOLD, a: 0.14 }); foundation(330, FLOOR, 0.6); }, sfx: [{ t: Tz, type: 'coins' }, { t: Ta, type: 'pop' }, { t: Th, type: 'pop' }, { t: Tv, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 4 · ERBERSATZSTEUER');
      calc([{ t: Tz, s: 'Stiftung: 20.000.000 €', c: GOLD, size: 58 }, { t: Ta, s: '− 800.000 € (2 × Kinderfreibetrag)', c: WHITE, size: 40 }, { t: Tn, s: '= 19.200.000 €', c: WHITE, size: 48 }, { t: Th, s: 'Satz für die Hälfte (9,6 Mio.) = 23 %', c: WHITE, size: 40 }, { t: Tv, s: '≈ 4.400.000 € alle 30 Jahre', c: RED, size: 60 }], 1150, 200, t, { gap: 135 });
    },
  });
}
{
  const T0 = w('Klingt'), Tn = w('normalen');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.stage(t); scales(W / 2, 640, 1.3, GOLD, 0); }, sfx: [{ t: Tn, type: 'ding' }],
    ui: t => { TAG('KAPITEL 4 · ERBERSATZSTEUER'); box(480, 300, 560, 180, 'STIFTUNG', { color: GOLD, sub: '≈ 4,4 Mio. € / 30 J.', scale: pop(t, T0) }); box(1440, 300, 560, 180, 'NORMALES ERBE', { color: WHITE, sub: '2 Kinder: ≈ 4,4 Mio. €', scale: pop(t, Tn) }); if (t > Tn) text('≈', W / 2, 300, { size: 120, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, Tn + 0.3) }); },
  });
}
{
  const T0 = w('Der'), Tp = w('planen'), Td = w('dreißig'), Tv = w('verkauft');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => SETS.stage(t, { glow: GOLD }), sfx: [{ t: Tp, type: 'ding' }, { t: Td, type: 'pop' }],
    ui: t => {
      TAG('KAPITEL 4 · ERBERSATZSTEUER');
      calendar(420, 420, pop(t, T0), '30 J.'); chip(t, Tp, 'PLANBAR', 420, 640, GREEN, 32);
      if (t > Td) { for (let i = 0; i < 30; i++) { const T = Td + i * 0.04; if (t < T) continue; const px = 900 + (i % 10) * 85, py = 300 + Math.floor(i / 10) * 110; coin(px, py, 26 * pop(t, T), i); } text('30 Jahresraten', 1280, 680, { size: 50, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, Td + 0.4) }); }
      if (t > Tv) pill('NICHTS MUSS VERKAUFT WERDEN', 1280, 790, { size: 26, color: WHITE, scale: pop(t, Tv) });
    },
  });
}
{
  const T0 = w('Und'), Tz = w('zwanzig'), Tzw = w('zwei');
  const many = Array.from({ length: 10 }, (_, i) => actor('normal', { x: 200 + i * 105, s: 0.38, keys: [[Tz, { expr: 'happy' }]], enter: { t: Tz + i * 0.06, from: 'pop' } }));
  S(T0 - 0.1, { cam: push(1, 1.04), stage: stageOf('stage', many), sfx: [{ t: Tz, type: 'pop' }, { t: Tzw, type: 'ding' }], ui: t => { TAG('KAPITEL 4 · ERBERSATZSTEUER'); chip(t, Tz, '20 ERBEN?', 680, 300, WHITE, 30); if (t > Tzw) { panel(1520, 450, 560, 220, { color: GOLD, scale: pop(t, Tzw) }); text('Gerechnet wird', 1520, 410, { size: 38, weight: 800, glow: 0.05, scale: pop(t, Tzw) }); text('immer mit 2 Kindern', 1520, 480, { size: 44, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Tzw) }); } } });
}
{
  const T0 = w('Bei'), Tv = w('Verschonung'), Tw = w('wegfallen');
  S(T0 - 0.1, { cam: push(1, 1.04), stage: t => { SETS.stage(t); factory(600, FLOOR, 1.2, GOLD, t); }, sfx: [{ t: Tv, type: 'magic' }, { t: Tw, type: 'ding' }], ui: t => { TAG('KAPITEL 4 · ERBERSATZSTEUER'); chip(t, T0, 'FIRMENVERMÖGEN', 600, 300, GOLD, 28); if (t > Tv) box(1350, 380, 620, 170, 'VERSCHONUNG', { color: GOLD, sub: '§§ 13a/13b ErbStG (siehe Folge 1)', scale: pop(t, Tv) }); if (t > Tw) text('kann weitgehend wegfallen', 1350, 580, { size: 44, color: GREEN, weight: 900, glow: 0.3, scale: pop(t, Tw) }); } });
}
{
  const T0 = w('Merke'), Tp = w('planbar');
  const r = R([[T0, { expr: 'serious', armR: 'pointUp', x: 1720 }], [Tp, { expr: 'wink', armR: 'idle', armL: 'hip' }]], { s: 0.68 });
  S(T0 - 0.1, { cam: push(1, 1.03), stage: stageOf('stage', [r]), sfx: [{ t: T0, type: 'bass' }, { t: Tp, type: 'ding' }], ui: t => bigMerke(t, T0, 'Die Stiftung spart nicht unbedingt Steuer.', { s: 'Aber sie macht sie planbar.', t: Tp - 0.8 }) });
}

// =====================================================================
// KAPITEL 5 – DIE NACHTEILE
// =====================================================================
chapterCardScene(5, 'KAPITEL 5', 'DIE NACHTEILE', 'Ehrlich gesagt', t => { x.save(); x.globalAlpha = 0.25; foundation(1650, 820, 0.6, RED); x.restore(); });
const CONS = ['Gründung kostet Schenkungsteuer', 'Das Geld ist weg', 'Satzung fast in Stein gemeißelt', 'Kosten – erst ab Millionen', 'Streit bleibt möglich'];
function consList(t, active) { CONS.forEach((l, i) => { const on = i <= active; text(`${i + 1}. ${l}`, 1230, 170 + i * 58, { size: 30, color: i === active ? RED : on ? WHITE : GRAY, weight: 800, glow: i === active ? 0.3 : 0, align: 'left', alpha: on ? 1 : 0.45 }); }); }
{
  w('Nachteile');
  const T0 = w('Ich'), Te = w('echte');
  const r = R([[T0, { expr: 'serious', armR: 'pointUp', x: 960 }]]);
  S(T0 - 0.1, { cam: close(960, 470, 1.3, 1.4), stage: stageOf('stage', [r]), sfx: [{ t: Te, type: 'knock' }], ui: t => { if (t > Te) pill('ECHTE NACHTEILE', 1430, 320, { size: 34, color: RED, scale: pop(t, Te) }); } });
}
{
  const T0 = w('Erstens'), Ts = w('Schenkung'), Tk = w('Kinder');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }]], { s: 0.9 });
  S(T0 - 0.1, { cam: push(1, 1.04), stage: stageOf('stage', [r], t => foundation(820, FLOOR, 0.7), t => { if (t > Ts) coinFlow(t, 820, 500, 1100, 800, { t0: Ts, n: 4, h: 60, speed: 0.6 }); }), sfx: [{ t: T0, type: 'ding' }, { t: Ts, type: 'knock' }], ui: t => { consList(t, 0); chip(t, Ts, 'GRÜNDUNG = SCHENKUNG', 820, 260, RED, 26); if (t > Tk) pill('NUR KINDER BEGÜNSTIGT → STEUERKLASSE I', 1350, 820, { size: 22, color: WHITE, scale: pop(t, Tk) }); } });
}
{
  const T0 = w('Zweitens'), Tz = w('zurück'), Ta = w('Auflösung');
  const r = R([[T0, { expr: 'worried', armR: 'count', x: 330 }], [Tz, { armL: 'shrug', armR: 'shrug' }]], { s: 0.9 });
  S(T0 - 0.1, { cam: push(1, 1.04), stage: stageOf('stage', [r], t => { foundation(900, FLOOR, 0.8); lockIcon(900, 600, 1); }), sfx: [{ t: T0, type: 'ding' }, { t: Tz, type: 'knock' }], ui: t => { consList(t, 1); if (t > Tz) bubble(420, 300, 'Meine Millionen zurück?', { tail: 'center', scale: pop(t, Tz), width: 440 }); if (t > Ta) pill('AUFLÖSUNG: SCHWER + STEUERN', 1400, 820, { size: 24, color: RED, scale: pop(t, Ta) }); } });
}
{
  const T0 = w('Drittens'), Tf = w('fünfzig'), Te = w('Fehler');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }]], { s: 0.9 });
  S(T0 - 0.1, { cam: push(1, 1.04), stage: stageOf('stage', [r], t => { x.save(); x.fillStyle = 'rgba(120,120,130,0.35)'; x.beginPath(); x.roundRect(760, 420, 300, 400, 30); x.fill(); x.restore(); neon([[[760, 820], [760, 450], [790, 420], [1030, 420], [1060, 450], [1060, 820]]], GRAY, 5); text('SATZUNG', 910, 500, { size: 34, color: WHITE, weight: 900, glow: 0.2 }); for (let i = 0; i < 5; i++) neon([[[800, 560 + i * 45], [1020, 560 + i * 45]]], 'rgba(255,255,255,0.4)', 4, 1, 0); }), sfx: [{ t: T0, type: 'ding' }, { t: Te, type: 'hit' }], ui: t => { consList(t, 2); chip(t, Tf, 'GILT AUCH IN 50 JAHREN', 1400, 600, WHITE, 26); if (t > Te) pill('FEHLER BLEIBEN', 1400, 700, { size: 26, color: RED, scale: pop(t, Te) }); } });
}
{
  const T0 = w('Viertens'), Tb = w('Beratung'), Tm = w('Millionen');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }]], { s: 0.9 });
  S(T0 - 0.1, { cam: push(1, 1.04), stage: stageOf('stage', [r], null, t => { if (t > Tb) coinFlow(t, 600, 420, 1100, 760, { t0: Tb, n: 6, h: 80 }); }), sfx: [{ t: T0, type: 'ding' }, { t: Tb, type: 'coins' }, { t: Tm, type: 'pop' }], ui: t => { consList(t, 3); ['BERATUNG', 'GRÜNDUNG', 'VERWALTUNG', 'BUCHHALTUNG'].forEach((l, i) => chip(t, Tb + i * 0.3, l, 760 + (i % 2) * 280, 560 + Math.floor(i / 2) * 90, WHITE, 22)); if (t > Tm) text('lohnt sich erst ab mehreren Mio. €', 1100, 880, { size: 40, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Tm) }); } });
}
{
  const T0 = w('Und'), Ts = w('Streit'), Tst = w('streitet');
  const fam = [0, 1, 2].map(i => actor('normal', { x: 700 + i * 220, s: 0.6, keys: [[T0, { expr: 'neutral' }], [Tst, { expr: i === 1 ? 'angry' : 'worried', armR: i === 1 ? 'fist' : 'shrug' }]] }));
  S(T0 - 0.1, { cam: push(1, 1.04), stage: stageOf('stage', fam), sfx: [{ t: T0, type: 'ding' }, { t: Tst, type: 'hit' }], ui: t => { consList(t, 4); if (t > Tst) stamp('STREIT ÜBER DIE STIFTUNG', 920, 300, { size: 44, color: RED, scale: pop(t, Tst) }); } });
}
{
  const T0 = w('Eine'), Tk = w('Steuersparmodell'), Tw = w('Werkzeug');
  S(T0 - 0.1, { cam: push(1, 1.05), stage: t => { SETS.stage(t); foundation(W / 2, FLOOR, 0.9); }, sfx: [{ t: Tk, type: 'knock' }, { t: Tw, type: 'ding' }], ui: t => { stamp('NICHT FÜR JEDEN', W / 2, 160, { size: 64, color: RED, scale: pop(t, Tk) }); if (t > Tw) pill('WERKZEUG FÜR SEHR GROSSE VERMÖGEN', W / 2, 900, { size: 30, color: GOLD, scale: pop(t, Tw) }); } });
}

// =====================================================================
// KAPITEL 6 – WAS DU DARAUS LERNEN KANNST
// =====================================================================
chapterCardScene(6, 'UND DU?', 'WAS DU DARAUS LERNEN KANNST', '4 Prinzipien ohne Stiftung', t => { x.save(); x.globalAlpha = 0.25; doc(1650, 520, 0.9, 'TESTAMENT', GOLD); x.restore(); });
const TIPS = ['Testament machen', 'Regeln festlegen', 'In Generationen denken', 'Vermögen ≠ Konsum'];
function tipList(t, active, px = 1480) { text(String(active + 1), 1080, 560, { size: 420, color: GOLD, weight: 900, glow: 0.2, alpha: 0.1 }); TIPS.forEach((l, i) => { const on = i <= active; text(`${i + 1}. ${l}`, px - 250, 180 + i * 60, { size: 32, color: i === active ? GOLD : on ? WHITE : GRAY, weight: 800, glow: i === active ? 0.3 : 0, align: 'left', alpha: on ? 1 : 0.45 }); }); }
{
  w('kannst');
  const T0 = w('Du'), Tp = w('Prinzipien');
  const r = R([[T0, { expr: 'happy', armR: 'present', x: 960 }]]);
  S(T0 - 0.1, { cam: close(960, 470, 1.3, 1.4), stage: stageOf('office', [r]), sfx: [{ t: Tp, type: 'ding' }], ui: t => { text('Keine Stiftung nötig', W / 2, 140, { size: 52, weight: 900, glow: 0.2, scale: pop(t, T0) }); if (t > Tp) pill('NUR DIE PRINZIPIEN', 1430, 320, { size: 30, color: GOLD, scale: pop(t, Tp) }); } });
}
{
  const T0 = w('Erstens'), Tt = w('Testament'), Tg = w('Gesetz'), Te = w('Erbengemeinschaften'), Th = w('Haus'), Tv = w('verkauft');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }]], { s: 0.9 });
  const sib = [0, 1, 2].map(i => actor('normal', { x: 1150 + i * 170, s: 0.45, keys: [[Th, { expr: 'worried' }], [Tv, { expr: 'sad' }]], enter: { t: Th + i * 0.1, from: 'pop' } }));
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r, ...sib], t => { if (t < Th) doc(900, 560, 1.1 * pop(t, Tt), 'TESTAMENT', GOLD); else house(900, FLOOR, 1.3); }),
    sfx: [{ t: T0, type: 'ding' }, { t: Tg, type: 'knock' }, { t: Tv, type: 'hit' }],
    ui: t => { tipList(t, 0); chip(t, Tg, 'SONST ENTSCHEIDET DAS GESETZ', 900, 300, RED, 22); if (t > Te && t < Th) { ['ERBENGEMEINSCHAFT', 'STREIT', 'ZWANGSVERKAUF'].forEach((l, i) => chip(t, Te + i * 0.3, l, 1400, 560 + i * 80, RED, 22)); } if (t > Tv) stamp('VERKAUFT', 900, 500, { size: 60, color: RED, scale: pop(t, Tv) }); },
  });
}
{
  const T0 = w('Zweitens'), Tt = w('Testament'), Tv = w('Vorsorgevollmacht'), Tp = w('Patientenverfügung'), Te = w('Ehevertrag');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }]], { s: 0.9 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r], t => { [[Tt, 'TESTAMENT', 760], [Tv, 'VOLLMACHT', 1020], [Tp, 'VERFÜGUNG', 1280]].forEach(([T, l, px]) => { if (t > T) doc(px, 600, 0.75 * pop(t, T), l, GOLD); }); }),
    sfx: [{ t: T0, type: 'ding' }, { t: Tv, type: 'pop' }, { t: Tp, type: 'pop' }, { t: Te, type: 'pop' }],
    ui: t => { tipList(t, 1); if (t > Te) pill('+ EHEVERTRAG (FÜR FIRMENBESITZER)', 1020, 880, { size: 26, color: WHITE, scale: pop(t, Te) }); },
  });
}
{
  const T0 = w('Drittens'), Tz = w('zehn'), Td = w('Depot');
  const r = R([[T0, { expr: 'happy', armR: 'count', x: 330 }]], { s: 0.9 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r], t => { if (t > Td) etfJar(1450, FLOOR, 1.1, clamp((t - Td) / 3) * 0.6 + 0.1, GOLD, t); }),
    sfx: [{ t: T0, type: 'ding' }, { t: Tz, type: 'pop' }, { t: Td, type: 'coins' }],
    ui: t => { tipList(t, 2); [0, 1, 2].forEach(i => { if (t > Tz + i * 0.3) { gift(700 + i * 200, 640, 0.5 * pop(t, Tz + i * 0.3)); text(`+${i * 10} J.`, 700 + i * 200, 700, { size: 26, color: GOLD, weight: 900, glow: 0.2 }); } }); if (t > Td) pill('KINDERDEPOT', 1450, 520, { size: 26, color: GOLD, scale: pop(t, Td) }); },
  });
}
{
  const T0 = w('Viertens'), Te = w('Erträge'), Tf = w('Familienstiftung');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }], [Tf, { expr: 'wink', armR: 'idle', armL: 'hip' }]], { s: 0.9 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r], t => etfJar(900, FLOOR, 1.4, 0.8, GOLD, t), t => { if (t > Te) coinFlow(t, 980, 520, 1350, 760, { t0: Te, n: 4, h: 60, speed: 0.6 }); }),
    sfx: [{ t: T0, type: 'ding' }, { t: Te, type: 'coins' }, { t: Tf, type: 'ding' }],
    ui: t => { tipList(t, 3); pill('VERMÖGEN: NICHT ANFASSEN', 900, 380, { size: 24, color: GOLD, scale: pop(t, T0 + 0.5) }); chip(t, Te, 'NUR ERTRÄGE NUTZEN', 1420, 680, GREEN, 24); if (t > Tf) text('„Familienstiftung im Kopf“', 1150, 900, { size: 42, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Tf) }); },
  });
}
{
  const T0 = w('Das'), Tr = w('Rente'), Tu = w('Urenkeln');
  const r = R([[T0, { expr: 'serious', armR: 'pointUp', x: 1720 }], [Tu, { expr: 'wink', armR: 'idle', armL: 'hip' }]], { s: 0.68 });
  S(T0 - 0.1, { cam: push(1, 1.03), stage: stageOf('stage', [r]), sfx: [{ t: T0, type: 'bass' }, { t: Tu, type: 'ding' }], ui: t => bigMerke(t, Tr - 1, 'Reiche denken nicht bis zur Rente.', { s: 'Sie denken bis zu den Urenkeln.', t: Tu - 0.6 }) });
}
{
  const T0 = w('Wenn'), Ta = w('abonnier'), Tn = w('nächsten'), Ts = w('steuerfrei');
  const r = R([[T0, { expr: 'happy', armR: 'pointDown', x: 420 }], [Tn, { expr: 'smug', armR: 'present' }]]);
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r]), sfx: [{ t: Ta, type: 'pop' }, { t: Ts, type: 'ding' }],
    ui: t => {
      const s = pop(t, Ta); if (s > 0 && t < Tn + 0.3) { x.save(); x.translate(1250, 470); x.scale(s, s); x.beginPath(); x.roundRect(-260, -70, 520, 140, 30); x.fillStyle = '#e52d27'; x.shadowColor = '#e52d27'; x.shadowBlur = 30; x.fill(); x.restore(); text('ABONNIEREN', 1250, 472, { size: 56, weight: 900, glow: 0.1, scale: s }); }
      if (t > Tn) { panel(1250, 470, 900, 420, { color: GOLD, scale: pop(t, Tn) }); text('NÄCHSTES VIDEO', 1250, 330, { size: 34, color: GRAY, weight: 800, spacing: 8, glow: 0, scale: pop(t, Tn) }); text('IMMOBILIEN', 1250, 440, { size: 76, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, Tn + 0.3) }); text('nach 10 Jahren steuerfrei verkaufen', 1250, 540, { size: 36, weight: 800, glow: 0.1, scale: pop(t, Ts) }); }
    },
  });
}
{
  const T0 = w('Ich'), Tr = w('Richard'), Tb = w('Bis');
  const r = R([[T0, { expr: 'happy', armR: 'wave', x: 960 }], [Tb, { expr: 'smug', armR: 'wave' }]]);
  S(T0 - 0.1, { cam: push(1.1, 1.18, 960, 520), stage: stageOf('office', [r]), ui: t => { text('RICHARD', 960, 140, { size: 60, color: GOLD, weight: 900, glow: 0.5, spacing: 10, scale: pop(t, Tr) }); } });
}

const capMap = {
  eins: '1', zwei: '2', drei: '3', vier: '4', fünf: '5', sechs: '6', neun: '9', zehn: '10', siebenundzwanzig: '27', fünfundvierzig: '45',
  vierhundertfünfundsiebzigtausend: '475.000', fünfzehn: '15', hundertsechzigtausend: '160.000', sechsundzwanzig: '26', achtunddreißig: '38', siebenundvierzig: '47',
  sechzehn: '16', fünfundneunzig: '95', dreißig: '30', dreihundertfünfzehntausend: '315.000', zwanzig: '20', achthunderttausend: '800.000', neunzehn: '19',
  dreiundzwanzig: '23', fünfzig: '50', prozent: '%',
};
setup({ words, mouth, chapters, scenes: sc, duration: DURATION, capMap });
