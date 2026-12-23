// The mockingbird, cut out in five poses, all facing left, and three drawn notes.
import { Painter, rng, fill, stroke, blob, poly } from './painter.js';

const GRAY = '#94a4ab', SLATE = '#70808a', DARK = '#36424a', PALE = '#e6dfd0', BILL = '#2c3438', LEG = '#6a625b';
/** Turns points around a center, in degrees. */
const turned = (deg, [cx, cy]) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return (pts) => pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };

/** The head around the eye. `open` is how far the bill opens. */
function head(p, at, open) {
  const cap = at([[163, 156], [178, 124], [214, 108], [254, 118], [284, 152], [300, 196], [262, 196], [232, 170], [196, 158]]);
  p.wash(GRAY, (c) => fill(c, cap), { k: 0.95, warp: 3, edge: 0.6, bloom: 1.1 });
  p.wash(SLATE, (c) => fill(c, at([[168, 146], [182, 124], [214, 110], [252, 120], [270, 140], [224, 132], [188, 142]])), { k: 0.5, soft: 4, warp: 3, layer: 2 });
  // A pale brow over a dark line through the eye.
  p.lift((c) => stroke(c, at([[170, 148], [200, 138], [238, 144], [268, 160]]), 6, 5, 0.5), { k: 0.9, warp: 1.5 });
  p.wash(DARK, (c) => stroke(c, at([[160, 163], [186, 158], [206, 156], [240, 164], [262, 174]]), 6, 3, 0.7), { k: 0.85, warp: 1, layer: 2 });
  const [[x, y]] = at([[205, 155]]);
  p.lift((c) => { c.beginPath(); c.arc(x, y, 12.5, 0, 7); c.fill(); }, { k: 1, warp: 0 }); p.wash('#c9963c', (c) => { c.beginPath(); c.arc(x, y, 11.5, 0, 7); c.fill(); }, { k: 1, warp: 0.5, grain: 0.1, bloom: 0, layer: 2 });
  p.wash('#10181b', (c) => { c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }, { k: 1.6, warp: 0.5, grain: 0, bloom: 0, layer: 2 }); p.lift((c) => { c.beginPath(); c.arc(x - 3, y - 3.5, 2.8, 0, 7); c.fill(); }, { k: 1, warp: 0 });
  const [up, low] = bill(at, open); if (open) p.wash('#c4573c', (c) => poly(c, gape(at, open)), { k: 0.9, warp: 0.5, edge: 0.3 });
  p.wash(BILL, (c) => { fill(c, up); fill(c, low); }, { k: 0.85, warp: 1.2, edge: 0.6, edgeW: 4, layer: 2 });
  p.pencil(cap.slice(0, 6), { alpha: 0.6, loose: 1.2, seed: 2 }); p.pencil(up, { alpha: 0.6, loose: 0.5, seed: 4 });
}
/** Slim, and bent down a little at the tip. */
const bill = (at, open) => [turned(open * 0.55, [166, 160])(at0.up), turned(-open * 0.75, [166, 170])(at0.low)].map(at);
/** The inside of the open bill. */
const gape = (at, open) => at([[174, 156], ...turned(open * 0.55, [166, 160])([[128, 166]]), [146, 168], ...turned(-open * 0.75, [166, 170])([[132, 172]]), [174, 176]]);
const at0 = { up: [[172, 146], [136, 150], [104, 162], [90, 176], [112, 172], [142, 169], [172, 168]], low: [[172, 167], [140, 168], [106, 174], [138, 179], [172, 181]] };

