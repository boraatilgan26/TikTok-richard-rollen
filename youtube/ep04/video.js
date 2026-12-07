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
/** Zeitstrahl über 10+ Jahre: marks = [{y (Jahre), t, label, color, sub}] */
function yearLine(t, T, x0, x1, py, years = 11, marks = [], { tick = 10 } = {}) {
  const p = easeOut((t - T) / 1.2); if (p <= 0) return;
  const X = yv => x0 + (x1 - x0) * yv / years;
  neon([[[x0, py], [x0 + (x1 - x0) * p, py]]], 'rgba(255,255,255,0.55)', 4);
  for (let i = 0; i <= years; i++) { if (X(i) > x0 + (x1 - x0) * p) break; neon([[[X(i), py - 12], [X(i), py + 12]]], i === tick ? GOLD : 'rgba(255,255,255,0.4)', i === tick ? 5 : 2); text(String(i), X(i), py + 44, { size: 24, color: i === tick ? GOLD : GRAY, weight: 800, glow: 0 }); }
  text('JAHRE', x1 + 70, py + 44, { size: 22, color: GRAY, weight: 800, glow: 0, spacing: 4 });
  marks.forEach(m => { if (t < m.t) return; const s = pop(t, m.t), px = X(m.y); neonCircle(px, py, 18 * s, m.color, 6); neon([[[px, py - 24], [px, py - 110 * s]]], m.color, 4); text(m.label, px, py - 150, { size: 40, color: m.color, weight: 900, glow: 0.4, scale: s }); if (m.sub) text(m.sub, px, py - 200, { size: 26, color: WHITE, weight: 800, glow: 0.05, scale: s }); });
}
/** Drei Kalenderjahre als Balken; fills = [[start, ende]] in 0..1 pro Jahr */
function yearBars(t, T, labels, fills, { py = 470, color = GREEN, p = 1 } = {}) {
  labels.forEach((l, i) => {
    const px = 460 + i * 500, s = pop(t, T + i * 0.2); if (s <= 0) return;
    x.save(); x.translate(px, py); x.scale(s, s);
    x.beginPath(); x.roundRect(-210, -60, 420, 120, 18); x.fillStyle = 'rgba(10,10,14,0.85)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,0.4)'; x.lineWidth = 3; x.stroke();
    const [a, b] = fills[i], k = clamp(p); x.beginPath(); x.roundRect(-200 + 400 * a, -50, 400 * (b - a) * k, 100, 12); x.fillStyle = color + '55'; x.fill(); x.strokeStyle = color; x.lineWidth = 3; x.shadowColor = color; x.shadowBlur = 14; x.stroke();
    x.restore();
    text(l, px, py - 100, { size: 40, color: WHITE, weight: 900, glow: 0.2, scale: s });
  });
}
const flats = (t, T, n, x0, fy, gap = 170, s = 0.8, color = GOLD) => { for (let i = 0; i < n; i++) { const k = pop(t, T + i * 0.15); if (k > 0) house(x0 + i * gap, fy, s * k, color); } };
const node = (t, T, px, py, l, c = WHITE, r = 40) => { const s = pop(t, T); if (s <= 0) return; neonCircle(px, py, r * s, c, 4); text(l, px, py, { size: r * 0.5 * s, color: c, weight: 900, glow: 0.2 }); };

// =====================================================================
// INTRO
// =====================================================================
toChapter(0);
{
  const T0 = w('Ich'), Tw = w('Wohnung'), Th = w('hundertfünfzigtausend'), Ts = w('Steuern'), Tn = w('null'), Tm = w('Monat'), Tsi = w('siebzigtausend');
  const r = R([[T0, { expr: 'smug', armL: 'hip', armR: 'present', x: 420 }], [Tn, { expr: 'laugh', armR: 'up', armL: 'up' }], [Tm, { expr: 'worried', armR: 'idle', armL: 'idle' }]], { s: 0.9 });
  S(0, {
    cam: push(1, 1.06), stage: stageOf('stage', [r], t => { if (t > Tw) house(1250, FLOOR, 1.6 * pop(t, Tw)); }),
    sfx: [{ t: 0.05, type: 'bass' }, { t: Th, type: 'coins' }, { t: Tn, type: 'ding' }, { t: Tm, type: 'knock' }, { t: Tsi, type: 'hit' }],
    ui: t => {
      disclaimer(t);
      if (t > Th) text('+150.000 € GEWINN', 1250, 170, { size: 66, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, Th) });
      if (t > Ts && t < Tm) { text('STEUER:', 1250, 270, { size: 44, color: WHITE, weight: 900, glow: 0.1, scale: pop(t, Ts) }); if (t > Tn) stamp('0 €', 1600, 330, { size: 90, color: GREEN, scale: pop(t, Tn) }); }
      if (t > Tm) { pill('1 MONAT FRÜHER VERKAUFT', 1250, 270, { size: 30, color: RED, scale: pop(t, Tm) }); if (t > Tsi) stamp('> 70.000 € STEUER', 1250, 920, { size: 60, color: RED, scale: pop(t, Tsi) }); }
    },
  });
}
{
  const T0 = w('Ich'), Tz = w('Zehn'), Ta = w('abkürzen'), Tf = w('Fallen');
  const r = R([[T0, { expr: 'smug', armL: 'hip', x: 760 }], [Tz, { expr: 'happy', armR: 'pointUp' }], [Tf, { expr: 'wink', armR: 'count' }]]);
  S(T0 - 0.1, { cam: close(820, 470, 1.3, 1.45), stage: stageOf('office', [r]), sfx: [{ t: Tz, type: 'magic' }, { t: Ta, type: 'pop' }, { t: Tf, type: 'knock' }], ui: t => { chip(t, Tz, 'DIE 10-JAHRES-REGEL', 1420, 260, GOLD, 30); chip(t, Ta, 'DIE ABKÜRZUNG', 1420, 350, GREEN, 28); chip(t, Tf, 'DIE FALLEN', 1420, 440, RED, 28); } });
}

