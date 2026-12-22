// p01e – Hook „NICHT WEITERSCROLLEN!“ mit echter Uhr bis zum Ende der Erklärung
import { W, H, OL, C, clamp, lerp, easeOut, bounce, box, circ, line, text, emoji, scaled, person, bubble } from '../../engine/chibi.js';
import * as S from '../../engine/shop.js';
import { img, CAP, HINWEIS } from '../p01/common.js';
const F = S.FLOOR, { BEN, MIA } = S;
const { at, chunks, duration } = await S.setup('videos_shop/p01e', { capMap: CAP, tail: 1.3 });
const sfx = [], X = (t, type) => (sfx.push({ t, type }), t);
X(0, 'hit'); const tBev = X(at('Bevor'), 'whoosh'); at('null'); const tLos = X(at('Los'), 'hit'), tPfl = X(at('Pflanze'), 'pop'), tSie = at('Sie'), tInd = X(at('Indien'), 'ding'), tFam = at('Ihre'), tNa = X(at('Nacht'), 'pop'), tKa = X(at('Kartoffel'), 'pop'), tGen = at('Genutzt'), tWu = X(at('Wurzel'), 'pop'), tH = X(at('hier', { peek: true }), 'magic');
at('hier'); const f = [X(at('Bio'), 'ding'), X(at('vegan'), 'ding'), X(at('hundert'), 'ding')], tNull = X(at('Null'), 'bass'), tJ = at('Jetzt'), tSei = X(at('sei'), 'hit'), tBv = at('bevor'), tSo = at('So'), tB = at('Ben', { peek: true }); at('Ben'); const tSu = X(at('sucht'), 'knock'), tM = at('Mach'), tTipp = X(at('Tipp'), 'magic'), tHol = X(at('hol'), 'hit');
for (let s = 1; tNull - s > tLos; s++) X(tNull - s, 'pop');
/** echte Restzeit bis „Null!“ */
function clock(ctx, t, x, y, r) { const rest = Math.max(0, tNull - t), n = Math.ceil(rest), p = 1 + 0.12 * Math.pow(rest % 1, 6), hot = n <= 3; scaled(ctx, x, y, p, () => {
  circ(ctx, x, y, r, '#fff', 12); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r - 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rest / tNull); ctx.closePath(); ctx.fillStyle = hot ? '#ff5a5a' : '#ffe14a'; ctx.fill();
  box(ctx, x - 22, y - r - 42, 44, 34, 8, OL, 0); text(ctx, String(n), x, y + r * 0.04, { size: r * 1.05, color: OL }); }); }
