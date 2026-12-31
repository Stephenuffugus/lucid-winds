// Three.js scene for TUMBLE (DESIGN 13.1-13.3): one InstancedMesh per silhouette
// (8 draw calls for every sock on the table), an atlas shader patch, and a
// procedurally built laundry room.

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TABLE, BASKET, ODDBIN, DRYER, PHYS, isNightHour, WALL_SHELF, SUITCASE_LID } from './config.js';
import * as TX from './textures.js';
import { dryerLook } from './dryerlook.js';
import { CART, CHUTE, cartPose } from './arrivals.js';
import { ballVertex, ballShade } from './balls.js';
import { TRAILS, trailSpawn, trailAlpha } from './trails.js';

export const ATLAS_N = 8;          // 8 x 8 tiles of 256 px in a 2048 atlas (DESIGN 13.3)
const CAP = PHYS.bodyCap + 24;
// scratch for the contact shadow pool (DESIGN-T2 7.7): allocating a Matrix4 per sock per frame is 200 a frame
const _cm = new THREE.Matrix4();
const _ccol = new THREE.Color();
const _swv = new THREE.Vector3();

export const FLAG = { INSIDE_OUT: 1 };

// Free the GPU side of a removed object: geometry, materials, and textures unless they are shared (keep).
export function disposeTree(root, keep = null) {
  root.traverse((o) => {
    if (o.geometry && !(keep && keep.has(o.geometry))) o.geometry.dispose();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of mats) {
      if (keep && keep.has(m)) continue;
      for (const k of ['map', 'normalMap', 'alphaMap', 'roughnessMap', 'emissiveMap']) { const t = m[k]; if (t && !(keep && keep.has(t))) t.dispose(); }
      m.dispose();
    }
  });
}

export class Renderer {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.opts = opts;
    // 7.7 and 7.10: `?low` drops the SHADOW MAP, a second pass over every caster (66 of a Mountain Load's 147
    // draw calls, and half its triangles, measured 23 Sep). The contact shadows stay: they are ONE call, and
    // without the map they are the only thing that keeps the heap standing on the table.
    this.contactOn = true;
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr || 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1.02;
    r.shadowMap.enabled = !opts.lowShadows;
    r.shadowMap.type = THREE.PCFShadowMap; // r186 folded PCFSoft into PCF with a radius
    this.r = r;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x2a2320);
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.05, 30);
    this.clock = 0;
    this.uniforms = {
      uAtlas: { value: null },
      uAtlasN: { value: ATLAS_N },
      uTime: { value: 0 },
      uGlow: { value: new THREE.Color(0xffe7a8) },
      uWinDirV: { value: new THREE.Vector3(0.5, 0.8, 0.2) },   // toward the window, in view space (set every frame)
      uWinCol: { value: new THREE.Color(0xfff0d6) },
    };
    this.pools = [];
    this.heldPools = [];
    this.swingLean = 0;   // how far the held sock leans from its cuff right now (radians), one stiff piece
    this._sw = { x: 0, vx: 0, px: null, gx: 0 };
    this.view = 'table';
    this.camAnim = null;
  }

  init(silGeoms) {
    const pm = new THREE.PMREMGenerator(this.r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.26;
    pm.dispose();
    this._lights();
    this._room();
    this.knit = TX.knitReliefTexture();
    this.silGeoms = silGeoms;
    silGeoms.forEach((g, i) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(g.positions, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(g.normals, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(g.uvs, 2));
      geo.setAttribute('aShade', new THREE.BufferAttribute(g.shade, 1));
      geo.setIndex(new THREE.BufferAttribute(g.indices, 1));
      geo.computeBoundingSphere();
      // STITCHES YOU CAN SEE AT HEAP SIZE: the relief tile holds 4 by 4 stitches, so a sock is about twelve chunky
      // columns round, and its rows follow from a stitch being three quarters as tall as it is wide
      const around = Math.max(2, Math.round(g.circumference / 0.062));
      const stitchW = g.circumference / (around * 4);
      const reps = [around, Math.max(4, Math.round(g.length / (stitchW * 0.74 * 4)))];
      const cloth = { cuff: g.cuff || 0, toe: g.toeV || 2, ribs: Math.round(around * 4 * 2 / 3), heel: g.heelS || 0.4 };
      this.pools.push(this._pool(geo, this._sockMaterial(reps, false, false, cloth), true, `sock-${g.key}`));
      this.heldPools.push(this._pool(geo, this._sockMaterial(reps, true, false, cloth), false, `held-${g.key}`, 3));
    });
    // where a sock is pegged when it hangs on the line: the middle of its cuff's mouth, and a size that fits the line
    this.silHang = silGeoms.map((g) => {
      const P = g.positions; let minX = 9;
      for (let i = 0; i < P.length; i += 3) if (P[i] < minX) minX = P[i];
      let z = 0, n = 0;
      for (let i = 0; i < P.length; i += 3) if (P[i] < minX + 0.006) { z += P[i + 2]; n++; }
      let maxX = -9; for (let i = 0; i < P.length; i += 3) if (P[i] > maxX) maxX = P[i];
      // (how far it hangs below its peg at full size)
      return { cuffX: minX + 0.004, cuffZ: n ? z / n : 0, len: maxX - minX + 0.03 };
    });
    this.ballGeo = ballGeometry();
    this.ballPool = this._pool(this.ballGeo, this._sockMaterial([4, 3], false, true), true, 'balls');
    this.heldBallPool = this._pool(this.ballGeo, this._sockMaterial([4, 3], true, true), false, 'held-balls', 3);
    this._contactShadows();
    this.setAtlas(placeholderAtlas());
  }

  // A CONTACT SHADOW UNDER EVERY SOCK (DESIGN-T2 7.7). One InstancedMesh of flat blobs sitting a couple of
  // millimetres above the mat. It is NOT a shadow map: the key light already casts those and they are
  // expensive; this is the dark smudge directly under a thing that tells an eye the thing is ON the table.
  // `?low` turns it off first, before anything that is actually a sock (7.10's rule).
  _contactShadows() {
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      map: TX.blobTexture(128, 'rgba(64,26,34,0.82)'),      // a warm plum: no shadow in this room is grey
      transparent: true, depthWrite: false, toneMapped: false, opacity: 0.9,
    });
    // Each shadow fades on its own as its sock rises. An instance colour only ever reaches RGB in three.js,
    // and a black blob multiplied by anything is still black, so the fade rides in the instance colour's red
    // channel and this one line spends it on ALPHA instead. ⛔ Until 23 Sep the fade was worked out every
    // frame and then written to a field nothing read: a falling sock's shadow was full dark and growing,
    // then vanished all at once at 16 cm.
    mat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )\n\tdiffuseColor.a *= vColor.r;\n#endif');
    };
    const mesh = new THREE.InstancedMesh(geo, mat, CAP);
    mesh.frustumCulled = false;
    mesh.renderOrder = -1;          // under the socks, over the mat
    mesh.count = 0;
    // made up front, so the shader is compiled WITH the instance colour from the first frame
    mesh.setColorAt(0, _ccol.setScalar(1));
    this.scene.add(mesh);
    this.shadowPool = { mesh, n: 0, cap: CAP, mat };
  }

  // one shadow, at a world point, `r` wide. `lift` is how far off the table the thing is: the higher it is,
  // the bigger and fainter its shadow, which is the whole of why a contact shadow reads.
  contact(x, y, z, r) {
    const P = this.shadowPool;
    if (!P || !this.contactOn || P.n >= P.cap) return;
    const lift = Math.max(0, y);
    const grow = 1 + Math.min(1.4, lift * 5);
    const fade = Math.max(0, 1 - lift * 6);
    if (fade <= 0.02) return;
    const m = _cm;
    m.makeScale(r * grow, 1, r * grow);
    m.elements[12] = x; m.elements[13] = 0.004; m.elements[14] = z;
    P.mesh.setMatrixAt(P.n, m);
    P.mesh.setColorAt(P.n, _ccol.setScalar(fade));
    P.n++;
  }

  _pool(geo, mat, shadows, name, cap = CAP) {
    const g = geo.clone();
    const tile = new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2);
    const flags = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    tile.setUsage(THREE.DynamicDrawUsage); flags.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aTile', tile);
    g.setAttribute('aFlags', flags);
    const m = new THREE.InstancedMesh(g, mat, cap);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.count = 0;
    m.castShadow = shadows;
    m.receiveShadow = true;
    m.frustumCulled = false;
    m.name = name;
    this.scene.add(m);
    return { mesh: m, tile, flags, n: 0, cap };
  }

  // KNITTED CLOTH. The painted tile is used exactly as painted; the cloth is everything round it: the stitch relief
  // (normal and the yarn's own shadow in the gaps), a ribbed cuff, the toe seam, and a soft bright edge of loose
  // fibre on the side that faces the window.
  _sockMaterial(reps, held = false, ball = false, cloth = null) {
    const knit = this.knit.clone();
    knit.needsUpdate = true;
    knit.repeat.set(reps[0], reps[1]);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.97,
      metalness: 0,
      normalMap: knit,
      normalScale: new THREE.Vector2(0.95, 0.95),
      envMapIntensity: 0.3,
    });
    const U = this.uniforms;
    const C = cloth || { cuff: 0, toe: 2, ribs: 8 };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.uniforms.uCloth = { value: new THREE.Vector3(C.cuff, C.toe, C.ribs) };
      sh.uniforms.uHeel = { value: C.heel || 0.4 };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
attribute vec2 aTile;
attribute vec3 aFlags;
attribute float aShade;
varying vec2 vTile;
varying vec3 vFlags;
varying vec2 vSockUv;
varying float vShade;
uniform vec3 uCloth;
uniform float uHeel;
uniform float uTime;`)
        .replace('#include <uv_vertex>', `#include <uv_vertex>