// =====================================================================
// KAPITEL 1 – DIE 10-JAHRES-REGEL
// =====================================================================
chapterCardScene(1, 'KAPITEL 1', 'DIE 10-JAHRES-REGEL', '§ 23 Einkommensteuergesetz', t => { x.save(); x.globalAlpha = 0.25; calendar(1650, 520, 1, '10 J.'); x.restore(); });
{
  w('Zehn');
  const T0 = w('Wenn'), Tk = w('kaufst'), Tv = w('verkaufst'), Tf = w('Finanzamt'), Tvg = w('Veräußerungsgeschäft'), Tp = w('Paragraf');
  const f = actor('finanzamt', { x: 1600, s: 0.85, keys: [[Tf, { expr: 'smug', armR: 'pointUp', look: -0.5 }]], enter: { t: Tf - 0.2, from: 'right' } });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [f], t => house(560, FLOOR, 1.4)),
    sfx: [{ t: Tk, type: 'coins' }, { t: Tv, type: 'coins' }, { t: Tf, type: 'pop' }, { t: Tp, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 1 · DIE REGEL');
      pill('PRIVAT', 560, 300, { size: 28, color: WHITE, scale: pop(t, T0) });
      if (t > Tk) { arrow(220, 230, 440, 380, { color: GREEN, p: easeOut((t - Tk) / 0.4) }); text('KAUF', 230, 200, { size: 34, color: GREEN, weight: 900, glow: 0.3, scale: pop(t, Tk) }); }
      if (t > Tv) { arrow(680, 380, 900, 230, { color: GOLD, p: easeOut((t - Tv) / 0.4) }); text('VERKAUF', 900, 200, { size: 34, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Tv) }); }
      if (t > Tvg) box(1100, 460, 600, 170, 'PRIVATES VERÄUSSERUNGSGESCHÄFT', { color: RED, scale: pop(t, Tvg) });
      chip(t, Tp, '§ 23 EStG', 1100, 610, GOLD, 30);
    },
  });
}
{
  const T0 = w('Und'), Twe = w('weniger'), Tv = w('versteuern'), Tp = w('persönlichen'), Tm = w('mehr'), Ts = w('steuerfrei'), Te = w('Egal');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t), sfx: [{ t: Twe, type: 'pop' }, { t: Tv, type: 'knock' }, { t: Tm, type: 'pop' }, { t: Ts, type: 'ding' }, { t: Te, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 1 · DIE REGEL');
      text('Zwischen Kauf und Verkauf …', W / 2, 150, { size: 50, weight: 900, glow: 0.2, scale: pop(t, T0) });
      box(520, 420, 660, 220, 'UNTER 10 JAHREN', { color: RED, sub: '', scale: pop(t, Twe) });
      if (t > Tv) text('Gewinn wird versteuert', 520, 470, { size: 34, color: WHITE, weight: 800, glow: 0.05, alpha: fade(t, Tv) });
      chip(t, Tp, 'MIT DEINEM PERSÖNLICHEN STEUERSATZ', 520, 600, RED, 22);
      box(1400, 420, 660, 220, 'ÜBER 10 JAHRE', { color: GREEN, scale: pop(t, Tm) });
      if (t > Ts) text('Gewinn komplett steuerfrei', 1400, 470, { size: 34, color: WHITE, weight: 800, glow: 0.05, alpha: fade(t, Ts) });
      if (t > Te) stamp('EGAL WIE HOCH', 1400, 760, { size: 56, color: GREEN, scale: pop(t, Te) });
    },
  });
}
{
  const T0 = w('Schauen'), Tz = w('zweihunderttausend'), Td = w('dreihundertfünfzigtausend'), Th = w('Hundertfünfzigtausend');
  const r = R([[T0, { expr: 'happy', armR: 'present', x: 300 }], [Th, { expr: 'smug', armR: 'idle', armL: 'hip' }]], { s: 0.8 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r], t => house(700, FLOOR, 1.1)),
    sfx: [{ t: Tz, type: 'pop' }, { t: Td, type: 'rise' }, { t: Th, type: 'coins' }],
    ui: t => {
      TAG('KAPITEL 1 · DIE REGEL');
      panel(1350, 450, 860, 520, { color: GOLD, alpha: fade(t, Tz) });
      if (t > Tz) { chartLine(1000, 640, 700, 330, [0, 0.08, 0.15, 0.2, 0.3, 0.38, 0.47, 0.58, 0.7, 0.85, 1], GOLD, clamp((t - Tz) / (Td - Tz + 0.5))); text('200.000 €', 1060, 690, { size: 34, color: WHITE, weight: 900, glow: 0.1, alpha: fade(t, Tz) }); }
      if (t > Td) text('350.000 €', 1600, 260, { size: 44, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, Td) });
      if (t > Th) stamp('+150.000 €', 1350, 860, { size: 64, color: GOLD, scale: pop(t, Th) });
    },
  });
}
{
  const T0 = w('Verkaufe'), Tn = w('neun'), Tz = w('zweiundvierzig'), Ts = w('siebzigtausend'), Tv = w('Verkaufe'), Tm = w('Monat'), Tnu = w('null');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t, { glow: GOLD, a: 0.14 }), sfx: [{ t: Tn, type: 'pop' }, { t: Ts, type: 'hit' }, { t: Tm, type: 'pop' }, { t: Tnu, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 1 · DIE REGEL');
      yearLine(t, T0, 220, 1640, 640, 11, [{ y: 9.92, t: Tn, label: '> 70.000 €', color: RED, sub: '9 J. + 11 Mon.' }, { y: 10.08, t: Tm, label: '', color: GREEN }]);
      if (t > Tz) pill('42 % STEUERSATZ', 700, 260, { size: 30, color: RED, scale: pop(t, Tz) });
      if (t > Tm) { text('1 Monat später:', 1500, 220, { size: 40, color: WHITE, weight: 900, glow: 0.1, scale: pop(t, Tm) }); }
      if (t > Tnu) stamp('0 €', 1700, 330, { size: 90, color: GREEN, scale: pop(t, Tnu) });
    },
  });
}
{
  const T0 = w('Wichtig'), Te = w('Einzug'), Tg = w('Grundbuch'), Ts = w('Schlüsselübergabe'), Tn = w('Notar'), Tk = w('Kauf'), Tv = w('Verkauf'), Tu = w('Unterschriften');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => { SETS.stage(t); if (t > Tk) doc(1150, 520, 0.85 * pop(t, Tk), 'KAUFVERTRAG', GOLD); if (t > Tv) doc(1650, 520, 0.85 * pop(t, Tv), 'VERKAUF', GOLD); },
    sfx: [{ t: Te, type: 'knock' }, { t: Tg, type: 'knock' }, { t: Ts, type: 'knock' }, { t: Tn, type: 'ding' }, { t: Tk, type: 'pop' }, { t: Tv, type: 'pop' }, { t: Tu, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 1 · DAS DATUM');
      text('Welches Datum zählt?', 480, 160, { size: 50, weight: 900, glow: 0.2, scale: pop(t, T0) });
      [[Te, 'EINZUG'], [Tg, 'GRUNDBUCH'], [Ts, 'SCHLÜSSEL']].forEach(([T, l], i) => { if (t < T) return; box(480, 300 + i * 140, 440, 100, l, { color: WHITE, scale: pop(t, T) }); cross(480, 300 + i * 140, 70, (t - T - 0.3) / 0.3); });
      if (t > Tn) { panel(480, 780, 600, 120, { color: GREEN, scale: pop(t, Tn) }); text('✓ UNTERSCHRIFT BEIM NOTAR', 480, 780, { size: 34, color: GREEN, weight: 900, glow: 0.3, scale: pop(t, Tn) }); }
      if (t > Tu) { arrow(1240, 300, 1560, 300, { color: GOLD, p: easeOut((t - Tu) / 0.4) }); text('> 10 JAHRE', 1400, 240, { size: 44, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, Tu) }); }
    },
  });
}
{
  const T0 = w('Das'), Tk = w('Kaufvertrag'), Ts = w('später'), Tu = w('Unterschrift');
  const f = actor('finanzamt', { x: 1500, keys: [[T0, { expr: 'serious', armR: 'pointUp', look: -0.5 }], [Tu, { expr: 'smug', armR: 'point' }]] });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('finanzamt', [f], t => doc(640, 520, 1.1 * pop(t, Tk), 'KAUFVERTRAG', RED)),
    sfx: [{ t: Tk, type: 'pop' }, { t: Ts, type: 'knock' }, { t: Tu, type: 'hit' }],
    ui: t => { TAG('KAPITEL 1 · DAS DATUM'); if (t > Ts) pill('JETZT UNTERSCHRIEBEN – SPÄTER WIRKSAM?', 640, 220, { size: 26, color: WHITE, scale: pop(t, Ts) }); if (t > Tu) stamp('UNTERSCHRIFT ZÄHLT', 640, 840, { size: 50, color: RED, scale: pop(t, Tu) }); },
  });
}
{
  const T0 = w('Und'), Tf = w('Freigrenze'), Tt = w('tausend'), Ta = w('alle'), Ti = w('Immobilien'), Td = w('drüber'), Tal = w('alles');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t, { glow: GOLD, a: 0.14 }), sfx: [{ t: Tf, type: 'pop' }, { t: Tt, type: 'ding' }, { t: Ti, type: 'knock' }, { t: Tal, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 1 · FREIGRENZE');
      chip(t, Tf, 'FREIGRENZE', W / 2, 180, GOLD, 34);
      text('1.000 € / Jahr', W / 2, 330, { size: 110, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, Tt) });
      if (t > Ta) text('für alle privaten Veräußerungsgeschäfte zusammen', W / 2, 450, { size: 36, color: WHITE, weight: 800, glow: 0.05, alpha: fade(t, Ta) });
      if (t > Ti) pill('BEI IMMOBILIEN: KAUM RELEVANT', W / 2, 560, { size: 28, color: GRAY, scale: pop(t, Ti) });
      if (t > Td) { panel(W / 2, 760, 980, 150, { color: RED, scale: pop(t, Td) }); text('1.001 € Gewinn → alles steuerpflichtig', W / 2, 760, { size: 44, color: RED, weight: 900, glow: 0.3, scale: pop(t, Tal) }); }
    },
  });
}
{
  const T0 = w('Übrigens'), Tf = w('Forderungen'), Tg = w('geblieben'), Tu = w('unverändert');
  const r = R([[T0, { expr: 'thinking', armR: 'chin', x: 420 }], [Tg, { expr: 'smug', armR: 'idle', armL: 'hip' }]]);
  S(T0 - 0.1, { cam: push(1, 1.04), stage: stageOf('stage', [r]), sfx: [{ t: Tf, type: 'pop' }, { t: Tg, type: 'ding' }, { t: Tu, type: 'hit' }], ui: t => { TAG('KAPITEL 1 · DIE REGEL'); if (t > Tf) { text('ABSCHAFFEN?', 1250, 320, { size: 80, color: RED, weight: 900, glow: 0.4, scale: pop(t, Tf) }); cross(1250, 320, 120, (t - Tg) / 0.4); } if (t > Tu) { stamp('GILT UNVERÄNDERT', 1250, 560, { size: 58, color: GREEN, scale: pop(t, Tu) }); pill('STAND: DEZEMBER 2026', 1250, 720, { size: 26, color: WHITE, scale: pop(t, Tu + 0.3) }); } } });
}

