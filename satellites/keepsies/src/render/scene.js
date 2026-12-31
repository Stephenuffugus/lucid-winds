/**
 * The renderer, the lighting, and the CameraRig interface.
 *
 * THE RENDERER OWNS NOTHING. It reads state and draws it. It never writes a
 * body, a rule or a score (HANDOFF-KEEPSIES 5.2): a rule that lives in a
 * renderer will one day disagree with the test that says the rule is fine.
 *
 * ALL CAMERAS LIVE BEHIND CameraRig: `update(dt)`, `getRay(pose)`,
 * `project(x,y,z)`. Orbit, top down, shot cam, inspect and, in K5, XRRig are
 * implementations. Game code never touches a camera, which is the single reason
 * WebXR can be added later without reopening the game (DESIGN 21.2).
 *
 * ⛔ `canvas.width =` CLEARS THE CANVAS. Every resize repaints in the same
 * frame or the player sees a flash of nothing.
 */
import * as THREE from 'three';
import { RoomEnvironment } from '../../lib/environments/RoomEnvironment.js';
import { renderScale } from './quality.js?v=20261231a';
import { art } from './art.js?v=20261231a';

/**
 * @typedef {{update:(dt:number)=>void, getRay:(pose?:object)=>{origin:object,dir:object},
 *   project:(x:number,y:number,z:number)=>{x:number,y:number,visible:boolean},
 *   camera:object, dispose:()=>void}} CameraRig
 */

/**
 * Build the renderer, the scene and the environment.
 * @param {HTMLCanvasElement} canvas
 * @param {object} tuning
 * @param {object} tier from quality.detectQuality
 */
export function createStage(canvas, tuning, tier) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier.name !== 'low', alpha: false });
  renderer.setClearColor(0x1b2029, 1);
  const scene = new THREE.Scene();
  // dusk, and the fog colour MATCHES the sky at the horizon. A fog that fades to
  // a different colour than the thing behind it draws a grey band where the
  // ground ends, which is the void the first K0 shot had.
  const lot = tier.name !== 'low';
  // Astra's lot: the far dirt fades into the field at the foot of her fence (#442e1f at rows 440 to 470)
  scene.fog = new THREE.Fog(lot ? 0x3f2d20 : 0x6a6553, 5.0, 16.0);
  const sky = makeSky();
  scene.add(sky);
  /* Astra's dusk lot as the far sky (step 3): drops first on the low tier, where the gradient stays */
  if (lot) new THREE.TextureLoader().load(art('env/lot_panorama.webp'), (t) => {
    t.colorSpace = THREE.NoColorSpace;   // sampled as stored and written as stored: the sky encodes by hand
    sky.material.uniforms.uPano.value = t; sky.material.uniforms.uHas.value = 1;
  });

  // ⛔ Glass and metal with nothing to reflect render as black soap. A generated
  // room gives them something, and it costs one texture, not a download.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = tuning.render.envIntensity;

  /* ⛔ ONE LIGHT (Astra's style guide, 4 Nov). A warm lamp at the ring's north west, 35 degrees above the
     dirt: the player's taw starts at +z (ringer.js, angle 0) and the first shot looks toward -z, so north is
     -z, the lamp at (-x, -z) projects upper left in that view, and the shadows fall toward the shooter and right. It is the ONLY shadow caster. The lamp, the panorama's
     lamp and the environment are fixed in the world: the camera orbits under them and they never move. The
     fill is neutral dusk and casts nothing. */
  scene.add(new THREE.HemisphereLight(0xa9b2e0, 0x2a2440, 0.72));   // the dusk: indigo from above, so what the lamp misses is never grey
  const key = new THREE.DirectionalLight(0xffc27a, 2.7);
  const KEY_EL = 35 * Math.PI / 180, KEY_AZ = 1.25 * Math.PI;
  key.position.set(Math.sin(KEY_AZ) * Math.cos(KEY_EL) * 4, Math.sin(KEY_EL) * 4, Math.cos(KEY_AZ) * Math.cos(KEY_EL) * 4);
  if (tier.shadows !== 'off') {
    key.castShadow = true;
    key.shadow.mapSize.set(tier.shadows === 'soft' ? 1024 : 512, tier.shadows === 'soft' ? 1024 : 512);
    key.shadow.camera.left = -2.2; key.shadow.camera.right = 2.2;
    key.shadow.camera.top = 2.2; key.shadow.camera.bottom = -2.2;
    key.shadow.camera.near = 0.4; key.shadow.camera.far = 8;
    key.shadow.bias = -0.0012;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = tier.shadows === 'soft' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
  }
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xaebfe0, 0.4);   // dusk from the open side, no shadow
  rim.position.set(1.8, 1.1, 2.0);
  scene.add(rim);

  const stage = { renderer, scene, key, rim, pmrem, envRT, tuning, tier, width: 0, height: 0 };
  resize(stage);
  return stage;
}