vTile = aTile; vFlags = aFlags; vSockUv = uv; vShade = aShade;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
${ball ? '' : `{
  // CLOTH NEVER LIES RULER STRAIGHT: each sock is eased a few millimetres out of true, its own way
  float ph = aFlags.z;
  transformed.xz += 0.0055 * vec2(sin(position.z * 13.0 + ph * 3.1), sin(position.x * 11.0 + ph * 1.7 + 1.3));
  // NO TWO SOCKS LIE THE SAME: each has its own slack bow down the leg, its own along the foot, and its foot sits
  // at its own angle. Cuff, heel and toe stay where the body has them, so a touch still lands on the sock she sees.
  {
    float hv = uHeel, sv = uv.y;
    float onFoot = smoothstep(hv - 0.05, hv + 0.10, sv);
    float tl = clamp(sv / hv, 0.0, 1.0), tf = clamp((sv - hv) / (1.0 - hv), 0.0, 1.0);
    float b1 = sin(ph * 2.7 + 0.5), b2 = sin(ph * 4.3 + 2.0), b3 = sin(ph * 6.1 + 4.0);
    float fa = 0.10 * b3 * onFoot, cfa = cos(fa), sfa = sin(fa);
    transformed.xz = vec2(transformed.x * cfa + transformed.z * sfa, -transformed.x * sfa + transformed.z * cfa);
    transformed.z += 0.0105 * b1 * sin(tl * 3.14159) * (1.0 - onFoot);
    transformed.x += 0.0085 * b2 * sin(tf * 3.14159) * onFoot;
    // and the ends lie a little lower than the middle: cloth rests, it does not hover
    transformed.y -= 0.004 * (1.0 - sin(sv * 3.14159)) * step(0.0, transformed.y);
  }
  // IN THE AIR it is cloth, not a board: it ripples along its length and folds a little about its middle
  float air = floor(aFlags.x * 0.5) * 0.125;
  if (air > 0.0) {
    float sa = uv.y;
    transformed.y += air * (0.020 * sin(sa * 7.0 - uTime * 16.0 + ph * 5.0) * (0.25 + sa) + 0.034 * (sa - 0.5) * (sa - 0.5) * 4.0 * sin(uTime * 8.0 + ph * 3.0));
    transformed.xz += air * 0.012 * vec2(sin(sa * 5.0 + uTime * 11.0 + ph), cos(sa * 6.0 - uTime * 9.0 + ph * 2.0)) * sa;
  }
  // IN THE HAND the shape is the shape it had on the table: no droop, no fold, no lag down its length. It tilts as one
  // piece from its cuff (table.js heldPose), so nothing here may bend by who is holding it.
}`}`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform sampler2D uAtlas;
uniform float uAtlasN;
uniform float uTime;
uniform vec3 uGlow;
uniform vec3 uCloth;
uniform vec3 uWinDirV;
uniform vec3 uWinCol;
varying vec2 vTile;
varying vec3 vFlags;
varying vec2 vSockUv;
varying float vShade;
float tHash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }`)
        .replace('#include <map_fragment>', `
vec2 suv = vSockUv;
vec2 contUv = vSockUv;
${ball ? `
// a rolled pair: the folded cuff is the cap above the tuck ridge, the leg wraps the rest
float capK = smoothstep(0.66, 0.72, vSockUv.y);
float openK = smoothstep(0.9, 0.97, vSockUv.y);
vec2 legUv = vec2(fract(vSockUv.x * 2.0), 0.14 + fract(vSockUv.y * 1.35) * 0.3);
vec2 cuffUv = vec2(fract(vSockUv.x * 3.0), 0.015 + (1.0 - vSockUv.y) / 0.3 * 0.075);
suv = mix(legUv, cuffUv, capK);
// the same mapping before fract(): its derivatives are smooth, so the wrap does not pick a tiny mip (seam lines)
contUv = mix(vec2(vSockUv.x * 2.0, vSockUv.y * 0.405), vec2(vSockUv.x * 3.0, -vSockUv.y * 0.25), capK);` : ''}
suv.x = fract(suv.x);
vec2 tuv = (vTile + vec2(0.012) + clamp(suv, 0.0, 1.0) * 0.976) / uAtlasN;
vec2 tgx = dFdx(contUv) * (0.976 / uAtlasN), tgy = dFdy(contUv) * (0.976 / uAtlasN);
vec3 sockCol = textureGrad(uAtlas, tuv, tgx, tgy).rgb;
// DYED WOOL, NOT PRINTED COTTON: the painted colours are taken a step deeper and a shade warmer, the way yarn
// holds dye. One rule for every sock, so two that differed still differ and twins are still twins.
sockCol = mix(vec3(dot(sockCol, vec3(0.299, 0.587, 0.114))), sockCol, 0.70);
sockCol = pow(sockCol, vec3(1.22)) * vec3(1.03, 0.975, 0.88);
float io = step(0.5, mod(vFlags.x, 2.0));
float lum = dot(sockCol, vec3(0.299, 0.587, 0.114));
vec3 inside = mix(vec3(lum), sockCol, 0.22) * 0.72 + 0.16;
float terry = tHash(floor(vSockUv * vec2(110.0, 260.0)));
inside *= 0.9 + 0.16 * terry;
sockCol = mix(sockCol, inside, io);
${ball ? 'sockCol *= 1.0 - openK * 0.55; sockCol *= 1.0 - (1.0 - smoothstep(0.0, 0.03, abs(vSockUv.y - 0.69))) * 0.28;' : ''}
// THE KNIT: where on the yarn this point lies (1 on a stitch's crown, 0 down in the gap between two)
vec4 kn = texture2D(normalMap, vNormalMapUv);
float cuffK = ${ball ? '0.0' : '(1.0 - smoothstep(uCloth.x - 0.012, uCloth.x + 0.006, vSockUv.y)) * step(0.001, uCloth.x)'};
float ribPh = vSockUv.x * uCloth.z * 6.2831853;
float ribH = 0.5 + 0.5 * sin(ribPh);
float deep = mix(kn.a, ribH * (0.5 + 0.5 * kn.a), cuffK);
// the gaps sit in the yarn's own shade and keep a deeper colour; the crowns take the light
float lit = smoothstep(0.0, 0.85, deep);
sockCol = mix(sockCol * (0.55 + 0.35 * sockCol), sockCol, 0.35 + 0.65 * lit) * (0.90 + 0.20 * lit);
// the rib's furrows are deep: the cuff reads as ribbing from across the room
sockCol *= mix(1.0, 0.66 + 0.40 * ribH, cuffK);
// the toe seam: one row of linking stitches across the toe
${ball ? '' : 'sockCol *= 1.0 - 0.20 * (1.0 - smoothstep(0.002, 0.007, abs(vSockUv.y - uCloth.y)));'}
// the cuff is doubled wool: where it ends the leg sits a step lower, in its shade
${ball ? '' : 'sockCol *= 1.0 - 0.30 * (1.0 - smoothstep(0.0, 0.016, vSockUv.y - uCloth.x)) * step(uCloth.x, vSockUv.y) * step(0.001, uCloth.x);'}
${ball ? '' : `// A FAT TUBE, NOT A RIBBON: the wool turns away from the light toward both its edges
// (the same on BOTH faces: about half the socks land turned over, and until 28 Dec the face they showed was treated
// as an underside nobody sees, half as bright, so one sock of a true pair looked like a different dye)
${held ? 'sockCol *= 0.56 + 0.44 * pow(abs(sin(vSockUv.x * 6.2831853)), 0.5);' : `// in the heap a busy pattern hides the light, so there the turn is rounder and starts nearer the crown
float turn = abs(sin(vSockUv.x * 6.2831853));
sockCol *= 0.40 + 0.70 * pow(turn, 0.85);`}`}
diffuseColor.rgb *= sockCol * vShade;
`)
        .replace('#include <normal_fragment_maps>', `
{
  vec3 mapN = kn.xyz * 2.0 - 1.0;
  // the cuff is ribbed: round columns of knit with a furrow of purl between
  vec3 ribN = normalize(vec3(-cos(ribPh) * 1.9, 0.0, 1.0));
  mapN = normalize(mix(mapN, ribN + vec3(mapN.xy * 0.4, 0.0), cuffK));
  mapN.xy *= normalScale;
  normal = normalize(tbn * mapN);
}
`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float glow = vFlags.y * (0.55 + 0.45 * sin(uTime * 3.2 + vFlags.z));
// mostly on the silhouette's edge, so a glowing sock keeps its colours
float gRim = pow(1.0 - clamp(dot(nonPerturbedNormal, normalize(vViewPosition)), 0.0, 1.0), 1.5);
totalEmissiveRadiance += uGlow * glow * (0.1 + 1.1 * gRim);
`)
        .replace('#include <opaque_fragment>', `
{
  // LOOSE FIBRE ON THE EDGE: wool has a halo, and it lights up on the side that faces the window
  vec3 vd = normalize(vViewPosition);
  float edge = pow(1.0 - clamp(dot(nonPerturbedNormal, vd), 0.0, 1.0), 2.1);
  float toWin = clamp(dot(nonPerturbedNormal, uWinDirV) * 0.5 + 0.5, 0.0, 1.0);
  float fibre = 0.72 + 0.56 * tHash(floor(vSockUv * vec2(90.0, 160.0)));
  vec3 halo = mix(diffuseColor.rgb, vec3(1.0), 0.38) * uWinCol;
  outgoingLight += halo * edge * fibre * (0.12 + 1.05 * toWin * toWin) * ${held ? '1.15' : '1.0'};
}
#include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => `sock-${held}-${ball}`;
    return mat;
  }

  setAtlas(canvasOrTexture) {
    let t = canvasOrTexture;
    if (!(t instanceof THREE.Texture)) {
      t = new THREE.CanvasTexture(canvasOrTexture);
    }
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = false;
    t.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy());
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    if (this.uniforms.uAtlas.value && this.uniforms.uAtlas.value !== t) this.uniforms.uAtlas.value.dispose();
    this.uniforms.uAtlas.value = t;
    this.atlasTexture = t;
  }

  // ---------- per-frame instance collection ----------
  begin() {
    for (const p of this.pools) p.n = 0;
    for (const p of this.heldPools) p.n = 0;
    this.ballPool.n = 0;
    this.heldBallPool.n = 0;
    if (this.shadowPool) this.shadowPool.n = 0;
  }

  _push(pool, matrix, tileX, tileY, flags, glow, phase) {
    if (pool.n >= pool.cap) return;
    const i = pool.n++;
    pool.mesh.setMatrixAt(i, matrix);
    pool.tile.array[i * 2] = tileX;
    pool.tile.array[i * 2 + 1] = tileY;
    pool.flags.array[i * 3] = flags || 0;
    pool.flags.array[i * 3 + 1] = glow || 0;
    pool.flags.array[i * 3 + 2] = phase || 0;
  }

  sock(silId, matrix, tile, flags, glow, phase, held) {
    this._push(held ? this.heldPools[silId] : this.pools[silId], matrix, tile % ATLAS_N, Math.floor(tile / ATLAS_N), flags, glow, phase);
  }

  ball(matrix, tile, glow, phase, held) {
    this._push(held ? this.heldBallPool : this.ballPool, matrix, tile % ATLAS_N, Math.floor(tile / ATLAS_N), 0, glow, phase);
  }

  end() {
    const P = this.shadowPool;
    if (P) {
      P.mesh.count = P.n;
      P.mesh.visible = this.contactOn && P.n > 0;
      if (P.n) { P.mesh.instanceMatrix.needsUpdate = true; if (P.mesh.instanceColor) P.mesh.instanceColor.needsUpdate = true; }
    }
    const all = this.pools.concat(this.heldPools, [this.ballPool, this.heldBallPool]);
    for (const p of all) {
      p.mesh.count = p.n;
      if (p.n) {
        p.mesh.instanceMatrix.needsUpdate = true;
        p.tile.needsUpdate = true;
        p.flags.needsUpdate = true;
        p.mesh.instanceMatrix.clearUpdateRanges?.();
      }
    }
  }

  // THE SOCK IN HER HAND SWINGS A BEAT BEHIND THE THUMB, in one stiff piece ("like they've been starched"): a spring
  // that chases where the hand was a moment ago gives one angle, and heldPose turns the whole sock about its cuff by
  // it. Drawing only. Reduce motion stops the swing.
  heldAt(pos) { (this._heldAt = this._heldAt || new THREE.Vector3()).copy(pos); this._heldSeen = true; }
  _stepSwing(dt) {
    const S = this._sw;
    if (!dt) return;
    let tx = 0;
    if (this._heldSeen && this._heldAt) {
      const p = _swv.copy(this._heldAt).applyMatrix4(this.camera.matrixWorldInverse);
      if (S.px !== null) {
        const k = Math.min(1, dt * 14);
        S.gx += ((p.x - S.px) / dt - S.gx) * k;
        tx = Math.max(-0.11, Math.min(0.11, -S.gx * 0.12));
        // a sock on a thumb is never quite still
        tx += 0.012 * Math.sin(this.clock * 2.1);
      } else S.gx = 0;
      S.px = p.x;
    } else { S.px = null; S.gx = 0; }
    this._heldSeen = false;
    // an underdamped spring: it overshoots once and settles, like a sock on a thumb
    const w = 10.5, z = 0.3;
    const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n;
    for (let i = 0; i < n; i++) {
      S.vx += (w * w * (tx - S.x) - 2 * z * w * S.vx) * h; S.x += S.vx * h;
    }
    this.swingLean = this.reduceMotion ? 0 : S.x * 2.6;
  }

  // ---------- lights and room ----------
  _lights() {
    const S = this.scene;
    // ONE BIG SOFT DAYLIGHT: a window high on the right and a little behind the heap, near white, because the
    // match is made by COLOUR and no tinted light may fall on the play cloth. Everything it does not reach is lit by
    // the sky half of the room, which is why every shadow here is a clear blue violet and never grey.
    const hemi = new THREE.HemisphereLight(0xe9dfee, 0x7c5f6e, 0.5);
    S.add(hemi);
    this.hemi = hemi;
    // (27 Dec, evening: the window moved to the upper LEFT and the hour to mid afternoon, after the owner's picture.
    // The sun is a warm white, never orange: the wood, the wicker and the plaster carry the warmth, not the light.)
    const key = new THREE.DirectionalLight(0xfff4e2, 2.7);
    key.position.set(-1.55, 2.1, -0.18);
    key.target.position.set(0, 0, 0.05);
    key.castShadow = true;
    const q = this.opts.lowShadows ? 1024 : 2048;
    key.shadow.mapSize.set(q, q);
    const sc = key.shadow.camera;
    sc.left = -1.15; sc.right = 1.15; sc.top = 1.1; sc.bottom = -1.1; sc.near = 0.5; sc.far = 6;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.012;
    key.shadow.radius = 4.5;
    S.add(key, key.target);
    this.keyLight = key;
    // the room's own bounce, from the camera's side: it opens the shadows, it never draws one
    const fill = new THREE.DirectionalLight(0xf0dcc8, 0.24);
    fill.position.set(1.3, 1.0, 1.6);
    S.add(fill);
    // THE ONE WARM THING: amber from the open drum, and it dies before it reaches the play cloth
    // (it sits INSIDE the drum, behind the painted front, so the front never takes a coloured ring from it)
    const glow = new THREE.PointLight(0xf2a23c, 0, 0.62, 2);
    glow.position.set(DRYER.x, DRYER.doorY - 0.01, DRYER.z - 0.02);
    S.add(glow);
    this.dryerGlow = glow;
    const lamp = new THREE.PointLight(0xfff1dc, 0, 3.2, 1.8);
    lamp.position.set(0.9, 1.25, -0.6);
    S.add(lamp);
    this.lamp = lamp;
    // GOOD LIGHT (DESIGN-T2 2.6): a little task light over the table, off until the peg is earned. It is a
    // VISIBILITY comfort and nothing else: it never marks a twin and it changes no rule.
    const task = new THREE.SpotLight(0xfff3dc, 0, 2.6, 0.72, 0.55, 1.4);
    task.position.set(0.02, 1.62, 0.18);
    task.target.position.set(0.02, 0.0, 0.05);
    S.add(task, task.target);
    this.taskLight = task;
  }

  // the task light the Good light peg brings (DESIGN-T2 2.6)
  setTaskLight(on) { if (this.taskLight) { this.taskLight.intensity = on ? 2.2 : 0; this._taskOn = !!on; } }

  // THE ROOM'S LIGHT FOLLOWS THE REAL HOUR (DESIGN-T2 7.3). A warm lamp after eight, a cool window at noon,
  // and the long blue middle of the night. Nothing here changes a rule: it is the key light's colour and
  // strength, the window's, and the pendant's. The Good light peg ADDS to it rather than replacing it, so a
  // player who earned it still gets a dimmer room at midnight, just a well lit table in it.
  setHour(hour) {
    const h = Math.max(0, Math.min(23.999, Number(hour)));
    this._hour = h;
    // the day as a curve: 0 at 3am, 1 at 1pm
    const day = Math.max(0, Math.cos(((h - 13) / 24) * Math.PI * 2) * 0.5 + 0.5);
    const evening = isNightHour(h);              // the lamp's hours: the room's ONE clock (config.js)
    const K = this.keyLight;
    if (K) {
      // noon is a cool white through the window; evening is the ceiling lamp, which is warm and lower
      // the window is near white at every hour (colour is the game); the hour only turns it up and down
      K.intensity = 2.2 + day * 0.75;
      K.color.setRGB(1, 0.948 + day * 0.006, 0.868 + day * 0.014);
    }
    if (this.lamp) {
      this.lamp.intensity = evening ? 0.5 : 0;
      this.lamp.color.setHex(0xfff1dc);
    }
    if (this.pendantLight) {
      this.pendantLight.intensity = evening ? 1.1 : 0.25;
    }
    if (this.scene) this.scene.environmentIntensity = 0.14 + day * 0.14;
    const hemi = this.hemi;
    if (hemi) hemi.intensity = 0.33 + day * 0.17;
    return { hour: h, day: +day.toFixed(3), evening };
  }

  _room() {
    const S = this.scene, T = TABLE;
    const tableH = 0.76;
    this.room = new THREE.Group();
    S.add(this.room);

    // floor: old oak boards, dark, so the pale bench and the basket stand out of it and the sun has something to lie on
    const floorTex = TX.wornWoodTexture({ planks: 5, base: [112, 74, 50], dark: [62, 38, 28], pale: [150, 108, 74], seed: 91, wear: 0.6 }); floorTex.repeat.set(9, 9);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.62 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, -tableH, 0.5);
    this.room.add(floor);
    // THE WINDOW'S SUN ON THE BOARDS: four warm panes in front of the bench and four beside it on the window's side
    // (the side ones are what a phone held sideways sees), laid on once
    // (one mesh for both: every mesh here is a draw call on a phone)
    const paneGeos = [[2.1, 1.25, 0.2, 1.0], [1.25, 1.7, -1.36, -0.02]].map(([pw, pd, px, pz]) => { const q = new THREE.PlaneGeometry(pw, pd); q.rotateX(-Math.PI / 2); q.translate(px, -tableH + 0.0035, pz); return q; });
    const panes = new THREE.Mesh(mergeGeometries(paneGeos), new THREE.MeshBasicMaterial({ map: TX.sunFloorTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.46 }));
    // the bench stands ON this floor: one soft plum shadow under it, thrown away from the window
    // (painted, not cast: the shadow map is tuned to the heap, and on the far floor it came out in steps)
    const under = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 3.0), new THREE.MeshBasicMaterial({ map: TX.particleTexture('dust'), color: 0x1e1118, transparent: true, depthWrite: false, opacity: 0.78 }));
    under.rotation.x = -Math.PI / 2; under.position.set(0.5, -tableH + 0.002, 0.05); under.renderOrder = 1;
    this.room.add(under);
    this.room.add(panes);
    this.floorMat = floor.material;      // DESIGN-T2 3.1: re-skinned at runtime, never rebuilt

    // walls: back wall with a hole for the dryer. Warm plaster, and the afternoon sun lies across it from the left.
    const wp = TX.plasterTexture({ base: [238, 219, 190] });
    wp.repeat.set(3.2, 2.4);
    const wallMat = new THREE.MeshStandardMaterial({ map: wp, roughness: 0.95, emissive: 0xffffff, emissiveMap: TX.sunWallTexture({}), emissiveIntensity: 0.46 });
    this.wallMat = wallMat;
    const shape = new THREE.Shape();
    shape.moveTo(-2.4, -tableH); shape.lineTo(2.4, -tableH); shape.lineTo(2.4, 2.2); shape.lineTo(-2.4, 2.2); shape.closePath();
    const hole = new THREE.Path();
    const dw = 0.34, dyb = -0.06, dyt = 0.68;
    hole.moveTo(DRYER.x - dw, dyb); hole.lineTo(DRYER.x - dw, dyt); hole.lineTo(DRYER.x + dw, dyt); hole.lineTo(DRYER.x + dw, dyb); hole.closePath();
    shape.holes.push(hole);
    const wallGeo = new THREE.ShapeGeometry(shape);
    remapUV(wallGeo, 4.8, 2.96, -2.4, -tableH);
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.z = T.back;
    wall.receiveShadow = true;
    this.room.add(wall);
    // ceiling and crown moulding: the room view looks up past the top of the wall
    // a ceiling faces down, so the hemisphere light gives it the floor colour; paint it as sun warmed plaster instead
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 5), new THREE.MeshBasicMaterial({ map: TX.radialTexture('#f3e6cf', '#cdb9a6') }));
    ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 2.2, 1.5);
    this.room.add(ceil);
    const trimWood = new THREE.MeshStandardMaterial({ color: 0x9a6b44, roughness: 0.6 });
    const crown = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.09, 0.07), trimWood);
    crown.position.set(0, 2.16, T.back + 0.035);
    this.room.add(crown);
    const skirting = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.12, 0.03), trimWood);
    skirting.position.set(0, -tableH + 0.06, T.back + 0.015);
    this.room.add(skirting);
    // side walls
    // (their own material: the sun's panes are painted for the back wall, and a side wall wearing them went grey)
    const sideMat = new THREE.MeshStandardMaterial({ map: wp, roughness: 0.95, emissive: 0xe6c8a0, emissiveIntensity: 0.26 });
    this.sideWallMat = sideMat;
    const side = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.96), sideMat);
    side.rotation.y = Math.PI / 2; side.position.set(-2.4, 2.2 - 1.48, 1.5);
    this.room.add(side);
    const side2 = side.clone(); side2.rotation.y = -Math.PI / 2; side2.position.x = 2.4;
    this.room.add(side2);
    // a wooden rail along the wall behind the bench
    const bead = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.03, 0.03), trimWood);
    bead.position.set(0, 0.8, T.back + 0.015);
    this.room.add(bead);

    // THE BENCH: worn boards on trestle legs. Its top lies a hand's width BELOW the play surface, because the heap
    // lives in a wicker basket that stands on it: the basket's wall is seen from outside, deep, and from inside only
    // as deep as its rim stands over the cloth (the physics rail), as a basket filled to the brim is.
    const DROP = 0.15, OUT = 0.22;
    const benchTex = TX.wornWoodTexture({ planks: 5, seed: 73 });
    benchTex.center.set(0.5, 0.5); benchTex.rotation = Math.PI / 2; benchTex.repeat.set(2.6, 1.2);
    const benchMat = new THREE.MeshStandardMaterial({ map: benchTex, roughness: 0.72 });
    const benchW = T.halfW * 2 + 2 * T.railT + 2 * OUT, benchD = T.front - T.back + T.railT + OUT + 0.06;
    const top = new THREE.Mesh(new RoundedBoxGeometry(benchW, 0.05, benchD, 3, 0.01), benchMat);
    top.position.set(0, -DROP - 0.025, T.back + benchD / 2 - 0.01);
    top.receiveShadow = true;      // (it casts nothing: the floor's shadow under the bench is painted)
    this.room.add(top);
    // trestle legs and a stretcher, one mesh
    const legMat = new THREE.MeshStandardMaterial({ color: 0x8a5c3a, roughness: 0.75 });
    const legGeos = [];
    const legH = tableH - DROP - 0.05;
    for (const sx of [-1, 1]) for (const sz of [T.front + OUT - 0.06, T.back + 0.1]) {
      const lg = new THREE.BoxGeometry(0.055, legH + 0.02, 0.07);
      lg.rotateZ(sx * 0.10);
      lg.translate(sx * (benchW / 2 - 0.11), -DROP - 0.05 - legH / 2, sz);
      legGeos.push(lg);
    }
    { const st = new THREE.BoxGeometry(benchW - 0.26, 0.04, 0.05); st.translate(0, -DROP - 0.05 - legH * 0.62, T.front + OUT - 0.06); legGeos.push(st); }
    const legs = new THREE.Mesh(mergeGeometries(legGeos), legMat);
    this.room.add(legs);

    // THE BASKET THE HEAP LIVES IN: woven wicker walls and a plaited rim, exactly where the rails stand in the physics
    // (left, right and front; the back runs to the wall). A U shaped path, corners eased a finger's width.
    const xr = T.halfW + T.railT / 2, zf = T.front + T.railT / 2, cr = 0.045;
    const path = [];           // { x, z, nx, nz, s }: centre of the wall, outward normal, length so far
    const pushPt = (x, z, nx, nz) => { const p0 = path[path.length - 1]; path.push({ x, z, nx, nz, s: p0 ? p0.s + Math.hypot(x - p0.x, z - p0.z) : 0 }); };
    for (let i = 0; i <= 14; i++) pushPt(-xr, T.back + (zf - cr - T.back) * (i / 14), -1, 0);
    for (let i = 1; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; pushPt(-xr + cr - Math.cos(a) * cr, zf - cr + Math.sin(a) * cr, -Math.cos(a), Math.sin(a)); }
    for (let i = 1; i <= 10; i++) pushPt(-xr + cr + (2 * xr - 2 * cr) * (i / 10), zf, 0, 1);
    for (let i = 1; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; pushPt(xr - cr + Math.sin(a) * cr, zf - cr + Math.cos(a) * cr, Math.sin(a), Math.cos(a)); }
    for (let i = 1; i <= 14; i++) pushPt(xr, zf - cr + (T.back - zf + cr) * (i / 14), 1, 0);
    // a wall as a strip along the path: rows of (offset from the centre line, height)
    const strip = (rows, uPer, flip) => {
      const pos = [], uv = [], idx = [], R = rows.length;
      for (const p of path) rows.forEach(([off, y], r) => { pos.push(p.x + p.nx * off, y, p.z + p.nz * off); uv.push(p.s / uPer, r / (R - 1)); });
      for (let i = 0; i < path.length - 1; i++) for (let r = 0; r < R - 1; r++) {
        const a = i * R + r, b = a + 1, c2 = a + R, d = c2 + 1;
        if (flip) idx.push(a, c2, b, b, c2, d); else idx.push(a, b, c2, b, d, c2);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    };
    const hT = T.railT / 2, yTop = T.railH - 0.004;
    const trayWick = TX.wovenWickerTextures({ stakes: 8, rows: 7, cane: [214, 170, 108], dark: [62, 36, 24] });
    const wickMat = new THREE.MeshStandardMaterial({ map: trayWick.map, normalMap: trayWick.normal, normalScale: new THREE.Vector2(1.6, 1.6), roughness: 0.74, side: THREE.DoubleSide });
    // outside: it bellies out a little toward the middle of its height, and stands on the bench
    const outer = strip([[hT + 0.006, -DROP], [hT + 0.020, -DROP * 0.55], [hT + 0.022, -DROP * 0.15], [hT + 0.012, yTop * 0.6], [hT + 0.002, yTop]], 0.30, true);
    const inner = strip([[-hT, 0], [-hT - 0.001, yTop * 0.6], [-hT + 0.003, yTop]], 0.30, false);
    const walls = new THREE.Mesh(mergeGeometries([outer, inner]), wickMat);
    walls.castShadow = true; walls.receiveShadow = true;
    this.room.add(walls);
    // the rim: three canes plaited round the top edge
    const braid = TX.braidTextures({ turns: 3 });
    braid.map.repeat.set(1, 1); braid.normal.repeat.set(1, 1);
    const rimR = 0.027, rimRows = [];
    for (let k = 0; k <= 8; k++) { const a = -0.25 * Math.PI + (k / 8) * 1.5 * Math.PI; rimRows.push([-Math.cos(a) * rimR + 0.002, yTop - 0.004 + Math.max(-0.3, Math.sin(a)) * rimR * 0.8]); }
    const rim = new THREE.Mesh(strip(rimRows, 0.17, false), new THREE.MeshStandardMaterial({ map: braid.map, normalMap: braid.normal, normalScale: new THREE.Vector2(1.5, 1.5), roughness: 0.66, side: THREE.DoubleSide }));
    rim.receiveShadow = true;
    this.room.add(rim);
    // the basket's own floor, woven flat, seen on the back half where the little basket and the odd box stand
    const floorWick = TX.wovenWickerTextures({ stakes: 34, rows: 62, cane: [186, 142, 90], dark: [84, 54, 36] });
    const bfloor = new THREE.Mesh(new THREE.PlaneGeometry(T.halfW * 2 + 0.004, T.front - T.back), new THREE.MeshStandardMaterial({ map: floorWick.map, normalMap: floorWick.normal, normalScale: new THREE.Vector2(1.2, 1.2), roughness: 0.8 }));
    bfloor.rotation.x = -Math.PI / 2; bfloor.position.set(0, -0.0005, (T.front + T.back) / 2);
    bfloor.receiveShadow = true;
    this.room.add(bfloor);
    // A PALE RUSH MAT lies in the play end: woven like the basket but finer and lighter, so the heap lies on wicker
    // and no pattern under it fights a patterned sock. The afternoon's pool of sun is woven into it (see the painter).
    const rush = TX.wovenWickerTextures({ w: 512, h: 640, stakes: 30, rows: 38, cane: [232, 204, 154], dark: [150, 112, 72], ao: 1, sun: 1 });
    rush.map.wrapS = rush.map.wrapT = THREE.ClampToEdgeWrapping;
    const pad = new THREE.Mesh(
      new RoundedBoxGeometry(T.halfW * 2 - 0.004, 0.006, T.front - T.playBack - 0.004, 2, 0.003),
      new THREE.MeshStandardMaterial({ map: rush.map, normalMap: rush.normal, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.9 })
    );
    pad.material.userData.bootNormal = rush.normal;
    pad.position.set(0, 0.0, (T.front + T.playBack) / 2);
    pad.receiveShadow = true;
    this.room.add(pad);
    this.matMat = pad.material;
    // the same sun lies across the bench's boards in front of the basket
    {
      const sun = new THREE.Mesh(new THREE.PlaneGeometry(benchW - 0.04, OUT + 0.02), new THREE.MeshBasicMaterial({ map: TX.sunFloorTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.17 }));
      sun.material.map.repeat.set(1, 0.42); sun.material.map.offset.set(0, 0.3);
      sun.rotation.x = -Math.PI / 2; sun.position.set(0, -DROP + 0.0015, zf + OUT / 2 + 0.035);
      this.room.add(sun);
    }
    // wool waiting to be socks: two balls of yarn and a pair of needles on the bench by the basket's front corner
    {
      const yarn = TX.braidTextures({ w: 128, h: 128, turns: 9, cane: [255, 250, 240], dark: [150, 132, 120] }); const yarnN = yarn.normal; yarnN.repeat.set(3, 5); yarn.map.repeat.set(3, 5);
      const yg = [];
      for (const [yx, yz, yr, yc] of [[-0.335, 0.105, 0.05, 0xa85238], [-0.245, 0.15, 0.036, 0xc2a04a]]) {
        const q = new THREE.SphereGeometry(yr, 20, 14);
        q.rotateX(0.6); q.rotateZ(0.9); q.rotateY(yx * 9);
        q.translate(yx, -DROP + yr * 0.94, zf + yz);
        const c = new THREE.Color(yc), ca = new Float32Array(q.attributes.position.count * 3);
        for (let i = 0; i < ca.length; i += 3) { ca[i] = c.r; ca[i + 1] = c.g; ca[i + 2] = c.b; }
        q.setAttribute('color', new THREE.BufferAttribute(ca, 3));
        yg.push(q);
      }
      const balls = new THREE.Mesh(mergeGeometries(yg), new THREE.MeshStandardMaterial({ vertexColors: true, map: yarn.map, roughness: 1, normalMap: yarnN, normalScale: new THREE.Vector2(1.6, 1.6) }));
      balls.castShadow = true; balls.receiveShadow = true;
      this.room.add(balls);
    }
    // three wooden pegs left on the bench in front of the basket
    {
      const pegMat = new THREE.MeshStandardMaterial({ color: 0xd9b07a, roughness: 0.6 });
      const pg = [];
      for (const [px, pz, ry] of [[0.05, 0.05, 0.5], [0.16, 0.10, -0.9], [0.36, 0.05, 1.9]]) {
        for (const s of [-1, 1]) { const b = new THREE.BoxGeometry(0.078, 0.009, 0.0085); b.rotateY(s * 0.07); b.translate(0, 0.005, s * 0.0062); b.rotateY(ry); b.translate(px, -DROP, zf + 0.06 + pz); pg.push(b); }
      }
      // (the two knitting needles through the yarn are the same wood, so they ride in this mesh)
      for (const [ry, dx] of [[0.5, 0], [0.74, 0.02]]) { const n = new THREE.CylinderGeometry(0.0028, 0.0012, 0.24, 6); n.rotateZ(Math.PI / 2); n.rotateY(ry); n.translate(-0.30 + dx, -DROP + 0.052, zf + 0.115); pg.push(n); }
      const pegs = new THREE.Mesh(mergeGeometries(pg), pegMat);
      pegs.receiveShadow = true;
      this.room.add(pegs);
    }

    this._line();
    this._dryer();
    this._basket();
    this._oddBin();
    this._shelf();
  }

  // THE LINE: a cord across the wall with wooden pegs, where the pairs she has found hang side by side.
  // Drawing only. It shows what the session already counts (the newest few pairs in the basket) and decides nothing.
  _line() {
    const T = TABLE;
    const L = this.lineRig = { z: T.back + 0.085, gap: 0.092, yMid: 0.668, sag: 0.05,
      // three places: beside the door a pair may hang long; over the door it must end above the glass
      at: [{ x: -0.375, hang: 0.235 }, { x: 0.245, hang: 0.235 }, { x: -0.062, hang: 0.165 }] };
    L.slots = L.at.length;
    L.yAt = (x) => L.yMid + L.sag * x * x;
    const pts = [];
    for (let i = 0; i <= 24; i++) { const x = -1.5 + 3 * (i / 24); pts.push(new THREE.Vector3(x, L.yAt(x), L.z)); }
    const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.0062, 6, false), new THREE.MeshStandardMaterial({ color: 0xd8c29a, roughness: 0.9 }));
    this.room.add(cord);
    const pg = [];
    for (const s of [-1, 1]) { const b = new THREE.BoxGeometry(0.016, 0.082, 0.008); b.rotateX(s * 0.07); b.translate(0, -0.016, s * 0.0068); pg.push(b); }
    const pegs = new THREE.InstancedMesh(mergeGeometries(pg), new THREE.MeshStandardMaterial({ color: 0xdcb681, roughness: 0.6 }), L.slots * 2);
    pegs.frustumCulled = false;
    const m = new THREE.Matrix4();
    for (let i = 0; i < L.slots; i++) for (let k = 0; k < 2; k++) { const x = L.at[i].x + k * L.gap; m.makeTranslation(x, L.yAt(x), L.z); pegs.setMatrixAt(i * 2 + k, m); }
    this.room.add(pegs);
    L.q0 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0)));
    L.q = new THREE.Quaternion(); L.qa = new THREE.Quaternion(); L.v = new THREE.Vector3(); L.s = new THREE.Vector3(); L.m = new THREE.Matrix4(); L.zAxis = new THREE.Vector3(0, 0, 1);
  }

  // list: [{ silId, tile, scale, born }], oldest first. Called between begin() and end().
  lineUp(list, time) {
    const L = this.lineRig;
    if (!L || !this.silHang || !list || !list.length) return;
    const from = Math.max(0, list.length - L.slots);
    for (let i = from; i < list.length; i++) {
      const p = list[i], H = this.silHang[p.silId];
      if (!H) continue;
      // (a pair keeps its place while it is on the line: the place is its number, so nothing slides when one leaves)
      const A = L.at[i % L.slots], s = Math.min(0.92, A.hang / H.len) * (p.scale || 1);
      for (let k = 0; k < 2; k++) {
        const x = A.x + k * L.gap;
        // a pair just pegged swings and comes to rest; after that the line only breathes
        const age = Math.max(0, time - (p.born || 0));
        const a = this.reduceMotion ? 0 : 0.03 * Math.sin(time * 1.1 + i * 1.7 + k * 0.9) + 0.5 * Math.exp(-age * 2.4) * Math.sin(age * 9 + k);
        L.qa.setFromAxisAngle(L.zAxis, a);
        L.q.copy(L.qa).multiply(L.q0);
        L.v.set(s * H.cuffZ, s * H.cuffX, 0).applyQuaternion(L.qa);
        L.v.x += x; L.v.y += L.yAt(x) - 0.02; L.v.z += L.z + 0.004 + k * 0.004;
        L.m.compose(L.v, L.q, L.s.set(s, s, s));
        this.sock(p.silId, L.m, p.tile, 0, 0, i * 2.1 + k, false);
      }
    }
  }

  _dryer() {
    const T = TABLE, D = DRYER;
    const g = new THREE.Group();
    g.name = 'dryer';
    g.position.set(D.x, 0, T.back);
    this.room.add(g);
    const enamel = new THREE.MeshStandardMaterial({ map: TX.enamelTexture({ base: [176, 214, 196] }), roughness: 0.32, metalness: 0.0, envMapIntensity: 0.85 });
    // THE MACHINE STANDS IN A WOODEN CUPBOARD: two posts and a lintel of the bench's own wood, proud of the wall, so the
    // enamel front sits in a frame with a shadow down one side instead of lying flat on the plaster
    {
      const cw = TX.wornWoodTexture({ w: 256, h: 256, planks: 2, base: [156, 108, 68], dark: [96, 62, 40], pale: [196, 152, 104], seed: 29, wear: 0.5 });
      const cm = new THREE.MeshStandardMaterial({ map: cw, roughness: 0.7 });
      const cg = [];
      for (const sx of [-1, 1]) { const p = new RoundedBoxGeometry(0.075, 0.95, 0.075, 2, 0.008); p.translate(sx * (0.34 + 0.034), 0.68 + 0.05 - 0.475, 0.036); cg.push(p); }
      { const l = new RoundedBoxGeometry(0.34 * 2 + 0.19, 0.06, 0.095, 2, 0.008); l.translate(0, 0.68 + 0.052, 0.046); cg.push(l); }
      const cup = new THREE.Mesh(mergeGeometries(cg), cm);
      cup.castShadow = true; cup.receiveShadow = true;
      g.add(cup);
    }
    // front plate with a round hole
    const W = 0.34, yb = -0.06, yt = 0.68;
    const sh = new THREE.Shape();
    sh.moveTo(-W, yb); sh.lineTo(W, yb); sh.lineTo(W, yt); sh.lineTo(-W, yt); sh.closePath();
    const h = new THREE.Path();
    h.absarc(0, D.doorY, D.doorR - 0.01, 0, Math.PI * 2, true);
    sh.holes.push(h);
    const front = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 40 }), enamel);
    front.position.z = -0.012;
    front.castShadow = false; front.receiveShadow = true;   // the window is behind it: its shadow would only be a bar across the shelf
    g.add(front);
    // a short sleeve behind the front plate hides the wall's cut edge (no front face: the drum shows through the door)
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(D.doorR + 0.012, D.doorR + 0.012, 0.06, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0xcfc8ba, roughness: 0.5, side: THREE.BackSide }));
    sleeve.rotation.x = Math.PI / 2; sleeve.position.set(0, D.doorY, -0.02);
    g.add(sleeve);
    // The machine's TOP. The front is a plate flush with the wall, so "a glass jar on the dryer top"
    // (DESIGN-T2 1.5) had nothing to stand on: the jar floated against the wallpaper. LOOKED AT, and this is the
    // smaller change than leaving it stuck there. It sits above the door, so it cannot cross a ball's arc.
    // its own material from 6.1 (a finish can give the machine a copper or a black top), the body's enamel by default
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xb0d6c4, roughness: 0.32, metalness: 0.0, envMapIntensity: 0.85 });
    const topSlab = new THREE.Mesh(new RoundedBoxGeometry(W * 2, 0.026, 0.1, 2, 0.007), trimMat);
    topSlab.position.set(0, yt + 0.013, 0.038);
    topSlab.castShadow = false; topSlab.receiveShadow = true;
    g.add(topSlab);
    // control strip
    const strip = new THREE.Mesh(new RoundedBoxGeometry(W * 2 - 0.04, 0.085, 0.02, 2, 0.006), new THREE.MeshStandardMaterial({ color: 0xf1ead8, roughness: 0.4 }));
    strip.position.set(0, yt - 0.06, 0.012);
    g.add(strip);
    const chrome = new THREE.MeshStandardMaterial({ color: 0xdedbd2, roughness: 0.22, metalness: 1.0, envMapIntensity: 1.2 });
    for (const dx of [-0.2, 0.2]) {
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.02, 28), chrome);
      dial.rotation.x = Math.PI / 2; dial.position.set(dx, yt - 0.06, 0.03);
      g.add(dial);
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.018, 0.004), new THREE.MeshStandardMaterial({ color: 0x3a3028 }));
      tick.position.set(dx, yt - 0.05, 0.042);
      g.add(tick);
    }
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x552e10, emissive: 0xff9a3c, emissiveIntensity: 0.0 });
    const pilot = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 8), lampMat);
    pilot.position.set(0, yt - 0.06, 0.026);
    g.add(pilot);
    this.pilotMat = lampMat;
    // drum
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(D.doorR + 0.02, D.doorR + 0.02, 0.5, 40, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x4b4c62, metalness: 0.4, roughness: 0.5, emissive: 0xf2a23c, emissiveIntensity: 0.03, side: THREE.BackSide })
    );
    this.drumWall = drum;
    drum.rotation.x = Math.PI / 2; drum.position.set(0, D.doorY, -0.27);
    g.add(drum);
    const back = new THREE.Mesh(new THREE.CircleGeometry(D.doorR + 0.02, 40), new THREE.MeshStandardMaterial({ color: 0x2a2028, metalness: 0.2, roughness: 0.8, emissive: 0xffffff, emissiveMap: TX.drumGlowTexture(), emissiveIntensity: 0.05 }));
    this.drumBack = back;
    back.position.set(0, D.doorY, -0.5);
    g.add(back);
    // THE FRONT HAS DEPTH (28 Dec; drawing only, nothing here is a physics body): a pressed steel collar stands proud
    // round the door and dishes in toward it, so the low sun rakes across a rim instead of a flat plate
    {
      const R = D.doorR;
      const prof = [[R + 0.108, 0.004], [R + 0.098, 0.024], [R + 0.084, 0.03], [R + 0.066, 0.027], [R + 0.034, 0.012], [R + 0.016, 0.002]].map((q) => new THREE.Vector2(q[0], q[1]));
      const collar = new THREE.Mesh(new THREE.LatheGeometry(prof, 56), enamel);
      collar.rotation.x = Math.PI / 2; collar.position.set(0, D.doorY, 0.006);
      collar.receiveShadow = true;
      g.add(collar);
      // inside the drum: three lifting paddles on a punched wall, seen through the glass
      const pg = [];
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        const b = new THREE.BoxGeometry(0.05, 0.44, 0.034);
        b.translate(0, 0, R + 0.02 - 0.017); b.rotateY(a);
        pg.push(b);
      }
      const paddles = new THREE.Mesh(mergeGeometries(pg), new THREE.MeshStandardMaterial({ color: 0x9a97a8, metalness: 0.45, roughness: 0.42, emissive: 0xf2a23c, emissiveIntensity: 0.05 }));
      drum.add(paddles);
      drum.material.map = TX.drumHolesTexture();
    }
    // door, hinged on the left
    const hinge = new THREE.Group();
    hinge.position.set(-D.doorR, D.doorY, 0.03);
    g.add(hinge);
    // the door's hardware has its own material (DESIGN-T2 6.1: a finish can change the ring), the dials stay chrome
    const doorMetal = chrome.clone();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(D.doorR, 0.024, 16, 56), doorMetal);
    ring.position.set(D.doorR, 0, 0);
    ring.castShadow = true;
    hinge.add(ring);
    const glass = new THREE.Mesh(
      new THREE.CircleGeometry(D.doorR - 0.01, 48),
      new THREE.MeshPhysicalMaterial({ color: 0xdfeaf2, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.12, envMapIntensity: 0.55, clearcoat: 0.6, side: THREE.DoubleSide, depthWrite: false })
    );
    glass.position.set(D.doorR, 0, 0.004);
    hinge.add(glass);
    // the rubber seal inside the ring, and the window's light lying on the curve of the glass
    const seal = new THREE.Mesh(new THREE.TorusGeometry(D.doorR - 0.026, 0.013, 10, 48), new THREE.MeshStandardMaterial({ color: 0x3b3038, roughness: 0.85 }));
    seal.position.set(D.doorR, 0, -0.004);
    hinge.add(seal);
    {
      const sg = [new THREE.RingGeometry(D.doorR * 0.6, D.doorR * 0.76, 24, 1, Math.PI * 0.56, Math.PI * 0.42), new THREE.RingGeometry(D.doorR * 0.66, D.doorR * 0.72, 16, 1, Math.PI * 1.62, Math.PI * 0.2)];
      const shine = new THREE.Mesh(mergeGeometries(sg), new THREE.MeshBasicMaterial({ color: 0xfff6e4, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide }));
      shine.position.set(D.doorR, 0, 0.007);
      hinge.add(shine);
    }
    const handle = new THREE.Mesh(new RoundedBoxGeometry(0.022, 0.07, 0.03, 2, 0.008), doorMetal);
    handle.position.set(D.doorR * 2 + 0.01, 0, 0.012);
    hinge.add(handle);
    // socks tumbling behind the glass while the dryer finishes
    const drumSocks = new THREE.Group();
    drumSocks.position.set(0, D.doorY, -0.16);
    const colors = [0xd08a5c, 0x8a93c6, 0xf2d58e, 0x8fa58a, 0xe89a8c, 0x6f9fb3, 0xc9a88a];
    colors.forEach((c, i) => {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.07, 4, 8), new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }));
      const a = (i / colors.length) * Math.PI * 2;
      m.position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, (i % 3) * 0.05 - 0.05);
      m.rotation.set(a, a * 1.3, 0);
      drumSocks.add(m);
    });
    drumSocks.visible = false;
    g.add(drumSocks);
    this.drumSocks = drumSocks;
    this.dryerDoor = hinge;
    this.dryerGroup = g;
    this.dryerEnamel = enamel;
    this.dryerRing = ring;
    this.dryerStrip = strip;
    this.dryerTrim = trimMat;
    this.dryerFront = { W, yt, doorTop: D.doorY + D.doorR + 0.024 };
    this._coinJar(g, yt + 0.026);
  }

  // THE COIN JAR (DESIGN-T2 1.5): a glass jar on the dryer top, always there. Not a decor slot, not for sale.
  // Its fill is the cents in it; at 25 the coins fold into a paper roll and the jar starts again.
  _coinJar(g, topY) {
    const jar = new THREE.Group();
    // LEFT of the machine top, and SQUAT with a brass screw band. The shelf above already holds a tall narrow
    // glass jar of clothespins; two jars sharing a silhouette in one frame is the "sloppy" fault, so this one is
    // wide and short and banded, and it stands where the tall one does not.
    jar.position.set(-0.2, topY + 0.004, 0.04);
    g.add(jar);
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.057, 0.082, 26, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xdfeaf0, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.3, side: THREE.DoubleSide, envMapIntensity: 1.4 }),
    );
    glass.position.y = 0.041;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.006, 26), new THREE.MeshStandardMaterial({ color: 0xcfdde4, roughness: 0.2, transparent: true, opacity: 0.6 }));
    base.position.y = 0.003;
    // the screw band: a brass ring that says jar, not tumbler, at any size
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.017, 26, 1, true), new THREE.MeshStandardMaterial({ color: 0xbf9a5a, roughness: 0.4, metalness: 0.8, side: THREE.DoubleSide }));
    band.position.y = 0.0735;
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.0045, 8, 26), new THREE.MeshStandardMaterial({ color: 0xa8854c, roughness: 0.35, metalness: 0.7 }));
    lip.rotation.x = Math.PI / 2; lip.position.y = 0.082;
    jar.add(glass, base, band, lip);
    // the coins inside: a short stack of little discs, hidden or shown as the jar fills
    const coinMats = [new THREE.MeshStandardMaterial({ color: 0xc07c4e, roughness: 0.35, metalness: 0.6 }), new THREE.MeshStandardMaterial({ color: 0xb4bbc1, roughness: 0.3, metalness: 0.7 })];
    const discs = [];
    for (let i = 0; i < 12; i++) {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.012 + (i % 3) * 0.003, 0.012 + (i % 3) * 0.003, 0.003, 14), coinMats[i % 2]);
      const a = i * 2.39;
      d.position.set(Math.cos(a) * 0.026, 0.008 + Math.floor(i / 4) * 0.0105, Math.sin(a) * 0.026);
      d.rotation.set(0.1 * Math.cos(a), a, 0.1 * Math.sin(a));
      d.visible = false;
      discs.push(d);
      jar.add(d);
    }
    // the paper roll a Quarter becomes, shown for a moment when the jar rolls over
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.03, 16), new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.85 }));
    roll.rotation.z = Math.PI / 2;
    roll.position.set(0, 0.024, 0);
    roll.visible = false;
    jar.add(roll);
    this.coinJar = { group: jar, discs, roll, cents: -1, rollT: 0 };
  }

  // cents 0 to 24; `rolled` shows the paper roll for a beat
  setJar(cents, rolled = 0) {
    const J = this.coinJar;
    if (!J) return;
    const n = Math.max(0, Math.min(24, Math.floor(cents || 0)));
    if (n !== J.cents) {
      J.cents = n;
      // any money in the jar shows at least one coin: a single cent rounding to nothing looked like an empty jar
      const show = n === 0 ? 0 : Math.max(1, Math.round((n / 24) * J.discs.length));
      J.discs.forEach((d, i) => { d.visible = i < show; });
    }
    if (rolled) { J.roll.visible = true; J.rollT = 1.4; }
  }

  // dryer models from the unlock catalogue (DESIGN 9.5)
  // ---------- THE FOUR SURFACES (DESIGN-T2 3.1) ----------
  // Each one swaps a texture on a material that already exists. Nothing is rebuilt, so a look can change while
  // she is standing in the room and the camera never moves. The old texture is disposed: this is called on
  // every room refresh and a leaked CanvasTexture a visit is how a phone runs out of memory in a long session.
  // `make` is only called when she has actually bought something. With no item the material goes back to the
  // texture the room was BUILT with, which is not always what the painter's defaults give (the floor boots
  // from `woodTexture`, not `floorTexture`), so a player who owns nothing sees the room she has always seen.
  _swapMap(mat, make, repeat) {
    if (!mat) return;
    if (!mat.userData.bootMap) mat.userData.bootMap = mat.map;
    const boot = mat.userData.bootMap;
    const old = mat.map;
    const next = make ? make() : boot;
    if (make && repeat) next.repeat.set(repeat[0], repeat[1]);
    mat.map = next;
    mat.needsUpdate = true;
    if (old && old !== next && old !== boot) old.dispose();
  }

  setWallpaper(look) {
    this._swapMap(this.wallMat, look && (() => TX.wallpaperTexture({ bg: look.bg, ink: look.ink, ink2: look.ink2, pattern: look.pattern })), [3.2, 2.4]);
    if (this.sideWallMat) { this.sideWallMat.map = this.wallMat.map; this.sideWallMat.needsUpdate = true; }
  }

  setFloor(look) {
    this._swapMap(this.floorMat, look && (() => TX.floorTexture({ kind: look.kind, base: look.base, line: look.line })), [3, 3]);
  }

  setTabletop(look) {
    this._swapMap(this.matMat, look && (() => TX.matTexture({ base: look.base, line: look.line, pattern: look.pattern })), [2, 2.5]);
    // an owned tabletop is cloth: it does not carry the rush mat's weave
    if (this.matMat) { this.matMat.normalMap = look ? null : (this.matMat.userData.bootNormal || null); this.matMat.needsUpdate = true; }
  }

  // THE DRYER'S LOOK DRIVES THE MACHINE (DESIGN-T2 6.1): every part below comes from data/unlocks.json through
  // dryerLook(), which resolves the five old machines to exactly what this function drew before (a colour table and
  // two material numbers, keyed by model name). A texture made here is disposed when the next look replaces it.
  setDryerLook(look) {
    const L = dryerLook(look);
    const key = JSON.stringify(L);
    if (key === this._dryerKey) return;
    this._dryerKey = key;
    const E = this.dryerEnamel, ring = this.dryerRing, trim = this.dryerTrim, strip = this.dryerStrip.material;
    if (E.map) E.map.dispose();   // the boot enamel too: the old code dropped it on the first call as well
    E.map = L.bodyMap ? TX.dryerBodyTexture(L.bodyMap, L.body) : null;
    E.color.set(L.bodyMap ? 0xffffff : L.body);
    E.metalness = L.bodyMetal;
    E.roughness = L.bodyRough;
    E.needsUpdate = true;
    trim.color.set(L.trim); trim.metalness = L.trimMetal; trim.roughness = L.trimRough;
    const M = ring.material;
    M.color.set(L.ring); M.metalness = L.ringMetal; M.roughness = L.ringRough;
    M.emissive.set(L.ringGlow);
    M.emissiveIntensity = L.ringGlowK;
    if (ring.userData.tube !== L.ringTube) {
      ring.geometry.dispose();
      ring.geometry = new THREE.TorusGeometry(DRYER.doorR, L.ringTube, 16, 56);
      ring.userData.tube = L.ringTube;
    }
    strip.color.set(L.strip);
    strip.roughness = L.stripRough;
    this._dryerDecal(L.decal);
    this.dryerRadio = L.radio;
    this.dryerModel = (look && look.model) || 'standard';
    this.dryerLookNow = L;
  }

  // ---------- THE ARRIVALS (DESIGN-T2 6.2) ----------
  // The Hotel Laundry Cart and the Apartment Laundry Chute. They are props: src/arrivals.js decides when each sock
  // leaves and from where, and these are drawn to match (the cart tips as the pour begins, the flap opens for each
  // burst). Built the first time they are needed, hidden the rest of the time. stepArrival(kind, Infinity) hides both.
  stepArrival(kind, t, P) {
    const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
    if (this.cartProp) this.cartProp.visible = false;
    if (this.chuteProp) this.chuteProp.visible = false;
    if (!P || !Number.isFinite(t)) return;
    if (kind === 'cart') {
      const c = cartPose(t, P);
      if (c.gone) return;
      const g = this.cartProp || this._buildCart();
      g.visible = true;
      g.position.set(c.x, c.y, 0);
      g.userData.pivot.rotation.x = c.tilt;
      // the laundry in it sinks as the heap pours out (the pour runs from the full tip to just before it tips back)
      const pourAt = P.tipAt + P.tipDur, pourEnd = Math.max(pourAt + 0.1, P.untipAt - 0.15);
      g.userData.lump.scale.setScalar(Math.max(0.001, 1 - ease((t - pourAt) / (pourEnd - pourAt))));
    } else if (kind === 'chute') {
      const last = P.bursts[P.bursts.length - 1], leave = last.at + last.dur + 0.4;
      if (t >= leave + 0.3) return;
      const g = this.chuteProp || this._buildChute();
      g.visible = true;
      // it comes down out of the ceiling, thumps for each burst (the laundry landing in its foot, 1.5 cm), goes up
      let thump = 0;
      for (const b of P.bursts) { const k = (t - b.at) / 0.16; if (k > 0 && k < 1) thump = Math.max(thump, Math.sin(k * Math.PI)); }
      g.position.y = 0.7 * (1 - ease(t / 0.25)) + 0.7 * ease((t - leave) / 0.3) - 0.015 * thump;
    }
  }

  // A hotel laundry cart, small enough to stand on the back of the table: a cream canvas bin with the hotel's wine
  // band on a steel frame, a push handle at the back, four casters, and a load heaped in it. The inside is its own
  // darker canvas: lit like the outside, the tipped mouth read as a flat white card in the first pictures.
  _buildCart() {
    const g = new THREE.Group();
    g.name = 'hotelCart';
    const W = CART.w, H = CART.h, Dp = CART.d, t = CART.frame;
    const pivot = new THREE.Group();
    pivot.position.set(0, CART.wheel, CART.z + Dp / 2);
    g.add(pivot);
    const outside = new THREE.MeshStandardMaterial({ map: TX.cartCanvasTexture(), roughness: 0.92 });
    const inside = new THREE.MeshStandardMaterial({ map: TX.cartCanvasTexture({ band: null }), color: 0x8a8173, roughness: 0.96, side: THREE.BackSide });
    // an OPEN box: the box's five faces but its top, in one draw call (a box with a material per face is a call per
    // face: the bin, its lining and its shadow were fifteen calls of a Mountain spill's 128 against 120)
    const boxGeo = new THREE.BoxGeometry(W, H, Dp), idx = boxGeo.index.array, keep = [];
    for (const gr of boxGeo.groups) if (gr.materialIndex !== 2) for (let i = gr.start; i < gr.start + gr.count; i++) keep.push(idx[i]);
    boxGeo.setIndex(keep);
    boxGeo.clearGroups();
    const bin = new THREE.Mesh(boxGeo, outside);
    bin.position.set(0, H / 2, -Dp / 2);
    bin.castShadow = true;
    pivot.add(bin);
    // the lining is the SAME open box drawn from inside only, so a face of it and a face of the outside can never both
    // be seen from one place (no flicker) and there is no gap between them (an inset lining left a slot round the rim
    // that showed the table through it)
    const lining = new THREE.Mesh(boxGeo, inside);
    lining.position.copy(bin.position);
    pivot.add(lining);
    // the steel frame: four posts, a rim round the top, and a push handle standing up at the back. ONE mesh (eleven
    // bars were eleven draw calls: see the cart's load below)
    const steel = new THREE.MeshStandardMaterial({ color: 0xcfd2d4, metalness: 0.85, roughness: 0.3 });
    const bars = [];
    const box = (w, h, d, x, y, z) => bars.push(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
    for (const sx of [-1, 1]) for (const sz of [0, -1]) box(t, H + 0.02, t, sx * (W / 2 + t / 2), H / 2, sz * Dp + (sz ? -t / 2 : t / 2));
    box(W + 2 * t, t, t, 0, H + 0.005, t / 2);
    box(W + 2 * t, t, t, 0, H + 0.005, -Dp - t / 2);
    box(t, t, Dp, -(W / 2 + t / 2), H + 0.005, -Dp / 2);
    box(t, t, Dp, W / 2 + t / 2, H + 0.005, -Dp / 2);
    for (const sx of [-1, 1]) box(t, 0.07, t, sx * (W / 2 + t / 2), H + 0.04, -Dp - t / 2);
    bars.push(new THREE.CylinderGeometry(0.009, 0.009, W + 4 * t, 14).rotateZ(Math.PI / 2).translate(0, H + 0.075, -Dp - t / 2));
    pivot.add(new THREE.Mesh(mergeGeometries(bars), steel));
    for (const q of bars) q.dispose();
    // four casters, one mesh: the back two lift when it tips over the front ones (they used to spin as it rolled,
    // which a plain dark wheel cannot show)
    const rubber = new THREE.MeshStandardMaterial({ color: 0x2c2a28, roughness: 0.8 });
    const casters = [];
    for (const sx of [-1, 1]) for (const sz of [0, -1]) {
      casters.push(new THREE.CylinderGeometry(0.025, 0.025, 0.018, 16).rotateX(Math.PI / 2).translate(sx * (W / 2 - 0.03), -0.03, sz * Dp + (sz ? 0.03 : -0.03)));
    }
    pivot.add(new THREE.Mesh(mergeGeometries(casters), rubber));
    for (const q of casters) q.dispose();
    // the load in it, seen from above as it rolls in: rolled socks heaped a little over the rim, in three layers,
    // each with its bands and cuff (the first cut was nine pastel capsules on a white towel: a plate of sweets). It
    // sinks as the heap pours out. ONE mesh on one texture sheet: sixteen rolls in nine materials were sixteen draw
    // calls, and with the frame and the casters the cart took a Mountain spill to 156 against its 120 (dev/perf.mjs)
    const lump = new THREE.Group();
    const pairs = [['#2f4a6d', '#e9d8b4'], ['#c9853a', '#5a3b1f'], ['#a34a3c', '#f0e3cf'], ['#3e7f78', '#f2c14e'], ['#e6dccb', '#b04a5a'],
      ['#4b4f57', '#d9d2c3'], ['#d98a9b', '#ffffff'], ['#6b8f4e', '#efe6c9'], ['#8a6fb0', '#f4e9d8']];
    // [x, z, layer]: nine on the bottom, five on them, two on top, all inside the lining with room for their ends
    const spots = [[-0.085, -0.03, 0], [-0.03, -0.035, 0], [0.028, -0.028, 0], [0.085, -0.032, 0], [-0.1, 0.025, 0], [-0.045, 0.03, 0], [0.01, 0.028, 0], [0.062, 0.032, 0], [0.1, 0.022, 0],
      [-0.06, -0.008, 1], [-0.005, -0.015, 1], [0.048, -0.004, 1], [-0.03, 0.022, 1], [0.028, 0.02, 1], [-0.018, 0.002, 2], [0.03, -0.006, 2]];
    const zk = (Dp / 2 - 0.047) / 0.035;   // the spots were laid out for an 18 cm bin: pulled in to this one's depth
    const rolls = [], o = new THREE.Object3D();
    spots.forEach(([x, z, layer], i) => {
      const k = (i * 4) % pairs.length, col = k % 3, row = Math.floor(k / 3);
      const r = new THREE.CapsuleGeometry(0.016, 0.045, 4, 12), uv = r.attributes.uv;
      // into its own cell of the sheet (a hair inside it, so a neighbour's edge never bleeds in)
      for (let n = 0; n < uv.count; n++) uv.setXY(n, (col + 0.03 + uv.getX(n) * 0.94) / 3, (2 - row + 0.03 + uv.getY(n) * 0.94) / 3);
      o.position.set(x, layer * 0.026, z * zk);
      o.rotation.set(0, ((i * 1.93) % 1.2) - 0.6, Math.PI / 2);   // lying along the bin, each a little its own way
      o.updateMatrix();
      rolls.push(r.applyMatrix4(o.matrix));
    });
    lump.add(new THREE.Mesh(mergeGeometries(rolls), new THREE.MeshStandardMaterial({ map: TX.rolledSockSheet(pairs), roughness: 0.95 })));
    for (const q of rolls) q.dispose();
    lump.position.set(0, H - 0.06, -Dp / 2);
    pivot.add(lump);
    g.userData = { pivot, lump };
    this.room.add(g);
    this.cartProp = g;
    return g;
  }

  // The chute comes down out of the ceiling: only its foot is ever on screen, a galvanised duct (seams and rivets)
  // ending in a rolled lip. No flap and no flared hopper: the table camera is above the mouth and can never see
  // into it, so in the pictures a flap could only be seen hanging open across the porthole, and a flare with the
  // lamp on its inside read as a kitchen range hood. It casts no shadow: its hard shadow lay across the mat like a
  // stain. The three thumps are its sound and a jolt (stepArrival).
  _buildChute() {
    const g = new THREE.Group();
    g.name = 'laundryChute';
    const W = CHUTE.w, Dd = CHUTE.d, L = CHUTE.len, lt = 0.014;
    const sheet = new THREE.MeshStandardMaterial({ map: TX.chuteSheetTexture(), metalness: 0.35, roughness: 0.5 });
    const duct = new THREE.Mesh(new RoundedBoxGeometry(W, L, Dd, 3, 0.01), sheet);
    duct.position.set(CHUTE.x, CHUTE.y + L / 2, CHUTE.z);
    g.add(duct);
    // the rolled lip round the mouth: four bars, open in the middle, a shade darker
    const lipMat = new THREE.MeshStandardMaterial({ color: 0x7a8186, metalness: 0.45, roughness: 0.4 });
    for (const [w, d, x, z] of [[W + 2 * lt, lt, 0, Dd / 2 + lt / 2 - 0.004], [W + 2 * lt, lt, 0, -Dd / 2 - lt / 2 + 0.004], [lt, Dd, -W / 2 - lt / 2 + 0.004, 0], [lt, Dd, W / 2 + lt / 2 - 0.004, 0]]) {
      const bar = new THREE.Mesh(new RoundedBoxGeometry(w, lt, d, 2, 0.005), lipMat);
      bar.position.set(CHUTE.x + x, CHUTE.y + lt / 2, CHUTE.z + z);
      g.add(bar);
    }
    this.room.add(g);
    this.chuteProp = g;
    return g;
  }

  // the finish's small plate: a badge on the front above the door, or on the control strip a speaker grille, a
  // screen or a coin slot (placed between a dial and the pilot light, clear of both)
  _dryerDecal(decal) {
    const g = this.dryerGroup, F = this.dryerFront;
    if (this.dryerDecalMesh) {
      g.remove(this.dryerDecalMesh);
      this.dryerDecalMesh.material.map.dispose();
      this.dryerDecalMesh.material.dispose();
      this.dryerDecalMesh.geometry.dispose();
      this.dryerDecalMesh = null;
    }
    if (!decal) return;
    const onStrip = decal.kind !== 'badge';
    const w = onStrip ? 0.11 : 0.15, h = w * 112 / 256;
    const mat = new THREE.MeshStandardMaterial({ map: TX.dryerDecalTexture(decal), transparent: true, roughness: decal.kind === 'display' ? 0.2 : 0.45, metalness: decal.kind === 'coin' ? 0.6 : 0 });
    if (decal.kind === 'display') { mat.emissive.set(0xffffff); mat.emissiveMap = mat.map; mat.emissiveIntensity = 0.35; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.name = 'dryerDecal';
    if (onStrip) m.position.set(decal.kind === 'grille' ? -0.1 : 0.1, F.yt - 0.06, 0.0235);
    else m.position.set(0, (F.doorTop + F.yt - 0.1) / 2, 0.0175);
    g.add(m);
    this.dryerDecalMesh = m;
  }

  setDryerDoor(open) {
    // the door swings open on a warm drum: a breath of steam rolls out of its mouth
    if (open > 0.3 && !(this._doorWas > 0.3)) this.steam({ x: DRYER.x, y: DRYER.doorY + 0.04, z: TABLE.back + 0.07 }, { count: 12, spread: 0.1, size: 330, out: 0.2, alpha: 0.5, life: 1.9 });
    this._doorWas = open;
    this.dryerDoor.rotation.y = -open * 1.9;
  }

  _basket() {
    const B = BASKET;
    const g = new THREE.Group();
    g.position.set(B.x, 0, B.z);
    this.room.add(g);
    this.basketGroup = g;
    this._basketMesh();
  }

  _basketMesh(radius = BASKET.radius) {
    const B = BASKET, g = this.basketGroup;
    const key = JSON.stringify([this.basketLook || null, radius]);
    if (key === this.basketKey && g.children.length) return;
    this.basketKey = key;
    this.basketRadius = radius;
    while (g.children.length) { const c = g.children[0]; g.remove(c); disposeTree(c); }
    const look = this.basketLook || {};
    const style = look.style || 'wicker';
    const k = radius / B.radius;
    if (!this.wicker) this.wicker = TX.wovenWickerTextures({});
    const r0 = B.bottomRadius * k, R = radius, H = B.height;
    const col = new THREE.Color(look.color || '#c89a5c');
    const col2 = new THREE.Color(look.color2 || look.color || '#b5834c');
    const profile = (bulge = 0.006, n = 12) => {
      const pts = [];
      for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new THREE.Vector2(r0 + (R - r0) * t + Math.sin(t * Math.PI) * bulge, t * H)); }
      return pts;
    };
    const add = (m) => { m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    const floorDisc = (mat) => { const f = new THREE.Mesh(new THREE.CircleGeometry(r0, 40), mat); f.rotation.x = -Math.PI / 2; f.position.y = 0.012; f.receiveShadow = true; g.add(f); };
    const rimTorus = (mat, tube = 0.011) => { const rim = new THREE.Mesh(new THREE.TorusGeometry(R + 0.003, tube, 12, 64), mat); rim.rotation.x = Math.PI / 2; rim.position.y = H; add(rim); };
    // two loops standing up at the sides, like the wicker basket's (the phase 8 tub, rope and felt bin carry them)
    const sideHandles = (mat, rad = 0.035, tube = 0.008) => { for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(rad * Math.max(0.7, k), tube, 10, 24, Math.PI), mat); h.position.set(s * (R + 0.008), H - 0.012, 0); h.rotation.y = Math.PI / 2; g.add(h); } };
    if (style === 'wicker' || style === 'doll') {
      const map = this.wicker.map.clone(); map.needsUpdate = true; map.repeat.set(style === 'doll' ? 2 : 1, 1);
      const nrm = this.wicker.normal.clone(); nrm.needsUpdate = true; nrm.repeat.set(style === 'doll' ? 2 : 1, 1);
      const tint = look.color ? col : new THREE.Color(0xffffff);
      const mat = new THREE.MeshStandardMaterial({ map, color: tint, normalMap: nrm, normalScale: new THREE.Vector2(1.5, 1.5), roughness: 0.78, side: THREE.DoubleSide });
      add(new THREE.Mesh(new THREE.LatheGeometry(profile(), 48), mat));
      floorDisc(new THREE.MeshStandardMaterial({ color: look.color ? col : 0x9c8466, roughness: 0.9 }));
      const rimMat = new THREE.MeshStandardMaterial({ color: look.color2 ? col2 : 0xcfae7c, roughness: 0.7, normalMap: nrm, normalScale: new THREE.Vector2(0.8, 0.8) });
      rimTorus(rimMat);
      for (const s of [-1, 1]) {
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.035 * Math.max(0.7, k), 0.008, 10, 24, Math.PI), rimMat);
        handle.position.set(s * (R + 0.008), H - 0.012, 0);
        handle.rotation.y = Math.PI / 2;
        g.add(handle);
      }
      if (style === 'doll') {
        const bow = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), new THREE.MeshStandardMaterial({ color: col2, roughness: 0.6 }));
        bow.scale.set(1.6, 0.7, 0.7); bow.position.set(0, H * 0.7, R + 0.01);
        g.add(bow);
      }
    } else if (style === 'plastic' || style === 'claw') {
      const slots = TX.slotTexture(style === 'claw');
      slots.repeat.set(style === 'claw' ? 4 : 10, 1);
      const mat = new THREE.MeshStandardMaterial({ color: col, roughness: style === 'claw' ? 0.15 : 0.45, metalness: style === 'claw' ? 0.1 : 0, alphaMap: slots, transparent: false, alphaTest: 0.5, side: THREE.DoubleSide });
      add(new THREE.Mesh(new THREE.LatheGeometry(profile(0.002), 40), mat));
      floorDisc(new THREE.MeshStandardMaterial({ color: col.clone().multiplyScalar(0.85), roughness: 0.5 }));
      rimTorus(new THREE.MeshStandardMaterial({ color: col2, roughness: 0.35, metalness: style === 'claw' ? 0.8 : 0 }), 0.013);
      if (style === 'claw') {
        const glass = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.006, R + 0.006, 0.08, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.18, roughness: 0.05, side: THREE.DoubleSide }));
        glass.position.y = H + 0.04;
        g.add(glass);
      }
    } else if (style === 'wire') {
      const grid = TX.slotTexture(false, true);
      grid.repeat.set(12, 4);
      const mat = new THREE.MeshStandardMaterial({ color: look.color || '#d7d9d6', roughness: 0.3, metalness: 0.9, alphaMap: grid, alphaTest: 0.5, side: THREE.DoubleSide });
      add(new THREE.Mesh(new THREE.LatheGeometry(profile(0), 40), mat));
      floorDisc(mat);
      // its rim takes the second colour (it was always chrome, so the Frosted Wire Basket was the Wire Basket's twin)
      rimTorus(new THREE.MeshStandardMaterial({ color: look.color2 ? col2 : 0xcfd2cf, roughness: 0.25, metalness: 1 }), 0.006);
    } else if (style === 'bag') {
      const pts = [];
      for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(r0 * 0.9 + (R * 1.05 - r0 * 0.9) * Math.sin(t * Math.PI * 0.6) + Math.sin(t * Math.PI) * 0.02, t * H * 1.05)); }
      const cloth = TX.matTexture({ size: 256, base: [col.r * 255, col.g * 255, col.b * 255], line: [245, 238, 222] });
      cloth.repeat.set(3, 1);
      add(new THREE.Mesh(new THREE.LatheGeometry(pts, 40), new THREE.MeshStandardMaterial({ map: cloth, roughness: 0.95, side: THREE.DoubleSide })));
      floorDisc(new THREE.MeshStandardMaterial({ map: cloth, roughness: 0.95 }));
      rimTorus(new THREE.MeshStandardMaterial({ color: col2, roughness: 0.9 }), 0.008);
      const cord = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 8, 20), new THREE.MeshStandardMaterial({ color: 0xf1e7d2, roughness: 0.9 }));
      cord.position.set(0, H * 1.05, R + 0.02); g.add(cord);
    } else if (style === 'floatie') {
      const stripes = TX.stripeTexture(look.color || '#ff8fa3', look.color2 || '#fff4e0');
      const ring = add(new THREE.Mesh(new THREE.TorusGeometry(R + 0.012, 0.04, 20, 48), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.25, metalness: 0 })));
      ring.rotation.x = Math.PI / 2; ring.position.y = H - 0.04;
      const net = TX.slotTexture(false, true); net.repeat.set(10, 3);
      add(new THREE.Mesh(new THREE.LatheGeometry(profile(0), 32), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, alphaMap: net, alphaTest: 0.5, side: THREE.DoubleSide })));
      floorDisc(new THREE.MeshStandardMaterial({ color: 0x9ed8e6, roughness: 0.5 }));
    } else if (style === 'log') {
      const bark = TX.woodTexture({ w: 256, h: 256, planks: 1, base: [110, 78, 52], dark: [58, 40, 28], seed: 17 });
      bark.repeat.set(3, 1);
      add(new THREE.Mesh(new THREE.LatheGeometry(profile(0.01), 28), new THREE.MeshStandardMaterial({ map: bark, roughness: 0.95, side: THREE.DoubleSide })));
      floorDisc(new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 1 }));
      const rings = new THREE.Mesh(new THREE.RingGeometry(R - 0.01, R + 0.025, 40), new THREE.MeshStandardMaterial({ color: 0xd8b387, roughness: 0.8, side: THREE.DoubleSide }));
      rings.rotation.x = -Math.PI / 2; rings.position.y = H + 0.002; g.add(rings);
      const moss = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshStandardMaterial({ color: 0x6f8f4e, roughness: 1 }));
      // ON the rim (it sat 5 cm inside it, over the opening, where a ball passed through it: shots-baskets found it)
      moss.scale.set(1.5, 0.5, 1); moss.position.set(R * Math.cos(0.7), H + 0.004, R * Math.sin(0.7)); moss.rotation.y = Math.PI / 2 - 0.7; g.add(moss);   // lying along the rim
    } else if (style === 'tub') {
      // THE ENAMEL WASH TUB: a solid glossy lathe, the band under a dark rolled rim, two little side handles
      const mat = new THREE.MeshStandardMaterial({ map: TX.tubEnamelTexture(look.color, look.color2), roughness: 0.22, metalness: 0.05, side: THREE.DoubleSide });
      add(new THREE.Mesh(new THREE.LatheGeometry(profile(0.004), 48), mat));
      floorDisc(new THREE.MeshStandardMaterial({ color: col, roughness: 0.25 }));
      const rimMat = new THREE.MeshStandardMaterial({ color: col2, roughness: 0.3 });
      rimTorus(rimMat, 0.012);
      sideHandles(rimMat, 0.03, 0.006);
    } else if (style === 'rope') {
      // THE ROPE COIL BASKET: coiled cotton rope stitched round, a fat rope rim and two rope loops
      const map = TX.ropeTexture(look.color, look.color2);
      const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.95, side: THREE.DoubleSide });
      add(new THREE.Mesh(new THREE.LatheGeometry(profile(0.012), 48), mat));
      floorDisc(new THREE.MeshStandardMaterial({ map: TX.ropeFloorTexture(look.color), roughness: 0.95 }));
      const ropeRim = TX.ropeTexture(look.color, look.color); ropeRim.repeat.set(28, 1);
      const rimMat = new THREE.MeshStandardMaterial({ map: ropeRim, roughness: 0.95 });
      rimTorus(rimMat, 0.014);
      sideHandles(rimMat, 0.032, 0.008);
    } else if (style === 'suitcase') {
      // THE OPEN SUITCASE: a round train case in tan leather, straight sided, its lid propped open against the back
      // (just past upright, so it leans back and never over the opening), lined in pink satin, two brass catches
      const leather = new THREE.MeshStandardMaterial({ map: TX.leatherTexture(look.color, look.color2), roughness: 0.55, side: THREE.DoubleSide });
      const rb = r0 + 0.015;
      const pts = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(rb + (R - rb) * t + Math.sin(t * Math.PI) * 0.004, t * H)); }
      add(new THREE.Mesh(new THREE.LatheGeometry(pts, 48), leather));
      const fl = new THREE.Mesh(new THREE.CircleGeometry(rb, 40), new THREE.MeshStandardMaterial({ color: 0xe9b7c0, roughness: 0.6 }));
      fl.rotation.x = -Math.PI / 2; fl.position.y = 0.012; fl.receiveShadow = true; g.add(fl);
      const trim = new THREE.MeshStandardMaterial({ color: col2, roughness: 0.5 });
      rimTorus(trim, 0.009);
      const hinge = new THREE.Group();
      hinge.position.set(0, H, -R);
      hinge.rotation.x = SUITCASE_LID.angle;   // 95 degrees: open, leaning back a little (the physics builds the same lid)
      const lining = new THREE.MeshStandardMaterial({ map: TX.tuftedLiningTexture('#e9b7c0', look.color2), roughness: 0.45 });
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(R + SUITCASE_LID.over, R + SUITCASE_LID.over, SUITCASE_LID.thick, 48), [leather, leather, lining]);
      lid.position.set(0, SUITCASE_LID.thick / 2, R + SUITCASE_LID.over);
      lid.castShadow = true;
      hinge.add(lid);
      g.add(hinge);
      const brass = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.85, roughness: 0.3 });
      for (const a of [-0.36, 0.36]) {
        const c = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.024, 0.008), brass);
        c.position.set(Math.sin(a) * (R + 0.003), H - 0.016, Math.cos(a) * (R + 0.003));
        c.rotation.y = a;
        g.add(c);
      }
    } else if (style === 'wagon') {
      // THE LITTLE RED WAGON, 24 Sep. Stephen: "The wagon basket has no bottom to it so it looks dumb ... or there wouldn't
      // be a basket in the wagon cuz you're just throwing your socks into the wagon." The tin tub is gone: THE WAGON IS
      // THE BASKET. An eight sided red bed as tall as every basket, with its own red floor, a rolled steel lip round the
      // mouth (the basket's rim, exactly where the ball's world keeps it), four wheels, the pull handle stood up at the
      // back left like it is about to be taken somewhere. The bed's flat sides stand 4 mm outside the round wall the
      // physics keeps (its inscribed circle), so a ball resting against the wall never shows through, and its corners
      // stand only 8 percent further out than the lip: a lob into a corner meets the lip, as it would a rim.
      const red = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.1, side: THREE.DoubleSide });
      const redIn = new THREE.MeshStandardMaterial({ color: col.clone().multiplyScalar(0.8), roughness: 0.5, metalness: 0.08 });
      const steel = new THREE.MeshStandardMaterial({ color: col2, metalness: 0.6, roughness: 0.35 });
      const oct = 1 / Math.cos(Math.PI / 8);   // an octagon's corner radius over its inscribed circle
      const Rb = (R + 0.004) * oct, rb = (r0 * 0.96 + 0.004) * oct;
      const bed = new THREE.Mesh(new THREE.CylinderGeometry(Rb, rb, H - 0.012, 8, 1, true), red);
      bed.rotation.y = Math.PI / 8; bed.position.y = 0.012 + (H - 0.012) / 2; add(bed);
      // the floor: a red octagon, so the socks land on wagon and not on nothing
      const floorGeo = new THREE.CircleGeometry(rb, 8).rotateZ(Math.PI / 8).rotateX(-Math.PI / 2);
      const floor = new THREE.Mesh(floorGeo, redIn); floor.position.y = 0.012; floor.receiveShadow = true; g.add(floor);
      // a rolled steel lip round the mouth: the rim every basket has, at the radius the physics keeps
      rimTorus(steel, 0.011);
      const rubber = new THREE.MeshStandardMaterial({ color: 0x232323, roughness: 0.85 });
      const hub = new THREE.MeshStandardMaterial({ color: 0xd8d8d0, metalness: 0.6, roughness: 0.35 });
      // the four wheels are ONE mesh and the four hubs another (draw calls: dev/perf.mjs), just outside the flat sides
      const flat = Rb * Math.cos(Math.PI / 8);
      const wheelGeos = [], hubGeos = [], m4 = new THREE.Matrix4(), rx = new THREE.Matrix4().makeRotationX(Math.PI / 2);
      for (const wx of [-0.62, 0.62]) for (const wz of [-1, 1]) {
        m4.makeTranslation(wx * R, 0.028, wz * (flat + 0.004)).multiply(rx);
        wheelGeos.push(new THREE.CylinderGeometry(0.028, 0.028, 0.014, 20).applyMatrix4(m4));
        hubGeos.push(new THREE.CylinderGeometry(0.011, 0.011, 0.016, 12).applyMatrix4(m4));
      }
      g.add(new THREE.Mesh(mergeGeometries(wheelGeos), rubber), new THREE.Mesh(mergeGeometries(hubGeos), hub));
      for (const q of [...wheelGeos, ...hubGeos]) q.dispose();
      // the handle stands off the bed's flat end (an octagon's side is cos 22.5 degrees of its corner)
      const handleX = -flat - 0.008;
      const tongue = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.26, 10), red);
      tongue.position.set(handleX, 0.012 + 0.13, -0.012); g.add(tongue);
      const link = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.03), red);
      link.position.set(-flat - 0.004, 0.04, -0.012); g.add(link);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.07, 12), rubber);
      grip.rotation.x = Math.PI / 2; grip.position.set(handleX, 0.012 + 0.26, -0.012); g.add(grip);
    } else if (style === 'umbrella') {
      // THE UPSIDE DOWN UMBRELLA: the canopy is the bowl, eight panels in two colours, a rib down every seam with a
      // cap at its tip, the rim scalloped between the ribs. Its handle hooks over the BACK rim: a shaft standing up
      // the middle would stand in the ball's path, and the physics has no pole to bounce off.
      // a little fuller than a basket's wall (outside the physics wall, where a bulge can never hide a ball). ⛔ Not
      // much: a basket is taller than it is wide, and at 2.6 cm of bulge the canopy became a striped beach ball.
      const canopy = new THREE.LatheGeometry(profile(0.014, 16), 64);
      const pos = canopy.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), t = y / H;
        const dip = 0.018 * (1 - Math.abs(Math.cos(4 * Math.atan2(z, x)))) * t * t * t * t;
        pos.setY(i, y - dip);
      }
      canopy.computeVertexNormals();
      add(new THREE.Mesh(canopy, new THREE.MeshStandardMaterial({ map: TX.umbrellaTexture(look.color, look.color2), roughness: 0.7, side: THREE.DoubleSide })));
      floorDisc(new THREE.MeshStandardMaterial({ map: TX.umbrellaFloorTexture(look.color, look.color2), roughness: 0.7 }));
      // the eight ribs are ONE mesh and their eight points another (sixteen meshes were sixteen draw calls, and the
      // umbrella basket took a Mountain Load over its 120: dev/perf.mjs)
      const rib = new THREE.MeshStandardMaterial({ color: 0x3c3c40, metalness: 0.6, roughness: 0.4 });
      const ribGeos = [], tipGeos = [];
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;   // on the seams between the panels, where the rim peaks
        const path = new THREE.CatmullRomCurve3(profile(0.014, 8).map((p) => new THREE.Vector3(Math.cos(a) * (p.x - 0.002), p.y, Math.sin(a) * (p.x - 0.002))));
        ribGeos.push(new THREE.TubeGeometry(path, 16, 0.0022, 5, false));
        // the rib runs on past the canopy's edge into a little point, the way an umbrella's does
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.022, 6), rib);
        tip.position.set(Math.cos(a) * (R + 0.011), H + 0.004, Math.sin(a) * (R + 0.011));
        tip.lookAt(Math.cos(a) * (R + 0.5), H + 0.2, Math.sin(a) * (R + 0.5));
        tip.rotateX(Math.PI / 2);
        tip.updateMatrix();
        tipGeos.push(tip.geometry.clone().applyMatrix4(tip.matrix));
        tip.geometry.dispose();
      }
      g.add(new THREE.Mesh(mergeGeometries(ribGeos), rib), new THREE.Mesh(mergeGeometries(tipGeos), rib));
      for (const q of [...ribGeos, ...tipGeos]) q.dispose();
      const wood = new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.5 });
      // the shaft stands behind the canopy at the back left, where she can see it beside the canopy, and the crook
      // comes over the rim and hooks inside
      const hx = -0.06, rimZ = Math.sqrt(R * R - hx * hx);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, H - 0.03, 10), wood);
      shaft.position.set(hx, 0.03 + (H - 0.03) / 2, -(rimZ + 0.032)); g.add(shaft);
      const crook = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 8, 20, Math.PI), wood);
      crook.rotation.y = Math.PI / 2;
      crook.position.set(hx, H, -(rimZ + 0.032 - 0.022)); g.add(crook);
    } else if (style === 'paper') {
      // THE BROWN PAPER GROCERY BAG, 24 Sep. Stephen: "doesn't look like a bag at all. It still looks like a basket." It was
      // a round lathe with four soft bulges. It is a SQUARE bag now: flat kraft sides that meet in four creases, a flat
      // square base, and the top rolled down into a fat round cuff, the way a real bag's mouth goes round when it is
      // rolled. The square is drawn OUTSIDE the round wall the physics keeps (its inscribed circle is that wall plus
      // 4 mm), the sides blend into the circle over the top third so the cuff sits flush, and the mouth IS the rim the
      // ball's world keeps. Vertex colours darken the creases; a slight crumple keeps it from reading as a box.
      const seg = 64, rows = 20, TAU = Math.PI * 2;
      const pos = [], uv = [], colr = [], idx = [];
      const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
      const radiusAt = (t, a) => {
        const rt = r0 * 0.96 + (R - r0 * 0.96) * t;
        const c = Math.cos(a), sn = Math.sin(a);
        const sq = (rt + 0.004) / Math.pow(Math.pow(Math.abs(c), 6) + Math.pow(Math.abs(sn), 6), 1 / 6);   // a square with soft corners
        const round = sm(0.6, 0.92, t);
        const crumple = 0.0035 * Math.sin(6 * a + 4 * t) * Math.sin(Math.PI * t) * (1 - round);
        return sq * (1 - round) + (rt + 0.002) * round + crumple;
      };
      for (let j2 = 0; j2 <= rows; j2++) {
        const t = j2 / rows, round = sm(0.6, 0.92, t);
        for (let i2 = 0; i2 <= seg; i2++) {
          const a = (i2 / seg) * TAU, r = radiusAt(t, a);
          pos.push(r * Math.cos(a), t * H, r * Math.sin(a));
          uv.push((i2 / seg) * 2, t);
          const crease = Math.pow((1 - Math.cos(4 * a)) / 2, 8) * (1 - round);   // the four vertical folds
          const k2 = 1 - 0.28 * crease;
          colr.push(k2, k2, k2);
        }
      }
      for (let j2 = 0; j2 < rows; j2++) for (let i2 = 0; i2 < seg; i2++) {
        const a0 = j2 * (seg + 1) + i2, a1 = a0 + 1, b0 = a0 + seg + 1, b1 = b0 + 1;
        idx.push(a0, b0, a1, a1, b0, b1);
      }
      const bag = new THREE.BufferGeometry();
      bag.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      bag.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      bag.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
      bag.setIndex(idx);
      bag.computeVertexNormals();
      const kraft = TX.paperBagTexture(look.color);
      add(new THREE.Mesh(bag, new THREE.MeshStandardMaterial({ map: kraft, vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })));
      // the flat square base, the same soft square as the bottom row of the sides
      const base = new THREE.Shape();
      for (let i2 = 0; i2 <= seg; i2++) { const a = (i2 / seg) * TAU, r = radiusAt(0, a) - 0.001; if (i2 === 0) base.moveTo(r * Math.cos(a), r * Math.sin(a)); else base.lineTo(r * Math.cos(a), r * Math.sin(a)); }
      const baseMesh = new THREE.Mesh(new THREE.ShapeGeometry(base), new THREE.MeshStandardMaterial({ map: kraft, roughness: 0.95 }));
      baseMesh.rotation.x = -Math.PI / 2; baseMesh.position.y = 0.012; baseMesh.receiveShadow = true; g.add(baseMesh);
      const cuff = TX.paperBagTexture(look.color2); cuff.repeat.set(6, 1);
      rimTorus(new THREE.MeshStandardMaterial({ map: cuff, roughness: 0.95 }), 0.016);
    } else if (style === 'felt') {
      // THE WOOL FELT BIN: soft grey felt with its top folded over outside, two leather loops
      const felt = new THREE.MeshStandardMaterial({ map: TX.feltTexture(look.color), roughness: 1, side: THREE.DoubleSide });
      add(new THREE.Mesh(new THREE.LatheGeometry(profile(0.003), 48), felt));
      floorDisc(new THREE.MeshStandardMaterial({ map: TX.feltTexture(look.color), roughness: 1 }));
      const foldTex = TX.feltTexture(look.color); foldTex.repeat.set(8, 1);
      const fold = new THREE.MeshStandardMaterial({ map: foldTex, color: 0xdcdcdc, roughness: 1, side: THREE.DoubleSide });
      const band = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.008, R + 0.006, 0.04, 48, 1, true), fold);
      band.position.y = H - 0.02; add(band);
      rimTorus(fold, 0.008);
      sideHandles(new THREE.MeshStandardMaterial({ color: col2, roughness: 0.55 }), 0.03, 0.006);
    } else if (style === 'bread') {
      // THE SUNDAY BREAD BASKET: golden wicker with the checked napkin still in it, lining the top of the wall and
      // its four corners hanging over the rim
      const map = this.wicker.map.clone(); map.needsUpdate = true; map.repeat.set(3, 1);
      const nrm = this.wicker.normal.clone(); nrm.needsUpdate = true; nrm.repeat.set(3, 1);
      const mat = new THREE.MeshStandardMaterial({ map, color: col, normalMap: nrm, normalScale: new THREE.Vector2(1.2, 1.2), roughness: 0.8, side: THREE.DoubleSide });
      add(new THREE.Mesh(new THREE.LatheGeometry(profile(), 48), mat));
      floorDisc(new THREE.MeshStandardMaterial({ map, color: col, roughness: 0.85 }));
      rimTorus(new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, normalMap: nrm, normalScale: new THREE.Vector2(0.8, 0.8) }));
      const cloth = new THREE.MeshStandardMaterial({ map: TX.ginghamTexture(look.color2), roughness: 0.9, side: THREE.DoubleSide });
      // inside the top of the wall, 1 mm in from the wicker
      const band = [];
      for (let i = 0; i <= 4; i++) { const t = 0.7 + (i / 4) * 0.3; band.push(new THREE.Vector2(r0 + (R - r0) * t + Math.sin(t * Math.PI) * 0.006 - 0.002, t * H)); }
      add(new THREE.Mesh(new THREE.LatheGeometry(band, 48), cloth));
      // the four corners over the rim, each a triangle from the rim out and down
      for (let k = 0; k < 4; k++) {
        const a = Math.PI / 4 + (k * Math.PI) / 2, w = 0.34;
        const P = (ang, rr, y) => [Math.cos(ang) * rr, y, Math.sin(ang) * rr];
        // it goes out over the rim first, then hangs: two bends, not one flat flag (the first cut was a flag)
        const A = P(a - w, R + 0.006, H + 0.006), B = P(a + w, R + 0.006, H + 0.006), A2 = P(a - w * 0.7, R + 0.02, H - 0.004), B2 = P(a + w * 0.7, R + 0.02, H - 0.004), Cn = P(a, R + 0.03, H - 0.075);
        const v = [...A, ...B, ...A2, ...B, ...B2, ...A2, ...A2, ...B2, ...Cn];
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0.15, 0.8, 1, 1, 0.85, 0.8, 0.15, 0.8, 0.15, 0.8, 0.85, 0.8, 0.5, 0], 2));
        geo.computeVertexNormals();
        add(new THREE.Mesh(geo, cloth));
      }
    }
  }
  setBasketRadius(r) { this._basketMesh(r); }

  setBasketTilt(tx, tz) {
    this._tilt = [tx, tz];
    this.basketGroup.rotation.set(tx, 0, tz);
  }

  _oddBin() {
    const B = ODDBIN;
    const g = new THREE.Group();
    g.position.set(B.x, 0, B.z);
    this.room.add(g);
    // A LITTLE WOODEN CRATE, the kind pegs are kept in: one mesh, the same walls in the same places, with a woven
    // name tape leaning out from its front lip
    const crateTex = TX.wornWoodTexture({ w: 256, h: 256, planks: 3, base: [196, 150, 100], dark: [120, 80, 50], pale: [226, 190, 140], seed: 83 });
    const m = new THREE.MeshStandardMaterial({ map: crateTex, roughness: 0.7 });
    const geos = [];
    const add = (w, h, d, x, y, z, rx = 0) => { const b = new RoundedBoxGeometry(w, h, d, 1, Math.min(w, h, d) * 0.3); if (rx) b.rotateX(rx); b.translate(x, y, z); geos.push(b); };
    add(B.halfW * 2, B.wallT, B.halfD * 2, 0, B.wallT / 2, 0);
    add(B.wallT, B.height, B.halfD * 2, -B.halfW, B.height / 2, 0);
    add(B.wallT, B.height, B.halfD * 2, B.halfW, B.height / 2, 0);
    add(B.halfW * 2, B.height, B.wallT, 0, B.height / 2, -B.halfD);
    add(B.halfW * 2, B.height, B.wallT, 0, B.height / 2, B.halfD);
    for (const s of [-1, 1]) add(B.halfW * 2, 0.004, 0.06, 0, B.height - 0.014, s * (B.halfD + 0.026), s * 0.55);
    const tin = new THREE.Mesh(mergeGeometries(geos), m);
    tin.castShadow = true; tin.receiveShadow = true;
    g.add(tin);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.192, 0.064), new THREE.MeshStandardMaterial({ map: TX.labelTexture('ODD SOCKS', { bg: '#fbfaf6', ink: '#1d2640', font: '700 33px "Arial Narrow", "Helvetica Neue", Arial, sans-serif', tape: '#cf3a2b' }), roughness: 0.7 }));
    const holder = new THREE.Group();
    holder.position.set(0, B.height - 0.014, B.halfD + 0.026); holder.rotation.x = 0.55;
    label.position.set(0, 0.0026, 0); label.rotation.set(-Math.PI / 2, 0, 0);
    holder.add(label); g.add(holder);
    this.binGroup = g;
  }

  _shelf() {
    // a shelf above the dryer with a jar and a plant: the room reads as lived in
    const T = TABLE;
    const wood = new THREE.MeshStandardMaterial({ color: 0xa8774a, roughness: 0.6 });   // bare wood, like the bench
    const SH = WALL_SHELF;
    // one group, so the shadow budget can find the shelf and everything on it (7.10)
    const sg = new THREE.Group();
    sg.userData.roomProps = true;
    this.room.add(sg);
    const shelf = new THREE.Mesh(new RoundedBoxGeometry(SH.x1 - SH.x0, 0.03, 0.16, 2, 0.006), wood);
    shelf.position.set((SH.x0 + SH.x1) / 2, SH.y, T.back + 0.08);
    shelf.name = 'radioShelf';
    shelf.castShadow = true; shelf.receiveShadow = true;
    sg.add(shelf);
    const jarMat = new THREE.MeshPhysicalMaterial({ color: 0xdcebe6, roughness: 0.1, transparent: true, opacity: 0.45, clearcoat: 1 });
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 24), jarMat);
    jar.position.set(-0.42, 0.935, T.back + 0.08);
    sg.add(jar);
    const pins = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.07, 20), new THREE.MeshStandardMaterial({ color: 0xd9a47a, roughness: 0.8 }));
    pins.position.set(-0.42, 0.91, T.back + 0.08);
    sg.add(pins);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.038, 0.08, 20), new THREE.MeshStandardMaterial({ color: 0xc0714a, roughness: 0.8 }));
    pot.position.set(0.45, 0.915, T.back + 0.08);
    pot.castShadow = true;
    sg.add(pot);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x5f8a4e, roughness: 0.7, side: THREE.DoubleSide });
    for (let i = 0; i < 9; i++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 6), leafMat);
      const a = (i / 9) * Math.PI * 2;
      leaf.scale.set(0.45, 0.18, 1.2);
      leaf.position.set(0.45 + Math.cos(a) * 0.04, 0.99 + (i % 3) * 0.02, T.back + 0.08 + Math.sin(a) * 0.04);
      leaf.rotation.set(0.6 * Math.cos(a), -a, 0.6 * Math.sin(a));
      leaf.castShadow = true;
      sg.add(leaf);
    }
    const detergent = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.14, 0.06, 2, 0.012), new THREE.MeshStandardMaterial({ color: 0x6f9fb3, roughness: 0.45 }));
    detergent.position.set(0.2, 0.945, T.back + 0.08);
    detergent.castShadow = true;
    sg.add(detergent);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0xf2eee2, roughness: 0.4 }));
    cap.position.set(0.22, 1.025, T.back + 0.08);
    sg.add(cap);
  }

  // ---------- ball styles (Rush cosmetics, DESIGN 9.5): the collider never changes ----------
  setBallStyle(roll = 'tight') {
    if (roll === this.ballRoll) return;
    this.ballRoll = roll;
    const geo = ballGeometry(roll);
    for (const pool of [this.ballPool, this.heldBallPool]) {
      const old = pool.mesh.geometry;
      const g = geo.clone();
      g.setAttribute('aTile', pool.tile);
      g.setAttribute('aFlags', pool.flags);
      pool.mesh.geometry = g;
      old.dispose();
    }
  }

  // ---------- little puffs: a pair rolling up, a ball landing in the basket ----------
  puff(p, { color = 0xfff3d6, count = 14, speed = 0.35, size = 60, kind = 'sparkle', life = 0.55 } = {}) {
    if (!this.puffs) {
      const N = 160;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      g.setAttribute('alpha', new THREE.BufferAttribute(new Float32Array(N), 1));
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      g.setAttribute('psize', new THREE.BufferAttribute(new Float32Array(N), 1));
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { uMap: { value: TX.particleTexture('sparkle') }, uPx: { value: this.r.getPixelRatio() } },
        // each puff keeps its own size (two puffs can overlap); colours are linear and encoded on output
        vertexShader: 'attribute float alpha; attribute float psize; attribute vec3 color; uniform float uPx; varying float vA; varying vec3 vC; void main(){ vA = alpha; vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = psize * uPx * (0.4 + alpha * 0.8) / -mv.z; gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform sampler2D uMap; varying float vA; varying vec3 vC; void main(){ vec4 t = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(vC * t.rgb, t.a * vA);\n#include <colorspace_fragment>\n}',
      });
      this.puffs = new THREE.Points(g, mat);
      this.puffs.frustumCulled = false;
      this.puffs.renderOrder = 5;
      this.scene.add(this.puffs);
      this.puffData = Array.from({ length: N }, () => ({ x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, age: 9, life: 1, size: 60, c: new THREE.Color() }));
      this.puffNext = 0;
    }
    const c = new THREE.Color(color);
    for (let i = 0; i < count; i++) {
      const d = this.puffData[this.puffNext];
      this.puffNext = (this.puffNext + 1) % this.puffData.length;
      const a = Math.random() * Math.PI * 2, e = Math.random() * 0.9 + 0.2;
      const s = speed * (0.5 + Math.random() * 0.8);
      Object.assign(d, { x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * Math.cos(e) * s, vy: Math.sin(e) * s, vz: Math.sin(a) * Math.cos(e) * s, age: 0, life: life * (0.7 + Math.random() * 0.6), size });
      d.c.copy(c).offsetHSL(0, 0, (Math.random() - 0.5) * 0.15);
    }
    void kind;
  }

  _stepPuffs(dt) {
    if (!this.puffs) return;
    const pos = this.puffs.geometry.attributes.position, al = this.puffs.geometry.attributes.alpha, col = this.puffs.geometry.attributes.color, ps = this.puffs.geometry.attributes.psize;
    let live = false;
    this.puffData.forEach((d, i) => {
      if (d.age >= d.life) { if (al.getX(i) !== 0) { al.setX(i, 0); live = true; } return; }
      live = true;
      d.age += dt;
      d.vy -= 0.6 * dt;
      d.vx *= 0.96; d.vz *= 0.96;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      pos.setXYZ(i, d.x, d.y, d.z);
      al.setX(i, Math.max(0, 1 - d.age / d.life));
      col.setXYZ(i, d.c.r, d.c.g, d.c.b);
      ps.setX(i, d.size);
    });
    if (live) { pos.needsUpdate = true; al.needsUpdate = true; col.needsUpdate = true; ps.needsUpdate = true; }
  }

  // STEAM AND WARM AIR: big soft wisps that rise and thin out. One draw call, and only while a wisp is alive.
  // Reduce motion draws none.
  steam(p, { count = 5, spread = 0.05, size = 200, rise = 0.13, out = 0, life = 1.5, alpha = 0.34 } = {}) {
    if (this.reduceMotion) return;
    if (!this.steamPts) {
      const N = 40;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      g.setAttribute('alpha', new THREE.BufferAttribute(new Float32Array(N), 1));
      g.setAttribute('psize', new THREE.BufferAttribute(new Float32Array(N), 1));
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { uMap: { value: TX.particleTexture('dust') }, uPx: { value: this.r.getPixelRatio() } },
        vertexShader: 'attribute float alpha; attribute float psize; uniform float uPx; varying float vA; void main(){ vA = alpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = psize * uPx / -mv.z; gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform sampler2D uMap; varying float vA; void main(){ float a = texture2D(uMap, gl_PointCoord).a * vA; gl_FragColor = vec4(vec3(1.0, 0.985, 0.96), a);\n#include <colorspace_fragment>\n}',
      });
      this.steamPts = new THREE.Points(g, mat);
      this.steamPts.frustumCulled = false; this.steamPts.renderOrder = 6; this.steamPts.visible = false;
      this.scene.add(this.steamPts);
      this.steamData = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, age: 9, life: 1, size: 100, a: 0.3 }));
      this.steamNext = 0;
    }
    for (let i = 0; i < count; i++) {
      const d = this.steamData[this.steamNext];
      this.steamNext = (this.steamNext + 1) % this.steamData.length;
      // its own dice: drawing never takes a number from the stream the game plays with
      const u = () => { this._sd = (Math.imul(this._sd || 7919, 1664525) + 1013904223) | 0; return (this._sd >>> 8) / 16777216; };
      const r = () => u() - 0.5;
      Object.assign(d, { x: p.x + r() * spread * 2, y: p.y + r() * spread, z: p.z + r() * spread, vx: r() * 0.05, vy: rise * (0.6 + u() * 0.7), vz: out * (0.5 + u()) + r() * 0.03, age: -i * 0.05, life: life * (0.7 + u() * 0.6), size: size * (0.7 + u() * 0.6), a: alpha });
    }
  }

  // fresh from the dryer: for a few seconds the heap gives off warm air
  warmHeap(sec = 6) { this._warm = sec; this._warmT = 0; }

  _stepSteam(dt) {
    if (this._warm > 0 && !this.reduceMotion) {
      this._warm -= dt; this._warmT -= dt;
      if (this._warmT <= 0) { this._warmT = 0.38; this.steam({ x: Math.sin(this.clock * 7.3) * 0.25, y: 0.07, z: 0.08 + Math.sin(this.clock * 4.1 + 1) * 0.3 }, { count: 1, size: 230, rise: 0.11, life: 1.8, alpha: 0.2 * Math.min(1, this._warm / 2) }); }
    }
    if (!this.steamPts) return;
    const pos = this.steamPts.geometry.attributes.position, al = this.steamPts.geometry.attributes.alpha, ps = this.steamPts.geometry.attributes.psize;
    let live = false;
    this.steamData.forEach((d, i) => {
      if (d.age >= d.life) { al.setX(i, 0); return; }
      live = true;
      d.age += dt;
      if (d.age < 0) { al.setX(i, 0); return; }
      d.vy *= 1 - dt * 0.5; d.vz *= 1 - dt * 1.6;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      const k = d.age / d.life;
      pos.setXYZ(i, d.x, d.y, d.z);
      al.setX(i, d.a * Math.sin(Math.min(1, k * 2.2) * Math.PI * 0.5) * (1 - k * k));
      ps.setX(i, d.size * (0.6 + 0.9 * k));
    });
    this.steamPts.visible = live;
    if (live) { pos.needsUpdate = true; al.needsUpdate = true; ps.needsUpdate = true; }
  }

  // a quick squash of the basket when a ball lands in it
  bumpBasket() { this.basketBump = 1; }

  // ---------- shot trails ----------
  setTrail(kind) {
    this.trailKind = kind || null;
    if (!kind) { if (this.trail) this.trail.visible = false; return; }
    if (!this.trail) {
      const N = 90;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      g.setAttribute('alpha', new THREE.BufferAttribute(new Float32Array(N), 1));
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { uMap: { value: null }, uColor: { value: new THREE.Color() }, uSize: { value: 40 }, uPx: { value: this.r.getPixelRatio() } },
        vertexShader: 'attribute float alpha; varying float vA; uniform float uSize; uniform float uPx; void main(){ vA = alpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = uSize * uPx * (0.6 + alpha * 0.6) / -mv.z; gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform sampler2D uMap; uniform vec3 uColor; varying float vA; void main(){ vec4 t = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(uColor * t.rgb, t.a * vA);\n#include <colorspace_fragment>\n}',
      });
      this.trail = new THREE.Points(g, mat);
      this.trail.frustumCulled = false;
      this.scene.add(this.trail);
      this.trailData = Array.from({ length: N }, () => ({ x: 0, y: -9, z: 0, age: 9, life: 1, vx: 0, vy: 0, vz: 0 }));
      this.trailNext = 0;
    }
    const m = this.trail.material;
    const T = TRAILS[kind] || TRAILS.sparkle;
    m.uniforms.uMap.value = TX.particleTexture(kind);
    m.uniforms.uColor.value.set(T.color);
    m.uniforms.uSize.value = T.size;
    this.trail.visible = true;
  }

  emitTrail(p, v) {
    if (!this.trail || !this.trailKind) return;
    const d = this.trailData[this.trailNext];
    this.trailNext = (this.trailNext + 1) % this.trailData.length;
    const j = () => (Math.random() - 0.5) * 0.02;
    const x = p.x + j(), y = p.y + j(), z = p.z + j();
    Object.assign(d, { x, y, z, age: 0, hold: false, ...trailSpawn(this.trailKind, v, j) });
    return (this.trailNext + this.trailData.length - 1) % this.trailData.length;
  }

  // One Firefly (DESIGN-T2 phase 8): a sprite that stays on the ball's path, a little behind it, at full light, until
  // the shot is over; then it is let go and fades like any other
  holdTrail(i, p) {
    const d = this.trailData && this.trailData[i];
    if (!d) return;
    Object.assign(d, { x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, hold: true });
  }

  releaseTrail(i) {
    const d = this.trailData && this.trailData[i];
    if (d && d.hold) Object.assign(d, { hold: false, age: 0 });
  }

  _stepTrail(dt) {
    if (!this.trail || !this.trail.visible) return;
    const pos = this.trail.geometry.attributes.position, al = this.trail.geometry.attributes.alpha;
    this.trailData.forEach((d, i) => {
      d.age += dt;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      const k = d.hold ? 0 : d.age / d.life;
      pos.setXYZ(i, d.x, k < 1 ? d.y : -9, d.z);
      al.setX(i, trailAlpha(this.trailKind, k, d.age, i));
    });
    pos.needsUpdate = true;
    al.needsUpdate = true;
  }

  // ---------- basket styles (DESIGN 9.5) ----------
  setBasketStyle(look) {
    this.basketLook = look || null;
    this._basketMesh(this.basketRadius || BASKET.radius);
  }

  // the room's basket (DESIGN-T2 phase 8): the one she has equipped, at its own size, in one build
  setBasket(look, radius) {
    this.basketLook = look || null;
    this._basketMesh(radius);
  }

  // THE ODD BIN'S NOTE (DESIGN-T2 phase 8, tomorrow): a slip of paper tucked in the Bin, standing up out of it at the
  // back, when the next Laundry Day Load will bring a mate home. At room size its words are too small to read: they
  // are in the Odd Bin's sheet; here it is the sign that something is written.
  setOddBinNote(text) {
    const g = this.binGroup;
    if (!g) return;
    if (this.binNote && this.binNote.userData.text === text) return;
    if (this.binNote) { g.remove(this.binNote); disposeTree(this.binNote); this.binNote = null; }
    if (!text) return;
    const note = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.055), new THREE.MeshStandardMaterial({ map: TX.noteTexture(text), roughness: 0.9, side: THREE.DoubleSide }));
    note.position.set(0.035, ODDBIN.height + 0.012, -0.045);
    note.rotation.set(-0.3, -0.25, 0.08);
    note.castShadow = true;
    note.userData.text = text;
    g.add(note);
    this.binNote = note;
  }

  // YESTERDAY'S LAUNDRY, FOLDED (DESIGN-T2 phase 8, tomorrow): the pairs she put in the basket last time, rolled, on
  // the dryer top right of the coin jar, until her next Load begins. tileFor(seed) paints a sock's pattern.
  setFold(seeds, tileFor) {
    const g = this.dryerGroup;
    if (!g) return;
    const key = (seeds || []).join(',');
    if (this.foldKey === key) return;
    this.foldKey = key;
    if (this.fold) { g.remove(this.fold); disposeTree(this.fold); this.fold = null; }
    if (!seeds || !seeds.length) return;
    const fold = new THREE.Group();
    fold.name = 'foldedLoad';
    const top = 0.706, r = 0.03;
    // one row along the top, right of the coin jar. ⛔ Not stacked: a second layer reached the chair rail on the wall
    // behind (0.785 up), and the rolled pairs stood in it (dev/shots-tomorrow.mjs names what a thing passes through)
    const at = [[0.06, 0], [0.12, 0], [0.18, 0], [0.24, 0], [0.3, 0]];
    seeds.slice(0, 5).forEach((seed, i) => {
      let map = null;
      try { const bytes = tileFor(seed); const n = Math.round(Math.sqrt(bytes.length / 4)); map = new THREE.DataTexture(bytes, n, n, THREE.RGBAFormat); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearFilter; map.needsUpdate = true; } catch (e) { map = null; }
      const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), new THREE.MeshStandardMaterial({ map, color: map ? 0xffffff : 0xc9a88a, roughness: 0.92, normalMap: this.knit || null }));
      ball.scale.set(1.08, 0.85, 1);
      ball.position.set(at[i][0], top + r * 0.85 + at[i][1] * r * 1.5, 0.036 + (i % 2 ? 0.012 : -0.008));
      ball.rotation.set(i * 0.7, i * 1.3, 0.2);
      ball.castShadow = true;
      fold.add(ball);
    });
    g.add(fold);
    this.fold = fold;
  }

  // ---------- Good toss: a faint dotted arc while a ball is held (DESIGN 9.4) ----------
  setArc(L) {
    if (!this.arc) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 40), 3));
      const m = new THREE.PointsMaterial({ size: 0.014, color: 0xfff3d6, transparent: true, opacity: 0.8, map: TX.blobTexture(64, 'rgba(255,255,255,1)'), depthWrite: false, sizeAttenuation: true });
      this.arc = new THREE.Points(g, m);
      this.arc.frustumCulled = false;
      this.scene.add(this.arc);
    }
    if (!L || !L.v) { this.arc.visible = false; return; }
    const pos = this.arc.geometry.attributes.position;
    let n = 0;
    for (let i = 1; i <= 40; i++) {
      const t = i * 0.035;
      const y = L.start.y + L.v.y * t - 4.905 * t * t;
      if (y < 0) break;
      pos.setXYZ(n++, L.start.x + L.v.x * t, y, L.start.z + L.v.z * t);
    }
    this.arc.geometry.setDrawRange(0, n);
    pos.needsUpdate = true;
    this.arc.visible = true;
  }

  // ---------- a warm glow behind whatever sits in the hand (in the scene, so it never covers the sock) ----------
  setHandGlow(pose, frac = 0.38) {
    if (!this.handGlow) {
      if (!pose) return;
      this.handGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.blobTexture(128, 'rgba(255,226,170,0.75)'), transparent: true, depthWrite: false, toneMapped: false }));
      this.handGlow.frustumCulled = false;
      this.scene.add(this.handGlow);
    }
    this.handGlow.visible = !!pose;
    if (!pose) return;
    const cam = this.camera.position;
    const dir = new THREE.Vector3(pose.x - cam.x, pose.y - cam.y, pose.z - cam.z);
    const d = dir.length() + 0.25;   // held items sit well in front of the table on this ray
    this.handGlow.position.copy(cam).addScaledVector(dir.normalize(), d);
    const sc = d * 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2) * frac;
    this.handGlow.scale.set(sc, sc, 1);
  }

  // ---------- lint fog puffs (drawn in the scene, so a held sock is always in front) ----------
  setFog(list) {
    if (!this.fogGroup) {
      this.fogGroup = new THREE.Group();
      this.scene.add(this.fogGroup);
      this.fogTex = TX.lintTexture();
    }
    const g = this.fogGroup;
    while (g.children.length < list.length) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.fogTex, transparent: true, depthWrite: false, opacity: 0.95 }));
      s.material.rotation = g.children.length * 1.7;   // six puffs, not six identical stamps
      g.add(s);
    }
    g.children.forEach((s, i) => {
      const f = list[i];
      s.visible = !!f;
      if (!f) return;
      s.position.set(f.x, f.y, f.z);
      s.scale.set(f.s * 2.2, f.s * 2.2, 1);
    });
  }

  // ---------- views: the table, or the whole laundry room (the menu, DESIGN 9.1) ----------
  setView(name, instant = false) {
    if (this.camOverride) return;
    const target = this.framings && this.framings[name];
    this.view = name;
    this.shadowBudget();
    if (!target) return;
    // A QUIET OPEN (DESIGN-T2 2.5, the mint wrapper's comfort): the 0.9 s drift into the room is skipped when
    // she comes BACK to it. The first arrival of a session still drifts, because that is the game opening.
    if (name === 'room' && this.quietOpen && this.seenRoom) instant = true;
    if (name === 'room') this.seenRoom = true;
    if (instant || !this.pose || this.reduceMotion) { this._applyPose(target); this.camAnim = null; return; }
    this.camAnim = { from: { pos: this.pose.pos.slice(), look: this.pose.look.slice(), fov: this.pose.fov }, to: target, t: 0, dur: 0.9 };
  }

  // THE SHADOW BUDGET (DESIGN-T2 7.10: "if the budget fails, shadows go before socks do"). In the table view
  // the room's props (the dresser, the door, the window, the shelves and everything on them, the decor) do not
  // cast into the shadow map: their shadows fall on walls and floor outside that frame, and on a Mountain Load
  // they were most of the shadow pass. The socks, the balls, the dryer, the table, the basket and the Odd Bin
  // still do. Called on every change of view and after the room is rebuilt, so a new thing obeys it too.
  shadowBudget() {
    const room = this.view === 'room';
    this.room.traverse((o) => {
      if (!o.userData.roomProps) return;
      o.traverse((m) => {
        if (!m.isMesh) return;
        if (m.userData.casts === undefined) m.userData.casts = m.castShadow;
        m.castShadow = m.userData.casts && room;
      });
    });
  }

  _stepCam(dt) {
    const a = this.camAnim;
    if (!a) return;
    a.t += dt;
    const k = Math.min(1, a.t / a.dur);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const L = (x, y) => x + (y - x) * e;
    this._applyPose({
      pos: a.from.pos.map((v, i) => L(v, a.to.pos[i])),
      look: a.from.look.map((v, i) => L(v, a.to.look[i])),
      fov: L(a.from.fov, a.to.fov),
    });
    if (k >= 1) this.camAnim = null;
  }

  _fitRoom(aspect) {
    // the room view: the dryer, the table, the dresser, the door and the line all in frame
    const portrait = aspect < 0.8;
    const fov = portrait ? 56 : 44;
    const cam = new THREE.PerspectiveCamera(fov, aspect, 0.05, 30);
    // frame the room from the clothesline down to just below the table top; the floor fills the rest
    const pts = [[-1.62, 0.2, -0.95], [1.38, -0.4, -0.5], [1.38, 0.26, -0.5], [0, 1.62, -0.64], [0, -0.42, 0.66], [-0.5, -0.42, 0.66], [0.5, -0.42, 0.66]].map((p) => new THREE.Vector3(...p));
    for (let d = 2; d < 9; d += 0.05) {
      cam.position.set(0.05, 0.55 + d * 0.16, 0.2 + d);
      cam.lookAt(0, 0.28, -0.75);
      cam.updateMatrixWorld();
      if (pts.every((p) => { const v = p.clone().project(cam); return Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.9; })) {
        return { pos: cam.position.toArray(), look: [0, 0.28, -0.75], fov };
      }
    }
    return { pos: [0.05, 1.6, 6.5], look: [0, 0.28, -0.75], fov };
  }

  // ---------- camera ----------
  resize(w, h) {
    this.w = w; this.h = h;
    this.r.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.framings = { table: this._fitTable(w / h), room: this._fitRoom(w / h) };
    this.rimLine = this._rimLine(this.framings.table, w, h);
    if (this.camOverride) this._applyPose(this.camOverride);
    else if (!this.camAnim) this._applyPose(this.framings[this.view] || this.framings.table);
  }

  _fitTable(aspect) {
    // keep the table's front corners inside the width, the basket and dryer door inside
    // the height, and leave the top band for the HUD. Searched, not guessed.
    const T = TABLE;
    // A phone held sideways (28 Dec): the table was a narrow strip with small socks. The view comes down and in, so the
    // heap is drawn over a third larger; the lower half of the machine, the whole basket and the Odd Bin stay in frame,
    // and the basket's rim stays under the line the messages stand on.
    const near = aspect >= 1.5;
    const cam = new THREE.PerspectiveCamera(aspect < 0.8 ? 44 : near ? 38 : 40, aspect, 0.05, 30);
    const elev = aspect < 0.8 ? 0.97 : near ? 0.72 : 0.9; // radians below horizontal
    const pts = [
      [-T.halfW - 0.035, 0.05, T.front + 0.04], [T.halfW + 0.035, 0.05, T.front + 0.04],
      [-T.halfW - 0.035, 0.05, T.playBack], [T.halfW + 0.035, 0.05, T.playBack],
      [BASKET.x + BASKET.radius, BASKET.height, BASKET.z], [ODDBIN.x - ODDBIN.halfW, ODDBIN.height, ODDBIN.z],
      near ? [DRYER.x, DRYER.doorY, T.back] : [DRYER.x, DRYER.doorY + DRYER.doorR + 0.02, T.back],
    ].map((p) => new THREE.Vector3(...p));
    const rim = near ? new THREE.Vector3(BASKET.x, BASKET.height, BASKET.z - BASKET.radius) : null;
    const topLimit = aspect < 0.8 ? 0.78 : near ? 0.93 : 0.86;
    // sideways the wicker rim in front of the table edge was cut by the screen's bottom (28 Dec): the wide view leaves
    // room under the table's front for the whole rim and a strip of bench. Upright is as it was.
    const botLimit = aspect < 0.8 ? -0.97 : near ? -0.95 : -0.78;
    let best = null;
    for (let d = 1.2; d < 5 && !best; d += 0.02) {
      for (let tz = 0.3; tz > -0.7; tz -= 0.02) {
        cam.position.set(0, Math.sin(elev) * d, tz + Math.cos(elev) * d);
        cam.lookAt(0, 0, tz);
        cam.updateMatrixWorld();
        let ok = true, minY = 9;
        for (const p of pts) {
          const v = p.clone().project(cam);
          if (Math.abs(v.x) > 0.97 || v.y > topLimit || v.y < botLimit) { ok = false; break; }
          minY = Math.min(minY, v.y);
        }
        if (ok && rim && rim.clone().project(cam).y > 0.735) ok = false;
        if (ok) { best = { pos: cam.position.toArray(), look: [0, 0, tz], fov: cam.fov }; break; }
      }
    }
    return best || { pos: [0, 2.6, 1.6], look: [0, 0, -0.1], fov: 44 };
  }

  // how far down the screen the basket's far rim is on the table view: in a Load the messages stand just above it
  _rimLine(p, w, h) {
    const cam = new THREE.PerspectiveCamera(p.fov, w / h, 0.05, 30);
    cam.position.fromArray(p.pos);
    cam.lookAt(new THREE.Vector3().fromArray(p.look));
    cam.updateMatrixWorld();
    return (1 - new THREE.Vector3(BASKET.x, BASKET.height, BASKET.z - BASKET.radius).project(cam).y) / 2 * h;
  }

  _applyPose(p) {
    this.camera.fov = p.fov;
    this.camera.position.fromArray(p.pos);
    this.camera.lookAt(new THREE.Vector3().fromArray(p.look));
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    this.pose = p;
  }

  // distance from the camera to the table centre, for sizing held socks
  tableDistance() {
    return this.camera.position.distanceTo(new THREE.Vector3().fromArray(this.pose.look));
  }

  ray(x, y) {
    const v = new THREE.Vector3((x / this.w) * 2 - 1, -(y / this.h) * 2 + 1, 0.5);
    v.unproject(this.camera);
    const o = this.camera.position.clone();
    const d = v.sub(o).normalize();
    return { origin: { x: o.x, y: o.y, z: o.z }, dir: { x: d.x, y: d.y, z: d.z } };
  }

  // Where the finger ray meets the plane y = h.
  planePoint(x, y, h) {
    const { origin: o, dir: d } = this.ray(x, y);
    if (Math.abs(d.y) < 1e-5) return null;
    const t = (h - o.y) / d.y;
    return { x: o.x + d.x * t, y: h, z: o.z + d.z * t };
  }

  // Point along the finger ray at distance dist from the camera.
  rayPoint(x, y, dist) {
    const { origin: o, dir: d } = this.ray(x, y);
    return new THREE.Vector3(o.x + d.x * dist, o.y + d.y * dist, o.z + d.z * dist);
  }

  project(p) {
    const v = new THREE.Vector3(p.x, p.y, p.z).project(this.camera);
    return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h, z: v.z };
  }

  render(dt) {
    this._stepCam(dt);
    this._stepTrail(dt);
    this._stepPuffs(dt);
    if (this.drumSocks && this.drumSocks.visible) {
      this.drumSocks.rotation.z -= dt * 5.5;
      this.drumSocks.children.forEach((m, i) => { m.rotation.x += dt * (2 + i * 0.3); m.position.y = Math.sin(this.clock * 5 + i) * 0.02 + Math.sin((i / 7) * Math.PI * 2) * 0.1; });
    }
    if (this.basketBump) {
      this.basketBump = Math.max(0, this.basketBump - dt * 4);
      const k = Math.sin((1 - this.basketBump) * Math.PI) * 0.06;
      this.basketGroup.scale.set(1 + k, 1 - k, 1 + k);
      // and it ROCKS on its foot as the pair lands, a wobble that dies away (drawing only: the rim it is judged by
      // is the physics one, which does not move). Its lean in Basket Balance is kept and added to.
      const T = this._tilt || [0, 0];
      const rk = this.reduceMotion ? 0 : Math.sin(this.basketBump * 10.5) * 0.085 * this.basketBump;
      this.basketGroup.rotation.set(T[0] + rk, 0, T[1] + rk * 0.55);
    }
    this._stepSteam(dt);
    // the drum is dark when it is shut and cold, and lit from inside while it gives up its load
    if (this.drumBack) {
      const lit = Math.min(1, this.dryerGlow.intensity * 1.8);
      this.drumBack.material.emissiveIntensity = 0.05 + lit;
      if (this.drumWall) this.drumWall.material.emissiveIntensity = 0.03 + 0.3 * lit;
    }
    // the paper roll sits on the jar for a beat after 25 cents fold themselves up, then it is gone
    if (this.coinJar && this.coinJar.rollT > 0) {
      this.coinJar.rollT -= dt;
      this.coinJar.roll.rotation.x += dt * 2.2;
      if (this.coinJar.rollT <= 0) this.coinJar.roll.visible = false;
    }
    this.onFrame?.(dt);
    this._stepSwing(dt);
    this.clock += dt;
    this.uniforms.uTime.value = this.clock;
    // where the window is, as the socks' shader wants it: a direction in view space
    const K = this.keyLight;
    if (K) this.uniforms.uWinDirV.value.copy(K.position).sub(K.target.position).normalize().transformDirection(this.camera.matrixWorldInverse);
    this.r.render(this.scene, this.camera);
  }

  info() {
    const i = this.r.info;
    return { calls: i.render.calls, tris: i.render.triangles };
  }
}

