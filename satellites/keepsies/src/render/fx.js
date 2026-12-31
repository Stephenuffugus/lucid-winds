/**
 * What a shot leaves in the air and on the dirt: the glint where glass meets glass, dust where a marble
 * left the thumb, chalk where one crossed the line, a short groove at the launch, and the dust line a rolling
 * marble draws behind it.
 *
 * DRAWING ONLY. Nothing here is read by the rules or the physics, and it never calls Math.random (its own
 * small stream), so a replay is the same replay with or without it. Two draw calls while anything is in the
 * air and one for each dust line (two marbles at most have one), none when the lot is still.
 */
import * as THREE from 'three';

const MAX = 96;
const LAMP_AMBER = [1.0, 0.86, 0.62], DUST = [0.36, 0.25, 0.16], CHALK = [0.80, 0.74, 0.62];

const VERT = 'attribute float aSize; attribute vec4 aCol; uniform float uViewH; varying vec4 vCol;'
  + ' void main(){ vCol = aCol; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);'
  + ' gl_PointSize = aSize * projectionMatrix[1][1] * uViewH * 0.5 / max(0.0001, gl_Position.w); }';
/* a raw material writes what it is given: encoded by hand, as the sky is */
const FRAG_DUST = 'precision mediump float; varying vec4 vCol; void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float d = length(p);'
  + ' float a = smoothstep(1.0, 0.15, d) * vCol.a; if (a < 0.004) discard; gl_FragColor = vec4(pow(vCol.rgb, vec3(0.4545)), a); }';
const FRAG_GLINT = 'precision mediump float; varying vec4 vCol; void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; vec2 q = abs(p);'
  + ' float core = exp(-dot(p, p) * 26.0);'
  + ' float ray = exp(-q.x * 22.0) * exp(-q.y * 3.2) + exp(-q.y * 22.0) * exp(-q.x * 3.2);'
  + ' float fade = smoothstep(1.0, 0.6, max(q.x, q.y));'
  + ' float a = (core * 1.4 + ray * 0.9) * fade * vCol.a; if (a < 0.004) discard; gl_FragColor = vec4(vCol.rgb * a, a); }';

function cloud(frag, blending) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(MAX), 1));
  geo.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(MAX * 4), 4));
  geo.setDrawRange(0, 0);
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, transparent: true, depthWrite: false,
    blending, uniforms: { uViewH: { value: 800 } }, fog: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false; pts.renderOrder = 6; pts.visible = false;
  return pts;
}

