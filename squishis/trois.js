/* The 3D part: the run and the kart race through the slime worlds, and the tunnel ride used by all three games.
   Needs three.js r160. G is the bridge to the main game (keys, sounds, powers, hearts, questions). */
window.Trois = function (G) {
const T = THREE, { clamp, lerp, rnd, hash, INK, keys, sfx, pow, LOOK } = G, TAU = Math.PI * 2;
const cv = document.getElementById('c3');
let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }) } catch { return null }
const cam = new T.PerspectiveCamera(60, 1, .1, 260);
const col = h => new T.Color(h), V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- worlds: one more after each tunnel ---------- */
const WORLDS = [
  { sky: ['#ff8fc4', '#ffd0a8', '#fff3c4'], floor: ['#c4fff0', '#3fdcb8', '#138a86'], a: '#a071f5', b: '#ff6fb5', c: '#ffe066', sun: '#fff7cf' },
  { sky: ['#2aa7f0', '#9be4ff', '#f3ffd9'], floor: ['#ffd1ea', '#ff6fb5', '#b3247c'], a: '#35b56a', b: '#ffcf2e', c: '#ff7d45', sun: '#fff1a0' },
  { sky: ['#10104a', '#4b3fb5', '#ff9ec4'], floor: ['#e6ff9a', '#93e02c', '#3b8f12'], a: '#35c4ea', b: '#c08cff', c: '#ffe066', sun: '#fff6d6' },
  { sky: ['#f0523d', '#ff9a4d', '#ffe9a0'], floor: ['#dccdff', '#8b62f0', '#4527a0'], a: '#c93a63', b: '#ffcf2e', c: '#3fdcb8', sun: '#fff3b8' },
  { sky: ['#06243a', '#14708a', '#b8fff0'], floor: ['#ffe7a0', '#ffb52e', '#c8661a'], a: '#ff6fb5', b: '#a071f5', c: '#d6ff9a', sun: '#ffffff' },
  { sky: ['#6f9dff', '#c4e4ff', '#ffffff'], floor: ['#ffffff', '#a9dcff', '#4a86d8'], a: '#ff6fb5', b: '#35c4ea', c: '#e2ccff', sun: '#fffbe0' },
  { sky: ['#3a0d2e', '#c2313f', '#ffb35c'], floor: ['#ffe27a', '#ff7d2e', '#a81f2e'], a: '#5b2a6e', b: '#ff4d6d', c: '#ffcf2e', sun: '#fff0a0' },
  { sky: ['#05051c', '#3a2080', '#b58cff'], floor: ['#ffd1f4', '#e05bd8', '#6a1f9c'], a: '#35c4ea', b: '#7ed321', c: '#ffe066', sun: '#fff6d6' },
  { sky: ['#5fd0c0', '#ffd6ea', '#fff4dc'], floor: ['#edcaa2', '#b5764a', '#66381f'], a: '#ff6fb5', b: '#7ed321', c: '#fffdf6', sun: '#ffffff' },
  { sky: ['#ffb52e', '#ffe07a', '#fff8d0'], floor: ['#d6ff9a', '#6cc93a', '#2c7a2a'], a: '#ff7d45', b: '#4a6cf0', c: '#ff6fb5', sun: '#ffffff' },
  { sky: ['#0a5fa8', '#2fb0d8', '#b0fff0'], floor: ['#e2ffb8', '#5fd68a', '#178a70'], a: '#ff7d9c', b: '#b48cf0', c: '#ffcf2e', sun: '#e8fff6' }
];
const NEAR = 6, FAR = -105, HALF = 4.4;                 // the path is 2 × HALF wide
const bend = z => z < 0 ? -z * z * .0026 : 0;             // the world curves away
let time = 0, dist = 0;
const pokes = { x: 0, a: 0 };
const wave = (x, z) => .12 * Math.sin(x * .7 + time * 1.3) + .13 * Math.sin((z - dist) * .45 + time * 1.7);
const groundY = (x, z) => wave(x, z) + bend(z);

/* ---------- helpers ---------- */
function merge(list) {                                    // [geometry, x,y,z, sx,sy,sz, rz, rx, colour] → one mesh with vertex colours
  const P = [], N = [], C = []; const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  for (const [g0, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rz = 0, rx = 0, h = '#fff'] of list) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone(); m.compose(V(x, y, z), q.setFromEuler(e.set(rx, 0, rz)), V(sx, sy, sz)); g.applyMatrix4(m);
    const k = col(h), n = g.attributes.position.count; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < n; i++) C.push(k.r, k.g, k.b);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
}
const ball = new T.SphereGeometry(1, 18, 12), low = new T.SphereGeometry(1, 10, 7), tiny = new T.SphereGeometry(1, 8, 5), cyl = new T.CylinderGeometry(1, 1, 1, 14), cone = new T.CylinderGeometry(.42, 1, 1, 18), spike = new T.ConeGeometry(1, 1, 8), pill = new T.CapsuleGeometry(1, 2, 4, 10), dome = new T.SphereGeometry(1, 18, 10, 0, TAU, 0, Math.PI / 2);
const gloss = new T.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: '#777777' });
const mats = {}, plain = h => mats[h] ||= new T.MeshPhongMaterial({ color: h, shininess: 90, specular: '#999999' });
const inkMat = new T.MeshBasicMaterial({ color: INK }), inkBack = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
const inkHull = th => new T.ShaderMaterial({ side: T.BackSide, uniforms: { ink: { value: col(INK) }, th: { value: th } }, vertexShader: 'uniform float th;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*th,1.);}', fragmentShader: 'uniform vec3 ink;void main(){gl_FragColor=vec4(ink,1.);\n#include <colorspace_fragment>\n}' });
const hull = inkHull(.045), hullBig = inkHull(.09);
const outlined = (geo, mat, h = hull) => { const g = new T.Group(); g.add(new T.Mesh(geo, mat), new T.Mesh(geo, h)); return g };
const tex = k => { const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; return t };
const sprite = (k, s) => { const m = new T.Sprite(new T.SpriteMaterial({ map: tex(k), fog: false })); m.scale.set(s, s, 1); return m };
const shadowMat = new T.MeshBasicMaterial({ color: '#2a0a50', transparent: true, opacity: .3, depthWrite: false });
const disc = new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
const shadow = () => { const m = new T.Mesh(disc, shadowMat); m.renderOrder = 1; return m };

/* ---------- faces, painted once ---------- */
const FACES = {}; for (const k of ['angry', 'happy', 'ko']) FACES[k] = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(G.art(160, 128, c => {
  c.translate(80, 58); c.lineCap = 'round'; c.strokeStyle = c.fillStyle = INK;
  for (const s of [-1, 1]) {
    c.lineWidth = 8;
    if (k === 'ko') { c.beginPath(); c.moveTo(s * 34 - 11, -11); c.lineTo(s * 34 + 11, 11); c.moveTo(s * 34 + 11, -11); c.lineTo(s * 34 - 11, 11); c.stroke() }
    else if (k === 'happy') { c.beginPath(); c.arc(s * 34, 6, 14, Math.PI + .2, -.2); c.stroke() }
    else { c.beginPath(); c.ellipse(s * 34, 2, 13, 17, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 34 + 4, -5, 5.5, 0, TAU); c.fill(); c.fillStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(s * 56, -36); c.lineTo(s * 24, -22); c.stroke() }
  }
  c.lineWidth = 8; c.beginPath(); c.arc(0, k === 'happy' ? 22 : 28, k === 'happy' ? 18 : 12, .25, Math.PI - .25); c.stroke();
})) });
const facePlane = new T.PlaneGeometry(1.25, 1);

