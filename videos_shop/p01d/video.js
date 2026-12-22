// p01d – Hook „14.000-mal gekauft! Und Ben weiß nicht mal, was das ist.“ (Erklärung + Kaufdruck, Dreierpack −10 %)
import { W, H, OL, C, clamp, lerp, easeOut, bounce, box, circ, line, text, emoji, scaled, person, bubble } from '../../engine/chibi.js';
import * as S from '../../engine/shop.js';
import { img, CAP, HINWEIS } from '../p01/common.js';
const F = S.FLOOR, { BEN, MIA } = S;
const { at, chunks, duration } = await S.setup('videos_shop/p01d', { capMap: { ...CAP, vierzehntausend: '14.000', zehn: '10' }, tail: 1.3 });
const sfx = [], X = (t, type) => (sfx.push({ t, type }), t);
X(0, 'hit'); const tGek = X(at('gekauft'), 'coins'), tUB = at('Und'), tWas = X(at('was'), 'pop');
const tMia = at('Mia'), tSch = X(at('schnell'), 'whoosh'), tA = at('Aschwa'), tPfl = X(at('Pflanze'), 'pop'), tInd0 = at('Sie'), tInd = X(at('Indien'), 'ding'), tT0 = at('Und'), tTom = X(at('Tomate'), 'pop');
const tAy = at('In'), tWu = X(at('Wurzel'), 'pop'), tH = X(at('Hier'), 'magic'), f = [X(at('Bio'), 'ding'), X(at('vegan'), 'ding'), X(at('hundert'), 'ding')];
const tSei = at('Und'), tS2 = X(at('sei'), 'hit'), tDrei = at('Beim'), tZ = X(at('zehn'), 'coins'), tRen = X(at('Ben'), 'whoosh'), tSn = X(at('Schnapp'), 'hit'), tJ = X(at('Jetzt'), 'magic');
const scenes = [
  { start: 0, noSubs: true, draw(ctx, lt, t) {
    S.burst(ctx, t, '#ff3d5a', '#ff566f', 1000);
    for (let i = 0; i < 12; i++) emoji(ctx, '📦', 90 + (i % 6) * 180, 1680 - Math.floor(i / 6) * 120 + Math.abs(Math.sin(t * 7 + i)) * -20, 170);
    S.product(ctx, img, 760, 1560, 800, { rot: Math.sin(t * 5) * 0.025 });
    person(ctx, 270, 1620, { ...BEN, s: 1.6, t, expr: t > tUB ? 'wow' : 'shock', look: 1, tilt: t > tUB ? -0.12 : 0 });
  }, over(ctx, lt, t) {
    S.title(ctx, [{ s: '14.000×', size: 190, color: '#ffe14a' }, { s: 'GEKAUFT!', size: 124, color: '#fff' }], 210, t);
    if (t > tUB) S.title(ctx, [{ s: 'Aber WAS ist das?', size: 82, bg: '#fff', color: OL }], 668, t, { rot: 0.02 });
  } },
  { start: tMia, draw(ctx, lt, t) { S.stage(ctx, '#7a5ad8', '#5a3fb0');
    person(ctx, 560, 1700, { ...MIA, s: 2.3, t, expr: 'happy', talk: true, armUp: 1.9 }); },
    over(ctx, lt, t) { S.title(ctx, [{ s: 'Schnell erklärt ⚡', size: 100, bg: '#ffe14a', color: OL }], 250, lt); } },
  { start: tA, draw(ctx, lt, t) { S.stage(ctx, '#8fd0e8', '#8a5a38', 'rgba(255,255,255,0.3)');
    const up = easeOut(clamp(lt / 0.35)), ind = t > tInd0; circ(ctx, 900, 380, 95, '#ffe14a', 0);
    S.root(ctx, ind ? 330 : 540, lerp(1500, 860, up), 1.7, Math.sin(t * 3) * 0.06);
    ctx.fillStyle = '#8a5a38'; ctx.beginPath(); ctx.ellipse(ind ? 330 : 540, F + 20, 300, 90, 0, 0, 7); ctx.fill();
    if (ind) { scaled(ctx, 770, 800, bounce(t, tInd - 0.25, 0.3), () => { box(ctx, 590, 640, 360, 250, 14, '#fff'); box(ctx, 594, 644, 352, 80, 8, '#ff9933', 0); box(ctx, 594, 806, 352, 80, 8, '#138808', 0); circ(ctx, 770, 765, 34, null, 7); for (let i = 0; i < 12; i++) line(ctx, 770, 765, 770 + Math.cos(i * Math.PI / 6) * 30, 765 + Math.sin(i * Math.PI / 6) * 30, '#1a237e', 3); text(ctx, 'Indien', 770, 960, { size: 84, stroke: 20 }); }); }
  }, over(ctx, lt, t) { S.title(ctx, [{ s: 'ASHWAGANDHA', size: 128, color: '#ffe14a' }, { s: '= eine Pflanze', size: 84, bg: '#fff', color: OL, t0: tPfl - tA }], 210, lt, { rot: -0.02 }); } },
  { start: tT0, draw(ctx, lt, t) { S.burst(ctx, t, '#3fa35a', '#51b26b', 800);
    S.root(ctx, 290, 850, 1.45, Math.sin(t * 5) * 0.08); text(ctx, '+', 540, 860, { size: 190, stroke: 34 });
    scaled(ctx, 800, 860, bounce(t, tTom - 0.35, 0.3), () => emoji(ctx, '🍅', 800, 860 + Math.sin(t * 6) * 12, 340));
  }, over(ctx, lt) { S.title(ctx, [{ s: 'Eine Familie!', size: 118, bg: '#fff', color: OL }, { s: '(Nachtschattengewächse)', size: 56, bg: OL, color: '#fff' }], 230, lt); } },
  { start: tAy, draw(ctx, lt, t) { S.stage(ctx, '#f2a33c', '#b86a1e');
    person(ctx, 300, 1480, { hair: 'bald', mustache: true, mustacheColor: '#e6e6ea', shirt: '#fff3dc', pants: '#fff3dc', shoes: '#8a5a38', s: 1.65, t, expr: 'smile', look: 1, armUp: 1.5 });
    S.root(ctx, 780, 820, 1.7, Math.sin(t * 3) * 0.05); if (t > tWu) { ctx.save(); ctx.beginPath(); ctx.ellipse(780, 1020, 270, 230, 0, 0, 7); ctx.lineWidth = 18; ctx.strokeStyle = '#ff3b3b'; ctx.stroke(); ctx.restore(); text(ctx, 'Wurzel', 780, 548, { size: 92, stroke: 22, color: '#ffe14a' }); }
  }, over(ctx, lt) { S.title(ctx, [{ s: 'Ayurveda', size: 118, bg: '#fff', color: OL }, { s: 'traditionelle Lehre aus Indien', size: 54, bg: OL, color: '#fff' }], 215, lt); } },
  { start: tH, draw(ctx, lt, t) { S.burst(ctx, t, '#bfe8dc', '#d4f2e9', 800);
    S.product(ctx, img, 690, 1300, 960, { k: bounce(t, tH - 0.05, 0.3), rot: Math.sin(t * 3) * 0.015 }); person(ctx, 230, 1420, { ...MIA, s: 1.35, t, expr: 'happy', look: 0.8, armUp: 1.9 });
    ['Bio', 'Vegan', '180 Stück'].forEach((s, i) => S.fact(ctx, s, i, t - f[i])); } },
  { start: tSei, draw(ctx, lt, t) { S.burst(ctx, t * 5, '#ff3d1f', '#ff6a2a', 1000);
    person(ctx, 540, 1720, { ...MIA, s: 2.2, t, expr: 'wow', talk: true, wave: true }); },
    over(ctx, lt, t) { if (t > tS2 - 0.05) S.title(ctx, [{ s: 'SEI SCHNELL!', size: 160, color: '#ffe14a' }], 240, 1); } },
  { start: tDrei, draw(ctx, lt, t) { S.burst(ctx, t, '#0b7a8c', '#12899c', 900);
    [[250, 1240, 0.1], [830, 1240, 0.2], [540, 1310, 0]].forEach(([x, y, d]) => S.product(ctx, img, x, y, 640, { k: bounce(lt, d, 0.28) }));
    if (t > tZ - 0.05) { const k = bounce(t, tZ - 0.05, 0.25) * (1 + Math.sin(t * 10) * 0.03); ctx.save(); ctx.translate(800, 610); ctx.rotate(0.12); ctx.scale(k, k); circ(ctx, 0, 0, 175, '#ff2d55', 12); text(ctx, '−10 %', 0, 6, { size: 120 }); ctx.restore(); }
  }, over(ctx, lt) { S.title(ctx, [{ s: '3 Dosen im Set', size: 104, bg: '#ffe14a', color: OL }], 230, lt); } },
  { start: tRen, draw(ctx, lt, t) { S.stage(ctx, '#ffc93c', '#e09a1c'); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 14; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = 1100 - (t * 2600 + i * 331) % 1500; line(ctx, x, 480 + i * 120, x + 240, 480 + i * 120, 'rgba(255,255,255,0.7)', 14); } ctx.restore();
    const x = lerp(260, 420, clamp(lt / 1)); person(ctx, x, 1500, { ...BEN, s: 1.7, t: t * 2.4, hop: true, expr: 'happy', tilt: 0.15, armUp: 1.5, look: 1 });
    // Einkaufswagen mit Dosen
    const cx = x + 400, cy = 1290 + Math.sin(t * 30) * 5; S.product(ctx, img, cx - 60, cy - 60, 330, { glow: false }); S.product(ctx, img, cx + 90, cy - 50, 330, { glow: false }); ctx.beginPath(); ctx.moveTo(cx - 220, cy - 190); ctx.lineTo(cx - 160, cy - 190); ctx.lineTo(cx - 120, cy + 40); ctx.lineTo(cx + 170, cy + 40); ctx.lineTo(cx + 215, cy - 130); ctx.lineTo(cx - 146, cy - 130); ctx.lineWidth = 18; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.stroke(); for (const d of [-80, 130]) circ(ctx, cx + d, cy + 95, 34, '#fff', 14); } },
  { start: tSn, draw(ctx, lt, t) { S.burst(ctx, t * 2, '#ffb52e', '#ffc95c', 850); S.product(ctx, img, 560, 1130, 720, { rot: Math.sin(t * 9) * 0.03 });
    person(ctx, 150, 1130, { ...BEN, s: 1.12, t, hop: true, expr: 'happy' }); person(ctx, 930, 1130, { ...MIA, s: 1.12, t, expr: 'happy', wave: true });
  }, over(ctx, lt, t) { S.title(ctx, [{ s: 'SCHNAPP SIE DIR!', size: 118, color: '#ff3b3b' }], 215, 1); if (t > tJ - 0.05) S.cart(ctx, t - tJ + 0.05); S.disclaimer(ctx, HINWEIS); }, subY: 1215 },
];
S.run({ scenes, chunks, duration, sfx, shakes: [0, tS2, tZ, tSn] });
