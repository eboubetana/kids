/* Soft things you can press, pull and throw. Every squishy is a picture on a small grid that WebGL bends; without WebGL it is only stretched.
   const p = new Pate(canvas); const b = p.add(url, x, y, r); p.draw(dt). A body b: x y (centre), r (half size), rot, and the soft part: dent, pull, sq (squash). */
window.Pate = class {
  constructor(cv) {
    this.cv = cv; this.list = []; this.dpr = 1; let g = null; try { g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }) } catch {} this.g = g; if (!g) { this.c = cv.getContext('2d'); return }
    const N = 18, v = [], ix = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) v.push(i / N * 2 - 1, j / N * 2 - 1); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1) } this.n = ix.length;
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o }, pr = this.pr = g.createProgram();
    g.attachShader(pr, sh(g.VERTEX_SHADER, `attribute vec2 a;uniform vec2 S,P,T,L;uniform float R,D,A;uniform vec2 Q;varying vec2 u;varying float s;
void main(){vec2 p=a,d=p-T;float q=dot(d,d),n=exp(-q*3.);p+=L*n;p+=d*D*.55*exp(-q*1.6);s=-D*.34*exp(-q*9.)+D*.1*exp(-(q-.4)*(q-.4)*18.);p.y=(p.y-1.)*Q.y+1.;p.x*=Q.x;float c=cos(A),e=sin(A);p=vec2(p.x*c-p.y*e,p.x*e+p.y*c)*R+P;u=a*.5+.5;gl_Position=vec4(p/S*2.-1.,0,1);gl_Position.y*=-1.;}`));
    g.attachShader(pr, sh(g.FRAGMENT_SHADER, `precision mediump float;uniform sampler2D t;uniform float O;varying vec2 u;varying float s;void main(){vec4 c=texture2D(t,u);c.rgb+=s*c.a;gl_FragColor=clamp(c,0.,1.)*O;}`)); g.linkProgram(pr); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), g.STATIC_DRAW); const a = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    this.U = {}; for (const k of 'SPTLRDAQO') this.U[k] = g.getUniformLocation(pr, k); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); this.tex = {};
  }
  size() { const r = this.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d)); this.w = r.width; this.h = r.height; this.dpr = d; if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h } }
  img(url) {
    const T = this.tex || (this.tex = {}); if (T[url]) return T[url]; const o = T[url] = { ok: false }, im = new Image(); im.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 512, 512); o.im = c; if (this.g) { const g = this.g; o.t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, o.t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE) } o.ok = true
    }; im.src = url; return o
  }
  add(url, x, y, r) { const b = { url, x, y, r, rot: 0, vx: 0, vy: 0, vr: 0, tx: 0, ty: 0, dent: 0, vd: 0, dentTo: 0, px: 0, py: 0, vpx: 0, vpy: 0, toX: 0, toY: 0, sq: 0, vs: 0, sqTo: 0, held: false, o: 1 }; this.img(url); this.list.push(b); return b }
  /* the jelly: three springs, quick when a finger holds them, wobbly when it lets go */
  soft(b, dt) {
    for (let n = 0, h = dt / 2; n < 2; n++) { const k = b.held ? 420 : 190, c = b.held ? 30 : 7.5; b.vpx += ((b.toX - b.px) * k - b.vpx * c) * h; b.vpy += ((b.toY - b.py) * k - b.vpy * c) * h; b.px += b.vpx * h; b.py += b.vpy * h; b.vd += ((b.dentTo - b.dent) * k - b.vd * c) * h; b.dent += b.vd * h; b.vs += ((b.sqTo - b.sq) * 230 - b.vs * 8.5) * h; b.sq += b.vs * h }
    b.sq = Math.max(-.45, Math.min(.6, b.sq)); b.dent = Math.max(-.7, Math.min(1, b.dent));
  }
  draw() {
    const g = this.g; if (g) { g.viewport(0, 0, this.cv.width, this.cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(this.U.S, this.w, this.h) } else this.c.clearRect(0, 0, this.cv.width, this.cv.height);
    for (const b of this.list) {
      const t = this.img(b.url); if (!t.ok) continue; const sy = 1 - b.sq * .55, sx = 1 + b.sq * .42; if (g) { const U = this.U; g.bindTexture(g.TEXTURE_2D, t.t); g.uniform2f(U.P, b.x, b.y); g.uniform2f(U.T, b.tx, b.ty); g.uniform2f(U.L, b.px, b.py); g.uniform1f(U.R, b.r); g.uniform1f(U.D, b.dent); g.uniform1f(U.A, b.rot); g.uniform2f(U.Q, sx, sy); g.uniform1f(U.O, b.o); g.drawElements(g.TRIANGLES, this.n, g.UNSIGNED_SHORT, 0) }
      else { const c = this.c, d = this.dpr; c.setTransform(d, 0, 0, d, b.x * d, b.y * d); c.rotate(b.rot); c.transform(sx * (1 + b.dent * .2), 0, b.px * .5, sy * (1 - b.dent * .15), 0, b.r * (1 - sy)); c.globalAlpha = b.o; c.drawImage(t.im, -b.r, -b.r, 2 * b.r, 2 * b.r); c.setTransform(1, 0, 0, 1, 0, 0) }
    }
  }
  /* where on the body is this point? in -1…1 */
  local(b, x, y) { const c = Math.cos(-b.rot), s = Math.sin(-b.rot), X = (x - b.x) / b.r, Y = (y - b.y) / b.r; return [X * c - Y * s, X * s + Y * c] }
};