// =====================================================================
// KAPITEL 2 – DIE ABSCHREIBUNGS-FALLE
// =====================================================================
chapterCardScene(2, 'KAPITEL 2', 'DIE ABSCHREIBUNGS-FALLE', 'Der Gewinn ist größer, als du denkst', t => { x.save(); x.globalAlpha = 0.25; house(1650, 800, 1.4, RED); x.restore(); });
{
  w('Abschreibungs');
  const T0 = w('Jetzt'), Tv = w('vermietest'), Tg = w('Gebäudes'), Ta = w('Abschreibung'), Tal = w('älteren'), Tn = w('Neubauten');
  const m = actor('normal', { x: 1120, s: 0.6, keys: [[Tv, { expr: 'happy', armR: 'wave' }]], enter: { t: Tv, from: 'pop' } });
  const r = R([[T0, { expr: 'serious', armR: 'pointUp', x: 300 }], [Tv, { expr: 'happy', armR: 'present' }]], { s: 0.8 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r, m], t => house(800, FLOOR, 1.2)),
    sfx: [{ t: Tv, type: 'pop' }, { t: Ta, type: 'ding' }, { t: Tal, type: 'pop' }, { t: Tn, type: 'pop' }],
    ui: t => {
      TAG('KAPITEL 2 · ABSCHREIBUNG');
      chip(t, Tv, 'MIETER', 1120, 440, WHITE, 24);
      if (t > Ta) box(1520, 250, 560, 150, 'ABSCHREIBUNG (AfA)', { color: GOLD, sub: 'Gebäude, jedes Jahr', scale: pop(t, Ta) });
      chip(t, Tal, 'ÄLTERE GEBÄUDE: 2 % / JAHR', 1520, 400, WHITE, 24);
      chip(t, Tn, 'NEUBAU AB 2023: 3 % / JAHR', 1520, 480, GREEN, 24);
    },
  });
}
{
  const T0 = w('Bei'), Th = w('hundertsechzigtausend'), Tg = w('Grundstück'), Ta = w('abgeschrieben'), Tz = w('Zwei'), Td = w('dreitausendzweihundert'), Tj = w('Jedes'), Ts = w('senkt'), Tsc = w('Schön');
  const r = R([[T0, { expr: 'neutral', armR: 'present', x: 1700 }], [Tsc, { expr: 'happy', armR: 'up' }]], { s: 0.7 });
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: stageOf('stage', [r], t => house(460, 700, 1.1)),
    sfx: [{ t: Th, type: 'pop' }, { t: Tg, type: 'pop' }, { t: Td, type: 'coins' }, { t: Tsc, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 2 · ABSCHREIBUNG');
      if (t > Th) { panel(460, 330, 360, 90, { color: GOLD, scale: pop(t, Th) }); text('GEBÄUDE 160.000 €', 460, 330, { size: 30, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Th) }); }
      if (t > Tg) { panel(460, 800, 360, 80, { color: GRAY, scale: pop(t, Tg) }); text('GRUNDSTÜCK 40.000 €', 460, 800, { size: 28, color: GRAY, weight: 900, glow: 0, scale: pop(t, Tg) }); }
      if (t > Ta) pill('KEINE ABSCHREIBUNG', 460, 900, { size: 22, color: RED, scale: pop(t, Ta) });
      calc([{ t: Tz, s: '2 % × 160.000 €', c: WHITE }, { t: Td, s: '= 3.200 €', c: GOLD, size: 90 }], 1080, 360, t, { gap: 130 });
      if (t > Tj) text('jedes Jahr', 1080, 600, { size: 40, color: WHITE, weight: 800, glow: 0.05, alpha: fade(t, Tj) });
      if (t > Ts) pill('WENIGER STEUER AUF DIE MIETE', 1080, 700, { size: 28, color: GREEN, scale: pop(t, Ts) });
    },
  });
}
{
  const T0 = w('Aber'), Tz = w('zurück'), Tn = w('neun'), Ta = w('achtundzwanzigtausendachthundert'), Ts = w('sinken'), Tzw = w('zweihunderttausend'), Th = w('hunderteinundsiebzigtausendzweihundert');
  const f = actor('finanzamt', { x: 330, s: 0.85, keys: [[T0, { expr: 'smug', armR: 'give', look: 0.5 }], [Tz, { armR: 'hold' }]] });
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: stageOf('finanzamt', [f]),
    sfx: [{ t: Tz, type: 'hit' }, { t: Ta, type: 'pop' }, { t: Tzw, type: 'knock' }, { t: Th, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 2 · DIE FALLE');
      panel(1150, 500, 1060, 560, { color: RED, alpha: fade(t, T0) });
      text('BEIM VERKAUF HOLT ES SICH DIE AfA ZURÜCK', 1150, 270, { size: 42, color: RED, weight: 900, glow: 0.4, scale: pop(t, Tz) });
      calc([{ t: Tn, s: '9 Jahre × 3.200 €', c: WHITE, size: 48 }, { t: Ta, s: '= 28.800 € abgeschrieben', c: GOLD, size: 52 }], 1150, 390, t, { gap: 90 });
      if (t > Ts) text('Anschaffungskosten auf dem Papier:', 1150, 590, { size: 36, color: GRAY, weight: 800, glow: 0, alpha: fade(t, Ts) });
      if (t > Tzw) { text('200.000 €', 900, 690, { size: 64, color: WHITE, weight: 900, glow: 0.2, scale: pop(t, Tzw) }); strike(760, 690, 280, (t - Th) / 0.3); }
      if (t > Th) { arrow(1070, 690, 1200, 690, { color: RED, p: easeOut((t - Th) / 0.3) }); text('171.200 €', 1420, 690, { size: 70, color: RED, weight: 900, glow: 0.4, scale: pop(t, Th) }); }
    },
  });
}
{
  const T0 = w('Der'), Th = w('hundertfünfzigtausend'), Tha = w('hundertachtundsiebzigtausendachthundert'), Tz = w('zweiundvierzig'), Tf = w('fünfundsiebzigtausend'), Td = w('Deshalb');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t, { glow: RED, a: 0.16 }), sfx: [{ t: Th, type: 'pop' }, { t: Tha, type: 'knock' }, { t: Tf, type: 'hit' }, { t: Td, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 2 · DIE FALLE');
      text('STEUERPFLICHTIGER GEWINN', W / 2, 150, { size: 44, color: GRAY, weight: 800, spacing: 6, glow: 0, alpha: fade(t, T0) });
      if (t > Th) { text('150.000 €', W / 2, 280, { size: 70, color: WHITE, weight: 900, glow: 0.2, scale: pop(t, Th) }); strike(W / 2 - 200, 280, 400, (t - Tha) / 0.3); }
      calc([{ t: Tha, s: '350.000 − 171.200 = 178.800 €', c: GOLD, size: 62 }, { t: Tz, s: '× 42 %', c: WHITE, size: 52 }, { t: Tf, s: '≈ 75.000 € Steuern', c: RED, size: 90 }], W / 2, 430, t, { gap: 135 });
      if (t > Td) pill('DESHALB: „ÜBER 70.000 €“', W / 2, 880, { size: 30, color: WHITE, scale: pop(t, Td) });
    },
  });
}
{
  const T0 = w('Nach'), Te = w('egal'), Tg = w('gespart'), Tz = w('zurückgeholt'), Td = w('doppelte');
  const r = R([[T0, { expr: 'happy', armR: 'present', x: 420 }], [Td, { expr: 'laugh', armR: 'up', armL: 'up' }]]);
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('villa', [r]), sfx: [{ t: Te, type: 'ding' }, { t: Tg, type: 'coins' }, { t: Tz, type: 'pop' }, { t: Td, type: 'magic' }],
    ui: t => {
      TAG('KAPITEL 2 · NACH 10 JAHREN');
      text('NACH 10 JAHREN', 1250, 170, { size: 56, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, T0), spacing: 3 });
      [[Tg, 'Jahrelang Steuern gespart'], [Tz, 'Beim Verkauf: nichts zurück']].forEach(([T, l], i) => { if (t < T) return; check(920, 330 + i * 120, 56, (t - T) / 0.4, GREEN); text(l, 990, 330 + i * 120, { size: 44, weight: 800, glow: 0.05, align: 'left', alpha: fade(t, T) }); });
      if (t > Td) stamp('DOPPELTER VORTEIL', 1250, 680, { size: 60, color: GOLD, scale: pop(t, Td) });
    },
  });
}
{
  const T0 = w('Und'), Tv = w('Verlust'), Tve = w('verrechnen'), Tg = w('Gold'), Tk = w('Krypto'), Tge = w('Gehalt'), Tvo = w('vorgetragen');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t), sfx: [{ t: Tv, type: 'knock' }, { t: Tg, type: 'pop' }, { t: Tk, type: 'pop' }, { t: Tge, type: 'hit' }, { t: Tvo, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 2 · VERLUSTE');
      box(420, 450, 420, 160, 'VERLUST', { color: RED, sub: 'Verkauf innerhalb der Frist', scale: pop(t, Tv) });
      if (t > Tve) { arrow(650, 400, 1000, 300, { color: GREEN, p: easeOut((t - Tve) / 0.4) }); arrow(650, 500, 1000, 620, { color: RED, p: easeOut((t - Tve) / 0.4) }); }
      if (t > Tg) { box(1350, 280, 640, 150, 'ANDERE PRIVATE GEWINNE', { color: GREEN, sub: t > Tk ? 'z. B. Gold, Krypto (unter 1 Jahr)' : 'z. B. Gold', scale: pop(t, Tg) }); check(1730, 280, 50, (t - Tg - 0.3) / 0.4, GREEN); }
      if (t > Tge) { box(1350, 620, 640, 130, 'GEHALT', { color: RED, scale: pop(t, Tge) }); cross(1730, 620, 60, (t - Tge - 0.3) / 0.3); }
      if (t > Tvo) pill('VERLUST WIRD VORGETRAGEN', W / 2, 880, { size: 30, color: GOLD, scale: pop(t, Tvo) });
    },
  });
}

