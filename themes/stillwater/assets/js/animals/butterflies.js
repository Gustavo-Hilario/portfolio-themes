// The butterflies: up to ten on one canvas. They settle on flowers and around the project's name, one for each letter you type.
import { Creature, canvas, clamp, curve, density, later, pictures } from './creature.js';

/** The flower heads in the picture, best first, each with the butterfly that shows up well on it. */
const FLOWERS = [[0.7, 0.58, 'gold'], [0.56, 0.5, 'white'], [0.79, 0.48, 'blue'], [0.61, 0.67, 'white'], [0.89, 0.42, 'blue'], [0.66, 0.44, 'gold'], [0.84, 0.6, 'white'], [0.5, 0.62, 'gold'], [0.75, 0.7, 'blue'], [0.93, 0.66, 'gold']];
/** Around the project's name: x as a part of its width, y in lines from its top, and a step away in butterflies. */
const AROUND = [[1, 0.3, 0.62, 0, 'blue'], [0.42, 0, 0, -0.2, 'gold'], [0.78, 0, 0, -0.34, 'blue'], [1, 0.85, 0.75, 0.1, 'white']];
const KINDS = ['gold', 'blue', 'white'], ALL = 10, FIRST = 5, soft = (k) => k * k * (3 - 2 * k), some = (a, b) => a + Math.random() * (b - a);

export class Butterflies extends Creature {
  build() { this.sky = canvas('swarm'); this.el.append(this.sky); this.pen = this.sky.getContext('2d'); this.flock = []; this.old = []; }
  get size() { const w = this.water.rect?.[2] ?? 0; return this.small ? Math.max(30, w * 0.036) : clamp(w * 0.046, 38, 84); }
  async load() {
    if (!this.water.rect) throw new Error('No picture to sit in'); const at = (this.made = this.size), side = Math.round(at * density());
    this.art = await pictures(KINDS.flatMap((k) => [`${k}-open`, `${k}-half`]), this.address, (p, b) => side / b.width); this.fit();
  }
  /** Makes the canvas as large as the scene. */
  fit() { const [w, h] = this.water.css, d = density(), W = Math.round(w * d), H = Math.round(h * d); if (this.sky.width === W && this.sky.height === H) return; this.sky.width = W; this.sky.height = H; this.sky.style.cssText = `width:${w}px;height:${h}px`; this.old = []; }

  /** Every place to sit, best first, all inside the scene. */
  places() {
    const [W, H] = this.water.css, z = this.size, fits = ([x, y]) => x > z * 0.6 && y > z * 0.6 && x < W - z * 0.6 && y < H - z * 0.6, at = (id, x, y, kind) => ({ id, x, y, kind, turn: ((id.charCodeAt(1) * 37) % 100) / 100 - 0.5 });
    if (this.spot) { const [x, y] = this.water.at(...this.spot); return Array.from({ length: ALL }, (_, i) => { const a = i * 2.4, r = z * (0.25 + 0.62 * Math.sqrt(i)); return at(`s${i}`, clamp(x + Math.cos(a) * r * 1.3, z * 0.6, W - z * 0.6), clamp(y + Math.sin(a) * r, z * 0.6, H - z * 0.6), KINDS[i % 3]); }); }
    const flowers = FLOWERS.map(([u, v, kind], i) => { const [x, y] = this.water.at(u, v); return at(`f${i}`, x, y - z * 0.12, kind); }), name = this.el.closest('[data-scope]')?.querySelector('.painted'); let near = [];
    if (name) { const r = name.getBoundingClientRect(), o = this.el.getBoundingClientRect(); if (r.width) { this.nameAt = r.top - o.top; near = AROUND.map(([u, v, dx, dy, kind], i) => at(`n${i}`, r.left - o.left + r.width * u + dx * z, r.top - o.top + r.height * v + dy * z, kind)); } }
    const ok = (p) => fits([p.x, p.y]), f = flowers.filter(ok), n = near.filter(ok), out = []; while (f.length || n.length) out.push(...f.splice(0, out.length === 4 ? 2 : 1), ...n.splice(0, 1));
    // The first one is blue: a single gold or white one could pass for a flower.
    const blue = out.findIndex((p) => p.kind === 'blue'); if (blue > 0) out.unshift(...out.splice(blue, 1));
    // On a narrow screen some flowers are out of sight, so two can share one.
    for (let ring = 0; out.length < ALL && ring < 4; ring++) for (const p of flowers.filter(ok)) { if (out.length >= ALL) break; const a = 2.2 + ring * 1.7 + p.turn, q = { ...p, id: `${p.id}+${ring}`, x: clamp(p.x + Math.cos(a) * z * 1.05, z * 0.6, W - z * 0.6), y: clamp(p.y + Math.sin(a) * z * 1.05, z * 0.6, H - z * 0.6), turn: -p.turn }; if (ring > 2 || out.every((o) => Math.hypot(o.x - q.x, o.y - q.y) > z * 0.8)) out.push(q); }
    return out;
  }

