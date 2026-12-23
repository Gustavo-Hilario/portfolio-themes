// The kingfisher, cut out in four poses, all facing left.
import { Painter, rng, fill, stroke, blob } from './painter.js';

const BLUE = '#2b86ad', DEEP = '#15506f', BRIGHT = '#5cc3d6', RUST = '#dd8236', RUST2 = '#a9521f', BILL = '#2c3438';
const head = (p, x, y, r) => {
  // Drawn around the eye at x, y.
  p.wash(RUST, (c) => fill(c, [[x + 12, y + 2], [x + 52, y - 4], [x + 82, y + 16], [x + 66, y + 38], [x + 22, y + 26]]), { k: 0.95, warp: 3, edge: 0.6 });
  p.wash('#1f2a2e', (c) => stroke(c, [[x - 40, y + 5], [x - 18, y + 2], [x, y]], 7, 5, 0.1), { k: 0.8, warp: 1, layer: 2 });
  p.wash('#10181b', (c) => { c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); }, { k: 1.6, warp: 0.5, grain: 0, bloom: 0, layer: 2 });
  p.lift((c) => { c.beginPath(); c.arc(x - 3.5, y - 4, 3.2, 0, 7); c.fill(); }, { k: 1, warp: 0 });
};
const specks = (p, list, k = 0.6) => p.lift((c) => list.forEach(([x, y, s]) => { c.beginPath(); c.ellipse(x, y, s, s * 0.7, 0.6, 0, 7); c.fill(); }), { k, soft: 0.6, warp: 1.5 });

