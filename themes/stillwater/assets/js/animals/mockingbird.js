// The mockingbird: lands on the branch, tilts its head now and then, and sings your words back.
import { Flier, clamp, cut, canvas, density } from './creature.js';

export class Mockingbird extends Flier {
  names = ['perch', 'tilt', 'sing', 'up', 'down', 'notes'];
  get perch() { return this.spot ?? [0.664, 0.498]; }
  get size() { const w = this.water.rect?.[2] ?? 0; return this.small ? Math.max(64, w * 0.12) : w * 0.14; }
  scale(p, b, side) { return p === 'notes' ? (side * 0.42) / b.width : side / 1.3 / 640; }
  /** Where the middle of the bird is when its feet are on the branch. */
  get seat() { const [x, y] = this.water.at(...this.perch); return [x - this.size * 0.02, y - this.size * 0.283]; }
  async enter() {
    this.state = 'arriving'; const s = this.seat, W = this.water.css[0], z = this.size, from = [W + z, Math.max(z * 0.8, s[1] - z * 1.3)]; this.pose('up'); this.put(from); this.el.classList.add('is-here');
    if (!(await this.fly([from, [W * 0.88, Math.max(z * 0.5, s[1] - z * 1.7)], [s[0] + z * 1.4, s[1] + z * 0.35], [s[0], s[1] - 4]], 1600, { flap: 95, glide: 0.86, ease: (k) => 1 - Math.pow(1 - k, 1.7) }))) return; this.land(); await this.follow();
  }
  async exit() {
    this.state = 'leaving'; this.el.classList.remove('is-landing'); this.quiet(); const [x, y] = this.last, W = this.water.css[0], z = this.size;
    if (await this.fly([[x, y], [x + z * 0.3, y + z * 0.35], [W * 0.92, y - z * 0.3], [W + z, y - z * 1.8]], 1000, { flip: -1, flap: 70, glide: 2, ease: (k) => k * k * 0.4 + k * 0.6 })) this.gone();
  }
  rest(seated) { super.rest(seated); this.quiet(); if (!this.calm()) this.look(); }
  /** Tilts its head for a moment, then waits a while before the next time. */
  async look() { while (await this.pause(2200 + Math.random() * 3800)) { this.pose('tilt'); if (!(await this.pause(700 + Math.random() * 1100))) return; this.pose('perch'); } }
  clear() { super.clear(); this.quiet(); }
  quiet() { this.singing = null; const c = this.air; if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height); }
  async perform({ text = '' }) {
    this.state = 'singing'; this.el.classList.remove('is-landing'); const z = this.size, a = this.seat, words = cut(text, 40), right = a[0] - z * 0.36, [w] = this.write(words, clamp(right - 8, 0, 250));
    this.el.style.setProperty('--nudge', `${clamp(8 + w - right, 0, z)}px`); this.put(a); this.pose('sing'); this.slip.classList.toggle('is-shown', !!words); this.sing();
    // A phrase of short and long notes: the bill opens and closes with each one.
    for (const [open, shut] of [[260, 110], [150, 90], [150, 120], [420, 160], [170, 90], [520, 120]]) { this.pose('sing'); if (!(await this.pause(open))) return; if (this.next) break; this.pose('perch'); if (!(await this.pause(shut))) return; }
    this.state = 'perched'; if (this.next) return void (await this.follow()); this.look(); if (await this.pause(2600)) this.slip.classList.remove('is-shown');
  }
  /** Drawn notes that float up from the bill, on one small canvas. */
  sing() {
    const z = this.size, s = z * 1.5, d = density(), c = (this.air ??= canvas('spray')), g = c.getContext('2d'), side = Math.ceil(s * d), art = this.poses.notes; if (!art) return; if (c.width !== side) c.width = c.height = side; const [x, y] = this.seat;
    c.style.cssText = `width:${s}px;height:${s}px;transform:translate(${x - z * 0.3 - s / 2}px,${y - z * 0.3 - s}px)`; if (!c.isConnected) this.el.parentNode.append(c); const mine = (this.singing = {}), one = art.width / 3, big = (z * 0.24 * d) / one;
    const notes = Array.from({ length: 5 }, (_, i) => ({ i: i % 3, at: i * 330, x: (Math.random() - 0.5) * 0.24 - 0.1 + (i % 2) * 0.16, sway: Math.random() * 6, turn: (Math.random() - 0.5) * 0.5 })); let start;
    const tick = (t) => { if (this.singing !== mine) return; start ??= t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, side, side); let left = false;
      for (const o of notes) { const k = (t - start - o.at) / 2100; if (k >= 1) continue; left = true; if (k < 0) continue; const X = (0.5 + o.x * k * 1.6 + Math.sin(k * 5 + o.sway) * 0.03) * side, Y = (0.9 - 0.76 * (1 - Math.pow(1 - k, 1.6))) * side, S = big * Math.min(1, 0.5 + k * 4); g.globalAlpha = Math.min(1, k * 9) * (1 - Math.max(0, (k - 0.55) / 0.45)); const co = Math.cos(o.turn * k * 2) * S, si = Math.sin(o.turn * k * 2) * S; g.setTransform(co, si, -si, co, X, Y); g.drawImage(art, o.i * one, 0, one, art.height, -one / 2, -art.height / 2, one, art.height); }
      if (left) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  }
}