  /** Brings the flock to `n` butterflies at rest. New ones come one after another, extra ones fly off. */
  async gather(n, gap) {
    this.state = this.state === 'away' || this.state === 'arriving' ? 'arriving' : 'gathering'; this.el.classList.add('is-here'); this.nod?.(); const places = this.places(), staying = this.flock.filter((b) => b.spot), extra = staying.splice(n);
    for (const b of extra) this.flyOff(b, 1500); let turn = 0; const back = this.flock.filter((b) => !b.spot && b.fly && b.fly.start < performance.now() && !extra.includes(b));
    while (staying.length < n) { const taken = new Set(staying.map((b) => b.spot.id)), spot = places.find((p) => !taken.has(p.id)); if (!spot) break; const b = back.shift() ?? this.newcomer(staying.length, spot.kind); this.flyTo(b, spot, turn++ * gap); staying.push(b); }
    this.run(); if (!(await this.settled((b) => b.spot && b.fly))) return; this.state = 'perched'; this.watch(); this.idle();
  }
  newcomer(i, kind) {
    const [W, H] = this.water.css, z = this.size, b = { kind, x: i % 3 === 2 ? W * some(0.55, 0.9) : W + z, y: i % 3 === 2 ? -z : H * some(0.15, 0.6), turn: 0, wing: 0, beat: Math.random() * 6 };
    this.flock.push(b); return b;
  }
  /** Butterflies never fly straight: the path swings wide, and they flutter up and down along it. */
  flyTo(b, spot, wait = 0) {
    const far = Math.hypot(spot.x - b.x, spot.y - b.y), side = Math.random() < 0.5 ? 1 : -1, z = this.size; b.spot = spot; b.flex = null;
    b.fly = { start: performance.now() + wait, ms: clamp(700 + far * 2.1, 900, 2500), sway: z * some(0.2, 0.34), hum: some(2.4, 3.6), path: [[b.x, b.y], [b.x + (spot.x - b.x) * 0.3 + side * z, b.y + (spot.y - b.y) * 0.2 - z * some(0.8, 2)], [spot.x + side * z * some(0.6, 1.6), spot.y - z * some(1.2, 2.4)], [spot.x, spot.y]], ease: (k) => 1 - Math.pow(1 - k, 1.6), from: b.turn };
  }
  flyOff(b, ms) {
    const [W] = this.water.css, z = this.size, x = b.x > W * 0.3 ? W + z : W * some(0.4, 0.7), y = x > W ? b.y - z * some(1, 5) : -z, out = Math.random() < 0.35; b.spot = null; b.flex = null; const to = out ? [clamp(b.x + z * some(-3, 5), W * 0.2, W), -z] : [x, y];
    b.fly = { start: performance.now() + Math.random() * ms * 0.12, ms: ms * some(0.75, 0.88), sway: z * some(0.2, 0.36), hum: some(3, 4.4), path: [[b.x, b.y], [b.x + z * some(-0.9, 0.9), b.y - z * some(0.8, 1.6)], [(b.x + to[0]) / 2, b.y - z * some(0.4, 2.4)], to], ease: (k) => k * k * 0.5 + k * 0.5, from: b.turn };
  }

