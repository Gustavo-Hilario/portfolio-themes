// The devproj chapter: a still pool seen from a little above, with six flat stones, where the otter floats.
import { Painter, rng, fill, stroke, blob, leaf } from './painter.js';

export function pool() {
  const W = 2160, H = 1300, p = new Painter(W, H), r = rng(61);
  // A slightly finer grain keeps so much detail light to load.
  const wash = (color, draw, o) => p.wash(color, draw, { grain: 0.18, ...o });
  // Shade under trees behind the pool, wet into wet, with one warm opening in it.
  wash('#b9d0d3', (c) => fill(c, [[900, 120], [1400, -40], [2320, -100], [2320, 480], [1500, 470], [860, 480], [760, 330]]), { k: 0.75, soft: 75, warp: 80, scale: 190, edge: 0.05, bloom: 1.2 });
  p.lift((c) => blob(c, 1240, 210, 190, 130, r), { k: 0.7, soft: 60, warp: 40 });
  wash('#f2cb80', (c) => blob(c, 1240, 220, 210, 130, r), { k: 0.5, soft: 60, warp: 40, edge: 0 });
  wash('#7fa99b', (c) => { for (let i = 0; i < 34; i++) { const t = r(); blob(c, 1460 + t * 820, 380 - r() * (60 + t * 330), 60 + r() * 70, 40 + r() * 50, r, 0.35); } }, { k: 0.7, soft: 14, warp: 24, scale: 80, edge: 0.3, bloom: 1.2 });
  wash('#3a7268', (c) => { for (let i = 0; i < 22; i++) { const t = r(); blob(c, 1700 + t * 560, 390 - r() * (30 + t * 230), 50 + r() * 50, 30 + r() * 40, r, 0.4); } }, { k: 0.6, soft: 8, warp: 20, scale: 70, edge: 0.3, bloom: 1.3 });

  const edge = [[930, 520], [1090, 462], [1280, 470], [1450, 436], [1640, 456], [1820, 430], [2010, 462], [2320, 430]];
  const water = [...edge, [2320, 1420], [470, 1420], [520, 1290], [660, 1170], [700, 1040], [640, 900], [660, 740], [790, 610]];
  p.wc.fillStyle = '#fff'; fill(p.wc, water);
  // The bank: moss over a dark, wet edge.
  const bank = [[830, 560], [900, 470], [1060, 400], [1290, 384], [1500, 350], [1760, 340], [2000, 330], [2320, 300], ...[...edge].reverse().map(([x, y]) => [x, y + 4]), [850, 566]];
  p.lift((c) => fill(c, bank), { k: 0.85, soft: 3, warp: 12 });
  wash('#9dbb7e', (c) => fill(c, bank), { k: 0.85, soft: 3, warp: 14, scale: 70, edge: 0.5, bloom: 1.2 });
  wash('#dcbb62', (c) => blob(c, 1180, 420, 210, 26, r), { k: 0.5, soft: 20, edge: 0 });
  wash('#a6c8d0', (c) => fill(c, water), { k: 0.8, soft: 6, warp: 20, scale: 130, edge: 0.5, bloom: 1.1 });
  const inside = (c, f) => { c.save(); c.beginPath(); water.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip(); f(c); c.restore(); };
  // What the still water shows: the dark trees upside down, a strip of warm light, and depth in the middle.
  wash('#4a8580', (c) => inside(c, () => { for (let i = 0; i < 40; i++) { const t = r(); blob(c, 1380 + t * 900, 470 + r() * (110 + t * 240), 40 + r() * 46, 60 + r() * 80, r); } }), { k: 0.62, soft: 20, warp: 20, edge: 0.1, bloom: 1 });
  wash('#225961', (c) => inside(c, () => { for (let i = 0; i < 20; i++) { const t = r(); blob(c, 1560 + t * 700, 470 + r() * (40 + t * 130), 44 + r() * 40, 34 + r() * 60, r); } }), { k: 0.45, soft: 16, warp: 20, edge: 0.1, bloom: 1.2 });
  wash('#5d99a3', (c) => inside(c, () => { blob(c, 1500, 980, 560, 170, r); blob(c, 1900, 1180, 420, 140, r); }), { k: 0.45, soft: 70, warp: 50, scale: 150, edge: 0, bloom: 1.2 });
  wash('#edc57a', (c) => inside(c, () => { for (let i = 0; i < 9; i++) blob(c, 1200 + (r() - 0.5) * 60, 510 + i * 30, 90 + r() * 50, 20, r); }), { k: 0.5, soft: 20, warp: 16, edge: 0 });
  wash('#2f5c4a', (c) => stroke(c, [[860, 562], ...edge].map(([x, y]) => [x, y + 9]), 3, 24, 0.5), { k: 0.75, soft: 4, warp: 8, edge: 0.3, bloom: 1.2, layer: 2 });
  // Pebbles seen through shallow water near the front.
  const pebbles = Array.from({ length: 34 }, (_, i) => { const q = rng(400 + i), t = q(); return [720 + q() * 620, 1130 + t * 150, 12 + t * 20 + q() * 10, i]; });
  wash('#8fa3a0', (c) => pebbles.forEach(([x, y, R, i]) => i % 3 && blob(c, x, y, R * 1.5, R * 0.75, rng(i))), { k: 0.42, soft: 2, warp: 6, edge: 0.5, edgeW: 5 });
  wash('#b99b68', (c) => pebbles.forEach(([x, y, R, i]) => i % 3 || blob(c, x, y, R * 1.5, R * 0.75, rng(i))), { k: 0.42, soft: 2, warp: 6, edge: 0.5, edgeW: 5 });

  const flat = (c, n, seed, w) => inside(c, () => { const q = rng(seed); for (let i = 0; i < n; i++) { const t = q(), y = 560 + t * 740, x = 760 + q() * 1400, l = (40 + t * 170) * (0.4 + q() * 0.8); stroke(c, [[x - l, y], [x - l * 0.3, y - 3 * t], [x + l * 0.4, y + 3 * t], [x + l, y]], 1, 1, (w + t * w * 3) * (0.5 + q())); } });
  p.lift((c) => flat(c, 14, 27, 2), { k: 0.65, warp: 5, dry: 0.5 });
  wash('#3f808b', (c) => flat(c, 16, 35, 2), { k: 0.5, warp: 6, scale: 50, edge: 0.6 });

  // Six stones, one for each project. The numbers are their middles; the paper slip comes up beside them.
  const stones = [[1015, 1040, 118, 40], [1210, 884, 96, 31], [1382, 1066, 122, 42], [1577, 858, 98, 32], [1771, 1027, 120, 40], [1966, 871, 104, 33]].map(([x, y, a, b], i) => {
    const q = rng(500 + i * 7), n = 11, top = Array.from({ length: n }, (_, k) => { const t = (k / n) * 6.283, m = 1 + (q() - 0.5) * 0.2; return [x + Math.cos(t) * a * m, y + Math.sin(t) * b * m]; });
    // The side is the front half of the top's edge, dropped toward the water.
    const deep = b * 0.72, front = top.filter(([, Y]) => Y > y - b * 0.25).sort((s, t) => t[0] - s[0]), side = [...front, ...front.map(([X, Y]) => [x + (X - x) * 0.95, Y + deep]).reverse()];
    return { x, y, a, b, deep, top, side, front };
  });
  const rings = (c, list, w) => list.forEach(([x, y, a, b, from, to]) => { const pts = Array.from({ length: 14 }, (_, k) => { const t = from + ((to - from) * k) / 13; return [x + Math.cos(t) * a, y + Math.sin(t) * b]; }); stroke(c, pts, 1, 1, w); });
  wash('#24606b', (c) => stones.forEach((s) => { c.beginPath(); c.ellipse(s.x + 8, s.y + s.deep + s.b * 0.95, s.a * 1.02, s.b * 1.1, 0, 0, 7); c.fill(); }), { k: 0.6, soft: 12, warp: 9, edge: 0.1 });
  p.lift((c) => stones.forEach((s) => { fill(c, s.top); fill(c, s.side); }), { k: 1, warp: 3 });
  wash('#c9cdc8', (c) => stones.forEach((s) => { fill(c, s.top); fill(c, s.side); }), { k: 0.75, warp: 3, edge: 0.6, bloom: 1.1 });
  wash('#ecc98a', (c) => stones.forEach((s) => blob(c, s.x - s.a * 0.3, s.y - s.b * 0.25, s.a * 0.5, s.b * 0.4, r)), { k: 0.42, soft: 9, edge: 0 });
  wash('#5f747c', (c) => stones.forEach((s) => fill(c, s.side, true)), { k: 0.8, soft: 1, warp: 3.5, edge: 0.5, bloom: 1, layer: 2 });
  wash('#7f9c4c', (c) => stones.forEach((s, i) => { const d = i % 2 ? 1 : -1; c.save(); c.beginPath(); c.ellipse(s.x, s.y, s.a * 0.93, s.b * 0.9, 0, 0, 7); c.clip(); for (let k = 0; k < 5; k++) blob(c, s.x + d * s.a * (0.5 + r() * 0.42), s.y + s.b * (r() * 0.9 - 0.35), 12 + r() * 16, 5 + r() * 6, r); c.restore(); }), { k: 0.75, soft: 1.5, warp: 5, edge: 0.5, edgeW: 5 });
  wash('#4b5f60', (c) => stones.forEach((s) => { for (let k = 0; k < 9; k++) { const t = r() * 7, d = Math.sqrt(r()) * 0.75; blob(c, s.x + Math.cos(t) * s.a * d, s.y + Math.sin(t) * s.b * d, 2 + r() * 2.6, 1.4 + r() * 1.8, r); } }), { k: 0.45, warp: 2, layer: 2 });
  // Thin rings where stone meets water, and wider ones at the resting place in the middle.
  const around = stones.flatMap((s) => [[s.x, s.y + s.deep, s.a * 1.1, s.b * 1.22, 0.15, 3], [s.x + 4, s.y + s.deep, s.a * 1.3, s.b * 1.5, 0.5, 2.5]]), rest = [[1339, 786, 80, 20, 0.3, 6], [1339, 788, 128, 33, -0.4, 3.4], [1339, 790, 186, 48, 0.4, 4.4]];
  p.lift((c) => rings(c, around.map(([x, y, a, b, ...t]) => [x, y + 3, a, b, ...t]), 4), { k: 0.7, warp: 3 });
  wash('#24606b', (c) => rings(c, [...around, ...rest], 3.4), { k: 0.6, warp: 4, edge: 0.6, layer: 2 });

  // An old root comes down over the bank and into the water.
  const roots = [[[[2300, 40], [2180, 190], [2070, 290], [1960, 340], [1880, 420], [1842, 520], [1836, 600]], 120, 16], [[[2300, 170], [2210, 300], [2120, 370], [2076, 460], [2074, 560], [2098, 640]], 90, 14], [[[2060, 300], [1960, 320], [1820, 330], [1720, 390], [1688, 470], [1682, 540]], 44, 8], [[[2320, 300], [2260, 400], [2230, 500], [2240, 660]], 80, 20]];
  p.lift((c) => roots.forEach(([l, a, b]) => stroke(c, l, a, b, 0.05)), { k: 0.95, warp: 5 });
  wash('#a08468', (c) => roots.forEach(([l, a, b]) => stroke(c, l, a, b, 0.05)), { k: 0.8, warp: 6, edge: 0.6, bloom: 1.2 });
  wash('#4e3d35', (c) => roots.forEach(([l, a, b]) => { stroke(c, l.map(([x, y]) => [x + a * 0.16, y + a * 0.14]), a * 0.5, b * 0.5, 0.05); stroke(c, l.map(([x, y]) => [x - a * 0.18, y - a * 0.1]), a * 0.07, 1, 0.1); }), { k: 0.75, soft: 2, warp: 7, edge: 0.4, bloom: 1.1, layer: 2 });
  wash('#7f9c4c', (c) => { for (let i = 0; i < 16; i++) { const t = r(); blob(c, 2230 - t * 260, 90 + t * 210, 26 + r() * 22, 12 + r() * 10, r, 0.3); } }, { k: 0.7, soft: 3, warp: 9, edge: 0.4 });

  // Under water the roots turn blue and soft, with a ring where they go in.
  const dips = [[1840, 545, 26], [2074, 575, 26], [1684, 492, 17], [2232, 560, 40]];
  p.lift((c) => dips.forEach(([x, y, a]) => c.fillRect(x - a * 1.6, y, a * 3.4, 130)), { k: 0.86, soft: 14, warp: 4 });
  wash('#4a8580', (c) => dips.forEach(([x, y, a]) => blob(c, x + 4, y + 50, a * 1.7, 62, r)), { k: 0.6, soft: 12, warp: 8, edge: 0 });
  p.lift((c) => rings(c, dips.map(([x, y, a]) => [x, y + 2, a * 1.25, a * 0.36, -0.3, 3.5]), 3), { k: 0.75, warp: 2 });
  wash('#24606b', (c) => rings(c, dips.flatMap(([x, y, a]) => [[x, y, a * 1.1, a * 0.3, 0, 3.2], [x, y + 3, a * 1.9, a * 0.55, 0.3, 3.4]]), 3.2), { k: 0.65, warp: 3, edge: 0.6, layer: 2 });

  // Ferns: a long stalk with leaflets on both sides that shorten toward the tip.
  const frond = (pts, L, n = 22) => { const at = (t) => { const k = Math.min(pts.length - 1.001, t * (pts.length - 1)), j = Math.floor(k), f = k - j, a = pts[j], b = pts[j + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])]; }; return { pts, leaves: Array.from({ length: n * 2 }, (_, i) => { const t = 0.1 + (0.89 * Math.floor(i / 2)) / n, [x, y, a] = at(t), side = i % 2 ? 1 : -1, len = L * Math.pow(Math.sin(Math.PI * (0.16 + t * 0.84)), 0.7); return [x, y, len, len * 0.2, a + side * (1.12 - t * 0.35)]; }) }; };
  const curve = (x0, y0, x1, y1, lift) => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t * t - Math.sin(Math.PI * t) * lift]; });
  const back = [frond(curve(1990, 330, 1700, 250, 130), 70), frond(curve(1500, 400, 1350, 330, 70), 40, 14), frond(curve(1520, 400, 1640, 320, 80), 44, 14), frond(curve(1050, 440, 960, 380, 50), 30, 12)];
  const front = [frond(curve(2090, 250, 1590, 560, 190), 104, 26), frond(curve(2110, 260, 1800, 640, 110), 86, 22), frond(curve(2130, 250, 1960, 100, 110), 66, 16)];
  wash('#8fb06a', (c) => [...back, ...front].forEach((f) => f.leaves.forEach((l) => leaf(c, ...l))), { k: 0.8, warp: 3, edge: 0.6, edgeW: 5, bloom: 1 });
  wash('#3f7358', (c) => front.forEach((f) => { stroke(c, f.pts, 6, 1.5, 0.1); f.leaves.forEach((l, i) => i % 2 && leaf(c, ...l)); }), { k: 0.75, warp: 3, edge: 0.6, edgeW: 5, bloom: 1, layer: 2 });
  wash('#3f7358', (c) => back.forEach((f) => stroke(c, f.pts, 4, 1, 0.1)), { k: 0.75, warp: 3, layer: 2 });

  // Lily pads by the left shore, a few fallen leaves, and reeds at both front corners.
  const pads = [[812, 846, 62, 18, 0.4], [908, 906, 48, 14, 2.6], [760, 936, 44, 13, 5.2]];
  const pad = (c, [x, y, a, b, t], k = 1) => { c.beginPath(); c.moveTo(x, y); c.ellipse(x, y, a * k, b * k, 0, t + 0.24, t + 6.04); c.closePath(); c.fill(); };
  wash('#24606b', (c) => pads.forEach(([x, y, a, b]) => { c.beginPath(); c.ellipse(x + 5, y + 7, a, b, 0, 0, 7); c.fill(); }), { k: 0.45, soft: 5, warp: 4, edge: 0 });
  p.lift((c) => pads.forEach((l) => pad(c, l)), { k: 1, warp: 2 }); wash('#8fb47c', (c) => pads.forEach((l) => pad(c, l)), { k: 0.9, warp: 2, edge: 0.7, edgeW: 6, bloom: 1.3 });
  const drift = [[1120, 720, 34, 9, 0.4], [1520, 700, 30, 8, 2.7], [1660, 960, 32, 8, 0.2], [1180, 1190, 38, 10, -0.4]];
  p.lift((c) => drift.forEach((l) => leaf(c, ...l)), { k: 1, warp: 1.5 }); wash('#d9a441', (c) => drift.forEach((l) => leaf(c, ...l)), { k: 0.95, warp: 1.5, edge: 0.7, edgeW: 5 });
  const reeds = (c, x0, x1, n, tall, seed, w) => { const q = rng(seed); for (let i = 0; i < n; i++) { const x = x0 + q() * (x1 - x0), t = tall * (0.45 + q() * 0.7), l = (q() - 0.45) * t * 0.5; stroke(c, [[x, 1330 + q() * 30], [x + l * 0.25, 1336 - t * 0.55], [x + l, 1336 - t]], w * (0.6 + q()), 0.5, 0.5); } };
  wash('#93b077', (c) => { reeds(c, 2010, 2240, 30, 360, 41, 13); reeds(c, 400, 640, 22, 300, 43, 9); }, { k: 0.75, warp: 4, edge: 0.6 });
  wash('#35604f', (c) => { reeds(c, 2030, 2240, 22, 420, 51, 9); reeds(c, 400, 600, 14, 350, 53, 6); }, { k: 0.85, warp: 3, edge: 0.6, layer: 2 });

  p.wc.fillStyle = '#000'; fill(p.wc, bank); stones.forEach((s) => { fill(p.wc, s.top); fill(p.wc, s.side); }); roots.forEach(([l, a, b]) => stroke(p.wc, l, a * 1.1, b * 1.4, 0.1)); reeds(p.wc, 2010, 2240, 40, 400, 41, 30); reeds(p.wc, 400, 640, 30, 330, 43, 24); pads.forEach((l) => pad(p.wc, l, 1.1)); front.slice(0, 2).forEach((f) => f.leaves.forEach((l) => leaf(p.wc, ...l)));

  // Pencil.
  p.pencil(edge.slice(0, 5), { seed: 2, alpha: 0.5 }); p.pencil([[930, 520], [790, 610], [660, 740], [640, 900], [700, 1040], [660, 1170], [540, 1270]], { seed: 3, alpha: 0.5 }); p.pencil(bank.slice(1, 7), { seed: 4, alpha: 0.35, passes: 1 });
  roots.forEach(([l, a, b], i) => { const n = l.length - 1, off = (d) => l.map(([x, y], k) => { const [u, v] = [l[Math.max(0, k - 1)], l[Math.min(n, k + 1)]], m = Math.hypot(v[0] - u[0], v[1] - u[1]), w = ((a + ((b - a) * k) / n) / 2) * d; return [x - ((v[1] - u[1]) / m) * w, y + ((v[0] - u[0]) / m) * w]; }); p.pencil(off(1), { seed: 10 + i, alpha: 0.6 }); p.pencil(off(-1), { seed: 20 + i, alpha: 0.6 }); if (i < 2) p.pencil(off(0.2).slice(0, 5), { seed: 30 + i, alpha: 0.35, passes: 1 }); });
  p.erase((c) => stones.forEach((s) => { fill(c, s.top); fill(c, s.side); }));
  p.erase((c) => dips.forEach(([x, y, a]) => c.fillRect(x - a * 1.6, y + 6, a * 3.4, 130)));
  stones.forEach((s, i) => { p.pencil(s.top, { closed: true, seed: 40 + i, alpha: 0.62, loose: 1.2, width: 1.8 }); const low = s.front.map(([X, Y]) => [s.x + (X - s.x) * 0.95, Y + s.deep]); p.pencil([s.front[0], ...low, s.front.at(-1)], { seed: 50 + i, alpha: 0.6, loose: 1.2 }); });
  front.forEach((f, k) => { p.pencil(f.pts, { seed: 60 + k, alpha: 0.5, passes: 1 }); f.leaves.forEach(([x, y, L, w, t], i) => { if (i % 3 || L < 24) return; const at = (u, v) => [x + Math.cos(t) * u - Math.sin(t) * v, y + Math.sin(t) * u + Math.cos(t) * v]; p.pencil([at(0, 0), at(L * 0.4, -w * 0.5), at(L, 0)], { seed: 200 + k * 60 + i, alpha: 0.4, passes: 1, loose: 0.7, width: 1.4 }); }); });
  pads.forEach(([x, y, a, b, t], i) => p.pencil([[x, y], ...Array.from({ length: 12 }, (_, k) => { const u = t + 0.24 + (k / 11) * 5.8; return [x + Math.cos(u) * a, y + Math.sin(u) * b]; }), [x, y]], { seed: 70 + i, alpha: 0.5, passes: 1, loose: 0.8 }));
  { const q = rng(83); for (let i = 0; i < 14; i++) { const x = i < 8 ? 2030 + q() * 130 : 410 + q() * 200, t = 160 + q() * 200, l = (q() - 0.45) * 110; p.pencil([[x, 1296], [x + l * 0.3, 1296 - t * 0.6], [x + l, 1296 - t]], { seed: i + 130, alpha: 0.4, passes: 1 }); } }
  return p;
}
