// Dark pigment for painted lettering. Every tone in it stays dark enough to read on paper.
import { Painter, rng, blob } from './painter.js';
export function swatch() {
  const p = new Painter(1500, 460), r = rng(6), all = (c) => c.fillRect(-200, -200, 2200, 1000);
  p.cover(all); p.wash('#2b6472', all, { k: 1.42, warp: 0, edge: 0, bloom: 0.36, grain: 0.35 });
  p.wash('#1c4f5c', (c) => { for (let i = 0; i < 9; i++) blob(c, r() * 1500, r() * 460, 120 + r() * 160, 70 + r() * 90, r, 0.35); }, { k: 0.45, soft: 16, warp: 40, edge: 0.7, bloom: 1, layer: 2 });
  p.wash('#3f7358', (c) => { for (let i = 0; i < 4; i++) blob(c, 200 + i * 380, 330, 130, 70, r, 0.3); }, { k: 0.35, soft: 40, warp: 40, edge: 0, layer: 2 });
  return { text: p };
}
