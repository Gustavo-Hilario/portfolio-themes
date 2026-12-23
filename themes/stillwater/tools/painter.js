// A small watercolor painter. Runs in a browser at build time only.
// Every wash is a shape turned into pigment on paper: wobbly edges, darker rims, grain and uneven density.
const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){s+=a*vnoise(p);p=r*p*2.03+17.1;a*=.5;}return s/.97;}
float paper(vec2 p){float a=vnoise(p/3.1),b=vnoise(p/5.7+9.),c=vnoise(p/1.6+31.);return clamp(.45*a+.38*b+.17*c,0.,1.);}
`;
const VERT = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`;
const WASH = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D M,B;uniform vec2 R;uniform vec3 K;
uniform float warp,scale,edge,grain,bloom,dry,seed;${NOISE}
void main(){vec2 p=vec2(v.x,1.-v.y)*R;
 vec2 w=vec2(fbm(p/scale+seed),fbm(p/scale+seed+40.))-.5;vec2 w2=vec2(vnoise(p/17.+seed),vnoise(p/17.+seed+9.))-.5;
 vec2 q=(p+w*warp*2.+w2*min(warp,4.))/R;
 float m=texture(M,q).r,b=texture(B,q).r;
 float h=paper(p);
 float d=m*(.82+bloom*(fbm(p/170.+seed*3.)-.5)*2.4+bloom*.5*(fbm(p/38.+seed)-.5))+edge*clamp(m-b,0.,1.)*m*1.7;
 d=max(d,0.)*(1.+grain*(.5-h)*2.2);
 if(dry>0.)d*=1.-smoothstep(1.-dry-.12,1.-dry+.12,h+.25*(1.-m));
 o=vec4(K*d,m);}`;
const LIFT = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D M,B;uniform vec2 R;uniform vec3 K;
uniform float warp,scale,edge,grain,bloom,dry,seed;${NOISE}
void main(){vec2 p=vec2(v.x,1.-v.y)*R;vec2 w=vec2(fbm(p/scale+seed),fbm(p/scale+seed+40.))-.5;
 vec2 w2=vec2(vnoise(p/17.+seed),vnoise(p/17.+seed+9.))-.5;
 float m=texture(M,(p+w*warp*2.+w2*min(warp,4.))/R).r;if(dry>0.)m*=smoothstep(1.-dry-.12,1.-dry+.12,paper(p));o=vec4(vec3(m*K.x),m*K.x);}`;
