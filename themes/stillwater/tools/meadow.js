// The llamemojis chapter: a bank in bloom with the river behind it, where the butterflies settle.
import { Painter, rng, fill, stroke, blob, leaf } from './painter.js';

export function meadow() {
  const W = 2160, H = 1300, p = new Painter(W, H), r = rng(37), line = 470;
  // A slightly finer grain keeps so much detail light to load.
  const wash = (color, draw, o) => p.wash(color, draw, { grain: 0.15, ...o });
  // Sky: mist, with warm light low on the left of the picture.
  wash('#c0d5dc', (c) => fill(c, [[900, 60], [1400, -20], [1900, -100], [2320, 60], [2320, 330], [1700, 420], [1200, 380], [860, 240]]), { k: 0.7, soft: 80, warp: 80, scale: 200, edge: 0.05, bloom: 1.1 });
  p.lift((c) => blob(c, 1230, 320, 250, 130, r), { k: 0.7, soft: 70, warp: 40 });
  wash('#f2cb80', (c) => blob(c, 1230, 330, 270, 130, r), { k: 0.55, soft: 75, warp: 40, edge: 0 });
  // Far bank: a low hill in mist, then two groups of trees.
  wash('#9dbcc0', (c) => { for (let i = 0; i < 34; i++) { const x = 860 + r() * 1400; blob(c, x, line - 24 - r() * 80 * Math.min(1, Math.abs(x - 1180) / 460), 70 + r() * 70, 26 + r() * 40, r, 0.3); } }, { k: 0.6, soft: 18, warp: 24, scale: 100, edge: 0.15, bloom: 1 });
  wash('#6d9f90', (c) => { for (let i = 0; i < 34; i++) { const t = r(); blob(c, 1560 + t * 720, line - 18 - r() * (50 + Math.sin(t * 3) * 190), 46 + r() * 50, 28 + r() * 36, r, 0.35); } }, { k: 0.75, soft: 6, warp: 18, scale: 70, edge: 0.4, bloom: 1.1 }); p.skyline(1520, 2160, 5, line);
  wash('#3a7268', (c) => { for (let i = 0; i < 20; i++) { const t = r(); blob(c, 1930 + t * 330, line - 8 - r() * (40 + t * 170), 38 + r() * 40, 24 + r() * 26, r, 0.4); } }, { k: 0.6, soft: 5, warp: 16, scale: 60, edge: 0.3, bloom: 1.2 });

  const river = [[800, line + 6], [1200, line - 3], [1700, line + 3], [2320, line - 2], [2320, 900], [1700, 980], [1240, 1080], [960, 1240], [860, 1420], [330, 1420], [420, 1240], [640, 1080], [690, 930], [590, 780], [640, 640], [740, 540]];
  const bank = [[2320, 770], [1990, 800], [1680, 850], [1370, 930], [1120, 1030], [940, 1150], [850, 1290], [830, 1440], [2320, 1440]];
  p.wc.fillStyle = '#fff'; fill(p.wc, river); p.wc.fillStyle = '#000'; fill(p.wc, bank);
  wash('#a6c8d0', (c) => fill(c, river), { k: 0.8, soft: 9, warp: 30, scale: 130, edge: 0.45, bloom: 1.1 });
  const inside = (c, f) => { c.save(); c.beginPath(); river.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip(); f(c); c.restore(); };
  wash('#5b9189', (c) => inside(c, () => { for (let i = 0; i < 28; i++) { const t = r(); blob(c, 1500 + t * 760, line + 26 + r() * (50 + t * 130), 46 + r() * 50, 30 + r() * 44, r); } }), { k: 0.55, soft: 18, warp: 20, edge: 0.1 });
  wash('#edc57a', (c) => inside(c, () => { for (let i = 0; i < 12; i++) blob(c, 1210 - i * 12 + (r() - 0.5) * 80, line + 20 + i * 26, 80 + r() * 80, 6 + i * 0.7, r); }), { k: 0.5, soft: 9, warp: 12, edge: 0.1 });
  const ripples = (c, n, seed, w) => inside(c, () => { const q = rng(seed); for (let i = 0; i < n; i++) { const t = Math.pow(q(), 0.8), y = line + 22 + t * 800, x = 480 + q() * 1700 * (1 - t * 0.55), l = (56 + t * 240) * (0.4 + q() * 0.8); stroke(c, [[x - l, y], [x - l * 0.3, y - 4 * t], [x + l * 0.4, y + 4 * t], [x + l, y]], 1, 1, (w + t * w * 5) * (0.5 + q())); } });
  wash('#5794a0', (c) => ripples(c, 50, 5, 2.3), { k: 0.5, warp: 7, scale: 50, edge: 0.7, bloom: 0.7 });
  wash('#24606b', (c) => ripples(c, 19, 16, 2), { k: 0.55, warp: 6, scale: 50, edge: 0.7, layer: 2 });
  p.lift((c) => ripples(c, 12, 27, 1.8), { k: 0.75, warp: 5, dry: 0.55 });

  // The bank, warm where the light reaches it and deep green at the bottom.
  p.lift((c) => fill(c, bank), { k: 0.94, warp: 14, scale: 80 });
  wash('#a9c08a', (c) => fill(c, bank), { k: 0.8, soft: 4, warp: 18, scale: 80, edge: 0.55, bloom: 1.1 });
  wash('#dcbb62', (c) => fill(c, [[2320, 790], [1900, 850], [1500, 930], [1180, 1050], [1300, 1090], [1700, 1010], [2320, 940]]), { k: 0.42, soft: 34, warp: 24, edge: 0 });
  wash('#4f7c60', (c) => { for (let i = 0; i < 46; i++) blob(c, 960 + r() * 1300, 1200 + r() * 150, 50 + r() * 70, 26 + r() * 44, r, 0.4); }, { k: 0.6, soft: 14, warp: 22, edge: 0.2, bloom: 1.1 });

  // Every flower: kind, head, size, how far it leans, and where its stem leaves the ground. The first ten are resting places.
  const heads = [
    ['daisy', 1080, 806, 56, -0.26, 1200], ['pink', 1210, 650, 66, -0.2, 1290], ['gold', 1318, 871, 46, 0.16, 1262], ['violet', 1426, 572, 52, 0.2, 1330], ['daisy', 1512, 754, 74, 0.2, 1420],
    ['pink', 1620, 910, 60, -0.16, 1700], ['gold', 1706, 624, 56, -0.12, 1760], ['violet', 1814, 780, 58, 0.18, 1750], ['daisy', 1922, 546, 78, 0.18, 1850], ['pink', 2009, 858, 70, -0.18, 2080],
    ['daisy', 1150, 936, 34, 0.24, 1210], ['gold', 1056, 1000, 30, -0.3, 1180], ['violet', 1440, 958, 36, 0.24, 1390], ['gold', 1766, 960, 42, 0.2, 1730], ['daisy', 1880, 936, 44, -0.1, 1850], ['gold', 2100, 700, 50, 0.24, 2050], ['violet', 2126, 1000, 46, 0.2, 2090], ['pink', 1330, 1040, 36, -0.2, 1370],
  ].map(([kind, x, y, R, turn, foot], i) => ({ kind, x, y, R, turn, foot, i, seed: 100 + i, flat: kind === 'gold' ? 0.72 : 0.6 + (i % 3) * 0.08 }));
  const KINDS = { daisy: [13, 0.16, 0.25], pink: [8, 0.3, 0.17], gold: [6, 0.42, 0.24], violet: [13, 0.16, 0.28] };
  const spot = (f, u, v) => { const y = v * f.flat; return [f.x + u * Math.cos(f.turn) - y * Math.sin(f.turn), f.y + u * Math.sin(f.turn) + y * Math.cos(f.turn)]; };
  const petals = (f) => { const [n, w] = KINDS[f.kind], q = rng(f.seed); return Array.from({ length: n }, (_, k) => { const a = ((k + (q() - 0.5) * 0.3) / n) * Math.PI * 2, R = f.R * (0.88 + q() * 0.2), b = f.R * w * (0.85 + q() * 0.3), at = (u, v) => spot(f, Math.cos(a) * u - Math.sin(a) * v, Math.sin(a) * u + Math.cos(a) * v), notch = f.kind === 'pink' ? 0.9 : 1.02; return { ring: [at(f.R * 0.1, -b * 0.3), at(R * 0.55, -b), at(R * 0.95, -b * 0.6), at(R * notch, 0), at(R * 0.95, b * 0.6), at(R * 0.55, b), at(f.R * 0.1, b * 0.3)], rib: [at(f.R * 0.22, 0), at(R * 0.5, b * 0.12), at(R * 0.8, 0)], a }; }); };
  const heart = (c, f, k = 1) => { c.beginPath(); c.ellipse(f.x, f.y - f.R * 0.05, f.R * KINDS[f.kind][2] * k, f.R * KINDS[f.kind][2] * f.flat * 1.1 * k, f.turn, 0, 7); c.fill(); };
  heads.forEach((f) => { f.petals = petals(f); });
  const stem = (f) => { const d = 1330 - f.y; return [[f.x, f.y + 4], [f.x - f.turn * d * 0.1, f.y + d * 0.16], [f.x + (f.foot - f.x) * 0.55, f.y + d * 0.5], [f.foot, 1330]]; };

  // Grass first, then stems and leaves, then smaller flowers further back.
  const grass = (c, x0, x1, n, tall, seed, w, lean = 0.5) => { const q = rng(seed); for (let i = 0; i < n; i++) { const x = x0 + q() * (x1 - x0), t = tall * (0.4 + q() * 0.7), l = (q() - 0.45) * t * lean, y = 1330 + q() * 40 - Math.max(0, x - 900) * 0.04; stroke(c, [[x, y], [x + l * 0.25, y - t * 0.55], [x + l, y - t]], w * (0.6 + q()), 0.4, 0.5); } };
  wash('#94b374', (c) => { grass(c, 900, 2240, 50, 400, 41, 13); grass(c, 1500, 2240, 14, 600, 42, 8); }, { k: 0.6, warp: 4, edge: 0.6 });
  const far = Array.from({ length: 30 }, (_, i) => { const q = rng(900 + i), x = 1120 + q() * 1080, top = 1040 - (x - 940) * 0.2; return [x, top + 10 + q() * 170, 4 + q() * 4, i % 4]; });
  p.lift((c) => far.forEach(([x, y, R]) => blob(c, x, y, R * 1.3, R, rng(x))), { k: 0.95, warp: 2 });
  ['#ffffff', '#e2a93a', '#d98fa6', '#8c80bd'].forEach((color, k) => k && wash(color, (c) => far.forEach(([x, y, R, kind]) => kind === k && blob(c, x, y, R * 1.2, R * 0.9, rng(x))), { k: 0.8, warp: 2, edge: 0.6, edgeW: 4 }));
  wash('#4b7c5b', (c) => { grass(c, 960, 2240, 26, 380, 51, 8); grass(c, 1700, 2240, 8, 600, 52, 5); }, { k: 0.75, warp: 3, edge: 0.6 });
  wash('#3b6b50', (c) => heads.forEach((f) => { stroke(c, stem(f), f.R * 0.09, f.R * 0.15, 0.1); const s = stem(f)[2]; leaf(c, s[0], s[1], f.R * 1.7, f.R * 0.34, f.turn > 0 ? -0.7 : Math.PI + 0.7); leaf(c, s[0] + (f.foot - s[0]) * 0.3, s[1] + 70, f.R * 1.8, f.R * 0.36, f.turn > 0 ? Math.PI + 0.9 : -0.9); }), { k: 0.85, warp: 3, edge: 0.6, edgeW: 5, layer: 2 });
  // Three spikes of violet bells, packed close and larger toward the bottom.
  const spikes = [[1590, 640, 1560, 230], [1800, 540, 1790, 200], [2070, 470, 2060, 250]];
  wash('#3b6b50', (c) => spikes.forEach(([x, y, foot]) => stroke(c, [[x + 8, y - 18], [x, y + 60], [(x + foot) / 2 - 10, (y + 1300) / 2], [foot, 1330]], 3, 7, 0.1)), { k: 0.8, warp: 3, edge: 0.6, layer: 2 });
  const bells = spikes.flatMap(([x, y, foot, L], s) => { const q = rng(300 + s); return Array.from({ length: 33 }, (_, i) => { const t = i / 33, side = (i % 3) - 1; return [x + side * (3 + t * 14) + (q() - 0.5) * 4, y + t * L + q() * 8, 6 + t * 9, 1.57 - side * 0.85 + (q() - 0.5) * 0.4]; }); });
  const bell = (c, [x, y, L, a], k = 1) => { c.beginPath(); c.ellipse(x + Math.cos(a) * L * 0.8, y + Math.sin(a) * L * 0.8, L * k, L * 0.62 * k, a, 0, 7); c.fill(); };
  p.lift((c) => bells.forEach((b) => bell(c, b)), { k: 0.95, warp: 2 });
  wash('#9288c4', (c) => bells.forEach((b) => bell(c, b)), { k: 0.75, warp: 2, edge: 0.7, edgeW: 5, bloom: 1.2 });
  wash('#54468f', (c) => bells.forEach((b, i) => i % 2 && bell(c, b, 0.6)), { k: 0.55, soft: 1, warp: 2, edge: 0.5, edgeW: 4, layer: 2 });

  // The heads: clean paper first, then one color for each kind, then ribs and hearts.
  const some = (kind) => heads.filter((f) => f.kind === kind), each = (list, f) => list.forEach((h) => h.petals.forEach((q, i) => f(q, h, i)));
  p.lift((c) => { each(heads, (q) => fill(c, q.ring)); heads.forEach((f) => heart(c, f)); }, { k: 1, warp: 1.5 });
  wash('#c9d8df', (c) => each(some('daisy'), (q, h, i) => (i % 3 === 0 || Math.sin(q.a) > 0.4) && fill(c, q.ring)), { k: 0.55, warp: 1.5, edge: 0.5, edgeW: 5, bloom: 1 });
  wash('#e3a0b2', (c) => each(some('pink'), (q) => fill(c, q.ring)), { k: 0.72, warp: 1.5, edge: 0.6, edgeW: 6, bloom: 1.3 });
  wash('#eab83f', (c) => each(some('gold'), (q) => fill(c, q.ring)), { k: 0.95, warp: 1.5, edge: 0.6, edgeW: 6, bloom: 1.2 });
  wash('#9a8fc9', (c) => each(some('violet'), (q) => fill(c, q.ring)), { k: 0.85, warp: 1.5, edge: 0.6, edgeW: 6, bloom: 1.2 });
  for (const [kind, color, k] of [['daisy', '#8fa6b2', 0.5], ['pink', '#b65d78', 0.6], ['gold', '#b9741f', 0.7], ['violet', '#5a4b94', 0.7]]) wash(color, (c) => each(some(kind), (q, h) => stroke(c, q.rib, h.R * 0.11, 0.6, 0.2)), { k, soft: 1, warp: 1.5, edge: 0.4, edgeW: 4, layer: 2 });
  p.lift((c) => heads.forEach((f) => heart(c, f)), { k: 1, warp: 1 });
  wash('#dca12f', (c) => heads.forEach((f) => f.kind !== 'violet' && heart(c, f)), { k: 1, warp: 1, edge: 0.7, edgeW: 5 }); wash('#6a5ba3', (c) => heads.forEach((f) => f.kind === 'violet' && heart(c, f)), { k: 0.9, warp: 1, edge: 0.7, edgeW: 5 });
  wash('#7a4a22', (c) => heads.forEach((f) => { const q = rng(f.seed + 50), R = f.R * KINDS[f.kind][2]; for (let i = 0; i < 9; i++) { const a = 0.2 + i * 0.34; blob(c, f.x + Math.cos(a) * R * 0.72, f.y - f.R * 0.05 + Math.sin(a) * R * f.flat * 0.78, R * 0.16, R * 0.13, q); } }), { k: 0.6, soft: 1, warp: 1.5, layer: 2 });

  // A few blades cross in front.
  wash('#2f5c4a', (c) => { grass(c, 900, 2240, 24, 230, 61, 9); grass(c, 1980, 2240, 7, 460, 62, 6); }, { k: 0.8, warp: 3, edge: 0.6, layer: 2 });
  const near = (c, seed, w) => { const q = rng(seed); for (let i = 0; i < 19; i++) { const x = 340 + q() * 330, t = 230 * (0.4 + q() * 0.7), l = (q() - 0.45) * t * 0.5; stroke(c, [[x, 1335], [x + l * 0.25, 1335 - t * 0.55], [x + l, 1335 - t]], w * (0.6 + q()), 0.5, 0.5); } };
  wash('#93b077', (c) => near(c, 43, 7), { k: 0.7, warp: 4, edge: 0.6 }); wash('#35604f', (c) => near(c, 53, 4), { k: 0.8, warp: 3, edge: 0.6, layer: 2 }); p.wc.fillStyle = '#000'; near(p.wc, 43, 22);
  heads.forEach((f) => { f.i < 10 && blob(p.wc, f.x, f.y, f.R * 1.1, f.R * 0.9, r); });

  // Pencil.
  p.pencil([[780, line + 2], [1200, line - 6], [1560, line], [1900, line + 3]], { seed: 2, alpha: 0.5 }); p.pencil([[640, 640], [590, 780], [690, 930], [640, 1080], [440, 1230]], { seed: 3, alpha: 0.5 }); p.pencil(bank.slice(0, 7), { seed: 4, alpha: 0.45 });
  p.erase((c) => { each(heads, (q) => fill(c, q.ring)); heads.forEach((f) => heart(c, f)); });
  each(heads, (q, h, i) => (h.i < 10 || h.i === 15) && p.pencil(q.ring, { seed: h.seed * 20 + i, alpha: h.i < 10 ? 0.52 : 0.4, passes: 1, loose: 0.7, width: 1.4 }));
  heads.slice(0, 10).forEach((f) => { const R = f.R * KINDS[f.kind][2]; p.pencil(Array.from({ length: 8 }, (_, i) => [f.x + Math.cos(i * 0.785) * R, f.y - f.R * 0.05 + Math.sin(i * 0.785) * R * f.flat * 1.1]), { closed: true, seed: f.seed, alpha: 0.6, passes: 1, loose: 0.6, width: 1.4 }); });
  { const q = rng(83); for (let i = 0; i < 12; i++) { const x = i < 9 ? 960 + q() * 1200 : 360 + q() * 280, t = (i < 9 ? 200 : 110) + q() * 200, l = (q() - 0.45) * 110; p.pencil([[x, 1296], [x + l * 0.3, 1296 - t * 0.6], [x + l, 1296 - t]], { seed: i + 130, alpha: 0.4, passes: 1 }); } }
  { const q = rng(85); for (let i = 0; i < 11; i++) { const t = q(), y = line + 40 + t * 420, x = 760 + q() * 900 * (1 - t * 0.4), l = 50 + t * 100; p.pencil([[x - l, y], [x, y - 4], [x + l, y + 2]], { seed: i + 170, alpha: 0.3, passes: 1 }); } }
  return p;
}
