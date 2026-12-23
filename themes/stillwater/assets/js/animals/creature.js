// What all animals share: pictures prepared ahead, steps that can be interrupted, and the slip of paper with words.
export const curve = (a, b, c, d, t) => { const m = 1 - t; return [0, 1].map((i) => m * m * m * a[i] + 3 * m * m * t * b[i] + 3 * m * t * t * c[i] + t * t * t * d[i]); };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), density = () => Math.min(devicePixelRatio || 1, 2);
export const canvas = (className) => Object.assign(document.createElement('canvas'), { className });
const nextFrame = () => new Promise((r) => requestAnimationFrame(r));

/** Like setTimeout, but the time stands still while the tab is hidden. Returns a function that cancels it. */
const waiting = new Set();
export const later = (ms, then) => {
  let left = ms, from, id; const w = { go() { from = performance.now(); id = setTimeout(() => { waiting.delete(w); then(); }, left); }, hold() { clearTimeout(id); left -= performance.now() - from; } };
  waiting.add(w); if (!document.hidden) w.go(); return () => { clearTimeout(id); waiting.delete(w); };
};
document.addEventListener('visibilitychange', () => waiting.forEach((w) => (document.hidden ? w.hold() : w.go())));

/** Cuts words to a length, at a space when there is one. */
export const cut = (text, most) => { const s = String(text ?? '').replace(/\s+/g, ' ').trim(); if (s.length <= most) return s; const part = s.slice(0, most - 1), at = part.lastIndexOf(' '); return `${(s[most - 1] === ' ' || at < most * 0.4 ? part : part.slice(0, at)).replace(/[\s,;:.]+$/, '')}…`; };