  /** Draws the flock until nobody moves. */
  run() {
    if (this.drawing) return; const mine = (this.drawing = {}); let before;
    const tick = (t) => { if (this.drawing !== mine) return; const dt = Math.min(0.05, (t - (before ?? t)) / 1000); before = t; this.move(t, dt); this.draw(); if (this.flock.some((b) => b.fly || b.flex)) requestAnimationFrame(tick); else this.drawing = null; }; requestAnimationFrame(tick);
  }
  move(t, dt) {
    for (const b of this.flock) {
      const f = b.fly; if (f && t < f.start) continue;
      if (f) {
        const k = Math.min(1, (t - f.start) / f.ms), e = f.ease(k), still = b.spot ? 1 - Math.pow(k, 6) : 1, [x, y] = curve(...f.path, e), [X, Y] = curve(...f.path, Math.min(1, e + 0.04)), way = Math.min(1, k * 5) * still;
        b.beat += dt * (15 + 5 * still); b.x = x + Math.sin(k * 6.28 * f.hum) * f.sway * way * 0.6; b.y = y + Math.cos(k * 6.28 * f.hum * 1.7) * f.sway * way; b.wing = 0.5 - 0.5 * Math.cos(b.beat);
        // It leans the way it goes, and turns upright to land.
        const lean = clamp(Math.atan2(X - x, Math.abs(y - Y) + this.size * 0.02), -1.15, 1.15), goal = b.spot ? lean * still + b.spot.turn * (1 - still) : lean; b.turn += (goal - b.turn) * Math.min(1, dt * 7);
        if (k === 1) { b.fly = null; if (b.spot) { b.x = b.spot.x; b.y = b.spot.y; b.flex = { start: t, ms: 1100, times: 1, from: b.wing }; } else b.gone = true; }
      } else if (b.flex) { const k = Math.min(1, (t - b.flex.start) / b.flex.ms), w = 0.5 - 0.5 * Math.cos(k * Math.PI * 2 * b.flex.times); b.wing = Math.max(w * 0.8, (b.flex.from ?? 0) * (1 - k * 3)); if (b.spot) b.turn += (b.spot.turn - b.turn) * Math.min(1, dt * 5); if (k === 1) { b.flex = null; b.wing = 0; } }
    }
    this.flock = this.flock.filter((b) => !b.gone); const seen = this.flock.filter((b) => b.spot); if (seen.length) this.last = [seen.reduce((s, b) => s + b.x, 0) / seen.length, seen.reduce((s, b) => s + b.y, 0) / seen.length]; this.check?.();
  }
  draw() {
    const g = this.pen, d = density(), r = this.size * 0.78 * d; g.setTransform(1, 0, 0, 1, 0, 0); for (const [x, y] of this.old) g.clearRect(x - r, y - r, r * 2, r * 2); this.old = [];
    for (const b of this.flock) {
      const shut = b.wing > 0.5, art = this.art[`${b.kind}-${shut ? 'half' : 'open'}`], wide = shut ? 1.12 - (b.wing - 0.5) * 0.9 : 1 - b.wing * 0.55, x = b.x * d, y = b.y * d, co = Math.cos(b.turn), si = Math.sin(b.turn);
      g.setTransform(co * wide, si * wide, -si, co, x, y); g.drawImage(art, -art.width / 2, -art.height / 2); this.old.push([x, y]);
    }
  }
  /** Answers true once no butterfly matches, or false when something else begins first. */
  settled(busy) { return new Promise((done) => { const end = () => { this.check = null; done(false); }; this.steps.add(end); this.check = () => { if (this.flock.some(busy)) return; this.check = null; this.steps.delete(end); done(true); }; this.run(); }); }
  /** Now and then one of them opens and closes its wings. */
  idle() { this.nod?.(); if (this.calm()) return; this.nod = later(some(500, 1700), () => { const b = this.flock[Math.floor(Math.random() * this.flock.length)]; if (b && !b.fly && !b.flex) { b.flex = { start: performance.now(), ms: some(800, 1500), times: Math.random() < 0.3 ? 2 : 1 }; this.run(); } this.idle(); }); }
  /** On a tall chapter the name scrolls away while the scene stays. The ones beside it then look for a flower. */
  watch() {
    this.unwatch(); const name = this.el.closest('[data-scope]')?.querySelector('.painted'); if (!name || !this.flock.some((b) => b.spot?.id[0] === 'n')) return;
    const look = () => { const top = name.getBoundingClientRect().top - this.el.getBoundingClientRect().top; if (Math.abs(top - this.nameAt) < this.size * 0.3) return; this.unwatch(); const places = this.places().filter((p) => p.id[0] !== 'n'); for (const b of this.flock) if (b.spot?.id[0] === 'n') { const taken = new Set(this.flock.map((o) => o.spot?.id)), p = places.find((q) => !taken.has(q.id)); if (p) this.flyTo(b, p, Math.random() * 200); } this.run(); };
    addEventListener('scroll', look, { passive: true }); this.unwatch = () => { removeEventListener('scroll', look); this.unwatch = () => {}; };
  }
  unwatch() {}

  async enter() { await this.gather(FIRST, 380); }
  async exit(ms = 1000) { this.state = 'leaving'; this.nod?.(); this.unwatch(); for (const b of this.flock) if (b.spot) this.flyOff(b, ms); this.run(); if (await this.settled(() => true)) this.gone(); }
  /** `count` letters bring as many butterflies. At nothing they drift away. */
  react(detail) {
    if (!this.able || this.calm()) return this.act; const n = clamp(Math.round(detail?.count ?? FIRST) || 0, 0, ALL); if (!n) { if (this.state === 'away' || this.state === 'leaving') return this.act; this.halt(); this.again = false; return (this.act = this.exit(1900)); }
    this.halt(); this.again = false; return (this.act = this.gather(n, 130));
  }
  rest() { this.fit(); const places = this.places(), n = this.flock.filter((b) => b.spot).length || FIRST; this.flock = places.slice(0, n).map((spot) => ({ kind: spot.kind, x: spot.x, y: spot.y, turn: spot.turn, wing: 0, beat: 0, spot })); this.last = [places[0].x, places[0].y]; this.draw(); this.watch(); this.idle(); }
  clear() { this.nod?.(); this.unwatch(); this.drawing = null; this.flock = []; this.draw(); }
  resize() { if (!this.able || !this.water.rect) return; this.fit(); if (this.state !== 'away' && this.state !== 'leaving') { this.halt(); this.state = 'perched'; this.act = Promise.resolve(); this.rest(); } if (Math.abs(this.size / this.made - 1) > 0.12) { this.redo?.(); this.redo = later(500, () => this.load().then(() => this.draw()).catch(() => {})); } }
}