/**
 * Size the drawing buffer to the element. Reads the VISUAL VIEWPORT, never
 * innerHeight: on a phone with the URL bar showing they are different numbers
 * and the difference is a strip of the game under the browser chrome.
 */
/**
 * A sky. One inverted sphere with a vertical gradient painted in the shader:
 * the cheapest possible answer to "is anything visible from under the floor",
 * and the difference between a marble in a place and a marble in a void.
 */
function makeSky() {
  const geo = new THREE.SphereGeometry(60, 24, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      uTop: { value: new THREE.Color(0x3f4b63) },
      uMid: { value: new THREE.Color(0x6a6553) },
      uLow: { value: new THREE.Color(0x6a6553) },
      uPano: { value: null },
      uHas: { value: 0 }
    },
    vertexShader: 'varying float vH; varying vec3 vD; void main(){ vD = normalize(position); vH = vD.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    /* Astra's panorama (1600 x 800) as an equirect: her horizon is the fence's foot at row 440, so the
       horizon maps to v 0.45, and her lamp (x 135) sits at the key light's bearing, north west. Mirrored
       for a view from inside. Stored values are written as stored, so no encode for this branch. */
    fragmentShader: 'uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uLow; uniform sampler2D uPano; uniform float uHas;'
      + ' varying float vH; varying vec3 vD;'
      + 'void main(){ if (uHas > 0.5) { vec3 d = normalize(vD);'
      + ' float u = fract(0.709 - atan(d.x, d.z) / 6.2831853);'
      + ' float v = clamp(0.45 + asin(clamp(d.y, -1.0, 1.0)) / 3.1415927, 0.002, 0.998);'
      + ' gl_FragColor = vec4(texture2D(uPano, vec2(u, v)).rgb, 1.0); return; }'
      + ' float h = clamp(vH*0.5+0.5, 0.0, 1.0);'
      + ' vec3 c = mix(uLow, uMid, smoothstep(0.42, 0.500, h));'
      // the fog colour holds for the first few degrees above the horizon, so the
      // dirt fades into the same colour the sky starts with, then dusk takes over
      + ' c = mix(c, uTop, smoothstep(0.53, 0.78, h));'
      // ⛔ a raw ShaderMaterial writes LINEAR values and the renderer encodes
      // nothing for it, so the sky came out a third as bright as the fog it was
      // meant to match and the horizon was a hard step from lit dirt to a dark
      // wall. Encoded by hand here (the colours are linear because colour
      // management converted them on the way in); `#include <colorspace_fragment>`
      // failed to compile in this material and left the sky the clear colour.
      + ' gl_FragColor = vec4(pow(c, vec3(1.0 / 2.2)), 1.0); }'
  });
  const sky = new THREE.Mesh(geo, mat);
  sky.frustumCulled = false;
  return sky;
}

export function resize(stage) {
  const canvas = stage.renderer.domElement;
  const vv = (typeof window !== 'undefined' && window.visualViewport) || null;
  const cssW = canvas.clientWidth || (vv ? vv.width : 375);
  const cssH = canvas.clientHeight || (vv ? vv.height : 667);
  if (cssW === stage.width && cssH === stage.height) return false;
  stage.width = cssW; stage.height = cssH;
  stage.renderer.setPixelRatio(renderScale(stage.tier));
  stage.renderer.setSize(cssW, cssH, false);
  return true;
}

/** Render one frame. */
export function draw(stage, rig) {
  stage.renderer.render(stage.scene, rig.camera);
}

/**
 * The spyglass (core/spyglass.js): a second lens on the SAME scene through the same renderer,
 * drawn into a square of the canvas after the main frame. The scissor keeps the clear inside
 * the square, and the viewport's y counts from the bottom, as WebGL does.
 */
export function drawInset(stage, camera, rect) {
  const r = stage.renderer, H = stage.height;
  const y = H - rect.top - rect.size;
  r.setScissorTest(true);
  r.setViewport(rect.left, y, rect.size, rect.size);
  r.setScissor(rect.left, y, rect.size, rect.size);
  r.render(stage.scene, camera);
  r.setScissorTest(false);
  r.setViewport(0, 0, stage.width, H);
}

/**
 * The hit lens: the same scene from marble height, drawn once into a small target and laid on the frame as a
 * round glass with a chalk hairline that falls to dusk at its rim (a square inset read as a window on a call).
 * The target is written in the screen's own encoding, so the lens shows the dirt exactly as the frame does.
 */
