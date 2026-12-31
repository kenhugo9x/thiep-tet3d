// Thế giới 3D: một cú máy liền mạch từ tranh Đông Hồ tới đêm hội đình làng.
// Mọi chuyển động đều là hàm của thời gian t, nên tua tới đâu cũng ra đúng hình đó.
import * as T from './lib/three.module.js';
export const DUR = 36;

let seed = 7; const R = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647 };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) }, mix = (a, b, k) => a + (b - a) * k;
const { sin, cos, PI, abs, floor } = Math;
// Nội suy mượt qua các mốc [t, giá trị...], không vọt quá mốc
function sp(K, t, j = 1) {
  if (t <= K[0][0]) return K[0][j]; const n = K.length - 1; if (t >= K[n][0]) return K[n][j];
  let i = 0; while (K[i + 1][0] < t) i++;
  const d = k => (K[k + 1][j] - K[k][j]) / (K[k + 1][0] - K[k][0]);
  const tan = k => { if (k <= 0 || k >= n) return 0; const a = d(k - 1), b = d(k); return a * b <= 0 ? 0 : 2 * a * b / (a + b) };
  const h = K[i + 1][0] - K[i][0], s = (t - K[i][0]) / h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * K[i][j] + (s3 - 2 * s2 + s) * h * tan(i) + (3 * s2 - 2 * s3) * K[i + 1][j] + (s3 - s2) * h * tan(i + 1);
}
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c }
function tex(c) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t }
const mats = {};
const M = (c, o = {}) => { const k = c + JSON.stringify(o); return mats[k] ||= new T.MeshStandardMaterial({ color: c, roughness: .62, ...o }) };
const G = {
  ball: new T.SphereGeometry(1, 24, 16), low: new T.SphereGeometry(1, 10, 8), box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 20),
  cone: new T.ConeGeometry(1, 1, 20), plane: new T.PlaneGeometry(1, 1), cap: new T.CapsuleGeometry(1, 1, 6, 14), taper: new T.CylinderGeometry(.72, 1, 1, 7),
};
function add(p, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
  const m = new T.Mesh(typeof geo === 'string' ? G[geo] : geo, typeof mat === 'string' ? M(mat) : mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; p.add(m); return m;
}
const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g };
const O = new T.Object3D(), UP = new T.Vector3(0, 1, 0);
function inst(p, geo, mat, list) { // list: [x,y,z,sx,sy,sz,rx,ry,rz] hoặc Matrix4
  const m = new T.InstancedMesh(typeof geo === 'string' ? G[geo] : geo, typeof mat === 'string' ? M(mat) : mat, list.length);
  list.forEach((a, i) => { if (a.isMatrix4) return m.setMatrixAt(i, a); O.position.set(a[0], a[1], a[2]); O.scale.set(a[3], a[4], a[5]); O.rotation.set(a[6] || 0, a[7] || 0, a[8] || 0); O.updateMatrix(); m.setMatrixAt(i, O.matrix) });
  m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; p.add(m); return m;
}
const stick = (a, b, r) => { const d = b.clone().sub(a), q = new T.Quaternion().setFromUnitVectors(UP, d.clone().normalize()); return new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), q, new T.Vector3(r, d.length(), r)) };

/* ---------- mái cong ---------- */
const tileTex = c => { const t = tex(canvas(64, 64, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); const a = g.createLinearGradient(0, 0, w, 0); a.addColorStop(0, '#0008'); a.addColorStop(.35, '#0000'); a.addColorStop(.6, '#fff3'); a.addColorStop(1, '#0008'); g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = '#0003'; g.fillRect(0, 56, w, 8) })); t.wrapS = t.wrapT = T.RepeatWrapping; return t };
function roof(p, w, d, h, color, y, lift = .32) {
  const pos = [], uv = [], idx = [], nu = 24, nv = 8, rw = w * .5;
  for (let s = 0; s < 4; s++) {
    const o = pos.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu * 2 - 1, v = j / nv, W = mix(rw, w, v), D = d * v;
      const x = s < 2 ? u * W * (s ? -1 : 1) : (s == 2 ? W : -W), z = s < 2 ? (s ? -D : D) : -u * D * (s == 2 ? 1 : -1);
      pos.push(x, h * (1 - v) ** 1.55 + h * lift * abs(u) ** 5 * v ** 3, z); uv.push(u * (s < 2 ? W : D) * 2.6, -v * d * 1.6);
      if (i < nu && j < nv) { const a = o + j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, b, b + 1, a + 1) }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = add(p, g, new T.MeshStandardMaterial({ map: tileTex(color), roughness: .75, side: T.DoubleSide }), 0, y, 0);
  add(p, 'box', '#f0c65a', 0, y + h + .04, 0, rw * 2 + .2, .16, .16);
  for (const s of [-1, 1]) { add(p, new T.TorusGeometry(.22, .08, 8, 16, 4.2), '#f0c65a', s * rw, y + h + .24, 0, 1, 1, 1, 0, s > 0 ? PI : 0, .6) }
  return m;
}

/* ---------- nhân vật ---------- */
function person(p, x, z, { robe = '#8d2230', trim = '#f3d9a0', skin = '#efc39a', hat = 'khan', hair = '#2a1a16', s = 1, ry = 0 } = {}) {
  const g = grp(p, x, 0, z); g.scale.setScalar(s); g.rotation.y = ry;
  add(g, new T.LatheGeometry([[0, 0], [.52, 0], [.5, .1], [.36, .7], [.27, 1.15], [.1, 1.3], [0, 1.3]].map(a => new T.Vector2(...a)), 24), robe);
  add(g, 'box', trim, 0, .72, .36, .07, .95, .04, -.27);
  const h = grp(g, 0, 1.62, 0); add(h, 'ball', skin, 0, 0, 0, .36);
  for (const k of [-1, 1]) { add(h, 'low', '#1c1210', k * .13, .02, .33, .04, .055, .03); add(h, 'low', '#e98873', k * .21, -.09, .28, .06, .04, .03) }
  add(h, new T.TorusGeometry(.08, .018, 6, 12, PI), '#8a2f22', 0, -.09, .335, 1, 1, 1, 0, 0, PI);
  if (hat == 'khan') { add(h, new T.TorusGeometry(.27, .1, 10, 24), robe, 0, .2, -.02, 1, 1, 1.3, PI / 2 - .15); add(h, 'ball', hair, 0, .13, -.05, .33, .27, .33) }
  else if (hat == 'non') { add(h, 'ball', hair, 0, .04, -.07, .37, .36, .35); add(h, 'cone', '#ecd59a', 0, .42, 0, .72, .46, .72) }
  else { add(h, 'ball', hair, 0, .12, -.07, .36, .3, .34); if (hat == 'chom') for (const k of [-1, 1]) add(h, 'low', hair, k * .28, .3, 0, .13) }
  const arm = k => { const a = grp(g, k * .27, 1.12, 0); add(a, 'cap', robe, 0, -.24, 0, .1, .24, .1); add(a, 'low', skin, 0, -.55, 0, .1); return a };
  g.R = arm(1); g.L = arm(-1); g.head = h; return g;
}
function goat(p) { // chú dê tò he
  const g = grp(p), b = grp(g, 0, .95, 0), W = M('#fff7ea', { roughness: .42 }), red = M('#d2232a', { roughness: .4 }), gold = M('#f7c237', { roughness: .3, metalness: .25 }), dark = M('#231815', { roughness: .3 });
  add(b, 'cap', W, 0, 0, 0, .43, .5, .43, 0, 0, PI / 2); add(b, 'ball', W, .42, .06, 0, .42, .46, .42); add(b, 'ball', W, -.45, .03, 0, .43, .44, .43);
  add(b, 'cyl', red, -.03, .02, 0, .475, .62, .475, 0, 0, PI / 2); for (const k of [-1, 1]) add(b, new T.TorusGeometry(.475, .035, 8, 32), gold, -.03 + k * .31, .02, 0, 1, 1, 1, 0, PI / 2);
  for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; add(b, 'low', gold, -.03 + cos(a) * .12, .06 + sin(a) * .12, k * .47, .05, .05, .025) }
  const neck = grp(b, .58, .22, 0); add(neck, 'cap', W, .13, .22, 0, .22, .42, .22, 0, 0, -.5);
  add(neck, new T.TorusGeometry(.25, .05, 8, 24), red, .12, .16, 0, 1, 1, 1, PI / 2, .45); add(neck, 'ball', gold, .34, .02, 0, .11);
  const h = grp(neck, .36, .62, 0); add(h, 'ball', W, 0, .02, 0, .33, .32, .3); add(h, 'cap', W, .24, -.09, 0, .175, .17, .185, 0, 0, PI / 2 - .25);
  add(h, 'ball', '#f3a79a', .47, -.1, 0, .06, .07, .1); add(h, 'cone', W, .22, -.36, 0, .09, .3, .08, PI, 0, .25);
  const ears = [];
  for (const k of [-1, 1]) {
    add(h, 'ball', dark, .19, .09, k * .235, .07, .085, .045); add(h, 'low', '#ffffff', .215, .125, k * .27, .024); add(h, 'low', '#f49a8c', .2, -.05, k * .25, .065, .045, .03);
    const e = grp(h, -.06, .13, k * .26); add(e, 'ball', W, 0, -.02, k * .17, .1, .055, .2); add(e, 'ball', '#f3a79a', .025, 0, k * .17, .065, .045, .14); ears.push(e);
    const c = new T.CatmullRomCurve3([[0, .26, .11], [-.04, .48, .16], [-.17, .64, .22], [-.34, .68, .28]].map(a => new T.Vector3(a[0], a[1], a[2] * k)));
    add(h, new T.TubeGeometry(c, 14, .055, 8), M('#b8752d', { roughness: .5 })); add(h, 'low', M('#b8752d', { roughness: .5 }), -.34, .68, .28 * k, .055);
  }
  const tail = grp(b, -.85, .2, 0); add(tail, 'cone', W, -.05, .12, 0, .11, .34, .1, 0, 0, .5);
  const legs = [[.45, .2], [.45, -.2], [-.45, .2], [-.45, -.2]].map(([x, z]) => { const l = grp(b, x, -.25, z); add(l, 'cap', W, 0, -.22, 0, .125, .26, .125); add(l, 'cyl', red, 0, -.6, 0, .135, .16, .135); return l });
  Object.assign(g, { b, neck, h, ears, tail, legs }); return g;
}

