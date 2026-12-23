// The cup, close up. The dark wash behind it is what makes the steam visible.
import { Painter, rng, fill, stroke, blob, leaf } from './painter.js';

export function coffee() {
  const W = 1500, H = 1100, p = new Painter(W, H), r = rng(4);
  const oval = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  const cx = 760, top = 560;
  // Shade under trees, wet into wet, fading to paper on every side.
  p.wash('#8fb3b4', (c) => { blob(c, 760, 400, 470, 300, r, 0.2); }, { k: 0.6, soft: 60, warp: 70, scale: 170, edge: 0.15, bloom: 1.1 });
  p.wash('#3f7a78', (c) => { blob(c, 800, 380, 310, 230, r, 0.25); }, { k: 0.42, soft: 52, warp: 60, scale: 130, edge: 0.1, bloom: 1.2 });
  p.wash('#24555c', (c) => { blob(c, 830, 360, 190, 170, r, 0.3); blob(c, 960, 480, 130, 90, r, 0.3); }, { k: 0.2, soft: 44, warp: 50, scale: 110, edge: 0.1, bloom: 1.2, layer: 2 });
  p.wash('#f0c677', (c) => { blob(c, 330, 300, 170, 130, r); }, { k: 0.5, soft: 60, warp: 40, edge: 0 });
  const drift = Array.from({ length: 3 }, (_, i) => [[1180, 250, 76, 17, 0.7], [1090, 410, 62, 15, 2.3], [382, 470, 70, 16, 1.1]][i]);
  p.wash('#8fb06a', (c) => drift.forEach((l) => leaf(c, ...l)), { k: 0.6, warp: 4, edge: 0.6, bloom: 0.9 });
  drift.slice(0, 9).forEach(([x, y, L, w, t], i) => { const at = (u, v) => [x + Math.cos(t) * u - Math.sin(t) * v, y + Math.sin(t) * u + Math.cos(t) * v]; p.pencil([at(0, 0), at(L * 0.4, -w * 0.5), at(L, 0), at(L * 0.4, w * 0.4), at(0, 0)], { seed: 40 + i, alpha: 0.4, passes: 1, loose: 1 }); });

  // The stone.
  const stone = [[168, 884], [232, 830], [372, 800], [520, 772], [760, 764], [980, 786], [1180, 800], [1322, 852], [1376, 926], [1340, 1010], [1210, 1052], [1040, 1050], [880, 1082], [660, 1064], [470, 1072], [290, 1036], [180, 966]];
  p.lift((c) => fill(c, stone), { k: 1, warp: 8 });
  p.wash('#cdd0c9', (c) => fill(c, stone), { k: 0.8, warp: 8, edge: 0.7, bloom: 1 });
  p.wash('#efcd90', (c) => blob(c, 430, 850, 210, 46, r), { k: 0.45, soft: 26, edge: 0 });
  p.wash('#64777d', (c) => fill(c, [[170, 900], [290, 916], [420, 958], [620, 946], [860, 972], [1040, 940], [1200, 948], [1372, 914], [1342, 1012], [1210, 1056], [1040, 1054], [880, 1086], [660, 1068], [470, 1076], [290, 1040], [180, 968]]), { k: 0.75, soft: 3, warp: 12, edge: 0.6, bloom: 1, layer: 2 });
  p.wash('#4b5f60', (c) => { for (let i = 0; i < 90; i++) blob(c, 260 + r() * 1000, 800 + r() * 190, 2 + r() * 5, 1.5 + r() * 3.5, r); }, { k: 0.4, warp: 2, layer: 2 });
  p.wash('#4c6670', (c) => { fill(c, [[640, 880], [780, 912], [980, 904], [1120, 872], [1060, 846], [860, 846]]); }, { k: 0.75, soft: 9, warp: 6, edge: 0.2, layer: 2 });

  // The cup: a pale glaze that stops short of the bare clay foot.
  const wall = [[cx - 212, top], [cx - 206, top + 96], [cx - 180, top + 200], [cx - 132, top + 288], [cx - 104, top + 322], [cx + 104, top + 322], [cx + 132, top + 288], [cx + 180, top + 200], [cx + 206, top + 96], [cx + 212, top]];
  const cup = (c) => { fill(c, wall, false); oval(c, cx, top, 212, 54); };
  const handle = [[cx + 200, top + 58], [cx + 292, top + 44], [cx + 330, top + 108], [cx + 286, top + 190], [cx + 176, top + 204]];
  const hand = (c, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(...handle[0]); c.bezierCurveTo(cx + 330, top + 20, cx + 356, top + 180, cx + 172, top + 212); c.stroke(); };
  p.lift((c) => { cup(c); hand(c, 38); }, { k: 1, warp: 2 });
  p.wash('#a8c8c9', (c) => { cup(c); hand(c, 36); }, { k: 0.72, warp: 2.5, edge: 0.6, bloom: 0.9 });
  p.wash('#3f7a80', (c) => fill(c, [[cx + 40, top + 50], [cx + 206, top + 30], [cx + 204, top + 100], [cx + 180, top + 200], [cx + 132, top + 280], [cx + 30, top + 296], [cx + 90, top + 180]]), { k: 0.62, soft: 20, warp: 14, edge: 0.15, bloom: 1, layer: 2 });
  p.wash('#3f7a80', (c) => { hand(c, 12); }, { k: 0.5, soft: 4, warp: 3, layer: 2 });
  p.wash('#b98a5b', (c) => fill(c, [[cx - 152, top + 262], [cx - 60, top + 286], [cx + 40, top + 278], [cx + 150, top + 258], [cx + 128, top + 296], [cx + 104, top + 324], [cx - 104, top + 324], [cx - 134, top + 292]]), { k: 0.95, warp: 4, edge: 0.8, bloom: 1 });
  p.wash('#6b4a34', (c) => fill(c, [[cx + 10, top + 284], [cx + 148, top + 262], [cx + 126, top + 300], [cx + 102, top + 326], [cx - 20, top + 326]]), { k: 0.6, soft: 9, warp: 4, edge: 0.2, layer: 2 });
  p.lift((c) => { stroke(c, [[cx - 168, top + 74], [cx - 156, top + 160], [cx - 124, top + 232]], 16, 4, 0.6); }, { k: 0.75, soft: 4, warp: 5 });
  // Inside: shaded glaze, then the coffee with a strip of sky on it.
  p.lift((c) => oval(c, cx, top, 198, 45), { k: 1, warp: 1.5 });
  p.wash('#86aeb2', (c) => oval(c, cx, top, 198, 45), { k: 0.9, warp: 1.5, edge: 0.5 });
  p.lift((c) => oval(c, cx, top + 11, 178, 33), { k: 1, warp: 1.5 });
  p.wash('#7a4a2b', (c) => oval(c, cx, top + 11, 178, 33), { k: 1, warp: 1.5, edge: 0.7, bloom: 0.9 });
  p.wash('#2f1c14', (c) => oval(c, cx + 16, top + 14, 146, 25), { k: 0.95, soft: 7, warp: 4, edge: 0.3, layer: 2 });
  p.lift((c) => stroke(c, [[cx - 120, top + 6], [cx - 60, top - 2], [cx + 10, top - 4]], 7, 2, 0.6), { k: 0.8, soft: 2, warp: 3 });

  // Two leaves have dropped onto the stone.
  const fallen = [[352, 892, 92, 22, -0.5], [452, 916, 74, 17, 0.35]];
  p.wash('#d9a441', (c) => fallen.forEach((f) => leaf(c, ...f)), { k: 0.9, warp: 2, edge: 0.7, bloom: 1 });
  p.wash('#4c6670', (c) => fallen.forEach(([x, y, ...f]) => leaf(c, x + 5, y + 9, ...f)), { k: 0.35, soft: 4, warp: 2, layer: 2 });

  p.pencil(stone, { closed: true, seed: 2, alpha: 0.6 }); p.pencil([[176, 900], [290, 916], [420, 958], [620, 946], [860, 972], [1040, 940], [1200, 948], [1368, 914]], { seed: 3, alpha: 0.45 }); p.pencil([[420, 958], [436, 1020], [410, 1064]], { seed: 4, alpha: 0.4 }); p.pencil([[1040, 940], [1030, 1000], [1056, 1048]], { seed: 11, alpha: 0.4 });
  p.erase((c) => { cup(c); hand(c, 40); });
  p.pencil(wall, { seed: 5, alpha: 0.7, loose: 1.6 }); const ring = (rx, ry, y) => Array.from({ length: 16 }, (_, i) => [cx + Math.cos((i / 16) * 6.283) * rx, y + Math.sin((i / 16) * 6.283) * ry]);
  p.pencil(ring(212, 54, top), { closed: true, seed: 6, alpha: 0.7, loose: 1.4 }); p.pencil(ring(197, 45, top), { closed: true, seed: 7, alpha: 0.4, passes: 1 }); p.pencil(ring(178, 33, top + 11).slice(0, 9), { seed: 8, alpha: 0.4, passes: 1 });
  p.pencil([[cx + 207, top + 38], [cx + 290, top + 26], [cx + 336, top + 92], [cx + 300, top + 184], [cx + 172, top + 230]], { seed: 9, alpha: 0.65, loose: 1.4 }); p.pencil([[cx + 202, top + 76], [cx + 266, top + 66], [cx + 298, top + 104], [cx + 268, top + 164], [cx + 186, top + 194]], { seed: 10, alpha: 0.55, loose: 1.2 });
  fallen.forEach(([x, y, L, w, t], i) => { const at = (u, v) => [x + Math.cos(t) * u - Math.sin(t) * v, y + Math.sin(t) * u + Math.cos(t) * v]; p.pencil([at(-14, 2), at(L * 0.4, 0), at(L, 0)], { seed: 20 + i, alpha: 0.5 }); p.pencil([at(0, 0), at(L * 0.4, -w * 0.5), at(L, 0), at(L * 0.4, w * 0.45), at(0, 0)], { seed: 30 + i, alpha: 0.5 }); });
  return p;
}