export function createFx(stage) {
  const group = new THREE.Group();
  const dust = cloud(FRAG_DUST, THREE.NormalBlending), glints = cloud(FRAG_GLINT, THREE.AdditiveBlending);
  glints.material.depthTest = false;
  group.add(dust); group.add(glints);
  /* the groove: three short dark strokes on the dirt, reused in turn */
  const grooves = [];
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
      uniforms: { uA: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uA; varying vec2 vUv; void main(){ vec2 q = vUv * 2.0 - 1.0;'
        + ' float a = (1.0 - smoothstep(0.25, 1.0, abs(q.x))) * (1.0 - smoothstep(0.1, 1.0, abs(q.y))) * uA;'
        + ' gl_FragColor = vec4(0.07, 0.065, 0.13, a); }' }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.0014; m.visible = false; m.renderOrder = 1;
    group.add(m); grooves.push(m);
  }
  /* THE DUST LINE. It is the last `TRAIL_S` seconds of the marble's own path, so it is long behind a fast marble, shortens as the marble
     slows and is gone at rest: the length IS the speed. A flat strip on the dirt, widest at the marble. */
  const TRAIL_S = 0.10, SEGS = 14, trails = [];
  for (let i = 0; i < 2; i++) {
    const geo = new THREE.BufferGeometry(), idx = [];
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEGS + 1) * 6), 3));
    geo.setAttribute('aV', new THREE.BufferAttribute(new Float32Array((SEGS + 1) * 4), 2));
    for (let k = 0; k < SEGS; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 0 } },
      vertexShader: 'attribute vec2 aV; varying vec2 vV; varying vec2 vW; void main(){ vV = aV; vW = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      // the grain is fixed to the ground, so the dust lies still and only the marble leaves it; the tail breaks up before it goes
      fragmentShader: 'uniform float uA; varying vec2 vV; varying vec2 vW;'
        + ' float h(vec2 p){ p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }'
        + ' float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }'
        + ' void main(){ float t = 1.0 - vV.x, g = 0.6 * n(vW * 520.0 + 700.0) + 0.4 * n(vW * 1300.0 + 90.0);'
        + ' float a = t * sqrt(t) * (1.0 - smoothstep(0.05, 0.75 + 0.45 * g, abs(vV.y))) * mix(1.0, smoothstep(0.30, 0.72, g) * 1.35, 0.35 + 0.65 * vV.x) * uA;'
        + ' if (a < 0.004) discard; gl_FragColor = vec4(mix(vec3(0.70, 0.58, 0.44), vec3(0.93, 0.84, 0.70), g), min(a, 1.0)); }' }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 2;
    group.add(m); trails.push({ mesh: m, path: [] });
  }
  stage.scene.add(group);

  let seed = 0x2f6e2b1;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const P = [];   // {x,y,z,vx,vy,vz,size,grow,life,age,r,g,b,a,glint}
  let nextGroove = 0;

  function add(p) { if (P.length >= MAX * 2 - 4) P.shift(); P.push(p); }

  const api = {
    group,
    /** glass on glass: one bright star at the touching point, for about a tenth of a second */
    glint(x, y, z, strength, radius) {
      const s = Math.max(0.25, Math.min(1, strength));
      add({ x, y, z, vx: 0, vy: 0, vz: 0, size: radius * (1.5 + 1.5 * s), grow: -radius * 1.6, life: 0.10 + 0.10 * s, age: 0,
        r: LAMP_AMBER[0], g: LAMP_AMBER[1], b: LAMP_AMBER[2], a: 0.5 + 0.4 * s, glint: true });
    },
    /** dust or chalk kicked up along (dx, dz) */
    puff(x, z, kind, dx, dz, strength, radius) {
      const c = kind === 'chalk' ? CHALK : DUST, s = Math.max(0.2, Math.min(1, strength)), n = Math.round(4 + 7 * s);
      for (let i = 0; i < n; i++) {
        const side = (rnd() - 0.5) * 1.5, sp = (0.04 + 0.16 * rnd()) * s;
        add({ x: x + (rnd() - 0.5) * radius, y: radius * (0.1 + 0.4 * rnd()), z: z + (rnd() - 0.5) * radius,
          vx: (dx - dz * side) * sp, vy: 0.015 + 0.05 * rnd() * s, vz: (dz + dx * side) * sp,
          size: radius * (0.5 + 0.7 * rnd()), grow: radius * (1.2 + 1.6 * rnd()), life: 0.4 + 0.5 * rnd(), age: 0,
          r: c[0], g: c[1], b: c[2], a: (kind === 'chalk' ? 0.42 : 0.30) * (0.5 + 0.5 * s), glint: false });
      }
    },
    /** a rolling marble is at (x, z) this frame; radius 0 means it is gone or at rest and its line goes with it */
    trail(i, x, z, radius, dt) {
      const T = trails[i];
      if (!(radius > 0)) { T.path.length = 0; T.mesh.visible = false; return; }
      for (const p of T.path) p.age += dt;
      const last = T.path[0];
      if (last && Math.hypot(last.x - x, last.z - z) > 0.5) T.path.length = 0;   // it was lifted, not rolled
      T.path.unshift({ x, z, age: 0 });
      while (T.path.length > 2 && T.path[T.path.length - 2].age >= TRAIL_S) T.path.pop();
      // the point on the path that is `age` seconds old
      const at = (age) => {
        for (let k = 1; k < T.path.length; k++) {
          const a = T.path[k - 1], b = T.path[k];
          if (b.age >= age) { const f = (age - a.age) / Math.max(1e-6, b.age - a.age); return [a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f]; }
        }
        const e = T.path[T.path.length - 1]; return [e.x, e.z];
      };
      const tail = at(TRAIL_S), len = Math.hypot(x - tail[0], z - tail[1]);
      if (len < radius * 0.6) { T.mesh.visible = false; return; }
      const pos = T.mesh.geometry.attributes.position, v = T.mesh.geometry.attributes.aV;
      let dx = x - tail[0], dz = z - tail[1]; { const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; }
      for (let k = 0; k <= SEGS; k++) {
        const t = k / SEGS, p = at(TRAIL_S * t), q = at(TRAIL_S * Math.min(1, t + 1 / SEGS)), lx = p[0] - q[0], lz = p[1] - q[1], l = Math.hypot(lx, lz);
        if (l > 1e-5) { dx = lx / l; dz = lz / l; }
        const w = radius * (0.78 - 0.30 * t);
        pos.setXYZ(k * 2, p[0] - dz * w, 0.0017, p[1] + dx * w); pos.setXYZ(k * 2 + 1, p[0] + dz * w, 0.0017, p[1] - dx * w);
        v.setXY(k * 2, t, -1); v.setXY(k * 2 + 1, t, 1);
      }
      pos.needsUpdate = true; v.needsUpdate = true;
      T.mesh.material.uniforms.uA.value = 0.62 * Math.min(1, (len - radius * 0.6) / (radius * 4));
      T.mesh.visible = true;
    },
    /** the short scar where the marble left the dirt */
    groove(x, z, dx, dz, radius) {
      const m = grooves[nextGroove++ % grooves.length];
      m.position.x = x + dx * radius * 1.6; m.position.z = z + dz * radius * 1.6;
      m.scale.set(radius * 1.1, radius * 4.2, 1);
      m.rotation.z = Math.atan2(-dx, -dz);
      m.material.uniforms.uA.value = 0.34; m.visible = true; m.userData.age = 0;
    },
    /** how tall, in drawing buffer pixels, the view about to be drawn is (the main frame, then the lens) */
    setViewH(h) { dust.material.uniforms.uViewH.value = h; glints.material.uniforms.uViewH.value = h; },
    get active() { return P.length; },
    update(dt) {
      for (const m of grooves) if (m.visible) { m.userData.age += dt; if (m.userData.age > 14) { m.material.uniforms.uA.value -= dt * 0.1; if (m.material.uniforms.uA.value <= 0) m.visible = false; } }
      let nd = 0, ng = 0;
      const dp = dust.geometry.attributes, gp = glints.geometry.attributes;
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        p.age += dt;
        if (p.age >= p.life) { P.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (!p.glint) { const k = Math.pow(0.04, dt); p.vx *= k; p.vz *= k; p.vy *= k; }
        const t = p.age / p.life, at = p.glint ? i : 0, tgt = p.glint ? gp : dp, n = p.glint ? ng++ : nd++;
        if (n >= MAX) continue;
        tgt.position.setXYZ(n, p.x, p.y, p.z);
        tgt.aSize.setX(n, Math.max(0.0005, p.size + p.grow * (p.glint ? t : Math.sqrt(t))));
        tgt.aCol.setXYZW(n, p.r, p.g, p.b, p.a * (p.glint ? (1 - t * t) : (1 - t) * Math.min(1, p.age * 40)));
        void at;
      }
      for (const [obj, n] of [[dust, nd], [glints, ng]]) {
        obj.visible = n > 0; obj.geometry.setDrawRange(0, Math.min(MAX, n));
        if (n > 0) { const a = obj.geometry.attributes; a.position.needsUpdate = true; a.aSize.needsUpdate = true; a.aCol.needsUpdate = true; }
      }
    },
    clear() { P.length = 0; dust.visible = false; glints.visible = false; for (const m of grooves) m.visible = false; for (const t of trails) { t.path.length = 0; t.mesh.visible = false; } },
    dispose() { stage.scene.remove(group); group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
  };
  return api;
}
