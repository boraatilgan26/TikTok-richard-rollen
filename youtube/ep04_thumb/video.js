// Thumbnail Folge 4 – Immobilien nach 10 Jahren steuerfrei (Still bei t = 0.5)
import { setup, GOLD, GREEN, WHITE, x, text, stamp, coin } from '/engine/core.js';
import { actor } from '/engine/characters.js';
import { SETS, house, calendar } from '/engine/sets.js';
const r = actor('richard', { x: 1330, y: 1640, s: 2.3, keys: [[0, { expr: 'smug', look: -0.5, tilt: -0.03 }]] });
setup({
  words: [{ w: '', s: 99, e: 99 }], mouth: [], chapters: [], duration: 1, scenes: [{
    start: 0, noCaption: true,
    stage: t => { SETS.stage(t, { gx: 1500, a: 0.32 }); house(1720, 800, 2.0); calendar(1760, 220, 1.0, '10 J.'); for (const [a, b, rr, k] of [[1000, 160, 26, 0.3], [1080, 280, 20, 1.2], [1560, 420, 24, 0.7]]) coin(a, b, rr, k); r.draw(t); },
    ui: t => {
      text('0 € STEUER', 540, 270, { size: 160, color: GREEN, weight: 900, glow: 0.7, stroke: 14 });
      text('AUF 150.000 €', 540, 450, { size: 120, color: WHITE, weight: 900, glow: 0.3, stroke: 14 });
      stamp('IMMOBILIEN-TRICK', 540, 670, { size: 76, rot: -0.06, color: GOLD });
    },
  }],
});
