// p01c – Hook „Wetten, du kannst dieses Wort nicht aussprechen?“ (Challenge/Humor)
import { W, H, OL, C, clamp, lerp, easeOut, bounce, box, circ, line, text, emoji, alpha, scaled, person, bubble, pill, stamp, FONT } from '../../engine/chibi.js';
import * as S from '../../engine/shop.js';
import { img, CAP, HINWEIS } from '../p01/common.js';
const F = S.FLOOR, { BEN, MIA } = S;
const { at, chunks, duration } = await S.setup('videos_shop/p01c', { capMap: CAP, tail: 1.5 });
const sfx = [], X = (t, type) => (sfx.push({ t, type }), t);
X(0, 'whoosh'); const tN = X(at('nicht'), 'hit'), tB = at('Ben'), tA = X(at('Asch'), 'rise'), tP = X(at('Waschpanda'), 'pop'), n1 = X(at('Nein'), 'bass'), tL = X(at('Schwager'), 'pop'), n2 = X(at('Auch'), 'bass'), tG = X(at('Aschen'), 'pop'), tH = X(at('Ben'), 'hit');
const tM = at('Mia'), sy = ['Asch', 'Wa', 'Gan', 'Dha'].map(s => X(at(s), 'ding')), tAll = X(at('Aschwagandha'), 'magic'), tZ = at('Ben'), tDo = X(at('Dose'), 'pop'), f = [X(at('Bio'), 'ding'), X(at('vegan'), 'ding'), X(at('hundert'), 'coins')], tU = at('Und'), tS = X(at('Schreib'), 'pop'), tD = X(at('Die'), 'ding');
function word(ctx, t, y, size, wob = 1) { const L = [...'ASHWAGANDHA'], cols = ['#ffe14a', '#fff']; ctx.letterSpacing = '0px'; ctx.font = `900 ${size}px ${FONT}`; const m = L.map(c => ctx.measureText(c).width + 2); let x = W / 2 - m.reduce((a, b) => a + b, 0) / 2;
  L.forEach((c, i) => { ctx.save(); ctx.translate(x + m[i] / 2, y + Math.sin(t * 9 + i * 0.9) * 22 * wob); ctx.rotate(Math.sin(t * 7 + i * 1.7) * 0.12 * wob); text(ctx, c, 0, 0, { size, color: cols[i % 2], stroke: size * 0.24 }); ctx.restore(); x += m[i]; }); }
const attempt = (n, bg, bg2, start, guess, tGuess, tNo, fig) => ({ start, draw(ctx, lt, t) { S.burst(ctx, t, bg, bg2, 850); fig(ctx, t);
  person(ctx, 250, 1480, { ...BEN, s: 1.45, t, expr: t > tNo ? 'sad' : 'happy', talk: t < tNo, look: 1 }); if (t > tGuess) bubble(ctx, guess, 540, 520, t - tGuess, { size: 80, max: 980, tx: -230 }); S.cross(ctx, 760, 900, 190, t - tNo); },
  over(ctx) { box(ctx, 390, 205, 300, 78, 39, OL, 0); text(ctx, `Versuch ${n}`, 540, 246, { size: 52 }); } });
