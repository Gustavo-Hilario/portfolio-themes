// River and birds, made from noise and sine waves. Nothing is recorded or downloaded, except a guitar recording when the site has one.
export class Sound {
  // Each bird keeps to its own tree. Far birds are quieter, duller and have more echo.
  static TREES = {
    thrush: { pan: -0.4, loud: 0.085, dull: 7500, echo: 0.55 },
    finch: { pan: 0.5, loud: 0.06, dull: 6500, echo: 0.7 },
    tit: { pan: -0.75, loud: 0.034, dull: 5200, echo: 1 },
    dove: { pan: 0.7, loud: 0.06, dull: 1500, echo: 0.9 },
  };

  // The thrush's phrases. A note is [pause before, length, pitch path in kHz, extras].
  static PHRASES = [
    { rest: 0.12, notes: [[0, 0.075, [[0, 2.3], [0.6, 2.9], [1, 3.7]]], [0.018, 0.1, [[0, 3.3], [0.3, 4], [1, 2.5]]]] },
    { rest: 0.16, notes: [[0, 0.06, [[0, 3], [1, 2.85]]], [0.03, 0.07, [[0, 3.7], [0.4, 3.3], [1, 2.8]]], [0.025, 0.15, [[0, 2.5], [0.4, 2.1], [1, 2.25]]]] },
    { rest: 0.14, notes: [[0, 0.13, [[0, 4.7], [0.25, 3.3], [1, 2.35]]]] },
    { rest: 0.2, notes: [[0, 0.19, [[0, 2], [0.45, 2.2], [0.8, 3.2], [1, 3.8]]]] },
    { rest: 0.15, notes: [[0, 0.17, [[0, 3.5], [0.5, 4], [1, 3.7]], { rough: 0.75, hum: 105, loud: 0.65 }], [0.03, 0.08, [[0, 2.9], [1, 2.4]]]] },
    { rest: 0.22, notes: [[0, 0.24, [[0, 3.2], [0.15, 3.45], [0.55, 3.35], [1, 2.6]]]] },
    { rest: 0.17, notes: Array.from({ length: 7 }, (_, i) => [i ? 0.013 : 0, 0.027, [[0, 4.3 - i * 0.07], [1, 2.9 - i * 0.04]], { loud: 0.45 + i * 0.05 }]) },
    { rest: 0.18, notes: [[0, 0.09, [[0, 2.15], [1, 2]]], [0.03, 0.16, [[0, 2.45], [0.4, 2.8], [1, 2.65]]], [0.02, 0.05, [[0, 4.2], [1, 3]], { loud: 0.6 }]] },
  ];

  constructor(ctx) {
    this.ctx = ctx;
    this.turn = 0;
    this.ramp = { from: 0, to: 0, start: 0, end: 0 };
    this.quiet = this.level(1, ctx.destination);
    this.out = this.level(0, this.quiet);
    this.birds = this.level(1.35, this.out);
    this.echo = ctx.createConvolver();
    this.echo.connect(this.birds);
    this.brook = this.level(1.35, this.out);
    // Water has little above 6 kHz, so half the usual detail is enough for it.
    this.rate = Math.max(16000, ctx.sampleRate / 2);
    this.layers = [];
    this.drips = [];
    this.waves = {};
    // The sounds are drawn in small steps, so the picture on the page keeps moving.
    this.steps = this.draw();
    this.ready = false;
    const now = ctx.currentTime;
    this.nextDrip = now + 1;
    this.nextSong = now + this.any(2.2, 3.2);
    // The first four songs introduce all four birds.
    this.queue = ['thrush', 'finch', ...(Math.random() < 0.5 ? ['tit', 'dove'] : ['dove', 'tit'])];
    this.songs = 0;
    // One bird keeps one voice, so its tuning is chosen once.
    this.tune = { thrush: this.any(0.95, 1.06), finch: this.any(0.95, 1.05), tit: this.any(0.95, 1.05), dove: this.any(0.95, 1.05) };
  }

  any(a, b) { return a + Math.random() * (b - a); }

  level(value, to) { const g = this.ctx.createGain(); g.gain.value = value; g.connect(to); return g; }

