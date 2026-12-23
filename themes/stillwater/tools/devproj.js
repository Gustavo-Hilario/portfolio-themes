// The otter, cut out in four poses: floating on its back, looking up, diving and swimming low.
// The water line is at the same height in every picture, so one pose can turn into the next.
import { Painter, rng, fill, stroke } from './painter.js';

const FUR = '#93602f', DARK = '#54331f', PALE = '#e6cb9c', NOSE = '#2b2422', LINE = 420;
const dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
/** Short pencil hairs, all lying the same way. */
const hairs = (p, list, seed, a = 0.3) => list.forEach(([x, y, dx, dy], i) => p.pencil([[x, y], [x + dx * 0.5, y + dy * 0.5 + 1], [x + dx, y + dy]], { seed: seed + i, alpha: a, passes: 1, loose: 0.6, width: 1.3 }));
/** Water that closes around it: broken lines, darker near the body. */
function ripples(p, list) {
  p.cover((c) => list.forEach(([x, y, l, w]) => stroke(c, [[x - l, y + 1], [x - l * 0.3, y - 2], [x + l * 0.35, y + 2], [x + l, y]], 1.5, 1.5, w)));
  p.wash('#4f8f9d', (c) => list.forEach(([x, y, l, w]) => stroke(c, [[x - l, y + 1], [x - l * 0.3, y - 2], [x + l * 0.35, y + 2], [x + l, y]], 1.5, 1.5, w)), { k: 0.9, warp: 3, edge: 0.6, layer: 2 });
}
/** The face, turned a little to the left. `x` and `y` are the middle of the head. */
function face(p, x, y, s = 1) {
  const at = (pts) => pts.map(([a, b]) => [x + a * s, y + b * s]), skull = at([[-80, 10], [-74, -24], [-48, -50], [-8, -60], [34, -54], [64, -30], [76, 8], [66, 42], [30, 62], [-34, 62], [-70, 44]]), ears = [at([[-66, -22], [-82, -34], [-78, -50], [-60, -50], [-50, -40]]), at([[50, -44], [60, -56], [78, -54], [82, -38], [68, -22]])];
  p.cover((c) => { fill(c, skull); ears.forEach((e) => fill(c, e)); });
  p.wash(DARK, (c) => ears.forEach((e) => fill(c, e)), { k: 0.75, warp: 2, edge: 0.6 }); p.lift((c) => fill(c, skull), { k: 0.9, warp: 2 });
  p.wash(FUR, (c) => fill(c, skull), { k: 0.95, warp: 3, edge: 0.6, bloom: 1.2 });
  const cheeks = at([[-76, 14], [-56, 2], [-28, 6], [8, 4], [38, 8], [56, 24], [48, 48], [22, 61], [-30, 61], [-66, 44]]);
  p.lift((c) => fill(c, cheeks), { k: 0.8, warp: 3, soft: 3 }); p.wash(PALE, (c) => fill(c, cheeks), { k: 0.85, warp: 3, edge: 0.3, bloom: 1.1 });
  p.wash(DARK, (c) => { fill(c, at([[-50, -48], [-8, -60], [36, -53], [28, -34], [-10, -38], [-40, -32]])); }, { k: 0.4, soft: 9, warp: 5, edge: 0, layer: 2 });
  // Eyes set wide, a broad nose, and a small mouth that turns up.
  for (const [a, b] of [[-46, -14], [26, -16]]) { p.wash('#10181b', (c) => dot(c, x + a * s, y + b * s, 8.5 * s), { k: 1.6, warp: 0.5, grain: 0, bloom: 0, layer: 2 }); p.lift((c) => dot(c, x + (a - 3) * s, y + (b - 3) * s, 2.8 * s), { k: 1, warp: 0 }); }
  p.wash(NOSE, (c) => fill(c, at([[-34, 0], [-10, -7], [14, 0], [8, 15], [-10, 23], [-28, 15]])), { k: 1.1, warp: 1, edge: 0.5, layer: 2 }); p.lift((c) => stroke(c, at([[-20, 5], [-12, 3], [-4, 4]]), 3 * s, 2 * s, 0.4), { k: 0.55, warp: 0.5 });
  p.wash(NOSE, (c) => { stroke(c, at([[-10, 20], [-10, 32]]), 3, 3, 0); stroke(c, at([[-34, 32], [-24, 39], [-10, 32]]), 2, 3.4, 0.2); stroke(c, at([[-10, 32], [4, 39], [16, 31]]), 3.4, 2, 0.2); }, { k: 0.95, warp: 0.8, edge: 0.3, layer: 2 });
  p.wash(NOSE, (c) => { for (const [a, b] of [[-34, 22], [-40, 28], [-30, 28], [14, 22], [20, 28], [10, 28]]) dot(c, x + a * s, y + b * s, 1.7 * s); }, { k: 0.8, warp: 0.3, layer: 2 });
  for (const [a, b, c, d, n] of [[-38, 24, -86, 16, 1], [-40, 29, -88, 32, 2], [-34, 32, -78, 50, 3], [20, 24, 70, 18, 4], [22, 29, 74, 34, 5], [16, 32, 62, 52, 6]]) { const w = at([[a, b], [(a + c) / 2, (b + d) / 2 - 4], [c, d]]); p.cover((k) => stroke(k, w, 2.4, 1.6, 0)); p.pencil(w, { seed: 60 + n, alpha: 0.7, passes: 1, loose: 0.4, width: 1.5 }); }
  p.pencil(skull, { alpha: 0.6, loose: 1.3, closed: true, seed: 2 }); ears.forEach((e, i) => p.pencil(e, { alpha: 0.6, loose: 0.9, seed: 4 + i }));
}