export function createLens(tier) {
  const rt = new THREE.WebGLRenderTarget(256, 256, { depthBuffer: true, samples: tier && tier.name !== 'low' ? 4 : 0 });
  rt.texture.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, fog: false,
    uniforms: { uMap: { value: rt.texture } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D uMap; varying vec2 vUv; void main(){ vec2 p = vUv * 2.0 - 1.0; float d = length(p);'
      + ' vec3 c = texture2D(uMap, vUv).rgb;'
      + ' c = mix(c, c * vec3(0.34, 0.36, 0.62), smoothstep(0.60, 0.97, d) * 0.8);'
      + ' float ring = smoothstep(0.945, 0.958, d) * (1.0 - smoothstep(0.978, 0.992, d));'
      + ' c = mix(c, vec3(0.91, 0.86, 0.78), ring * 0.8);'
      + ' gl_FragColor = vec4(c, 1.0 - smoothstep(0.982, 1.0, d)); }' });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(quad);
  return { rt, scene, cam: new THREE.Camera(), size: 0 };
}
export function drawLens(stage, camera, rect, lens) {
  const r = stage.renderer, px = Math.max(8, Math.round(rect.size * r.getPixelRatio()));
  if (lens.size !== px) { lens.rt.setSize(px, px); lens.size = px; }
  r.setRenderTarget(lens.rt); r.clear(); r.render(stage.scene, camera); r.setRenderTarget(null);
  const H = stage.height, ac = r.autoClear;
  r.autoClear = false;
  r.setViewport(rect.left, H - rect.top - rect.size, rect.size, rect.size);
  r.render(lens.scene, lens.cam);
  r.setViewport(0, 0, stage.width, H);
  r.autoClear = ac;
}

/**
 * Draw somebody else's scene through the SAME renderer. A second WebGL context
 * on a phone is a second GPU allocation, and the inspect turntable is one marble.
 */
export function drawScene(stage, scene, camera) {
  stage.renderer.render(scene, camera);
}

/**
 * An orbit camera that always looks at a target, at a fixed elevation and a
 * distance the caller can set. One finger drags the azimuth, pinch changes the
 * distance; `input/cameraCtl.js` owns the gestures, this owns the maths.
 * @returns {CameraRig}
 */