const uhr = o => ({ ...o, over(ctx, lt, t) { o.over2 && o.over2(ctx, lt, t); clock(ctx, t, 870, 340, 120); } });
const scenes = [
  { start: 0, noSubs: true, draw(ctx, lt, t) { S.burst(ctx, t * 3, '#e02f3c', '#ee4a50', 1100);
    S.product(ctx, img, 820, 1620, 600, { rot: Math.sin(t * 5) * 0.02 }); person(ctx, 380, 1820, { ...MIA, s: 2.2, t, expr: 'angry', talk: t < tBev, look: 1 }); scaled(ctx, 760, 900, 1 + Math.sin(t * 12) * 0.05, () => emoji(ctx, '✋', 800, 880, 300));
  }, over(ctx, lt, t) { S.title(ctx, [{ s: 'NICHT', size: 200, color: '#fff' }, { s: 'WEITERSCROLLEN!', size: 116, color: '#ffe14a' }], 205, t); if (t > tBev - 0.05) scaled(ctx, 830, 860, bounce(t, tBev - 0.05, 0.3), () => clock(ctx, t, 830, 860, 190)); } },
  uhr({ start: tLos, draw(ctx, lt, t) { S.stage(ctx, '#8fd0e8', '#8a5a38', 'rgba(255,255,255,0.3)'); const up = easeOut(clamp(lt / 0.4)), ind = t > tSie;
    S.root(ctx, ind ? 310 : 540, lerp(1500, 880, up), 1.65, Math.sin(t * 3) * 0.06); ctx.fillStyle = '#8a5a38'; ctx.beginPath(); ctx.ellipse(ind ? 310 : 540, F + 20, 290, 90, 0, 0, 7); ctx.fill();
    if (ind) scaled(ctx, 770, 880, bounce(t, tInd - 0.25, 0.3), () => { box(ctx, 590, 720, 360, 250, 14, '#fff'); box(ctx, 594, 724, 352, 80, 8, '#ff9933', 0); box(ctx, 594, 886, 352, 80, 8, '#138808', 0); circ(ctx, 770, 845, 34, null, 7); for (let i = 0; i < 12; i++) line(ctx, 770, 845, 770 + Math.cos(i * Math.PI / 6) * 30, 845 + Math.sin(i * Math.PI / 6) * 30, '#1a237e', 3); text(ctx, 'Indien', 770, 1040, { size: 84, stroke: 20 }); });
  }, over2(ctx, lt, t) { box(ctx, 50, 250, 640, 130, 30, '#fff', 8); text(ctx, 'Ashwagandha', 370, 318, { size: 86, color: '#0b7a8c' }); if (t > tPfl) { box(ctx, 50, 400, 500, 104, 28, '#2fa84f', 8); text(ctx, '= eine Pflanze', 300, 454, { size: 66 }); } } }),
  uhr({ start: tFam, draw(ctx, lt, t) { S.burst(ctx, t, '#6a4bb8', '#7a5bc8', 850); S.root(ctx, 280, 830, 1.4, Math.sin(t * 5) * 0.08); if (t > tNa) text(ctx, '+', 540, 860, { size: 190, stroke: 34 }); scaled(ctx, 800, 880, bounce(t, tKa - 0.2, 0.3), () => emoji(ctx, '🥔', 800, 880 + Math.sin(t * 6) * 12, 330));
  }, over2(ctx, lt) { box(ctx, 50, 250, 640, 130, 30, '#fff', 8); text(ctx, 'Eine Familie!', 370, 318, { size: 92, color: OL }); } }),
  uhr({ start: tGen, draw(ctx, lt, t) { S.stage(ctx, '#f2a33c', '#b86a1e'); person(ctx, 270, 1480, { ...MIA, s: 1.5, t, expr: 'smile', talk: true, look: 1, armUp: 1.6 }); S.root(ctx, 760, 860, 1.8, Math.sin(t * 3) * 0.05);
    if (t > tWu) { ctx.beginPath(); ctx.ellipse(760, 1070, 270, 230, 0, 0, 7); ctx.lineWidth = 18; ctx.strokeStyle = '#ff3b3b'; ctx.stroke(); }
  }, over2(ctx, lt, t) { if (t > tWu) { box(ctx, 50, 250, 640, 130, 30, '#fff', 8); text(ctx, 'Die Wurzel', 370, 318, { size: 92, color: OL }); } } }),
  uhr({ start: tH, draw(ctx, lt, t) { S.burst(ctx, t, '#bfe8dc', '#d4f2e9', 900); S.product(ctx, img, 700, 1310, 800, { k: bounce(t, tH - 0.05, 0.3), rot: Math.sin(t * 3) * 0.015 }); person(ctx, 215, 1420, { ...BEN, s: 1.35, t, expr: 'happy', look: 1, armUp: 1.45 }); ['Bio', 'Vegan', '180 Stück'].forEach((s, i) => S.fact(ctx, s, i, t - f[i])); } }),
  { start: tNull, draw(ctx, lt, t) { S.burst(ctx, t * 5, '#ff3d1f', '#ff6a2a', 1000); if (t < tJ) scaled(ctx, 540, 860, 1 + Math.sin(t * 40) * 0.03, () => clock(ctx, t, 540, 860, 330)); else person(ctx, 540, 1720, { ...MIA, s: 2.2, t, expr: 'wow', talk: true, wave: true });
  }, over(ctx, lt, t) { if (t > tSei - 0.05) S.title(ctx, [{ s: 'SEI SCHNELL!', size: 160, color: '#ffe14a' }], 240, 1); } },
  { start: tBv, draw(ctx, lt, t) { S.stage(ctx, '#3a3f5c', '#2a2e46'); const h = (t * 1500) % 520; // scrollender Feed
    box(ctx, 290, 330, 500, 960, 60, '#15151c', 12); ctx.save(); ctx.beginPath(); ctx.rect(315, 365, 450, 890); ctx.clip(); for (let i = -1; i < 4; i++) { const y = 365 + i * 520 - h + 520; box(ctx, 325, y, 430, 500, 24, ['#ff6f61', '#3aa0d8', '#6aa84a', '#ffb52e'][(i + 4 + Math.floor(t * 1500 / 520)) % 4], 0); emoji(ctx, ['🐱', '🍕', '🕺', '⚽'][(i + 4 + Math.floor(t * 1500 / 520)) % 4], 540, y + 250, 230); } ctx.restore(); emoji(ctx, '👆', 700, 1230 - (t * 5 % 1) * 260, 200); } },
  { start: tSo, draw(ctx, lt, t) { S.stage(ctx, '#7a5ab8', '#5a3f94'); person(ctx, 540, 1640, { ...BEN, s: 2.0, t, expr: t > tSu ? 'sad' : 'wow', look: Math.sin(t * 7), tilt: Math.sin(t * 7) * 0.08 }); if (t > tSu) { emoji(ctx, '🔍', 860 + Math.sin(t * 6) * 60, 1050, 260); bubble(ctx, 'Wo war das Video?!', 540, 560, t - tSu, { size: 88, max: 980 }); } } },
  { start: tM, draw(ctx, lt, t) { S.burst(ctx, t * 2, '#ffb52e', '#ffc95c', 850); S.product(ctx, img, 560, 1130, 720, { rot: Math.sin(t * 8) * 0.03 }); person(ctx, 150, 1130, { ...BEN, s: 1.12, t, expr: 'smile' }); person(ctx, 930, 1130, { ...MIA, s: 1.12, t, hop: true, expr: 'happy', wave: true });
  }, over(ctx, lt, t) { S.title(ctx, [t > tHol - 0.05 ? { s: 'HOL SIE DIR!', size: 150, color: '#ff3b3b' } : { s: 'JETZT TIPPEN!', size: 140, color: '#ff3b3b' }], 215, 1); if (t > tTipp - 0.05) S.cart(ctx, t - tTipp + 0.05); S.disclaimer(ctx, HINWEIS); }, subY: 1215 },
];
S.run({ scenes, chunks, duration, sfx, shakes: [0, tLos, tNull, tSei, tHol] });