/** Fetches pictures and makes them the size they are shown, so drawing them never has to wait. `scale` gives the factor for a picture. */
export async function pictures(names, address, scale) {
  const list = await Promise.all(names.map(async (p) => { const r = await fetch(address(p), { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(`${r.status} for ${p}`); const whole = await createImageBitmap(await r.blob()), k = scale(p, whole), one = await createImageBitmap(whole, { resizeWidth: Math.max(1, Math.round(whole.width * k)), resizeHeight: Math.max(1, Math.round(whole.height * k)), resizeQuality: 'high' }); whole.close(); return [p, one]; }));
  return Object.fromEntries(list);
}

export class Creature {
  constructor(el, options) {
    Object.assign(this, { el, ...options, state: 'away', last: [0, 0], act: Promise.resolve(), able: false }); this.steps = new Set(); el.replaceChildren(); this.build();
    // Without pictures or a place to be, the animal just never comes.
    this.ready = Promise.resolve(this.water.rect ? null : this.water.ready).then(() => this.load()).then(() => (this.able = true)).catch(() => !(this.failed = true));
  }
  address = (p) => `${this.base}${this.slug}-${p}.webp${this.version === '' ? '' : `?ver=${this.version}`}`;

  /* Steps. Starting something new ends the step that is going on, and its promise answers false. */
  halt() { const all = [...this.steps]; this.steps.clear(); all.forEach((end) => end()); }
  pause(ms) { return new Promise((done) => { const end = () => { stop(); done(false); }, stop = later(ms, () => { this.steps.delete(end); done(true); }); this.steps.add(end); }); }
  animate(ms, draw) {
    return new Promise((done) => { let id, start; const end = () => { cancelAnimationFrame(id); done(false); };
      const tick = (t) => { start ??= t; const k = Math.min(1, (t - start) / ms); draw(k, t); if (k < 1) id = requestAnimationFrame(tick); else { this.steps.delete(end); done(true); } }; id = requestAnimationFrame(tick); this.steps.add(end); });
  }

  /* The same for every animal. Each kind brings enter(), exit(), perform(), rest() and clear(). */
  arrive() {
    if (!this.able) return this.retry(); if (this.state === 'perched') return this.act; if (this.calm()) { this.sit(); return this.act; }
    if (this.state === 'away') return (this.act = this.enter());
    if (this.state === 'leaving') { this.again = true; return this.act.then(() => this.act); }
    return this.act;
  }
  /** If the pictures did not load, tries once more. After that the animal stays away. */
  retry() {
    if (!this.failed) return this.act; this.again = true;
    return (this.second ??= this.load().then(() => (this.able = true)).catch(() => false).then((ok) => { if (!ok || !this.again) return; this.again = false; return this.arrive(); }));
  }
  leave() { this.again = false; this.next = null; if (this.calm() || this.state === 'away' || this.state === 'leaving') return this.act; this.halt(); return (this.act = this.exit()); }
  react(detail) { if (!this.able || this.calm()) return this.act; this.next = detail ?? {}; if (this.state !== 'perched') return this.arrive(); this.halt(); return (this.act = this.follow()); }
  /** In place at once, with no movement. */
  sit() { if (!this.able) return; this.forget(); this.clear(); this.state = 'perched'; this.el.classList.add('is-here'); this.rest(true); }
  /** Out of sight at once, for example when the page changes. */
  hide() { this.forget(); this.clear(); this.state = 'away'; this.el.classList.remove('is-here'); }
  forget() { this.halt(); this.again = false; this.next = null; this.act = Promise.resolve(); }
  /** The last step of leaving. If someone called it back in the meantime, it comes in again. */
  gone() { this.clear(); this.el.classList.remove('is-here'); this.state = 'away'; if (this.again) { this.again = false; this.act = this.enter(); } }
  /** Does the newest thing asked for while it was busy. */
  async follow() { if (!this.next) return; const detail = this.next; this.next = null; await this.perform(detail); }
}

/** An animal drawn on one small canvas that moves with its element, and that can hold a slip of paper. */
export class Single extends Creature {
  build() { this.body = canvas('animal__body'); this.slip = Object.assign(document.createElement('b'), { className: 'slip' }); this.el.append(this.body, this.slip); }
  /** Prepares every pose at the size it is shown. */
  async load() {
    if (!this.water.rect) throw new Error('No picture to sit in'); const at = (this.made = this.size), side = Math.round(Math.min(780, Math.max(200, at * 1.3 * density() * 1.1))), ready = await pictures(this.names, this.address, (p, b) => this.scale(p, b, side));
    const type = getComputedStyle(this.slip); this.type = { font: `${type.fontWeight} ${type.fontSize} ${type.fontFamily}`, line: parseFloat(type.fontSize) * 1.3, x: parseFloat(type.fontSize) * 1.5, y: parseFloat(type.fontSize) * 0.7 };
    this.body.width = this.body.height = side; this.pen = this.body.getContext('2d'); this.poses = ready; const now = this.el.dataset.pose; for (const p of this.names) { this.show(p); await nextFrame(); } this.show(now);
  }
  show(p) { const b = this.poses?.[p], s = this.body.width; if (!this.pen) return; this.pen.clearRect(0, 0, s, s); if (b) this.pen.drawImage(b, (s - b.width) / 2, (s - b.height) / 2); }
  pose(p) { if (this.el.dataset.pose === p) return; this.el.dataset.pose = p; this.show(p); }
  put([x, y], turn = 0, flip = 1) { const s = this.size; if (this.shown !== s) this.el.style.setProperty('--size', `${(this.shown = s)}px`); this.el.style.transform = `translate(${x - s / 2}px, ${y - s / 2}px) rotate(${turn}deg) scaleX(${flip})`; if (this.flip !== flip) this.el.style.setProperty('--flip', (this.flip = flip)); this.last = [x, y]; }
  resize() {
    if (!this.water.rect) return; if (this.state === 'perched') this.put(this.seat);
    if (this.able && Math.abs(this.size / this.made - 1) > 0.12) { this.redo?.(); this.redo = later(500, () => this.load().catch(() => {})); }
  }
  /** Writes the slip, in as many short lines as fit into `room` pixels. Answers its width and height without asking the page for a layout. */
  write(text, room) {
    const { font, line, x, y } = this.type, g = (this.ruler ??= document.createElement('canvas').getContext('2d')); g.font = font; const wide = (s) => g.measureText(s).width, lines = ['']; room = Math.max(90, room - x);
    for (const word of text.split(/(?<=[ -])/)) { const longer = lines.at(-1) + word; if (lines.at(-1) && wide(longer.trimEnd()) > room) lines.push(word); else lines[lines.length - 1] = longer; } lines.forEach((l, i) => (lines[i] = l.trimEnd()));
    this.slip.textContent = lines.join('\n'); return [Math.max(...lines.map(wide)) + x, lines.length * line + y];
  }
  /** A handful of drops, drawn on one small canvas. */
  spray([x, y]) {
    const s = this.size * 1.8, d = density(), c = (this.drops ??= canvas('spray')), g = c.getContext('2d'), side = Math.ceil(s * d); if (c.width !== side) c.width = c.height = side; c.style.cssText = `width:${s}px;height:${s}px;transform:translate(${x - s / 2}px,${y - s * 0.75}px)`; if (!c.isConnected) this.el.parentNode.append(c); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#5794a0'; const mine = (this.splashing = {});
    const drops = Array.from({ length: 11 }, () => ({ r: 1 + Math.random() * 2.5, x: (Math.random() - 0.5) * s * 0.55, up: s * (0.14 + Math.random() * 0.34), ms: 480 + Math.random() * 260 })); let start;
    const tick = (t) => { if (this.splashing !== mine) return; start ??= t; g.clearRect(0, 0, s, s); let left = false; for (const o of drops) { const k = (t - start) / o.ms; if (k >= 1) continue; left = true; g.globalAlpha = 1 - k * k * 0.8; g.beginPath(); g.arc(s / 2 + o.x * k, s * 0.75 - 4 * o.up * k * (1 - k), o.r, 0, 7); g.fill(); } if (left) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  }
  dry() { this.splashing = null; const c = this.drops; if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height); }
}

/** A single animal that flies between points. */
export class Flier extends Single {
  async fly(path, ms, { flip = 1, flap = 82, glide = 0.8, ease = (k) => k, each } = {}) {
    return this.animate(ms, (k, t) => { const e = ease(k), at = curve(...path, e), ahead = curve(...path, Math.min(1, e + 0.02)), back = curve(...path, Math.max(0, e - 0.02));
      const dx = ahead[0] - back[0], dy = ahead[1] - back[1], turn = (Math.atan2(dy, Math.abs(dx) + 1e-3) * 180) / Math.PI; this.pose(flap ? (k > glide ? 'up' : Math.floor(t / flap) % 2 ? 'up' : 'down') : 'dive'); this.put(at, -turn * flip * (flap ? 0.3 : 1), flip); each?.(at); });
  }
  land() { this.state = 'perched'; this.rest(); this.el.classList.remove('is-landing'); void this.el.offsetWidth; this.el.classList.add('is-landing'); }
  rest(seated) { this.el.classList.remove('is-landing', 'is-under'); if (seated) this.slip.classList.remove('is-shown'); this.pose('perch'); this.put(this.seat); }
  clear() { this.el.classList.remove('is-under', 'is-landing'); this.slip.classList.remove('is-shown'); this.dry(); }
}