  filter(type, hz, q, to) { const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; f.connect(to); return f; }

  /** Draws everything that is needed before the first song, one small step at a time. */
  *draw() {
    yield* this.bed();
    yield* this.air();
    // Two layers of water, cut into slices that never repeat in the same order.
    const sparkle = yield* this.water(13, 230, 850, 5600, 0), stones = yield* this.water(17, 16, 360, 1300, 0.7), now = this.ctx.currentTime;
    this.layers = [{ buffer: sparkle, next: now }, { buffer: stones, next: now }];
    for (let i = 0; i < 14; i++) { this.drips.push(this.drip()); yield; }
    for (const over of [0.03, 0.07, 0.1]) { this.wave(over); yield; }
    this.ready = true;
  }

  /** The echo of open air and trees: thin, short, and duller as it dies away. */
  *air() {
    const rate = this.ctx.sampleRate, n = Math.floor(rate * 1.5), wait = Math.floor(rate * 0.022), buffer = this.ctx.createBuffer(2, n, rate);
    for (let c = 0; c < 2; c++) {
      const d = buffer.getChannelData(c);
      let soft = 0;
      for (let from = wait; from < n; from += 1024) {
        const u = (from - wait) / (n - wait), open = 0.6 - 0.52 * Math.sqrt(u), fall = Math.exp(-5.5 * 1024 / (n - wait) / 1024);
        let loud = Math.exp(-5.5 * u);
        for (let i = from; i < Math.min(n, from + 1024); i++) { soft += (Math.random() * 2 - 1 - soft) * open; d[i] = soft * loud * (1 - (i - wait) / (n - wait)) * Math.min(1, (i - wait) / (rate * 0.012)); loud *= fall; }
        yield;
      }
    }
    this.echo.buffer = buffer;
  }

  /** A quiet wash of noise under the bubbles. It also covers any gap if the page is busy. */
  *bed() {
    const { ctx, rate } = this, n = Math.floor(rate * 9), join = Math.floor(rate * 0.5), raw = new Float32Array(n), long = n - join, half = long >> 1;
    let a = 0, b = 0;
    for (let from = 0; from < n; from += 1024) {
      for (let i = from; i < Math.min(n, from + 1024); i++) { const w = Math.random() * 2 - 1; a = 0.97 * a + w * 0.07; b = 0.56 * b + w * 0.12; raw[i] = a + b; }
      yield;
    }
    // The end melts into the beginning at equal power, so the loop has no seam and no dip.
    for (let i = 0; i < join; i++) { const u = (i / join) * Math.PI * 0.5; raw[i] = raw[i] * Math.sin(u) + raw[long + i] * Math.cos(u); }
    // The right ear hears the same water half a loop later, which sounds wide.
    const wash = ctx.createBuffer(2, long, rate), right = wash.getChannelData(1), now = ctx.currentTime, all = this.level(0, this.brook);
    wash.getChannelData(0).set(raw.subarray(0, long)); right.set(raw.subarray(half, long)); right.set(raw.subarray(0, half), long - half);
    all.gain.setValueAtTime(0, now); all.gain.linearRampToValueAtTime(1, now + 1);
    for (const [hz, q, loud, sway, slow, speed] of [[520, 0.6, 0.06, 0.008, 0.071, 0.94], [1500, 0.5, 0.06, 0.008, 0.113, 1.07]]) {
      const s = ctx.createBufferSource(), g = this.level(loud, all), wave = ctx.createOscillator();
      s.buffer = wash; s.loop = true; s.playbackRate.value = speed;
      s.connect(this.filter('bandpass', hz, q, g));
      wave.frequency.value = slow; wave.connect(this.level(sway, g.gain));
      s.start(0, this.any(0, 8)); wave.start();
    }
  }