// =====================================================================
// KAPITEL 3 – DIE ABKÜRZUNG
// =====================================================================
chapterCardScene(3, 'KAPITEL 3', 'DIE ABKÜRZUNG', 'Selbst wohnen', t => { x.save(); x.globalAlpha = 0.25; house(1650, 800, 1.4, GREEN); x.restore(); });
{
  w('Abkürzung');
  const T0 = w('Es'), Tv = w('vor'), Ts = w('selbst');
  const r = R([[T0, { expr: 'smug', armR: 'pointUp', x: 760 }], [Ts, { expr: 'happy', armR: 'present' }]]);
  S(T0 - 0.1, { cam: close(820, 470, 1.3, 1.42), stage: stageOf('living', [r]), sfx: [{ t: Tv, type: 'pop' }, { t: Ts, type: 'magic' }], ui: t => { chip(t, Tv, 'STEUERFREI VOR 10 JAHREN?', 1420, 260, GOLD, 28); chip(t, Ts, 'WENN DU SELBST DRIN WOHNST', 1420, 350, GREEN, 28); } });
}
{
  const T0 = w('Regel'), Tv = w('Verkaufs'), Tb = w('beiden'), Tbe = w('bewohnt'), Te = w('Egal');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t, { glow: GREEN, a: 0.15 }), sfx: [{ t: Tv, type: 'pop' }, { t: Tb, type: 'pop' }, { t: Tbe, type: 'ding' }, { t: Te, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 3 · EIGENNUTZUNG');
      if (t > Tv) yearBars(t, Tb, ['VORLETZTES JAHR', 'VORJAHR', ''], [[0, 1], [0, 1], [0, 0]], { color: GREEN, p: (t - Tbe) / 0.6 });
      if (t > Tv) { const px = 1460, s = pop(t, Tv); x.save(); x.translate(px, 470); x.scale(s, s); x.beginPath(); x.roundRect(-210, -60, 420, 120, 18); x.fillStyle = 'rgba(10,10,14,0.85)'; x.fill(); x.strokeStyle = GOLD; x.lineWidth = 4; x.stroke(); x.restore(); text('JAHR DES VERKAUFS', px, 370, { size: 40, color: GOLD, weight: 900, glow: 0.3, scale: s }); if (t > Tbe) { x.save(); x.beginPath(); x.roundRect(px - 200, 420, 400 * clamp((t - Tbe) / 0.6), 100, 12); x.fillStyle = GREEN + '55'; x.fill(); x.restore(); } }
      if (t > Tbe) text('selbst bewohnt → Gewinn steuerfrei', W / 2, 680, { size: 50, color: GREEN, weight: 900, glow: 0.3, scale: pop(t, Tbe) });
      if (t > Te) pill('EGAL, WIE LANGE DU SIE BESITZT', W / 2, 820, { size: 30, color: WHITE, scale: pop(t, Te) });
    },
  });
}
{
  const T0 = w('Und'), Tk = w('Kalenderjahre'), Tv = w('volle'), Tm = w('mittlere'), Te = w('ersten'), Tt = w('Teil');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t, { glow: GREEN, a: 0.15 }), sfx: [{ t: Tk, type: 'pop' }, { t: Tm, type: 'ding' }, { t: Tt, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 3 · EIGENNUTZUNG');
      text('3 Kalenderjahre – nicht 3 volle Jahre', W / 2, 160, { size: 52, weight: 900, glow: 0.2, scale: pop(t, Tk) });
      if (t > Tk) yearBars(t, Tk, ['JAHR 1', 'JAHR 2', 'JAHR 3'], [[t > Te ? 0.8 : 0, 1], [0, 1], [0, t > Te ? 0.2 : 1]], { color: GREEN, p: 1 });
      if (t > Tm) pill('KOMPLETT', 960, 600, { size: 30, color: GREEN, scale: pop(t, Tm) });
      if (t > Tt) { pill('EIN TEIL REICHT', 460, 600, { size: 26, color: GOLD, scale: pop(t, Tt) }); pill('EIN TEIL REICHT', 1460, 600, { size: 26, color: GOLD, scale: pop(t, Tt + 0.15) }); }
    },
  });
}
{
  const T0 = w('Beispiel'), Td = w('Dezember'), Tg = w('ganze'), Tj = w('Januar'), Tb = w('berührt'), Tgw = w('gewohnt'), Ts = w('Steuerfrei');
  const r = R([[T0, { expr: 'happy', armR: 'count', x: 1720 }], [Ts, { expr: 'laugh', armR: 'up' }]], { s: 0.6 });
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: stageOf('stage', [r]), sfx: [{ t: Td, type: 'pop' }, { t: Tg, type: 'pop' }, { t: Tj, type: 'pop' }, { t: Tgw, type: 'ding' }, { t: Ts, type: 'magic' }],
    ui: t => {
      TAG('KAPITEL 3 · BEISPIEL');
      const f = [[0.92, 1], [0, 1], [0, 0.08]], ts = [Td, Tg, Tj];
      yearBars(t, T0, ['2024', '2025', '2026'], [0, 1, 2].map(k => t > ts[k] ? [f[k][0], f[k][0] + (f[k][1] - f[k][0]) * clamp((t - ts[k]) / 0.5)] : [0, 0]), { py: 420, color: GREEN });
      chip(t, Td, 'EINZUG DEZEMBER', 460, 580, WHITE, 24); chip(t, Tg, 'GANZES JAHR', 960, 580, WHITE, 24); chip(t, Tj, 'VERKAUF JANUAR', 1460, 580, WHITE, 24);
      if (t > Tgw) text('nur gut 1 Jahr gewohnt', W / 2, 740, { size: 48, color: WHITE, weight: 900, glow: 0.2, scale: pop(t, Tgw) });
      if (t > Ts) stamp('STEUERFREI', W / 2, 890, { size: 64, color: GREEN, scale: pop(t, Ts) });
    },
  });
}
{
  const T0 = w('Es'), Tf = w('Feinheiten'), Tk = w('kostenlos'), Tki = w('Kindergeld'), Te = w('eigene'), Tt = w('Tochter');
  const d = actor('daughter', { x: 1200, s: 0.7, keys: [[Tk, { expr: 'happy', armR: 'wave' }]], enter: { t: Tk - 0.2, from: 'pop' } });
  const r = R([[T0, { expr: 'smug', armR: 'pointUp', x: 330 }], [Tk, { expr: 'happy', armR: 'give' }]], { s: 0.8 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r, d], t => house(1550, FLOOR, 1.1)),
    sfx: [{ t: Tf, type: 'pop' }, { t: Tki, type: 'coins' }, { t: Te, type: 'ding' }, { t: Tt, type: 'pop' }],
    ui: t => {
      TAG('KAPITEL 3 · FEINHEITEN');
      chip(t, Tf, 'FEINHEITEN', 960, 150, GOLD, 30);
      chip(t, Tk, 'KOSTENLOS ÜBERLASSEN', 1200, 300, WHITE, 24);
      chip(t, Tki, 'KIND MIT KINDERGELD', 1200, 380, WHITE, 24);
      if (t > Te) stamp('= EIGENE NUTZUNG', 1200, 820, { size: 50, color: GREEN, scale: pop(t, Te) });
      if (t > Tt) pill('z. B. WOHNUNG IM STUDIUM', 1550, 520, { size: 22, color: GOLD, scale: pop(t, Tt) });
    },
  });
}
{
  const T0 = w('Auch'), Tf = w('Ferienwohnung'), Tz = w('Zweitwohnung'), Ts = w('selbst'), Tu = w('Urlauber');
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: t => { SETS.stage(t); palm(560, FLOOR, 1.1, t); house(820, FLOOR, 1.1, TEAL); house(1450, FLOOR, 1.1); },
    sfx: [{ t: Tf, type: 'pop' }, { t: Tz, type: 'pop' }, { t: Ts, type: 'ding' }, { t: Tu, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 3 · FEINHEITEN');
      chip(t, Tf, 'FERIENWOHNUNG', 760, 380, TEAL, 26); chip(t, Tz, 'ZWEITWOHNUNG', 1450, 380, GOLD, 26);
      if (t > Ts) { check(800, 170, 60, (t - Ts) / 0.4, GREEN); text('selbst genutzt', 1040, 170, { size: 44, color: GREEN, weight: 900, glow: 0.3, alpha: fade(t, Ts) }); }
      if (t > Tu) { cross(800, 260, 60, (t - Tu) / 0.4); text('an Urlauber vermietet', 1080, 260, { size: 44, color: RED, weight: 900, glow: 0.3, alpha: fade(t, Tu) }); }
    },
  });
}
{
  const T0 = w('Und'), Ta = w('Arbeitszimmer'), Tb = w('Bundesfinanzhof'), Te = w('entschieden'), Ts = w('steuerfrei');
  const j = actor('judge', { x: 1500, keys: [[Tb, { expr: 'serious', armR: 'pointUp', look: -0.4 }], [Ts, { expr: 'happy', armR: 'present' }]], enter: { t: Tb - 0.3, from: 'right' } });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [j], t => scales(1060, 560, 1.1, GOLD, 0)),
    sfx: [{ t: Ta, type: 'pop' }, { t: Tb, type: 'knock' }, { t: Ts, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 3 · FEINHEITEN');
      box(620, 300, 600, 150, 'ARBEITSZIMMER', { color: WHITE, sub: 'im eigenen Haus', scale: pop(t, Ta) });
      chip(t, Tb, 'BUNDESFINANZHOF 2021', 620, 470, GOLD, 28);
      if (t > Ts) stamp('AUCH STEUERFREI', 620, 680, { size: 56, color: GREEN, scale: pop(t, Ts) });
    },
  });
}
{
  const T0 = w('Aber'), Tv = w('vermietest'), Ta = w('Ausnahme'), Tz = w('Zehn'), Tau = w('auszieht'), Tve = w('vermietet'), Tvk = w('verkauft'), Tu = w('Überraschung');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t, { glow: RED, a: 0.16 }), sfx: [{ t: T0, type: 'knock' }, { t: Ta, type: 'hit' }, { t: Tau, type: 'pop' }, { t: Tve, type: 'pop' }, { t: Tvk, type: 'pop' }, { t: Tu, type: 'bass' }],
    ui: t => {
      TAG('KAPITEL 3 · ACHTUNG');
      text('ACHTUNG', W / 2, 150, { size: 70, color: RED, weight: 900, glow: 0.5, scale: pop(t, T0), spacing: 8 });
      if (t > Tv && t < Tau) { box(W / 2, 360, 900, 150, 'VOR DEM VERKAUF VERMIETET', { color: RED, scale: pop(t, Tv) }); if (t > Ta) text('Ausnahme weg', W / 2, 500, { size: 46, color: RED, weight: 900, glow: 0.3, scale: pop(t, Ta) }); if (t > Tz) pill('→ WIEDER 10-JAHRES-FRIST', W / 2, 600, { size: 30, color: WHITE, scale: pop(t, Tz) }); }
      [[Tau, 'AUSZIEHEN', WHITE], [Tve, 'VERMIETEN', RED], [Tvk, 'VERKAUFEN', WHITE]].forEach(([T, l, c], i) => { if (t < T) return; box(420 + i * 540, 450, 400, 130, l, { color: c, scale: pop(t, T) }); if (i) arrow(420 + i * 540 - 330, 450, 420 + i * 540 - 220, 450, { color: GRAY, p: easeOut((t - T) / 0.3) }); });
      if (t > Tu) stamp('STEUER WIE OHNE AUSNAHME', W / 2, 760, { size: 50, color: RED, scale: pop(t, Tu) });
    },
  });
}
{
  const T0 = w('Für'), Th = w('Haus'), Tw = w('wohnst'), Tf = w('fünf'), Tk = w('komplett');
  const fam = [actor('richard', { x: 900, s: 0.7, keys: [[T0, { expr: 'happy', armR: 'wave' }]] }), actor('wife', { x: 1080, s: 0.66, keys: [[T0, { expr: 'happy' }]] }), actor('son', { x: 1240, s: 0.5, keys: [[Tk, { expr: 'laugh', armR: 'up' }]] }), actor('daughter', { x: 1370, s: 0.48, keys: [[Tk, { expr: 'happy', armR: 'wave' }]] })];
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', fam, t => house(450, FLOOR, 1.5)),
    sfx: [{ t: Th, type: 'pop' }, { t: Tf, type: 'pop' }, { t: Tk, type: 'coins' }],
    ui: t => { TAG('KAPITEL 3 · FAMILIEN'); text('Für Familien: riesiger Vorteil', 1150, 150, { size: 50, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, T0) }); chip(t, Tw, 'SELBST WOHNEN', 450, 300, WHITE, 26); chip(t, Tf, 'NACH 5 JAHREN UMZIEHEN', 1150, 260, WHITE, 26); if (t > Tk) stamp('GEWINN BLEIBT BEI EUCH', 1150, 880, { size: 52, color: GREEN, scale: pop(t, Tk) }); },
  });
}

