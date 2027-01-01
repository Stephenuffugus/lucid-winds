/* Out of focus. Bigfoot is what every photograph of him is: taken with a shaking hand. While the rules say that the next blow will miss him he stands in two soft copies that jump from side to side,
   their colours pale and their thumb marks gone; the last half second it slips in and out; then both snap together and he is sharp. A blow that finds nothing goes in between the two copies: they part round the arm and close behind it.
   All of it is drawing. One more draw of his body while it lasts and none when he is sharp */
import * as THREE from '../vendor/three.module.min.js';
const P = new THREE.Vector3(), SHAKE = [[1, .1], [-.85, .3], [.8, -.1], [-1, .15], [.7, .35], [-.75, 0]], HOLD = .1, WARN = 32, cl = (v, a, b) => Math.max(a, Math.min(b, v)), soft = x => x * x * (3 - 2 * x);
/* the same clay, and a few words more for the one who will not hold still */
function patch(m, own) {
  const was = m.onBeforeCompile, U = m.blur = { uOff: { value: new THREE.Vector4(0, 0, 0, 1) }, uSoft: own.uSoft, uArm: own.uArm, uOpen: own.uOpen, uTime: own.uTime }; m.customProgramCacheKey = () => 'skin-blur';
  m.onBeforeCompile = s => { was(s); Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
uniform vec4 uOff, uArm; uniform vec2 uOpen; uniform float uSoft, uTime; varying vec2 vAt;`).replace('#include <project_vertex>', `vec4 mvPosition = modelMatrix * vec4(transformed, 1.); float up = mvPosition.y; vAt = mvPosition.xy;
if (uOpen.x > .001) { /* away from the arm on every side, as far as the arm is thick */ vec2 a = uArm.xy, b = uArm.zw - a, q = mvPosition.xy - a; vec2 d = q - b * clamp(dot(q, b) / max(dot(b, b), .0001), 0., 1.); float l = length(d), R = uOpen.y; mvPosition.xy += d / max(l, .02) * uOpen.x * R * exp(-l * l / (R * R * 3.2)); }
if (uSoft > .001) { float y = mvPosition.y; mvPosition.x += uSoft * (sin(y * 8.5 + uTime * 17.) * .018 + sin(y * 19. - uTime * 29.) * .009) * smoothstep(0., .5, y); }
mvPosition.xy += uOff.xy; mvPosition = viewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition; if (uOff.z != 0.) { /* nearer or farther for the eye, never for his feet on the floor */ vec4 n = projectionMatrix * (mvPosition + vec4(0., 0., uOff.z * (uOff.z < 0. ? smoothstep(.45, .9, up) : 1.), 0.)); gl_Position.z = n.z / n.w * gl_Position.w; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform vec4 uOff, uArm; uniform vec2 uOpen; uniform float uSoft; varying vec2 vAt;`).replace('#include <map_fragment>', `diffuseColor *= texture2D(map, vMapUv, uSoft * 3.2);`)
      .replace('#include <emissivemap_fragment>', `if (uSoft > 0.) { float g = dot(diffuseColor.rgb, vec3(.3, .55, .15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .86, .72) * (g * 1.15 + .2), min(1., uSoft) * .68); }
#include <emissivemap_fragment>`).replace('#include <opaque_fragment>', `#include <opaque_fragment>
gl_FragColor.a *= uOff.w; if (uOff.w < 1. && uOpen.x > .001) { /* the near picture is thin round the arm, so the arm is seen all the way in */ vec2 b = uArm.zw - uArm.xy, q = vAt + uOff.xy - uArm.xy; float l = length(q - b * clamp(dot(q, b) / max(dot(b, b), .0001), 0., 1.)); gl_FragColor.a *= 1. - uOpen.x * (1. - smoothstep(.12, .36, l) * smoothstep(.4, 1., vAt.y)); } if (uOff.w < 1.) gl_FragColor.a *= smoothstep(.02, .55, abs(dot(normalize(vNormal), normalize(vViewPosition))));`); }; }
export class Blur {
  constructor(skin, make) { this.skin = skin; const m = skin.mat, own = { uSoft: { value: 0 }, uArm: { value: new THREE.Vector4() }, uOpen: { value: new THREE.Vector2(0, .13) }, uTime: { value: 0 } }; this.own = own; patch(m, own);
    const t = this.mat = make(); for (const k of ['shake', 'step', 'grey', 'rock', 'split', 'smear', 'blow', 'blowT', 'was', 'wash', 'fed', 'face', 'hair', 'dents']) t[k] = m[k]; t.emissive = m.emissive; t.transparent = true; patch(t, own);
    const b = this.twin = new THREE.SkinnedMesh(skin.mesh.geometry, t), a = skin.mesh; b.skeleton = a.skeleton; b.bindMatrix.copy(a.bindMatrix); b.bindMatrixInverse.copy(a.bindMatrixInverse); b.frustumCulled = false; b.receiveShadow = true; b.visible = false; b.renderOrder = 2; skin.group.add(b);
    this.on = this.v = this.t = 0; this.n = 0; this.x = this.y = this.vx = this.vy = 0; this.part = 1; this.pop = 1; }
  /* where the arm is that goes through him, asked again on every picture: from the shoulder to the fist, and on to the middle of him */
  arm(r, x) { const W = r.weapon && 'hx' in r.p && r.weapon(r.p, r.key || ''); if (!W) return; const at = (X, Y) => r.body.localToWorld(P.set(X, Y, 0)), a = at(...W[4]), ax = a.x, ay = a.y, b = at(W[1], W[2]), d = Math.sign(x - ax) || 1, bx = d * Math.max(d * b.x + .1, d * x + .08); this.own.uArm.value.set(ax, ay, bx, cl(b.y, .35, 2.1)); }
  /* left: ticks of the rule that are still to come. film: how much of it a film asks for */
  work(dt, left, film = 0) {
    const o = this.own, m = this.skin.mat, warn = left > 0 && left <= WARN ? 1 - left / WARN : 0, want = Math.max(left > 0 ? 1 : 0, film), had = this.on; this.t += dt;
    this.on = want > this.on ? Math.min(want, this.on + dt * 9) : Math.max(want, this.on - dt * (film || this.filmed ? 6 : 14)); this.filmed = film > 0; if (had > 0 && this.on === 0) this.pop = 0;
    /* slipping in and out of it, wider and wider, in the last half second */ const slip = warn ? (Math.floor((WARN - left) / 5) % 2 ? .3 : 1) : 1, wide = 1 + warn * .9, s = Math.max(this.on * slip, this.open || 0);
    if (this.t - (this.at || 0) > HOLD * (warn ? .7 : 1)) { this.at = this.t; this.n = (this.n + 1) % SHAKE.length; } const S = SHAKE[this.n], k = Math.min(1, dt * 34); this.x += (S[0] * .25 * wide * s - this.x) * k; this.y += (S[1] * .1 * s - this.y) * k;
    if (this.part < 1 && this.by && this.by.body) this.arm(this.by, this.skin.mesh.matrixWorld.elements[12]); if (this.part < 1) this.part = Math.min(1, this.part + dt / .36); const p = this.part, open = p < 1 ? (p < .14 ? soft(p / .14) : 1 - soft(cl((p - .36) / .56, 0, 1))) : 0; o.uOpen.value.x = this.open = open;
    o.uSoft.value = s * (1 + warn * .5); o.uTime.value = this.t; const off = m.blur.uOff.value, tw = this.mat.blur.uOff.value; off.set(-this.x * .4, 0, 0, 1); tw.set(this.x * .75, this.y, .22, .62 * Math.min(1, this.on * 1.5) * (slip < 1 ? .6 : 1)); this.twin.visible = this.on > .01; if (open > .001) { /* a blow that finds nothing goes in between the two pictures of him: the one behind the arm gives way, the one before it stays where he was */ const d = Math.sign(this.skin.mesh.matrixWorld.elements[12] - o.uArm.value.x) || 1; off.x += d * .24 * open; off.z = -.7 * open; tw.x += (-d * .2 - tw.x) * open; tw.y *= 1 - open; tw.z = .22 + .6 * open; tw.w = Math.max(tw.w, .55 * Math.min(1, open * 3)); this.twin.visible = true; } m.normalScale.setScalar(1 - .8 * Math.min(1, s)); this.mat.normalScale.copy(m.normalScale); this.mat.emissiveIntensity = m.emissiveIntensity;
    /* sharp again: the two halves of the picture meet and the clay takes the knock */
    if (this.pop < 1) this.pop = Math.min(1, this.pop + dt / .26); const q = this.pop, j = q < 1 ? Math.sin(q * 9.4) * (1 - q) * .07 : 0; this.skin.group.scale.set(1 - j, 1 + j, 1 - j); }
  free() { this.mat.dispose(); }
}