const scenes = [
  { start: 0, noSubs: true, draw(ctx, lt, t) { S.burst(ctx, t, '#7a35d0', '#8b48de', 900);
    S.product(ctx, img, 760, 1500, 760, { rot: 0.04 + Math.sin(t * 5) * 0.02 });
    person(ctx, 270, 1640, { ...BEN, s: 1.65, t, expr: 'shock', look: 1 }); emoji(ctx, '💦', 480, 930 + Math.sin(t * 9) * 12, 110);
  }, over(ctx, lt, t) { S.title(ctx, [{ s: 'Wetten, du kannst das', size: 78, bg: '#fff', color: OL }, { s: 'NICHT aussprechen?', size: 88, bg: '#ff3b3b', color: '#fff' }], 255, t); word(ctx, t, 640, 112); } },
  { start: tB, draw(ctx, lt, t) { S.stage(ctx, '#ffb52e', '#d88a18');
    person(ctx, 540, 1720, { ...BEN, s: 2.6, t, expr: t > tA ? 'angry' : 'smile', talk: t > tA, tilt: t > tA ? Math.sin(t * 30) * 0.03 : 0 }); word(ctx, t, 330, 108, 0.4);
    if (t > tA) bubble(ctx, 'Aschhh…', 540, 640, t - tA, { size: 96 }); } },
  attempt(1, '#3aa0d8', '#52b0e2', tP - 0.12, 'Waschpanda?', tP - 0.1, n1, (ctx, t) => { box(ctx, 590, 1080, 360, 210, 40, '#dfe8f2', 9); emoji(ctx, '🦝', 770, 900 + Math.sin(t * 10) * 10, 380); for (let i = 0; i < 7; i++) circ(ctx, 610 + i * 54, 1085 + Math.sin(t * 6 + i) * 14, 40, '#fff', 5); emoji(ctx, '🧼', 930, 1010, 120); }),
  attempt(2, '#e8609a', '#ee78ab', tL - 0.05, 'Schwager Linda?', tL, n2, (ctx, t) => { person(ctx, 790, 1400, { hair: 'bob', hairColor: '#f0c850', shirt: '#6fd0c0', pants: '#5a4a8a', s: 1.6, t, flip: true, expr: 'wow' }); box(ctx, 690, 1085, 200, 76, 14, '#fff', 6); text(ctx, 'Linda', 790, 1124, { size: 54, color: OL }); }),
  attempt(3, '#6aa84a', '#7cb85c', tG - 0.05, 'Aschenbecher Gerda?', tG, tH, (ctx, t) => { person(ctx, 790, 1400, { hair: 'grandma', glasses: true, shirt: '#b07ad0', pants: '#5a4a6a', s: 1.6, t, flip: true, expr: 'angry' }); box(ctx, 690, 1085, 200, 76, 14, '#fff', 6); text(ctx, 'Gerda', 790, 1124, { size: 54, color: OL }); }),
  { start: tM, draw(ctx, lt, t) { const all = t > tAll; S.burst(ctx, t, '#0b7a8c', '#12899c', 800);
    person(ctx, 540, 1640, { ...MIA, s: 1.9, t, expr: all ? 'happy' : 'smile', talk: sy.some(q => t > q && t < q + 0.3) || (all && t < tAll + 0.7), armUp: 1.9 });
    const cs = ['#ff6f61', '#ffb52e', '#2fa84f', '#7a5ad8']; ['ASH', 'WA', 'GAN', 'DHA'].forEach((s, i) => { const x = 156 + i * 256, on = t > sy[i], act = on && (t < (sy[i + 1] ?? tAll)), j = all ? Math.abs(Math.sin((t - tAll) * 9 - i * 0.6)) * 40 : 0; scaled(ctx, x, 480, all ? 1 : act ? 1.13 : 1, () => { box(ctx, x - 115, 380 - j, 230, 200, 32, on ? cs[i] : '#ffffff55', 9); if (on) text(ctx, s, x, 484 - j, { size: 98 }); else text(ctx, '?', x, 484, { size: 110, color: '#ffffff99' }); }); });
  }, over(ctx, lt, t) { S.title(ctx, [{ s: 'So geht’s richtig:', size: 76, bg: '#fff', color: OL }], 205, lt); } },
  { start: tZ, draw(ctx, lt, t) { S.burst(ctx, t, '#bfe8dc', '#d4f2e9', 800);
    S.product(ctx, img, 700, 1300, 940, { k: Math.max(0.001, bounce(t, tZ, 0.3)), rot: Math.sin(t * 3) * 0.015 });
    person(ctx, 215, 1430, { ...BEN, s: 1.4, t, expr: 'happy', armUp: 1.45, look: 1 }); if (t > tDo && t < f[0]) bubble(ctx, 'Das da!', 270, 640, t - tDo, { size: 92 });
    ['Bio', 'Vegan', '180 Stück'].forEach((s, i) => S.fact(ctx, s, i, t - f[i])); } },
  { start: tU, draw(ctx, lt, t) { const c = t > tD; S.burst(ctx, t, '#ffb52e', '#ffc95c', 850); S.product(ctx, img, 560, 1130, 620, { rot: Math.sin(t * 4) * 0.02 });
    person(ctx, 150, 1130, { ...BEN, s: 1.15, t, expr: 'happy', wave: true, flip: true }); person(ctx, 930, 1130, { ...MIA, s: 1.15, t, expr: 'smile' });
  }, over(ctx, lt, t) { S.title(ctx, [{ s: 'Was hast DU zuerst', size: 88, bg: '#fff', color: OL }, { s: 'gelesen?', size: 88, bg: '#fff', color: OL }], 230, lt); if (t > tS && t < tD) scaled(ctx, 540, 1340, bounce(t, tS, 0.25), () => { box(ctx, 200, 1275, 680, 130, 65, '#2f6fe0', 9); text(ctx, '💬 Ab in die Kommentare', 540, 1342, { size: 54 }); }); if (t > tD) S.cart(ctx, t - tD); S.disclaimer(ctx, HINWEIS); }, subY: 1215 },
];
S.run({ scenes, chunks, duration, sfx, shakes: [tN, n1, n2, tH] });