const SHOW = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D A1,A2,P,C;uniform vec2 R;uniform int mode;uniform vec3 paperColor;${NOISE}
void main(){vec2 p=vec2(v.x,1.-v.y)*R;vec3 t1=exp(-texture(A1,v).rgb),t2=exp(-texture(A2,v).rgb);
 float h=paper(p);float ink=texture(P,vec2(v.x,1.-v.y)).r;ink*=mix(.42,1.,smoothstep(.78,.34,h));
 vec3 pen=mix(vec3(1),vec3(.25,.31,.34),clamp(ink,0.,1.)*.74);
 if(mode==0)o=vec4(paperColor*(1.-.035*(h-.5))*t1*t2*pen,1);
 else if(mode==1)o=vec4(t1,1);else if(mode==2)o=vec4(t2,1);else if(mode==3)o=vec4(vec3(1.-clamp(ink,0.,1.)*.62),1);
 else{float c=smoothstep(.35,.65,texture(C,v).r);o=vec4(paperColor*t1*t2*pen*c,c);}}`;

export function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export class Painter {
  constructor(w, h, pad = 90) {
    this.w = w; this.h = h; this.pad = pad; this.W = w + pad * 2; this.H = h + pad * 2; this.n = 1;
    const mk = () => { const c = document.createElement('canvas'); c.width = this.W; c.height = this.H; return c; };
    this.mask = mk(); this.soft = mk(); this.blur = mk(); this.pen = mk(); this.water = mk(); this.gl_ = mk();
    this.pc = this.pen.getContext('2d'); this.pc.translate(pad, pad); this.pc.lineCap = 'round'; this.pc.lineJoin = 'round';
    this.wc = this.water.getContext('2d'); this.wc.translate(pad, pad);
    const gl = (this.gl = this.gl_.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: true }));
    gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_float_blend');
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.wash_ = this.prog(WASH); this.lift_ = this.prog(LIFT); this.show_ = this.prog(SHOW);
    this.A = [this.target(), this.target(), this.target()]; this.t = [this.tex(), this.tex(), this.tex()];
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
  prog(fs) { const gl = this.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p; }
  tex() { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
  target() { const gl = this.gl, t = this.tex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, this.W, this.H, 0, gl.RGBA, gl.HALF_FLOAT, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f }; }
  put(unit, tex, canvas) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); if (canvas) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); }
  shape(draw, soft, edgeW) {
    const c = this.mask.getContext('2d', { willReadFrequently: true }); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, this.W, this.H);
    c.translate(this.pad, this.pad); c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round'; draw(c);
    const s = this.soft.getContext('2d'); s.filter = soft ? `blur(${soft}px)` : 'none'; s.drawImage(this.mask, 0, 0);
    const b = this.blur.getContext('2d'); b.filter = `blur(${edgeW}px)`; b.drawImage(this.soft, 0, 0);
  }
  run(prog, o, targets, blend) {
    const gl = this.gl; gl.useProgram(prog); gl.viewport(0, 0, this.W, this.H); this.put(0, this.t[0], this.soft); this.put(1, this.t[1], this.blur);
    const u = (n) => gl.getUniformLocation(prog, n); gl.uniform1i(u('M'), 0); gl.uniform1i(u('B'), 1); gl.uniform2f(u('R'), this.W, this.H); gl.uniform3fv(u('K'), o.K);
    for (const k of ['warp', 'scale', 'edge', 'grain', 'bloom', 'dry', 'seed']) gl.uniform1f(u(k), o[k]);
    gl.enable(gl.BLEND); blend(gl); for (const t of targets) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.disable(gl.BLEND);
  }
  /** Lays one wash of color. `k` is strength, `soft` how wet the paper is, `layer` 1 for first washes and 2 for detail. */
  wash(color, draw, o = {}) {
    const { k = 1, soft = 0, edgeW = 7, layer = 1 } = o; this.shape(draw, soft, edgeW);
    const K = rgb(color).map((c) => -Math.log(Math.max(c, 0.02)) * k);
    this.run(this.wash_, { warp: 9, scale: 60, edge: 0.55, grain: 0.35, bloom: 0.45, dry: 0, seed: (this.n += 3.7), ...o, K }, [this.A[layer - 1]], (gl) => gl.blendFunc(gl.ONE, gl.ONE));
  }
  /** Rubs out pencil. */
  erase(draw) { const c = this.pc; c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.strokeStyle = '#000'; draw(c); c.restore(); }
  /** Follows the top edge of the shape painted last, broken into loose pieces. */
  skyline(x0, x1, seed, floor) {
    const d = this.mask.getContext('2d').getImageData(0, 0, this.W, this.H).data, r = rng(seed); let run = [];
    // Treetops are short overlapping scallops, the way a hand suggests leaves, with gaps between them.
    const end = () => { const l = run; run = []; if (l.length < 3) return; let a = l[0], next = 16 + r() * 18; for (const b of l) { const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy); if (len < next) continue; next = 16 + r() * 20; if (r() < 0.78) { const h = len * (0.2 + r() * 0.16), nx = dy / len, ny = -dx / len; this.pencil([a, [a[0] + dx * 0.22 + nx * h * 0.8, a[1] + dy * 0.22 + ny * h * 0.8], [a[0] + dx * 0.6 + nx * h, a[1] + dy * 0.6 + ny * h], [b[0] + dx * 0.06, b[1] + dy * 0.06 + 2]], { seed: seed + b[0], alpha: 0.4, passes: 1, loose: 0.8, width: 1.5 }); } a = b; } };
    for (let x = x0; x < x1; x += 5) { let y = 0; while (y < floor && d[((y + this.pad) * this.W + x + this.pad) * 4] < 120) y += 2; if (y >= floor - 24 || r() < 0.016) { end(); x += Math.round(r() * 40); continue; } if (run.length && Math.abs(run.at(-1)[1] - y) > 44) end(); run.push([x, y + 5]); }
    end();
  }
  /** Takes pigment away, as a damp brush or masking fluid would. */
  lift(draw, o = {}) { this.shape(draw, o.soft ?? 0, 5); this.run(this.lift_, { warp: 6, scale: 60, edge: 0, grain: 0, bloom: 0, dry: 0, seed: (this.n += 3.7), ...o, K: [o.k ?? 1, 0, 0] }, o.layer ? [this.A[o.layer - 1]] : [this.A[0], this.A[1]], (gl) => gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA)); }
  /** Marks where a cut-out drawing is solid. */
  cover(draw, o = {}) { this.shape(draw, 0, 5); this.run(this.lift_, { warp: 3, scale: 60, edge: 0, grain: 0, bloom: 0, dry: 0, seed: 1, ...o, K: [1, 0, 0] }, [this.A[2]], (gl) => { gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); }); this.gl.blendEquation(this.gl.FUNC_ADD); }
  /** Pencil along points, drawn twice with a loose hand. */
  pencil(pts, o = {}) {
    const { width = 1.7, alpha = 0.6, closed = false, loose = 2.2, passes = 2, skip = 0.06, seed = 1 } = o, r = rng(seed * 977 + pts.length), c = this.pc;
    const line = smooth(pts, closed, 4), at = r() * 9; c.lineCap = 'butt';
    for (let n = 0; n < passes; n++) {
      let ox = 0, oy = 0, gap = 0; const end = line.length;
      for (let i = 1; i < line.length; i++) {
        ox += (r() - 0.5) * 0.42 - ox * 0.025; oy += (r() - 0.5) * 0.42 - oy * 0.025; if (gap > 0) { gap--; continue; } if (r() < skip * 0.05) gap = 14 + r() * 36;
        // Pressure rises and falls along the line and eases off at both ends.
        const press = (0.62 + 0.26 * Math.sin(i * 0.021 + at + n * 2) + 0.16 * Math.sin(i * 0.063 + at * 3)) * (closed ? 1 : Math.min(1, 0.3 + Math.min(i, end - i) / 14));
        c.strokeStyle = `rgba(255,255,255,${Math.min(1, alpha * 1.35 * press) * (n ? 0.5 : 1)})`; c.lineWidth = width * (0.65 + 0.75 * press);
        const L = loose * (n ? 1 : 0.4); c.beginPath(); c.moveTo(line[i - 1][0] + ox * L, line[i - 1][1] + oy * L); c.lineTo(line[i][0] + ox * L, line[i][1] + oy * L); c.stroke();
      }
    }
    c.lineCap = 'round';
  }
  show(mode, paperColor = [1, 1, 1]) {
    const gl = this.gl, p = this.show_; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.W, this.H); gl.useProgram(p); const u = (n) => gl.getUniformLocation(p, n);
    this.put(0, this.A[0].t); this.put(1, this.A[1].t); this.put(2, this.t[2], this.pen); this.put(3, this.A[2].t); ['A1', 'A2', 'P', 'C'].forEach((n, i) => gl.uniform1i(u(n), i));
    gl.uniform2f(u('R'), this.W, this.H); gl.uniform1i(u('mode'), mode); gl.uniform3fv(u('paperColor'), paperColor); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; c.getContext('2d').drawImage(this.gl_, -this.pad, -this.pad); return c;
  }
  /** Small map for the live page. Red: how easily water spreads. Green: where the river is. */
  map(w) {
    const h = Math.round((w * this.h) / this.w), s = w / this.w, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    const take = (src, blur) => { x.filter = `blur(${blur}px)`; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.drawImage(src, -this.pad * s, -this.pad * s, this.W * s, this.H * s); x.filter = 'none'; return x.getImageData(0, 0, w, h); };
    const a = take(this.pen, 0.6), b = take(this.water, 2.5), out = x.createImageData(w, h);
    for (let i = 0; i < a.data.length; i += 4) { out.data[i] = 255 - Math.min(215, a.data[i] * 2.2); out.data[i + 1] = b.data[i]; out.data[i + 3] = 255; }
    x.putImageData(out, 0, 0); return c;
  }
}
/** Catmull-Rom through points. */
export function smooth(p, closed = false, step = 10) {
  const n = p.length, at = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]), out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < m; j++) { const t = j / m, f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); out.push([f(0), f(1)]); } }
  out.push(closed ? out[0] : at(n - 1)); return out;
}
export const fill = (c, pts, closed = true, step = 6) => { const l = smooth(pts, closed, step); c.beginPath(); l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
export const poly = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
/** A tapered stroke, as from a loaded round brush. */
export const stroke = (c, pts, w0, w1 = 0, mid = 1) => {
  const l = smooth(pts, false, 5), n = l.length - 1, L = [], R = [];
  l.forEach(([x, y], i) => { const [a, b] = [l[Math.max(0, i - 1)], l[Math.min(n, i + 1)]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / n, w = (w0 + (w1 - w0) * t + mid * Math.sin(Math.PI * t) * Math.max(w0, w1) * 0.5) / 2; L.push([x - ((b[1] - a[1]) / d) * w, y + ((b[0] - a[0]) / d) * w]); R.unshift([x + ((b[1] - a[1]) / d) * w, y - ((b[0] - a[0]) / d) * w]); });
  poly(c, [...L, ...R]);
};
export const blob = (c, x, y, rx, ry, r, rough = 0.16, turn = 0) => { const n = 9, pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 1 + (r() - 0.5) * 2 * rough, X = Math.cos(a) * rx * k, Y = Math.sin(a) * ry * k; pts.push([x + X * Math.cos(turn) - Y * Math.sin(turn), y + X * Math.sin(turn) + Y * Math.cos(turn)]); } fill(c, pts, true, 6); };
export const leaf = (c, x, y, len, wid, turn) => { c.save(); c.translate(x, y); c.rotate(turn); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.35, -wid, len, 0); c.quadraticCurveTo(len * 0.4, wid * 0.8, 0, 0); c.fill(); c.restore(); };