function remapUV(geo, w, h, x0, y0) {
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / w, (p.getY(i) - y0) / h);
  uv.needsUpdate = true;
}

// A rolled pair: squashed sphere, a raised tuck ridge where the cuff folds over, a little lumpiness.
function ballGeometry(roll = 'tight') {
  const r = PHYS.ball.radius;
  const g = new THREE.SphereGeometry(r, 36, 24);
  const p = g.attributes.position;
  // each style moves the sphere's points to its own surface (src/balls.js; the physics keeps the sphere)
  for (let i = 0; i < p.count; i++) {
    const v = ballVertex(roll, p.getX(i), p.getY(i), p.getZ(i), r);
    p.setXYZ(i, v[0], v[1], v[2]);
  }
  g.computeVertexNormals();
  // its folds in shadow (src/balls.js ballShade: 1 everywhere on Build 1's four), from the sphere's own points
  const shade = new Float32Array(p.count).fill(1), sph = new THREE.SphereGeometry(r, 36, 24).attributes.position;
  for (let i = 0; i < p.count; i++) shade[i] = ballShade(roll, sph.getX(i), sph.getY(i), sph.getZ(i), r);
  g.setAttribute('aShade', new THREE.BufferAttribute(shade, 1));
  g.translate(0, 0, 0);
  return g;
}

// Until sockgen paints the real atlas: soft stripes so step 1 already reads as socks.
function placeholderAtlas() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const n = ATLAS_N, s = 256 / n;
  for (let i = 0; i < n * n; i++) {
    const cx = (i % n) * s, cy = Math.floor(i / n) * s;
    const h = (i * 47) % 360;
    x.fillStyle = `hsl(${h},45%,62%)`;
    x.fillRect(cx, cy, s, s);
    x.fillStyle = `hsl(${(h + 180) % 360},35%,88%)`;
    for (let k = 0; k < 4; k++) x.fillRect(cx, cy + k * s / 4 + s / 10, s, s / 16);
  }
  return c;
}
