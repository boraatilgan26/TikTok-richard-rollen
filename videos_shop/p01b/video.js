// p01b – Hook „STOPP! Kauf kein Ashwagandha, bevor …“ (Warnung/Checkliste)
import { W, H, OL, C, clamp, lerp, easeOut, bounce, box, circ, line, poly, text, emoji, alpha, scaled, person, bubble, pill, iconCard, stamp } from '../../engine/chibi.js';
import * as S from '../../engine/shop.js';
import { img, CAP, HINWEIS, BIO, KAPS } from '../p01/common.js';
const F = S.FLOOR, { BEN, MIA } = S;
const { at, chunks, duration } = await S.setup('videos_shop/p01b', { capMap: CAP, tail: 1.3 });
const sfx = [], X = (t, type) => (sfx.push({ t, type }), t);
X(0, 'hit'); const tKauf = X(at('Kauf'), 'bass'), tBev = X(at('bevor'), 'pop'), tDrei = X(at('drei'), 'ding');
const t1 = at('Erstens'), tS = X(at('Bio'), 'pop'), t2 = at('Zweitens'), tK = X(at('Kapseln'), 'pop'), t3 = at('Und'), tFuer = at('Für');
const wer = ['Kinder', 'Schwangere', 'Stillende', 'Leber'].map(w => X(at(w), 'knock')), tMed = at('Nimmst'), tArzt = X(at('Frag'), 'pop');
const tMia = at('Mia'), c1 = at('Bio'), c1b = X(at('Ist'), 'ding'), c2 = at('Kapseln'), c2b = X(at('Hundert'), 'ding'), c3 = X(at('vegan'), 'ding'), tBen = at('Ben'), tBl = X(at('blind'), 'coins'), tTyp = X(at('Typisch'), 'hit'), tD = at('Du'); X(tD + 0.1, 'magic');
function phone(ctx, x, y, s, press) { scaled(ctx, x, y, s, () => { box(ctx, x - 130, y - 240, 260, 480, 36, '#22222c', 9); box(ctx, x - 108, y - 208, 216, 416, 18, '#fff', 0); S.product(ctx, img, x, y + 60, 240, { glow: false }); box(ctx, x - 92, y + 100 + press * 6, 184, 76, 38, press ? '#c4103a' : '#ff2d55', 5); text(ctx, 'KAUFEN', x, y + 140 + press * 6, { size: 38 }); }); }
function nr(ctx, n, head, t) { scaled(ctx, 160, 330, bounce(t, 0, 0.25), () => { circ(ctx, 160, 330, 98, '#ffe14a', 10); text(ctx, String(n), 160, 336, { size: 140, color: OL }); }); scaled(ctx, 640, 330, bounce(t, 0.1, 0.25), () => { box(ctx, 285, 262, 720, 136, 34, '#fff', 8); text(ctx, head, 645, 333, { size: head.length > 15 ? 68 : 78, color: OL }); }); }
const scenes = [
  { start: 0, noSubs: true, draw(ctx, lt, t) {
    S.burst(ctx, t, '#e02f3c', '#ee4a50', 1000);
    phone(ctx, 420, 1330, 1.25, 0); person(ctx, 185 + Math.sin(t * 40) * 3, 1800, { ...BEN, s: 1.45, t, expr: 'shock', look: 1 });
    // Mia mit Stopp-Hand
    person(ctx, 800, 1800, { ...MIA, s: 1.9, t, expr: 'angry', flip: true, talk: t < tDrei });
    scaled(ctx, 560, 1240, bounce(t + 0.2, 0, 0.3), () => emoji(ctx, '✋', 560, 1240, 250));
  }, over(ctx, lt, t) {
    S.title(ctx, [{ s: 'STOPP!', size: 235, color: '#fff' }, { s: 'Kauf KEIN Ashwagandha,', size: 80, bg: '#ffe14a', color: OL }, { s: 'bevor du das checkst', size: 80, bg: '#fff', color: OL, t0: tBev - 0.05 }], 250, t);
  } },
  { start: t1, draw(ctx, lt, t) { S.stage(ctx, '#2f9a6a', '#1f7a50'); S.product(ctx, img, 400, 1290, 860); nr(ctx, 1, 'Bio-Siegel?', lt); S.lens(ctx, img, 690, 820, 250, BIO, t - tS + 0.2, { ring: '#ffe14a' }); } },
  { start: t2, draw(ctx, lt, t) { S.stage(ctx, '#3a78c8', '#2a5a9c'); S.product(ctx, img, 400, 1290, 860); nr(ctx, 2, 'Wie viele drin?', lt); S.lens(ctx, img, 690, 860, 250, KAPS, t - tK + 0.2, { ring: '#ffe14a' }); } },
  { start: t3, draw(ctx, lt, t) { S.stage(ctx, '#f08a2c', '#c86a18'); nr(ctx, 3, 'Passt es zu dir?', lt);
    person(ctx, 540, 1540, { ...BEN, s: 2.05, t, expr: 'wow', look: Math.sin(t * 4) }); for (let i = 0; i < 3; i++) text(ctx, '?', [150, 930, 850][i], [820, 760, 1050][i] + Math.sin(t * 4 + i) * 20, { size: 190, color: '#ffe14a', stroke: 26 }); } },
  { start: tFuer, draw(ctx, lt, t) { S.burst(ctx, t, '#b3202e', '#c43240', 760);
    [['🧒', 'Kinder'], ['🤰', 'Schwangere'], ['🤱', 'Stillende'], ['🏥', 'Leberkranke']].forEach(([icon, label], i) => iconCard(ctx, i % 2 ? 790 : 290, 560 + Math.floor(i / 2) * 420, 150, t - wer[i], { icon, label, cross: true, labelBg: OL }));
  }, over(ctx, lt) { S.title(ctx, [{ s: 'NICHTS FÜR:', size: 130, color: '#ffe14a' }], 205, lt); } },
  { start: tMed, draw(ctx, lt, t) { S.stage(ctx, '#7fc4d8', '#4a94aa');
    person(ctx, 280, 1400, { ...BEN, s: 1.45, t, expr: t > tArzt ? 'smile' : 'wow', look: 1 });
    person(ctx, 800, 1400, { hair: 'short', hairColor: '#7a7a86', glasses: true, coat: '#ffffff', shirtUnder: '#8fd0e8', pants: '#4a5a78', shoes: '#333', s: 1.45, t, flip: true, expr: 'smile', talk: t > tArzt });
    emoji(ctx, '💊', 290, 560 + Math.sin(t * 5) * 14, 170); if (t > tArzt) bubble(ctx, 'Frag mich erst!', 750, 640, t - tArzt, { size: 72 }); } },
  { start: tMia, draw(ctx, lt, t) { S.burst(ctx, t, '#bfe8dc', '#d4f2e9', 800);
    S.product(ctx, img, 300, 1300, 730, { rot: Math.sin(t * 3) * 0.012 }); person(ctx, 850, 1400, { ...MIA, s: 1.35, t, flip: true, expr: t > c3 ? 'happy' : 'smile', look: 0.8, armUp: 1.6 });
    box(ctx, 90, 225, 900, 345, 34, '#fff', 9);
    [['Bio-Siegel', c1, c1b], ['180 Kapseln', c2, c2b], ['Vegan', c3 - 0.15, c3 + 0.1]].forEach(([s, a, b], i) => { const y = 290 + i * 108; circ(ctx, 170, y, 38, '#eee', 6); if (t > a - 0.1) text(ctx, i === 1 && t < b ? 'Kapseln?' : s, 250, y + 3, { size: 72, color: OL, align: 'left' }); S.check(ctx, 170, y, 40, t - b); }); } },
  { start: tBen, draw(ctx, lt, t) { S.stage(ctx, '#7a5ab8', '#5a3f94');
    const n = t > tBl ? Math.min(12, Math.floor((t - tBl) * 14)) : 0; for (let i = 0; i < n; i++) { const c = i % 6, r = Math.floor(i / 6); emoji(ctx, '📦', 110 + c * 172, 480 + r * 170 + Math.abs(Math.sin(t * 7 + i)) * 14, 160); }
    person(ctx, 420, 1540, { ...BEN, s: 1.9, t, expr: 'happy', armUp: 1.3 });
    const hy = 1540 - 360 * 1.9; box(ctx, 420 - 212, hy - 6, 424, 80, 20, '#2b2b36', 9); poly(ctx, [[205, hy + 20], [110, hy - 20], [130, hy + 90]], '#2b2b36', 9);
    phone(ctx, 830, 1130, 1.05, Math.sin(t * 22) > 0 ? 1 : 0); if (t > tTyp) stamp(ctx, 'TYPISCH BEN', 540, 380, t - tTyp, { size: 110 }); } },
  { start: tD, draw(ctx, lt, t) { S.burst(ctx, t, '#ffb52e', '#ffc95c', 850); S.product(ctx, img, 560, 1130, 740, { rot: Math.sin(t * 4) * 0.02 });
    person(ctx, 140, 1130, { ...BEN, s: 1.1, t, expr: 'smile' }); person(ctx, 940, 1130, { ...MIA, s: 1.15, t, expr: 'happy', wave: true });
  }, over(ctx, lt) { S.title(ctx, [{ s: 'Erst checken. Dann kaufen.', size: 80, bg: '#fff', color: OL }], 270, lt); S.cart(ctx, lt - 0.1); S.disclaimer(ctx, HINWEIS); }, subY: 1215 },
];
S.run({ scenes, chunks, duration, sfx, shakes: [0, tKauf, tTyp] });
