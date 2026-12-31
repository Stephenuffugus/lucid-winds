// The one light of the room, and the three kinds of paint it falls on: the laid canvas (table and country), the strokes
// everything else is built of, and the shadow they throw. All colours are plain picture values: opened up before the light
// is worked out, closed again after.
import * as T from '../vendor/three.module.min.js';
export const DEV = 80, PTS = 6;
const el = .50; export const LAMP = [-.92 * Math.cos(el), Math.sin(el), -.39 * Math.cos(el)].map((v, _, a) => v / Math.hypot(...a));
const LIGHT = /* glsl */`
precision highp float;
uniform vec3 uL, uEye; uniform vec4 uPt[${PTS}]; uniform vec4 uMood; // mood: lamp, night, how hot, shine
const vec3 WARM = vec3(1., .640, .318), NIGHT = vec3(.402, .479, .823), EARTH = vec3(.150, .108, .118), ROOM = vec3(.896, .716, .552), GOLD = vec3(1., .46, .05);
vec3 lin(vec3 c) { return pow(max(c, 0.), vec3(2.2)); }
vec3 oil(vec3 a, vec3 N, vec3 P, float sh, float shine, float glow, vec3 near) {
  vec3 V = normalize(uEye - P), H = normalize(uL + V); float d = dot(N, uL), k = max(d, 0.) * .86 + max(d * .5 + .5, 0.) * .14;
  float pool = mix(.70, 1.10, exp(-((P.x + 1.) * (P.x + 1.) / 190. + (P.z + 13.) * (P.z + 13.) / 620.)));
  vec3 e = WARM * (1.30 * k * sh * pool * uMood.x) + mix(EARTH, NIGHT, N.y * .5 + .5) * (.62 * uMood.y) + ROOM * (.34 * max(dot(N, vec3(.16, .57, .80)), 0.)) + near;
  float s = pow(max(dot(N, H), 0.), 46.) * (.25 + .75 * sh);
  vec3 c = a * e + a * glow * 1.35 + (WARM * .5 + a * .5) * s * shine * uMood.w;
  return pow(max(mix(c, c * vec3(1.25, .74, .66), uMood.z), 0.), vec3(1. / 2.2));
}
vec3 lamps(vec3 P) { vec3 e = vec3(0.); for (int i = 0; i < ${PTS}; i++) { vec2 q = P.xz - uPt[i].xy; float r = max(0., 1. - length(q) / uPt[i].w); e += GOLD * (uPt[i].z * r * r); } return e; }
`;
const SHADE = /* glsl */`
uniform sampler2D uSh, uShW;
float shade(vec2 g) { vec2 u = vec2((g.x + 8.) / 16., (g.y + 4.) / 37.), w = vec2((g.x + 26.) / 52., (g.y + 8.) / 52.); float s = 1.;
  if (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1.) { s = (texture2D(uSh, u).r * 2. + texture2D(uSh, u + vec2(.0042, .0012)).r + texture2D(uSh, u + vec2(-.0036, .0018)).r + texture2D(uSh, u + vec2(.0010, -.0024)).r) * .2; }
  if (w.x > 0. && w.x < 1. && w.y > 0. && w.y < 1.) s = min(s, texture2D(uShW, w).r); return s; }
`;
export function shared() { return { uL: { value: new T.Vector3(...LAMP) }, uEye: { value: new T.Vector3() }, uPt: { value: Array.from({ length: PTS }, () => new T.Vector4(0, 0, 0, 1)) }, uMood: { value: new T.Vector4(1, 1, 0, 1) }, uSh: { value: null }, uShW: { value: null }, uPaint: { value: 1.06 }, uWetF: { value: 0 }, uTime: { value: 0 } }; }

