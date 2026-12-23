// The ghostwriter chapter: a blossoming bough high over the river, with morning mist below, where the mockingbird sings.
import { Painter, rng, fill, stroke, blob, leaf } from './painter.js';

export function bough() {
  const W = 2160, H = 1300, p = new Painter(W, H), r = rng(29);
  // A slightly finer grain keeps so much detail light to load.
  const wash = (color, draw, o) => p.wash(color, draw, { grain: 0.18, ...o });
  // First light on the left, cool air on the right.
  wash('#bcd2db', (c) => fill(c, [[1000, 60], [1500, -40], [2320, -100], [2320, 560], [1800, 600], [1300, 520], [900, 420], [840, 240]]), { k: 0.75, soft: 85, warp: 90, scale: 220, edge: 0.05, bloom: 1.2 });
  p.lift((c) => blob(c, 1130, 400, 250, 170, r), { k: 0.75, soft: 70, warp: 40 });
  wash('#f2c879', (c) => blob(c, 1130, 410, 280, 170, r), { k: 0.5, soft: 80, warp: 40, edge: 0 });
  p.lift((c) => { c.beginPath(); c.arc(1120, 430, 40, 0, 7); c.fill(); }, { k: 0.9, soft: 5, warp: 3 });

  // Ridges, each nearer and greener, with mist lying between them.
  const ridge = (c, pts, fade) => { const low = Math.max(...pts.map((q) => q[1])) + fade; c.save(); fill(c, [...pts, [2360, low + 60], [pts[0][0] - 40, low + 60]]); const g = c.createLinearGradient(0, low - fade * 1.5, 0, low); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(-90, low - fade * 1.5, W + 180, fade * 1.5 + 200); c.restore(); };
  wash('#a3bfca', (c) => ridge(c, [[760, 640], [960, 590], [1180, 610], [1420, 540], [1700, 480], [1960, 520], [2320, 440]], 150), { k: 0.65, soft: 12, warp: 18, scale: 110, edge: 0.15, bloom: 0.9 });
  wash('#7fa8a4', (c) => ridge(c, [[840, 716], [1060, 690], [1300, 700], [1560, 640], [1840, 600], [2100, 610], [2320, 560]], 130), { k: 0.65, soft: 7, warp: 18, scale: 70, edge: 0.3, bloom: 1.1 });
  const trees = (c, x0, x1, base, tall, seed, slope) => { const q = rng(seed); for (let x = x0; x < x1; x += tall * (0.2 + q() * 0.3)) { const t = tall * (0.5 + q() * 0.7), w = t * (0.28 + q() * 0.18), y = base(x) + slope * q(); for (let i = 0; i < 6; i++) { const k = i / 6; blob(c, x + (q() - 0.5) * w * 0.7, y - t * k * 0.85, w * (1 - k * 0.68), t * 0.15, q, 0.35); } } };
  wash('#5b8b86', (c) => trees(c, 1720, 2300, (x) => 796 - (x - 1720) * 0.04, 130, 8, 8), { k: 0.75, soft: 4, warp: 12, edge: 0.4, bloom: 1.2 }); p.skyline(1720, 2160, 8, 780);
  wash('#6d9a92', (c) => trees(c, 900, 1420, (x) => 826 - (x - 900) * 0.02, 90, 14, 10), { k: 0.6, soft: 6, warp: 12, edge: 0.35, bloom: 1.2 });

  // The river far below, folding back on itself as it comes nearer.
  const left = [[2320, 772], [1960, 792], [1660, 802], [1460, 822], [1210, 852], [1090, 900], [1180, 964], [1290, 1030], [1210, 1120], [960, 1210], [720, 1300], [600, 1420]], right = [[1640, 1420], [1790, 1290], [1850, 1170], [1760, 1050], [1580, 970], [1420, 918], [1500, 874], [1700, 846], [1980, 826], [2320, 812]];
  const river = [...left, ...right];
  const land = [[2320, 760], [1900, 800], [1500, 822], [1200, 836], [960, 850], [820, 940], [760, 1100], [700, 1260], [640, 1420], [2320, 1420]];
  wash('#a9c08a', (c) => fill(c, land), { k: 0.62, soft: 34, warp: 40, scale: 120, edge: 0.05, bloom: 1.5 });
  wash('#dcbb62', (c) => { blob(c, 1000, 1010, 130, 40, r); blob(c, 1800, 940, 240, 40, r); }, { k: 0.4, soft: 30, warp: 20, edge: 0 });
  wash('#5c8468', (c) => { for (let i = 0; i < 26; i++) { const t = r(); blob(c, 1930 + r() * 330, 940 + t * 380, 60 + r() * 60, 24 + r() * 30, r, 0.4); } }, { k: 0.55, soft: 14, warp: 22, edge: 0.2, bloom: 1.2 });
  p.lift((c) => fill(c, river), { k: 0.94, warp: 10, scale: 80 });
  p.wc.fillStyle = '#fff'; fill(p.wc, river);
  wash('#a6c8d0', (c) => fill(c, river), { k: 0.8, soft: 3, warp: 12, scale: 90, edge: 0.6, bloom: 1.1 });
  const inside = (c, f) => { c.save(); c.beginPath(); river.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip(); f(c); c.restore(); };
  wash('#4a8580', (c) => inside(c, () => { stroke(c, [...right].reverse().map(([x, y]) => [x - 10, y]), 60, 230, 0.2); }), { k: 0.5, soft: 20, warp: 22, edge: 0.1, bloom: 1.1 });
  wash('#edc57a', (c) => inside(c, () => { for (let i = 0; i < 9; i++) blob(c, 1130 + (r() - 0.5) * 110, 866 + i * 48, 90 + r() * 60, 8 + i * 1.4, r); }), { k: 0.5, soft: 9, warp: 12, edge: 0.1 });
  const ripples = (c, n, seed, w) => inside(c, () => { const q = rng(seed); for (let i = 0; i < n; i++) { const t = Math.pow(q(), 0.7), y = 830 + t * 470, x = 700 + q() * 1200, l = (24 + t * 210) * (0.4 + q() * 0.8); stroke(c, [[x - l, y], [x - l * 0.3, y - 3 * t], [x + l * 0.4, y + 4 * t], [x + l, y]], 1, 1, (w + t * w * 3.6) * (0.5 + q())); } });
  wash('#5794a0', (c) => ripples(c, 60, 5, 1.7), { k: 0.55, warp: 6, scale: 50, edge: 0.7, bloom: 0.7 });
  wash('#24606b', (c) => ripples(c, 34, 16, 1.5), { k: 0.6, warp: 5, scale: 50, edge: 0.7, layer: 2 });
  p.lift((c) => ripples(c, 22, 27, 1.6), { k: 0.75, warp: 5, dry: 0.5 });
  // Bushes along the near banks, small because they are far down.
  const bushes = [[1480, 948, 40], [1620, 976, 50], [1760, 1030, 58], [1880, 1100, 66], [1900, 1220, 76], [1120, 968, 34], [1240, 1016, 36], [1060, 890, 28], [860, 1240, 50], [960, 1196, 44]];
  wash('#7fa67c', (c) => bushes.forEach(([x, y, R]) => { for (let k = 0; k < 6; k++) blob(c, x + (k / 5 - 0.5) * R * 2.2, y - Math.sin((k / 5) * 3.1) * R * 0.5 - r() * R * 0.25, R * 0.46, R * 0.42, r, 0.3); }), { k: 0.75, soft: 3, warp: 10, edge: 0.5, bloom: 1.2 });
  wash('#35604f', (c) => bushes.forEach(([x, y, R]) => { for (let k = 0; k < 4; k++) blob(c, x + (k / 3 - 0.35) * R * 1.8, y + R * (0.16 - r() * 0.3), R * 0.42, R * 0.24, r, 0.4); }), { k: 0.6, soft: 4, warp: 9, edge: 0.4, bloom: 1.2, layer: 2 });
  p.lift((c) => { blob(c, 1500, 806, 420, 26, r); blob(c, 960, 790, 180, 24, r); }, { k: 0.62, soft: 26, warp: 26 });

  // The bough. The bird stands on its top edge at (1434, 647), where it is about 34 thick.
  const limb = [[2290, 170], [2130, 330], [1960, 470], [1800, 566], [1620, 634], [1434, 665], [1270, 654], [1130, 606], [1010, 530]];
  const twigs = [[[2050, 400], [1960, 300], [1800, 210], [1650, 170]], [[1810, 560], [1770, 460], [1690, 370]], [[1720, 600], [1690, 720], [1610, 800]], [[1960, 470], [1930, 620], [1860, 730], [1840, 800]], [[2130, 330], [2110, 520], [2060, 640]], [[1270, 654], [1190, 720], [1080, 742]], [[1170, 624], [1110, 520], [1100, 430]], [[1330, 660], [1320, 740], [1270, 800]], [[2210, 250], [2130, 130], [2010, 70]]];
  const wood = (c, a, b, k, drop = 0) => { stroke(c, limb.map(([x, y], i) => [x, y + drop * (1 - i / 9)]), a, b, 0.02); twigs.forEach((t) => stroke(c, t, 13 * k, 3 * k, 0.1)); };
  p.lift((c) => wood(c, 78, 9, 1.1), { k: 0.95, warp: 5 });
  wash('#8f7565', (c) => wood(c, 76, 8, 1), { k: 0.9, warp: 5, edge: 0.6, bloom: 1.2 });
  wash('#46352f', (c) => wood(c, 40, 4, 0.45, 15), { k: 0.8, soft: 2, warp: 6, edge: 0.5, bloom: 1.1, layer: 2 });
  wash('#7f9c4c', (c) => { for (let i = 0; i < 14; i++) { const t = r(); blob(c, 1840 + t * 400, 536 - t * 330 - Math.sin(t * 3.1) * 14, 18 + r() * 16, 6 + r() * 5, r, 0.2); } }, { k: 0.6, soft: 2, warp: 8, edge: 0.5 });

  // Blossoms sit along every twig and leave a clear place around the bird.
  const q = rng(77), all = [], along = (l, t) => { const k = Math.min(l.length - 1.001, t * (l.length - 1)), j = Math.floor(k), f = k - j; return [l[j][0] + (l[j + 1][0] - l[j][0]) * f, l[j][1] + (l[j + 1][1] - l[j][1]) * f]; };
  const clear = (x, y) => x > 1270 && x < 1610 && y > 330 && y < 690;
  const add = (x, y, R) => { if (clear(x, y) || all.some((f) => Math.hypot(f.x - x, f.y - y) < (f.R + R) * 0.55)) return; all.push({ x, y, R, a: q() * 7, flat: 0.62 + q() * 0.38, turn: q() * 3, bud: false }); };
  twigs.forEach((l, i) => { for (let k = 0; k < 26; k++) { const [x, y] = along(l, 0.25 + 0.75 * Math.sqrt(q())); add(x + (q() - 0.5) * 84, y + (q() - 0.5) * 78, 22 + q() * 24); } });
  for (let k = 0; k < 26; k++) { const [x, y] = along(limb, q() < 0.35 ? 0.86 + q() * 0.14 : q() * 0.55); add(x + (q() - 0.5) * 60, y - 14 + (q() - 0.5) * 70, 26 + q() * 20); }
  // A blossom with no neighbor would float free of its twig.
  for (let i = all.length - 1; i >= 0; i--) if (!all.some((f, j) => j !== i && Math.hypot(f.x - all[i].x, f.y - all[i].y) < 62)) all.splice(i, 1);
  const buds = []; twigs.concat([limb.slice(6)]).forEach((l) => { for (let k = 0; k < 4; k++) { const [x, y] = along(l, 0.5 + 0.5 * q()), a = q() * 7, X = x + Math.cos(a) * 34, Y = y + Math.sin(a) * 34; if (!clear(X, Y)) buds.push([X, Y, 7 + q() * 6, x, y]); } });
  const leaves = []; twigs.forEach((l) => { for (let k = 0; k < 5; k++) { const [x, y] = along(l, 0.2 + 0.8 * q()), L = 46 + q() * 34; if (!clear(x, y)) leaves.push([x, y, L, L * 0.26, q() * 6.3]); } });
  // A wet blush behind each cluster makes it read as many more flowers.
  wash('#eeb9c6', (c) => all.forEach((h, i) => i % 2 && blob(c, h.x + 6, h.y + 4, h.R * 1.5, h.R * 1.3, r)), { k: 0.4, soft: 14, warp: 14, edge: 0, bloom: 1.2 });
  wash('#9dbb74', (c) => leaves.forEach((l) => leaf(c, ...l)), { k: 0.85, warp: 3, edge: 0.7, edgeW: 5, bloom: 1 });
  wash('#5d7a4a', (c) => leaves.forEach((l, i) => i % 2 && leaf(c, ...l)), { k: 0.75, warp: 3, edge: 0.7, edgeW: 5, bloom: 1, layer: 2 });
  wash('#5d4a41', (c) => buds.forEach(([x, y, , X, Y]) => stroke(c, [[X, Y], [(x + X) / 2, (y + Y) / 2 - 3], [x, y]], 4, 2, 0)), { k: 0.8, warp: 2, layer: 2 });
  const petal = (f, k) => { const a = f.a + (k / 5) * 6.283, w = f.R * 0.46, at = (u, v) => { const X = Math.cos(a) * u - Math.sin(a) * v, Y = (Math.sin(a) * u + Math.cos(a) * v) * f.flat; return [f.x + X * Math.cos(f.turn) - Y * Math.sin(f.turn), f.y + X * Math.sin(f.turn) + Y * Math.cos(f.turn)]; }; return [at(f.R * 0.08, -w * 0.2), at(f.R * 0.55, -w), at(f.R * 0.96, -w * 0.62), at(f.R * 0.88, 0), at(f.R * 0.96, w * 0.62), at(f.R * 0.55, w), at(f.R * 0.08, w * 0.2)]; };
  const loose = [[1240, 930, 13, 0.4], [1390, 1010, 11, 2], [1010, 900, 12, 1], [1560, 1110, 14, 0.2], [1180, 1160, 14, 2.6], [1450, 1230, 15, 0.9], [940, 640, 13, 2.2], [900, 1010, 12, 0.6], [1700, 1200, 13, 1.6]];
  const each = (c, f) => all.forEach((h, i) => { for (let k = 0; k < 5; k++) f(c, h, k, i); });
  p.lift((c) => { each(c, (c, h, k) => fill(c, petal(h, k))); buds.forEach(([x, y, R]) => blob(c, x, y, R, R * 1.1, r)); loose.forEach(([x, y, R, a]) => leaf(c, x, y, R * 2.2, R, a)); }, { k: 1, warp: 1.5 });
  wash('#f0c9d3', (c) => { each(c, (c, h, k) => fill(c, petal(h, k))); loose.forEach(([x, y, R, a]) => leaf(c, x, y, R * 2.2, R, a)); }, { k: 0.5, warp: 1.5, edge: 0.6, edgeW: 6, bloom: 1.9 });
  wash('#d98fa6', (c) => { each(c, (c, h, k, i) => (k + i) % 3 === 0 && fill(c, petal(h, k))); buds.forEach(([x, y, R]) => blob(c, x, y, R, R * 1.1, r)); }, { k: 0.42, soft: 3, warp: 2, edge: 0.3, edgeW: 5, bloom: 1.5 });
  wash('#a94c68', (c) => { all.forEach((h) => { for (let k = 0; k < 5; k++) { const l = petal(h, k), tip = l[3]; stroke(c, [[h.x, h.y], [h.x + (tip[0] - h.x) * 0.5, h.y + (tip[1] - h.y) * 0.5]], h.R * 0.16, 1, 0.1); } }); buds.forEach(([x, y, R]) => blob(c, x + 2, y + 3, R * 0.6, R * 0.6, r)); }, { k: 0.65, soft: 1, warp: 1.5, edge: 0.4, edgeW: 4, layer: 2 });
  wash('#d8973c', (c) => all.forEach((h) => { for (let k = 0; k < 6; k++) { const a = h.a + k * 1.05 + 0.5, d = h.R * 0.36; c.beginPath(); c.arc(h.x + Math.cos(a) * d, h.y + Math.sin(a) * d * h.flat, 2.6, 0, 7); c.fill(); } }), { k: 1, warp: 1, layer: 2 });

  // Pencil.
  p.pencil([...left].slice(2, 11), { seed: 2, alpha: 0.5 }); p.pencil([...right].slice(1, 9), { seed: 3, alpha: 0.5 }); p.pencil([[1560, 640], [1840, 600], [2100, 610]], { seed: 4, alpha: 0.35, passes: 1 }); p.pencil([[860, 712], [1060, 690], [1260, 700]], { seed: 5, alpha: 0.35, passes: 1 });
  const side = (d) => limb.map(([x, y], i) => { const n = limb.length - 1, a = limb[Math.max(0, i - 1)], b = limb[Math.min(n, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]), w = ((76 - (68 * i) / n) / 2) * d; return [x - ((b[1] - a[1]) / m) * w, y + ((b[0] - a[0]) / m) * w]; });
  p.pencil(side(1), { seed: 6, alpha: 0.65 }); p.pencil(side(-1), { seed: 7, alpha: 0.65 }); p.pencil(side(0.3).slice(0, 5), { seed: 8, alpha: 0.4, passes: 1 }); twigs.forEach((t, i) => p.pencil(t, { seed: 10 + i, alpha: 0.5, passes: 1 }));
  p.erase((c) => { each(c, (c, h, k) => fill(c, petal(h, k))); buds.forEach(([x, y, R]) => blob(c, x, y, R, R * 1.1, r)); });
  each(null, (_, h, k, i) => p.pencil(petal(h, k), { seed: i * 9 + k + 100, alpha: 0.42, passes: 1, loose: 0.7, width: 1.3 }));
  buds.forEach(([x, y, R], i) => i % 2 && p.pencil([[x - R, y + 2], [x - R * 0.5, y - R], [x + R * 0.6, y - R * 0.9], [x + R, y + 3]], { seed: 600 + i, alpha: 0.45, passes: 1, loose: 0.6 }));
  { const z = rng(85); for (let i = 0; i < 12; i++) { const t = z(), y = 1010 + t * 260, x = 1400 - t * 180 + z() * 280, l = 40 + t * 90; p.pencil([[x - l, y], [x, y - 4], [x + l, y + 2]], { seed: i + 170, alpha: 0.3, passes: 1 }); } }
  return p;
}
