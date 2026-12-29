// Living watercolor: a pencil drawing that fills with paint. The wet edge is simulated on a small grid; the painting itself is a picture.
const VERT = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`;

const SPREAD = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;uniform sampler2D S,M,N;uniform vec2 px;uniform vec4 drop;uniform float dry;
void main(){vec4 s=texture(S,v);
 #define W(x,y) texture(S,v+px*vec2(x,y)).r
 float L=.2*(W(1,0)+W(-1,0)+W(0,1)+W(0,-1))+.05*(W(1,1)+W(-1,1)+W(1,-1)+W(-1,-1))-s.r;
 float easy=texture(M,v).r,n=texture(N,v/px/230.).r;
 float r=s.r+mix(.08,1.,easy*easy)*L+mix(.05,.5,n*n)*s.r*(1.-s.r)*mix(.35,1.,easy);
 if(drop.z>0.){float d=length((v-drop.xy)/px)+(n-.5)*drop.z;r=max(r,1.-smoothstep(drop.z*.45,drop.z,d));}
 r=clamp(r,0.,1.);o=vec4(r,min(1.,s.g+step(.8,r)*dry),0,1);}`;

const PAINT = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;
uniform sampler2D S,M,N,A,B,P;uniform vec2 size,full;uniform vec4 rect;uniform float t,pale,all;uniform vec2 fade;uniform vec4 soft;uniform vec3 rings[5];uniform vec4 steam;
const vec3 PAPER=vec3(.933,.953,.953);
void main(){
 vec2 p=vec2(v.x,1.-v.y)*full,u=(p-rect.xy)/rect.zw;
 if(u.x<0.||u.y<0.||u.x>1.||u.y>1.){o=vec4(0);return;}
 float asp=rect.z/rect.w;vec2 g=vec2(u.x*asp,u.y);
 float water=texture(M,u).g,shine=0.;vec2 q=u;
 if(water>.02){
  float far=.35+u.y;q.x+=(textureLod(N,vec2(g.x*.9+t*.012,g.y*5.-t*.02),.6).g-.5)*.012*water*far;q.y+=(textureLod(N,vec2(g.x*1.4-t*.016,g.y*4.),.6).b-.5)*.004*water;
  for(int i=0;i<5;i++){float age=t-rings[i].z;if(age<0.||age>4.)continue;vec2 d=(u-rings[i].xy)*vec2(asp,2.7);float l=length(d),front=age*.13;
   float w=sin((l-front)*150.)*smoothstep(.085,0.,abs(l-front*.62))*exp(-age*1.15)*smoothstep(0.,.12,age);q+=normalize(d+1e-5)*w*.0045*water;shine+=w*.42*water;}
  float spark=textureLod(N,vec2(g.x*2.2+t*.02,g.y*13.-t*.035),1.6).r*textureLod(N,vec2(g.x*1.7-t*.027,g.y*11.),1.4).a;shine-=smoothstep(.36,.5,spark)*.5*water;
 }
 vec2 sim=texture(S,u).rg;float n=texture(N,g*4.3).r,fine=texture(N,g*13.).a;
 float w=max(sim.r,all),age=max(sim.g,all);
 float e=w+(n-.5)*.5*(1.-abs(2.*w-1.))+(fine-.5)*.22*(1.-abs(2.*w-1.));
 float first=smoothstep(.34,.56,e),rim=smoothstep(.2,.48,e)*(1.-smoothstep(.52,.97,e))*(1.-all);
 float second=smoothstep(.12,.85,age+(n-.5)*.5*(1.-age));
 vec3 d1=max(-log(max(texture(A,q).rgb,.004))-.014,0.),d2=max(-log(max(texture(B,q).rgb,.004))-.014,0.);
 vec3 d=d1*first*(1.+.85*rim+.3*(1.-age))+d2*second*first+vec3(.10,.035,.03)*rim*(.4+n);
 // The hurried version: one thin, even wash under whatever has spread so far.
 d=max(d,(d1*.5+d2*.22)*pale*(.86+.28*n));
 d*=max(0.,1.+shine);
 if(steam.z>0.){vec2 c=(u-steam.xy)*vec2(asp,1.)/steam.z;float up=-c.y;if(up>0.&&up<1.){
   float drift=(textureLod(N,vec2(.13,up*.32-t*.045),0.).g-.5)*.62*up+(textureLod(N,vec2(.6,up*.9-t*.09),0.).b-.5)*.18*up;
   float wide=mix(.17,.34,up),x=(c.x-drift)/wide;
   float wisps=textureLod(N,vec2(x*.17+.3*up,up*.42-t*.055),0.).g*.6+textureLod(N,vec2(x*.4-.2*up,up*.85-t*.1),0.).b*.55;
   float s=smoothstep(.36,.62,wisps)*exp(-x*x*1.3)*smoothstep(0.,.1,up)*smoothstep(1.,.35,up)*steam.w;d*=1.-.94*s;}}
 // The picture ends the way a wash does: an uneven edge with a little more pigment in it.
 vec4 gap=mix(vec4(9.),vec4(p.y,size.x-p.x,size.y-p.y,p.x-max(rect.x,0.))/max(soft,1.),step(1.,soft));float m=min(min(gap.x,gap.y),min(gap.z,gap.w))+(texture(N,p/vec2(1730.,610.)+.37).b*.62+texture(N,p/vec2(677.,391.)).g*.38-.5)*1.15+(texture(N,p/283.).a-.5)*.16;
 float cut=smoothstep(.34,.5,m);d*=1.+.55*smoothstep(.34,.46,m)*(1.-smoothstep(.5,.85,m));
 float edge=(fade.y>0.?smoothstep(fade.x,fade.y,u.y):1.)*cut;d*=edge;
 vec3 T=exp(-d);float pen=texture(P,q).r;pen=1.-(1.-pen)*edge;T*=pen;
 float a=1.-min(T.r,min(T.g,T.b));o=vec4(max(PAPER*(T-(1.-a)),0.),a);}`;

const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
let bySoftware;
/** Whether there is no graphics card to draw with, or no WebGL2 at all. Asked once, on a canvas of its own, for the same card as the painting. A name nobody knows counts as a real card. */
export const software = () => (bySoftware ??= (() => {
  const gl = document.createElement('canvas').getContext('webgl2', { antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }); if (!gl) return true;
  // Some browsers hide the name behind this one. The others answer at once, and Firefox warns about the extension.
  let name = gl.getParameter(gl.RENDERER); const x = name === 'WebKit WebGL' && gl.getExtension('WEBGL_debug_renderer_info'); if (x) name = gl.getParameter(x.UNMASKED_RENDERER_WEBGL);
  gl.getExtension('WEBGL_lose_context')?.loseContext(); return /swiftshader|llvmpipe|softpipe|software|basic render|gdi generic/i.test(name);
})());

/** The next picture the screen shows. A page that is made ahead of time shows none yet, so there it is only a short break. */
export const nextFrame = () => new Promise((r) => (!document.prerendering ? requestAnimationFrame(r) : window.scheduler ? scheduler.postTask(r, { priority: 'background' }) : setTimeout(r)));
let noiseTile, hurry = false;
/** From now on the noise is drawn in one go. For a page change, where the paint can't wait. */
export const rush = () => (hurry = true);
/** Repeating cloud noise, 256 pixels square, four different patterns. Drawn one pattern per frame so nothing stalls. */
export const noise = () => (noiseTile ??= (async () => {
  const n = 256, out = new Uint8ClampedArray(n * n * 4); let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 4; k++) {
    const sum = new Float32Array(n * n); let amp = 1;
    for (const f of [[4, 8, 16, 32, 64], [4, 8, 16, 32], [6, 12, 24, 48], [16, 32, 64, 128]][k]) {
      const g = Float32Array.from({ length: f * f }, rnd);
      const near = Array.from({ length: n }, (_, x) => { const X = (x / n) * f, i = X | 0, a = X - i; return [i, (i + 1) % f, a * a * (3 - 2 * a)]; });
      for (let y = 0, o = 0; y < n; y++) { const [j, J, b] = near[y], top = j * f, low = J * f; for (let x = 0; x < n; x++, o++) { const [i, I, a] = near[x], u = g[top + i] + (g[top + I] - g[top + i]) * a, v = g[low + i] + (g[low + I] - g[low + i]) * a; sum[o] += amp * (u + (v - u) * b); } }
      amp *= 0.55;
    }
    let lo = 1e9, hi = -1e9; for (const v of sum) { lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < n * n; i++) out[i * 4 + k] = ((sum[i] - lo) / (hi - lo)) * 255;
    if (!hurry) await nextFrame();
  }
  return new Uint8Array(out.buffer);
})());

export function program(gl, fs, vs = VERT) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
  const at = {}; return Object.assign(p, { u: (n) => (at[n] ??= gl.getUniformLocation(p, n)) });
}
/** Waits for the graphics driver to finish a program without blocking the page. */
export async function linked(gl, p) { const x = gl.getExtension('KHR_parallel_shader_compile'); for (let i = 0; x && i < 240 && !gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR); i++) await nextFrame(); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; }
export function quad(gl) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
export function texture(gl, unit, { image, data, w, h, float, repeat, smooth = true, mips }) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
  if (image) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); else if (float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  const f = smooth ? gl.LINEAR : gl.NEAREST, e = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, e], [gl.TEXTURE_WRAP_T, e]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
}
const load = async (src) => { const r = await fetch(src, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(`${r.status} for a picture`); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };

export class Water {
  /**
   * `box` is the scene, which holds the canvas and cuts it off: making a canvas again takes long enough to see, so it keeps its tallest size.
   * `art` is the addresses of the four pictures. `place` returns the picture's position in the box, as [x, y, width, height].
   * A scene has a canvas that works only between `wake()` and `rest()`. Out of that time the finished picture stands in, in the same place.
   */
  constructor(box, { art, ratio, focus = [0.6, 0.5], place, steam, soft = [0, 0, 0, 0], fade = () => [0, 0] }) {
    Object.assign(this, { box, canvas: box.querySelector('.water'), tall: 0, art, ratio, focus, place, steam, soft, fade, flow: 0, steps: 0, owed: 0, pale: 0, all: 0, rings: [], drops: [], painted: false, turn: 0, gl: null, broken: false, used: false });
    this.ready = new Promise((r) => (this.met = r)); this.watch(); this.fit(); new ResizeObserver(() => this.fit()).observe(box);
  }
  watch() {
    const c = this.canvas, mine = () => this.canvas === c;
    c.addEventListener('webglcontextlost', (e) => { if (!mine() || !this.gl) return; e.preventDefault(); this.gl = null; this.lost = true; this.finish(); this.still(); });
    c.addEventListener('webglcontextrestored', () => { if (!mine() || this.gl || this.waking) return; this.waking = this.pictures().then((l) => this.set(l)).then(() => { this.lost = false; this.finish(); }).catch(() => {}).finally(() => (this.waking = null)); });
  }
  /** The finished picture shows in place of the canvas. */
  still() { this.canvas.classList.add('is-still'); }
  /** The finished picture stays for good. The words can still change their lines when the fonts arrive, and some pictures start where the words end. */
  stay() { this.broken = true; this.gl = null; this.finish(); this.still(); document.fonts.ready.then(() => this.fit()); return false; }
  /** Whatever was wet has dried by the time anyone comes back. */
  dry() { if (this.steps > 420 || this.pale === 1) this.finish(); }
  pictures() { return Promise.all(this.art.map(load)); }
  /** Brings the canvas to life. Without graphics support the finished picture stays, so a failure here is not an error for the page. */
  wake() { return (this.waking ??= this.start().catch((e) => { console.warn('This picture stays still.', e.message); return this.stay(); }).then((ok) => { this.waking = null; this.met(ok); return ok; })); }
  async start() {
    if (quiet || software()) return this.stay(); // Expected, so nothing is fetched and nothing is said.
    if (this.used) { const fresh = this.canvas.cloneNode(); this.canvas.replaceWith(fresh); this.canvas = fresh; this.watch(); } this.used = true; if (this.painted) this.canvas.classList.add('is-still');
    const images = await this.pictures(), map = images[3]; this.ratio = images[0].width / images[0].height; this.w = map.width; this.h = map.height;
    if (!this.map) { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(map, 0, 0); this.map = x.getImageData(0, 0, this.w, this.h).data; }
    this.fit(); await this.set(images); return true;
  }
  /** Puts the canvas away and gives its memory back. */
  rest() { const { gl } = this; if (!gl) return; this.gl = null; this.dry(); this.steps = 0; this.begun = false; if (this.painted) this.still(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  /** Hands the pictures to the graphics card, one per frame. Runs again if the browser takes the card away and gives it back. */
  async set([one, two, pencil, map]) {
    const gl = this.canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 is not available');
    this.turn = 0; quad(gl); const live = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    const paint = program(gl, PAINT), spread = live && program(gl, SPREAD), clouds = await noise();
    texture(gl, 3, { data: clouds, w: 256, h: 256, repeat: true, mips: true }); texture(gl, 2, { image: map });
    for (const [unit, image] of [[6, pencil], [4, one], [5, two]]) { await nextFrame(); texture(gl, unit, { image }); image.close(); } map.close(); await nextFrame();
    this.paint = await linked(gl, paint); this.spread = spread ? await linked(gl, spread) : null;
    if (spread) this.wet = [0, 1].map((i) => { const t = texture(gl, i, { w: this.w, h: this.h, float: true }), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return f; });
    else { texture(gl, 0, { data: new Uint8Array(4), w: 1, h: 1 }); this.finish(); }
    if (gl.isContextLost()) throw new Error('The graphics card was taken away'); this.gl = gl; this.draw(this.last ?? 0); this.canvas.classList.remove('is-still');
  }
  fit() {
    const { box } = this, w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; this.tall = this.css?.[0] === w ? Math.max(this.tall, h) : h; const d = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(w * d), H = Math.round(this.tall * d), rect = this.place(w, h, this.ratio);
    if (this.css?.[0] === w && this.css[1] === h && this.canvas.width === W && this.canvas.height === H && rect.every((v, i) => v === this.rect[i])) return;
    this.canvas.style.height = `${this.tall}px`; this.css = [w, h]; if (this.canvas.width !== W) this.canvas.width = W; if (this.canvas.height !== H) this.canvas.height = H; this.rect = rect; this.stand(); if (this.gl) this.draw(this.last ?? 0);
  }
  /** Tells the finished picture where the live one is, so one can take the other's place. */
  stand() {
    const [x, y, w, h] = this.rect, [a, b] = this.fade(...this.css, this.rect), px = (v) => `${Math.round(v * 10) / 10}px`, soft = this.softness;
    for (const [k, v] of Object.entries({ x: px(x), y: px(y), w: px(w), h: px(h), 'fade-from': b > 0 ? px(a * h) : '-2px', 'fade-to': b > 0 ? px(b * h) : '-1px', end: px(this.css[1] - y), 'soft-end': px(soft[2] * 0.8), 'soft-start': px(soft[3] * 0.8) })) this.box.style.setProperty(`--${k}`, v); this.box.classList.add('is-placed');
  }
  get softness() { return this.rect[0] > 1 ? [...this.soft.slice(0, 3), 150] : this.soft; }
  /** Picture position (0 to 1) to canvas pixels, and back. */
  at(u, v) { const [x, y, w, h] = this.rect; return [x + u * w, y + v * h]; }
  from(x, y) { const [X, Y, w, h] = this.rect; return [(x - X) / w, (y - Y) / h]; }
  drop(u, v, size = 16) { if (this.spread && u > 0 && u < 1 && v > 0 && v < 1) this.drops.push([u, v, size]); }
  isWater(u, v) { return this.map && u > 0 && u < 1 && v > 0 && v < 1 && this.map[(((v * this.h) | 0) * this.w + ((u * this.w) | 0)) * 4 + 1] > 120; }
  ring(u, v, t) { this.rings.push([u, v, t]); if (this.rings.length > 5) this.rings.shift(); }
  finish() { this.all = 1; this.painted = true; this.dirty = true; }
  frame(dt, t, moving) {
    const { gl } = this; if (!gl || !this.css) return;
    if (!this.painted && this.steps + this.drops.length > 0 || this.drops.length) {
      this.owed += dt * 200 * this.flow; let n = Math.min(7, Math.floor(this.owed)); this.owed = Math.min(1, this.owed - n); if (this.drops.length) n = Math.max(n, this.drops.length);
      if (n) {
        gl.useProgram(this.spread); gl.viewport(0, 0, this.w, this.h); gl.disable(gl.BLEND); const u = this.spread.u; gl.uniform1i(u('M'), 2); gl.uniform1i(u('N'), 3); gl.uniform2f(u('px'), 1 / this.w, 1 / this.h); gl.uniform1f(u('dry'), 0.0034);
        for (let i = 0; i < n; i++) { gl.uniform4fv(u('drop'), [...(this.drops.shift() ?? [0, 0, 0]), 0]); gl.uniform1i(u('S'), this.turn); this.turn ^= 1; gl.bindFramebuffer(gl.FRAMEBUFFER, this.wet[this.turn]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
        this.steps += n; this.dirty = true;
        if (this.steps > 2300) { this.all = Math.min(1, this.all + dt * 0.7); if (this.all === 1) this.painted = true; }
      }
    }
    // Once dry, water and steam need only half the frames.
    this.skip = !this.skip; const ringing = this.rings.some((r) => t - r[2] < 4);
    if (!this.dirty && (!moving || (this.skip && !ringing))) return; this.draw(t);
  }
  draw(t) {
    const { gl } = this; if (!gl || !this.css) return; this.dirty = false; this.last = t;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.useProgram(this.paint); const u = this.paint.u;
    ['S', 'M', 'N', 'A', 'B', 'P'].forEach((k, i) => gl.uniform1i(u(k), i ? i + 1 : this.turn)); gl.uniform2fv(u('size'), this.css); gl.uniform2f(u('full'), this.css[0], this.tall); gl.uniform4fv(u('rect'), this.rect); gl.uniform1f(u('t'), t); gl.uniform1f(u('pale'), this.pale); gl.uniform1f(u('all'), this.all); gl.uniform2fv(u('fade'), this.fade(...this.css, this.rect)); gl.uniform4fv(u('soft'), this.softness);
    gl.uniform3fv(u('rings'), Array.from({ length: 5 }, (_, i) => this.rings[i] ?? [0, 0, -99]).flat()); gl.uniform4fv(u('steam'), this.steam ?? [0, 0, 0, 0]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
