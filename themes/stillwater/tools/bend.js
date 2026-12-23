// The TextCap chapter: a quiet bend with a leaning branch over the water, where the kingfisher fishes.
import { Painter, rng, fill, stroke, blob, leaf } from './painter.js';

export function bend() {
  const W = 2160, H = 1300, p = new Painter(W, H), r = rng(23), line = 760;
  p.wash('#c4d7db', (c) => fill(c, [[760, 120], [1300, 20], [2320, -60], [2320, 720], [1500, 760], [900, 740], [640, 520]]), { k: 0.7, soft: 85, warp: 90, scale: 220, edge: 0.05, bloom: 1 });
  p.wash('#f2cc84', (c) => blob(c, 1130, 400, 260, 170, r), { k: 0.42, soft: 85, warp: 40, edge: 0 });
  // Far bank in mist, then a dark bush on the right.
  p.wash('#93b5b2', (c) => { for (let i = 0; i < 40; i++) { const x = 860 + r() * 1400; blob(c, x, line - 60 - r() * 130 * Math.min(1, (x - 820) / 500), 60 + r() * 70, 40 + r() * 50, r, 0.3); } }, { k: 0.65, soft: 17, warp: 26, scale: 100, edge: 0.2, bloom: 1 });
  p.wash('#588a7c', (c) => { for (let i = 0; i < 44; i++) { const t = r(); blob(c, 1620 + t * 640, line - 30 - r() * (90 + t * 430), 50 + r() * 60, 34 + r() * 44, r, 0.35); } }, { k: 0.75, soft: 6, warp: 20, scale: 70, edge: 0.45, bloom: 1.1 }); p.skyline(1560, 2160, 5, line);
  p.wash('#2d6258', (c) => { for (let i = 0; i < 30; i++) { const t = r(); blob(c, 1800 + t * 460, line - 10 - r() * (60 + t * 300), 44 + r() * 50, 26 + r() * 36, r, 0.4); } }, { k: 0.75, soft: 3, warp: 18, scale: 60, edge: 0.5, bloom: 1.2, layer: 2 });

  const river = [[700, line + 6], [1100, line - 4], [1700, line + 2], [2320, line - 6], [2320, 1420], [380, 1420], [420, 1240], [560, 1080], [500, 930], [620, 840]];
  p.wc.fillStyle = '#fff'; fill(p.wc, river);
  p.wash('#a6c8d0', (c) => fill(c, river), { k: 0.8, soft: 10, warp: 34, scale: 130, edge: 0.45, bloom: 1.1 });
  const inside = (c, f) => { c.save(); c.beginPath(); river.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip(); f(c); c.restore(); };
  p.wash('#4a8580', (c) => inside(c, () => { for (let i = 0; i < 34; i++) { const t = r(); blob(c, 1540 + t * 700, line + 40 + r() * (80 + t * 210), 44 + r() * 50, 44 + r() * 60, r); } }), { k: 0.62, soft: 20, warp: 22, edge: 0.1 });
  p.wash('#edc57a', (c) => inside(c, () => { for (let i = 0; i < 12; i++) blob(c, 1120 + (r() - 0.5) * 90, line + 24 + i * 24, 80 + r() * 90, 7 + i * 0.6, r); }), { k: 0.45, soft: 9, warp: 12, edge: 0.1 });
  const ripples = (c, n, seed, w) => inside(c, () => { const q = rng(seed); for (let i = 0; i < n; i++) { const t = Math.pow(q(), 0.8), y = line + 26 + t * 560, x = 480 + q() * 1700, l = (60 + t * 280) * (0.4 + q() * 0.8); stroke(c, [[x - l, y], [x - l * 0.3, y - 4 * t], [x + l * 0.4, y + 4 * t], [x + l, y]], 1, 1, (w + t * w * 5) * (0.5 + q())); } });
  p.wash('#5794a0', (c) => ripples(c, 58, 5, 2.4), { k: 0.5, warp: 7, scale: 50, edge: 0.7, bloom: 0.7 });
  p.wash('#24606b', (c) => ripples(c, 34, 16, 2), { k: 0.6, warp: 6, scale: 50, edge: 0.7, layer: 2 });
  p.lift((c) => ripples(c, 24, 27, 1.8), { k: 0.75, warp: 5, dry: 0.55 });

  // The branch he fishes from.
  const limb = [[2260, 520], [2030, 560], [1840, 588], [1660, 640], [1500, 662], [1380, 648]], fork = [[1760, 612], [1690, 560], [1600, 528]], snag = [[1920, 576], [1900, 660], [1850, 720]];
  p.lift((c) => { stroke(c, limb, 60, 12, 0.1); }, { k: 0.85, warp: 5 });
  p.wash('#9a7c62', (c) => { stroke(c, limb, 58, 11, 0.1); stroke(c, fork, 16, 4, 0.1); stroke(c, snag, 12, 3, 0.1); }, { k: 0.85, warp: 6, edge: 0.6, bloom: 1.1 });
  p.wash('#4e3d35', (c) => { stroke(c, limb.map(([x, y], i) => [x, y + 13 - i * 1.8]), 30, 6, 0.1); stroke(c, fork.map(([x, y]) => [x, y + 3]), 6, 2, 0.1); stroke(c, snag, 6, 2, 0.1); }, { k: 0.8, soft: 2, warp: 6, edge: 0.5, layer: 2 });
  p.wash('#7f9c4c', (c) => { for (let i = 0; i < 22; i++) blob(c, 1800 + r() * 420, 575 - (r() * 420) * 0.05 - 14, 24 + r() * 26, 7 + r() * 6, r); }, { k: 0.7, soft: 2, warp: 8, edge: 0.5 });
  const leaves = (c, n, seed, L) => { const q = rng(seed); for (let i = 0; i < n; i++) { const a = [fork, snag, limb.slice(0, 3)][i % 3], k = Math.floor(q() * (a.length - 1)), f = q(); leaf(c, a[k][0] + (a[k + 1][0] - a[k][0]) * f, a[k][1] + (a[k + 1][1] - a[k][1]) * f, L * (0.6 + q() * 0.7), L * 0.26, q() * 3.6 - 0.3); } };
  p.wash('#9dbb74', (c) => leaves(c, 44, 7, 62), { k: 0.8, warp: 4, edge: 0.7, edgeW: 5, bloom: 1 });
  p.wash('#3f7358', (c) => leaves(c, 26, 9, 56), { k: 0.8, warp: 3, edge: 0.7, edgeW: 5, bloom: 1, layer: 2 });

  // Reeds with seed heads, both sides.
  const reeds = (c, x0, x1, n, tall, seed, w) => { const q = rng(seed); for (let i = 0; i < n; i++) { const x = x0 + q() * (x1 - x0), t = tall * (0.45 + q() * 0.7), l = (q() - 0.45) * t * 0.5; stroke(c, [[x, 1330 + q() * 40], [x + l * 0.25, 1340 - t * 0.55], [x + l, 1340 - t]], w * (0.6 + q()), 0.5, 0.5); } };
  p.wash('#93b077', (c) => { reeds(c, 1880, 2240, 60, 420, 41, 9); reeds(c, 330, 720, 38, 210, 43, 7); }, { k: 0.75, warp: 4, edge: 0.6 });
  p.wash('#35604f', (c) => { reeds(c, 1920, 2240, 52, 520, 51, 6); reeds(c, 340, 660, 24, 260, 53, 4); }, { k: 0.85, warp: 3, edge: 0.6, layer: 2 });
  p.wc.fillStyle = '#000'; reeds(p.wc, 1880, 2240, 80, 480, 41, 26); reeds(p.wc, 330, 720, 50, 240, 43, 22);
  const heads = [[1838, 850, 0.12], [1948, 800, 0.05], [2064, 880, -0.06], [452, 1010, -0.08], [592, 1060, 0.1]];
  p.wash('#35604f', (c) => heads.forEach(([x, y, a]) => stroke(c, [[x - a * 480, 1340], [x - a * 160, y + 190], [x, y]], 7, 3, 0.2)), { k: 0.8, warp: 3, edge: 0.6, layer: 2 });
  heads.forEach(([x, y, a]) => { stroke(p.wc, [[x - a * 480, 1340], [x - a * 160, y + 190], [x, y]], 24, 20, 0.2); stroke(p.wc, [[x - a * 60, y + 84], [x, y - 24]], 40, 36, 0.4); });
  p.wash('#84573a', (c) => heads.forEach(([x, y, a]) => stroke(c, [[x - a * 60, y + 74], [x, y - 14]], 21, 17, 0.4)), { k: 0.95, warp: 3, edge: 0.6, bloom: 1, layer: 2 });

  p.pencil([[640, line + 2], [1100, line - 6], [1640, line]], { seed: 2, alpha: 0.5 }); p.pencil([[620, 840], [500, 930], [560, 1080], [420, 1240]], { seed: 3, alpha: 0.5 });
  const side = (d) => limb.map(([x, y], i) => [x, y + d * (28 - i * 4.6)]); p.pencil(side(-1), { seed: 4, alpha: 0.65 }); p.pencil(side(1), { seed: 5, alpha: 0.65 }); p.pencil(fork, { seed: 6, alpha: 0.6 }); p.pencil(snag, { seed: 7, alpha: 0.55 });
  p.pencil([[2150, 556], [2060, 566], [1960, 580]], { seed: 8, alpha: 0.4 }); p.pencil([[1900, 592], [1820, 604], [1740, 628]], { seed: 9, alpha: 0.4 });
  heads.forEach(([x, y, a], i) => { p.pencil([[x - a * 480, 1300], [x - a * 160, y + 190], [x, y - 40]], { seed: 20 + i, alpha: 0.5 }); p.pencil([[x - 11 - a * 60, y + 74], [x - 11, y], [x, y - 20], [x + 11, y], [x + 11 - a * 60, y + 74]], { seed: 30 + i, alpha: 0.55, loose: 1 }); });
  { const q = rng(83); for (let i = 0; i < 30; i++) { const x = i < 18 ? 1900 + q() * 250 : 340 + q() * 330, t = (i < 18 ? 220 : 110) + q() * 220, l = (q() - 0.45) * 110; p.pencil([[x, 1296], [x + l * 0.3, 1296 - t * 0.6], [x + l, 1296 - t]], { seed: i + 130, alpha: 0.4, passes: 1 }); } }
  { const q = rng(85); for (let i = 0; i < 20; i++) { const t = q(), y = line + 40 + t * 460, x = 760 + q() * 1100, l = 50 + t * 130; p.pencil([[x - l, y], [x, y - 4], [x + l, y + 2]], { seed: i + 170, alpha: 0.3, passes: 1 }); } }
  return p;
}
