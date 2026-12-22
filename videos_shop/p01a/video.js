// p01a – Hook „Geruch des Pferdes“ (Neugier/Fakt)
import { W, H, OL, C, clamp, lerp, easeOut, bounce, box, circ, line, text, emoji, alpha, scaled, person, bubble, pill, iconCard } from '../../engine/chibi.js';
import * as S from '../../engine/shop.js';
import { img, CAP, HINWEIS } from '../p01/common.js';
const F = S.FLOOR, { BEN, MIA } = S;
const { at, chunks, duration } = await S.setup('videos_shop/p01a', { capMap: CAP, tail: 1.5 });
const sfx = [], X = (t, type) => (sfx.push({ t, type }), t);
const tGer = X(at('Geruch'), 'hit'), tKein = X(at('Kein'), 'pop'), tAsh = X(at('Aschwa'), 'pop'), tPf = X(at('Pferd'), 'ding'), tGa = X(at('Gandha'), 'pop'), tGe = X(at('Geruch'), 'ding'), tAll = X(at('Aschwagandha'), 'magic');
const tDer = at('Der'), tStr = X(at('streng'), 'hit'), tBen = at('Ben'), tTest = X(at('getestet'), 'rise'), tBer = X(at('Ben'), 'bass'), tBel = at('Das'), tBel2 = X(at('beleidigt'), 'knock');
const tMia = at('Mia'), tDose = X(at('Dose'), 'magic'), tBio = X(at('Bio'), 'ding'), tVeg = X(at('Vegan'), 'ding'), t180 = X(at('Hundertachtzig'), 'coins'), tW = at('Wusstest'), tD = X(at('Die'), 'ding');
X(0, 'whoosh');
const scenes = [
  { start: 0, noSubs: true, draw(ctx, lt, t) {
    S.burst(ctx, t, '#ffb52e', '#ffc95c', 900);
    const on = t > tGer, k = easeOut(clamp((t - tGer) / 0.22));
    S.product(ctx, img, lerp(730, 800, k), 1560, 800, { rot: 0.05 + Math.sin(t * 5) * 0.02 });
    S.horse(ctx, lerp(300, 330, k), lerp(1190, 1170, k), { s: lerp(1.25, 1.5, k), t, expr: on ? 'shock' : 'neutral', talk: false, tilt: on ? -0.08 : 0.04, flip: true });
    if (on) S.stink(ctx, 560, 1120, t, { n: 2, h: 170 });
  }, over(ctx, lt, t) {
    S.title(ctx, [{ s: 'Das heißt übersetzt:', size: 76, bg: '#fff', color: OL }, { s: '„GERUCH DES', size: 138, color: '#ffe14a' }, { s: 'PFERDES“', size: 178, color: '#ffe14a' }], 255, t);
  } },
  { start: tKein, draw(ctx, lt, t) {
    S.stage(ctx, '#5b4b8a', '#453870');
    person(ctx, 330, 1560, { ...BEN, s: 2.0, t, expr: 'neutral', look: 0.8 });
    S.horse(ctx, 790, 900, { s: 1.35, t, expr: 'neutral' });
  } },
  { start: tAsh, draw(ctx, lt, t) {
    const all = t > tAll; S.burst(ctx, t, '#0b7a8c', '#12899c', 800);
    const card = (x, w, m, ic, t1, t2) => { const k = bounce(t, t1, 0.25), g = all ? 0.75 : 1; scaled(ctx, x, 720, k * g, () => {
      box(ctx, x - 225, 440, 450, 560, 40, '#fff', 9); text(ctx, w, x, 520, { size: 92, color: '#0b7a8c' }); text(ctx, '=', x, 605, { size: 70, color: OL });
      scaled(ctx, x, 780, bounce(t, t2, 0.25), () => { ic(x); text(ctx, m, x, 945, { size: 66, color: OL }); }); }); };
    card(290, 'ASHWA', 'Pferd', x => emoji(ctx, '🐴', x, 770, 210), tAsh, tPf);
    card(790, 'GANDHA', 'Geruch', x => emoji(ctx, '👃', x, 770, 200), tGa, tGe);
    if (all) S.title(ctx, [{ s: 'ASHWAGANDHA', size: 150, color: '#ffe14a' }], 230, t - tAll, { rot: -0.02 });
    if (all) S.product(ctx, img, 540, 1335, 420, { k: bounce(t, tAll, 0.3) });
  }, subY: 1400 },
  { start: tDer, draw(ctx, lt, t) {
    S.stage(ctx, '#8fd0e8', '#8a5a38', 'rgba(255,255,255,0.3)');
    const up = easeOut(clamp(lt / 0.5)); S.root(ctx, 540, lerp(1500, 820, up), 2.0, Math.sin(t * 3) * 0.06);
    ctx.fillStyle = '#8a5a38'; ctx.beginPath(); ctx.ellipse(540, F + 20, 330, 90, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#a06a42'; ctx.beginPath(); ctx.ellipse(540, F + 6, 220, 46, 0, 0, 7); ctx.fill();
    if (t > tStr - 0.9) { S.stink(ctx, 230, 1100, t, { n: 2, h: 300 }); S.stink(ctx, 850, 1100, t, { n: 2, h: 300 }); }
    if (t > tStr) S.title(ctx, [{ s: 'PUUUH!', size: 170, color: '#b6f04a' }], 230, t - tStr);
  } },
  { start: tBen, draw(ctx, lt, t) {
    const bad = t > tBer; S.stage(ctx, bad ? '#7d9a3a' : '#ffd98a', bad ? '#5d7428' : '#c98a54');
    const near = easeOut(clamp((t - tBen) / (tBer - tBen)));
    S.root(ctx, lerp(900, 760, near), lerp(900, 830, near), 1.15, -0.5 + Math.sin(t * 8) * 0.05);
    const skin = C.skin; if (bad) C.skin = '#b9dc7a';
    person(ctx, 420 + (bad ? Math.sin(t * 60) * 7 : 0), 1530, { ...BEN, s: 2.0, t, expr: bad ? 'shock' : 'happy', look: 1, tilt: bad ? -0.14 : lerp(0, 0.12, near) });
    C.skin = skin; if (bad) { S.stink(ctx, 760, 700, t, { n: 3, h: 260 }); emoji(ctx, '💫', 250 + Math.sin(t * 5) * 40, 560, 110); emoji(ctx, '🤢', 560 + Math.cos(t * 5) * 30, 520, 120); }
    else S.stink(ctx, 800, 640, t, { n: 2, h: 130 });
  } },
  { start: tBel, draw(ctx, lt, t) {
    S.burst(ctx, t, '#d8434a', '#e25a5c', 900); const g = t > tBel2;
    S.horse(ctx, 520, 960, { s: 2.15, t, expr: 'angry', tilt: g ? 0.1 : 0, talk: g });
    if (g) bubble(ctx, 'Unverschämtheit!', 560, 470, t - tBel2, { size: 84, max: 900 });
  } },
  { start: tMia, draw(ctx, lt, t) {
    S.burst(ctx, t, '#bfe8dc', '#d4f2e9', 800);
    S.product(ctx, img, 690, 1300, 960, { k: Math.max(0.001, bounce(t, tMia - 0.05, 0.3)), rot: Math.sin(t * 3) * 0.015 });
    person(ctx, 230, 1420, { ...MIA, s: 1.35, t, expr: t > tBio ? 'happy' : 'smile', look: 0.8, armUp: 1.9 });
    [[tBio, 'Bio'], [tVeg, 'Vegan'], [t180, '180 Stück']].forEach(([q, s], i) => S.fact(ctx, s, i, t - q));
  } },
  { start: tW, draw(ctx, lt, t) {
    S.burst(ctx, t, '#ffb52e', '#ffc95c', 850); const c = t > tD;
    S.product(ctx, img, 560, 1130, 700, { rot: Math.sin(t * 4) * 0.02 });
    S.horse(ctx, 940, 850, { s: 0.9, t, expr: 'happy' }); person(ctx, 160, 1130, { ...BEN, s: 1.15, t, expr: 'happy', wave: true, flip: true });
  }, over(ctx, lt, t) {
    S.title(ctx, [{ s: 'Hast du das gewusst?', size: 92, bg: '#fff', color: OL }], 270, lt); if (t > tD) S.cart(ctx, t - tD); S.disclaimer(ctx, HINWEIS);
  }, subY: 1215 },
];
S.run({ scenes, chunks, duration, sfx, shakes: [tGer, tBer, tBel2] });