function perch() {
  const p = new Painter(600, 640, 30), q = rng(3);
  const body = [[178, 172], [204, 128], [258, 104], [318, 124], [356, 186], [398, 262], [434, 350], [452, 432], [420, 462], [366, 480], [296, 462], [228, 408], [188, 338], [172, 270], [176, 224]];
  const bill = [[186, 178], [120, 190], [28, 214], [110, 214], [182, 212]], tail = [[418, 408], [456, 420], [486, 520], [470, 574], [436, 566], [412, 474]];
  const wing = [[300, 236], [356, 214], [404, 288], [440, 382], [458, 470], [436, 494], [388, 436], [332, 366], [296, 296]];
  const feet = (c, more = 0) => { for (const x of [322, 364]) { stroke(c, [[x, 464], [x - 2, 486], [x - 6, 500]], 10 + more, 8 + more, 0); for (const [dx, dy] of [[-32, 9], [-20, 15], [-4, 17]]) stroke(c, [[x - 6, 497], [x - 6 + dx * 0.6, 497 + dy * 0.35], [x - 6 + dx, 497 + dy]], 8 + more, 4 + more, 0.3); } };
  p.cover((c) => { fill(c, body); fill(c, bill); fill(c, tail); fill(c, wing); feet(c); });
  p.wash(DEEP, (c) => fill(c, tail), { k: 0.9, warp: 4, edge: 0.6 });
  p.wash(RUST, (c) => fill(c, [[196, 262], [240, 250], [300, 270], [350, 380], [420, 452], [366, 480], [296, 462], [228, 408], [186, 334]]), { k: 0.95, warp: 5, edge: 0.55, bloom: 1.2 });
  p.wash(RUST2, (c) => fill(c, [[262, 372], [330, 400], [410, 460], [366, 482], [296, 464], [230, 410]]), { k: 0.55, soft: 11, warp: 8, edge: 0.1, layer: 2 });
  p.wash(BLUE, (c) => fill(c, [[176, 178], [204, 128], [258, 104], [318, 124], [352, 180], [330, 208], [292, 172], [246, 160], [212, 170]]), { k: 0.95, warp: 3, edge: 0.6, bloom: 1.1 });
  p.wash(BRIGHT, (c) => fill(c, [[326, 170], [356, 186], [398, 262], [440, 380], [452, 440], [420, 400], [372, 290], [330, 224]]), { k: 0.9, warp: 3, edge: 0.4 });
  p.wash(BLUE, (c) => fill(c, wing), { k: 1, warp: 3, edge: 0.65, bloom: 1.2 });
  p.wash(DEEP, (c) => { fill(c, [[318, 330], [360, 350], [420, 430], [456, 474], [434, 494], [384, 436]]); for (const o of [0, 26, 52]) stroke(c, [[318 + o * 0.7, 262 + o * 1.2], [368 + o * 0.6, 330 + o], [416 + o * 0.5, 410 + o * 0.8]], 3, 9, 0.6); }, { k: 0.75, soft: 1.5, warp: 3, edge: 0.5, layer: 2 });
  p.wash(DEEP, (c) => fill(c, [[180, 172], [214, 132], [262, 112], [312, 130], [276, 140], [226, 152]]), { k: 0.45, soft: 5, warp: 3, layer: 2 });
  p.lift((c) => fill(c, [[176, 218], [216, 216], [262, 232], [236, 258], [190, 266]]), { k: 0.9, warp: 2 }); p.lift((c) => blob(c, 324, 212, 24, 13, q, 0.1, 0.7), { k: 0.95, warp: 2 });
  head(p, 226, 186);
  p.wash(BILL, (c) => fill(c, bill), { k: 0.75, warp: 1.5, edge: 0.6, edgeW: 4, layer: 2 }); p.wash('#c0562a', (c) => stroke(c, [[182, 209], [140, 210], [96, 212]], 6, 1), { k: 0.8, warp: 1 });
  p.wash('#cf5a33', (c) => feet(c), { k: 1, warp: 1, layer: 2 });
  specks(p, Array.from({ length: 26 }, () => [206 + q() * 120, 118 + q() * 40, 2 + q() * 2])); specks(p, Array.from({ length: 16 }, (_, i) => [318 + i * 6 + q() * 16, 250 + i * 9 + q() * 26, 2.4 + q() * 2.2]));
  const l = { alpha: 0.6, loose: 1.3 }; p.pencil(body.slice(0, 9), { ...l, seed: 2 }); p.pencil(body.slice(8), { ...l, seed: 3, alpha: 0.45 }); p.pencil([bill[0], bill[1], bill[2], bill[3], bill[4]], { ...l, seed: 4, loose: 0.6 }); p.pencil(wing, { ...l, closed: true, seed: 5 }); p.pencil(tail, { ...l, seed: 6 }); p.pencil([[330, 300], [386, 380], [436, 474]], { ...l, seed: 7, alpha: 0.4 });
  return p;
}
/** Body stretched for flight. `wing` says which way the wings are. */
function fly(wing) {
  const p = new Painter(760, 700, 30), q = rng(5), y0 = 350;
  const body = [[176, y0 - 26], [214, y0 - 58], [276, y0 - 66], [370, y0 - 50], [470, y0 - 26], [560, y0 - 4], [560, y0 + 18], [470, y0 + 44], [360, y0 + 58], [256, y0 + 44], [192, y0 + 16]];
  const bill = [[188, y0 - 24], [120, y0 - 12], [24, y0 + 10], [112, y0 + 8], [186, y0 + 10]], tail = [[530, y0 - 12], [660, y0 - 14], [684, y0 + 8], [662, y0 + 32], [530, y0 + 26]];
  const near = { up: [[286, y0 - 30], [300, y0 - 150], [372, y0 - 262], [470, y0 - 322], [500, y0 - 280], [494, y0 - 190], [470, y0 - 100], [430, y0 - 24], [350, y0 + 6]], down: [[288, y0 - 24], [350, y0 - 36], [430, y0 - 20], [476, y0 + 70], [496, y0 + 180], [470, y0 + 300], [430, y0 + 292], [354, y0 + 200], [300, y0 + 90]], back: [[284, y0 - 30], [370, y0 - 60], [500, y0 - 56], [640, y0 - 78], [668, y0 - 62], [600, y0 - 14], [480, y0 + 14], [350, y0 + 18]] }[wing];
  const far = wing === 'back' ? null : near.map(([x, y]) => [x - 44 + (x - 286) * -0.12, y0 + (y - y0) * 0.9 - (wing === 'up' ? 10 : 0)]);
  p.cover((c) => { fill(c, body); fill(c, bill); fill(c, tail); fill(c, near); if (far) fill(c, far); });
  if (far) { p.wash('#4d93ab', (c) => fill(c, far), { k: 0.9, warp: 5, edge: 0.6, bloom: 1.1 }); p.lift((c) => { fill(c, body); fill(c, near); }, { k: 1, warp: 3 }); }
  p.wash(DEEP, (c) => fill(c, tail), { k: 0.85, warp: 4, edge: 0.6 });
  p.wash(RUST, (c) => fill(c, [[196, y0 + 14], [280, y0 + 2], [420, y0 + 8], [540, y0 + 14], [470, y0 + 46], [360, y0 + 60], [256, y0 + 46]]), { k: 0.95, warp: 4, edge: 0.6, bloom: 1.2 });
  p.wash(BLUE, (c) => fill(c, [[178, y0 - 26], [214, y0 - 58], [276, y0 - 66], [330, y0 - 58], [330, y0 - 30], [270, y0 - 34], [214, y0 - 30]]), { k: 0.95, warp: 3, edge: 0.6 });
  p.wash(BRIGHT, (c) => fill(c, [[310, y0 - 62], [370, y0 - 50], [470, y0 - 26], [570, y0 - 2], [470, y0 + 6], [330, y0 - 22]]), { k: 0.9, warp: 3, edge: 0.4 });
  p.lift((c) => fill(c, near), { k: 0.9, warp: 2 }); p.wash(BLUE, (c) => fill(c, near), { k: 1, warp: 3, edge: 0.65, bloom: 1.2 });
  p.wash(DEEP, (c) => { const root = [330, y0 - 14]; for (const i of [3, 4, 5, 6]) stroke(c, [root, [(root[0] + near[i][0]) / 2 + 10, (root[1] + near[i][1]) / 2], near[i]], 4, 26, 0.3); }, { k: 0.7, soft: 2, warp: 5, edge: 0.5, layer: 2 });
  p.lift((c) => fill(c, [[190, y0 + 8], [236, y0 + 2], [262, y0 + 20], [230, y0 + 34]]), { k: 0.9, warp: 2 }); head(p, 232, y0 - 22);
  p.wash(BILL, (c) => fill(c, bill), { k: 0.75, warp: 1.5, edge: 0.6, edgeW: 4, layer: 2 }); specks(p, Array.from({ length: 18 }, () => [216 + q() * 100, y0 - 58 + q() * 22, 2 + q() * 1.8]));
  const l = { alpha: 0.55, loose: 1.6 }; p.pencil(body.slice(0, 6), { ...l, seed: 2 }); p.pencil(body.slice(6), { ...l, seed: 3 }); p.pencil(bill, { ...l, seed: 4, loose: 0.6 }); p.pencil(near, { ...l, closed: true, seed: 5 }); p.pencil(tail, { ...l, seed: 6 }); if (far) p.pencil(far.slice(1, 7), { ...l, seed: 7, alpha: 0.4 });
  return p;
}
export const bird = () => ({ perch: perch(), up: fly('up'), down: fly('down'), dive: fly('back') });