// The laid canvas. Bare and drawn on where the painting has not got to yet; two floors meet at a ragged edge while one rolls in.
export function canvasMat(U, tex, o = {}) {
  return new T.ShaderMaterial({ side: o.back ? T.DoubleSide : T.FrontSide, transparent: !!o.patch, depthWrite: !o.patch, polygonOffset: !!o.patch, polygonOffsetFactor: -2, polygonOffsetUnits: -2, defines: { ...(o.table && { TABLE: 1 }), ...(o.patch && { PATCH: 1 }) },
    uniforms: { ...U, uC: { value: tex.c }, uN: { value: tex.n }, uT: { value: tex.t }, uD: { value: tex.d }, uSeam: { value: o.seam || new T.Vector2(-9, 32) }, uAlpha: { value: 1 }, uDim: { value: o.dim || 1 } },
    vertexShader: /* glsl */`varying vec2 vU; varying vec3 vP, vN; void main() { vU = uv; vP = (modelMatrix * vec4(position, 1.)).xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
    fragmentShader: LIGHT + SHADE + /* glsl */`
varying vec2 vU; varying vec3 vP, vN; uniform sampler2D uC, uN, uT, uD; uniform vec2 uSeam; uniform float uPaint, uWetF, uAlpha, uDim;
void main() {
  vec2 u = vU, g = vec2(vP.x, -vP.z), ut = u; float lip = 0., al = 1.;
#if defined(TABLE) || defined(PATCH)
  if (uSeam.x > -5.) { float e = uSeam.x + .35 * sin(g.x * 2.3) + .22 * sin(g.x * 5.9 + 1.) + .10 * sin(g.x * 17.); float d = g.y < e ? g.y + uSeam.y - uSeam.x : g.y - uSeam.x; lip = exp(-abs(g.y - e) * 5.); ut = vec2((g.x + 8.) / 16., (d + 4.) / 37.); } else ut = vec2((g.x + 8.) / 16., (g.y + 4.) / 37.);
#endif
#ifdef TABLE
  u = ut;
#endif
#ifdef PATCH
  vec2 q = min(vU, 1. - vU); al = smoothstep(0., .10, min(q.x, q.y)) * uAlpha; if (al < .01) discard;
#endif
  float t = texture2D(uT, ut).r, on = smoothstep(-.003, .010, uPaint - t), wet = on * smoothstep(.10, 0., uPaint - t) * uWetF;
  vec3 c = lin(texture2D(uC, u).rgb), n = texture2D(uN, u).rgb * 2. - 1., bare = lin(texture2D(uD, ut).rgb) * uDim, Ng = normalize(vN);
  vec3 X = normalize(vec3(1., 0., 0.) - Ng * Ng.x), Y = cross(Ng, X); // the sheet's own right, and its own away
  vec3 N = normalize(X * n.x * 1.25 + Y * n.y * 1.25 + Ng * max(n.z, .2));
  c = mix(bare, c, on); N = normalize(mix(Ng, N, on)); float s = shade(g);
  vec3 r = oil(c, N, vP, mix(.30, 1., s), mix(.02, .50 + 1.4 * wet, on), wet * .35, lamps(vP)); r = mix(r, vec3(.05, .08, .20), lip * .55);
  gl_FragColor = vec4(r, al); }` });
}

// Strokes. Each corner knows its piece (k.x), how fast that turns (k.y), whether it swings (k.z) and for which state it shows (k.w).
const MOVE = /* glsl */`
attribute vec4 color, k; attribute float t; uniform vec4 uA[${DEV}], uB[${DEV}]; uniform float uSH, uPaint, uTime;
vec3 place(inout vec3 n, out vec2 wh) {
  int i = int(k.x + .5); vec4 a = uA[i], b = uB[i]; vec3 p = position; wh = vec2(b.y, b.x);
  bool show = k.w > 8.5 ? b.y > .5 : k.w > .5 ? b.z > k.w - .5 : k.w < -.5 ? b.z < -k.w - .5 : true; if (t > uPaint) show = false; if (!show) { return vec3(0., -90., 0.); }
  if (k.z > .5) { float g = cos(b.x > .02 ? (uTime * 22.) : 0.), s = 0.; float A = b.x * 1.9 * sin(uTime * 24.); s = sin(A); g = cos(A); p.yz = vec2(.92 + (p.y - .92) * g - p.z * s, (p.y - .92) * s + p.z * g); n.yz = vec2(n.y * g - n.z * s, n.y * s + n.z * g); }
  float A = a.z * k.y; if (k.w > 8.5) A = uTime * .8; float c = cos(A), s = sin(A); p.xz = vec2(p.x * c + p.z * s, -p.x * s + p.z * c); n.xz = vec2(n.x * c + n.z * s, -n.x * s + n.z * c);
  p *= a.w * (k.w > 8.5 ? 1. + .06 * sin(uTime * 8.) : 1.); return p + vec3(a.x, b.w, -(a.y + uSH)); }
`;
export function strokeMat(U, tex) {
  const own = { uA: { value: Array.from({ length: DEV }, () => new T.Vector4(0, 0, 0, 1)) }, uB: { value: Array.from({ length: DEV }, () => new T.Vector4()) }, uSH: { value: 0 } };
  const m = new T.ShaderMaterial({ side: T.DoubleSide, alphaToCoverage: true, uniforms: { ...U, ...own, uC: { value: tex.c }, uN: { value: tex.n } },
    vertexShader: MOVE + /* glsl */`varying vec2 vU, vW; varying vec3 vP, vN; varying vec4 vC; void main() { vec3 n = normal; vec3 p = place(n, vW); vU = uv; vC = color; vN = n; vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); if (p.y < -50.) gl_Position = vec4(2., 2., 2., 1.); }`,
    fragmentShader: LIGHT + /* glsl */`
varying vec2 vU, vW; varying vec3 vP, vN; varying vec4 vC; uniform sampler2D uC, uN; uniform float uTime;
void main() {
  vec3 N = normalize(vN), V = uEye - vP; if (dot(N, V) < 0.) N = -N; vec3 c = lin(vC.rgb); float al = 1., thick = 0.;
  if (vU.x >= 0.) { vec4 q = texture2D(uC, vU, -.6); al = clamp((q.a - .42) / max(fwidth(q.a), .02) + .5, 0., 1.); if (al < .06) discard; c *= pow(q.rgb, vec3(1.7)) * 1.22;
    vec3 dx = dFdx(vP), dy = dFdy(vP); vec2 ux = dFdx(vU), uy = dFdy(vU); vec3 A = cross(dy, N), B = cross(N, dx), tx = A * ux.x + B * uy.x, ty = A * ux.y + B * uy.y; float m = max(dot(tx, tx), dot(ty, ty));
    vec3 n = texture2D(uN, vU, -.4).rgb * 2. - 1.; if (m > 0.) { float w = inversesqrt(m); N = normalize(tx * w * n.x * 1.1 + ty * w * n.y * 1.1 + N * max(n.z, .25)); } }
  float want = clamp(vW.x, 0., 1.), hit = clamp(vW.y, 0., 1.), puls = .75 + .25 * sin(uTime * 8.);
  c = mix(c, vec3(1., .50, .03) * (.55 + .6 * dot(c, vec3(.3, .5, .2))), want * .72 * puls); c = mix(c, vec3(1., .22, .06) * 1.1 + c * .3, hit * .75);
  float foot = .62 + .38 * smoothstep(-.02, .34, vP.y);
  gl_FragColor = vec4(oil(c * foot, N, vP, 1., .55, vC.a + want * .45 * puls + hit * .9, lamps(vP) * .8), al); }` });
  // the shadow: the same strokes pushed along the lamp's line until they lie on the table (or, for what flies, straight down)
  m.userData.dark = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, ...own, uC: { value: tex.c }, uDrop: { value: 0 }, uBox: { value: new T.Vector4(-8, -4, 16, 37) } }, depthTest: false, depthWrite: false,
    vertexShader: 'uniform vec3 uL; uniform float uDrop; uniform vec4 uBox;' + MOVE + /* glsl */`varying vec2 vU; void main() { vec3 n = normal; vec2 w; vec3 p = place(n, w); vU = uv; vec2 g = vec2(p.x, -p.z); if (uDrop < .5) g += vec2(-uL.x, uL.z) / uL.y * max(p.y, 0.) * .8; gl_Position = vec4((g - uBox.xy) / uBox.zw * 2. - 1., 0., 1.); if (p.y < -50.) gl_Position = vec4(2., 2., 2., 1.); }`,
    fragmentShader: /* glsl */`precision mediump float; varying vec2 vU; uniform sampler2D uC; void main() { if (vU.x >= 0. && texture2D(uC, vU).a < .42) discard; gl_FragColor = vec4(0., 0., 0., 1.); }` });
  m.userData.own = own; return m;
}
export { T };
