// The page change: paint spreads from the click until it covers the page, then draws back to where the next picture is.
// Two real pages share one change: the old page plays the spread, the new one opens covered and plays the drawing back.
import { linked, noise, program, quad, software, texture } from 'stillwater/water';
const FLOOD = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;uniform sampler2D N;uniform vec2 size,from,to;uniform float a,b,t;
void main(){vec2 p=vec2(v.x,1.-v.y)*size;vec2 g=p/760.+t*vec2(.014,-.022);
 float n=texture(N,g*.42).g*.72+texture(N,g*1.1).r*.28,fine=texture(N,g*2.9).a,hue=texture(N,g*.31+.4+t*.004).b,warm=texture(N,g*.27+.7).r;
 float reach=length(max(from,size-from));
 float x=length(p-from)/reach+(n-.5)*.36,e1=a*1.28-x;
 float y=length((p-to)*vec2(.62,1.))/(length(max(to,size-to)*vec2(.62,1.)))+(n-.5)*.42,e2=y-(b*1.34-.17);
 float wet1=smoothstep(0.,.075,e1),wet2=smoothstep(0.,.11,e2),cover=wet1*wet2;if(cover<=0.){o=vec4(0);return;}
 float rim=exp(-pow((e1-.055)*30.,2.))+exp(-pow((e2-.08)*24.,2.));
 float d=.62+(n-.5)*1.15+rim*.34+(fine-.5)*.13;
 vec3 K=mix(vec3(1.18,.52,.42),vec3(.98,.5,.72),smoothstep(.45,.75,hue));K=mix(K,vec3(.22,.36,1.),smoothstep(.62,.86,warm)*.75);vec3 T=exp(-K*max(d,.12));vec3 c=vec3(.933,.953,.953)*T;
 float thin=mix(1.,smoothstep(-.05,.5,e2),b);o=vec4(c,1.)*cover*mix(1.,thin,.55*b);}`;

export class Flood {
  constructor(canvas) { Object.assign(this, { canvas, gl: null, from: [0, 0], to: [0, 0], a: 0, b: 0, t: 0 }); canvas.addEventListener('webglcontextlost', () => { this.gl = this.made = null; this.hide(); }); }
  /** Gets the paint ready ahead of the first page change. Without WebGL2 or a graphics card pages simply change. */
  prepare() {
    return (this.made ??= (async () => { if (software()) return; const gl = this.canvas.getContext('webgl2', { alpha: true, antialias: false }); if (!gl) return; quad(gl); this.p = await linked(gl, program(gl, FLOOD)); texture(gl, 0, { data: await noise(), w: 256, h: 256, repeat: true, mips: true }); if (gl.isContextLost()) return; this.gl = gl; this.size(); if (this.canvas.hidden) this.draw(); })().catch(() => (this.gl = null)));
  }
  size() { const c = this.canvas, w = Math.round(innerWidth), h = Math.round(innerHeight); if (c.width !== w) c.width = w; if (c.height !== h) c.height = h; }
  draw() { const { gl, p } = this; if (!gl) return; gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.useProgram(p); gl.uniform1i(p.u('N'), 0); gl.uniform2f(p.u('size'), innerWidth, innerHeight); gl.uniform2fv(p.u('from'), this.from); gl.uniform2fv(p.u('to'), this.to); for (const k of ['a', 'b', 't']) gl.uniform1f(p.u(k), this[k]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  /** Plays one movement, and ends the one before it. Answers false if another one took over. */
  play(ms, f) { const mine = (this.run = {}); return new Promise((done) => { let start; const tick = (t) => { if (this.run !== mine) return done(false); start ??= t - 8; const k = Math.min(1, (t - start) / ms); f(k); this.draw(); k < 1 ? requestAnimationFrame(tick) : done(true); }; requestAnimationFrame(tick); }); }
  /** Spreads from a point until the page is covered. */
  spread(from) { Object.assign(this, { from, to: [0, 0], a: 0, b: 0, t: 0 }); this.size(); this.canvas.hidden = false; return this.play(720, (k) => (this.a = 1 - Math.pow(1 - k, 1.25))); }
  /** Covers the page at once. */
  cover({ from, to, t }) { this.run = null; Object.assign(this, { from, to, a: 1, b: 0, t }); this.size(); this.canvas.hidden = false; this.draw(); }
  /** Covers the page again while the paint was still drawing back. */
  refill() { const { b } = this; return this.play(120 + 260 * b, (k) => (this.b = b * (1 - k) * (1 - k))); }
  /** Keeps the paint moving gently for as long as the next page takes. */
  sway() { const from = this.t; let start; return this.play(Infinity, () => { const s = (performance.now() - (start ??= performance.now())) / 1000; this.t = from + (s * s) / (s + 0.6); }); }
  /** Draws back. The part near `to` dries first. */
  async dry(to, ms = 1150) { this.to = to; const done = await this.play(ms, (k) => (this.b = 1 - Math.pow(1 - k, 1.45))); if (done) this.hide(); return done; }
  hide() { this.run = null; this.canvas.hidden = true; }
}
