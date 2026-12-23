// The kingfisher: comes when it is quiet, leaves when it is startled, and dives for whatever text you capture.
import { Flier, clamp } from './creature.js';

export class Kingfisher extends Flier {
  names = ['perch', 'up', 'down', 'dive'];
  get perch() { return this.spot ?? [0.664, 0.498]; }
  get splash() { return this.spot ? [this.spot[0] - 0.13, this.spot[1] + 0.1] : [0.535, 0.775]; }
  get size() { const w = this.water.rect?.[2] ?? 0; return this.small ? Math.max(64, w * 0.11) : w * 0.13; }
  scale(p, b, side) { return (p === 'perch' ? side / 1.3 : side) / Math.max(b.width, b.height); }
  /** Where the middle of the bird is when its feet are on the branch. */
  get seat() { const [x, y] = this.water.at(...this.perch); return [x + this.size * 0.03, y - this.size * 0.277]; }
  async enter() {
    this.state = 'arriving'; const s = this.seat, W = this.water.css[0], z = this.size, from = [W + z, Math.max(z * 1.1, s[1] - z * 1.7)]; this.pose('up'); this.put(from); this.el.classList.add('is-here');
    if (!(await this.fly([from, [W * 0.86, Math.max(z * 0.7, s[1] - z * 2.3)], [s[0] + z * 1.5, s[1] + z * 0.3], [s[0], s[1] - 4]], 1500, { ease: (k) => 1 - Math.pow(1 - k, 1.7) }))) return; this.land(); await this.follow();
  }
  async exit() {
    this.state = 'leaving'; if (this.el.classList.contains('is-under')) this.spray(this.last); this.el.classList.remove('is-landing', 'is-under'); const [x, y] = this.last, W = this.water.css[0], z = this.size;
    if (await this.fly([[x, y], [x + z * 0.3, y + z * 0.4], [W * 0.92, y - z * 0.4], [W + z, y - z * 2]], 950, { flip: -1, flap: 62, glide: 2, ease: (k) => k * k * 0.4 + k * 0.6 })) this.gone();
  }
  /** Dives and comes up with the words. The words are already on the page, so this is only for joy. */
  async perform({ text = '' }) {
    this.state = 'diving'; this.slip.classList.remove('is-shown'); const z = this.size, a = this.seat, d = this.water.at(...this.splash), words = String(text).replace(/\s+/g, ' ').trim().slice(0, 24);
    // The slip hangs to the left of the bird. On a narrow screen it folds, and moves in from the edge if it has to.
    const right = a[0] - z * 0.38, W = this.water.css[0], [w] = this.write(words, W < 500 ? Math.min(right - 8, W * 0.34) : right - 8), nudge = clamp(8 + w - right, 0, z);
    const shift = (n) => this.pushed !== n && this.el.style.setProperty('--nudge', `${(this.pushed = n)}px`), hold = ([x]) => shift(Math.max(0, Math.round(x + z * 0.4 + w + 10 - W))); shift(0);
    if (!(await this.fly([a, [a[0] - z * 0.5, a[1] - z * 1.1], [d[0] + z * 0.35, a[1] - z * 0.9], d], 620, { flap: 0, ease: (k) => k * k }))) return; this.el.classList.add('is-under'); const t = this.now(); this.water.ring(...this.splash, t); this.water.ring(this.splash[0] - 0.006, this.splash[1] + 0.004, t + 0.16); this.water.ring(...this.splash, t + 0.42);
    this.spray(d); if (!(await this.pause(520))) return; this.slip.classList.toggle('is-shown', !!words); this.water.ring(...this.splash, this.now()); this.spray(d); this.el.classList.remove('is-under');
    if (!(await this.fly([d, [d[0] + z * 0.4, d[1] - z * 1.8], [a[0] - z * 0.9, Math.max(z * 0.6, a[1] - z * 1.4)], a], 1250, { flip: -1, glide: 0.9, ease: (k) => 1 - Math.pow(1 - k, 1.5), each: hold }))) return; shift(nudge); this.land();
    if (this.next) return void (await this.follow()); if (await this.pause(2600)) this.slip.classList.remove('is-shown');
  }
}
