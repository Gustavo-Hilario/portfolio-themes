// The first screen: a river at first light, seen from a flat stone on the near bank.
import { Painter, rng, fill, poly, stroke, blob, leaf } from './painter.js';

export function hero() {
  const W = 2160, H = 1350, p = new Painter(W, H), r = rng(11);
  const horizon = 640;
  // Light first: gold around the low sun, cool mist around it, and clean paper on the left for the words.
  const sun = [1545, 415];
  p.wash('#f2c879', (c) => { blob(c, sun[0], sun[1] + 10, 330, 190, r); }, { k: 0.5, soft: 95, warp: 30, edge: 0, grain: 0.25 });
  p.wash('#b4cdd8', (c) => { fill(c, [[1010, -80], [1500, 60], [2300, -100], [2300, 420], [1900, 330], [1500, 210], [1150, 260]]); }, { k: 0.75, soft: 60, warp: 60, scale: 190, edge: 0.1, bloom: 0.8 });
  p.wash('#c3d6dc', (c) => { fill(c, [[780, 480], [1200, 430], [1240, 600], [760, 640], [420, 610]]); }, { k: 0.5, soft: 55, warp: 40, scale: 150, edge: 0, bloom: 0.6 });
  p.lift((c) => { c.beginPath(); c.arc(sun[0], sun[1], 50, 0, 7); c.fill(); }, { k: 0.92, soft: 5, warp: 3 });

  // Three rows of trees, each nearer, darker and sharper. Their feet dissolve in mist.
  const trees = (c, x0, x1, base, tall, seed, fade) => {
    const q = rng(seed); for (let x = x0; x < x1; x += tall * (0.16 + q() * 0.24)) { const t = tall * (0.45 + q() * 0.75) * Math.min(1, (x - x0) / 260 + 0.25), w = t * (0.2 + q() * 0.18);
      for (let i = 0; i < 7; i++) { const k = i / 7; blob(c, x + (q() - 0.5) * w * 0.8, base - t * k * 0.92, w * (1 - k * 0.72), t * 0.13, q, 0.35); } }
    const g = c.createLinearGradient(0, base - fade, 0, base + 14); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.92)'); c.fillStyle = g; c.fillRect(-100, base - fade, W + 200, fade + 240);
  };
  p.wash('#8fb0bb', (c) => trees(c, 760, 2300, horizon - 6, 230, 3, 150), { k: 0.55, soft: 15, warp: 16, edge: 0.15, bloom: 0.7 });
  p.wash('#6d9a92', (c) => trees(c, 1130, 1480, horizon, 175, 8, 80), { k: 0.75, soft: 5, warp: 12, edge: 0.4, bloom: 0.8 }); p.skyline(1130, 1500, 8, horizon);
  p.wash('#5b8b86', (c) => trees(c, 1610, 2300, horizon + 4, 300, 21, 90), { k: 0.9, soft: 4, warp: 14, edge: 0.45, bloom: 0.9 }); p.skyline(1610, 2160, 21, horizon);
  p.wash('#2f6266', (c) => { trees(c, 1830, 2300, horizon + 8, 250, 33, 60); }, { k: 0.85, soft: 2, warp: 12, edge: 0.5, bloom: 1, layer: 2 }); p.skyline(1830, 2160, 33, horizon);

  // The river comes from the far bend, widens, and leaves at the bottom left.
  const river = [[1150, horizon + 4], [1640, horizon - 2], [2300, horizon + 22], [2300, 800], [1960, 860], [1600, 960], [1440, 1080], [1390, 1230], [1420, 1480], [-60, 1480], [120, 1330], [420, 1215], [560, 1090], [780, 985], [1040, 930], [1150, 850], [1080, 770], [1190, 706], [1225, 672]];
  p.wc.fillStyle = '#fff'; fill(p.wc, river);
  p.wash('#a9c9d2', (c) => fill(c, river), { k: 0.75, soft: 7, warp: 22, scale: 120, edge: 0.55, bloom: 0.9 });
  const inside = (c, f) => { c.save(); c.beginPath(); river.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip(); f(c); c.restore(); };
  p.wash('#f0c06a', (c) => inside(c, () => { for (let i = 0; i < 15; i++) { const y = horizon + 14 + i * i * 2.1; blob(c, sun[0] - 10 - i * 11 + (r() - 0.5) * 40, y, 70 + r() * 80, 4 + i * 0.9, r); } }), { k: 0.62, soft: 9, warp: 12, edge: 0.1 });
  p.wash('#4f8788', (c) => inside(c, () => { for (let i = 0; i < 26; i++) { const x = 1660 + r() * 640; blob(c, x, horizon + 40 + r() * 90, 26 + r() * 40, 50 + r() * 60, r); } }), { k: 0.55, soft: 17, warp: 16, edge: 0.1 });
  // Ripples are flat strokes, wider and further apart as they come nearer.
  const ripples = (c, n, seed, w) => inside(c, () => { const q = rng(seed); for (let i = 0; i < n; i++) { const t = Math.pow(q(), 0.72), y = horizon + 26 + t * 760, x = 200 + q() * 2000, l = (60 + t * 330) * (0.4 + q() * 0.8), b = (q() - 0.5) * 16 * t; stroke(c, [[x - l, y + b], [x - l * 0.3, y - 3 * t], [x + l * 0.4, y + 4 * t], [x + l, y - b]], 1, 1, (w + t * w * 5) * (0.5 + q())); } });
  p.wash('#5d99a3', (c) => ripples(c, 78, 5, 2.6), { k: 0.5, warp: 7, scale: 40, edge: 0.7, bloom: 0.7 });
  p.wash('#2d6b74', (c) => ripples(c, 46, 15, 1.9), { k: 0.55, warp: 6, scale: 40, edge: 0.7, layer: 2 });
  p.lift((c) => ripples(c, 30, 25, 1.7), { k: 0.75, warp: 5, dry: 0.55 });

  // The near bank on the right, with a flat stone to sit on.
  const bank = [[2300, 770], [2010, 850], [1700, 935], [1500, 1050], [1430, 1180], [1450, 1480], [2300, 1480]];
  p.lift((c) => fill(c, bank), { k: 0.94, warp: 14, scale: 80 });
  p.wash('#9db98f', (c) => fill(c, bank), { k: 0.8, soft: 4, warp: 18, scale: 80, edge: 0.6, bloom: 1.1 });
  p.wash('#d9b760', (c) => fill(c, [[2300, 790], [1980, 875], [1740, 960], [1800, 1010], [2050, 960], [2300, 930]]), { k: 0.45, soft: 34, warp: 24, edge: 0 });
  p.wash('#5c8468', (c) => { for (let i = 0; i < 44; i++) blob(c, 1500 + r() * 760, 1090 + r() * 270, 40 + r() * 60, 13 + r() * 22, r, 0.4); }, { k: 0.5, soft: 8, warp: 22, edge: 0.3, bloom: 1 });
  const stone = [[1478, 1098], [1532, 1042], [1604, 1018], [1700, 1000], [1840, 986], [1968, 992], [2052, 1032], [2098, 1096], [2076, 1172], [1990, 1212], [1850, 1222], [1722, 1246], [1590, 1222], [1506, 1176]];
  p.lift((c) => fill(c, stone), { k: 1, warp: 5 });
  p.wash('#c9cdc8', (c) => fill(c, stone), { k: 0.75, warp: 5, edge: 0.75, bloom: 0.9 });
  p.wash('#ecc98a', (c) => fill(c, [[1590, 1025], [1780, 995], [1950, 1012], [1900, 1050], [1700, 1066]]), { k: 0.4, soft: 18, edge: 0 });
  p.wash('#5f747c', (c) => fill(c, [[1480, 1106], [1560, 1116], [1628, 1142], [1716, 1138], [1800, 1156], [1902, 1132], [1996, 1122], [2094, 1088], [2080, 1172], [1990, 1214], [1850, 1224], [1722, 1248], [1590, 1224], [1506, 1178]]), { k: 0.75, soft: 2, warp: 8, edge: 0.6, bloom: 0.9, layer: 2 });
  p.wash('#4b5f60', (c) => { for (let i = 0; i < 60; i++) blob(c, 1540 + r() * 460, 1010 + r() * 170, 2 + r() * 4, 1.5 + r() * 3, r); }, { k: 0.4, warp: 2, layer: 2 });
  p.wash('#3c5a4e', (c) => { stroke(c, [[1490, 1176], [1590, 1236], [1722, 1260], [1860, 1238], [2000, 1224], [2096, 1166]], 10, 14, 1.6); }, { k: 0.8, soft: 6, warp: 9, edge: 0.2, layer: 2 });

  // On the stone: a small cup and a closed book with a ribbon.
  const cup = (c) => fill(c, [[1658, 996], [1664, 1046], [1680, 1062], [1712, 1062], [1728, 1046], [1734, 996], [1696, 988]]);
  const book = [[1780, 1052], [1908, 1024], [1968, 1052], [1838, 1086]];
  p.lift((c) => { cup(c); poly(c, [...book.slice(0, 1), ...book.slice(1), [1838, 1104], [1782, 1070]]); poly(c, [[1838, 1086], [1968, 1052], [1968, 1070], [1838, 1104]]); }, { k: 1, warp: 2 });
  p.wash('#5b7f8b', (c) => { stroke(c, [[1690, 1068], [1740, 1072], [1790, 1066]], 6, 3); stroke(c, [[1790, 1080], [1840, 1112], [1980, 1076]], 5, 5); }, { k: 0.8, soft: 4, warp: 3, layer: 2 });
  p.wash('#4d8a90', cup, { k: 0.72, warp: 2, edge: 0.7, edgeW: 5, layer: 2 }); p.wash('#533a2c', (c) => { c.beginPath(); c.ellipse(1696, 996, 33, 7, 0, 0, 7); c.fill(); }, { k: 0.95, warp: 1, layer: 2 });
  p.wash('#d8973c', (c) => poly(c, book), { k: 0.95, warp: 2, edge: 0.6, edgeW: 5, layer: 2 }); p.wash('#8d6a3a', (c) => { poly(c, [[1780, 1052], [1838, 1086], [1838, 1104], [1780, 1070]]); }, { k: 0.8, warp: 1.5, layer: 2 });
  p.wash('#c9c2ae', (c) => poly(c, [[1838, 1087], [1968, 1053], [1968, 1069], [1838, 1103]]), { k: 0.7, warp: 1.5, layer: 2 });

  // Grasses and reeds frame the bottom corners.
  const reeds = (c, x0, x1, y, n, tall, seed, w = 5) => { const q = rng(seed); for (let i = 0; i < n; i++) { const x = x0 + q() * (x1 - x0), t = tall * (0.45 + q() * 0.7), l = (q() - 0.42) * t * 0.55; stroke(c, [[x, y + q() * 40], [x + l * 0.25, y - t * 0.55], [x + l, y - t]], w * (0.6 + q()), 0.4, 0.5); } };
  p.wash('#8fae74', (c) => { reeds(c, 1960, 2240, 1390, 52, 330, 41, 8); reeds(c, 1400, 1640, 1390, 34, 190, 43, 7); }, { k: 0.75, warp: 4, edge: 0.6 });
  p.wash('#35604f', (c) => { reeds(c, 1990, 2240, 1400, 46, 400, 51); reeds(c, 1380, 1600, 1400, 24, 210, 53, 4); }, { k: 0.85, warp: 3, edge: 0.6, layer: 2 });
  p.wash('#a9bb86', (c) => reeds(c, -60, 330, 1390, 40, 230, 61, 7), { k: 0.6, warp: 4, edge: 0.6 });
  p.wash('#4d7a66', (c) => reeds(c, -60, 270, 1400, 30, 290, 63, 4), { k: 0.75, warp: 3, edge: 0.6, layer: 2 });

  p.wc.fillStyle = '#000'; reeds(p.wc, -60, 330, 1390, 60, 270, 61, 22);
  // A branch hangs over the water from the top right.
  const limb = [[2280, 176], [2090, 220], [1900, 244], [1720, 304], [1590, 330]], twigs = [[[1990, 234], [1930, 306], [1890, 386]], [[1840, 262], [1800, 210], [1750, 186]], [[2120, 214], [2100, 306], [2050, 378]], [[1740, 296], [1700, 352], [1668, 396]]];
  p.wash('#5d4a41', (c) => { stroke(c, limb, 26, 3, 0.1); twigs.forEach((t) => stroke(c, t, 6, 1, 0.1)); }, { k: 0.85, warp: 5, edge: 0.5, layer: 2 });
  const outlines = []; const foliage = (c, n, seed, L) => { const q = rng(seed), runs = [limb, ...twigs]; for (let i = 0; i < n; i++) { const a = runs[Math.floor(q() * runs.length)], k = q() * (a.length - 1), j = Math.min(a.length - 2, Math.floor(k)), f = k - j, x = a[j][0] + (a[j + 1][0] - a[j][0]) * f, y = a[j][1] + (a[j + 1][1] - a[j][1]) * f; const a_ = [x + (q() - 0.5) * 46, y + (q() - 0.4) * 46, L * (0.6 + q() * 0.7), L * 0.24, 0.5 + q() * 2.3]; leaf(c, ...a_); if (i % 3 === 0) outlines.push(a_); } };
  p.wash('#9dbb74', (c) => foliage(c, 130, 71, 58), { k: 0.75, warp: 4, edge: 0.7, edgeW: 5, bloom: 0.9 });
  p.wash('#3f7358', (c) => foliage(c, 95, 73, 52), { k: 0.8, warp: 3, edge: 0.7, edgeW: 5, bloom: 0.9, layer: 2 });

  // Pencil, loose and unfinished.
  p.pencil([[700, horizon - 8], [1000, horizon - 2], [1300, horizon + 2], [1700, horizon - 3], [2160, horizon + 14]], { seed: 2 });
  p.pencil([[1190, 706], [1080, 770], [1150, 850], [1040, 930], [780, 985], [560, 1090]], { seed: 7, alpha: 0.5 }); p.pencil([[2160, 800], [2010, 850], [1700, 935], [1500, 1050], [1430, 1180], [1440, 1340]], { seed: 8 });
  p.pencil(stone, { closed: true, seed: 9, alpha: 0.7, width: 2.2 }); p.pencil([[1490, 1106], [1560, 1116], [1628, 1142], [1716, 1138], [1800, 1156], [1902, 1132], [1996, 1122], [2090, 1090]], { seed: 10, alpha: 0.5 }); p.pencil([[1628, 1142], [1640, 1186], [1622, 1226]], { seed: 21, alpha: 0.45 }); p.pencil([[1902, 1132], [1890, 1176], [1916, 1212]], { seed: 22, alpha: 0.45 });
  p.erase((c) => { cup(c); poly(c, [[1780, 1052], [1908, 1024], [1968, 1052], [1968, 1070], [1838, 1104], [1780, 1070]]); });
  p.pencil([[1658, 996], [1664, 1046], [1680, 1062], [1712, 1062], [1728, 1046], [1734, 996]], { seed: 12, alpha: 0.75, loose: 0.9 }); p.pencil([[1658, 996], [1680, 1003], [1712, 1003], [1734, 996], [1712, 989], [1680, 989]], { closed: true, seed: 13, alpha: 0.7, loose: 0.8 }); p.pencil([[1734, 1006], [1756, 1010], [1754, 1032], [1730, 1040]], { seed: 14, alpha: 0.75, loose: 0.8 });
  for (const e of [[book[0], book[1]], [book[1], book[2]], [book[2], book[3]], [book[3], book[0]], [book[0], [1780, 1070]], [[1780, 1070], [1838, 1104]], [[1838, 1104], [1968, 1070]], [[1968, 1070], book[2]], [book[3], [1838, 1104]]]) p.pencil(e, { seed: e[0][0], alpha: 0.7, loose: 0.8 });
  p.pencil(limb, { seed: 15, alpha: 0.6 }); twigs.forEach((t, i) => p.pencil(t, { seed: 16 + i, alpha: 0.5 }));
  outlines.forEach(([x, y, L, w, t], i) => { const at = (u, v) => [x + Math.cos(t) * u - Math.sin(t) * v, y + Math.sin(t) * u + Math.cos(t) * v]; p.pencil([at(0, 0), at(L * 0.4, -w * 0.5), at(L, 0)], { seed: i + 90, alpha: 0.4, passes: 1, loose: 0.8 }); if (i % 2) p.pencil([at(0, 0), at(L * 0.4, w * 0.45), at(L, 0)], { seed: i + 190, alpha: 0.35, passes: 1, loose: 0.8 }); });
  { const q = rng(83); for (let i = 0; i < 26; i++) { const x = i < 16 ? 1980 + q() * 180 : q() * 240, t = i < 16 ? 160 + q() * 220 : 90 + q() * 130, l = (q() - 0.4) * 100; p.pencil([[x, 1345], [x + l * 0.3, 1345 - t * 0.6], [x + l, 1345 - t]], { seed: i + 130, alpha: 0.42, passes: 1 }); } }
  { const q = rng(85); for (let i = 0; i < 22; i++) { const t = q(), y = horizon + 50 + t * 600, x = 1240 - t * 700 + q() * 520, l = 40 + t * 150; p.pencil([[x - l, y], [x, y - 4], [x + l, y + 2]], { seed: i + 170, alpha: 0.32, passes: 1 }); } }
  return p;
}