/* ---------- tranh Đông Hồ vẽ tay bằng canvas ---------- */
const PW = 720, PH = 900;
function goat2D(g, mode) { // nhìn nghiêng, quay phải, tâm (0,0)
  const f = (c, fn) => { g.beginPath(); fn(); if (mode != 'line') { g.fillStyle = mode == 'ghost' ? '#e6d3a4' : c; g.fill() } if (mode != 'ghost') g.stroke() };
  g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#241a17';
  for (const x of [-105, -60, 60, 100]) { f('#fffaf0', () => g.roundRect(x - 15, 40, 30, 128, 10)); f('#c9252b', () => g.roundRect(x - 17, 142, 34, 28, 8)) }
  f('#fffaf0', () => { g.moveTo(-140, -30); g.quadraticCurveTo(-190, -80, -165, -95); g.quadraticCurveTo(-140, -80, -120, -50) });
  f('#fffaf0', () => { g.moveTo(-135, -20); g.bezierCurveTo(-130, -90, 40, -75, 80, -85); g.lineTo(130, -190); g.quadraticCurveTo(185, -190, 172, -110); g.bezierCurveTo(165, -20, 150, 75, 90, 78); g.lineTo(-90, 78); g.bezierCurveTo(-140, 75, -145, 20, -135, -20) });
  f('#c9252b', () => { g.moveTo(-65, -68); g.lineTo(38, -76); g.quadraticCurveTo(62, 0, 40, 60); g.lineTo(-62, 60); g.quadraticCurveTo(-88, 0, -65, -68) });
  f('#e9b02f', () => g.arc(-12, -8, 26, 0, 7));
  f('#b8752d', () => { g.moveTo(128, -205); g.bezierCurveTo(120, -260, 85, -285, 45, -275); g.bezierCurveTo(80, -262, 92, -235, 98, -195) });
  f('#fffaf0', () => { g.moveTo(100, -205); g.bezierCurveTo(140, -235, 180, -215, 232, -160); g.quadraticCurveTo(240, -135, 210, -132); g.lineTo(190, -98); g.lineTo(178, -130); g.bezierCurveTo(130, -120, 95, -150, 100, -205) });
  f('#fffaf0', () => { g.moveTo(112, -190); g.quadraticCurveTo(50, -205, 42, -168); g.quadraticCurveTo(80, -150, 116, -168) });
  if (mode != 'ghost') { g.fillStyle = '#241a17'; g.beginPath(); g.arc(162, -178, 9, 0, 7); g.fill() }
}
function art(mode) {
  return canvas(PW, PH, (g, w, h) => {
    const L = mode == 'line', st = (c, fn) => { g.beginPath(); fn(); if (!L) { g.fillStyle = c; g.fill() } g.stroke() };
    g.fillStyle = '#f4e4bb'; g.fillRect(0, 0, w, h); seed = 11; for (let i = 0; i < 900; i++) { g.fillStyle = i % 3 ? '#fffbe9aa' : '#d9c28866'; g.fillRect(R(0, w), R(0, h), R(2, 9), 2) }
    g.strokeStyle = '#241a17'; g.lineWidth = 6; g.lineJoin = 'round';
    st('#d6322c', () => g.arc(545, 205, 66, 0, 7));
    st('#8fb08a', () => { g.moveTo(45, 520); g.quadraticCurveTo(150, 330, 260, 470); g.quadraticCurveTo(400, 300, 520, 460); g.quadraticCurveTo(610, 380, 675, 500); g.lineTo(675, 690); g.lineTo(45, 690) });
    st('#e2b13c', () => { g.moveTo(45, 690); g.quadraticCurveTo(360, 640, 675, 700); g.lineTo(675, 855); g.lineTo(45, 855); g.closePath() });
    for (const [x, k] of [[95, 0], [140, 40]]) { for (let y = 640; y > 190 + k; y -= 78) st('#4d8b4a', () => g.roundRect(x - 9, y, 18, 72, 5)); for (let i = 0; i < 7; i++) { const y = 210 + k + i * 52, s = i % 2 ? 1 : -1; st('#3f7d42', () => { g.moveTo(x, y); g.quadraticCurveTo(x + s * 40, y - 22, x + s * 72 * (x < 100 && s < 0 ? .5 : 1), y + 22); g.quadraticCurveTo(x + s * 30, y + 16, x, y) }) } }
    for (const [x, y] of [[250, 800], [560, 790], [470, 825]]) for (const a of [-.5, 0, .5]) st('#5c9550', () => { g.moveTo(x - 6, y); g.quadraticCurveTo(x + a * 30, y - 30, x + a * 70, y - 55); g.quadraticCurveTo(x + a * 50, y - 20, x + 8, y) });
    g.save(); g.translate(375, 620); goat2D(g, mode); g.restore();
    g.strokeStyle = '#b01f25'; g.lineWidth = 44; g.strokeRect(22, 22, w - 44, h - 44); g.strokeStyle = '#e9b02f'; g.lineWidth = 5; g.strokeRect(52, 52, w - 104, h - 104);
    g.fillStyle = '#b01f25'; g.font = '700 66px Charm, serif'; g.textAlign = 'center'; g.fillText('Đinh Mùi', 330, 145);
  });
}
const BR = []; for (let i = 0; i <= 14; i++) BR.push([i % 2 ? PW + 20 : -20, 60 + i * (PH - 80) / 14]);
const brushAt = k => { const f = cl(k) * 14, i = Math.min(13, floor(f)), a = f - i; return [mix(BR[i][0], BR[i + 1][0], a), mix(BR[i][1], BR[i + 1][1], a)] };

