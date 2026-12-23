// The Work page: one river winding down the page, with a resting place at each bend and empty paper opposite it.
import { Painter, rng, smooth, fill, poly, stroke, blob, leaf } from './painter.js';

export function walk() {
  const W = 1800, H = 2400, p = new Painter(W, H), r = rng(19);
  // A slightly finer grain keeps so much detail light to load.
  const wash = (color, draw, o) => p.wash(color, draw, { grain: 0.18, ...o });
  // The river's middle line and half its width. It is flatter where it runs across, because we look along it.
  const line = smooth([[610, 128], [740, 176], [770, 290], [640, 420], [690, 570], [960, 690], [1280, 800], [1420, 960], [1240, 1130], [860, 1250], [520, 1420], [540, 1610], [860, 1770], [1240, 1890], [1390, 2070], [1310, 2260], [1150, 2470]], false, 24);
  const wide = (t) => 9 + 248 * Math.pow(t, 0.72), n = line.length - 1, L = [], R = [];
  line.forEach(([x, y], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), w = wide(i / n) * (1 + 0.09 * Math.sin(i * 0.31)); L.push([x + ((b[1] - a[1]) / d) * w, y - ((b[0] - a[0]) / d) * w * 0.56]); R.push([x - ((b[1] - a[1]) / d) * w, y + ((b[0] - a[0]) / d) * w * 0.56]); });
  const river = [...L, ...[...R].reverse()], near = (y0, y1, list) => list.filter(([, y]) => y > y0 && y < y1);
  const inside = (c, f) => { c.save(); c.beginPath(); river.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip(); f(c); c.restore(); };

  // Where it comes from: warm mist, a far wood, a pale sun.
  wash('#bdd2da', (c) => { blob(c, 640, 60, 520, 110, r); }, { k: 0.65, soft: 60, warp: 60, scale: 170, edge: 0, bloom: 1.2 });
  p.lift((c) => blob(c, 760, 60, 150, 70, r), { k: 0.7, soft: 40, warp: 30 });
  wash('#f2c879', (c) => blob(c, 760, 66, 180, 80, r), { k: 0.55, soft: 46, warp: 30, edge: 0 });
  const wood = (c, x0, x1, base, tall, seed, fade) => { const q = rng(seed); for (let x = x0; x < x1; x += tall * (0.16 + q() * 0.24)) { const t = tall * (0.45 + q() * 0.75) * Math.min(1, (x - x0) / 90 + 0.35, (x1 - x) / 90 + 0.35), w = t * (0.26 + q() * 0.2); for (let i = 0; i < 6; i++) { const k = i / 6; blob(c, x + (q() - 0.5) * w * 0.8, base - t * k * 0.9, w * (1 - k * 0.68), t * 0.14, q, 0.35); } } const g = c.createLinearGradient(0, base - fade, 0, base + 10); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(-90, base - fade, W + 180, fade + 60); };
  wash('#8fb0ab', (c) => wood(c, 470, 1010, 146, 90, 3, 50), { k: 0.6, soft: 7, warp: 12, edge: 0.2, bloom: 1 });
  wash('#5b8b7e', (c) => wood(c, 170, 590, 152, 124, 8, 56), { k: 0.75, soft: 4, warp: 11, edge: 0.4, bloom: 1.2 }); p.skyline(180, 580, 5, 120);

  // Banks: soft green that stays near the water and leaves clean paper beyond.
  const shore = (c, list, w) => list.forEach(([x, y], i) => i % 3 === 0 && blob(c, x, y, w * (0.8 + r() * 0.5) * (0.5 + y / 2400), w * (0.3 + r() * 0.2) * (0.5 + y / 2400), r));
  wash('#a9c08a', (c) => { shore(c, near(130, 620, R), 130); shore(c, near(150, 700, L), 60); shore(c, near(640, 1180, L), 92); shore(c, near(800, 1330, R), 60); shore(c, near(1240, 1800, R), 84); shore(c, near(1300, 1760, L), 60); shore(c, near(1760, 2420, L), 96); shore(c, near(1840, 2420, R), 66); blob(c, 350, 470, 250, 92, r); blob(c, 350, 560, 280, 56, r); blob(c, 150, 1700, 190, 50, r); blob(c, 330, 1716, 130, 34, r); }, { k: 0.72, soft: 18, warp: 26, scale: 90, edge: 0.1, bloom: 1.3 });
  wash('#dcbb62', (c) => { blob(c, 300, 430, 190, 40, r); blob(c, 1560, 1120, 130, 34, r); blob(c, 250, 1700, 130, 40, r); blob(c, 1640, 1990, 130, 50, r); }, { k: 0.45, soft: 26, warp: 24, edge: 0 });
  wash('#5c8468', (c) => { for (let i = 0; i < 10; i++) blob(c, 120 + r() * 400, 500 + r() * 60, 50 + r() * 50, 14 + r() * 18, r, 0.4); for (let i = 0; i < 12; i++) blob(c, 1690 + r() * 130, 1010 + r() * 160, 40 + r() * 50, 16 + r() * 22, r, 0.4); for (let i = 0; i < 12; i++) blob(c, 60 + r() * 190, 1560 + r() * 160, 50 + r() * 50, 18 + r() * 24, r, 0.4); for (let i = 0; i < 16; i++) blob(c, 1660 + r() * 180, 2170 + r() * 260, 50 + r() * 60, 26 + r() * 34, r, 0.4); }, { k: 0.55, soft: 10, warp: 20, edge: 0.25, bloom: 1.2 });
  // Dark bushes behind the fishing branch.
  wash('#6d9f90', (c) => { for (let i = 0; i < 26; i++) { const t = r(); blob(c, 1500 + t * 330, 800 - r() * (40 + t * 200), 40 + r() * 44, 26 + r() * 30, r, 0.35); } }, { k: 0.75, soft: 6, warp: 16, scale: 70, edge: 0.4, bloom: 1.2 }); p.skyline(1480, 1800, 8, 800);
  wash('#2f6759', (c) => { for (let i = 0; i < 16; i++) { const t = r(); blob(c, 1620 + t * 210, 806 - r() * (20 + t * 130), 34 + r() * 34, 20 + r() * 22, r, 0.4); } }, { k: 0.7, soft: 3, warp: 14, scale: 60, edge: 0.5, bloom: 1.2, layer: 2 });

  p.lift((c) => poly(c, river), { k: 0.94, warp: 9, scale: 80, seed: 700 });
  p.wc.fillStyle = '#fff'; poly(p.wc, river);
  wash('#a6c8d0', (c) => poly(c, river), { k: 0.82, soft: 2, warp: 9, scale: 80, seed: 700, edge: 0.65, edgeW: 9, bloom: 1.1 });
  p.lift((c) => blob(c, 620, 140, 130, 26, r), { k: 0.8, soft: 18, warp: 14 });
  wash('#4a8580', (c) => inside(c, () => { blob(c, 1500, 880, 190, 90, r); blob(c, 1420, 1010, 150, 60, r); blob(c, 330, 1500, 90, 120, r); blob(c, 560, 1600, 190, 60, r); blob(c, 1540, 2060, 150, 130, r); blob(c, 1330, 2240, 220, 60, r); blob(c, 640, 480, 80, 70, r); blob(c, 960, 1240, 200, 40, r); }), { k: 0.55, soft: 26, warp: 26, edge: 0.05, bloom: 1.2 });
  wash('#edc57a', (c) => inside(c, () => { for (let i = 0; i < 6; i++) blob(c, 770 + r() * 30, 190 + i * 30, 50, 6, r); for (let i = 0; i < 6; i++) blob(c, 900 + r() * 60, 640 + i * 22, 90, 6, r); for (let i = 0; i < 7; i++) blob(c, 700 + r() * 60, 1250 + i * 30, 110, 8, r); for (let i = 0; i < 7; i++) blob(c, 1040 + r() * 60, 1770 + i * 30, 120, 9, r); }), { k: 0.5, soft: 9, warp: 12, edge: 0.1 });
  const ripples = (c, count, seed, w) => inside(c, () => { const q = rng(seed); for (let i = 0; i < count; i++) { const t = Math.pow(q(), 0.75), m = line[Math.floor(t * n)], y = m[1] + (q() - 0.5) * 150 * t, half = wide(t), x = m[0] + (q() - 0.5) * half * 1.9, l = half * (0.18 + q() * 0.42); stroke(c, [[x - l, y], [x - l * 0.3, y - 4 * t], [x + l * 0.4, y + 4 * t], [x + l, y]], 1, 1, (w + t * w * 3) * (0.5 + q())); } });
  wash('#5794a0', (c) => ripples(c, 104, 5, 1.9), { k: 0.52, warp: 6, scale: 50, edge: 0.7, bloom: 0.7 });
  wash('#24606b', (c) => ripples(c, 58, 16, 1.6), { k: 0.6, warp: 5, scale: 50, edge: 0.7, layer: 2 });
  p.lift((c) => ripples(c, 34, 27, 1.6), { k: 0.75, warp: 5, dry: 0.52 });

  // First bend: a small meadow where butterflies rest. The first head is their exact place.
  const grass = (c, x0, x1, y, count, tall, seed, w) => { const q = rng(seed); for (let i = 0; i < count; i++) { const x = x0 + q() * (x1 - x0), t = tall * (0.4 + q() * 0.7), l = (q() - 0.45) * t * 0.55, b = y + q() * 34 - Math.pow((x - (x0 + x1) / 2) / ((x1 - x0) / 2), 2) * 24; stroke(c, [[x, b], [x + l * 0.25, b - t * 0.55], [x + l, b - t]], w * (0.6 + q()) * 0.4, 0.4, 3); } };
  const heads = [['daisy', 432, 312, 40, 0.1, 410], ['pink', 330, 352, 36, -0.16, 360], ['violet', 520, 368, 32, 0.2, 480], ['gold', 236, 408, 32, -0.2, 280], ['pink', 572, 446, 28, 0.2, 545], ['gold', 400, 420, 28, -0.1, 412], ['daisy', 150, 458, 28, -0.2, 190], ['violet', 306, 462, 24, 0.1, 300], ['gold', 500, 470, 22, 0.1, 496]].map(([kind, x, y, R, turn, foot], i) => ({ kind, x, y, R, turn, foot, i, seed: 100 + i, flat: 0.64 + (i % 3) * 0.06 }));
  const KINDS = { daisy: [13, 0.16, 0.25], pink: [8, 0.3, 0.17], gold: [6, 0.42, 0.24], violet: [13, 0.16, 0.28] };
  heads.forEach((f) => { const [count, w] = KINDS[f.kind], q = rng(f.seed); f.petals = Array.from({ length: count }, (_, k) => { const a = ((k + (q() - 0.5) * 0.3) / count) * 6.283, len = f.R * (0.88 + q() * 0.2), b = f.R * w, at = (u, v) => { const X = Math.cos(a) * u - Math.sin(a) * v, Y = (Math.sin(a) * u + Math.cos(a) * v) * f.flat; return [f.x + X * Math.cos(f.turn) - Y * Math.sin(f.turn), f.y + X * Math.sin(f.turn) + Y * Math.cos(f.turn)]; }; return { ring: [at(f.R * 0.1, -b * 0.3), at(len * 0.55, -b), at(len * 0.95, -b * 0.6), at(len, 0), at(len * 0.95, b * 0.6), at(len * 0.55, b), at(f.R * 0.1, b * 0.3)], rib: [at(f.R * 0.2, 0), at(len * 0.8, 0)] }; }); });
  const heart = (c, f) => { c.beginPath(); c.ellipse(f.x, f.y - 2, f.R * KINDS[f.kind][2], f.R * KINDS[f.kind][2] * f.flat * 1.1, f.turn, 0, 7); c.fill(); };
  const stem = (f) => [[f.x, f.y + 3], [(f.x + f.foot) / 2 - f.turn * 14, (f.y + 560) / 2], [f.foot, 564]], some = (kind) => heads.filter((f) => f.kind === kind), each = (list, f) => list.forEach((h) => h.petals.forEach((q, i) => f(q, h, i)));
  wash('#8fae74', (c) => { grass(c, 90, 600, 548, 66, 130, 41, 7); grass(c, 120, 560, 566, 14, 70, 42, 6); }, { k: 0.75, warp: 3, edge: 0.6 });
  wash('#4f7c60', (c) => stroke(c, [[110, 536], [230, 556], [400, 566], [560, 548]], 30, 26, 0.8), { k: 0.6, soft: 13, warp: 14, edge: 0.05, bloom: 0.9 });
  wash('#3b6b50', (c) => { heads.forEach((f) => { stroke(c, stem(f), 3.4, 5, 0.1); const s = stem(f)[1]; leaf(c, s[0], s[1] + 10, f.R * 1.3, f.R * 0.3, f.turn > 0 ? -0.7 : Math.PI + 0.7); }); grass(c, 110, 590, 552, 40, 110, 51, 5); }, { k: 0.8, warp: 2.5, edge: 0.6, layer: 2 });
  p.lift((c) => { each(heads, (q) => fill(c, q.ring)); heads.forEach((f) => heart(c, f)); }, { k: 1, warp: 1.2 });
  for (const [kind, color, k, dark] of [['daisy', '#c9d8df', 0.45, '#8fa6b2'], ['pink', '#e3a0b2', 0.8, '#b65d78'], ['gold', '#eab83f', 0.95, '#b9741f'], ['violet', '#9a8fc9', 0.85, '#5a4b94']]) { wash(color, (c) => each(some(kind), (q, h, i) => (kind !== 'daisy' || i % 2) && fill(c, q.ring)), { k, warp: 1.2, edge: 0.6, edgeW: 5, bloom: 1.2 }); wash(dark, (c) => each(some(kind), (q, h) => stroke(c, q.rib, h.R * 0.1, 0.6, 0.2)), { k: 0.55, soft: 0.8, warp: 1.2, layer: 2 }); }
  p.lift((c) => heads.forEach((f) => heart(c, f)), { k: 1, warp: 0.8 }); wash('#d99a2b', (c) => heads.forEach((f) => heart(c, f)), { k: 1, warp: 0.8, edge: 0.8, edgeW: 5 });

  // Second bend: a leaning branch over the water. The bird stands on its top edge at (1332, 888).
  const limb = [[1900, 772], [1740, 826], [1600, 868], [1460, 894], [1332, 901], [1230, 884]], fork = [[1560, 876], [1500, 826], [1430, 800]], snag = [[1690, 842], [1660, 920], [1610, 970]];
  p.lift((c) => stroke(c, limb, 52, 10, 0.05), { k: 0.9, warp: 4 });
  wash('#9a7c62', (c) => { stroke(c, limb, 50, 9, 0.05); stroke(c, fork, 13, 3, 0.1); stroke(c, snag, 10, 3, 0.1); }, { k: 0.9, warp: 5, edge: 0.6, bloom: 1.1 });
  wash('#4e3d35', (c) => { stroke(c, limb.map(([x, y], i) => [x, y + 11 - i * 1.8]), 25, 4, 0.05); stroke(c, fork, 5, 2, 0.1); stroke(c, snag, 5, 2, 0.1); }, { k: 0.8, soft: 2, warp: 5, edge: 0.5, layer: 2 });
  const foliage = (c, count, seed, len, runs) => { const q = rng(seed); for (let i = 0; i < count; i++) { const a = runs[i % runs.length], k = Math.floor(q() * (a.length - 1)), f = q(); leaf(c, a[k][0] + (a[k + 1][0] - a[k][0]) * f, a[k][1] + (a[k + 1][1] - a[k][1]) * f, len * (0.6 + q() * 0.7), len * 0.26, q() * 3.6 - 0.3); } };
  wash('#9dbb74', (c) => foliage(c, 34, 7, 52, [fork, snag, limb.slice(0, 3)]), { k: 0.8, warp: 3, edge: 0.7, edgeW: 5, bloom: 1 });
  wash('#3f7358', (c) => foliage(c, 22, 9, 48, [fork, snag, limb.slice(0, 3)]), { k: 0.8, warp: 3, edge: 0.7, edgeW: 5, bloom: 1, layer: 2 });

  // Third bend: the otter's quiet water, with flat stones and reeds at the edge.
  const stones = [[238, 1604, 86, 28, 1], [368, 1662, 58, 19, 2], [1500, 1074, 70, 23, 3], [1590, 1026, 42, 14, 4]].map(([x, y, a, b, s]) => { const q = rng(500 + s * 7), top = Array.from({ length: 11 }, (_, k) => { const t = (k / 11) * 6.283, m = 1 + (q() - 0.5) * 0.2; return [x + Math.cos(t) * a * m, y + Math.sin(t) * b * m]; }), front = top.filter(([, Y]) => Y > y - b * 0.25).sort((u, v) => v[0] - u[0]), low = front.map(([X, Y]) => [x + (X - x) * 0.95, Y + b * 0.75]); return { x, y, a, b, top, front, low, side: [...front, ...[...low].reverse()] }; });
  const rock = (c) => stones.forEach((s) => { fill(c, s.top); fill(c, s.side); });
  wash('#24606b', (c) => stones.forEach((s) => { c.beginPath(); c.ellipse(s.x + 6, s.y + s.b * 1.6, s.a, s.b * 0.9, 0, 0, 7); c.fill(); }), { k: 0.5, soft: 9, warp: 6, edge: 0 });
  p.lift(rock, { k: 1, warp: 2.5 }); wash('#c9cdc8', rock, { k: 0.75, warp: 2.5, edge: 0.6, bloom: 1 });
  wash('#ecc98a', (c) => stones.forEach((s) => blob(c, s.x - s.a * 0.3, s.y - 4, s.a * 0.45, s.b * 0.4, r)), { k: 0.42, soft: 8, edge: 0 });
  wash('#5f747c', (c) => stones.forEach((s) => fill(c, s.side)), { k: 0.8, soft: 1, warp: 3, edge: 0.5, bloom: 1, layer: 2 });
  const seeds = [[96, 1330, 0.05], [168, 1378, 0.12], [40, 1390, -0.04]];
  wash('#93b077', (c) => { grass(c, 0, 220, 1720, 40, 330, 43, 9); grass(c, 200, 420, 1722, 24, 110, 44, 7); }, { k: 0.75, warp: 3, edge: 0.6 });
  wash('#35604f', (c) => { grass(c, 0, 200, 1724, 28, 370, 53, 6); grass(c, 200, 430, 1726, 16, 100, 54, 5); seeds.forEach(([x, y, a]) => stroke(c, [[x - a * 300, 1730], [x - a * 110, y + 150], [x, y]], 6, 3, 0.2)); }, { k: 0.85, warp: 3, edge: 0.6, layer: 2 });
  wash('#84573a', (c) => seeds.forEach(([x, y, a]) => stroke(c, [[x - a * 50, y + 62], [x, y - 10]], 18, 15, 0.4)), { k: 0.95, warp: 2.5, edge: 0.6, bloom: 1, layer: 2 });

  // Fourth bend: a bough in flower. The bird stands on its top edge at (1332, 2040).
  const bough = [[1900, 1800], [1770, 1900], [1620, 1980], [1470, 2036], [1332, 2055], [1210, 2036], [1120, 1984]], twigs = [[[1690, 1944], [1640, 1860], [1560, 1810]], [[1560, 2006], [1540, 2090], [1480, 2150]], [[1770, 1900], [1760, 2010], [1710, 2100]], [[1240, 2042], [1180, 2090], [1110, 2100]], [[1190, 2028], [1150, 1930], [1150, 1880]]];
  p.lift((c) => stroke(c, bough, 58, 8, 0.03), { k: 0.95, warp: 4 });
  wash('#8f7565', (c) => { stroke(c, bough, 56, 7, 0.03); twigs.forEach((t) => stroke(c, t, 11, 3, 0.1)); }, { k: 0.9, warp: 4, edge: 0.6, bloom: 1.2 });
  wash('#46352f', (c) => { stroke(c, bough.map(([x, y], i) => [x, y + 11 - i * 1.6]), 28, 3, 0.03); twigs.forEach((t) => stroke(c, t, 5, 2, 0.1)); }, { k: 0.8, soft: 2, warp: 5, edge: 0.5, bloom: 1.1, layer: 2 });
  const q = rng(78), all = [], free = (x, y) => !(x > 1220 && x < 1460 && y > 1780 && y < 2078);
  twigs.concat([bough.slice(0, 3)]).forEach((l) => { for (let k = 0; k < 20; k++) { const t = (0.2 + 0.8 * Math.sqrt(q())) * (l.length - 1.001), j = Math.floor(t), f = t - j, x = l[j][0] + (l[j + 1][0] - l[j][0]) * f + (q() - 0.5) * 70, y = l[j][1] + (l[j + 1][1] - l[j][1]) * f + (q() - 0.5) * 66, size = 19 + q() * 19; if (free(x, y) && !all.some((b) => Math.hypot(b.x - x, b.y - y) < (b.size + size) * 0.56)) all.push({ x, y, size, a: q() * 7, flat: 0.62 + q() * 0.38, turn: q() * 3 }); } });
  const petal = (f, k) => { const a = f.a + (k / 5) * 6.283, w = f.size * 0.46, at = (u, v) => { const X = Math.cos(a) * u - Math.sin(a) * v, Y = (Math.sin(a) * u + Math.cos(a) * v) * f.flat; return [f.x + X * Math.cos(f.turn) - Y * Math.sin(f.turn), f.y + X * Math.sin(f.turn) + Y * Math.cos(f.turn)]; }, z = f.size; return [at(z * 0.08, -w * 0.2), at(z * 0.55, -w), at(z * 0.96, -w * 0.62), at(z * 0.88, 0), at(z * 0.96, w * 0.62), at(z * 0.55, w), at(z * 0.08, w * 0.2)]; };
  const bloom = (f) => all.forEach((h, i) => { for (let k = 0; k < 5; k++) f(petal(h, k), h, k, i); });
  wash('#eeb9c6', (c) => all.forEach((h, i) => i % 2 && blob(c, h.x + 5, h.y + 4, h.size * 1.5, h.size * 1.3, r)), { k: 0.4, soft: 13, warp: 12, edge: 0, bloom: 1.2 });
  wash('#7fa35c', (c) => foliage(c, 30, 71, 46, twigs), { k: 0.9, warp: 3, edge: 0.7, edgeW: 5, bloom: 1 });
  p.lift((c) => bloom((s) => fill(c, s)), { k: 1, warp: 1.3 });
  wash('#f0c9d3', (c) => bloom((s) => fill(c, s)), { k: 0.5, warp: 1.3, edge: 0.6, edgeW: 6, bloom: 1.9 });
  wash('#d98fa6', (c) => bloom((s, h, k, i) => (k + i) % 3 === 0 && fill(c, s)), { k: 0.42, soft: 3, warp: 2, edge: 0.3, edgeW: 5, bloom: 1.5 });
  wash('#a94c68', (c) => bloom((s, h) => stroke(c, [[h.x, h.y], [h.x + (s[3][0] - h.x) * 0.5, h.y + (s[3][1] - h.y) * 0.5]], h.size * 0.16, 1, 0.1)), { k: 0.65, soft: 1, warp: 1.3, layer: 2 });
  wash('#d8973c', (c) => all.forEach((h) => { for (let k = 0; k < 6; k++) { const a = h.a + k * 1.05 + 0.5, d = h.size * 0.36; c.beginPath(); c.arc(h.x + Math.cos(a) * d, h.y + Math.sin(a) * d * h.flat, 2.4, 0, 7); c.fill(); } }), { k: 1, warp: 1, layer: 2 });

  // Tufts of grass follow the shore, and taller grass closes the bottom right corner.
  const by = (list, y) => list.reduce((a, b) => (Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a)), tufts = [[L, 250, 24, 10], [L, 600, 44, 4], [L, 672, 40, 4], [R, 760, 44, 34], [L, 1010, 40, 26], [R, 1130, 44, 34], [R, 1330, 50, 36], [R, 1640, 40, 30], [L, 1725, 54, 6], [L, 1750, 40, 6], [R, 1905, 60, 40], [R, 2250, 60, 40]].map(([list, y, w, drop]) => { const [X, Y] = by(list, y); return [X, Y + drop, w]; });
  wash('#8fae74', (c) => { tufts.forEach(([x, y, w], i) => grass(c, x - w, x + w, y, 9, 50 + y * 0.022, 300 + i, 6)); grass(c, 1560, 1860, 2400, 50, 330, 45, 11); }, { k: 0.78, warp: 3, edge: 0.6 });
  wash('#35604f', (c) => { tufts.forEach(([x, y, w], i) => grass(c, x - w, x + w, y + 2, 6, 46 + y * 0.022, 330 + i, 4)); grass(c, 1590, 1860, 2404, 34, 370, 55, 7); }, { k: 0.82, warp: 3, edge: 0.6, layer: 2 });

  p.wc.fillStyle = '#000'; rock(p.wc); grass(p.wc, 0, 420, 1722, 40, 300, 43, 40); grass(p.wc, 1560, 1860, 2400, 50, 330, 45, 40);

  // Pencil: shorelines in loose pieces, then the drawn things.
  const piece = (list, y0, y1, seed) => { const l = near(y0, y1, list).filter((_, i) => i % 4 === 0); if (l.length > 2) p.pencil(l, { seed, alpha: 0.5 }); };
  piece(L, 170, 560, 2); piece(L, 600, 980, 3); piece(R, 300, 640, 4); piece(R, 700, 1080, 5); piece(L, 1000, 1200, 6); piece(R, 1180, 1480, 7); piece(L, 1360, 1640, 8); piece(R, 1640, 1900, 9); piece(L, 1700, 1920, 10); piece(R, 1960, 2360, 11); piece(L, 2120, 2380, 12);
  const side = (l, a, b, d) => l.map(([x, y], i) => { const m = l.length - 1, u = l[Math.max(0, i - 1)], v = l[Math.min(m, i + 1)], s = Math.hypot(v[0] - u[0], v[1] - u[1]), w = ((a + ((b - a) * i) / m) / 2) * d; return [x - ((v[1] - u[1]) / s) * w, y + ((v[0] - u[0]) / s) * w]; });
  for (const d of [-1, 1]) { p.pencil(side(limb, 50, 9, d), { seed: 20 + d, alpha: 0.65 }); p.pencil(side(bough, 56, 7, d), { seed: 24 + d, alpha: 0.65 }); } p.pencil(fork, { seed: 28, alpha: 0.5 }); p.pencil(snag, { seed: 29, alpha: 0.5 }); twigs.forEach((t, i) => p.pencil(t, { seed: 30 + i, alpha: 0.45, passes: 1 }));
  p.erase((c) => { each(heads, (z) => fill(c, z.ring)); bloom((s) => fill(c, s)); rock(c); });
  each(heads, (z, h, i) => p.pencil(z.ring, { seed: h.seed * 20 + i, alpha: 0.5, passes: 1, loose: 0.6, width: 1.3 })); bloom((s, h, k, i) => p.pencil(s, { seed: 700 + i * 9 + k, alpha: 0.42, passes: 1, loose: 0.7, width: 1.3 }));
  stones.forEach((s, i) => { p.pencil(s.top, { closed: true, seed: 40 + i, alpha: 0.6, loose: 1.1 }); p.pencil([s.front[0], ...s.low, s.front.at(-1)], { seed: 50 + i, alpha: 0.55, loose: 1.1 }); });
  seeds.forEach(([x, y, a], i) => p.pencil([[x - 9 - a * 50, y + 62], [x - 9, y], [x, y - 16], [x + 9, y], [x + 9 - a * 50, y + 62]], { seed: 60 + i, alpha: 0.55, loose: 0.9 }));
  { const z = rng(85); for (let i = 0; i < 26; i++) { const t = 0.12 + z() * 0.86, m = line[Math.floor(t * n)], half = wide(t), l = half * (0.2 + z() * 0.3), x = m[0] + (z() - 0.5) * half * 0.8, y = m[1] + (z() - 0.5) * 60; p.pencil([[x - l, y], [x, y - 4], [x + l, y + 2]], { seed: i + 170, alpha: 0.3, passes: 1 }); } }
  return p;
}