// =====================================================================
// KAPITEL 4 – DIE DREI-OBJEKT-FALLE
// =====================================================================
chapterCardScene(4, 'KAPITEL 4', 'DIE DREI-OBJEKT-FALLE', 'Wann du zum Händler wirst', t => { x.save(); x.globalAlpha = 0.25; house(1500, 800, 0.9, RED); house(1650, 800, 0.9, RED); house(1800, 800, 0.9, RED); x.restore(); });
{
  w('Drei');
  const T0 = w('Jetzt'), Ts = w('Super'), Tv = w('viele'), Tw = w('warte'), Tve = w('verkaufe'), Tvo = w('Vorsicht'), Tg = w('gefährlichste');
  const n = actor('normal', { x: 400, keys: [[T0, { expr: 'thinking', armR: 'chin', look: 0.5 }], [Ts, { expr: 'happy', armR: 'up' }], [Tvo, { expr: 'shock', armR: 'shrug', armL: 'shrug' }]] });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [n], t => flats(t, Tv, 5, 820, FLOOR, 220, 0.85)),
    sfx: [{ t: Tv, type: 'pop' }, { t: Tw, type: 'pop' }, { t: Tve, type: 'coins' }, { t: Tvo, type: 'hit' }, { t: Tg, type: 'bass' }],
    ui: t => { TAG('KAPITEL 4 · DIE FALLE'); if (t < Tvo) bubble(400, 300, t < Tw ? 'Viele Wohnungen kaufen …' : t < Tve ? '… 10 Jahre warten …' : '… alle steuerfrei verkaufen!', { tail: 'center', scale: pop(t, Ts), width: 560 }); if (t > Tvo) stamp('VORSICHT', 1260, 300, { size: 80, color: RED, scale: pop(t, Tvo) }); if (t > Tg) pill('DIE GEFÄHRLICHSTE FALLE', 1260, 450, { size: 30, color: WHITE, scale: pop(t, Tg) }); },
  });
}
{
  const T0 = w('Das'), Tv = w('Vermögensverwaltung'), Tg = w('Gewerbe'), Ts = w('schnell'), Th = w('Händler'), Tge = w('gewerblichen');
  const f = actor('finanzamt', { x: 960, s: 0.85, keys: [[T0, { expr: 'serious', armL: 'hold' }], [Ts, { expr: 'angry', armR: 'point' }], [Tge, { expr: 'smug', armR: 'pointUp' }]] });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('finanzamt', [f]),
    sfx: [{ t: Tv, type: 'pop' }, { t: Tg, type: 'pop' }, { t: Th, type: 'knock' }, { t: Tge, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 4 · DIE FALLE');
      box(400, 360, 560, 170, 'PRIVAT', { color: GREEN, sub: 'Vermögensverwaltung', scale: pop(t, Tv) });
      box(1520, 360, 560, 170, 'GEWERBE', { color: RED, sub: 'Händler', scale: pop(t, Tg) });
      if (t > Ts) chip(t, Ts, 'ZU VIEL · ZU SCHNELL', 960, 180, RED, 30);
      if (t > Th) arrow(700, 560, 1240, 560, { color: RED, p: easeOut((t - Th) / 0.5) });
      if (t > Tge) stamp('GEWERBLICHER GRUNDSTÜCKSHANDEL', 960, 880, { size: 46, color: RED, scale: pop(t, Tge) });
    },
  });
}
{
  const T0 = w('Die'), Td = w('Drei'), Tf = w('fünf'), Tdr = w('drei'), Tv = w('verkauft'), Tg = w('gewerblicher');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => { SETS.stage(t, { glow: RED, a: 0.15 }); for (let i = 0; i < 4; i++) { const k = pop(t, Tdr + i * 0.25); if (k > 0) house(420 + i * 360, 760, 1.1 * k, i === 3 ? RED : GOLD); } },
    sfx: [{ t: Td, type: 'ding' }, { t: Tf, type: 'pop' }, { t: Tdr + 0.75, type: 'hit' }, { t: Tg, type: 'knock' }],
    ui: t => {
      TAG('KAPITEL 4 · DREI-OBJEKT-GRENZE');
      text('DREI-OBJEKT-GRENZE', W / 2, 150, { size: 66, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, Td), spacing: 3 });
      if (t > Tf) { const p = easeOut((t - Tf) / 0.8); neon([[[260, 300], [260 + 1400 * p, 300]], [[260, 280], [260, 320]], [[260 + 1400 * p, 280], [260 + 1400 * p, 320]]], WHITE, 3); text('INNERHALB VON 5 JAHREN', W / 2, 260, { size: 34, color: WHITE, weight: 800, glow: 0.05, alpha: fade(t, Tf) }); }
      for (let i = 0; i < 4; i++) { if (t > Tdr + i * 0.25) text(String(i + 1), 420 + i * 360, 470, { size: 50, color: i === 3 ? RED : GOLD, weight: 900, glow: 0.4, scale: pop(t, Tdr + i * 0.25) }); }
      if (t > Tv) pill('KAUFEN + VERKAUFEN', W / 2, 860, { size: 28, color: WHITE, scale: pop(t, Tv) });
      if (t > Tg) stamp('MEHR ALS 3 = HÄNDLER', 1500, 380, { size: 44, color: RED, scale: pop(t, Tg) });
    },
  });
}
{
  const T0 = w('Und'), Tz = w('Zehn'), Tj = w('jeder'), Tr = w('rückwirkend'), Tg = w('Gewerbesteuer');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => SETS.stage(t, { glow: RED, a: 0.16 }), sfx: [{ t: Tz, type: 'hit' }, { t: Tj, type: 'knock' }, { t: Tr, type: 'knock' }, { t: Tg, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 4 · DIE FOLGEN');
      text('10-JAHRES-REGEL', W / 2, 220, { size: 84, color: WHITE, weight: 900, glow: 0.3, scale: pop(t, T0) });
      if (t > Tz) strike(W / 2 - 400, 220, 800, (t - Tz) / 0.4);
      [[Tj, 'Jeder Gewinn steuerpflichtig'], [Tr, 'Auch rückwirkend'], [Tg, '+ Gewerbesteuer']].forEach(([T, l], i) => { if (t < T) return; cross(620, 420 + i * 130, 56, (t - T) / 0.4); text(l, 690, 420 + i * 130, { size: 50, color: i === 2 ? RED : WHITE, weight: 900, glow: 0.2, align: 'left', alpha: fade(t, T) }); });
    },
  });
}
{
  const T0 = w('Ein'), Te = w('Einheit'), Tew = w('Eigentumswohnung'), Tef = w('Einfamilienhaus'), Tg = w('Grundstück'), Tv = w('Vier'), Tvi = w('vier');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => { SETS.stage(t); if (t > Tv) building(1450, FLOOR, 360, 480, GOLD, 4, 2); },
    sfx: [{ t: Tew, type: 'pop' }, { t: Tef, type: 'pop' }, { t: Tg, type: 'pop' }, { t: Tv, type: 'pop' }, { t: Tvi, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 4 · WAS IST EIN OBJEKT?');
      chip(t, Te, '1 OBJEKT = 1 EINHEIT', 560, 170, GOLD, 34);
      [[Tew, 'EIGENTUMSWOHNUNG'], [Tef, 'EINFAMILIENHAUS'], [Tg, 'GRUNDSTÜCK']].forEach(([T, l], i) => { if (t < T) return; box(560, 330 + i * 150, 560, 110, l, { color: WHITE, scale: pop(t, T) }); });
      if (t > Tv) chip(t, Tv, '1 HAUS · 4 WOHNUNGEN', 1450, 240, WHITE, 26);
      if (t > Tvi) stamp('= 4 OBJEKTE', 1450, 900, { size: 56, color: RED, scale: pop(t, Tvi) });
    },
  });
}
{
  const T0 = w('Es'), Tg = w('Gesetz'), Tb = w('baut'), Te = w('einzigen'), Ts = w('Steuerberater');
  const r = R([[T0, { expr: 'serious', armR: 'pointUp', x: 330 }], [Ts, { expr: 'happy', armR: 'present' }]], { s: 0.85 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r], t => { if (t > Tb) house(1150, FLOOR, 1.3 * pop(t, Tb)); }),
    sfx: [{ t: Tg, type: 'pop' }, { t: Tb, type: 'pop' }, { t: Te, type: 'hit' }, { t: Ts, type: 'ding' }],
    ui: t => { TAG('KAPITEL 4 · DIE FALLE'); chip(t, T0, 'FAUSTREGEL – KEIN FESTES GESETZ', 1150, 160, GOLD, 30); if (t > Tb) pill('BAUEN, UM ZU VERKAUFEN', 1150, 350, { size: 26, color: WHITE, scale: pop(t, Tb) }); if (t > Te) stamp('SCHON 1 OBJEKT KANN REICHEN', 1150, 870, { size: 46, color: RED, scale: pop(t, Te) }); if (t > Ts) pill('→ STEUERBERATER', 1650, 520, { size: 28, color: GREEN, scale: pop(t, Ts) }); },
  });
}
{
  const T0 = w('Und'), Te = w('Erben'), Tu = w('übernimmst'), Tm = w('Mutter'), Ta = w('acht'), Tz = w('zwei'), Ts = w('Schenkung'), Tuh = w('Uhr');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => { SETS.stage(t, { glow: GOLD, a: 0.14 }); if (t > Tuh) hourglass(1650, 300, 0.8 * pop(t, Tuh), GOLD, clamp((t - Tuh) / 3)); },
    sfx: [{ t: Te, type: 'pop' }, { t: Tu, type: 'ding' }, { t: Ta, type: 'pop' }, { t: Tz, type: 'ding' }, { t: Ts, type: 'pop' }, { t: Tuh, type: 'magic' }],
    ui: t => {
      TAG('KAPITEL 4 · ERBEN & SCHENKEN');
      text('ERBEN', 560, 150, { size: 64, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, Te), spacing: 6 });
      if (t > Tu) pill('DIE FRIST LÄUFT WEITER', 560, 250, { size: 30, color: WHITE, scale: pop(t, Tu) });
      if (t > Tm) {
        const x0 = 220, x1 = 1520, py = 560, X = v => x0 + (x1 - x0) * v / 10, p8 = easeOut((t - Ta) / 0.8), p2 = easeOut((t - Tz) / 0.5);
        x.save(); x.fillStyle = GOLD + '44'; x.fillRect(x0, py - 40, (X(8) - x0) * clamp(p8), 80); x.fillStyle = GREEN + '44'; if (t > Tz) x.fillRect(X(8), py - 40, (X(10) - X(8)) * clamp(p2), 80); x.restore();
        neon([[[x0, py - 40], [x1, py - 40], [x1, py + 40], [x0, py + 40], [x0, py - 40]]], 'rgba(255,255,255,0.4)', 3);
        if (t > Ta) text('MUTTER: 8 JAHRE', (x0 + X(8)) / 2, py, { size: 40, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Ta) });
        if (t > Tz) text('DU: 2', (X(8) + X(10)) / 2, py, { size: 36, color: GREEN, weight: 900, glow: 0.3, scale: pop(t, Tz) });
        if (t > Tz) text('= 10 Jahre → steuerfrei', 870, py + 120, { size: 44, color: GREEN, weight: 900, glow: 0.3, scale: pop(t, Tz + 0.4) });
      }
      if (t > Ts) pill('SCHENKUNG: GENAUSO', 870, 820, { size: 30, color: GOLD, scale: pop(t, Ts) });
    },
  });
}