/* ---------- cây hoa ---------- */
function tree(p, x, z, s, blossom, sd) {
  const g = grp(p, x, 0, z); g.scale.setScalar(s); seed = sd; const w = [], f = [];
  (function br(a, dir, len, r, n) {
    const b = a.clone().addScaledVector(dir, len); w.push(stick(a, b, r));
    if (n < 3) for (let i = 0; i < (n < 1 ? 32 : 13); i++) { const q = a.clone().lerp(b, R(.15, 1.05)); f.push([q.x + R(-.2, .2), q.y + R(-.2, .2), q.z + R(-.2, .2), R(.055, .1), R(.045, .08), R(.055, .1), R(0, 3), R(0, 3), 0]) }
    if (n) for (let i = 0; i < (n > 3 ? 4 : 3); i++) { const d = dir.clone().add(new T.Vector3(R(-.95, .95), R(-.05, .6), R(-.8, .8))).normalize(); br(a.clone().lerp(b, i ? R(.6, 1) : 1), d, len * R(.62, .82), r * .62, n - 1) }
  })(new T.Vector3(), new T.Vector3(.12, 1, 0).normalize(), 1.35, .17, 4);
  inst(g, 'taper', '#5b3a2c', w); const m = inst(g, 'low', blossom, f); m.receiveShadow = false; return g;
}
function lantern(p, x, y, z, s = .3) {
  const g = grp(p, x, y, z), m = add(g, 'ball', M('#e02b22', { emissive: '#ff3a14', emissiveIntensity: .55 }), 0, 0, 0, s, s * .85, s); m.castShadow = false;
  for (const k of [-1, 1]) add(g, 'cyl', '#f7c237', 0, k * s * .84, 0, s * .45, s * .16, s * .45); add(g, 'cyl', '#f7c237', 0, -s * 1.5, 0, s * .1, s * 1.1, s * .1); return g;
}
function lanternLine(p, a, b, n, out) { const pts = []; for (let i = 0; i <= 16; i++) { const k = i / 16; pts.push(new T.Vector3(mix(a[0], b[0], k), mix(a[1], b[1], k) - sin(k * PI) * .7, mix(a[2], b[2], k))) } const c = new T.CatmullRomCurve3(pts); add(p, new T.TubeGeometry(c, 24, .02, 5), '#6b3a22'); for (let i = 0; i < n; i++) { const q = c.getPoint((i + .5) / n); out.push(lantern(p, q.x, q.y - .42, q.z)) } }
function bamboo(p, x, z, n, sd) { seed = sd; const w = [], l = []; for (let i = 0; i < n; i++) { const a = new T.Vector3(x + R(-1, 1), 0, z + R(-.6, .6)), lean = R(-.12, .12); let q = a; for (let j = 0; j < 8; j++) { const b = q.clone().add(new T.Vector3(lean * j * .35, .85, 0)); w.push(stick(q, b.clone().add(new T.Vector3(0, -.04, 0)), .08)); if (j > 2) for (let k = 0; k < 6; k++) l.push([b.x + R(-.5, .5), b.y + R(-.3, .3), b.z + R(-.4, .4), .34, .035, .08, R(-1, 1), R(0, 6), R(-.7, .2)]); q = b } } inst(p, 'cyl', '#6f9f4c', w); inst(p, 'low', '#4c8a41', l) }