/* ---------- squishies: the same outlines as the flat games, puffed up ---------- */
const geos = {};
function shapeGeo(name) {
  if (geos[name]) return geos[name]; const [w, h, fd, pts] = G.SHAPES[name], a = w / 56, b = (h - 14) / 46; let geo, front, fat;
  if (name === 'rond') { geo = ball.clone().scale(.9, .86, .82); front = .86 }
  else {
    const s = new T.Shape(pts.map(p => new T.Vector2(p[0] * a * .66, p[1] * b * .66)));
    geo = new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelThickness: .26, bevelSize: .2, bevelOffset: 0, bevelSegments: 4, curveSegments: 1 }).translate(0, 0, -.15); front = .45;
    fat = new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelThickness: .31, bevelSize: .25, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, -.15);
    // soft normals: blend the flat ones towards "away from the middle"
    const p = geo.attributes.position, n = geo.attributes.normal; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i) * .9, p.getY(i) * .9, p.getZ(i) * 2.2).normalize().lerp(V(n.getX(i), n.getY(i), n.getZ(i)), .45).normalize(); n.setXYZ(i, v.x, v.y, v.z) }
  }
  const limb = merge([[pill, -.28, -.95 * b, 0, .07, .09, .07], [pill, .28, -.95 * b, 0, .07, .09, .07], [low, -.3, -1.15 * b, .1, .14, .08, .2], [low, .3, -1.15 * b, .1, .14, .08, .2], [pill, -.95 * a, .1, 0, .07, .1, .07, .9], [pill, .95 * a, .1, 0, .07, .1, .07, -.9]]);
  return geos[name] = { geo, fat, front, limb, fy: -fd * 1.7 * b, base: 1.22 * b };
}
function squishy(name = G.pick(), k = 1, c = G.COLS[Math.random() * G.COLS.length | 0]) {
  const s = shapeGeo(name), g = new T.Group(), body = new T.Group(), out = s.fat ? new T.Mesh(s.fat, inkBack) : new T.Mesh(s.geo, hull);
  const f = new T.Mesh(facePlane, FACES.angry); f.position.set(0, s.fy, s.front + .03); f.scale.setScalar(.95);
  body.add(new T.Mesh(s.geo, plain(c[1])), out, new T.Mesh(s.limb, inkMat), f); body.position.y = s.base; const hold = new T.Group(); hold.add(body); hold.scale.setScalar(k); g.add(hold);
  return Object.assign(g, { hold, face: f, base: s.base, colour: c[1] });
}

/* ---------- the girl, seen from behind, from her chosen look ---------- */
function girl(K) {
  const g = new T.Group(), up = new T.Group(), bare = K.outfit === 'robe' || K.outfit === 'tutu', B = [], H = K.hair, z = -1;   // z -1: she faces away from us
  B.push([cyl, 0, .92, 0, .2, .46, .16, 0, 0, K.top]);
  if (K.outfit === 'robe') B.push([cone, 0, .62, 0, .46, .46, .42, 0, 0, K.bottom]);
  if (K.outfit === 'tutu') { for (let i = 0; i < 9; i++) { const a = i * TAU / 9; B.push([low, Math.sin(a) * .34, .64, Math.cos(a) * .34, .2, .12, .2, 0, 0, K.bottom]) } B.push([cyl, 0, .72, 0, .34, .12, .34, 0, 0, K.bottom]) }
  if (K.outfit === 'pantalon' || K.outfit === 'salopette') B.push([cyl, 0, .66, 0, .215, .2, .18, 0, 0, K.bottom]);
  if (K.outfit === 'salopette') for (const s of [-1, 1]) B.push([cyl, s * .1, .95, .15, .045, .42, .04, 0, 0, K.bottom]);
  if (K.outfit === 'cape') B.push([cone, 0, .74, .2, .42, .8, .12, 0, .2, K.bottom]);
  B.push([ball, 0, 1.45, 0, .33, .34, .33, 0, 0, K.skin], [ball, 0, 1.52, .05, .4, .4, .38, 0, 0, H]);
  if (K.style === 'carre') B.push([ball, 0, 1.36, .07, .43, .3, .36, 0, 0, H]);
  if (K.style === 'long') B.push([ball, 0, 1.12, .17, .37, .52, .2, 0, 0, H]);
  if (K.style === 'queue') B.push([ball, 0, 1.3, .48, .15, .42, .15, 0, -.35, H], [ball, 0, 1.62, .42, .1, .1, .1, 0, 0, K.acol]);
  if (K.style === 'couettes') for (const s of [-1, 1]) B.push([ball, s * .52, 1.36, .05, .15, .32, .15, s * .3, 0, H], [ball, s * .42, 1.58, .05, .09, .09, .09, 0, 0, K.acol]);
  if (K.style === 'boucles') for (let i = 0; i < 11; i++) { const a = i * 2.4, q = i / 10; B.push([low, Math.sin(a) * .34, 1.24 + q * .58, .1 + Math.cos(a) * .27, .19, .19, .19, 0, 0, H]) }
  if (K.style === 'chignon') B.push([ball, 0, 1.96, .08, .2, .18, .2, 0, 0, H]);
  if (K.acc === 'noeud') B.push([spike, -.16, 1.86, .22, .15, .26, .1, -Math.PI / 2, 0, K.acol], [spike, .16, 1.86, .22, .15, .26, .1, Math.PI / 2, 0, K.acol], [low, 0, 1.86, .24, .08, .08, .08, 0, 0, K.acol]);
  if (K.acc === 'couronne') { B.push([cyl, 0, 1.92, .03, .24, .13, .24, 0, 0, K.acol]); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; B.push([spike, Math.sin(a) * .21, 2.05, .03 + Math.cos(a) * .21, .08, .2, .08, 0, 0, K.acol]) } }
  if (K.acc === 'lunettes') B.push([cyl, 0, 1.47, 0, .435, .07, .4, 0, 0, K.acol]);
  if (K.acc === 'oreilles') for (const s of [-1, 1]) B.push([spike, s * .25, 1.94, .02, .14, .3, .1, -s * .3, 0, K.acol]);
  if (K.acc === 'fleur') { for (let i = 0; i < 5; i++) B.push([low, -.28 + Math.cos(i * 1.257) * .1, 1.72 + Math.sin(i * 1.257) * .1, .3, .08, .08, .05, 0, 0, K.acol]); B.push([low, -.28, 1.72, .34, .06, .06, .05, 0, 0, '#ffd23f']) }
  up.add(outlined(merge(B), gloss)); g.add(up);
  const limb = (parts, x, y) => { const o = outlined(merge(parts), gloss); o.position.set(x, y, 0); g.add(o); return o };
  const legC = bare ? K.skin : K.outfit === 'cape' ? K.top : K.bottom;
  g.legs = [-1, 1].map(s => limb([[pill, 0, -.2, 0, .075, .1, .075, 0, 0, legC], [low, 0, -.46, z * .06, .11, .08, .17, 0, 0, K.shoes]], s * .13, .54));
  g.arms = [-1, 1].map(s => limb([[pill, 0, -.17, 0, .065, .085, .065, 0, 0, K.top], [low, 0, -.38, 0, .08, .08, .08, 0, 0, K.skin]], s * .25, 1.08));
  const bub = new T.Mesh(ball, new T.MeshPhongMaterial({ color: '#58b8ff', transparent: true, opacity: .28, shininess: 200, depthWrite: false })); bub.scale.setScalar(1.25); bub.position.y = 1; g.add(bub); g.bub = bub;
  return g;
}
/* the mini kart: she sits in it, its colour comes from the dressing room */
const plate = G.art(128, 128, c => { c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.arc(64, 64, 56, 0, TAU); c.fill(); c.stroke(); c.scale(2.6, 2.6); G.star(24.6, 25.5, 14); c.fillStyle = '#ffd23f'; c.fill(); G.line(3) });
function kart(K) {
  const g = new T.Group(), dark = '#3b2a5f', [hi, , lo] = G.trio(K.car);
  const body = outlined(merge([
    [ball, 0, .42, .05, .6, .25, 1.02, 0, 0, K.car], [ball, 0, .4, -.85, .44, .2, .42, 0, 0, hi], [ball, 0, .5, .62, .6, .32, .42, 0, 0, K.car], [cyl, 0, .24, 0, .52, .14, .95, 0, 0, lo],
    [ball, 0, .78, .5, .33, .4, .13, 0, 0, dark], [pill, 0, 1.12, .92, .09, .42, .09, Math.PI / 2, 0, K.car], [cyl, -.34, .95, .88, .04, .4, .04, 0, 0, dark], [cyl, .34, .95, .88, .04, .4, .04, 0, 0, dark],
    [low, -.42, .55, .95, .11, .09, .07, 0, 0, '#ff3b4e'], [low, .42, .55, .95, .11, .09, .07, 0, 0, '#ff3b4e'], [cyl, -.2, .3, 1.02, .08, .26, .08, 0, Math.PI / 2, '#c9c3d6'], [cyl, .2, .3, 1.02, .08, .26, .08, 0, Math.PI / 2, '#c9c3d6'], [low, -.28, .44, -1.18, .1, .1, .08, 0, 0, '#fff1a0'], [low, .28, .44, -1.18, .1, .1, .08, 0, 0, '#fff1a0']]), gloss);
  const sign = new T.Mesh(new T.PlaneGeometry(.42, .42), new T.MeshBasicMaterial({ map: tex(plate), transparent: true })); sign.position.set(0, .6, 1.07); sign.rotation.x = -.12; body.add(sign);
  const wheel = merge([[cyl, 0, 0, 0, .29, .24, .29, Math.PI / 2, 0, dark], [cyl, 0, 0, 0, .16, .27, .16, Math.PI / 2, 0, '#fffdf6'], [cyl, 0, 0, 0, .05, .29, .05, Math.PI / 2, 0, K.car], ...[0, 1, 2].map(i => [cyl, 0, Math.cos(i * 2.094) * .1, Math.sin(i * 2.094) * .1, .035, .28, .035, Math.PI / 2, 0, K.car])]);
  g.wheels = [[-.62, -.68], [.62, -.68], [-.64, .62], [.64, .62]].map(([x, z]) => { const h = new T.Group(), w = outlined(wheel, gloss); h.position.set(x, .29, z); h.add(w); g.add(h); h.spin = w; return h });
  g.add(body); g.body = body; return g;
}
/* who is on the road: the girl alone, or the girl in her kart */
function driver() {
  const g = girl(LOOK); if (!cfg.kart) return g;
  const seat = new T.Group(); for (const o of g.children.slice()) if (o !== g.bub) seat.add(o); seat.position.y = -.06; g.legs.forEach(l => l.visible = false); g.kart = kart(LOOK); g.seat = seat; g.add(g.kart, seat); g.bub.scale.setScalar(1.45); g.bub.position.y = .95; return g;
}
function drive(g, dt, v, turn, air, throwing) {
  const k = g.kart; g.roll = (g.roll || 0) + v * dt / .29; k.wheels.forEach((h, i) => { h.spin.rotation.x = -g.roll; if (i < 2) h.rotation.y = lerp(h.rotation.y, -turn * .5, Math.min(1, dt * 10)) });
  const b = air ? .06 : Math.abs(Math.sin(time * 17)) * .022; k.body.position.y = b; k.body.rotation.z = lerp(k.body.rotation.z, -turn * .1, Math.min(1, dt * 8)); g.seat.position.y = -.06 + b * 1.6; g.seat.rotation.z = -k.body.rotation.z * 1.6;
  for (const [i, s] of [[0, -1], [1, 1]]) g.arms[i].rotation.set(throwing && i ? 1.9 : air ? -.3 : 1.15 + turn * s * .25, 0, air ? s * 2.4 : throwing && i ? 0 : -s * .22);
}
function pose(g, run, air, throwing) {
  g.legs[0].rotation.x = air ? -.7 : Math.sin(run) * .95; g.legs[1].rotation.x = air ? .5 : -Math.sin(run) * .95;
  g.arms[0].rotation.set(air ? -.3 : -Math.sin(run) * .9, 0, air ? -2.3 : -.25); g.arms[1].rotation.set(throwing ? 1.7 : air ? -.3 : Math.sin(run) * .9, 0, throwing ? 0 : air ? 2.3 : .25);
}

