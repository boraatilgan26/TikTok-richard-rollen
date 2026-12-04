// Thumbnail Folge 3 – Familienstiftung (Still bei t = 0.5)
import { setup, W, H, FLOOR, GOLD, RED, WHITE, x, text, stamp, neon, coin } from '/engine/core.js';
import { actor } from '/engine/characters.js';
import { SETS } from '/engine/sets.js';
function foundation(cx, fy, s = 1, color = GOLD) {
  x.save(); x.translate(cx, fy); x.scale(s, s);
  x.fillStyle = 'rgba(245,200,75,0.08)'; x.fillRect(-220, -330, 440, 330);
  const P = [[[-260, -330], [0, -460], [260, -330], [-260, -330]], [[-250, 0], [250, 0]]];
  for (let i = 0; i < 5; i++) { const px = -180 + i * 90; P.push([[px - 18, -310], [px - 18, -10]], [[px + 18, -310], [px + 18, -10]]); }
  neon(P, color, 6); text('STIFTUNG', 0, -375, { size: 34, color, weight: 900, glow: 0.4, spacing: 4 });
  x.restore();
}
const r = actor('richard', { x: 1330, y: 1640, s: 2.3, keys: [[0, { expr: 'smug', look: -0.5, tilt: -0.03 }]] });
setup({
  words: [{ w: '', s: 99, e: 99 }], mouth: [], chapters: [], duration: 1, scenes: [{
    start: 0, noCaption: true,
    stage: t => { SETS.stage(t, { gx: 1500, a: 0.32 }); foundation(1700, 760, 0.85); for (const [a, b, rr, k] of [[1000, 160, 26, 0.3], [1080, 280, 20, 1.2], [1560, 120, 24, 0.7]]) coin(a, b, rr, k); r.draw(t); },
    ui: t => {
      text('VERMÖGEN', 520, 260, { size: 150, color: GOLD, weight: 900, glow: 0.7, stroke: 14 });
      text('FÜR IMMER', 520, 450, { size: 140, color: WHITE, weight: 900, glow: 0.3, stroke: 14 });
      stamp('WIE BEI ALDI', 520, 680, { size: 76, rot: -0.06 });
    },
  }],
});