export const SKYS = { vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b;uniform float n;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}void main(){vec3 c=mix(a,b,smoothstep(0.,.5,p.y));vec2 g=p.xy*90.;vec2 f=fract(g)-.5;float s=step(.965,h(floor(g)))*smoothstep(.16,.0,length(f));gl_FragColor=vec4(c+s*n*smoothstep(.08,.3,p.y),1.);\n#include <colorspace_fragment>\n}' };
export const FIRES = { vertexShader: 'attribute vec3 d,c;attribute float s;uniform float t,px;varying vec3 v;varying float a;void main(){float k=t-s;float life=2.1;vec3 p=position;if(k<0.){float u=1.+k/.9;p.y=mix(1.,position.y,1.-pow(1.-clamp(u,0.,1.),2.));p+=d*.012;a=(k>-.9)?.5:0.;}else{p+=d*(1.-exp(-k*2.2))*.95;p.y-=k*k*.75;a=k<life?pow(1.-k/life,1.3)*(.7+.3*sin(t*40.+d.x*50.)):0.;}v=c;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=a>0.?projectionMatrix*m:vec4(9.,9.,9.,1.);gl_PointSize=px*(k<0.?190.:430.)/-m.z;}', fragmentShader: 'varying vec3 v;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;float g=pow(max(0.,1.-r),2.2);float q=exp(-r*r*9.)*1.5+g*.4;gl_FragColor=vec4(mix(v*1.5,vec3(1.),exp(-r*r*40.)*.7)*q*a*1.5,q*a);}' };
export { T, M, G, O, UP, add, grp, inst, stick, roof, person, goat, tree, lantern, lanternLine, bamboo, canvas, tex, tileTex, sp, cl, ss, mix, R, mats };
export const reseed = s => { seed = s };
/* ================= dựng cảnh ================= */
export function gfx() {
  const cv = document.createElement('canvas'), r = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; return { cv, r };
}
export function createWorld({ cv, r } = gfx()) {
  const S = new T.Scene(), cam = new T.PerspectiveCamera(42, 9 / 16, .1, 220); S.fog = new T.Fog('#fff', 26, 90);
  const hemi = new T.HemisphereLight('#fff', '#b98a55', 1.5), sun = new T.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 11, bottom: -6, near: 1, far: 50 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; S.add(hemi, sun, sun.target);

  // trời, núi, đất
  const skyM = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, n: { value: 0 } }, ...SKYS });
  const sky = new T.Mesh(new T.SphereGeometry(150, 32, 16), skyM); sky.frustumCulled = false; sky.renderOrder = -9; S.add(sky);
  const disc = new T.Mesh(new T.CircleGeometry(4.4, 48), new T.MeshBasicMaterial({ color: '#e2402f', fog: false, transparent: true })); S.add(disc);
  const hills = [['#8fb79a', -34, 6, 3], ['#b4cfb8', -48, 11, 9], ['#d3dfd0', -64, 17, 21]].map(([c, z, h, sd]) => { seed = sd; const s = new T.Shape(); s.moveTo(-50, -3); let x = -50; s.lineTo(x, h * .4); while (x < 130) { const w = R(9, 17), t = h * R(.55, 1); s.bezierCurveTo(x + w * .3, t * 1.25, x + w * .7, t * 1.25, x + w, h * R(.2, .4)); x += w } s.lineTo(x, -3); const m = new T.Mesh(new T.ShapeGeometry(s, 16), new T.MeshBasicMaterial({ color: c, fog: false })); m.position.z = z; m.base = new T.Color(c); S.add(m); return m });
  const ground = add(S, 'plane', M('#8fb257', { roughness: 1 }), 30, 0, -10, 220, 90, 1, -PI / 2); ground.castShadow = false;
  const path = add(S, 'plane', M('#d9b47a', { roughness: 1 }), 30, .012, .8, 120, 3.6, 1, -PI / 2); path.castShadow = false;
  seed = 5; const tuft = []; for (let i = 0; i < 420; i++) { const z = R() < .25 ? R(2.8, 6) : R(-22, -1.6), x = R(-8, 76); if (x > 36.5 && x < 51.5 && z > -10) continue; tuft.push([x, .16, z, .07, R(.3, .6), .07, R(-.25, .25), 0, R(-.25, .25)]) } inst(S, new T.ConeGeometry(1, 1, 5), '#6d9a45', tuft);
  const cloudM = new T.MeshBasicMaterial({ color: '#fffaf0', fog: false }); seed = 23; const cl0 = []; for (let i = 0; i < 9; i++) { const x = -6 + i * 10 + R(-3, 3), y = R(11, 17); for (const [a, b, s] of [[-2, 0, .8], [-.9, .45, 1.2], [.5, .3, 1], [1.7, 0, .75], [0, -.2, 1.9]]) cl0.push([x + a, y + b, -30, s * 1.5, s * (s > 1.5 ? .32 : .75), .3]) } const clouds = inst(S, 'low', cloudM, cl0); clouds.castShadow = clouds.receiveShadow = false;

  const blossom = new T.MeshStandardMaterial({ color: '#f2587c', emissive: '#f2587c', emissiveIntensity: .18, roughness: .8 }), lan = [];
  const wood = '#7a4527', red = '#b3202a', gold = '#f0bf45';

  /* 1. Bức tranh */
  const A = grp(S, 0, 0, -1.2), full = art('full'), line = art('line'), ghost = art('ghost'), work = canvas(PW, PH, g => g.drawImage(line, 0, 0)), tmp = canvas(PW, PH, () => { }), pt = tex(work); let pState = '';
  add(A, 'box', wood, 0, 2.75, -.08, 3.95, 4.85, .12); const pic = add(A, 'plane', new T.MeshStandardMaterial({ map: pt, roughness: .95 }), 0, 2.75, 0, 3.7, 4.625, 1); pic.castShadow = false;
  for (const k of [-1, 1]) add(A, 'cyl', wood, k * 1.5, 1.2, -.35, .08, 3.4, .08, .22, 0, k * -.08); add(A, 'box', '#8f5531', 0, .28, .12, 4.3, .16, .5);
  for (const [x, c] of [[-1.55, '#c9252b'], [-.75, '#e9b02f'], [.85, '#3f7d42'], [1.6, '#241a17']]) { add(A, 'cyl', '#f3ead7', x, .48, .15, .27, .24, .27); add(A, 'cyl', M(c, { roughness: .25 }), x, .6, .15, .23, .03, .23) }
  const brush = grp(S); { const q = grp(brush); q.rotation.set(1.0, 0, -.55); add(q, 'cone', '#c9252b', 0, .13, 0, .1, .34, .1, PI); add(q, 'cyl', gold, 0, .34, 0, .1, .1, .1); add(q, 'cyl', '#a5672f', 0, 1.15, 0, .065, 1.6, .065) }
  tree(S, -4.3, -4.5, 1.15, blossom, 91); tree(S, 5.6, -5, 1.2, blossom, 45); bamboo(S, 8.6, -4.5, 6, 31);

  /* 2. Sân nhà ngày Tết */
  const B = grp(S, 16.4, 0, -5.2);
  add(B, 'box', '#dcae6c', 0, 1.35, 0, 6.2, 2.7, 3); add(B, 'box', '#8c5a37', 0, .12, .3, 7, .24, 4); for (const x of [-3, -1.05, 1.05, 3]) add(B, 'cyl', wood, x, 1.4, 1.75, .11, 2.6, .11);
  add(B, 'box', '#3b2018', 0, 1.2, 1.5, 1.6, 2.2, .06); for (const k of [-1, 1]) add(B, 'box', '#9b5a30', k * .95, 1.25, 1.75, .75, 2.15, .06, 0, k * -.9);
  const th = roof(B, 4.1, 2.9, 2.1, '#c79a4e', 2.55, 0); th.material.map.repeat.set(2.4, .6);
  const strip = s => tex(canvas(128, 1024, (g, w, h) => { g.fillStyle = '#c01f26'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f7c948'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#ffd866'; g.textAlign = 'center'; g.textBaseline = 'middle'; const a = s.split(' '); g.font = '700 50px Charm, serif'; a.forEach((c, i) => g.fillText(c, w / 2, 80 + i * (h - 160) / (a.length - 1))) }));
  ['Cây nêu tràng pháo bánh chưng xanh', 'Thịt mỡ dưa hành câu đối đỏ'].forEach((s, i) => add(B, 'plane', new T.MeshStandardMaterial({ map: strip(s), roughness: .8, emissive: '#c01f26', emissiveIntensity: .1 }), i ? 2.05 : -2.05, 1.52, 1.95, .46, 2.35, 1));
  lan.push(lantern(B, -1.05, 2.25, 2.3, .28), lantern(B, 1.05, 2.25, 2.3, .28));
  tree(S, 13.3, -2.5, 1.2, blossom, 17); tree(S, 20.5, -3, 1.3, blossom, 67);
  const neu = grp(S, 18.55, 0, -1.7); neu.scale.setScalar(.86); { const pts = [[0, 0, 0], [0, 3, 0], [.05, 6, 0], [-.25, 7.6, 0], [-1.0, 8.3, 0], [-1.6, 8.05, 0]].map(a => new T.Vector3(...a)); add(neu, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .07, 8), '#7fae4d'); for (let i = 1; i < 9; i++) add(neu, 'cyl', '#5d8b38', 0, i * .7, 0, .085, .05, .085); add(neu, new T.TorusGeometry(.5, .04, 8, 28), gold, 0, 6.2, 0, 1, 1, 1, PI / 2); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; add(neu, 'box', i % 2 ? red : gold, cos(a) * .5, 5.85, sin(a) * .5, .09, .5, .02, 0, -a) } }
  const neuL = grp(neu, -1.6, 8.05, 0); lan.push(lantern(neuL, 0, -.6, 0, .3)); add(neuL, 'box', red, 0, -1.75, 0, .3, 1.1, .03);
  const ongdo = person(S, 14.75, -1.55, { robe: '#23314f', ry: .35 }); add(ongdo.head, 'cone', '#f4f1ea', 0, -.42, .22, .12, .42, .08, PI);
  { const d = grp(S, 15, 0, -.72); d.rotation.y = .35; add(d, 'box', wood, 0, .62, 0, 1.4, .09, .62); for (const x of [-.6, .6]) for (const z of [-.24, .24]) add(d, 'box', wood, x, .3, z, .08, .6, .08); add(d, 'box', '#d2232a', .1, .68, 0, .85, .02, .42); add(d, 'cyl', '#231815', -.52, .7, .05, .1, .07, .1); const ph = add(d, 'plane', new T.MeshStandardMaterial({ map: tex(canvas(256, 128, (g, w, h) => { g.fillStyle = '#c9252b'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd866'; g.font = '700 82px Charm, serif'; g.textAlign = 'center'; g.fillText('Phúc', w / 2, 92) })), roughness: .9 }), .1, .3, .33, .8, .4, 1); ph.castShadow = false }
  const kids = [person(S, 17.3, -2, { robe: '#d2232a', hat: 'chom', s: .66, ry: -.2 }), person(S, 19.2, -1.1, { robe: '#e9a62a', hat: 'none', s: .62, ry: -.5 })];
  const drumlet = (p, x, y, z, R0 = .5, H = .7) => { const g = grp(p, x, y, z); add(g, new T.LatheGeometry([[.82, -.5], [1, -.2], [1.04, 0], [1, .2], [.82, .5]].map(a => new T.Vector2(a[0] * R0, a[1] * H)), 32), '#b3202a'); for (const k of [-1, 1]) { add(g, 'cyl', '#f4e3bd', 0, k * H * .5, 0, R0 * .82, .04, R0 * .82); add(g, new T.TorusGeometry(R0 * .84, R0 * .05, 8, 36), gold, 0, k * H * .47, 0, 1, 1, 1, PI / 2) } return g };

  /* 3. Bếp bánh chưng */
  const C = grp(S, 30.2, 0, 0); bamboo(S, 26.4, -5.5, 8, 77); bamboo(S, 34.6, -5.8, 8, 79);
  add(C, 'box', '#c68a56', 0, 1.5, -5.6, 7, 3, .3); const kr = grp(C, 0, 0, -5); roof(kr, 4.4, 2.2, 1.6, '#a8482f', 3, .15); for (const x of [-3.2, 3.2]) add(C, 'cyl', wood, x, 1.55, -3.4, .12, 3.1, .12);
  [['#e9b02f', -1.9], ['#3f7d42', 1.9]].forEach(([c, x], i) => { add(C, 'plane', new T.MeshStandardMaterial({ map: tex(full), roughness: .95 }), x, 1.95, -5.42, 1.2, 1.5, 1) });
  for (const x of [-.75, .75]) add(C, 'box', '#a65335', x, .32, -2, .42, .64, 1.2); add(C, 'box', '#8c412a', 0, .32, -2.6, 1.8, .64, .3);
  add(C, 'cyl', M('#4a4a52', { metalness: .5, roughness: .4 }), 0, 1.35, -2, .95, 1.4, .95); add(C, new T.TorusGeometry(.96, .06, 8, 36), '#6d6d78', 0, 2.05, -2, 1, 1, 1, PI / 2); add(C, 'cyl', '#5c5c66', 0, 2.1, -2, .98, .08, .98); add(C, 'ball', wood, 0, 2.22, -2, .14);
  const flames = []; for (let i = 0; i < 9; i++) { const f = add(C, 'cone', new T.MeshBasicMaterial({ color: ['#ff5a1f', '#ff9a2a', '#ffd75a'][i % 3] }), -.42 + i * .105, .3, -1.55 + (i % 3) * .1, .12, .5, .1); f.castShadow = false; flames.push(f) } for (const a of [-.4, .3, .9]) add(C, 'cyl', '#6b3d22', a * .4, .1, -1.35, .08, 1.3, .08, PI / 2, 0, a);
  const fire = new T.PointLight('#ff7a2a', 0, 9, 1.6); fire.position.set(30.2, 1, -.6); S.add(fire);
  const leaf = M('#3f7f38', { roughness: .5 }), lat = '#e8d79a'; const banh = (p, x, y, z, s = 1, ry = 0) => { const g = grp(p, x, y, z); g.scale.setScalar(s); g.rotation.y = ry; add(g, 'box', leaf, 0, .15, 0, .72, .3, .72); for (const k of [-.13, .13]) { add(g, 'box', lat, k, .15, 0, .03, .315, .735); add(g, 'box', lat, 0, .15, k, .735, .315, .03) } return g };
  add(C, 'box', '#c89558', 2.05, .4, -1.2, 1.9, .1, 1.3); for (const x of [1.25, 2.85]) add(C, 'box', wood, x, .2, -1.2, .1, .4, 1.1); [[1.6, .45, -1.2], [2.4, .45, -1.1], [1.65, .76, -1.25], [2.35, .76, -1.15], [2, 1.07, -1.2]].forEach((a, i) => banh(C, ...a, 1, i * .2 - .3));
  for (const [x, y] of [[-.18, 0], [.18, 0], [0, .3]]) { const g = grp(C, 1.15 + x, .17 + y, .05); add(g, 'cyl', leaf, 0, 0, 0, .17, .9, .17, PI / 2); for (const k of [-.3, -.1, .1, .3]) add(g, new T.TorusGeometry(.172, .014, 6, 18), lat, 0, 0, k) }
  const ba = person(C, -1.95, -1.7, { robe: '#7b2d4a', hat: 'khan', hair: '#d9d4cc', ry: .75 }), me = person(C, 2.1, -2.45, { robe: '#2c7a68', hat: 'non', ry: -.1 });
  { const m = grp(C, -1.9, 0, -.35); add(m, 'cyl', red, 0, .28, 0, .72, .1, .72); add(m, 'cyl', wood, 0, .13, 0, .3, .26, .3); for (let i = 0; i < 8; i++) { const a = PI * i / 7; add(m, 'cap', '#a9bf3c', cos(a) * .42, .52, sin(a) * .36, .085, .28, .085, sin(a) * .5, 0, -cos(a) * .5) } add(m, 'ball', '#b9c94a', 0, .66, 0, .32); add(m, 'ball', '#ef7a22', .3, .5, .32, .17); add(m, 'ball', '#ef7a22', -.28, .5, .34, .17); add(m, 'ball', '#c9252b', 0, .52, .42, .19); add(m, 'ball', '#f3c433', .02, 1.02, .02, .14, .2, .14) }
  const puffT = tex(canvas(64, 64, g => { const a = g.createRadialGradient(32, 32, 2, 32, 32, 32); a.addColorStop(0, '#ffff'); a.addColorStop(1, '#fff0'); g.fillStyle = a; g.fillRect(0, 0, 64, 64) }));
  const steam = Array.from({ length: 12 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, opacity: .4 })); C.add(s); return s });

  /* 4. Rối nước */
  const W0 = 44, D = grp(S, W0, 0, 0), waterM = M('#1f8577', { roughness: .18, metalness: .1 }); const wat = add(D, new T.CircleGeometry(1, 64), waterM, 0, .03, -2.3, 6.4, 6.9, 1, -PI / 2); wat.castShadow = false;
  seed = 3; const st = []; for (let i = 0; i < 74; i++) { const a = i / 74 * 2 * PI; st.push([cos(a) * 6.5, .1, -2.3 + sin(a) * 7, R(.25, .42), R(.16, .3), R(.25, .4), 0, R(0, 3), 0]) } inst(D, 'low', '#b9ab94', st);
  { const h = grp(D, 0, 0, -6.6); add(h, 'box', '#a89a86', 0, .3, 0, 5.4, .6, 2.6); for (const x of [-2.3, -.95, .95, 2.3]) add(h, 'cyl', M(red, { roughness: .35 }), x, 1.9, 1, .13, 2.8, .13); for (let i = 0; i < 24; i++) add(h, 'box', i % 2 ? '#d9a441' : '#b33a2a', -2.2 + i * .191, 1.5, .85, .17, 1.9, .05); add(h, 'box', gold, 0, 3.05, 1.05, 5.2, .42, .1); add(h, 'plane', new T.MeshStandardMaterial({ map: tex(canvas(512, 64, (g, w, hh) => { g.fillStyle = '#a81e25'; g.fillRect(0, 0, w, hh); g.fillStyle = '#ffd866'; g.font = '700 46px Charm, serif'; g.textAlign = 'center'; g.fillText('Thủy Đình', w / 2, 48) })), roughness: .7 }), 0, 3.05, 1.12, 3.4, .36, 1); roof(h, 3.6, 2, 1.1, '#a8432c', 3.2, .55); add(h, 'box', '#c8a05a', 0, 4.45, 0, 2.9, .9, 1.3); for (const x of [-1.3, -.45, .45, 1.3]) add(h, 'cyl', red, x, 4.5, .7, .08, .9, .08); roof(h, 2.3, 1.4, 1.1, '#a8432c', 4.85, .5); lan.push(lantern(h, -1.65, 2.35, 1.35, .24), lantern(h, 1.65, 2.35, 1.35, .24)) }
  const pads = [-2.8, -1, .8, 2.6].map((x, i) => { const g = grp(D, x, .1, .6); add(g, new T.CylinderGeometry(.78, .7, .09, 28, 1, false, .3 + i, 5.8), M('#4c9a4a', { side: T.DoubleSide })); return g });
  const lotus = (x, z, s) => { const g = grp(D, x, .12, z); g.scale.setScalar(s); for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + k * .4, q = .28 - k * .12; add(g, 'ball', k ? '#ffd3dc' : '#f7859f', cos(a) * q, .18 + k * .08, sin(a) * q, .1, .27, .05, 0, -a + PI / 2, 0).rotateX(.6 - k * .3) } add(g, 'cyl', gold, 0, .2, 0, .1, .16, .1); return g }; const lot = [lotus(-1.9, 2.2, 1.1), lotus(1.8, 2.5, 1.3), lotus(3.9, -.6, 1), lotus(-4.2, -.8, 1.1)];
  const teu = person(D, 0, -3.4, { robe: '#d2232a', trim: gold, hat: 'chom', skin: '#f0b98a', s: 1.15 }); add(teu, 'ball', '#f0b98a', 0, .62, .2, .33);
  const dragons = [0, 1].map(i => { const L = M(i ? '#d8352a' : '#f2b22c', { roughness: .3 }), seg = Array.from({ length: 9 }, (_, j) => { const g = grp(D); add(g, 'ball', L, 0, 0, 0, .36 - j * .025); add(g, 'cone', i ? gold : red, 0, .36, 0, .12, .28, .05); return g }); const h = seg[0]; h.scale.setScalar(1.3); add(h, 'ball', L, .3, -.04, 0, .26, .17, .22); add(h, 'ball', red, .45, -.13, 0, .14, .04, .14); for (const k of [-1, 1]) { add(h, 'low', '#fff', .2, .22, k * .17, .09); add(h, 'low', '#111', .27, .24, k * .19, .045); add(h, 'cone', gold, -.1, .42, k * .16, .05, .4, .05, 0, 0, .6) } return seg });
  const drops = inst(D, 'low', new T.MeshBasicMaterial({ color: '#d9fbf5' }), Array.from({ length: 48 }, () => [0, -5, 0, .06, .06, .06])); drops.castShadow = false;
  const ducks = [0, 1, 2].map(i => { const g = grp(D); g.scale.setScalar(.8); add(g, 'ball', '#fff6e2', 0, .12, 0, .36, .22, .22); add(g, 'ball', '#fff6e2', .3, .42, 0, .16); add(g, 'cone', '#ef8a22', .5, .4, 0, .07, .2, .07, 0, 0, -PI / 2); add(g, 'low', '#111', .38, .47, .12, .03); return g });
  const rings = Array.from({ length: 8 }, () => { const m = add(D, new T.RingGeometry(.86, 1, 40), new T.MeshBasicMaterial({ color: '#c8fff4', transparent: true, depthWrite: false }), 0, .05, 0, 1, 1, 1, -PI / 2); m.castShadow = false; return m });
  bamboo(S, 38.6, -9.5, 7, 101); bamboo(S, 50, -9.5, 7, 103); tree(S, 53.5, -4.2, 1.3, blossom, 29);

  /* 5. Đêm hội đình làng */
  const E = grp(S, 62, 0, -8.5); add(E, 'box', '#a08f7c', 0, .3, 0, 11, .6, 6); add(E, 'box', '#b5a48f', 0, .15, 3.5, 4, .3, 1); add(E, 'box', '#7c2a20', 0, 1.9, -.6, 9, 2.8, 3); for (const x of [-4.2, -2.5, -.95, .95, 2.5, 4.2]) add(E, 'cyl', M('#a81f25', { roughness: .3 }), x, 2, 1.9, .17, 2.9, .17);
  for (const x of [-3.35, -1.7, 0, 1.7, 3.35]) add(E, 'box', M('#ffb84d', { emissive: '#ff9a2e', emissiveIntensity: .9 }), x, 1.75, .93, 1.1, 2, .05); for (let i = 0; i < 26; i++) add(E, 'box', '#5b2417', -4.05 + i * .324, 1.75, .97, .05, 2.05, .05); roof(E, 6.2, 3.7, 2.3, '#8f3524', 3.4, .5);
  add(E, 'plane', new T.MeshStandardMaterial({ map: tex(canvas(512, 128, (g, w, h) => { g.fillStyle = '#8e161c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd866'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#ffd866'; g.font = '700 78px Charm, serif'; g.textAlign = 'center'; g.fillText('Mừng Xuân', w / 2, 88) })), emissive: '#5b1010', roughness: .6 }), 0, 4.75, 3.05, 3.1, .8, 1, -.25);
  lanternLine(S, [57.6, 5, -1.8], [66.4, 5, -1.8], 7, lan); for (const x of [57.6, 66.4]) add(S, 'cyl', wood, x, 2.5, -1.8, .09, 5, .09);
  tree(S, 57.9, -3.4, 1.05, blossom, 53); tree(S, 66.2, -3.4, 1.05, blossom, 59); const drum = drumlet(S, 62, .95, .6, 1.25, 1.5); for (let i = 0; i < 4; i++) add(S, 'box', wood, 62 + cos(i * PI / 2 + .78) * 1, .15, .6 + sin(i * PI / 2 + .78) * 1, .22, .34, .22);
  const band = [person(S, 59.75, -.5, { robe: '#d2232a', ry: .5 }), person(S, 64.25, -.5, { robe: '#e9a62a', ry: -.5 }), person(S, 58.75, -1.6, { robe: '#2c7a68', hat: 'non', ry: .4 }), person(S, 65.3, -1.6, { robe: '#7b2d4a', hat: 'non', ry: -.4 })]; const sd = [drumlet(S, 60.25, .75, .35, .36, .5), drumlet(S, 63.75, .75, .35, .36, .5)]; sd.forEach(d => add(d, 'cyl', wood, 0, -.5, 0, .07, .6, .07));
  const warm = new T.PointLight('#ffb067', 0, 22, 1.3); warm.position.set(62, 5, 5); S.add(warm);
  const NS = 34, dBody = inst(S, 'ball', M('#e23a26', { emissive: '#c4210f', emissiveIntensity: .6, roughness: .35 }), Array.from({ length: NS }, () => [0, -9, 0, 1, 1, 1])), dFin = inst(S, 'cone', M('#ffcf47', { emissive: '#ffae1a', emissiveIntensity: .7 }), Array.from({ length: NS }, () => [0, -9, 0, 1, 1, 1])); dBody.castShadow = dFin.castShadow = false;
  const dh = grp(S); { const Y = M('#ffcf47', { emissive: '#ffae1a', emissiveIntensity: .5 }), Rr = M('#e23a26', { emissive: '#c4210f', emissiveIntensity: .6 }); add(dh, 'ball', Rr, 0, 0, 0, .62, .55, .55); add(dh, 'ball', Rr, .62, -.06, 0, .5, .26, .38); add(dh, 'ball', Y, .95, .08, 0, .17, .13, .3); add(dh, 'ball', Y, .55, -.38, 0, .42, .1, .28, 0, 0, -.25); for (const k of [-1, 1]) { add(dh, 'ball', '#fff', .35, .34, k * .3, .17); add(dh, 'ball', '#111', .49, .38, k * .32, .08); add(dh, 'cone', Y, -.3, .75, k * .28, .1, .9, .1, 0, 0, .8); add(dh, 'cone', Y, -.55, .1, k * .55, .2, .8, .08, k * .9, 0, 1.5); add(dh, new T.TubeGeometry(new T.CatmullRomCurve3([[.95, 0, .25], [1.4, .15, .5], [1.3, .5, .8], [.9, .55, 1]].map(a => new T.Vector3(a[0], a[1], a[2] * k))), 14, .03, 6), Y) } }

  /* pháo hoa: mỗi hạt tính thẳng trong shader theo thời gian */
  const NB = 34, PP = 660, TAP = 8, N = NB * PP, fo = new Float32Array(N * 3), fd = new Float32Array(N * 3), fc = new Float32Array(N * 3), ft = new Float32Array(N), cols = ['#ffd45a', '#ff5648', '#ff8fb0', '#7fe3a0', '#fff1c4', '#8fc7ff']; seed = 41;
  function burst(b, x, y, z, t, c = cols[floor(R(0, 6))], pow = R(3.2, 5)) { const q = new T.Color(c).convertLinearToSRGB(), ring = b % 3 == 0; for (let i = b * PP; i < (b + 1) * PP; i++) { if (i % 6) { for (let j = 0; j < 3; j++) { fo[i * 3 + j] = fo[i * 3 + j - 3]; fd[i * 3 + j] = fd[i * 3 + j - 3]; fc[i * 3 + j] = fc[i * 3 + j - 3] * .84 } ft[i] = ft[i - 1] + .042; continue } const u = R(-1, 1), a = R(0, 2 * PI), s = Math.sqrt(1 - u * u), k = pow * (ring ? 1 : R(.55, 1)); fo.set([x, y, z], i * 3); fd.set([s * cos(a) * k, u * k, s * sin(a) * k], i * 3); const w = R(.8, 1.5); fc.set([q.r * w, q.g * w, q.b * w], i * 3); ft[i] = t } }
  const shots = []; for (let b = 0; b < NB - TAP; b++) { const t = b < 4 ? 26.4 + b * .45 : 28.3 + (b - 4) * .34, x = 62 + (b % 2 ? 1 : -1) * R(.6, 5.6), y = R(9, 17); shots.push([t, x]); burst(b, x, y, R(-17, -13), t) } for (let b = NB - TAP; b < NB; b++) burst(b, 0, -99, 0, -99);
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fo, 3)); fg.setAttribute('d', new T.BufferAttribute(fd, 3)); fg.setAttribute('c', new T.BufferAttribute(fc, 3)); fg.setAttribute('s', new T.BufferAttribute(ft, 1));
  const fm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, px: { value: 1 } }, ...FIRES });
  const fw = new T.Points(fg, fm); fw.frustumCulled = false; S.add(fw); let tap = 0;

  /* cánh hoa bay */
  const petalM = new T.MeshStandardMaterial({ color: '#ff8fab', emissive: '#ff8fab', emissiveIntensity: .25, side: T.DoubleSide }); seed = 99; const pet = Array.from({ length: 90 }, () => [R(0, 9), R(0, 13), R(-6, 7), R(.4, 1), R(0, 7)]), petals = inst(S, new T.CircleGeometry(.1, 7), petalM, pet.map(() => [0, 0, 0, 1, 1, 1])); petals.castShadow = false;
  const g = goat(S), shade = g;

  /* ---------- kịch bản ---------- */
  const GX = [[3.4, 0], [4.5, 2.6], [6.6, 12], [8, 15.8], [10.2, 17.2], [12, 26.6], [13.3, 29.4], [15.7, 31], [17.6, 38.8], [18.3, 39.3]], GX2 = [[22.4, 48.9], [25.3, 60]];
  const HOP = [[18.4, 19.1, 39.3, 41.2], [19.3, 20, 41.2, 43], [20.2, 20.9, 43, 44.8], [21.1, 21.8, 44.8, 46.6], [21.95, 22.5, 46.6, 48.9]];
  function gp(t) { if (t < 18.35) return [sp(GX, t), 0]; for (const [a, b, x, y] of HOP) { if (t < a) return [x, .1]; if (t < b) { const k = (t - a) / (b - a); return [mix(x, y, k), .1 + sin(k * PI) * 1.15] } } if (t < 25.4) return [sp(GX2, t), 0]; const k = cl((t - 25.4) / .7); return [mix(60, 62, k), 1.72 * k + sin(k * PI) * 1.5] }
  const CAM = [[0, .5, 3, 11.4, 0, 3.1, -1.2], [3.3, 0, 2.7, 9.4, 0, 2.8, -1.2], [4.8, 4.4, 2.2, 10.5, 3.4, 2.5, 0], [6.6, 12.8, 2.3, 10.8, 12.2, 2.8, 0], [8.4, 16.4, 2.9, 14.5, 16.4, 4.1, -2], [10.4, 18.6, 2.4, 13, 17.8, 4, -1.5], [12, 27, 2.2, 10.5, 26.8, 2.8, 0], [13.6, 30.4, 2.8, 12, 30.2, 3, -1], [15.8, 32.2, 2.4, 10.8, 31, 2.9, -1], [17.6, 39.6, 3, 12.5, 39.6, 3.3, 0], [20, 43.4, 4, 15, 43.6, 4, -2], [22, 46.6, 3.2, 13.5, 46.2, 3.9, -2], [24, 55, 2.3, 11.5, 55.2, 3.2, 0], [26.4, 62, 3, 13, 62, 4.6, 0], [29, 62.3, 3.4, 18.5, 62, 6.5, -2], [36, 61.7, 3.4, 19.5, 62, 6.8, -2]];
  const cs = (...a) => a.map(c => typeof c == 'number' ? c : new T.Color(c)); // t, chân trời, đỉnh trời, nắng, cường độ nắng, cường độ trời
  const SKY = [cs(0, '#ffd9a6', '#f7b58f', '#ffd7a8', 2.6, 1.7), cs(7, '#ffeec7', '#8fd0dc', '#fff0d0', 3.3, 1.7), cs(13, '#ffe3a8', '#7cc0cf', '#ffe2b0', 3.1, 1.6), cs(18, '#ffc58a', '#6fa9c4', '#ffcf90', 2.9, 1.5), cs(22, '#ff9a63', '#5a4f96', '#ff9d5c', 2.3, 1.2), cs(25.5, '#7a2d58', '#1c1c54', '#8f8fe0', .9, .85), cs(27.5, '#4a1f52', '#0c1036', '#8c96ff', .7, .8), cs(36, '#4a1f52', '#0c1036', '#8c96ff', .7, .8)];
  const c1 = new T.Color(), c2 = new T.Color(), c3 = new T.Color(), v = new T.Vector3();

  function update(t) {
    const night = ss(21.5, 26, t); // ánh sáng
    { let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] < t) i++; const a = SKY[i], b = SKY[i + 1], k = ss(a[0], b[0], t); c1.copy(a[1]).lerp(b[1], k); c2.copy(a[2]).lerp(b[2], k); c3.copy(a[3]).lerp(b[3], k); skyM.uniforms.a.value.copy(c1); skyM.uniforms.b.value.copy(c2); skyM.uniforms.n.value = night; S.fog.color.copy(c1); sun.color.copy(c3); sun.intensity = mix(a[4], b[4], k); hemi.intensity = mix(a[5], b[5], k); hemi.color.copy(c2).lerp(new T.Color('#fff'), .6 - night * .25) }
    hills.forEach((h, i) => { h.material.color.copy(h.base).multiplyScalar(1 - night * .82).lerp(c1, .15 + i * .2) }); cloudM.color.set('#fffaf0').lerp(c1, .25 + night * .72);
    const [gx, gy] = gp(t), v0 = (gp(Math.min(DUR, t + .05))[0] - gp(Math.max(0, t - .05))[0]) * 10, run = cl(v0 / 4), out = t >= 3.4;
    const P = j => sp(CAM, t, j); cam.position.set(P(1), P(2), P(3)); cam.lookAt(P(4), P(5), P(6)); sky.position.copy(cam.position); disc.position.set(cam.position.x * .86 + 4.6 + t * .1, 16 - t * .55, -80); disc.scale.setScalar(1.5); disc.material.opacity = 1 - night;
    sun.position.set(P(4) + 7, 14, 10); sun.target.position.set(P(4), 1, 0); fire.intensity = t > 10 && t < 19 ? 26 + sin(t * 23) * 5 + sin(t * 37) * 4 : 0; warm.intensity = 85 * night;
    mats['#e02b22{"emissive":"#ff3a14","emissiveIntensity":0.55}'].emissiveIntensity = .4 + night * 1.3;

    // tranh
    A.visible = t < 9; if (t < 9) { const k = cl(t / 2.9), key = t >= 3.4 ? 'ghost' : k.toFixed(3); if (key != pState) { pState = key; const c = work.getContext('2d'); if (key == 'ghost') c.drawImage(ghost, 0, 0); else { const q = tmp.getContext('2d'); q.globalCompositeOperation = 'copy'; q.fillStyle = '#0000'; q.fillRect(0, 0, 1, 1); q.globalCompositeOperation = 'source-over'; q.lineWidth = 130; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(...BR[0]); const n = floor(k * 14); for (let i = 1; i <= n; i++) q.lineTo(...BR[i]); q.lineTo(...brushAt(k)); q.stroke(); q.globalCompositeOperation = 'source-in'; q.drawImage(full, 0, 0); q.globalCompositeOperation = 'source-over'; c.drawImage(line, 0, 0); if (k > 0) c.drawImage(k >= 1 ? full : tmp, 0, 0) } pt.needsUpdate = true } }
    { const [x, y] = brushAt(t / 2.9), o = ss(2.9, 3.5, t); brush.visible = t < 3.6; brush.position.set((x / PW - .5) * 3.6 + o * 4, 2.75 + (.5 - y / PH) * 4.6 + o * 2, -1.12 + o * 3) }

    // dê
    g.visible = out; const pop = ss(3.4, 4.5, t), hopP = sin(cl((t - 3.4) / 1.1) * PI), ph = gx * 1.55, air = gy > .12 && t < 26, dance = t > 26.1, bt = (t - 26) * 2;
    let y = gy + abs(sin(ph)) * .38 * run * pop * (t < 18.35 || t > 22.5 && t < 25.4 ? 1 : 0); if (t < 4.5) y = mix(2.25, 0, pop) + hopP * 1.0; if (dance) y += abs(sin(bt * PI)) * .5;
    g.position.set(gx, y, mix(-1.15, .6, pop)); g.scale.set(1, 1, mix(.06, 1, ss(3.4, 3.8, t))); g.rotation.y = -(1 - run) * .55 * ss(4.6, 7, t) * (dance ? 0 : 1) - (dance ? 1.05 + sin(bt * PI / 2) * .45 : 0); g.b.rotation.z = (air ? cl((gp(t + .05)[1] - gp(t - .05)[1]) * 1.4, -.35, .35) : cos(ph * 2) * .13 * run) + (t < 4.5 ? .3 * cos(pop * PI) : 0); const br = 1 + sin(t * 5) * .012; g.b.scale.set(1, br, 1);
    g.legs.forEach((l, i) => { const f = i < 2; l.rotation.z = air || t < 4.5 ? (f ? .95 : -.95) : dance ? sin(bt * PI + i * 1.6) * .32 : sin(ph * 2 + (f ? 0 : 2.4) + (i % 2) * .5) * .85 * run }); g.neck.rotation.z = -run * .22 + sin(t * 3) * .07 + (dance ? sin(bt * PI * 2) * .13 : 0); g.h.rotation.x = (1 - run) * sin(t * 2.1) * .16; g.h.rotation.y = -(1 - run) * .35; g.ears.forEach((e, i) => e.rotation.x = (i ? 1 : -1) * (.15 + sin(t * 9 + i) * .16 * (.4 + run))); g.tail.rotation.x = sin(t * 14) * .5;

    // sân nhà
    neuL.rotation.z = sin(t * 1.7) * .16; ongdo.R.rotation.x = -1.15 + sin(t * 4) * .12; ongdo.R.rotation.z = sin(t * 3) * .2; ongdo.L.rotation.x = -.8; ongdo.head.rotation.x = .22; kids.forEach((k, i) => { k.position.y = abs(sin(t * 5 + i)) * .28; k.R.rotation.z = 2.4 + sin(t * 9 + i) * .4; k.L.rotation.z = -2.4 - sin(t * 9 + i) * .4 });
    // bếp
    flames.forEach((f, i) => { const s = .75 + .4 * sin(t * 13 + i * 2.1) * sin(t * 7 + i); f.scale.y = .55 * s + .15; f.position.y = .05 + f.scale.y / 2 }); steam.forEach((s, i) => { const k = (t * .33 + i / 12) % 1; s.position.set(sin(i * 5 + t) * .3 + k * .4, 2.2 + k * 2.4, -2 + cos(i * 3) * .3); s.scale.setScalar(.5 + k * 1.4); s.material.opacity = .42 * (1 - k) * Math.min(1, k * 6) }); ba.R.rotation.x = -1 + sin(t * 3) * .3; ba.L.rotation.x = -.9; ba.head.rotation.x = .15; me.R.rotation.x = -1.2 + sin(t * 6) * .25; me.L.rotation.x = -1.2 - sin(t * 6) * .25; me.head.rotation.x = .2;
    // rối nước
    teu.position.set(sin(t * 1.1) * .7, -.3 + sin(t * 4) * .1, -3.4); teu.rotation.y = sin(t * 2.2) * .5; teu.R.rotation.z = 2.3 + sin(t * 8) * .5; teu.L.rotation.z = -1 - sin(t * 8) * .5; teu.head.rotation.z = sin(t * 4) * .14;
    dragons.forEach((d, i) => d.forEach((s, j) => { const a = (i ? -1 : 1) * (t - j * .16) * .95 + i * PI, X = q => cos(q) * 3.4, Z = q => -2.2 + sin(q) * 1.5; s.position.set(X(a), .22 + sin(t * 4 - j * .9) * .17 + (j ? 0 : .4), Z(a)); s.rotation.y = Math.atan2(-(cos(a) * 1.5), -sin(a) * 3.4) + (i ? PI : 0) }));
    for (let i = 0; i < 48; i++) { const d = dragons[i % 2][0], k = (t * 1.5 + i / 48 * 3) % 1; v.set(.5 + k * 1.5, .1 + k * 1.3 - k * k * 2.4, sin(i * 7) * .14 * k).applyAxisAngle(UP, d.rotation.y).add(d.position); O.position.copy(v); O.rotation.set(0, 0, 0); O.scale.setScalar(.065 * (1 - k * .5)); O.updateMatrix(); drops.setMatrixAt(i, O.matrix) } drops.instanceMatrix.needsUpdate = true;
    ducks.forEach((d, i) => { const a = t * .35 + i * .45; d.position.set(cos(a) * 4.6, .08 + sin(t * 3 + i) * .03, -1.6 + sin(a) * 3.4); d.rotation.y = -a - PI / 2 }); lot.forEach((l, i) => l.position.y = .12 + sin(t * 2 + i) * .03);
    pads.forEach((p, i) => { const k = t - HOP[i][1]; p.position.y = .1 - (k > 0 ? Math.exp(-k * 4) * sin(k * 14) * .12 : 0) }); rings.forEach((m, i) => { if (i < 4) { const k = (t - HOP[i][1]) / 1.4; m.visible = k > 0 && k < 1; m.position.set(pads[i].position.x, .06, .6); m.scale.setScalar(.8 + k * 1.7); m.material.opacity = .7 * (1 - k) } else { const k = (t * .6 + i / 4) % 1; m.visible = true; m.position.set(teu.position.x, .06, -3.4); m.scale.setScalar(.6 + k * 1.5); m.material.opacity = .45 * (1 - k) } });
    // hội đình
    band.forEach((p, i) => { p.R.rotation.x = -1.1 + (i < 2 ? sin(t * 4 * PI) * .4 : 0); p.L.rotation.x = -1.1 - (i < 2 ? sin(t * 4 * PI) * .4 : 0); if (i > 1) { p.R.rotation.z = 2.4 + sin(t * 6) * .3; p.L.rotation.z = -2.4 - sin(t * 6) * .3 } p.position.y = abs(sin(t * 2 * PI + i)) * .1 }); drum.scale.y = 1 - (dance ? .05 * (1 - abs(sin(bt * PI))) : 0); drum.position.y = .75 * drum.scale.y + .22;
    { const D0 = q => { const a = (q - 25.5) * .8 - .6; return v.set(62 + cos(a) * 4.3, 7.1 + sin(a * 2.3) * .7 + (1 - ss(24.5, 27.5, t)) * 14, -5.2 + sin(a) * 2.6) }; for (let i = 0; i < NS; i++) { const q = t - .2 - i * .115, a = D0(q).clone(), b = D0(q + .05).clone(), an = Math.atan2(-(b.z - a.z), b.x - a.x), s = .5 * (1 - i / NS * .72); a.y += sin(t * 5 - i * .55) * .28; O.position.copy(a); O.rotation.set(0, an, 0); O.scale.set(s * .85, s, s); O.updateMatrix(); dBody.setMatrixAt(i, O.matrix); O.position.y += s * 1.05; O.scale.set(s * .45, s * .8, s * .14); O.rotation.set(0, an, .5); O.updateMatrix(); dFin.setMatrixAt(i, O.matrix) } dBody.instanceMatrix.needsUpdate = dFin.instanceMatrix.needsUpdate = true; dBody.visible = dFin.visible = dh.visible = t > 24.5; const a = D0(t).clone(), b = D0(t + .05).clone(); a.y += sin(t * 5 + .6) * .28; dh.position.copy(a); dh.rotation.set(0, Math.atan2(-(b.z - a.z), b.x - a.x), sin(t * 5) * .12) }
    fm.uniforms.t.value = t;
    pet.forEach((p, i) => { const w = (a, m) => ((a % m) + m) % m; O.position.set(cam.position.x - 4.5 + w(p[0] + t * .7 * p[3] - cam.position.x, 9), w(p[1] - t * p[3] * 1.15, 13) - .5, p[2] + sin(t + p[4]) * .4); O.rotation.set(t * 2 * p[3] + p[4], t * 1.4 + p[4], 0); O.scale.set(1, .65, 1); O.updateMatrix(); petals.setMatrixAt(i, O.matrix) }); petals.instanceMatrix.needsUpdate = true;
  }
  return {
    canvas: cv, shots, scene: S,
    size(w, h) { r.setPixelRatio(1); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); fm.uniforms.px.value = h / 900 },
    shadows(on) { sun.castShadow = on },
    flower(k) { const d = k == 'mai' ? ['#ffc31f', '#ffd84f'] : ['#f2587c', '#ff8fab']; blossom.color.set(d[0]); blossom.emissive.set(d[0]); petalM.color.set(d[1]); petalM.emissive.set(d[1]) },
    // chạm vào khung hình: bắn pháo hoa đúng chỗ chạm
    tapAt(nx, ny, t) { v.set(nx, ny, .5).unproject(cam).sub(cam.position).normalize(); const p = cam.position.clone().addScaledVector(v, 24); const b = NB - TAP + tap++ % TAP; burst(b, p.x, Math.max(2, p.y), p.z, t + .02, undefined, 3.2); for (const k in fg.attributes) fg.attributes[k].needsUpdate = true },
    clearTaps() { for (let b = NB - TAP; b < NB; b++) burst(b, 0, -99, 0, -99); for (const k in fg.attributes) fg.attributes[k].needsUpdate = true },
    render(t) { update(t); r.render(S, cam) },
  };
}
