// The closing part: a guitar leaning on a tree beside the water, in low gold light.
import { Painter, rng, fill, poly, stroke, blob, leaf } from './painter.js';

export function guitar() {
  const W = 2160, H = 1300, p = new Painter(W, H), r = rng(47), line = 640, sun = [1080, 520];
  // A slightly finer grain keeps so much detail light to load.
  const wash = (color, draw, o) => p.wash(color, draw, { grain: 0.15, ...o });
  // Evening light: gold spreading from a low sun, cool air above.
  wash('#b9cfd8', (c) => fill(c, [[900, 60], [1400, -60], [2320, -100], [2320, 420], [1700, 380], [1300, 260], [960, 250]]), { k: 0.7, soft: 80, warp: 80, scale: 200, edge: 0.05, bloom: 1.2 });
  wash('#f2c879', (c) => { blob(c, sun[0] + 60, sun[1] - 20, 400, 200, r); }, { k: 0.62, soft: 90, warp: 50, edge: 0, bloom: 0.9 });
  wash('#e7a765', (c) => { blob(c, sun[0] + 30, sun[1] + 60, 330, 60, r); }, { k: 0.4, soft: 44, warp: 30, edge: 0 });
  p.lift((c) => { c.beginPath(); c.arc(sun[0], sun[1], 46, 0, 7); c.fill(); }, { k: 0.95, soft: 5, warp: 3 });
  const trees = (c, x0, x1, base, tall, seed, fade) => { const q = rng(seed); for (let x = x0; x < x1; x += tall * (0.16 + q() * 0.24)) { const t = tall * (0.45 + q() * 0.75), w = t * (0.22 + q() * 0.18); for (let i = 0; i < 7; i++) { const k = i / 7; blob(c, x + (q() - 0.5) * w * 0.8, base - t * k * 0.92, w * (1 - k * 0.7), t * 0.13, q, 0.35); } } const g = c.createLinearGradient(0, base - fade, 0, base + 14); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.9)'); c.fillStyle = g; c.fillRect(-100, base - fade, W + 200, fade + 240); };
  wash('#93b3b0', (c) => trees(c, 800, 1000, line - 4, 90, 3, 60), { k: 0.5, soft: 12, warp: 16, edge: 0.1, bloom: 0.9 });
  wash('#7fa58e', (c) => trees(c, 1210, 2300, line, 190, 9, 90), { k: 0.7, soft: 7, warp: 14, edge: 0.35, bloom: 1.1 }); p.skyline(1200, 1420, 9, line);
  wash('#3f7568', (c) => trees(c, 1960, 2300, line + 6, 280, 12, 70), { k: 0.7, soft: 4, warp: 14, edge: 0.4, bloom: 1.2 }); p.skyline(1960, 2160, 12, line);

  const river = [[720, line + 6], [1100, line - 3], [1700, line + 2], [2320, line], [2320, 1420], [400, 1420], [430, 1270], [590, 1130], [560, 980], [660, 850], [640, 740]];
  const bank = [[2320, 940], [2000, 980], [1700, 1010], [1420, 1056], [1210, 1130], [1080, 1220], [1030, 1300], [1030, 1420], [2320, 1420]];
  p.wc.fillStyle = '#fff'; fill(p.wc, river); p.wc.fillStyle = '#000'; fill(p.wc, bank);
  wash('#a6c8d0', (c) => fill(c, river), { k: 0.78, soft: 9, warp: 28, scale: 130, edge: 0.45, bloom: 1.1 });
  const inside = (c, f) => { c.save(); c.beginPath(); river.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip(); f(c); c.restore(); };
  wash('#eebb62', (c) => inside(c, () => { for (let i = 0; i < 17; i++) { const y = line + 14 + i * i * 2; blob(c, sun[0] - i * 5 + (r() - 0.5) * 50, y, 90 + r() * 90, 6 + i * 0.9, r); } }), { k: 0.75, soft: 9, warp: 12, edge: 0.1 });
  wash('#4a8580', (c) => inside(c, () => { for (let i = 0; i < 26; i++) blob(c, 1330 + r() * 860, line + 30 + r() * 150, 44 + r() * 50, 40 + r() * 50, r); }), { k: 0.5, soft: 18, warp: 18, edge: 0.1, bloom: 1.1 });
  const ripples = (c, n, seed, w) => inside(c, () => { const q = rng(seed); for (let i = 0; i < n; i++) { const t = Math.pow(q(), 0.8), y = line + 24 + t * 640, x = 520 + q() * 1000, l = (50 + t * 250) * (0.4 + q() * 0.8); stroke(c, [[x - l, y], [x - l * 0.3, y - 4 * t], [x + l * 0.4, y + 4 * t], [x + l, y]], 1, 1, (w + t * w * 5) * (0.5 + q())); } });
  wash('#5794a0', (c) => ripples(c, 42, 5, 2.4), { k: 0.5, warp: 7, scale: 50, edge: 0.7, bloom: 0.7 });
  wash('#24606b', (c) => ripples(c, 26, 16, 2), { k: 0.6, warp: 6, scale: 50, edge: 0.7, layer: 2 });
  p.lift((c) => ripples(c, 13, 27, 1.8), { k: 0.75, warp: 5, dry: 0.55 });

  // The bank, with gold where the sun reaches it.
  p.lift((c) => fill(c, bank), { k: 0.95, warp: 14, scale: 80 });
  wash('#a3bb80', (c) => fill(c, bank), { k: 0.85, soft: 4, warp: 18, scale: 80, edge: 0.55, bloom: 0.8 });
  wash('#e0b354', (c) => fill(c, [[1080, 1210], [1230, 1130], [1430, 1066], [1640, 1040], [1560, 1130], [1300, 1200], [1140, 1290]]), { k: 0.55, soft: 28, warp: 24, edge: 0 });
  wash('#4f7c60', (c) => { for (let i = 0; i < 26; i++) blob(c, 1300 + r() * 960, 1190 + r() * 150, 60 + r() * 70, 22 + r() * 34, r, 0.4); }, { k: 0.55, soft: 12, warp: 22, edge: 0.2, bloom: 1.2 });

  // A low branch comes from behind the trunk and hangs over the water.
  const limb = [[1720, 250], [1610, 160], [1500, 122], [1380, 134], [1270, 196], [1200, 280]], twigs = [[[1500, 122], [1430, 60], [1350, 30]], [[1380, 134], [1350, 210], [1340, 290]], [[1560, 140], [1530, 70], [1540, 0]], [[1270, 196], [1190, 190], [1120, 220]]];
  const right = [[2010, 60], [2110, 100], [2190, 190]];
  p.lift((c) => stroke(c, limb, 58, 6, 0.05), { k: 0.9, warp: 4 });
  wash('#8f7e6c', (c) => { stroke(c, limb, 58, 6, 0.05); stroke(c, right, 26, 6, 0.05); twigs.forEach((t) => stroke(c, t, 8, 2, 0.1)); }, { k: 0.9, warp: 4, edge: 0.6, bloom: 1.1 }); wash('#453f3b', (c) => stroke(c, limb.map(([x, y], i) => [x, y + 11 - i * 2]), 26, 2, 0.05), { k: 0.7, soft: 2, warp: 4, edge: 0.4, layer: 2 });
  const outlines = [], foliage = (c, n, seed, L) => { const q = rng(seed), runs = [limb.slice(3), ...twigs, right.slice(1)]; for (let i = 0; i < n; i++) { const a = runs[i % runs.length], k = q() * (a.length - 1), j = Math.min(a.length - 2, Math.floor(k)), f = k - j, l = [a[j][0] + (a[j + 1][0] - a[j][0]) * f + (q() - 0.5) * 30, a[j][1] + (a[j + 1][1] - a[j][1]) * f + (q() - 0.4) * 30, L * (0.6 + q() * 0.7), L * 0.24, 0.5 + q() * 2.3]; leaf(c, ...l); if (i % 3 === 0) outlines.push(l); } };
  wash('#a9bf62', (c) => foliage(c, 84, 71, 60), { k: 0.8, warp: 4, edge: 0.7, edgeW: 5, bloom: 1 });
  wash('#3f7358', (c) => foliage(c, 52, 73, 54), { k: 0.8, warp: 3, edge: 0.7, edgeW: 5, bloom: 1, layer: 2 });

  // The tree: a broad trunk that spreads into roots.
  const trunk = [[1590, -90], [1600, 120], [1596, 360], [1606, 600], [1590, 820], [1548, 980], [1450, 1090], [1560, 1086], [1680, 1070], [1760, 1116], [1850, 1096], [1960, 1120], [2050, 1098], [2150, 1118], [2170, 1096], [2070, 1010], [2010, 880], [1980, 640], [1990, 380], [2030, 150], [2110, -90]];
  p.lift((c) => fill(c, trunk), { k: 1, warp: 6, seed: 900 });
  wash('#a39584', (c) => fill(c, trunk), { k: 0.9, warp: 6, seed: 900, edge: 0.6, bloom: 0.7 });
  wash('#5f5a56', (c) => fill(c, [[1790, -90], [1800, 300], [1790, 640], [1800, 900], [1880, 1050], [2050, 1090], [2150, 1108], [2160, 1094], [2066, 1010], [2005, 880], [1975, 640], [1985, 380], [2025, 150], [2105, -90]]), { k: 0.75, soft: 22, warp: 20, edge: 0.1, bloom: 0.9 });
  wash('#eabf72', (c) => stroke(c, [[1616, -60], [1624, 300], [1628, 640], [1612, 860], [1560, 1020]], 40, 40, 0.1), { k: 0.6, soft: 16, warp: 12, edge: 0 });
  const bark = Array.from({ length: 34 }, (_, i) => { const q = rng(200 + i), u = 0.06 + q() * 0.9, y = -40 + q() * 960, L = 90 + q() * 200, at = (Y) => { const t = Math.max(0, Y - 820) / 260, k = u - 0.5; return [1795 + k * (390 + t * t * 320) + Math.sin(Y / 90 + i) * 7, Y]; }; return [at(y), at(y + L * 0.35), at(y + L * 0.7), at(y + L)]; });
  wash('#453f3b', (c) => bark.forEach((l, i) => stroke(c, l, 1.6, 1, 3 + (i % 4) * 2)), { k: 0.42, soft: 1, warp: 7, edge: 0.4, bloom: 1.4, layer: 2 });
  wash('#7f9c4c', (c) => { for (let i = 0; i < 26; i++) { const t = r(); blob(c, 1850 + r() * 130, 560 + t * 460, 20 + r() * 26, 16 + r() * 22, r, 0.35); } }, { k: 0.55, soft: 4, warp: 12, edge: 0.4, bloom: 1.2 });

  // The guitar, in millimeters from the foot of its body: `u` runs up the strings and `v` across them.
  const S = 0.93, tilt = 0.2, up = [Math.sin(tilt), -Math.cos(tilt)], over = [Math.cos(tilt), Math.sin(tilt)], foot = [1512 - up[0] * 502 * S, 715 - up[1] * 502 * S];
  const at = (u, v) => [foot[0] + (up[0] * u + over[0] * v) * S, foot[1] + (up[1] * u + over[1] * v) * S];
  const half = [[0, 0], [5, 62], [22, 122], [56, 164], [96, 182], [136, 185], [178, 175], [218, 153], [254, 131], [290, 121], [326, 125], [362, 136], [400, 141], [434, 133], [462, 108], [480, 70], [488, 30]];
  const outline = [...half.map(([u, v]) => at(u, v)), ...half.slice(1).reverse().map(([u, v]) => at(u, -v))];
  const deep = outline.map(([x, y]) => [x + 34, y - 6]);
  const quad = (c, u0, v0, u1, v1) => poly(c, [at(u0, -v0), at(u0, v0), at(u1, v1), at(u1, -v1)]);
  const board = [[378, 31], [815, 26]], head = [at(812, -27), at(836, -31), at(880, -36), at(950, -39), at(985, -40), at(998, -26), at(1004, -10), at(1004, 10), at(998, 26), at(985, 40), at(950, 39), at(880, 36), at(836, 31), at(812, 27)];
  const round = (c, u, v, a, b = a) => { const [x, y] = at(u, v); c.beginPath(); c.ellipse(x, y, a * S, b * S, tilt, 0, 7); c.fill(); };
  const pegs = [858, 906, 954].flatMap((u) => [[u, -1], [u, 1]]), hole = 325, saddle = 165;
  const strings = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => { const [pu] = pegs[[4, 2, 0, 1, 3, 5][Math.round(k + 2.5)]]; return { low: at(saddle, k * 11.4), nut: at(815, k * 8.4), peg: at(pu, Math.sign(k) * 22), k }; });
  // Its shadow falls to the right, on the trunk and the grass.
  wash('#4a5a66', (c) => { fill(c, outline.map(([x, y]) => [x + 74, y + 6])); stroke(c, [at(480, 40), at(700, 60), at(860, 66)].map(([x, y]) => [x + 20, y]), 60, 70, 0); fill(c, [[1420, 1172], [1560, 1130], [1800, 1140], [1900, 1180], [1700, 1216], [1480, 1204]]); }, { k: 0.5, soft: 13, warp: 9, edge: 0.05, bloom: 1.1, layer: 2 });
  const solid = (c) => { fill(c, outline); fill(c, deep); quad(c, 470, 33, 815, 27); poly(c, head); pegs.forEach(([u, s]) => round(c, u, s * 54, 13, 9)); };
  p.lift(solid, { k: 1, warp: 1.5 });
  wash('#8c5433', (c) => { fill(c, deep); }, { k: 0.95, warp: 1.5, edge: 0.6, bloom: 1.1 });
  p.lift((c) => fill(c, outline), { k: 1, warp: 1.5 });
  wash('#e6b76a', (c) => fill(c, outline), { k: 0.95, warp: 1.5, edge: 0.7, edgeW: 12, bloom: 0.9 });
  wash('#c98a45', (c) => { fill(c, outline); c.globalCompositeOperation = 'destination-out'; fill(c, half.concat(half.slice(1).reverse().map(([u, v]) => [u, -v])).map(([u, v]) => at(250 + (u - 250) * 0.8 + 6, v * 0.74 - 14))); c.globalCompositeOperation = 'source-over'; }, { k: 0.5, soft: 16, warp: 6, edge: 0.1, bloom: 1 });
  wash('#b97f3e', (c) => { for (let i = 0; i < 26; i++) { const v = -165 + i * 13.2 + (r() - 0.5) * 6, u = 30 + r() * 120; const reach = half.findIndex(([, w]) => w > Math.abs(v) + 12); if (reach < 0) continue; stroke(c, [at(Math.max(u, half[reach][0] + 10), v), at(u + 90, v + 1), at(Math.min(u + 180 + r() * 60, Math.abs(v) > 105 ? 220 : 430), v)], 1.6, 1, 0.6); } }, { k: 0.4, warp: 1.5, edge: 0.3, layer: 2 });
  // Sound hole with its ring, then the bridge.
  const ringed = (c, R, w) => { const [x, y] = at(hole, 0); c.lineWidth = w; c.beginPath(); c.arc(x, y, R * S, 0, 7); c.stroke(); };
  wash('#8a4f2c', (c) => ringed(c, 63, 9), { k: 0.75, warp: 1, edge: 0.6, edgeW: 4, layer: 2 });
  p.lift((c) => round(c, hole, 0, 49), { k: 1, warp: 1 }); wash('#5a3826', (c) => round(c, hole, 0, 49), { k: 0.95, warp: 1, edge: 0.6 }); wash('#1d1310', (c) => { c.save(); const [x, y] = at(hole, 0); c.beginPath(); c.arc(x, y, 49 * S, 0, 7); c.clip(); round(c, hole + 12, -9, 50); c.restore(); }, { k: 0.8, soft: 4, warp: 1.5, edge: 0.2, layer: 2 });
  const bridge = [at(148, -92), at(146, -40), at(144, 0), at(146, 40), at(148, 92), at(158, 97), at(170, 92), at(178, 42), at(180, 0), at(178, -42), at(170, -92), at(158, -97)];
  wash('#7a4a2a', (c) => fill(c, bridge.map(([x, y]) => [x + 7, y + 8])), { k: 0.55, soft: 4, warp: 1.5, edge: 0, layer: 2 });
  p.lift((c) => fill(c, bridge), { k: 1, warp: 1 }); wash('#4b2e22', (c) => fill(c, bridge), { k: 0.95, warp: 1, edge: 0.6, edgeW: 5, bloom: 1.2, layer: 2 });
  p.lift((c) => strings.forEach(({ k }) => round(c, 156, k * 11.4, 3.2)), { k: 0.75, warp: 0.5 });
  // Neck, dark fingerboard with frets, and the head.
  wash('#9a6540', (c) => { quad(c, 470, 33, 815, 27); }, { k: 0.9, warp: 1, edge: 0.6, edgeW: 5, bloom: 0.3 });
  p.lift((c) => quad(c, board[0][0], board[0][1], board[1][0], board[1][1]), { k: 1, warp: 0.8 });
  wash('#5a4038', (c) => quad(c, board[0][0], board[0][1], board[1][0], board[1][1]), { k: 0.95, warp: 0.8, edge: 0.5, edgeW: 5, bloom: 0.3 });
  const frets = Array.from({ length: 18 }, (_, i) => 815 - 650 * (1 - Math.pow(2, -(i + 1) / 12)));
  p.lift((c) => { c.lineCap = 'butt'; frets.forEach((u) => { const w = 26 + ((815 - u) / 437) * 5; c.lineWidth = 2.6; c.beginPath(); c.moveTo(...at(u, -w)); c.lineTo(...at(u, w)); c.stroke(); }); [[3, 4], [5, 6], [7, 8], [9, 10]].forEach(([, n]) => round(c, (frets[n - 2] + frets[n - 1]) / 2, 0, 4)); }, { k: 0.72, warp: 0.8 });
  wash('#9a5f38', (c) => poly(c, head), { k: 0.95, warp: 1, edge: 0.7, edgeW: 6, bloom: 0.4 }); wash('#5b3524', (c) => poly(c, [at(812, 4), at(1002, 10), at(998, 26), at(985, 40), at(950, 39), at(880, 36), at(836, 31), at(812, 27)]), { k: 0.5, soft: 7, warp: 2, edge: 0, layer: 2 });
  wash('#c9c2ae', (c) => pegs.forEach(([u, s]) => round(c, u, s * 54, 13, 9)), { k: 0.8, warp: 0.8, edge: 0.7, edgeW: 4 }); wash('#6a5a4a', (c) => pegs.forEach(([u, s]) => { stroke(c, [at(u, s * 36), at(u, s * 46)], 4, 4, 0); round(c, u, s * 22, 5); }), { k: 0.8, warp: 0.6, layer: 2 });
  p.lift((c) => { stroke(c, [at(812, -27), at(812, 27)], 7, 7, 0); stroke(c, [at(163, -40), at(163, 40)], 5, 5, 0); strings.forEach(({ low, nut, peg, k }) => { stroke(c, [low, nut], 1.7 - k * 0.1, 1.5, 0); stroke(c, [nut, peg], 1.5, 1.5, 0); }); }, { k: 0.8, warp: 0.4 });
  p.lift((c) => { stroke(c, [at(70, -158), at(120, -168), at(170, -160)], 9, 4, 0.6); stroke(c, [at(370, -122), at(400, -127), at(430, -118)], 7, 3, 0.6); }, { k: 0.6, soft: 3, warp: 2 });

  wash('#4f7c60', (c) => { stroke(c, [[1290, 1168], [1420, 1196], [1590, 1180]], 26, 22, 0.4); stroke(c, [[1560, 1110], [1760, 1136], [1960, 1138], [2160, 1130]], 24, 24, 0.4); }, { k: 0.6, soft: 11, warp: 14, edge: 0, bloom: 1, layer: 2 });
  // Grass in front of its foot, a few fallen leaves, small flowers, and reeds at the corners.
  const grass = (c, x0, x1, y, n, tall, seed, w) => { const q = rng(seed); for (let i = 0; i < n; i++) { const x = x0 + q() * (x1 - x0), t = tall * (0.4 + q() * 0.7), l = (q() - 0.45) * t * 0.6, b = y + q() * 30; stroke(c, [[x, b], [x + l * 0.25, b - t * 0.55], [x + l, b - t]], w * (0.6 + q()) * (y < 1300 ? 0.3 : 1), 0.4, y < 1300 ? 4 : 0.5); } };
  wash('#8fae62', (c) => { grass(c, 1250, 1640, 1206, 46, 74, 41, 6); grass(c, 1560, 2200, 1136, 44, 84, 42, 7); grass(c, 1060, 2240, 1330, 46, 150, 44, 8); grass(c, 1960, 2240, 1340, 26, 330, 45, 10); grass(c, 330, 640, 1340, 22, 250, 46, 8); }, { k: 0.8, warp: 3, edge: 0.6 });
  wash('#35604f', (c) => { grass(c, 1260, 1620, 1212, 26, 66, 51, 4); grass(c, 1640, 2200, 1146, 20, 80, 52, 5); grass(c, 1080, 2240, 1336, 28, 140, 54, 6); grass(c, 2000, 2240, 1340, 18, 380, 55, 7); grass(c, 330, 600, 1340, 15, 290, 56, 5); }, { k: 0.8, warp: 3, edge: 0.6, layer: 2 });
  const fallen = [[1210, 1220, 40, 10, -0.4], [1690, 1206, 36, 9, 0.3], [1820, 1236, 42, 11, 2.7], [1360, 1262, 34, 9, 0.7]];
  p.lift((c) => fallen.forEach((l) => leaf(c, ...l)), { k: 1, warp: 1.5 }); wash('#d9973a', (c) => fallen.forEach((l) => leaf(c, ...l)), { k: 0.95, warp: 1.5, edge: 0.7, edgeW: 5 });
  p.wc.fillStyle = '#000'; solid(p.wc); fill(p.wc, trunk); grass(p.wc, 330, 640, 1340, 30, 280, 46, 24);

  // Pencil.
  p.pencil([[700, line + 2], [1100, line - 5], [1590, line]], { seed: 2, alpha: 0.5 }); p.pencil([[640, 740], [660, 850], [560, 980], [590, 1130], [440, 1260]], { seed: 3, alpha: 0.5 }); p.pencil([[1280, 1100], [1210, 1130], [1080, 1220], [1030, 1300]], { seed: 4, alpha: 0.5 });
  p.pencil(trunk.slice(0, 7), { seed: 5, alpha: 0.6 }); p.pencil(trunk.slice(13), { seed: 6, alpha: 0.6 }); bark.forEach((l, i) => i % 4 === 0 && p.pencil(l.map(([x, y]) => [x + 5, y]), { seed: 20 + i, alpha: 0.4, passes: 1 }));
  p.pencil(limb.slice(1), { seed: 7, alpha: 0.5 }); outlines.slice(0, 26).forEach(([x, y, L, w, t], i) => { const q = (u, v) => [x + Math.cos(t) * u - Math.sin(t) * v, y + Math.sin(t) * u + Math.cos(t) * v]; p.pencil([q(0, 0), q(L * 0.4, -w * 0.5), q(L, 0)], { seed: i + 90, alpha: 0.4, passes: 1, loose: 0.8 }); });
  p.erase(solid);
  const fine = { loose: 0.7, width: 1.8 };
  p.pencil(outline, { ...fine, closed: true, seed: 30, alpha: 0.68 }); p.pencil(deep.slice(2, 17), { ...fine, seed: 31, alpha: 0.6 });
  p.pencil(half.concat(half.slice(1).reverse().map(([u, v]) => [u, -v])).map(([u, v]) => at(244 + (u - 244) * 0.965, v * 0.95)), { closed: true, seed: 32, alpha: 0.32, passes: 1, loose: 0.6, width: 1.3 });
  p.erase((c) => { quad(c, 378, 31, 815, 26); fill(c, bridge); });
  const ring = (R) => Array.from({ length: 16 }, (_, i) => { const [x, y] = at(hole, 0), a = i * 0.3927; return [x + Math.cos(a) * R * S, y + Math.sin(a) * R * S]; }); p.pencil(ring(49), { ...fine, closed: true, seed: 33, alpha: 0.7 }); p.pencil(ring(69), { ...fine, closed: true, seed: 34, alpha: 0.4, passes: 1 });
  p.erase((c) => quad(c, 378, 31, 420, 30));
  p.pencil(bridge, { ...fine, closed: true, seed: 35, alpha: 0.6, passes: 1 });
  for (const s of [-1, 1]) p.pencil([at(378, 31 * s), at(600, 28.5 * s), at(815, 26 * s)], { ...fine, seed: 36 + s, alpha: 0.65 }); p.pencil([at(378, -31), at(378, 31)], { ...fine, seed: 38, alpha: 0.6, passes: 1 });
  for (let i = 0; i < head.length; i++) p.pencil([head[i], head[(i + 1) % head.length]], { ...fine, seed: 40 + i, alpha: 0.62, passes: 1 });
  pegs.forEach(([u, s], i) => p.pencil([at(u + 9, s * 44), at(u + 9, s * 62), at(u, s * 68), at(u - 9, s * 62), at(u - 9, s * 44)], { ...fine, closed: true, seed: 60 + i, alpha: 0.6, passes: 1 }));
  strings.forEach(({ low, k }, i) => p.pencil([low, at(276, k * 11)], { seed: 70 + i, alpha: 0.42, passes: 1, loose: 0.2, width: 1 }));
  { const q = rng(83); for (let i = 0; i < 16; i++) { const x = i < 10 ? 1980 + q() * 180 : 340 + q() * 260, t = 130 + q() * 200, l = (q() - 0.45) * 110; p.pencil([[x, 1296], [x + l * 0.3, 1296 - t * 0.6], [x + l, 1296 - t]], { seed: i + 130, alpha: 0.4, passes: 1 }); } }
  { const q = rng(85); for (let i = 0; i < 12; i++) { const t = q(), y = line + 50 + t * 440, x = 760 + q() * 380, l = 50 + t * 100; p.pencil([[x - l, y], [x, y - 4], [x + l, y + 2]], { seed: i + 170, alpha: 0.3, passes: 1 }); } }
  return p;
}