// =====================================================================
// KAPITEL 5 – WIE REICHE IMMOBILIEN HALTEN
// =====================================================================
chapterCardScene(5, 'KAPITEL 5', 'WIE REICHE IMMOBILIEN HALTEN', 'Privat, GmbH – oder nie verkaufen', t => { x.save(); x.globalAlpha = 0.25; building(1650, 820, 260, 420, GOLD, 7, 3); x.restore(); });
{
  w('halten');
  const T0 = w('Viele'), Tg = w('GmbH'), Tw = w('Warum'), Ts = w('sechzehn'), Tf = w('fünfundvierzig'), Tv = w('Vermietungs'), Tge = w('Gewerbesteuer');
  const r = R([[T0, { expr: 'smug', armR: 'present', x: 260 }], [Ts, { expr: 'happy', armR: 'pointUp' }]], { s: 0.8 });
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: stageOf('stage', [r]),
    sfx: [{ t: Tg, type: 'pop' }, { t: Ts, type: 'ding' }, { t: Tf, type: 'pop' }, { t: Tge, type: 'ding' }],
    ui: t => {
      TAG('KAPITEL 5 · DIE GMBH');
      chip(t, Tg, 'IMMOBILIEN IN DER GMBH', 1110, 140, GOLD, 30);
      bar(820, 800, 260, 420, RED, 'PRIVAT', 'bis 45 % + Soli', { p: (t - Tf) / 0.6, alpha: fade(t, Tf) });
      bar(1400, 800, 260, 150, GOLD, 'GMBH', '≈ 15,8 %', { p: (t - Ts) / 0.6, alpha: fade(t, Ts) });
      chip(t, Tw, 'STEUER AUF MIETEINNAHMEN', 1110, 230, WHITE, 24);
      if (t > Tge) { pill('GEWERBESTEUER', 1400, 380, { size: 22, color: WHITE, scale: pop(t, Tge) }); cross(1400, 380, 60, (t - Tge - 0.3) / 0.3); }
    },
  });
}
{
  const T0 = w('Aber'), Th = w('Haken'), Tz = w('Zehn'), Tv = w('Verkauft'), Tzw = w('zwanzig'), Ta = w('Ausschüttung'), Tab = w('Abgeltungsteuer');
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: t => { SETS.stage(t, { glow: RED, a: 0.15 }); building(500, FLOOR, 300, 420, GOLD, 6, 3); },
    sfx: [{ t: Th, type: 'knock' }, { t: Tz, type: 'hit' }, { t: Tzw, type: 'pop' }, { t: Tab, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 5 · DER HAKEN');
      pill('GMBH', 500, 330, { size: 30, color: GOLD, scale: pop(t, T0) });
      if (t > Th) text('DER HAKEN', 1250, 160, { size: 60, color: RED, weight: 900, glow: 0.4, scale: pop(t, Th), spacing: 4 });
      if (t > Tz) { text('10-JAHRES-REGEL', 1250, 300, { size: 56, color: WHITE, weight: 900, glow: 0.2, scale: pop(t, Tz) }); strike(1250 - 280, 300, 560, (t - Tz - 0.4) / 0.4); }
      if (t > Tv) text('Verkauf: immer Steuer auf den Gewinn', 1250, 440, { size: 40, color: WHITE, weight: 800, glow: 0.05, alpha: fade(t, Tv) });
      if (t > Tzw) pill('AUCH NACH 20 JAHREN', 1250, 530, { size: 28, color: RED, scale: pop(t, Tzw) });
      if (t > Ta) { panel(1250, 720, 860, 150, { color: RED, scale: pop(t, Ta) }); text('Ausschüttung an dich:', 1250, 690, { size: 36, weight: 800, glow: 0.05, scale: pop(t, Ta) }); if (t > Tab) text('+ Abgeltungsteuer', 1250, 750, { size: 46, color: RED, weight: 900, glow: 0.3, scale: pop(t, Tab) }); }
    },
  });
}
{
  const T0 = w('Deshalb'), Tp = w('Plan'), Ti = w('investieren'), Ts = w('sinnvoll'), Tt = w('Tages'), Tb = w('besser'), Tk = w('Kosten');
  const r = R([[T0, { expr: 'thinking', armR: 'chin', x: 960 }], [Ti, { expr: 'neutral', armR: 'point', flip: false }], [Tt, { expr: 'neutral', armL: 'point' }], [Tk, { expr: 'serious', armR: 'pointUp', armL: 'idle' }]], { s: 0.75 });
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: stageOf('stage', [r]),
    sfx: [{ t: Tp, type: 'pop' }, { t: Ts, type: 'ding' }, { t: Tb, type: 'ding' }, { t: Tk, type: 'knock' }],
    ui: t => {
      TAG('KAPITEL 5 · DEIN PLAN');
      text('Was ist dein Plan?', W / 2, 140, { size: 56, weight: 900, glow: 0.2, scale: pop(t, Tp) });
      if (t > Ti) { box(1500, 350, 560, 170, 'REINVESTIEREN', { color: GOLD, sub: 'Mieten → neue Wohnungen', scale: pop(t, Ti) }); }
      if (t > Ts) text('→ GmbH kann sinnvoll sein', 1500, 510, { size: 36, color: GOLD, weight: 900, glow: 0.3, scale: pop(t, Ts) });
      if (t > Tt) { box(420, 350, 560, 170, 'VERKAUFEN', { color: GREEN, sub: 'Geld privat nutzen', scale: pop(t, Tt) }); }
      if (t > Tb) text('→ privat oft besser', 420, 510, { size: 36, color: GREEN, weight: 900, glow: 0.3, scale: pop(t, Tb) });
      if (t > Tk) pill('GMBH MEIST ERST AB MEHREREN OBJEKTEN', W / 2, 900, { size: 28, color: WHITE, scale: pop(t, Tk) });
    },
  });
}
{
  const T0 = w('Und'), Tl = w('liebsten'), Tg = w('gar'), Tk = w('Kosten'), Tgr = w('Grunderwerbsteuer'), Td = w('dreieinhalb'), Ts = w('sechseinhalb'), Tn = w('Notar'), Tm = w('Makler'), Tz = w('zehn');
  const r = R([[T0, { expr: 'smug', armR: 'pointUp', x: 330 }], [Tg, { expr: 'wink', armR: 'idle', armL: 'hip' }], [Tk, { expr: 'serious', armR: 'present', armL: 'idle' }]], { s: 0.85 });
  const items = [[Tgr, 'Grunderwerbsteuer', '3,5 – 6,5 %'], [Tn, 'Notar + Grundbuch', '≈ 2 %'], [Tm, 'Makler', 'oft 3 – 7 %']];
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: stageOf('stage', [r]),
    sfx: [{ t: Tg, type: 'magic' }, { t: Tgr, type: 'pop' }, { t: Tn, type: 'pop' }, { t: Tm, type: 'pop' }, { t: Tz, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 5 · NIE VERKAUFEN');
      if (t > Tg) text('GAR NICHT VERKAUFEN', 1150, 150, { size: 60, color: GOLD, weight: 900, glow: 0.5, scale: pop(t, Tg), spacing: 3 });
      if (t > Tk) text('Kosten bei Kauf und Verkauf:', 1150, 260, { size: 38, color: GRAY, weight: 800, glow: 0, alpha: fade(t, Tk) });
      items.forEach(([T, l, v], i) => { if (t < T) return; text(l, 780, 370 + i * 110, { size: 44, weight: 900, glow: 0.1, align: 'left', alpha: fade(t, T) }); text(v, 1560, 370 + i * 110, { size: 44, color: RED, weight: 900, glow: 0.3, align: 'left', scale: pop(t, i === 0 ? Ts : T) }); });
      if (t > Tz) stamp('SCHNELL 10 % WEG', 1150, 800, { size: 60, color: RED, scale: pop(t, Tz) });
    },
  });
}
{
  const T0 = w('Wenn'), Tb = w('beleihe'), Tba = w('Bank'), Tbl = w('bleibt'), Tm = w('Miete'), Tw = w('Wertsteigerung'), Twa = w('wächst'), Ts = w('Steuerfrei');
  const b = actor('banker', { x: 1500, s: 0.85, keys: [[Tba, { expr: 'happy', armR: 'give', look: -0.5 }]], enter: { t: Tba - 0.3, from: 'right' } });
  const r = R([[T0, { expr: 'smug', armR: 'present', x: 330 }], [Tb, { expr: 'happy', armR: 'pointUp' }], [Ts, { expr: 'laugh', armR: 'up' }]], { s: 0.85 });
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: stageOf('stage', [r, b], t => house(900, FLOOR, 1.1), t => { if (t > Tba) coinFlow(t, 1400, 450, 500, 450, { t0: Tba, n: 6, h: 100, speed: 0.6 }); }),
    sfx: [{ t: Tb, type: 'ding' }, { t: Tba, type: 'coins' }, { t: Tm, type: 'pop' }, { t: Twa, type: 'rise' }, { t: Ts, type: 'magic' }],
    ui: t => {
      TAG('KAPITEL 5 · BELEIHEN');
      chip(t, Tb, 'BELEIHEN STATT VERKAUFEN', 960, 120, GOLD, 32);
      chip(t, Tba, 'KREDIT', 1500, 300, BLUE, 26);
      if (t > Tbl) pill('WOHNUNG BLEIBT MEINE', 900, 420, { size: 24, color: WHITE, scale: pop(t, Tbl) });
      if (t > Tm) pill('MIETE ZAHLT DIE ZINSEN', 900, 340, { size: 24, color: GREEN, scale: pop(t, Tm) });
      if (t > Twa) text('Wertsteigerung wächst weiter', 960, 220, { size: 44, color: GOLD, weight: 900, glow: 0.4, scale: pop(t, Twa) });
      if (t > Ts) stamp('STEUERFREI BIS ZUM VERKAUF', 960, 940, { size: 40, color: GREEN, scale: pop(t, Ts) });
    },
  });
}
{
  const T0 = w('Und'), Te = w('erben'), Tf = w('Freibeträgen'), Ti = w('Einkommensteuer');
  const kids = [actor('son', { x: 1250, s: 0.6, keys: [[Te, { expr: 'happy', armR: 'wave' }]], enter: { t: Te, from: 'pop' } }), actor('daughter', { x: 1450, s: 0.58, keys: [[Te, { expr: 'happy' }]], enter: { t: Te + 0.15, from: 'pop' } })];
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('villa', kids, t => flats(t, T0, 3, 340, FLOOR, 240, 0.85)),
    sfx: [{ t: Te, type: 'pop' }, { t: Tf, type: 'ding' }, { t: Ti, type: 'hit' }],
    ui: t => {
      TAG('KAPITEL 5 · VERERBEN');
      chip(t, Te, 'KINDER ERBEN DIE WOHNUNGEN', 1000, 160, GOLD, 30);
      chip(t, Tf, 'FREIBETRAG: 400.000 € PRO KIND', 1000, 250, WHITE, 26);
      if (t > Ti) stamp('EINKOMMENSTEUER AUF DEN WERTZUWACHS: 0 €', W / 2, 900, { size: 40, color: GREEN, scale: pop(t, Ti) });
    },
  });
}