  /** Adds one bubble. A small bubble rings high and dies fast, and its pitch rises a little. */
  bubble(left, right, at, hz, loud, side, rise) {
    const { rate } = this, n = left.length, size = 3 / hz, fall = 0.13 / size + 0.0072 * size ** -1.5;
    const long = Math.floor((5.5 / fall) * rate), soft = Math.max(8, Math.floor(rate * 0.25 / hz)), decay = Math.exp(-fall / rate);
    const l = loud * Math.cos((side + 1) * Math.PI * 0.25), r = loud * Math.sin((side + 1) * Math.PI * 0.25), climb = 2 * Math.PI * hz / rate * rise * fall / rate;
    // The wave turns like a clock hand (x, y), which is far quicker than asking for a sine each time.
    let x = 1, y = 0, c = Math.cos(2 * Math.PI * hz / rate), s = Math.sin(2 * Math.PI * hz / rate), k = Math.floor(at * rate) % n;
    for (let i = 0; i < long; i++) {
      const v = y * (i < soft ? i / soft : 1) * (1 - i / long), turned = x * c - y * s, next = c - s * climb;
      left[k] += v * l; right[k] += v * r;
      y = (y * c + x * s) * decay; x = turned * decay; s += c * climb; c = next;
      if (++k === n) k = 0;
    }
  }

  /** A short run of related bubbles, like water slipping under a stone. */
  gurgle(left, right, at, loud) {
    let hz = this.any(380, 760);
    const side = this.any(-0.7, 0.7);
    for (let i = 3 + Math.floor(Math.random() * 6); i > 0; i--) {
      this.bubble(left, right, at, hz, loud * this.any(0.4, 1), side + this.any(-0.15, 0.15), this.any(0.03, 0.16));
      hz = Math.min(1100, Math.max(330, hz * this.any(0.84, 1.24)));
      at += this.any(0.025, 0.11);
    }
  }

  /** A ring of moving water. Its end joins its beginning, and the bubbles come in uneven clusters. */
  *water(seconds, often, low, high, gurgles) {
    const { rate } = this, buffer = this.ctx.createBuffer(2, Math.floor(seconds * rate), rate), left = buffer.getChannelData(0), right = buffer.getChannelData(1);
    const waves = [2, 5, 11, 23, 41].map((turns) => [turns, this.any(0, 6.3)]);
    const flow = (t) => { let sum = 0; for (const [turns, shift] of waves) sum += Math.sin((t / seconds) * turns * 2 * Math.PI + shift); return 0.3 + 0.75 * (0.5 + sum / 6) ** 2 * 2; };
    for (let t = 0; t < seconds; t -= Math.log(1 - Math.random()) / (often * flow(t))) {
      const hz = low * (high / low) ** Math.random();
      this.bubble(left, right, t, hz, 0.11 * (1000 / hz) ** 0.3 * (0.15 + 0.85 * Math.random() ** 3), this.any(-0.9, 0.9), this.any(0, 0.12));
      yield;
    }
    if (gurgles) for (let t = 0; t < seconds; t -= Math.log(1 - Math.random()) / gurgles) { this.gurgle(left, right, t, this.any(0.04, 0.085)); yield; }
    return buffer;
  }

  /** One small sound close to the ear, played now and then on top of the water. */
  drip() {
    const buffer = this.ctx.createBuffer(2, Math.floor(this.rate * 1.4), this.rate);
    this.gurgle(buffer.getChannelData(0), buffer.getChannelData(1), 0.002, 0.085);
    return buffer;
  }

  /** Plays one slice of a water layer. It overlaps its neighbours at equal power. */
  slice(layer, t) {
    const { ctx } = this, melt = 2.5, long = this.any(6.5, 10.5), n = 160, curve = new Float32Array(n), drift = [this.any(0, 6.3), this.any(0, 6.3)], loud = this.any(0.85, 1.1);
    for (let i = 0; i < n; i++) {
      const s = (i / (n - 1)) * long, edge = Math.min(1, s / melt, (long - s) / melt);
      curve[i] = loud * Math.sin(edge * Math.PI * 0.5) * (1 + 0.13 * Math.sin(s * 1.1 + drift[0]) + 0.09 * Math.sin(s * 2.7 + drift[1]));
    }
    const s = ctx.createBufferSource(), g = this.level(0, this.brook);
    s.buffer = layer.buffer; s.loop = true; s.playbackRate.value = this.any(0.93, 1.06);
    g.gain.setValueCurveAtTime(curve, t, long);
    s.connect(g); s.start(t, this.any(0, layer.buffer.duration)); s.stop(t + long);
    return t + long - melt;
  }

