// Thumbnail Folge 2 – Wirecard (Still bei t = 0.5)
import { setup, W, H, GOLD, RED, WHITE, x, text, stamp, neon } from '/engine/core.js';
import { actor } from '/engine/characters.js';
import { SETS, chartLine } from '/engine/sets.js';
const r = actor('richard', { x: 1330, y: 1640, s: 2.3, keys: [[0, { expr: 'shock', look: -0.5, tilt: 0.03 }]] });
const m = actor('shadow', { x: 1790, y: 1010, s: 0.72, keys: [[0, { expr: 'serious', look: -0.6 }]] });
setup({
  words: [{ w: '', s: 99, e: 99 }], mouth: [], chapters: [], duration: 1, scenes: [{
    start: 0, noCaption: true,
    stage: t => { SETS.stage(t, { gx: 1350, a: 0.3, glow: RED }); x.save(); x.globalAlpha = 0.55; chartLine(980, 520, 880, 420, [0.95, 0.97, 0.9, 0.35, 0.12, 0.02], RED, 1, 10); x.restore(); m.draw(t); r.draw(t); },
    ui: t => {
      text('1,9 MRD. €', 520, 300, { size: 168, color: GOLD, weight: 900, glow: 0.75, stroke: 14 });
      text('EINFACH WEG?', 520, 520, { size: 112, color: WHITE, weight: 900, glow: 0.3, stroke: 14 });
      stamp('WIRECARD', 520, 750, { size: 92, rot: -0.06 });
    },
  }],
});