function perch({ tilt = 0, open = 0, chest = 0 } = {}) {
  const p = new Painter(640, 640, 30), q = rng(7), at = turned(tilt, [246, 206]);
  const skull = at([[162, 164], [178, 124], [214, 108], [254, 118], [286, 152], [304, 206], [250, 246], [196, 226], [168, 196]]);
  const body = [[204, 178], [262, 148], [300, 176], [346, 224], [402, 292], [440, 356], [452, 404], [414, 432], [348, 444], [284, 428], [226, 382], [190 - chest, 318], [180 - chest * 1.4, 258], [186 - chest * 0.6, 214]];
  const wing = [[290, 226], [334, 208], [388, 256], [436, 322], [484, 396], [518, 456], [494, 456], [430, 426], [358, 376], [304, 304]], tail = [[414, 376], [452, 380], [528, 466], [608, 572], [600, 598], [572, 602], [488, 506], [414, 430]];
  const legs = (c, more = 0) => { for (const [x, d] of [[318, -8], [362, -6]]) { stroke(c, [[x, 430], [x + d * 0.2 + 6, 462], [x + d, 502]], 9 + more, 6 + more, 0); for (const [dx, dy] of [[-34, 9], [-22, 15], [-6, 16], [20, 10]]) stroke(c, [[x + d, 499], [x + d + dx * 0.6, 499 + dy * 0.35], [x + d + dx, 499 + dy]], 6 + more, 3.5 + more, 0.3); } };
  p.cover((c) => { fill(c, body); fill(c, skull); fill(c, wing); fill(c, tail); legs(c); for (const b of bill(at, open)) fill(c, b); if (open) poly(c, gape(at, open)); });
  // The long tail, dark with pale outer feathers.
  p.wash(DARK, (c) => fill(c, tail), { k: 0.75, warp: 3, edge: 0.6, bloom: 1.1 }); p.lift((c) => stroke(c, [[424, 424], [492, 500], [580, 598]], 9, 14, 0.2), { k: 0.95, warp: 1.5 }); p.wash(DARK, (c) => { stroke(c, [[444, 396], [520, 480], [596, 584]], 3, 5, 0.3); }, { k: 0.8, warp: 2, layer: 2 });
  // Pale underneath, with a soft shadow along the belly.
  p.wash(PALE, (c) => fill(c, body), { k: 0.9, warp: 4, edge: 0.5, bloom: 1.2 });
  p.wash('#a8a79c', (c) => fill(c, [[236, 372], [310, 402], [400, 400], [440, 400], [410, 434], [348, 446], [284, 430], [228, 386]]), { k: 0.6, soft: 11, warp: 8, edge: 0.1 }); p.wash('#a7b1b1', (c) => fill(c, [[186, 230], [214, 236], [232, 290], [214, 336], [190, 310]]), { k: 0.35, soft: 14, warp: 8, edge: 0 });
  p.wash(GRAY, (c) => fill(c, [[258, 146], [300, 174], [346, 224], [402, 292], [440, 356], [456, 410], [420, 392], [366, 300], [300, 236], [262, 200]]), { k: 0.95, warp: 3, edge: 0.5, bloom: 1.1 });
  p.lift((c) => fill(c, wing), { k: 0.75, warp: 2 }); p.wash(SLATE, (c) => fill(c, wing), { k: 0.95, warp: 3, edge: 0.65, bloom: 1.2 });
  p.wash(DARK, (c) => { fill(c, [[352, 338], [400, 356], [456, 404], [518, 458], [494, 458], [430, 428], [362, 378]]); stroke(c, [[330, 262], [384, 318], [440, 386]], 3, 8, 0.5); stroke(c, [[352, 250], [408, 310], [466, 388]], 3, 8, 0.5); }, { k: 0.75, soft: 1.2, warp: 3, edge: 0.5, layer: 2 });
  // The white patch, and two thin bars above it.
  p.lift((c) => { fill(c, [[372, 348], [398, 342], [440, 382], [452, 404], [424, 402], [386, 376]]); stroke(c, [[312, 288], [344, 286], [376, 270]], 6, 5, 0.5); stroke(c, [[336, 330], [368, 322], [404, 300]], 7, 5, 0.5); }, { k: 0.97, warp: 2 });
  p.lift((c) => fill(c, skull), { k: 0.75, warp: 2, soft: 3 }); p.wash(PALE, (c) => fill(c, at([[170, 176], [204, 168], [262, 184], [280, 214], [244, 250], [200, 232], [174, 204]])), { k: 0.6, soft: 4, warp: 3, edge: 0.1 }); head(p, at, open);
  p.wash(LEG, (c) => legs(c), { k: 1, warp: 1, layer: 2 });
  const l = { alpha: 0.6, loose: 1.3 }; p.pencil(at([[164, 176], [172, 202], [188, 224]]), { ...l, seed: 9, alpha: 0.45 }); p.pencil(body.slice(1, 6), { ...l, seed: 3 }); p.pencil(body.slice(6).concat([body[0]]).slice(0, 8), { ...l, seed: 5, alpha: 0.45 }); p.pencil(wing, { ...l, closed: true, seed: 6 }); p.pencil(tail.slice(1), { ...l, seed: 7 }); p.pencil([[336, 300], [398, 368], [470, 430]], { ...l, seed: 8, alpha: 0.4 });
  for (let i = 0; i < 9; i++) { const x = 206 + q() * 66 - chest * 0.4, y = 276 + q() * 104; p.pencil([[x, y], [x + 5, y + 9], [x + 12, y + 15]], { seed: 40 + i, alpha: 0.28, passes: 1, loose: 0.6, width: 1.3 }); }
  return p;
}