/** On its back, paws on its chest and feet in the air. */
function float() {
  const p = new Painter(760, 640, 30), q = rng(3), y = LINE;
  const body = [[214, y - 96], [290, y - 112], [380, y - 108], [470, y - 88], [548, y - 58], [592, y - 24], [588, y + 6], [500, y + 16], [380, y + 20], [260, y + 18], [186, y + 6], [176, y - 50]];
  const belly = [[246, y - 92], [310, y - 104], [392, y - 98], [470, y - 78], [534, y - 48], [520, y - 30], [430, y - 40], [330, y - 52], [250, y - 60]];
  const tail = [[570, y - 24], [640, y - 18], [724, y - 26], [742, y - 14], [706, y + 2], [630, y + 12], [566, y + 8]];
  const foot = (x, d) => [[x - 14, y - 44], [x - 12 + d, y - 84], [x - 24 + d, y - 122], [x - 4 + d, y - 134], [x + 14 + d, y - 130], [x + 28 + d, y - 112], [x + 18 + d, y - 78], [x + 18, y - 40]], feet = [foot(556, 8), foot(516, -4)];
  const arms = [[[262, y - 82], [292, y - 114], [326, y - 128]], [[402, y - 78], [384, y - 112], [354, y - 128]]], paws = [[330, y - 130], [352, y - 132]];
  p.cover((c) => { fill(c, body); fill(c, tail); feet.forEach((f) => fill(c, f)); arms.forEach((a) => { stroke(c, a, 36, 26, 0); dot(c, ...a[0], 18); }); paws.forEach(([a, b]) => dot(c, a, b, 16)); });
  p.wash(DARK, (c) => fill(c, tail), { k: 0.8, warp: 3, edge: 0.6, bloom: 1.1 }); p.wash(DARK, (c) => fill(c, feet[0]), { k: 0.75, warp: 3, edge: 0.6 });
  p.lift((c) => { fill(c, body); fill(c, feet[1]); }, { k: 0.9, warp: 2 }); p.wash(FUR, (c) => fill(c, body), { k: 1, warp: 4, edge: 0.6, bloom: 1.2 });
  p.wash(FUR, (c) => fill(c, feet[1]), { k: 1.05, warp: 3, edge: 0.6 });
  p.lift((c) => fill(c, belly), { k: 0.6, warp: 5, soft: 7 }); p.wash(PALE, (c) => fill(c, belly), { k: 0.55, warp: 5, soft: 6, edge: 0.1, bloom: 1.2 });
  p.wash(DARK, (c) => fill(c, [[184, y - 26], [280, y - 30], [420, y - 22], [560, y - 14], [590, y + 4], [500, y + 18], [380, y + 22], [260, y + 20], [188, y + 8]]), { k: 0.65, soft: 9, warp: 7, edge: 0.1, layer: 2 });
  p.lift((c) => arms.forEach((a) => { stroke(c, a, 36, 26, 0); dot(c, ...a[0], 18); }), { k: 0.7, warp: 2 }); p.wash(FUR, (c) => arms.forEach((a) => { stroke(c, a, 36, 26, 0); dot(c, ...a[0], 18); }), { k: 1.1, warp: 2.5, edge: 0.6 });
  p.wash(DARK, (c) => paws.forEach(([a, b]) => dot(c, a, b, 15)), { k: 0.8, warp: 2, edge: 0.6 });
  p.wash(NOSE, (c) => { for (const f of [[552, -4], [516, -4]]) for (const d of [-8, 2, 12]) stroke(c, [[f[0] + d + (f[0] > 540 ? 8 : -2), y - 98], [f[0] + d * 1.2 + (f[0] > 540 ? 10 : -4), y - 124]], 2, 2.6, 0); for (const [a, b] of paws) for (const d of [-6, 0, 6]) stroke(c, [[a + d, b - 4], [a + d * 1.1, b - 15]], 2, 2, 0); }, { k: 0.8, warp: 0.8, layer: 2 });
  const l = { alpha: 0.55, loose: 1.5 }; p.pencil(body.slice(0, 6), { ...l, seed: 12 }); p.pencil(tail, { ...l, seed: 13 }); feet.forEach((f, i) => p.pencil(f, { ...l, loose: 1, seed: 14 + i })); arms.forEach((a, i) => p.pencil(a.map(([x, z]) => [x + (i ? 14 : -14), z + 4]), { ...l, loose: 1, seed: 17 + i }));
  hairs(p, Array.from({ length: 22 }, () => [262 + q() * 260, y - 70 + q() * 46, 12 + q() * 7, 3 + q() * 4]), 100);
  face(p, 176, y - 74, 1.02); ripples(p, [[150, y + 12, 96, 5], [330, y + 22, 170, 6], [560, y + 12, 120, 5], [250, y + 38, 120, 4], [470, y + 36, 130, 4], [660, y + 26, 74, 3.4], [120, y + 30, 60, 3]]);
  return p;
}
/** Head and shoulders out of the water. */
function look() {
  const p = new Painter(760, 640, 30), q = rng(5), y = LINE;
  const body = [[318, y - 176], [440, y - 176], [456, y - 110], [486, y - 50], [506, y + 12], [440, y + 20], [370, y + 22], [300, y + 18], [262, y + 8], [276, y - 56], [304, y - 116]], bib = [[330, y - 160], [402, y - 156], [410, y - 100], [420, y - 40], [410, y + 6], [330, y + 6], [318, y - 40], [326, y - 100]];
  p.cover((c) => fill(c, body)); p.wash(FUR, (c) => fill(c, body), { k: 1, warp: 4, edge: 0.6, bloom: 1.2 }); p.lift((c) => fill(c, bib), { k: 0.75, warp: 5, soft: 6 }); p.wash(PALE, (c) => fill(c, bib), { k: 0.75, warp: 5, soft: 5, edge: 0.1, bloom: 1.2 });
  p.wash(DARK, (c) => { fill(c, [[270, y - 14], [380, y - 6], [500, y - 16], [506, y + 14], [370, y + 24], [262, y + 12]]); fill(c, [[430, y - 150], [456, y - 104], [488, y - 44], [500, y], [464, y], [440, y - 70]]); }, { k: 0.6, soft: 9, warp: 7, edge: 0.1, layer: 2 }); p.wash(DARK, (c) => fill(c, [[320, y - 150], [380, y - 138], [440, y - 150], [436, y - 126], [380, y - 116], [326, y - 128]]), { k: 0.4, soft: 8, warp: 5, edge: 0, layer: 2 });
  p.pencil(body.slice(1, 5), { alpha: 0.55, loose: 1.5, seed: 12 }); p.pencil([body[8], body[9], body[10], body[0]], { alpha: 0.55, loose: 1.5, seed: 13 }); hairs(p, Array.from({ length: 18 }, () => [306 + q() * 160, y - 100 + q() * 84, -2 + q() * 5, 13 + q() * 7]), 120);
  face(p, 372, y - 206, 1.14); ripples(p, [[384, y + 16, 156, 6], [250, y + 24, 80, 4], [520, y + 26, 90, 4], [370, y + 36, 130, 4], [450, y + 50, 70, 3]]);
  return p;
}
/** An outline around a line of points, each with its own thickness. */
const tube = (list) => { const L = [], R = []; list.forEach(([x, y, w], i) => { const a = list[Math.max(0, i - 1)], b = list[Math.min(list.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = ((b[1] - a[1]) / d) * w * 0.5, ny = ((b[0] - a[0]) / d) * w * 0.5; L.push([x + nx, y - ny]); R.unshift([x - nx, y + ny]); }); return [L, R]; };
/** Rolling under: the head is already in the water, the back makes a high arch, and foot and tail follow. */
function dive() {
  const p = new Painter(760, 640, 30), q = rng(6), y = LINE;
  const spine = [[214, y + 60, 104], [234, y - 10, 112], [274, y - 86, 122], [344, y - 142, 136], [424, y - 142, 150], [496, y - 112, 134], [560, y - 92, 84], [618, y - 92, 56], [668, y - 116, 36], [704, y - 160, 20], [714, y - 188, 8]], [top, low] = tube(spine), body = [...top, ...low];
  const leg = [[430, y - 116], [500, y - 112], [548, y - 74], [548, y - 40], [512, y - 26], [462, y - 52]], foot = [[500, y - 62], [540, y - 66], [586, y - 62], [632, y - 64], [642, y - 53], [630, y - 45], [644, y - 33], [634, y - 22], [619, y - 25], [619, y - 9], [604, y - 3], [590, y - 13], [574, y - 4], [560, y - 9], [548, y - 22], [512, y - 34]];
  // Nothing is painted below the water line, which waves a little.
  const dry = (c, draw) => { c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(760, 0); c.lineTo(760, y + 8); for (let x = 760; x >= 0; x -= 10) c.lineTo(x, y + 9 + Math.sin(x * 0.05) * 3); c.closePath(); c.clip(); draw(); c.restore(); };
  p.cover((c) => dry(c, () => { fill(c, body); fill(c, leg); fill(c, foot); }));
  p.wash(FUR, (c) => dry(c, () => fill(c, body)), { k: 1, warp: 4, edge: 0.6, bloom: 1.2 });
  // Darker underneath and toward the tail, light where the wet back catches the sky.
  p.wash(DARK, (c) => dry(c, () => fill(c, [...low.slice(0, -1), [236, y + 10], [262, y - 16], [300, y - 72], [352, y - 104], [424, y - 104], [500, y - 86], [580, y - 82], [650, y - 100], [700, y - 150]])), { k: 0.55, soft: 9, warp: 6, edge: 0, layer: 2 });
  p.wash(DARK, (c) => fill(c, [...top.slice(5), ...low.slice(0, 6)]), { k: 0.5, soft: 10, warp: 6, edge: 0, layer: 2 });
  p.lift((c) => stroke(c, [[218, y - 66], [258, y - 124], [330, y - 174], [410, y - 180], [470, y - 154]], 10, 6, 1.2), { k: 0.5, soft: 7, warp: 5 });
  p.lift((c) => fill(c, leg), { k: 0.7, soft: 2, warp: 3 }); p.wash(FUR, (c) => fill(c, leg), { k: 1.15, soft: 1, warp: 3, edge: 0.5 }); p.wash(DARK, (c) => fill(c, [[462, y - 52], [500, y - 56], [548, y - 62], [546, y - 38], [512, y - 26]]), { k: 0.5, soft: 7, warp: 4, edge: 0, layer: 2 });
  p.lift((c) => fill(c, foot), { k: 0.85, warp: 1.5 }); p.wash(DARK, (c) => fill(c, foot), { k: 0.95, warp: 2, edge: 0.6 });
  p.wash(NOSE, (c) => { for (const [a, b] of [[630, y - 54], [632, y - 33], [606, y - 14], [574, y - 12]]) stroke(c, [[534, y - 46], [(534 + a) / 2, (y - 46 + b) / 2 - 2], [a, b]], 2, 3, 0); }, { k: 0.7, warp: 0.8, layer: 2 });
  const l = { alpha: 0.6, loose: 1.5 }; p.pencil(top.slice(1), { ...l, seed: 12 }); p.pencil(low.slice(0, 6), { ...l, seed: 14 }); p.pencil(low.slice(6, 10), { ...l, seed: 18, alpha: 0.45 }); p.pencil(foot, { ...l, seed: 15, loose: 0.9 }); p.pencil([[446, y - 122], [500, y - 114], [540, y - 84], [550, y - 60]], { ...l, seed: 16, alpha: 0.55 });
  // The fur follows the arch.
  hairs(p, Array.from({ length: 46 }, () => { const i = 1 + Math.floor(q() * 5), k = q(), a = spine[i], b = spine[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, o = (q() - 0.62) * 0.7 * a[2]; return [a[0] + (b[0] - a[0]) * k - uy * o, a[1] + (b[1] - a[1]) * k + ux * o, ux * 15, uy * 15]; }).filter(([, b]) => b < y - 14), 140);
  // Where the head went in, the water jumps up.
  const splash = [[[176, y + 2], [160, y - 22], [136, y - 38]], [[164, y + 4], [140, y - 8], [110, y - 12]], [[186, y - 4], [178, y - 36], [162, y - 60]], [[292, y + 2], [306, y - 20], [326, y - 30]], [[300, y + 5], [322, y - 6], [346, y - 8]]], drops = [[122, y - 52, 5], [98, y - 26, 4], [150, y - 74, 4.5], [340, y - 42, 4]];
  p.cover((c) => { splash.forEach((s) => stroke(c, s, 12, 4, 0.3)); drops.forEach(([a, b, r]) => dot(c, a, b, r + 1.5)); }); p.wash('#4f8f9d', (c) => { splash.forEach((s) => stroke(c, s, 8, 2, 0.3)); drops.forEach((d) => dot(c, ...d)); }, { k: 0.8, warp: 1.5, edge: 0.6, layer: 2 });
  ripples(p, [[226, y + 10, 120, 7], [214, y + 28, 150, 5], [250, y + 46, 104, 4], [520, y + 14, 96, 4.4], [430, y + 32, 110, 4], [620, y + 26, 60, 3.4]]);
  return p;
}
/** Low in the water: head, a little of the back, and the wake behind. */
function swim() {
  const p = new Painter(760, 640, 30), q = rng(8), y = LINE;
  const head = [[152, y - 26], [166, y - 46], [196, y - 58], [226, y - 82], [268, y - 92], [312, y - 80], [346, y - 48], [372, y - 14], [380, y + 10], [290, y + 16], [206, y + 12], [164, y + 2]], back = [[360, y + 2], [420, y - 26], [500, y - 30], [566, y - 14], [604, y + 8], [500, y + 16], [390, y + 14]], ear = [[284, y - 66], [298, y - 88], [316, y - 78], [310, y - 56]];
  p.cover((c) => { fill(c, head); fill(c, back); fill(c, ear); }); p.wash(DARK, (c) => fill(c, back), { k: 0.7, warp: 3, edge: 0.6, bloom: 1.1 }); p.lift((c) => fill(c, head), { k: 0.9, warp: 2 }); p.wash(FUR, (c) => fill(c, head), { k: 1, warp: 3, edge: 0.6, bloom: 1.2 });
  const jaw = [[158, y - 14], [196, y - 22], [246, y - 20], [300, y - 6], [320, y + 12], [206, y + 14], [164, y + 4]]; p.lift((c) => fill(c, jaw), { k: 0.75, warp: 3, soft: 3 }); p.wash(PALE, (c) => fill(c, jaw), { k: 0.85, warp: 3, edge: 0.3, soft: 1.5 });
  p.wash(DARK, (c) => { fill(c, [[226, y - 80], [268, y - 92], [312, y - 80], [346, y - 48], [374, y - 12], [330, y - 40], [280, y - 64]]); fill(c, [[190, y + 4], [380, y - 2], [380, y + 12], [290, y + 18], [200, y + 14]]); }, { k: 0.5, soft: 7, warp: 5, edge: 0.1, layer: 2 });
  p.wash(DARK, (c) => fill(c, ear), { k: 0.9, warp: 1.5, edge: 0.6, layer: 2 }); p.wash('#10181b', (c) => dot(c, 226, y - 52, 8.5), { k: 1.6, warp: 0.5, grain: 0, bloom: 0, layer: 2 }); p.lift((c) => dot(c, 223, y - 55, 2.8), { k: 1, warp: 0 });
  p.wash(NOSE, (c) => fill(c, [[150, y - 30], [162, y - 44], [178, y - 42], [176, y - 28], [160, y - 20]]), { k: 1.1, warp: 1, edge: 0.5, layer: 2 }); p.wash(NOSE, (c) => stroke(c, [[164, y - 12], [186, y - 8], [208, y - 14]], 2, 2.6, 0.3), { k: 0.9, warp: 0.6, layer: 2 });
  for (const [a, b, n] of [[132, y - 6, 1], [140, y + 6, 2], [226, y + 6, 3], [238, y - 4, 4]]) { const w = [[188, y - 22], [(188 + a) / 2, (y - 20 + b) / 2 - 3], [a, b]]; p.cover((c) => stroke(c, w, 2.2, 1.6, 0)); p.pencil(w, { seed: 60 + n, alpha: 0.65, passes: 1, loose: 0.4, width: 1.5 }); }
  const l = { alpha: 0.58, loose: 1.4 }; p.pencil(head.slice(0, 9), { ...l, seed: 12 }); p.pencil(back.slice(0, 5), { ...l, seed: 13 }); p.pencil(ear, { ...l, seed: 14, loose: 0.8 }); hairs(p, Array.from({ length: 14 }, () => [268 + q() * 80, y - 50 + q() * 40, 13 + q() * 6, 6 + q() * 5]), 160);
  ripples(p, [[200, y + 14, 96, 6], [360, y + 16, 130, 6], [560, y + 16, 110, 5], [150, y + 30, 70, 4], [330, y + 40, 90, 4], [520, y + 46, 120, 4.6], [660, y + 34, 80, 4], [680, y + 62, 66, 3.6], [90, y + 22, 40, 3]]);
  return p;
}
export const devproj = () => ({ float: float(), look: look(), dive: dive(), swim: swim() });
