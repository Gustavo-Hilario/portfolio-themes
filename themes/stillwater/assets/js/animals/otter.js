// The otter: comes up in the river and floats on its back. It dives and comes up beside the project you choose.
import { Single, clamp, cut } from './creature.js';

/** The flat stones in the picture, one for each project in the demo. */
const STONES = [[0.47, 0.8], [0.56, 0.68], [0.64, 0.82], [0.73, 0.66], [0.82, 0.79], [0.91, 0.67]];
/** How far the water line is below the middle of the picture, and the same line on the canvas. */
const DEEP = 0.13, LINE = 0.6;
const soft = (k) => k * k * (3 - 2 * k);

export class Otter extends Single {
  names = ['float', 'look', 'dive', 'swim'];
  get home() { return this.spot ?? [0.62, 0.6]; }
  get size() { const w = this.water.rect?.[2] ?? 0; return this.small ? Math.max(84, w * 0.13) : w * 0.17; }
  scale(p, b, side) { return side / 1.3 / 760; }
  get seat() { return this.place(this.home); }
  /** The middle of the otter when its water line is at a point of the picture, moved so the whole otter is inside the box. */
  place([u, v]) { const [x, y] = this.water.at(u, v), [W, H] = this.water.css, z = this.size; return [clamp(x, z * 0.52, Math.max(z * 0.52, W - z * 0.52)), clamp(y - z * DEEP, z * 0.42, H - z * 0.28)]; }
  ring([x, y], wait = 0) { this.water.ring(...this.water.from(x, y + this.size * DEEP), this.now() + wait); }

  /** Draws a pose that has come up only so far, faded where the water covers it. `mix` blends from the pose before. */
  show(p, up = 1, from = null, mix = 1) {
    const g = this.pen, s = this.body.width; if (!g || !this.poses) return; g.globalAlpha = 1; g.clearRect(0, 0, s, s); const line = s * LINE;
    for (const [name, a] of [[from, 1 - mix], [p, mix]]) { const b = this.poses[name]; if (!b || a <= 0) continue; g.globalAlpha = a; g.drawImage(b, (s - b.width) / 2, (s - b.height) / 2 + (1 - up) * s * 0.42); } g.globalAlpha = 1;
    if (up < 1) { g.globalCompositeOperation = 'destination-out'; const fade = g.createLinearGradient(0, line - s * 0.02, 0, line + s * 0.05); fade.addColorStop(0, '#0000'); fade.addColorStop(1, '#000'); g.fillStyle = fade; g.fillRect(0, line - s * 0.02, s, s); g.globalCompositeOperation = 'source-over'; }
  }
  face(way) { if (this.way !== way) { this.way = way; this.body.style.transform = way < 0 ? 'scaleX(-1)' : ''; } }
  rise(p, ms, down = false) { this.el.dataset.pose = p; return this.animate(ms, (k) => this.show(p, soft(down ? 1 - k : k))); }
  blend(p, ms) { const from = this.el.dataset.pose; this.el.dataset.pose = p; return this.animate(ms, (k) => this.show(p, 1, from, soft(k))); }

  /** Goes down a little in one pose and comes up in another, so two poses are never seen at once. */
  async turn(p, ms) { const from = this.el.dataset.pose; if (!(await this.animate(ms * 0.45, (k) => this.show(from, 1 - soft(k))))) return false; this.ring(this.last); return this.rise(p, ms * 0.55); }

  async enter() {
    this.state = 'arriving'; const s = this.seat; this.face(1); this.put(s); this.show('look', 0); this.el.classList.add('is-here'); this.ring(s); this.ring(s, 0.3);
    if (!(await this.pause(420)) || !(await this.rise('look', 620))) return; this.ring(s); if (!(await this.pause(850)) || !(await this.turn('float', 640))) return; this.land(); await this.follow();
  }
  land() { this.state = 'perched'; this.rest(); }
  rest(seated) { if (seated) this.slip.classList.remove('is-shown'); this.face(1); this.put(this.seat); this.el.classList.remove('is-landing'); this.pose('float'); this.show('float'); this.el.classList.toggle('is-afloat', !this.calm()); }
  clear() { this.el.classList.remove('is-afloat'); this.slip.classList.remove('is-shown'); this.dry(); this.show(null); }
  /** Arches its back and slips under. */
  async under(ms = 1) {
    this.el.classList.remove('is-afloat'); this.slip.classList.remove('is-shown'); const [x, y] = this.last, z = this.size, w = this.way ?? 1; if (!(await this.blend('dive', 170 * ms))) return false; this.ring(this.last);
    return this.animate(480 * ms, (k) => { this.show('dive', 1 - soft(k)); this.put([clamp(x - w * z * 0.16 * k, Math.min(x, z * 0.5), Math.max(x, this.water.css[0] - z * 0.5)), y]); });
  }
  async exit() { this.state = 'leaving'; if (!(await this.under(0.85))) return; this.ring(this.last); this.ring(this.last, 0.25); this.gone(); }
  /** The place beside a stone: to the side where there is room, and a little nearer to us. */
  beside(i) { const stone = STONES[i]; if (!stone || this.spot) return this.seat; return this.place([stone[0] + (stone[0] > 0.6 ? -0.075 : 0.075), stone[1] + 0.02]); }
  async perform({ text = '', index }) {
    this.state = 'diving'; const to = this.beside(index), z = this.size; if (!(await this.under())) return; this.ring(this.last, 0.05); this.spray([this.last[0], this.last[1] + z * DEEP]); if (!(await this.pause(380))) return;
    this.face(to[0] > this.last[0] ? -1 : 1); this.put(to); this.show('look', 0); this.ring(to); const words = cut(text, 40), [w] = this.write(words, Math.min(220, this.water.css[0] - 32));
    this.el.style.setProperty('--nudge', `${clamp(to[0] - w / 2, 12, Math.max(12, this.water.css[0] - w - 12)) - to[0] + w / 2}px`); if (!(await this.pause(260))) return; this.spray([to[0], to[1] + z * DEEP]);
    if (!(await this.rise('look', 420))) return; this.slip.classList.toggle('is-shown', !!words); this.ring(to); this.ring(to, 0.3); if (this.next) return void (await this.follow()); this.state = 'showing'; if (!(await this.stay(2600))) return; if (this.next) return void (await this.follow());
    // Swims home low in the water.
    this.state = 'swimming'; this.slip.classList.remove('is-shown'); const home = this.seat, far = Math.hypot(home[0] - to[0], home[1] - to[1]); this.face(home[0] > to[0] ? -1 : 1); if (!(await this.turn('swim', 460))) return; let rung = 0;
    if (!(await this.animate(500 + (far / z) * 520, (k, t) => { const e = soft(k); this.put([to[0] + (home[0] - to[0]) * e, to[1] + (home[1] - to[1]) * e]); if (t - rung > 420) { rung = t; this.ring(this.last); } }))) return;
    if (!(await this.turn('float', 560))) return; this.land(); await this.follow();
  }
  /** Waits, but not when there is something newer to fetch. */
  async stay(ms) { for (let i = 0; i < ms; i += 200) { if (this.next) return true; if (!(await this.pause(200))) return false; } return true; }
}