/** Stretched for flight, with the white patches showing. */
function fly(up) {
  const p = new Painter(760, 700, 30), y0 = 350, at = (pts) => pts.map(([x, y]) => [x - 12, y + y0 - 166]);
  const body = [[150, y0 - 14], [172, y0 - 44], [212, y0 - 58], [256, y0 - 48], [330, y0 - 46], [410, y0 - 30], [490, y0 - 8], [500, y0 + 14], [420, y0 + 38], [326, y0 + 52], [240, y0 + 44], [182, y0 + 24]];
  const tail = [[470, y0 - 14], [600, y0 - 24], [730, y0 - 34], [742, y0 - 8], [732, y0 + 22], [600, y0 + 20], [470, y0 + 18]];
  const near = up ? [[262, y0 - 26], [270, y0 - 130], [330, y0 - 236], [430, y0 - 316], [474, y0 - 318], [486, y0 - 262], [470, y0 - 170], [438, y0 - 86], [396, y0 - 14], [320, y0 + 6]] : [[262, y0 - 22], [330, y0 - 34], [404, y0 - 18], [448, y0 + 72], [474, y0 + 176], [476, y0 + 280], [446, y0 + 316], [398, y0 + 280], [326, y0 + 180], [276, y0 + 84]];
  const far = near.map(([x, y]) => [x - 42 + (x - 262) * -0.1, y0 + (y - y0) * 0.9 - (up ? 8 : 0)]), side = up ? -1 : 1;
  /** A white patch across the middle of a wing. */
  const patch = (dx, k) => [[318, 150], [352, 118], [420, 112], [462, 134], [458, 176], [404, 178], [350, 186]].map(([x, y]) => [x + dx, y0 + y * side * k]);
  p.cover((c) => { fill(c, body); fill(c, tail); fill(c, near); fill(c, far); for (const b of bill(at, 0)) fill(c, b); });
  p.wash('#7d8b92', (c) => fill(c, far), { k: 0.95, warp: 4, edge: 0.6, bloom: 1.1 }); p.lift((c) => fill(c, patch(-66, 0.9)), { k: 0.9, warp: 2 }); p.lift((c) => { fill(c, body); fill(c, near); }, { k: 1, warp: 3 });
  p.wash(DARK, (c) => fill(c, tail), { k: 0.75, warp: 3, edge: 0.6, bloom: 1.1 }); p.lift((c) => { stroke(c, [[560, y0 - 20], [650, y0 - 27], [736, y0 - 30]], 5, 11, 0.2); stroke(c, [[560, y0 + 19], [650, y0 + 19], [736, y0 + 18]], 5, 11, 0.2); }, { k: 0.95, warp: 1.5 });
  p.wash(PALE, (c) => fill(c, body), { k: 0.9, warp: 3, edge: 0.55, bloom: 1.2 }); p.wash('#a8a79c', (c) => fill(c, [[200, y0 + 26], [320, y0 + 28], [440, y0 + 16], [420, y0 + 40], [326, y0 + 54], [240, y0 + 46]]), { k: 0.6, soft: 7, warp: 5, edge: 0.1 });
  p.wash(GRAY, (c) => fill(c, [[250, y0 - 50], [330, y0 - 46], [410, y0 - 30], [496, y0 - 8], [490, y0 + 8], [400, y0 + 2], [300, y0 - 12], [240, y0 - 16]]), { k: 0.95, warp: 3, edge: 0.4 });
  p.lift((c) => fill(c, near), { k: 0.9, warp: 2 }); p.wash(SLATE, (c) => fill(c, near), { k: 0.95, warp: 3, edge: 0.65, bloom: 1.2 });
  p.wash(DARK, (c) => { const tips = up ? [[430, -316], [474, -318], [486, -262], [476, -200]] : [[476, 240], [474, 300], [446, 316], [404, 286]]; for (const [x, y] of tips) stroke(c, [[(x + 330) / 2 + 24, y0 + y * 0.56], [x - 6, y0 + y * 0.78], [x - 4, y0 + y * 0.97]], 8, 22, 0.3); fill(c, near.map(([x, y]) => [320 + (x - 320) * 0.5, y0 - 10 + (y - y0 + 10) * 0.3])); }, { k: 0.6, soft: 2, warp: 4, edge: 0.5, layer: 2 });
  p.lift((c) => fill(c, patch(0, 1)), { k: 0.97, warp: 2 }); p.lift((c) => fill(c, at([[166, 176], [204, 170], [256, 178], [250, 214], [204, 216], [176, 200]])), { k: 0.5, warp: 2, soft: 3 }); head(p, at, 0);
  const l = { alpha: 0.55, loose: 1.6 }; p.pencil(body.slice(3, 7), { ...l, seed: 2 }); p.pencil(body.slice(7).concat([body[0]]), { ...l, seed: 3 }); p.pencil(near, { ...l, closed: true, seed: 5 }); p.pencil(tail, { ...l, seed: 6 }); p.pencil(far.slice(1, 8), { ...l, seed: 7, alpha: 0.4 }); p.pencil(patch(0, 1), { ...l, seed: 8, alpha: 0.3, passes: 1 });
  return p;
}

