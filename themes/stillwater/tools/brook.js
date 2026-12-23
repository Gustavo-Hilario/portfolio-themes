// The narrow strip on top of quiet pages: a slow river with reeds at both ends and nothing in the middle.
import { Painter, rng, fill, stroke, blob } from './painter.js';

export function brook() {
  const W = 2400, H = 520, p = new Painter(W, H), r = rng(53), line = 236;
  const wash = (color, draw, o) => p.wash(color, draw, { grain: 0.22, ...o });
  // Mist, with a little gold right of the middle.
  wash('#c0d5dc', (c) => fill(c, [[160, 90], [700, 40], [1300, 70], [1900, 10], [2480, -20], [2480, 230], [1200, 230], [100, 230]]), { k: 0.62, soft: 46, warp: 60, scale: 170, edge: 0.05, bloom: 1.2 });
  p.lift((c) => blob(c, 1560, 150, 230, 70, r), { k: 0.7, soft: 44, warp: 30 });
  wash('#f2cb80', (c) => blob(c, 1560, 156, 260, 74, r), { k: 0.55, soft: 46, warp: 30, edge: 0 });
  // The far bank: low woods that thin out toward the middle, their feet in mist.
  const wood = (c, x0, x1, tall, seed, fade) => { const q = rng(seed); for (let x = x0; x < x1; x += tall * (0.16 + q() * 0.26)) { const t = tall * (0.4 + q() * 0.75) * Math.min(1, (x - x0) / 160 + 0.3, (x1 - x) / 160 + 0.3), w = t * (0.26 + q() * 0.2); for (let i = 0; i < 6; i++) { const k = i / 6; blob(c, x + (q() - 0.5) * w * 0.8, line - t * k * 0.9, w * (1 - k * 0.68), t * 0.14, q, 0.35); } } const g = c.createLinearGradient(0, line - fade, 0, line + 10); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.92)'); c.fillStyle = g; c.fillRect(-90, line - fade, W + 180, fade + 80); };
  wash('#93b3b8', (c) => { wood(c, 120, 1240, 92, 3, 54); wood(c, 1760, 2480, 110, 5, 54); }, { k: 0.55, soft: 9, warp: 14, edge: 0.15, bloom: 1 });
  wash('#6d9f90', (c) => { wood(c, 90, 620, 124, 8, 50); wood(c, 1930, 2480, 160, 12, 60); }, { k: 0.75, soft: 4, warp: 12, edge: 0.4, bloom: 1.2 }); p.skyline(100, 600, 8, line - 20); p.skyline(1940, 2400, 12, line - 20);
  wash('#3a7268', (c) => wood(c, 2140, 2490, 130, 16, 46), { k: 0.65, soft: 3, warp: 11, edge: 0.45, bloom: 1.2, layer: 2 });

  // The water. Its near edge is soft, so the strip ends in paper and not in a line.
  const river = [[-120, line + 2], [600, line - 3], [1300, line + 1], [1900, line - 2], [2520, line + 2], [2520, 446], [2100, 462], [1700, 430], [1250, 418], [800, 432], [400, 462], [-120, 448]];
  p.wc.fillStyle = '#fff'; fill(p.wc, river);
  wash('#a6c8d0', (c) => fill(c, river), { k: 0.8, soft: 12, warp: 22, scale: 130, edge: 0.3, bloom: 1.1 });
  const inside = (c, f) => { c.save(); c.beginPath(); river.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip(); f(c); c.restore(); };
  wash('#4a8580', (c) => inside(c, () => { for (let i = 0; i < 22; i++) { const left = i % 2, x = left ? 60 + r() * 560 : 1940 + r() * 500; blob(c, x, line + 24 + r() * 60, 50 + r() * 60, 26 + r() * 34, r); } }), { k: 0.55, soft: 16, warp: 18, edge: 0.1, bloom: 1.1 });
  wash('#edc57a', (c) => inside(c, () => { for (let i = 0; i < 8; i++) blob(c, 1556 + (r() - 0.5) * 70, line + 14 + i * 20, 90 + r() * 90, 6 + i * 0.5, r); }), { k: 0.55, soft: 8, warp: 12, edge: 0.1 });
  // Fewer ripples in the middle keep it calm.
  const ripples = (c, n, seed, w) => inside(c, () => { const q = rng(seed); for (let i = 0; i < n; i++) { const t = Math.pow(q(), 0.85), y = line + 18 + t * 180, u = q(), x = i % 4 ? (u < 0.5 ? u * 1500 : 1650 + (u - 0.5) * 1500) : 700 + u * 1000, l = (50 + t * 150) * (0.4 + q() * 0.8); stroke(c, [[x - l, y], [x - l * 0.3, y - 3 * t], [x + l * 0.4, y + 3 * t], [x + l, y]], 1, 1, (w + t * w * 2.6) * (0.5 + q())); } });
  wash('#5794a0', (c) => ripples(c, 46, 5, 2), { k: 0.5, warp: 6, scale: 50, edge: 0.7, bloom: 0.7 });
  wash('#24606b', (c) => ripples(c, 24, 16, 1.7), { k: 0.58, warp: 5, scale: 50, edge: 0.7, layer: 2 });
  p.lift((c) => ripples(c, 18, 27, 1.7), { k: 0.75, warp: 5, dry: 0.55 });

  // Reeds at both ends, with a few seed heads.
  const reeds = (c, x0, x1, n, tall, seed, w) => { const q = rng(seed); for (let i = 0; i < n; i++) { const u = q(), x = x0 + u * (x1 - x0), t = tall * (0.4 + q() * 0.7) * (1 - 0.35 * u), l = (q() - 0.42) * t * 0.5; stroke(c, [[x, 550 + q() * 20], [x + l * 0.25, 550 - t * 0.55], [x + l, 550 - t]], w * (0.6 + q()), 0.5, 0.5); } };
  wash('#93b077', (c) => { reeds(c, -40, 330, 44, 360, 41, 8); reeds(c, 2440, 2040, 48, 390, 43, 8); }, { k: 0.75, warp: 3, edge: 0.6 });
  wash('#35604f', (c) => { reeds(c, -40, 290, 32, 400, 51, 5); reeds(c, 2440, 2080, 36, 440, 53, 5); }, { k: 0.85, warp: 3, edge: 0.6, layer: 2 });
  const heads = [[92, 168, 0.06], [196, 226, 0.12], [2322, 138, -0.05], [2214, 206, -0.12], [2116, 262, -0.1]];
  wash('#35604f', (c) => heads.forEach(([x, y, a]) => stroke(c, [[x - a * 330, 560], [x - a * 120, y + 140], [x, y]], 6, 3, 0.2)), { k: 0.8, warp: 2.5, edge: 0.6, layer: 2 });
  wash('#84573a', (c) => heads.forEach(([x, y, a]) => stroke(c, [[x - a * 50, y + 60], [x, y - 12]], 18, 14, 0.4)), { k: 0.95, warp: 2.5, edge: 0.6, bloom: 1, layer: 2 });
  p.wc.fillStyle = '#000'; reeds(p.wc, -40, 330, 54, 380, 41, 24); reeds(p.wc, 2440, 2040, 58, 410, 43, 24); heads.forEach(([x, y, a]) => { stroke(p.wc, [[x - a * 330, 560], [x - a * 120, y + 140], [x, y]], 18, 16, 0.2); stroke(p.wc, [[x - a * 60, y + 70], [x, y - 20]], 32, 28, 0.4); });

  // Pencil.
  p.pencil([[150, line], [640, line - 4], [1180, line]], { seed: 2, alpha: 0.5 }); p.pencil([[1660, line + 1], [2000, line - 3], [2400, line + 2]], { seed: 3, alpha: 0.5 });
  heads.forEach(([x, y, a], i) => { p.pencil([[x - a * 330, 515], [x - a * 120, y + 140], [x, y - 32]], { seed: 20 + i, alpha: 0.5 }); p.pencil([[x - 9 - a * 50, y + 60], [x - 9, y], [x, y - 17], [x + 9, y], [x + 9 - a * 50, y + 60]], { seed: 30 + i, alpha: 0.55, loose: 0.9 }); });
  { const q = rng(83); for (let i = 0; i < 20; i++) { const x = i % 2 ? q() * 260 : 2130 + q() * 270, t = 120 + q() * 200, l = (q() - 0.45) * 90; p.pencil([[x, 518], [x + l * 0.3, 518 - t * 0.6], [x + l, 518 - t]], { seed: i + 130, alpha: 0.4, passes: 1 }); } }
  { const q = rng(85); for (let i = 0; i < 14; i++) { const t = q(), y = line + 28 + t * 130, x = i % 2 ? 420 + q() * 600 : 1500 + q() * 560, l = 50 + t * 90; p.pencil([[x - l, y], [x, y - 3], [x + l, y + 2]], { seed: i + 170, alpha: 0.3, passes: 1 }); } }
  return p;
}