/* ---------- scene 1: the slime world ---------- */
const S1 = new T.Scene(); S1.fog = new T.Fog('#fff', 34, 98);
const hemi = new T.HemisphereLight('#ffffff', '#b58adf', 2.3), sun = new T.DirectionalLight('#fff6e0', 2.1); sun.position.set(5, 9, 6); S1.add(hemi, sun);
const FU = { t: { value: 0 }, off: { value: 0 }, c0: { value: col('#fff') }, c1: { value: col('#fff') }, c2: { value: col('#fff') }, fog: { value: col('#fff') }, ink: { value: col(INK) }, pk: { value: new T.Vector2() }, road: { value: 0 } };
const floor = new T.Mesh(new T.PlaneGeometry(110, 122, 60, 64).rotateX(-Math.PI / 2).translate(0, 0, -46), new T.ShaderMaterial({ uniforms: FU,
  vertexShader: `uniform float t,off;uniform vec2 pk;varying vec3 vp,vn;varying float d;
  float H(vec2 p){float a=abs(p.x),w=p.y-off;float h=.12*sin(p.x*.7+t*1.3)+.13*sin(w*.45+t*1.7);h+=smoothstep(5.5,17.,a)*(2.1+1.5*sin(p.x*.34+w*.09)+1.1*sin(w*.21+p.x*.1));vec2 q=p-vec2(pk.x,0.);h-=pk.y*exp(-dot(q,q)*.5);return h;}
  void main(){vec3 p=position;vec2 q=p.xz;float h=H(q),e=.25;vn=normalize(vec3(h-H(q+vec2(e,0.)),e,h-H(q+vec2(0.,e))));p.y=h+(p.z<0.?-p.z*p.z*.0026:0.);d=-p.z;vp=vec3(p.x,h,p.z-off);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader: `uniform float t,road;uniform vec3 c0,c1,c2,fog,ink;varying vec3 vp,vn;varying float d;
  float hs(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
  void main(){vec3 n=normalize(vn);float a=abs(vp.x),l=clamp(.5+.9*dot(n,normalize(vec3(.4,.35,.8)))-.12,0.,1.);
  vec3 c=mix(c2,c1,smoothstep(0.,.55,l));c=mix(c,c0,smoothstep(.62,1.,l)*.7);
  float edge=5.1+(1.-road)*(.35*sin(vp.z*.6)+.2*sin(vp.z*1.7));c=mix(mix(c,mix(c0,c2*.75+.12,road),.34+road*.42),c,step(edge,a));
  vec2 g=vp.xz/2.4,i=floor(g);float r=.12+.2*hs(i+3.);vec2 o=vec2(hs(i),hs(i+7.))*.5+.25;float b=length(fract(g)-o);c=mix(c,c0,.5*(1.-smoothstep(r-.03,r,b)));c=mix(c,vec3(1.),.8*(1.-smoothstep(r*.22,r*.22+.03,length(fract(g)-o+r*vec2(.35,.35)))));
  float s=pow(max(dot(n,normalize(vec3(.15,.75,-.35+.15*sin(vp.z*.3)))),0.),60.);c+=s*.28;
  if(road>.5){float s=fract(vp.z/6.);vec3 w=vec3(1.,.98,.92);c=mix(c,w,step(a,.13)*step(s,.5));c=mix(c,mix(w,vec3(.95,.12,.2),step(.5,fract(vp.z/2.4))),step(edge-.55,a)*step(a,edge));c=mix(ink,c,smoothstep(.05,.09,abs(a-edge+.55)));}
  c=mix(ink,c,smoothstep(.07,.12,abs(a-edge)));c=mix(c,fog,smoothstep(34.,98.,d));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` })); floor.frustumCulled = false; S1.add(floor);
let world = 0, stage = 0, cfg = {};              // stage: how many tunnels are behind her; world: which colours; cfg: the level's settings
const ORDER = [0, 1, 2, 3, 4], KING = { name: 'Le roi des squishis', shape: 'rond', col: ['#e2ccff', '#a071f5'], hp: 18 }, kingOf = () => cfg.king || KING, tough = () => stage + (cfg.hard || 0);
const skyTex = {}; function sky(w) {
  return skyTex[w] ||= tex(G.art(512, 512, c => { const W = WORLDS[w], g = c.createLinearGradient(0, 0, 0, 300); W.sky.forEach((s, i) => g.addColorStop(i / 2, s)); c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.globalAlpha = .35; c.fillStyle = W.sun; c.beginPath(); c.arc(256, 205, 92, 0, TAU); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(256, 205, 66, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; for (let i = 0; i < 7; i++) { const x = hash(i + w * 9) * 512, y = 40 + hash(i + 4 + w) * 150, s = .5 + hash(i + 2) * .6; c.globalAlpha = .55; c.beginPath(); for (let k = 0; k < 5; k++) { const X = x + (k - 2) * 20 * s; c.moveTo(X + 20 * s, y); c.ellipse(X, y, 17 * s, (9 + hash(k + i) * 9) * s, 0, 0, TAU) } c.fill() } }));
}
const propGeo = {}; function props3(w) {
  if (propGeo[w]) return propGeo[w]; const { a, b, c } = WORLDS[w], P = [];
  const palm = []; for (let i = 0; i < 6; i++) palm.push([cyl, Math.sin(i * .35) * .35, .5 + i * .95, 0, .34 - i * .025, 1, .34 - i * .025, -.1, 0, i % 2 ? c : b]); for (let i = 0; i < 7; i++) { const q = i * TAU / 7; for (let k = 0; k < 3; k++) palm.push([tiny, .4 + Math.sin(q) * (.8 + k * .85), 6.1 - k * k * .33, Math.cos(q) * (.8 + k * .85), .62 - k * .12, .24, .62 - k * .12, 0, 0, a]) } P.push(merge(palm));
  const mush = [[cyl, 0, 1.3, 0, .55, 2.6, .55, 0, 0, '#fffdf6'], [dome, 0, 2.3, 0, 2.1, 1.7, 2.1, 0, 0, b]]; for (let i = 0; i < 6; i++) { const q = i * TAU / 6 + .4; mush.push([low, Math.sin(q) * 1.4, 3.15 + (i % 2) * .3, Math.cos(q) * 1.4, .34, .3, .34, 0, 0, '#fffdf6']) } for (let i = 0; i < 7; i++) { const q = i * TAU / 7; mush.push([low, Math.sin(q) * 1.95, 2.15 - (i % 3) * .22, Math.cos(q) * 1.95, .3, .5 + (i % 3) * .2, .3, 0, 0, b]) } P.push(merge(mush));
  P.push(merge([[cyl, 0, 1.6, 0, .13, 3.2, .13, 0, 0, '#fffdf6'], [ball, 0, 3.9, 0, 1.25, 1.25, .5, 0, 0, a], [ball, 0, 3.9, .1, .9, .9, .5, 0, 0, c], [ball, 0, 3.9, .2, .5, .5, .5, 0, 0, a]]));
  P.push(merge([[dome, 0, -.1, 0, 1.8, 2.3, 1.8, 0, 0, c], [dome, 1.6, -.1, .5, 1.1, 1.3, 1.1, 0, 0, b], [low, -.5, 1.25, 1.5, .2, .3, .1, 0, 0, INK], [low, .5, 1.25, 1.5, .2, .3, .1, 0, 0, INK]])); return propGeo[w] = P;
}
const props = []; for (let i = 0; i < 24; i++) { const o = outlined(merge([[low]]), gloss, hullBig); o.i = i; o.zz = -i * 4.6 + 4; S1.add(o); props.push(o) }
const setProp = o => { o.side = o.i % 2 ? 1 : -1; o.px = o.side * rnd(7.6, 16); const g = props3(world)[Math.random() * 4 | 0]; o.children[0].geometry = o.children[1].geometry = g; o.scale.setScalar(rnd(.75, 1.2)); o.rotation.y = rnd(-.5, .5) };
const hillY = (x, z) => { const a = Math.abs(x), w = z - dist, u = clamp((a - 5.5) / 11.5, 0, 1); return wave(x, z) + u * u * (3 - 2 * u) * (2.1 + 1.5 * Math.sin(x * .34 + w * .09) + 1.1 * Math.sin(w * .21 + x * .1)) + bend(z) };
function setWorld(n) { stage = n; const o = cfg.worlds || ORDER; world = o[n % o.length]; const W = WORLDS[world], f = LOOK.slime ? G.trio(LOOK.slime) : W.floor; S1.background = sky(world); S1.fog.color.set(W.sky[2]); FU.fog.value.set(W.sky[2]); FU.c0.value.set(f[0]); FU.c1.value.set(f[1]); FU.c2.value.set(f[2]); FU.road.value = cfg.kart ? 1 : 0; props.forEach(setProp) }

/* ---------- things on the path ---------- */
let starFat; const starGeo = (() => { const p = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? .22 : .46; p.push(new T.Vector2(Math.cos(a) * q, Math.sin(a) * q)) } starFat = new T.ExtrudeGeometry(new T.Shape(p), { depth: .1, bevelThickness: .1, bevelSize: .1, bevelSegments: 1 }).translate(0, 0, -.05); return new T.ExtrudeGeometry(new T.Shape(p), { depth: .1, bevelThickness: .06, bevelSize: .05, bevelSegments: 2 }).translate(0, 0, -.05) })();
const star3 = () => { const g = new T.Group(); g.add(new T.Mesh(starGeo, gold), new T.Mesh(starFat, inkBack)); return g };
const gold = new T.MeshPhongMaterial({ color: '#ffd23f', emissive: '#7a4a00', shininess: 120, specular: '#ffffff' });
const thornGeo = merge([...Array(7)].map((_, i) => [spike, (i % 4 - 1.5) * .36 + (i > 3 ? .18 : 0), .42, i > 3 ? .25 : -.15, .2, .95 + hash(i) * .3, .2, (i % 3 - 1) * .2, 0, '#e02f52']));
const coneGeo = merge([-.75, 0, .75].flatMap(x => [[cone, x, .5, 0, .3, .95, .3, 0, 0, '#ff7a2b'], [cone, x, .5, 0, .285, .26, .285, 0, 0, '#fffdf6'], [cyl, x, .06, 0, .38, .1, .38, 0, 0, '#ff7a2b']]));
const padMat = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(G.art(256, 256, c => { c.fillStyle = '#ff5fb0'; c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.roundRect(10, 10, 236, 236, 40); c.fill(); c.stroke(); c.lineJoin = c.lineCap = 'round'; for (const y of [70, 130, 190]) for (const [w, h] of [[44, INK], [26, '#ffe34d']]) { c.lineWidth = w; c.strokeStyle = h; c.beginPath(); c.moveTo(62, y + 34); c.lineTo(128, y - 18); c.lineTo(194, y + 34); c.stroke() } })) }), padGeo = new T.PlaneGeometry(2.3, 3).rotateX(-Math.PI / 2);
const mushGeo = merge([[cyl, 0, .3, 0, .3, .6, .3, 0, 0, '#fffdf6'], [dome, 0, .5, 0, 1.05, .7, 1.05, 0, 0, '#ff4d6d'], [low, 0, 1.15, .3, .25, .1, .25, 0, 0, '#fff'], [low, .55, .95, .4, .2, .12, .2, 0, 0, '#fff'], [low, -.55, .95, .4, .2, .12, .2, 0, 0, '#fff'], [low, 0, .75, .92, .2, .18, .1, 0, 0, '#fff']]);
const fruitArt = {}; for (const k in G.FRUITS) fruitArt[k] = G.art(128, 128, c => { c.fillStyle = '#ffffff70'; c.beginPath(); c.arc(64, 64, 62, 0, TAU); c.fill(); c.scale(2.5, 2.5); G.fruit(k, 25.6, 27) });
const heartArt = G.art(128, 128, c => { c.scale(3.2, 3.2); G.heart(20, 20, 14); c.fillStyle = '#ff4d6d'; c.fill(); G.line(3) });
const numArt = (n, bad) => G.art(256, 256, c => { c.font = '150px "Gochi Hand","Comic Sans MS",cursive'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = INK; c.strokeText(n, 128, 180); c.fillStyle = bad ? '#b9aee0' : '#fffdf6'; c.fillText(n, 128, 180) });
let foes = [], bits = [], shots = [], balls = [], gate = null, king = null;
const drop = a => { for (const o of a) S1.remove(o.m || o) };
function put(kind, x, z, y = 0, extra) {
  const m = kind === 'star' ? star3() : kind === 'pad' ? new T.Mesh(padGeo, padMat) : kind === 'thorn' ? outlined(cfg.kart ? coneGeo : thornGeo, gloss) : kind === 'mush' ? outlined(mushGeo, gloss) : sprite(kind === 'heart' ? heartArt : fruitArt[extra], kind === 'heart' ? 1.3 : 1.9);
  const o = { kind, x, z, y, m, extra }; S1.add(m); bits.push(o); return o;
}
function foe(x, z, k = 1, name) { const m = squishy(name, k), sh = shadow(); m.add(sh); const e = { m, sh, x, z, k, y: 0, hp: k > 1 ? 3 : 1, run: rnd(2.5, 5) * (k > 1 ? .5 : 1), t: rnd(0, 6), dead: 0, inv: 0, sq: 0, sv: 0, th: rnd(.6, 2.4) }; S1.add(m); foes.push(e); return e }
// little splashes
const MAXP = 90, puff = new T.InstancedMesh(low, new T.MeshPhongMaterial({ shininess: 80 }), MAXP); puff.frustumCulled = false; S1.add(puff); const ps = [...Array(MAXP)].map(() => ({ l: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0 })); let pi = 0; const M4 = new T.Matrix4(), tint = col('#fff'); for (let i = 0; i < MAXP; i++) puff.setColorAt(i, tint);
function splash(x, y, z, h, n = 10, p = 5) { if (G.calm) n = 3; for (let i = 0; i < n; i++) { const q = ps[pi]; Object.assign(q, { x, y, z, vx: rnd(-p, p), vy: rnd(1, p * 1.5), vz: rnd(-p, p), r: rnd(.08, .24), l: rnd(.4, .8) }); puff.setColorAt(pi, tint.set(Array.isArray(h) ? h[i % h.length] : h)); pi = (pi + 1) % MAXP } puff.instanceColor.needsUpdate = true }
const CONF = ['#ffd23f', '#ff5fb0', '#35c4ea', '#7ed321'];

/* ---------- the rules of the run ---------- */
let P, me = null, nextAt = 0, gateAt = 0, aim = null, over = 0, shake = 0, speed = 0, finished = false;
const RUN = 175, last = () => cfg.last || 4;                                // length of a world before its tunnel; number of tunnels before the king
function start() {
  stopRide(); on = 'run'; time = 0; dist = 0; finished = false; clear(); setWorld(0); dress(); P = { x: 0, y: 0, vy: 0, inv: 1.5, cool: 0, s: 1, run: 0, dbl: 0, held: 0, air: 0, sq: 0, sv: 0 }; nextAt = 14; gateAt = RUN; speed = 6; over = 0; aim = null; G.boss();
}
function dress() { if (me) S1.remove(me); me = driver(); me.rotation.order = 'YXZ'; me.sh = shadow(); S1.add(me); S1.add(me.sh); }
function clear() { drop(foes); drop(bits); drop(shots); drop(balls); if (gate) S1.remove(gate.m); if (king) S1.remove(king.m); if (me?.sh) S1.remove(me.sh); foes = []; bits = []; shots = []; balls = []; gate = king = null; G.ask() }
const lane = () => rnd(-HALF + .7, HALF - .7);
let lastPat = -1; function pattern() {
  const z = -78, w = Math.min(tough(), 5) + (dist > RUN ? 1 : 0); let k; do k = Math.random() * 7 | 0; while (k === lastPat); lastPat = k;
  if (k === 0) { const x = lane(); for (let i = 0; i < 6; i++) put('star', x + Math.sin(i * .6) * 1.2, z - i * 1.9, .9) }
  else if (k === 1) { const n = 1 + (Math.random() * (1.4 + w * .4) | 0); for (let i = 0; i < Math.min(3, n); i++) foe(clamp((i - (n - 1) / 2) * 3 + rnd(-.8, .8), -HALF + .7, HALF - .7), z - rnd(0, 6)) }
  else if (k === 2) { const x = lane(); put('mush', x, z); for (let i = 0; i < 6; i++) put('star', x, z - 3 - i * 2, 2.3 + Math.sin((i + .6) / 6 * Math.PI) * 2.3) }
  else if (k === 3) { const g = Math.random() * 3 | 0; for (let i = 0; i < 3; i++) if (i !== g) put('thorn', (i - 1) * 2.9, z); else for (let q = 0; q < 3; q++) put('star', (i - 1) * 2.9, z + 1.5 - q * 1.6, .9) }
  else if (k === 4 && cfg.kart && Math.random() < .55) { const x = lane(); put('pad', x, z); foe(x + rnd(-.6, .6), z - 11); foe(clamp(x + rnd(-1.5, 1.5), -3.6, 3.6), z - 17); for (let i = 0; i < 4; i++) put('star', x, z - 8 - i * 3, .9) }
  else if (k === 4) { put('fruit', lane(), z, 1.2, G.pickFruit()); foe(lane(), z - 7) }
  else if (k === 5) { if (w > 0) foe(lane() * .7, z - 4, 1.9); else { foe(-2, z); foe(2, z - 5) } }
  else { const x = lane(); foe(x, z); foe(x, z - 5); foe(x, z - 10); for (let i = 0; i < 3; i++) put('star', x, z - 2.5 - i * 5, 2.9) }
  if (G.hearts < 4 && Math.random() < .3) put('heart', lane(), z - 9, 1.1);
}
const ringGeo = new T.TorusGeometry(1.35, .42, 14, 30);
function makeGate() {
  const q = G.newQ(), m = new T.Group(), hue = ['#ff9ed0', '#9be8ff', '#ffe066'];
  gate = { q, m, z: -66, doors: q.list.map((v, i) => { const d = new T.Group(), ring = outlined(ringGeo, plain(hue[i])), hole = new T.Mesh(new T.CircleGeometry(1.25, 28), new T.MeshBasicMaterial({ color: '#3a1168', fog: false })), n = sprite(numArt(v), 2.5); n.position.set(0, 0, .35); n.renderOrder = 3; n.material.depthTest = false; ring.position.z = 0; d.add(ring, hole, n);
    for (const s of [-1, 1]) { const e = outlined(ball, plain('#ffffff')); e.scale.setScalar(.27); e.position.set(s * .5, 1.62, .1); const p = new T.Mesh(low, inkMat); p.scale.setScalar(.13); p.position.set(s * .5, 1.62, .34); d.add(e, p) }
    d.position.set((i - 1) * 3.25, 1.5, 0); m.add(d); return { v, d, n, hole, ring, x: (i - 1) * 3.25, shut: 0 } }) };
  S1.add(m); G.ask(q); sfx.flag();
}
function hurt() { if (P.inv > 0 || G.strong() || over > 0 || finished) return false; if (pow.shield > 0) { pow.shield--; P.inv = 1.1; sfx.hit(); splash(P.x, P.y + 1, 0, '#58b8ff', 12); return false } G.hearts--; P.inv = 1.7; shake = .5; sfx.hurt(); splash(P.x, P.y + 1, 0, '#ffffff', 8); if (G.hearts <= 0) { over = 1.8; G.toast('Oups ! On repart !', 1.6) } return true }
function squash(e, n = 1) { if (e.dead || e.inv > 0) return; e.hp -= n; splash(e.x, e.y + e.k, e.z, e.m.colour, e.k > 1 ? 18 : 10); sfx.stomp(); if (e.hp <= 0) { e.dead = .4; e.m.face.material = FACES.ko; G.gain(e.k > 1 ? 3 : 1); if (e.k > 1) for (const s of [-1, 1]) { const b = foe(clamp(e.x + s * 1.3, -HALF, HALF), e.z - 5, 1); b.inv = .4 } } else { e.sq = -.7; e.inv = .5; e.z -= 9 } }
function jumpTo(v) { P.vy = v; P.air = 1; P.sv = 5 }

function stepRun(dt) {
  if (over > 0) { if ((over -= dt) <= 0) { G.hearts = 5; const k = king; if (k) king = null; clear(); if (k) { king = k; S1.add(k.m); k.z = -60; k.st = 'in'; k.t = 0 } S1.add(me.sh); P.inv = 2.5; P.y = 3; nextAt = dist + 16; if (!k) gateAt = Math.max(gateAt, dist + 90) } else { speed *= 1 - dt * 3 } }
  const hadBig = pow.big > 0; if (hadBig && (pow.big -= dt) <= 0) { pow.big = 0; P.inv = 1.2 } G.tickPow(dt);
  let want = (cfg.kart ? 12.5 : 10.5) + Math.min(tough(), 6) * .9; if (king) want = 8; if (gate) want = gate.go ? 16 : gate.z > -19 ? .55 : 6; /* time to calculate; a jump sends her in */ if (pow.turbo > 0 && !gate) want *= 1.5; if (over > 0) want = 0;
  speed += (want - speed) * Math.min(1, dt * (gate ? 4 : 2.2)); const dz = speed * dt; dist += dz;
  // her
  P.inv = Math.max(0, P.inv - dt); P.cool = Math.max(0, P.cool - dt); P.s += ((pow.big > 0 ? 1.8 : 1) - P.s) * Math.min(1, dt * 7);
  let vx = (keys.r - keys.l) * 7.5; if (aim !== null) vx = clamp(((aim - .5) * 2 * (HALF + 1) * reach - P.x) * 9, -13, 13); P.vx = lerp(P.vx || 0, vx, Math.min(1, dt * 12)); P.x = clamp(P.x + P.vx * dt, -HALF, HALF);
  const g0 = wave(P.x, 0); if (G.jump && P.y <= .02 && over <= 0) { G.jump = 0; jumpTo(10); P.held = 0; sfx.jump(); pokes.a = .5 } else if (G.jump && P.y > .02 && pow.turbo > 0 && !P.dbl) { G.jump = 0; P.dbl = 1; jumpTo(10); sfx.boing(); splash(P.x, P.y, 0, CONF, 6) }
  P.vy -= (P.vy > 0 && keys.j ? 20 : 29) * dt; P.y += P.vy * dt; P.air = P.y > .02 ? P.air + dt : 0;
  if (P.y <= 0) { if (P.vy < -5) { pokes.a = Math.min(.9, -P.vy * .06); P.sv = P.vy * .5; sfx.land(); splash(P.x, .1, .2, FU.c0.value.getStyle(), 5, 3); if (keys.j && P.was > .25) { jumpTo(14.2); sfx.boing(); P.y = .03 } else P.vy = 0 } else P.vy = 0; if (P.vy <= 0) { P.y = 0; P.dbl = 0 } } P.was = P.y > 0 ? (P.was || 0) + dt : 0;
  P.sv += (-200 * P.sq - 11 * P.sv) * dt; P.sq = clamp(P.sq + P.sv * dt, -.4, .4); P.run += speed * dt * 1.15;
  if (keys.t && P.cool <= 0 && over <= 0) { P.cool = .34; for (const [a, c] of G.throwSet()) { const m = outlined(low, plain(c || LOOK.ball)); m.scale.setScalar(.26); S1.add(m); balls.push({ m, x: P.x, y: P.y + 1.1 * P.s, z: -1, vx: a * 12, l: 1.8 }) } sfx.shoot() }
  // what comes next
  if (!finished && !king) {
    if (!gate && dist > gateAt) { if (tunnels < last()) makeGate(); else crown() }
    else if (!gate && dist > nextAt && dist < gateAt - 62) { pattern(); nextAt = dist + rnd(11, 16) - Math.min(tough(), 3.5) }
  }
  for (const o of props) { o.zz += dz; if (o.zz > NEAR + 5) { o.zz -= 110; setProp(o) } o.position.set(o.px, hillY(o.px, o.zz) - .15, o.zz) }
  // stars, fruits, thorns, mushrooms
  const reachY = (y, r) => y > P.y - r && y < P.y + 1.9 * P.s + r;
  bits = bits.filter(o => {
    o.z += dz; if (pow.magnet > 0 && o.kind === 'star' && o.z > -13) { o.x += (P.x - o.x) * Math.min(1, dt * 6); o.y += (P.y + 1 - o.y) * Math.min(1, dt * 6); o.z += (0 - o.z) * Math.min(1, dt * 3) }
    const y = o.y + (o.kind === 'pad' ? .16 : o.kind === 'thorn' || o.kind === 'mush' ? -.05 : Math.sin(time * 3 + o.z) * .12); o.m.position.set(o.x, groundY(o.x, o.z) + y, o.z); if (o.kind === 'star') o.m.rotation.y = time * 3 + o.x;
    const near = Math.abs(o.z) < .8 + P.s * .2 && Math.abs(o.x - P.x) < (o.kind === 'star' ? .75 : 1) + .25 * P.s; let gone = o.z > 3;
    if (near && over <= 0) {
      if (o.kind === 'star' && reachY(o.y, .5)) { G.gain(); sfx.star(); splash(o.x, o.y, 0, '#ffd23f', 4, 3); gone = true }
      else if (o.kind === 'fruit' && reachY(o.y, .8)) { P.sv = 5; G.eat(o.extra); splash(o.x, 1.2, 0, CONF, 14); gone = true }
      else if (o.kind === 'heart' && reachY(o.y, .7)) { G.hearts = Math.min(5, G.hearts + 1); sfx.flag(); gone = true }
      else if (o.kind === 'pad' && P.y < .4 && !o.used) { o.used = 1; pow.turbo = Math.max(pow.turbo, 2.6); P.sv = 4; sfx.boing(); splash(P.x, .4, .8, CONF, 12); G.toast('Turbo !', .8) }
      else if (o.kind === 'thorn' && P.y < .75) { if (G.strong()) { splash(o.x, .5, 0, cfg.kart ? '#ff7a2b' : '#e02f52', 10); sfx.hit(); gone = true } else hurt() }
      else if (o.kind === 'mush' && P.vy <= 0 && P.y < 1.35 && P.y > -.1 && !o.used) { o.used = 1; P.y = 1.2; jumpTo(15.5); sfx.boing(); o.m.scale.set(1.2, .6, 1.2) }
    }
    if (gone) S1.remove(o.m); return !gone;
  });
  // squishies run at her
  foes = foes.filter(e => {
    e.t += dt; e.inv = Math.max(0, e.inv - dt); e.sv += (-(e.k > 1 ? 60 : 160) * e.sq - 8 * e.sv) * dt; e.sq = clamp(e.sq + e.sv * dt, -.8, .4);
    if (e.dead) { e.dead -= dt; e.z += dz; e.sq = -.82; if (e.dead <= 0) { S1.remove(e.m); return false } }
    else {
      e.z += dz + e.run * dt; if (e.z > -42 && e.z < -5) e.x += clamp(P.x - e.x, -1, 1) * dt * (.55 + Math.min(tough(), 6) * .12); const h = Math.abs(Math.sin(e.t * (e.k > 1 ? 3 : 5))); e.y = h * (e.k > 1 ? .5 : .75); if (h < .12) e.sv -= dt * 40;
      if (e.z > -40 && e.z < -14 && tough() > 0 && (e.th -= dt) < 0 && shots.length < 3) { e.th = 9; e.sv += 4; slimeAt(e.x, e.y + 1.2 * e.k, e.z, e.m.colour) }
      const w = .62 * e.k + .28 * P.s; if (over <= 0 && Math.abs(e.z) < .75 * e.k + .3 && Math.abs(e.x - P.x) < w && P.y < e.y + 2 * e.k) { if (G.strong()) squash(e, 3); else if (P.vy < 0 && P.y > e.y + .75 * e.k) { squash(e); jumpTo(keys.j ? 12.5 : 9) } else if (!e.inv) hurt() }
    }
    e.m.position.set(e.x, groundY(e.x, e.z) + e.y, e.z); e.m.hold.scale.set(e.k * (1 - e.sq * .5), e.k * (1 + e.sq), e.k * (1 - e.sq * .5)); e.m.rotation.y = clamp((P.x - e.x) * .06, -.4, .4); e.sh.position.y = .06 - e.y; e.sh.scale.setScalar(.75 * e.k); if (e.z > 2.6) { S1.remove(e.m); return false } return true;
  });
  shots = shots.filter(o => { o.z += o.vz * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vy -= o.g * dt; o.m.position.set(o.x, groundY(o.x, o.z) + o.y, o.z); let gone = o.z > NEAR || o.y < 0; if (over <= 0 && Math.abs(o.z) < .6 && Math.abs(o.x - P.x) < .62 + .2 * P.s && reachY(o.y, .1)) { hurt(); gone = true } if (gone) { S1.remove(o.m); splash(o.x, Math.max(0, o.y), o.z, o.c, 6, 3) } return !gone });
  balls = balls.filter(o => {
    let t = null, best = 2.1; for (const e of foes) if (!e.dead && e.z < o.z && e.z > o.z - 26 && Math.abs(e.x - o.x) < best) { best = Math.abs(e.x - o.x); t = e } if (king && king.st !== 'ami' && Math.abs(king.x - o.x) < 5) t ||= king;
    o.l -= dt; o.z -= 30 * dt; o.x += o.vx * dt; if (t) { o.x += clamp(t.x - o.x, -1, 1) * 7 * dt; o.y += clamp(t.y + (t.k || 1) - o.y, -1, 1) * 6 * dt } o.m.position.set(o.x, groundY(o.x, o.z) + o.y, o.z); let gone = o.l < 0;
    for (const e of foes) if (!gone && !e.dead && Math.abs(e.z - o.z) < 1 + e.k * .4 && Math.abs(e.x - o.x) < .5 + .65 * e.k && o.y < e.y + 2.3 * e.k) { squash(e); gone = true }
    const s = shots.find(s => Math.abs(s.z - o.z) < 1.2 && Math.abs(s.x - o.x) < .9 && Math.abs(s.y - o.y) < 1); if (s && !gone) { s.y = -1; gone = true; sfx.hit() }
    if (king && !gone && king.st !== 'ami' && Math.abs(king.z - o.z) < 2 && Math.abs(king.x - o.x) < 3) { bonk(1, o); gone = true }
    if (gone) { S1.remove(o.m); splash(o.x, o.y, o.z, LOOK.ball, 5, 3) } return !gone;
  });
  if (gate) stepGate(dt, dz); if (king) stepKing(dt);
  // show her
  const s = P.s; me.position.set(P.x, g0 + P.y, 0); me.scale.set(s * (1 - P.sq * .5), s * (1 + P.sq), s * (1 - P.sq * .5)); if (me.kart) { me.rotation.set(clamp(P.vy * .022, -.28, .28), clamp(-P.vx * .045, -.45, .45), 0); drive(me, dt, speed, clamp(P.vx / 9, -1, 1), P.y > .1, P.cool > .16); if (Math.random() < dt * (P.y > .1 ? 0 : 5 + speed * .4)) splash(P.x + rnd(-.25, .25), P.y + .3, 1.3, pow.turbo > 0 ? ['#ff4d6d', '#ffd23f'] : FU.c0.value.getStyle(), 1, 1.6) }
  else { me.rotation.set(-.08 - speed * .006, clamp(-P.vx * .05, -.5, .5), 0); pose(me, P.run, P.y > .1, P.cool > .16) } me.visible = !(P.inv > 0 && P.inv < 1.7 && Math.floor(time * 12) % 2) && !(over > 0 && over < .4); me.bub.visible = pow.shield > 0 || pow.big > 0; me.bub.material.color.set(pow.shield > 0 ? '#58b8ff' : '#ffe066'); me.sh.position.set(P.x, g0 + .07, 0); me.sh.scale.set(me.kart ? .8 : .5, 1, me.kart ? 1.25 : .5).multiplyScalar(s * clamp(1 - P.y * .09, .4, 1));
  if (pow.turbo > 0 && Math.random() < dt * 30) splash(P.x, P.y + rnd(.2, 1.4), .7, ['#ff4d6d', '#ffd23f'], 1, 2);
  camera();
}
let reach = 1;
function camera() {
  const tall = cam.aspect < 1; shake = Math.max(0, shake - .016); const q = G.calm ? 0 : shake * .5; cam.fov = tall ? 76 : 56; reach = tall ? .8 : 1; cam.position.set(P.x * (tall ? .62 : .5) + rnd(-q, q), (tall ? 6 : 4.5) + P.y * .22 + (P.s - 1) * 1.4 + rnd(-q, q), (tall ? 9.2 : 7.6) + (P.s - 1) * 2); cam.lookAt(P.x * (tall ? .55 : .42), 1.1 + P.y * .22, -8); cam.updateProjectionMatrix();
}
function slimeAt(x, y, z, c, r = .32) { const m = outlined(low, plain(c)); m.scale.setScalar(r); S1.add(m); const vz = 15, t = Math.abs(z) / vz, g = 5; shots.push({ m, x, y, z, vz, vx: (P.x - x) / t, vy: (1 - y + .5 * g * t * t) / t, g, c }); sfx.shoot() }
function stepGate(dt, dz) {
  const g = gate; g.z += dz; if (g.z > -30 && !g.calm) { g.calm = 1; for (const e of foes) { splash(e.x, 1, e.z, e.m.colour, 6); S1.remove(e.m) } foes = []; drop(shots); shots = []; for (const o of bits) if (o.kind === 'thorn') S1.remove(o.m); bits = bits.filter(o => o.kind !== 'thorn') } if (g.z > -22 && P.vy > 3 && !g.hop) g.go = 1; if (P.y <= 0) g.hop = 0; g.m.position.set(0, bend(g.z), g.z); g.doors.forEach((d, i) => { d.d.position.y = 1.55 + Math.sin(time * 2.4 + i * 2) * .1; const near = !d.shut && g.z > -30 && Math.abs(d.x - P.x) < 1.65; const k = (near ? 1.14 : 1) * (1 + Math.sin(time * 5 + i) * .015); if (d.shut) { d.d.scale.lerp(V(1.1, .28, 1), Math.min(1, dt * 9)); d.d.position.y = .5 } else d.d.scale.lerp(V(k, k, 1), Math.min(1, dt * 10)) });
  if (g.z < -.6) return; const d = g.doors.reduce((a, b) => Math.abs(b.x - P.x) < Math.abs(a.x - P.x) ? b : a);
  if (!d.shut && G.judge(g.q, d.v)) { G.ask(); G.gain(3); sfx.win(); splash(P.x, 1.5, -1, CONF, 24, 7); tunnels++; speed = 14; rideFrom = 'run'; G.flash(() => ride(() => G.flash(() => { stopRide(); on = 'run'; S1.remove(gate.m); gate = null; setWorld(stage + 1); drop(foes); drop(bits); drop(shots); foes = []; bits = []; shots = []; P.y = 2.5; P.vy = 0; P.inv = 2; nextAt = dist + 12; gateAt = dist + RUN + tunnels * 12; G.toast(tunnels === last() ? kingOf().name + ' arrive…' : 'Monde ' + (tunnels + 1) + ' !', 2); if (tunnels === last()) gateAt = dist + 20 }))); g.z = -400 }
  else { if (!d.shut) { d.shut = 1; d.hole.material.color.set('#8a7fb5'); d.n.material.map = tex(numArt(d.v, true)) } g.z = -21; g.go = 0; g.hop = 1; speed = 0; sfx.hit(); shake = .4; jumpTo(7); P.y = Math.max(P.y, .05); G.ask(g.q, true); splash(P.x, 1, -1, plain('#ff9ed0').color.getStyle(), 14) }
}
let tunnels = 0, rideFrom = null;
/* the king: hops, throws squishies and slime, rolls at her, then becomes a friend */
function crown() {
  const m = squishy(kingOf().shape, 2.9, kingOf().col), c = [[cyl, 0, 0, 0, .55, .3, .55, 0, 0, '#ffd23f']]; for (let i = 0; i < 7; i++) { const a = i * TAU / 7; c.push([spike, Math.sin(a) * .48, .34, Math.cos(a) * .48, .17, .5, .17, 0, 0, '#ffd23f'], [low, Math.sin(a) * .5, .02, Math.cos(a) * .5, .09, .09, .09, 0, 0, i % 2 ? '#ff4d6d' : '#35c4ea']) } const k = outlined(merge(c), gloss); k.position.y = { rond: 2.05, chat: 2.15, beurre: 1.5, etoile: 2.1, champi: 1.9, goutte: 2.2 }[kingOf().shape] || 1.85; m.hold.add(k); const sh = shadow(); m.add(sh); S1.add(m);
  king = { m, sh, x: 0, y: 0, z: -80, k: 2.4, hp: kingOf().hp, max: kingOf().hp, st: 'in', t: 0, n: 0, sq: 0, sv: 0, inv: 0 }; G.toast(kingOf().name + ' !', 2.2); sfx.roar(); G.boss(kingOf().name, 1, kingOf().col[1]);
}
function bonk(n) { const b = king; if (b.inv > 0 || b.st === 'ami') return; b.hp -= n; b.inv = n > 1 ? .6 : .12; b.sv -= n > 1 ? 7 : 3; n > 1 ? sfx.stomp() : sfx.hit(); splash(b.x, b.y + 3, b.z + 2, kingOf().col[1], n > 1 ? 20 : 7); G.boss(kingOf().name, b.hp / b.max, kingOf().col[1]); if (b.hp <= 0) { b.st = 'ami'; b.t = 0; b.m.face.material = FACES.happy; finished = true; G.boss(); sfx.win(); G.toast(kingOf().name + (kingOf().amie ? ' est ton amie !' : ' est ton ami !'), 3.5); for (const e of foes) if (!e.dead) e.dead = .4; drop(shots); shots = [] } }
function stepKing(dt) {
  const b = king, hard = b.hp < b.max / 2; b.t += dt; b.inv = Math.max(0, b.inv - dt); const go = s => { b.st = s; b.t = 0; b.n = 0 }, to = (z, k) => b.z += (z - b.z) * Math.min(1, dt * k); b.sv += (-120 * b.sq - 8 * b.sv) * dt; b.sq = clamp(b.sq + b.sv * dt, -.6, .35);
  if (b.st === 'in') { to(-22, 1.6); if (b.t > 2.2) go('hop') }
  else if (b.st === 'hop') { to(-22, 2); b.x += clamp(Math.sin(b.t * .9) * 3.6 - b.x, -1, 1) * 4 * dt; b.y = Math.abs(Math.sin(b.t * 3)) * 1.1; if (b.t > (b.n + 1) * (hard ? 1 : 1.35)) { b.n++; b.sv += 4; if (b.n % 3 === 0) { const e = foe(b.x, b.z + 3); e.run = 6; e.y = 1 } else slimeAt(b.x, 3, b.z + 2, '#c08cff', .42) } if (b.t > (hard ? 5.2 : 6.6)) go('vise') }
  else if (b.st === 'vise') { b.y = 0; b.x += clamp(P.x - b.x, -1, 1) * 5 * dt; b.sq = .06 * Math.sin(time * 40); if (b.t > 1.1) { go('roule'); b.tx = b.x; sfx.roar() } }
  else if (b.st === 'roule') { b.z += 23 * dt; b.m.hold.rotation.x = b.t * 9; if (b.z > -1.6 && b.z < 1.8 && Math.abs(b.x - P.x) < 2.2 && P.y < 4.2) { if (P.vy < 0 && P.y > 2.4) { bonk(4); jumpTo(13) } else if (G.strong()) { bonk(3) } else hurt() } if (b.z > 9) { b.z = -70; b.m.hold.rotation.x = 0; go('in') } }
  else { to(-7.5, 1.6); b.x += -b.x * dt * 2; b.y = Math.abs(Math.sin(b.t * 4)) * .8; if (Math.random() < dt * 9) splash(rnd(-4, 4), rnd(2, 5), rnd(-9, -3), CONF, 5, 5); if (b.t > 4.6 && G.playing) { G.won(); G.done() } }
  b.m.position.set(b.x, groundY(b.x, b.z) + b.y, b.z); b.m.hold.scale.set(2.9 * (1 - b.sq * .5), 2.9 * (1 + b.sq), 2.9 * (1 - b.sq * .5)); b.sh.position.y = .08 - b.y; b.sh.scale.setScalar(2.4); b.m.face.material = b.st === 'ami' ? FACES.happy : b.inv > .1 ? FACES.ko : FACES.angry;
}

/* ---------- scene 2: the squishy tunnel ---------- */
const S2 = new T.Scene(), TR = 3.6; S2.add(new T.HemisphereLight('#ffffff', '#d8a0ff', 2.6), (() => { const l = new T.DirectionalLight('#ffffff', 1.4); l.position.set(0, 4, 8); return l })());
const TU = { t: { value: 0 }, off: { value: 0 }, bx: { value: 0 }, by: { value: 0 }, c0: { value: col('#fff') }, c1: { value: col('#fff') }, c2: { value: col('#fff') }, ink: { value: col(INK) }, end: { value: 0 } };
const tube = new T.Mesh(new T.CylinderGeometry(TR, TR, 110, 40, 90, true).rotateX(Math.PI / 2).translate(0, 0, -45), new T.ShaderMaterial({ side: T.BackSide, uniforms: TU,
  vertexShader: `uniform float t,off,bx,by;varying vec3 vp;varying float d;varying vec2 q;void main(){vec3 p=position;q=p.xy;d=-p.z;float w=p.z-off;float a=atan(p.x,-p.y);float r=1.+.05*sin(w*1.5+t*2.)+.05*sin(a*3.+w*.4+t);p.xy*=r;p.x+=bx*d*d*.0012;p.y+=by*d*d*.0012;vp=vec3(p.xy,w);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader: `uniform float t,end;uniform vec3 c0,c1,c2,ink;varying vec3 vp;varying float d;varying vec2 q;void main(){float a=atan(q.x,-q.y);float w=vp.z+sin(a*4.+t*1.5)*.45+sin(a*7.)*.2,k=fract(w/9.);vec3 c=k<.333?c0:k<.666?c1:c2;float e=min(min(abs(k),abs(k-.333)),min(abs(k-.666),abs(k-1.)))*9.;c=mix(ink,c,smoothstep(.09,.17,e));c+=.32*(1.-smoothstep(.0,.09,abs(fract(w/3.)-.24)))*step(.17,e)*(.5+.5*sin(a*2.+1.));c*=.72+.4*smoothstep(-1.2,1.,cos(a*1.+.6)*-1.+.4)+.1;c=mix(c,mix(ink*.7,vec3(1.,.98,.86),end),smoothstep(26.,88.,d));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` })); tube.frustumCulled = false; S2.add(tube);
let on = null, Rr = null, me2 = null;
function ride(back) {
  stopRide(); on = 'ride'; const c = G.COLS.slice().sort(() => Math.random() - .5); TU.c0.value.set(c[0][0]); TU.c1.value.set(c[1][1]); TU.c2.value.set(c[2][0]); aim = null; G.ask();
  me2 = driver(); me2.bub.visible = false; if (me2.kart) { me2.scale.setScalar(.92) } me2.legs[0].rotation.set(1.5, 0, -.15); me2.legs[1].rotation.set(1.5, 0, .15); me2.legs.forEach(l => { l.position.y = .62; l.position.z = -.1 }); me2.arms[0].rotation.z = -2.2; me2.arms[1].rotation.z = 2.2; const w = new T.Group(); w.add(me2); me2.position.y = me2.kart ? -.1 : -.32; S2.add(w);
  Rr = { back, t: 0, a: 0, va: 0, off: 0, w, things: [], n: 0, end: false }; let a = 0;
  for (let i = 0; i < 26; i++) { a += rnd(-.42, .42); a = clamp(a, -1.5, 1.5); if (i % 7 === 5) { const m = squishy(G.pick(), .8); m.face.material = FACES.happy; S2.add(m); Rr.things.push({ m, z: -24 - i * 6.4, a: -a * .9 + (a > 0 ? -.8 : .8), pal: 1, t: rnd(0, 6) }) } const m = star3(); m.scale.setScalar(1.35); S2.add(m); Rr.things.push({ m, z: -20 - i * 6.4, a }) }
}
function stopRide() { if (!Rr) return; for (const o of Rr.things) S2.remove(o.m); S2.remove(Rr.w); Rr = null }
function stepRide(dt) {
  const r = Rr; if (!r) return; r.t += dt; const v = 25, dz = v * dt; r.off += dz; TU.t.value = time; TU.off.value = r.off; const bx = TU.bx.value = Math.sin(r.t * .75) * 2.2, by = TU.by.value = Math.sin(r.t * .53 + 1) * 1.7; TU.end.value = clamp((r.t - 5.6) / 1.4, 0, 1);
  let w = (keys.r - keys.l) * 2.6; if (aim !== null) w = clamp(((aim - .5) * 3.6 - r.a) * 8, -5, 5); r.va = lerp(r.va, w, Math.min(1, dt * 9)); r.a = clamp(r.a + r.va * dt, -1.75, 1.75);
  const put = (m, a, q, z) => { const d = -z; m.position.set(Math.sin(a) * q + (d > 0 ? bx * d * d * .0012 : 0), -Math.cos(a) * q + (d > 0 ? by * d * d * .0012 : 0), z) };
  put(r.w, r.a, TR - .3 + Math.sin(time * 9) * .05, 0); r.w.rotation.set(0, 0, r.a); if (me2.kart) { me2.rotation.set(0, clamp(-r.va * .1, -.35, .35), 0); drive(me2, dt, 25, clamp(r.va / 4, -1, 1), false, false); me2.arms[0].rotation.set(-.3, 0, -2.4); me2.arms[1].rotation.set(-.3, 0, 2.4) } else me2.rotation.set(.35, clamp(-r.va * .12, -.4, .4), -r.va * .06);
  r.things = r.things.filter(o => { o.z += dz; put(o.m, o.a, TR - (o.pal ? .2 : .85), o.z); if (o.pal) { o.t += dt; o.m.rotation.set(0, 0, o.a); o.m.hold.scale.y = .8 * (1 + Math.sin(o.t * 9) * .12) } else o.m.rotation.set(0, time * 3, o.a);
    const near = Math.abs(o.z) < 1 && Math.abs(o.a - r.a) < (pow.magnet > 0 ? 3 : o.pal ? .34 : .36); if (near && !o.got) { o.got = 1; if (o.pal) { sfx.boing(); G.gain(2); o.m.hold.scale.y = .3; r.va *= -1 } else { G.gain(); sfx.star(); S2.remove(o.m); return false } } if (o.z > 7) { S2.remove(o.m); return false } return true });
  if (r.t > 7.2 && !r.end) { r.end = true; r.back() }
  const tall = cam.aspect < 1; cam.fov = tall ? 84 : 66; cam.position.set(Math.sin(r.a) * .9, .25 - Math.cos(r.a) * .35, tall ? 7 : 6); cam.up.set(0, 1, 0); cam.lookAt(bx * .35 + Math.sin(r.a) * .5, by * .35 - 1.7, -8); cam.rotation.z = -r.a * .16; cam.updateProjectionMatrix();
}

/* ---------- the outside ---------- */
let base = 1;
const api = {
  get on() { return on }, start(o) { cfg = o || {}; tunnels = 0; start() },
  ride(back) { if (!G.level.d3) cfg = {}; ride(back) }, stop() { if (on) { stopRide(); if (P) clear(); on = null; G.ask(); G.boss() } },
  aim(x) { aim = x },
  world(w) { setWorld(w) },
  resize(q = 2) { const w = innerWidth, h = innerHeight; if (!w || !h) return; base = Math.min(devicePixelRatio || 1, q, 1.5); R.setPixelRatio(base); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() },
  step(dt) { time += dt; pokes.a *= 1 - Math.min(1, dt * 5); if (on === 'ride') { stepRide(dt); return } if (on !== 'run') return; stepRun(dt); FU.t.value = time; FU.off.value = dist; FU.pk.value.set(P.x, pokes.a + (P.y < .1 ? .1 : 0));
    for (let i = 0; i < MAXP; i++) { const p = ps[i]; if (p.l > 0) { p.l -= dt; p.vy -= 16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt } const s = p.l > 0 ? p.r * Math.min(1, p.l * 3) : 0; M4.makeScale(s, s, s).setPosition(p.x, p.y, p.z); puff.setMatrixAt(i, M4) } puff.instanceMatrix.needsUpdate = true },
  draw() { if (on) R.render(on === 'ride' ? S2 : S1, cam) },
  get info() { return { P, foes, bits, shots, gate, king, dist, world, stage, tunnels, speed, over, Rr, calls: R.info.render.calls, tris: R.info.render.triangles } }, gateNow() { gateAt = dist; nextAt = dist + 500 }, setTunnels(n) { tunnels = n }
};
return api;
};