/** One eighth note, two eighths joined, one quarter note. */
function notes() {
  const p = new Painter(540, 200, 20), q = rng(4), dot = (c, x, y) => blob(c, x, y, 25, 18, q, 0.06, -0.4), INK = '#1c4f5c';
  const draw = (c) => { dot(c, 74, 150); stroke(c, [[95, 146], [97, 90], [97, 32]], 9, 8, 0); stroke(c, [[97, 34], [116, 62], [138, 84], [130, 118]], 17, 4, 0.2); dot(c, 226, 156); dot(c, 318, 142); stroke(c, [[247, 152], [248, 96], [248, 48]], 9, 8, 0); stroke(c, [[339, 138], [340, 84], [340, 32]], 9, 8, 0); stroke(c, [[245, 50], [294, 42], [343, 34]], 21, 21, 0); dot(c, 440, 150); stroke(c, [[461, 146], [463, 90], [463, 30]], 9, 8, 0); };
  p.cover(draw); p.wash(INK, draw, { k: 0.95, warp: 1.6, edge: 0.6, edgeW: 4, bloom: 1.4 }); return p;
}
export const ghostwriter = () => ({ perch: perch(), tilt: perch({ tilt: -17 }), sing: perch({ tilt: 20, open: 24, chest: 9 }), up: fly(true), down: fly(false), notes: notes() });