export function createOrbitRig(stage, opts) {
  const o = opts || {};
  /* ⛔ THE FAR PLANE IS PAST THE SKY. The sky is a sphere of radius 60 and the far
     plane was 60, so from anywhere but dead centre the far half of the sky was
     clipped and the renderer's clear colour showed through as a hard edged navy
     polygon above the horizon, which is exactly what k1-lowest.png shows. */
  const cam = new THREE.PerspectiveCamera(o.fov || 42, 1, 0.01, 200);
  const state = {
    target: new THREE.Vector3(o.target ? o.target.x : 0, o.target ? o.target.y : 0, o.target ? o.target.z : 0),
    azimuth: o.azimuth == null ? 0 : o.azimuth,
    elevationDeg: o.elevationDeg == null ? 35 : o.elevationDeg,
    distance: o.distance == null ? 1.4 : o.distance,
    minDistance: o.minDistance == null ? 0.12 : o.minDistance,
    maxDistance: o.maxDistance == null ? 6.0 : o.maxDistance,
    damping: o.damping == null ? 0.18 : o.damping,
    wantAzimuth: o.azimuth == null ? 0 : o.azimuth,
    wantDistance: o.distance == null ? 1.4 : o.distance,
    /* ⛔ The camera never goes under the ground. Shot on purpose from below, the
       world is a black screen: the dirt disc is single sided so nothing leaks
       through it, but there is nothing down there to see and a player who orbits
       under would think the game had broken. A tester can still force it through
       KEEPSIES_DEV.camera(..., {allowUnder:true}), which is how that shot gets
       taken. */
    minElevationDeg: o.minElevationDeg == null ? 3 : o.minElevationDeg,
    maxElevationDeg: o.maxElevationDeg == null ? 89.5 : o.maxElevationDeg,
    allowUnder: false,
    /* The player's orbit and pinch, as offsets the auto-frame lays on top of its
       own answer. Before these existed cameraCtl wrote wantAzimuth/wantDistance
       directly and frameShot overwrote both every frame, so the designed pinch
       zoom and one-finger orbit (DESIGN 8.5, 7.7) did nothing in a match. */
    userAz: 0,
    userZoom: 1
  };
  const rig = {
    camera: cam,
    state,
    update(dt) {
      const k = 1 - Math.pow(1 - state.damping, Math.max(1, dt * 60));
      state.azimuth += (state.wantAzimuth - state.azimuth) * k;
      state.distance += (state.wantDistance - state.distance) * k;
      /* the one glide of a shot: a set length, slow at both ends, so it never starts or stops with a jerk */
      if (state.glide) {
        const g = state.glide;
        g.at += dt;
        const u = Math.min(1, g.at / g.seconds), s = u * u * u * (u * (6 * u - 15) + 10);
        state.target.x = g.from.x + (g.to.x - g.from.x) * s; state.target.z = g.from.z + (g.to.z - g.from.z) * s;
        state.elevationDeg = g.from.elevationDeg + (g.to.elevationDeg - g.from.elevationDeg) * s;
        state.distance = state.wantDistance = g.from.distance + (g.to.distance - g.from.distance) * s;
        if (u >= 1) state.glide = null;
      }
      /* m3 step 2: a frame that turns about the shooter keeps its look point on the eased azimuth, not the wanted one */
      if (state.pivot) { state.target.x = state.pivot.x - state.pivot.look * Math.sin(state.azimuth); state.target.z = state.pivot.z - state.pivot.look * Math.cos(state.azimuth); }
      if (!state.allowUnder) {
        if (state.elevationDeg < state.minElevationDeg) state.elevationDeg = state.minElevationDeg;
        if (state.elevationDeg > state.maxElevationDeg) state.elevationDeg = state.maxElevationDeg;
        /* ⛔ AND NEVER UNDER THE DIRT AT ANY DISTANCE (Astra, 4 Nov, k1-under). The floor above is an angle;
           a look point on the dirt with the closest pinch could still put the eye, or the near plane's
           lower edge, under the ground plane. Both stay 4 mm above it: the angle rises until they do. This
           runs every frame, so it holds after a zoom, a view change and a result transition alike. */
        if (state.target.y < 0) state.target.y = 0;
        const halfH = cam.near * Math.tan(cam.fov * Math.PI / 360);
        for (let i = 0; i < 45; i++) {
          const e = state.elevationDeg * Math.PI / 180;
          const low = state.target.y + Math.sin(e) * state.distance - cam.near * Math.sin(e) - halfH * Math.cos(e);
          if (low >= 0.004 || state.elevationDeg >= state.maxElevationDeg) break;
          state.elevationDeg = Math.min(state.maxElevationDeg, state.elevationDeg + 2);
        }
      }
      const el = state.elevationDeg * Math.PI / 180;
      const r = state.distance;
      cam.position.set(
        state.target.x + Math.sin(state.azimuth) * Math.cos(el) * r,
        state.target.y + Math.sin(el) * r,
        state.target.z + Math.cos(state.azimuth) * Math.cos(el) * r
      );
      cam.lookAt(state.target);
      const aspect = stage.width / Math.max(1, stage.height);
      if (cam.aspect !== aspect) { cam.aspect = aspect; cam.updateProjectionMatrix(); }
    },
    /** A ray from the camera through a normalised device point, for picking. */
    getRay(pose) {
      const ndc = new THREE.Vector2(pose ? pose.x : 0, pose ? pose.y : 0);
      const ray = new THREE.Raycaster();
      ray.setFromCamera(ndc, cam);
      return { origin: ray.ray.origin.clone(), dir: ray.ray.direction.clone() };
    },
    /** World point to CSS pixels, and whether it is in front of the camera. */
    project(x, y, z) {
      const v = new THREE.Vector3(x, y, z).project(cam);
      return {
        x: (v.x * 0.5 + 0.5) * stage.width,
        y: (-v.y * 0.5 + 0.5) * stage.height,
        visible: v.z < 1
      };
    },
    setTarget(x, y, z) { state.pivot = null; state.target.set(x, y, z); },
    setFov(v) { if (v && cam.fov !== v) { cam.fov = v; cam.updateProjectionMatrix(); } },
    /** Move once to a frame over so many seconds. Anything that sets `state.glide` to null stops it where it is. */
    glideTo(to, seconds) {
      state.pivot = null;
      state.glide = { at: 0, seconds, to, from: { x: state.target.x, z: state.target.z, elevationDeg: state.elevationDeg, distance: state.distance } };
    },
    /** Forget the player's orbit and pinch. Called on the turn-change cut. */
    resetUser() { state.userAz = 0; state.userZoom = 1; },
    /** The drawing surface in CSS pixels, so callers can ask if a point is on it. */
    get viewport() { return { w: stage.width, h: stage.height }; },
    dispose() { }
  };
  rig.update(1 / 60);
  return rig;
}

/** Give everything back to the driver. Nothing here holds a reference afterwards. */
export function disposeStage(stage) {
  stage.scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const ms = [].concat(o.material);
      for (const m of ms) {
        for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose();
        m.dispose();
      }
    }
  });
  if (stage.envRT) stage.envRT.dispose();
  if (stage.pmrem) stage.pmrem.dispose();
  stage.renderer.dispose();
}

export { THREE };
