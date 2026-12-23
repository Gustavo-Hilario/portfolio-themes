// Three kinds of butterfly seen from above, each with its wings open and half closed.
import { Painter, fill, stroke } from './painter.js';

const FORE = [[8, -22], [40, -74], [96, -122], [150, -134], [170, -112], [158, -66], [136, -22], [92, 0], [34, 6], [8, 0]], HIND = [[8, -2], [46, 2], [100, 4], [134, 28], [140, 66], [112, 104], [74, 118], [44, 96], [20, 48]];
const KINDS = {
  gold: { fore: '#eda92f', hind: '#f0bb52', rim: '#6b3f1e', vein: '#8a4f1f', dots: '#fff', body: '#4a3222' },
  blue: { fore: '#3f8fc4', hind: '#5cb3d6', rim: '#173f63', vein: '#1f5a86', dots: '#fff', body: '#26323c' },
  white: { fore: '#eceee6', hind: '#f1efe0', rim: '#5f6f76', vein: '#6f7f85', dots: null, body: '#4b565a' },
};
function wings(kind, half) {
  const o = KINDS[kind], p = new Painter(400, 340, 20), cx = 200, cy = 178;
  // Half closed, both wings rise toward us: the near one stays wider than the far one.
  const sides = half ? [[-0.66, -0.2], [0.36, -0.42]] : [[-1, 0], [1, 0]], place = ([sx, lift]) => (pts) => pts.map(([x, y]) => [cx + x * sx, cy + y + Math.abs(x * sx) * lift]);
  const body = [[cx, cy - 46], [cx + 1, cy], [cx, cy + 62]];
  p.cover((c) => { for (const s of sides) { const at = place(s); fill(c, at(FORE)); fill(c, at(HIND)); } stroke(c, body, 14, 5, 0.6); c.beginPath(); c.arc(cx, cy - 52, 11, 0, 7); c.fill(); for (const d of [-1, 1]) { stroke(c, [[cx + d * 3, cy - 58], [cx + d * 16, cy - 90], [cx + d * 34, cy - 112]], 4, 4, 0); c.beginPath(); c.arc(cx + d * 35, cy - 113, 5, 0, 7); c.fill(); } });
  sides.forEach((s, n) => {
    const at = place(s), fore = at(FORE), hind = at(HIND), in_ = (pts, k, dx = 0, dy = 0) => pts.map(([x, y]) => [x * k + dx, y * k + dy]), far = half && n === 1 ? 1.12 : 1;
    p.wash(o.hind, (c) => fill(c, hind), { k: 0.95 * far, warp: 3, edge: 0.7, bloom: 1.2 }); p.lift((c) => fill(c, fore), { k: 0.85, warp: 2 }); p.wash(o.fore, (c) => fill(c, fore), { k: far, warp: 3, edge: 0.7, bloom: 1.2 });
    if (kind === 'white') {
      // A thin gray edge, so that it also shows on bare paper.
      p.wash(o.rim, (c) => { for (const line of [[...FORE, FORE[0]], [...HIND, HIND[0]]]) stroke(c, at(line), 5, 5, 0.2); }, { k: 0.6, warp: 2, edge: 0.4, layer: 2 });
      // Smoky tips and two spots, with a breath of yellow near the body.
      p.wash(o.rim, (c) => fill(c, at([[108, -126], [150, -136], [172, -112], [160, -70], [146, -84], [128, -108]])), { k: 0.95, soft: 1.5, warp: 4, edge: 0.5, layer: 2 }); p.wash(o.rim, (c) => { for (const [x, y, r] of [[104, -66, 11], [98, -28, 9], [96, 50, 8]]) { const [[X, Y]] = at([[x, y]]); c.beginPath(); c.ellipse(X, Y, r * Math.abs(s[0]), r, 0, 0, 7); c.fill(); } }, { k: 0.95, warp: 2, layer: 2 });
      p.wash('#8fa3aa', (c) => { fill(c, at([[8, -20], [42, -66], [56, -36], [40, 2]])); fill(c, at([[8, 4], [48, 14], [52, 62], [24, 50]])); }, { k: 0.5, soft: 9, warp: 6, edge: 0 }); p.wash('#e2c25c', (c) => fill(c, at(in_(HIND, 0.62, 4, 6))), { k: 0.3, soft: 10, warp: 6, edge: 0 });
    } else {
      const edge = (c, line, w) => stroke(c, at(line), 3, 3, w);
      p.wash(o.rim, (c) => { edge(c, [[14, -36], [60, -100], [112, -128], [152, -130], [164, -108], [152, -66], [132, -22], [118, -10]], 9.5); edge(c, [[116, 12], [136, 60], [110, 98], [74, 112], [44, 92]], 9); }, { k: 0.95, warp: 3, edge: 0.5, layer: 2 });
      p.wash(o.rim, (c) => fill(c, at([[112, -128], [152, -134], [168, -110], [160, -76], [136, -92]])), { k: 0.6, warp: 3, edge: 0.4, layer: 2 });
      p.lift((c) => { for (const [x, y, r] of [[146, -112, 6], [152, -86, 5], [143, -60, 4.5], [124, -116, 5], [130, 58, 5], [112, 88, 5], [84, 104, 4.5]]) { const [[X, Y]] = at([[x, y]]); c.beginPath(); c.ellipse(X, Y, r * Math.abs(s[0]) + 1, r, 0, 0, 7); c.fill(); } }, { k: 1, warp: 1 });
      p.wash(o.vein, (c) => { fill(c, at([[8, -16], [34, -48], [46, -20], [36, 2], [10, 0]])); fill(c, at([[8, 2], [40, 10], [44, 52], [22, 44]])); }, { k: 0.5, soft: 8, warp: 6, edge: 0 });
    }
    p.wash(o.vein, (c) => { for (const l of [[[12, -10], [66, -54], [128, -98]], [[12, -8], [70, -30], [142, -52]], [[12, -4], [64, -12], [120, -16]], [[12, 6], [62, 24], [122, 46]], [[12, 12], [48, 52], [92, 96]]]) stroke(c, at(l), 3, 1.5, 0.3); }, { k: kind === 'white' ? 0.85 : 0.7, warp: 2, edge: 0.4, layer: 2 });
    p.pencil(fore, { alpha: kind === 'white' ? 0.85 : 0.6, loose: 1.4, closed: true, seed: 3 + n }); p.pencil(hind, { alpha: kind === 'white' ? 0.8 : 0.55, loose: 1.4, closed: true, seed: 6 + n });
  });
  p.lift((c) => stroke(c, body, 14, 5, 0.6), { k: 0.8, warp: 1 }); p.wash(o.body, (c) => { stroke(c, body, 13, 4, 0.6); c.beginPath(); c.arc(cx, cy - 52, 9.5, 0, 7); c.fill(); }, { k: 1.1, warp: 1, edge: 0.5, layer: 2 });
  p.wash(o.body, (c) => { for (const d of [-1, 1]) { stroke(c, [[cx + d * 3, cy - 58], [cx + d * 16, cy - 90], [cx + d * 34, cy - 112]], 3, 2.6, 0); c.beginPath(); c.arc(cx + d * 35, cy - 113, 4.4, 0, 7); c.fill(); } }, { k: 1.1, warp: 0.6, grain: 0, layer: 2 });
  p.lift((c) => { for (const y of [6, 22, 38]) stroke(c, [[cx - 5, cy + y], [cx, cy + y + 2], [cx + 5, cy + y]], 2, 2, 0); }, { k: 0.4, warp: 0.5 });
  return p;
}
export const llamemojis = () => Object.fromEntries(Object.keys(KINDS).flatMap((k) => [[`${k}-open`, wings(k, false)], [`${k}-half`, wings(k, true)]]));