  /** The colour of a whistle: a pure tone with two faint overtones. It is slow to build, so it is kept. */
  wave(over) { return (this.waves[over] ??= this.ctx.createPeriodicWave(new Float32Array(4), new Float32Array([0, 1, over, over * 0.3]), { disableNormalization: true })); }

  /** Plays one whistled note. The pitch follows a smooth curve through the points of `path`, in kHz. */
  note(to, t, long, path, { loud = 1, attack = 0.2, release = 0.35, over = 0.07, rough = 0, hum = 0, breath = 0 } = {}) {
    const { ctx } = this, n = Math.max(8, Math.ceil(long * 1000)), last = path.length - 1, pitch = new Float32Array(n), force = new Float32Array(n);
    const x = path.map((p) => p[0]), y = path.map((p) => Math.log(p[1] * 1000)), slope = y.map((_, i) => { const a = Math.max(0, i - 1), b = Math.min(last, i + 1); return (y[b] - y[a]) / (x[b] - x[a]); });
    let seg = 0, shake = 0, puff = 0;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      while (seg < last - 1 && u > x[seg + 1]) seg++;
      const w = x[seg + 1] - x[seg], v = (u - x[seg]) / w, v2 = v * v, v3 = v2 * v;
      // A living throat is never perfectly steady.
      shake = shake * 0.82 + (Math.random() - 0.5) * 0.0035;
      pitch[i] = Math.exp((2 * v3 - 3 * v2 + 1) * y[seg] + (v3 - 2 * v2 + v) * w * slope[seg] + (3 * v2 - 2 * v3) * y[seg + 1] + (v3 - v2) * w * slope[seg + 1] + shake);
      const rise = u < attack ? Math.sin((u / attack) * Math.PI * 0.5) ** 2 : 1, set = u > 1 - release ? Math.sin(((1 - u) / release) * Math.PI * 0.5) ** 2 : 1;
      puff = puff * 0.7 + (Math.random() - 0.5) * 1.4;
      force[i] = loud * rise * set * (1 - rough * (0.5 + 0.5 * Math.sin(u * long * hum * 2 * Math.PI))) * Math.max(0, 1 + breath * puff);
    }
    const o = ctx.createOscillator(), g = this.level(0, to);
    o.setPeriodicWave(this.wave(over));
    o.frequency.setValueCurveAtTime(pitch, t, long); g.gain.setValueCurveAtTime(force, t, long);
    o.connect(g); o.start(t); o.stop(t + long);
  }

  /** Song thrush: a short clear phrase, said two to four times, then a pause and another phrase. */
  thrush(put) {
    const { any } = this, pick = Sound.PHRASES.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).slice(0, 3 + (Math.random() < 0.4 ? 1 : 0));
    let t = 0;
    for (const [, { rest, notes }] of pick) {
      const times = 2 + Math.floor(Math.random() * 2.6), key = any(0.96, 1.04), force = any(0.75, 1);
      for (let k = 0; k < times; k++) {
        const again = key * any(0.992, 1.008), pace = any(0.97, 1.04);
        for (const [pause, long, path, extra = {}] of notes) t = put(t + pause * pace, long * pace, path, again, { ...extra, loud: (extra.loud ?? 1) * force * any(0.88, 1) * (k ? 1 : 0.85) });
        t += rest * any(0.92, 1.1);
      }
      t += any(0.55, 1.25);
    }
  }

  /** Chaffinch: a run that falls and quickens, then a flourish. */
  finch(put) {
    const { any } = this, flex = () => any(0.99, 1.01);
    let t = 0, loud = 0.3;
    for (const [count, gap, long, path] of [
      [5 + Math.floor(Math.random() * 3), 0.058, 0.062, [[0, 3.7], [0.22, 5.3], [1, 3.1]]],
      [4 + Math.floor(Math.random() * 2), 0.044, 0.058, [[0, 3.1], [0.2, 4.5], [1, 2.6]]],
      [4 + Math.floor(Math.random() * 2), 0.032, 0.052, [[0, 4], [0.4, 2.9], [1, 2.2]]],
    ]) for (let k = 0; k < count; k++) { t = put(t, long, path, flex() * (1 - k * 0.008), { loud: loud * any(0.9, 1), attack: 0.15 }) + gap * any(0.95, 1.05); loud = Math.min(0.9, loud + 0.045); }
    t = put(t + 0.02, 0.1, [[0, 2.15], [0.5, 2.6], [1, 2.4]], flex(), { loud: 0.8, rough: 0.6, hum: 120 });
    t = put(t + 0.012, 0.13, [[0, 2.5], [0.4, 4.4], [1, 3.1]], flex(), { loud: 1 });
    put(t + 0.015, 0.09, [[0, 4.7], [0.3, 3.4], [1, 2.3]], flex(), { loud: 0.85, release: 0.5 });
  }

  /** Great tit: two plain notes, high then low, like a small squeaky gate far away. */
  tit(put) {
    const { any } = this;
    let t = 0;
    for (let k = 3 + Math.floor(Math.random() * 4), n = 0; n < k; n++) {
      const loud = any(0.85, 1) * (n ? 1 : 0.7);
      t = put(t, 0.095 * any(0.95, 1.05), [[0, 4.25], [0.2, 4.6], [1, 4.5]], any(0.996, 1.004), { loud: loud * 0.8, over: 0.03 });
      t = put(t + 0.05, 0.155 * any(0.95, 1.05), [[0, 3.75], [0.14, 3.45], [1, 3.38]], any(0.996, 1.004), { loud, over: 0.03, attack: 0.12 }) + 0.115 * any(0.95, 1.08);
    }
  }

  /** Collared dove: three soft coos with the weight on the middle one. */
  dove(put) {
    const { any } = this, soft = { over: 0.1, breath: 0.25, attack: 0.25, release: 0.4 };
    let t = 0;
    for (let k = 2 + Math.floor(Math.random() * 2); k > 0; k--) {
      const key = any(0.99, 1.01), slow = any(0.97, 1.04);
      t = put(t, 0.27 * slow, [[0, 0.47], [0.4, 0.53], [1, 0.5]], key, { ...soft, loud: 0.6 });
      t = put(t + 0.07, 0.6 * slow, [[0, 0.5], [0.2, 0.585], [0.7, 0.57], [1, 0.52]], key, { ...soft, loud: 1, attack: 0.15 });
      t = put(t + 0.13, 0.3 * slow, [[0, 0.48], [0.4, 0.515], [1, 0.47]], key, { ...soft, loud: 0.65 }) + any(0.5, 0.75);
    }
  }

  /** Books a whole song from that bird's tree. It returns the song's length. */
  sing(kind, t) {
    const tree = Sound.TREES[kind], loud = tree.loud * this.any(0.75, 1), pan = this.ctx.createStereoPanner(), voice = this.filter('lowpass', tree.dull, 0.5, pan);
    let long = 0;
    pan.pan.value = tree.pan + this.any(-0.08, 0.08);
    pan.connect(this.level(loud, this.birds)); pan.connect(this.level(loud * tree.echo, this.echo));
    this[kind]((at, length, path, key, extra) => { this.note(voice, t + at, length, path.map(([u, khz]) => [u, khz * key * this.tune[kind]]), extra); long = Math.max(long, at + length); return at + length; });
    return long;
  }

  /** Books every sound that starts before `until`. */
  book(until) {
    // The page has everything drawn beforehand. Only a caller in a hurry waits for it here.
    while (!this.ready) this.steps.next();
    const now = this.ctx.currentTime;
    for (const layer of this.layers) { layer.next = Math.max(layer.next, now); while (layer.next < until) layer.next = this.slice(layer, layer.next); }
    this.nextDrip = Math.max(this.nextDrip, now);
    while (this.nextDrip < until) {
      const s = this.ctx.createBufferSource();
      s.buffer = this.drips[Math.floor(Math.random() * this.drips.length)]; s.playbackRate.value = this.any(0.82, 1.3);
      s.connect(this.level(this.any(0.25, 1), this.brook)); s.start(this.nextDrip);
      this.nextDrip += Math.random() < 0.25 ? this.any(0.2, 0.6) : this.any(0.9, 3.8);
    }
    this.nextSong = Math.max(this.nextSong, now + 0.05);
    while (this.nextSong < until) {
      // Every kind gets its turn, and no bird sings twice in a row.
      if (!this.queue.length) { const mix = ['thrush', 'finch', 'tit', 'dove']; do mix.sort(() => Math.random() - 0.5); while (mix[0] === this.last); this.queue = mix; }
      this.last = this.queue.shift();
      this.nextSong += this.sing(this.last, this.nextSong);
      // Now and then the birds leave the river alone for a while.
      this.nextSong += ++this.songs % 4 === 0 ? this.any(9, 15) : this.any(3.5, 7.5);
    }
  }

  /** Moves the loudness from wherever it is now, even in the middle of another fade. */
  fade(to, seconds = 1.6) {
    const g = this.out.gain, t = this.ctx.currentTime, { from, to: goal, start, end } = this.ramp;
    const value = t >= end ? goal : from + (goal - from) * Math.max(0, (t - start) / (end - start));
    g.cancelScheduledValues(t); g.setValueAtTime(value, t); g.linearRampToValueAtTime(to, t + seconds);
    this.ramp = { from: value, to, start: t, end: t + seconds };
  }

  async start() {
    const { ctx } = this, turn = ++this.turn;
    // An older stop must not put the sound to sleep after this start.
    clearTimeout(this.sleep);
    // An offline context is only used for tests. It is booked in full and has no clock to wait for.
    if (ctx.startRendering) { this.book(ctx.length / ctx.sampleRate); this.fade(0.8); return; }
    await ctx.resume();
    // A stop, or a newer start, may have come while the browser was waking up.
    if (turn !== this.turn) return;
    this.fade(0.8);
    clearInterval(this.timer); this.timer = setInterval(() => this.tend(), 2000);
    this.tend();
  }

  /** Draws a little if there is still something to draw, and books the next seconds if not. */
  tend() {
    clearTimeout(this.pause);
    if (this.ready) { this.book(this.ctx.currentTime + 7); return; }
    for (const end = performance.now() + 5; !this.ready && performance.now() < end;) this.steps.next();
    this.pause = setTimeout(() => this.tend(), 4);
  }

  stop() {
    const turn = ++this.turn;
    clearInterval(this.timer); clearTimeout(this.pause); clearTimeout(this.sleep); this.fade(0, 0.7);
    if (!this.ctx.startRendering) this.sleep = setTimeout(() => { if (turn === this.turn && this.ctx.state !== 'closed') { this.ctx.suspend(); this.song?.pause(); } }, 900);
  }

  /** Goes quiet at once and does nothing until the next start, for a tab that nobody is looking at. */
  nap() {
    this.turn++;
    clearInterval(this.timer); clearTimeout(this.pause); clearTimeout(this.sleep);
    this.ctx.suspend(); this.song?.pause();
  }

  /** Makes room for a voice, or comes back after it. This is apart from the loudness that `start` and `stop` move. */
  hush(on) { this.quiet.gain.setTargetAtTime(on ? 0 : 1, this.ctx.currentTime, on ? 0.12 : 0.5); }

  /** Lets a recording in over the river, or out again. Nothing is loaded before the first time. */
  guitar(address, on) {
    if (!on && !this.song) return;
    const { ctx } = this;
    if (!this.song) {
      const song = (this.song = new Audio(address)), g = (this.strings = this.level(0, this.out));
      song.loop = true; ctx.createMediaElementSource(song).connect(g);
    }
    clearTimeout(this.rest);
    this.strings.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, on ? 1.4 : 0.7);
    for (const g of [this.birds, this.brook]) g.gain.setTargetAtTime(on ? 0.7 : 1.35, ctx.currentTime, 1.4);
    if (on) this.song.play().catch(() => {}); else this.rest = setTimeout(() => this.song.pause(), 4000);
  }
}