// =====================================================================
// KAPITEL 6 – WAS DU DARAUS LERNEN KANNST
// =====================================================================
chapterCardScene(6, 'UND DU?', 'WAS DU DARAUS LERNEN KANNST', '5 Regeln für deine Immobilie', t => { x.save(); x.globalAlpha = 0.25; calendar(1650, 520, 1, '+10 J.'); x.restore(); });
const TIPS = ['Notar-Datum notieren', 'Nie kurz vor Ablauf verkaufen', 'Eigennutzung kennen', 'Abschreibung einrechnen', 'Drei-Objekt-Grenze meiden'];
function tipList(t, active, px = 1480) { text(String(active + 1), 1080, 560, { size: 420, color: GOLD, weight: 900, glow: 0.2, alpha: 0.1 }); TIPS.forEach((l, i) => { const on = i <= active; text(`${i + 1}. ${l}`, px - 250, 170 + i * 58, { size: 30, color: i === active ? GOLD : on ? WHITE : GRAY, weight: 800, glow: i === active ? 0.3 : 0, align: 'left', alpha: on ? 1 : 0.45 }); }); }
{
  w('kannst');
  const T0 = w('Auch'), Tf = w('fünf');
  const r = R([[T0, { expr: 'happy', armR: 'present', x: 960 }], [Tf, { armR: 'count' }]]);
  S(T0 - 0.1, { cam: close(960, 470, 1.3, 1.4), stage: stageOf('office', [r]), sfx: [{ t: Tf, type: 'ding' }], ui: t => { text('Auch mit nur 1 Wohnung', W / 2, 140, { size: 52, weight: 900, glow: 0.2, scale: pop(t, T0) }); if (t > Tf) pill('5 REGELN', 1430, 320, { size: 34, color: GOLD, scale: pop(t, Tf) }); } });
}
{
  const T0 = w('Erstens'), Td = w('Datum'), Tn = w('Notar'), Tz = w('Zehn'), Ts = w('sicheren');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }], [Ts, { expr: 'happy', armR: 'idle', armL: 'hip' }]], { s: 0.9 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r], t => { if (t > Td) doc(780, 560, 0.9 * pop(t, Td), 'KAUFVERTRAG', GOLD); }),
    sfx: [{ t: T0, type: 'ding' }, { t: Tn, type: 'pop' }, { t: Tz, type: 'pop' }, { t: Ts, type: 'ding' }],
    ui: t => { tipList(t, 0); chip(t, Tn, 'DATUM BEIM NOTAR', 780, 330, GOLD, 24); if (t > Tz) calendar(1380, 640, 0.8 * pop(t, Tz), '+10 J. +1 TAG'); if (t > Ts) pill('SICHERE SEITE', 1380, 840, { size: 26, color: GREEN, scale: pop(t, Ts) }); },
  });
}
{
  const T0 = w('Zweitens'), Tk = w('Käufer'), Tw = w('Wochen'), Tm = w('Monat');
  const buyer = actor('normal', { x: 1550, s: 0.7, keys: [[Tk, { expr: 'angry', armR: 'point', look: -0.5 }], [Tw, { expr: 'worried', armR: 'shrug' }]], enter: { t: Tk - 0.2, from: 'right' } });
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }], [Tw, { expr: 'smug', armR: 'cross', armL: 'cross' }]], { s: 0.9 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r, buyer], t => hourglass(900, 560, 0.8, GOLD, clamp((t - T0) / 6))),
    sfx: [{ t: T0, type: 'ding' }, { t: Tk, type: 'knock' }, { t: Tw, type: 'pop' }, { t: Tm, type: 'coins' }],
    ui: t => { tipList(t, 1); if (t > Tk && t < Tw) bubble(1550, 330, 'Unterschreib jetzt!', { tail: 'center', scale: pop(t, Tk), width: 460, color: RED }); if (t > Tw) pill('EIN PAAR WOCHEN WARTEN', 900, 330, { size: 26, color: GOLD, scale: pop(t, Tw) }); if (t > Tm) stamp('1 MONAT = ZEHNTAUSENDE €', 1150, 880, { size: 48, color: GOLD, scale: pop(t, Tm) }); },
  });
}
{
  const T0 = w('Drittens'), Ts = w('selbst'), Tst = w('studierendes');
  const r = R([[T0, { expr: 'happy', armR: 'count', x: 330 }]], { s: 0.9 });
  const d = actor('daughter', { x: 1500, s: 0.65, keys: [[Tst, { expr: 'happy', armR: 'wave' }]], enter: { t: Tst - 0.2, from: 'pop' } });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r, d], t => house(900, FLOOR, 1.2, GREEN)),
    sfx: [{ t: T0, type: 'ding' }, { t: Ts, type: 'pop' }, { t: Tst, type: 'pop' }],
    ui: t => { tipList(t, 2); chip(t, Ts, 'SELBST WOHNEN = KEINE 10 JAHRE', 900, 330, GREEN, 24); if (t > Tst) pill('AUCH: KIND IM STUDIUM', 1500, 380, { size: 24, color: GOLD, scale: pop(t, Tst) }); },
  });
}
{
  const T0 = w('Viertens'), Tv = w('vor'), Tm = w('mehr'), Tp = w('Papier');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }]], { s: 0.9 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r]),
    sfx: [{ t: T0, type: 'ding' }, { t: Tm, type: 'knock' }, { t: Tp, type: 'pop' }],
    ui: t => { tipList(t, 3); if (t > Tv) { text('Gewinn auf dem Papier', 1000, 560, { size: 40, color: WHITE, weight: 900, glow: 0.1, alpha: fade(t, Tv) }); bar(860, 900, 160, 160, GOLD, '', '150.000', { p: (t - Tv) / 0.5 }); } if (t > Tm) bar(1140, 900, 160, 190, RED, '', '178.800', { p: (t - Tm) / 0.5 }); if (t > Tp) pill('AfA ERHÖHT DEN GEWINN', 1550, 820, { size: 26, color: RED, scale: pop(t, Tp) }); },
  });
}
{
  const T0 = w('Fünftens'), Td = w('Drei'), Ts = w('Steuerberater');
  const r = R([[T0, { expr: 'serious', armR: 'count', x: 330 }], [Ts, { expr: 'happy', armR: 'present' }]], { s: 0.9 });
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r], t => { for (let i = 0; i < 4; i++) house(760 + i * 200, 860, 0.7, i === 3 ? RED : GOLD); }),
    sfx: [{ t: T0, type: 'ding' }, { t: Td, type: 'knock' }, { t: Ts, type: 'ding' }],
    ui: t => { tipList(t, 4); if (t > Td) cross(1360, 720, 90, (t - Td) / 0.4); if (t > Ts) pill('HANDELN? VORHER STEUERBERATER', 1060, 950, { size: 26, color: GREEN, scale: pop(t, Ts) }); },
  });
}
{
  const T0 = w('Das'), Tk = w('kaufen'), Th = w('halten'), Tv = w('verkaufen'), Tz = w('Zeit'), Ts = w('Steuertrick');
  const r = R([[T0, { expr: 'serious', armR: 'pointUp', x: 1720 }], [Ts, { expr: 'wink', armR: 'idle', armL: 'hip' }]], { s: 0.68 });
  S(T0 - 0.1, {
    cam: push(1, 1.03), stage: stageOf('stage', [r]), sfx: [{ t: T0, type: 'bass' }, { t: Tk, type: 'pop' }, { t: Th, type: 'pop' }, { t: Tv, type: 'pop' }, { t: Ts, type: 'ding' }],
    ui: t => {
      text('DAS PRINZIP DER REICHEN', 840, 170, { size: 34, color: GRAY, spacing: 10, weight: 800, glow: 0, alpha: fade(t, T0) });
      [[Tk, 'Gut kaufen.'], [Th, 'Lange halten.'], [Tv, 'Verkaufen, wenn das Finanzamt nichts mehr sagt.']].forEach(([T, l], i) => text(l, 840, 290 + i * 90, { size: i === 2 ? 46 : 62, color: WHITE, weight: 900, glow: 0.2, scale: pop(t, T) }));
      if (t > Tz) text('Zeit ist der beste Steuertrick.', 840, 620, { size: 70, color: GOLD, weight: 900, glow: 0.55, scale: pop(t, Tz + 0.2) });
    },
  });
}
{
  const T0 = w('Wenn'), Ta = w('abonnier'), Tn = w('nächsten'), Tc = w('Cum'), Te = w('erstatten');
  const r = R([[T0, { expr: 'happy', armR: 'pointDown', x: 420 }], [Tn, { expr: 'serious', armR: 'present' }]]);
  S(T0 - 0.1, {
    cam: push(1, 1.04), stage: stageOf('stage', [r]), sfx: [{ t: Ta, type: 'pop' }, { t: Tc, type: 'hit' }, { t: Te, type: 'coins' }],
    ui: t => {
      const s = pop(t, Ta); if (s > 0 && t < Tn + 0.3) { x.save(); x.translate(1250, 470); x.scale(s, s); x.beginPath(); x.roundRect(-260, -70, 520, 140, 30); x.fillStyle = '#e52d27'; x.shadowColor = '#e52d27'; x.shadowBlur = 30; x.fill(); x.restore(); text('ABONNIEREN', 1250, 472, { size: 56, weight: 900, glow: 0.1, scale: s }); }
      if (t > Tn) { panel(1250, 470, 900, 420, { color: RED, scale: pop(t, Tn) }); text('NÄCHSTES VIDEO', 1250, 330, { size: 34, color: GRAY, weight: 800, spacing: 8, glow: 0, scale: pop(t, Tn) }); text('CUM-EX', 1250, 440, { size: 96, color: RED, weight: 900, glow: 0.5, scale: pop(t, Tc) }); if (t > Te) text('Steuern erstattet, die nie gezahlt wurden', 1250, 550, { size: 34, weight: 800, glow: 0.1, scale: pop(t, Te) }); }
    },
  });
}
{
  const T0 = w('Ich'), Tr = w('Richard'), Tb = w('Bis');
  const r = R([[T0, { expr: 'happy', armR: 'wave', x: 960 }], [Tb, { expr: 'smug', armR: 'wave' }]]);
  S(T0 - 0.1, { cam: push(1.1, 1.18, 960, 520), stage: stageOf('office', [r]), ui: t => { text('RICHARD', 960, 140, { size: 60, color: GOLD, weight: 900, glow: 0.5, spacing: 10, scale: pop(t, Tr) }); } });
}

setup({ words, mouth, chapters, scenes: sc, duration: DURATION });
