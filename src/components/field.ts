/**
 * "Latent field" — the site's single WebGL scene.
 *
 * N graph nodes connected by edges. Each node has a position in four procedural
 * formations, blended on the GPU (one uniform per frame):
 *   0 · memory     clustered communities grown as branching walks
 *   1 · lattice    stacked system layers
 *   2 · spine      a vertical double helix (the work gallery orbits it)
 *   3 · resolved   one converged sphere (hero + contact)
 * Plus a dust layer rendered with a depth-of-field "bokeh" falloff, and optional
 * layers (the project gallery) that share the renderer and the frame loop.
 * Colour is iridescent: a cosine palette over position and time (teal → violet → gold).
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Camera,
  Group,
  LineSegments,
  Mesh,
  NoBlending,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Texture,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { BLIT_FS, COPY_FS, FULLSCREEN_VS, SWIRL_FS, createOrb } from './glass';
import { workPresence } from './work-progress';

export type Layer = { update(dt: number, time: number): void; dispose(): void };

/** Uniforms shared by every glass material: the rendered scene behind the glass. */
export type GlassShared = { tScene: { value: Texture | null }; uRes: { value: Vector2 } };
export type LayerCtx = { scene: Scene; glassScene: Scene; glass: GlassShared; camera: Camera; small: boolean; reducedMotion: boolean };

export type FieldHandle = {
  setFormation(f: number): void;
  setDim(d: number): void;
  setPlace(x: number, y: number): void;
  /** Returns a function that removes and disposes the layer. */
  addLayer(make: (ctx: LayerCtx) => Layer): () => void;
  dispose(): void;
};

/* deterministic PRNG so the structure is identical on every visit */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function build(N: number) {
  const r = rng(4213);
  const gauss = () => (r() + r() + r() - 1.5) * 0.8;
  const F = [0, 1, 2, 3].map(() => new Float32Array(N * 3));
  const edges: number[] = [];
  const clusters = 9;
  const per = Math.floor(N / clusters);

  // 0 · memory: communities on a sphere, each grown as a branching random walk
  const centers = Array.from({ length: clusters }, (_, c) => {
    const y = 1 - (2 * (c + 0.5)) / clusters;
    const rad = Math.sqrt(1 - y * y);
    const a = c * 2.399963;
    return [Math.cos(a) * rad * 2.1, y * 1.5, Math.sin(a) * rad * 2.1];
  });
  const parent = new Int32Array(N).fill(-1);
  for (let i = 0; i < N; i++) {
    const c = Math.min(clusters - 1, Math.floor(i / per));
    const k = i - c * per;
    const [cx, cy, cz] = centers[c];
    if (k === 0) {
      F[0].set([cx, cy, cz], i * 3);
      continue;
    }
    const back = r() < 0.18 ? 2 + Math.floor(r() * Math.min(5, k - 1 || 1)) : 1;
    const p = Math.max(c * per, i - back);
    parent[i] = p;
    let x = F[0][p * 3] + gauss() * 0.21;
    let y = F[0][p * 3 + 1] + gauss() * 0.21;
    let z = F[0][p * 3 + 2] + gauss() * 0.21;
    x += (cx - x) * 0.06;
    y += (cy - y) * 0.06;
    z += (cz - z) * 0.06;
    F[0].set([x, y, z], i * 3);
  }

  // 1 · lattice: 4 layers in snake order so consecutive nodes stay adjacent
  const layers = 4;
  const perLayer = Math.ceil(N / layers);
  const side = Math.ceil(Math.sqrt(perLayer));
  for (let i = 0; i < N; i++) {
    const l = Math.floor(i / perLayer);
    const j = i - l * perLayer;
    const row = Math.floor(j / side);
    const col = row % 2 ? side - 1 - (j % side) : j % side;
    const sp = 4.4 / side;
    F[1][i * 3] = (col - side / 2) * sp;
    F[1][i * 3 + 1] = (l - (layers - 1) / 2) * 0.95 + (r() - 0.5) * 0.04;
    F[1][i * 3 + 2] = (row - side / 2) * sp;
  }

  // 2 · spine: vertical double helix; each strand holds a contiguous index range
  const half = Math.ceil(N / 2);
  for (let i = 0; i < N; i++) {
    const strand = i < half ? 0 : 1;
    const t = (i - strand * half) / half;
    const a = t * Math.PI * 10 + strand * Math.PI;
    const rr = 0.62 + (r() - 0.5) * 0.22;
    F[2][i * 3] = Math.cos(a) * rr;
    F[2][i * 3 + 1] = (t - 0.5) * 12;
    F[2][i * 3 + 2] = Math.sin(a) * rr;
  }

  // 3 · resolved: a spherical spiral — consecutive indices are neighbours, so the
  // edges wind one continuous thread around the sphere (a ball of yarn)
  const turns = Math.sqrt(N * Math.PI) * 0.5;
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N;
    const rad = Math.sqrt(1 - y * y);
    const a = ((i + 0.5) / N) * turns * Math.PI * 2;
    const R = 0.78 + (r() - 0.5) * 0.04;
    F[3][i * 3] = Math.cos(a) * rad * R;
    F[3][i * 3 + 1] = y * R;
    F[3][i * 3 + 2] = Math.sin(a) * rad * R;
  }

  for (let i = 0; i < N; i++) if (parent[i] >= 0) edges.push(parent[i], i);
  return { F, edges };
}

const common = /* glsl */ `
  uniform float uMorph, uTime, uDim, uAspect;
  uniform vec2 uPointer;
  attribute vec3 aP0, aP1, aP2, aP3;
  vec3 morph() {
    float m = clamp(uMorph, 0.0, 3.0);
    vec3 p = mix(aP0, aP1, smoothstep(0.0, 1.0, m));
    p = mix(p, aP2, smoothstep(1.0, 2.0, m));
    p = mix(p, aP3, smoothstep(2.0, 3.0, m));
    return p;
  }
  float query(vec4 clip) {
    vec2 ndc = clip.xy / clip.w;
    vec2 d = ndc - uPointer; d.x *= uAspect;
    return 1.0 - smoothstep(0.0, 0.5, length(d));
  }
  // iridescent cosine palette: teal → blue → violet, with a rare gold
  vec3 iri(float t) {
    return vec3(0.52, 0.55, 0.62) + vec3(0.42, 0.38, 0.36) * cos(6.28318 * (vec3(1.0, 1.0, 1.0) * t + vec3(0.48, 0.30, 0.10)));
  }
`;

const pointsVS = /* glsl */ `
  ${common}
  attribute float aSeed;
  varying float vQ; varying float vDepth; varying vec3 vCol;
  void main() {
    vec3 p = morph();
    p += 0.035 * vec3(sin(uTime * 0.6 + aSeed * 40.0), cos(uTime * 0.5 + aSeed * 31.0), sin(uTime * 0.4 + aSeed * 17.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;
    vQ = query(clip);
    vDepth = clamp((-mv.z - 3.0) / 7.0, 0.0, 1.0);
    vCol = iri(p.x * 0.09 + p.y * 0.07 + aSeed * 0.25 + uTime * 0.03);
    gl_Position = clip;
    gl_PointSize = (4.5 + 7.0 * vQ + 5.0 * step(0.985, aSeed)) * (6.0 / -mv.z) * DPR;
  }
`;

const pointsFS = /* glsl */ `
  uniform float uDim;
  varying float vQ; varying float vDepth; varying vec3 vCol;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d) * 0.45 + smoothstep(0.16, 0.0, d) * 0.9;
    vec3 c = mix(vCol, vec3(0.85, 1.0, 0.98), vQ * 0.7);
    float alpha = a * (0.75 + 0.5 * vQ) * mix(1.0, 0.4, vDepth) * uDim;
    gl_FragColor = vec4(c, alpha);
  }
`;

const linesVS = /* glsl */ `
  ${common}
  attribute float aT; attribute float aSeed;
  varying float vQ; varying float vT; varying float vSeed; varying vec3 vCol;
  void main() {
    vec3 p = morph();
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    vQ = query(clip); vT = aT; vSeed = aSeed;
    vCol = iri(p.x * 0.09 + p.y * 0.07 + aSeed * 0.25 + uTime * 0.03);
    gl_Position = clip;
  }
`;

const linesFS = /* glsl */ `
  uniform float uTime, uDim, uPulse;
  varying float vQ; varying float vT; varying float vSeed; varying vec3 vCol;
  void main() {
    float head = fract(uTime * (0.25 + vSeed * 0.5) + vSeed * 7.0);
    float packet = smoothstep(0.12, 0.0, abs(vT - head)) * uPulse;
    float a = (0.2 + 0.6 * vQ + packet * (0.35 + 0.65 * vQ)) * uDim;
    vec3 c = mix(vCol, vec3(0.85, 1.0, 0.98), max(vQ, packet) * 0.7);
    gl_FragColor = vec4(c, a);
  }
`;

// dust, two populations (aSeed < 0.3 → ambient, else vortex):
//  · ambient: sparse fine motes over the whole scene that drift and fly towards the camera
//    as the page scrolls (the "dive"), with a soft depth-of-field bokeh
//  · vortex: a dense, colourful swirl around the gallery spine, shown only in the gallery
const dustVS = /* glsl */ `
  uniform float uTime, uDim, uScroll, uVortex;
  attribute float aSeed;
  varying float vA; varying float vRing; varying vec3 vCol;
  void main() {
    vec3 p = position;
    bool amb = aSeed < 0.3;
    float r = length(p.xz);
    float spin = amb ? 0.02 : 0.08 + 0.55 / (r + 0.35);
    float a = atan(p.z, p.x) + uTime * spin + (amb ? 0.0 : uScroll * 0.0009 / (r + 0.3));
    p.xz = vec2(cos(a), sin(a)) * r;
    p.y = mod(p.y + uTime * (amb ? 0.05 : 0.12 + aSeed * 0.1) + 5.0, 10.0) - 5.0;
    if (amb) p.z = mod(p.z + uScroll * 0.0028 + 9.0, 12.0) - 9.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float blur = clamp(abs(-mv.z - 6.0) / 3.5, 0.0, 1.0);
    float k = fract(aSeed * 7.13);
    if (amb) {
      gl_PointSize = (1.6 + blur * 18.0 * k) * (6.0 / max(-mv.z, 0.5)) * DPR;
      vA = mix(0.55, 0.06, blur) * (0.5 + 0.5 * uDim);
      vCol = k < 0.6 ? vec3(0.78, 0.84, 0.45) : vec3(0.55, 0.90, 0.84);
    } else {
      gl_PointSize = (2.0 + blur * 10.0 * k + 2.0 * k) * (6.0 / max(-mv.z, 0.5)) * DPR;
      vA = mix(0.9, 0.2, blur) * uVortex;
      vCol = k < 0.3 ? vec3(0.95, 0.42, 0.75) : k < 0.55 ? vec3(0.60, 0.50, 1.0) : k < 0.8 ? vec3(0.38, 0.92, 0.85) : vec3(0.95, 0.80, 0.42);
    }
    vA *= smoothstep(0.2, 1.2, -mv.z);
    vRing = blur;
    gl_Position = projectionMatrix * mv;
  }
`;

const dustFS = /* glsl */ `
  varying float vA; varying float vRing; varying vec3 vCol;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    // in focus: a solid dot; out of focus: a disc with a brighter rim (lens bokeh)
    float disc = smoothstep(0.5, 0.42, d);
    float rim = smoothstep(0.3, 0.48, d) * disc;
    float a = mix(smoothstep(0.5, 0.0, d), disc * 0.55 + rim * 0.45, vRing) * vA;
    gl_FragColor = vec4(vCol, a);
  }
`;

export function createField(canvas: HTMLCanvasElement, opts: { reducedMotion: boolean }): FieldHandle | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);
  const DPR = dpr.toFixed(2);

  const small = window.innerWidth < 760;
  const N = small ? 900 : (navigator.hardwareConcurrency || 4) >= 8 ? 2200 : 1500;
  const { F, edges } = build(N);
  const seeds = new Float32Array(N).map((_, i) => ((i * 9301 + 49297) % 233280) / 233280);

  const uniforms = {
    uMorph: { value: 3 },
    uTime: { value: 0 },
    uDim: { value: 1 },
    uPulse: { value: opts.reducedMotion ? 0 : 1 },
    uAspect: { value: 1 },
    uScroll: { value: 0 },
    uVortex: { value: 0 },
    uPointer: { value: new Vector2(10, 10) },
  };
  const mat = (vs: string, fs: string) =>
    new ShaderMaterial({
      uniforms,
      vertexShader: vs.replace(/DPR/g, DPR),
      fragmentShader: fs,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

  const pg = new BufferGeometry();
  pg.setAttribute('position', new BufferAttribute(F[0], 3));
  F.forEach((f, k) => pg.setAttribute(`aP${k}`, new BufferAttribute(f, 3)));
  pg.setAttribute('aSeed', new BufferAttribute(seeds, 1));
  const pm = mat(pointsVS, pointsFS);
  const points = new Points(pg, pm);

  const E = edges.length;
  const lg = new BufferGeometry();
  const LF = F.map((f) => {
    const out = new Float32Array(E * 3);
    for (let v = 0; v < E; v++) out.set(f.subarray(edges[v] * 3, edges[v] * 3 + 3), v * 3);
    return out;
  });
  lg.setAttribute('position', new BufferAttribute(LF[0], 3));
  LF.forEach((f, k) => lg.setAttribute(`aP${k}`, new BufferAttribute(f, 3)));
  lg.setAttribute('aT', new BufferAttribute(new Float32Array(E).map((_, v) => v % 2), 1));
  lg.setAttribute('aSeed', new BufferAttribute(new Float32Array(E).map((_, v) => seeds[edges[v - (v % 2)]]), 1));
  const lm = mat(linesVS, linesFS);
  const lines = new LineSegments(lg, lm);

  // dust
  const M = small ? 360 : 1000;
  const r = rng(99);
  const dp = new Float32Array(M * 3);
  const dseed = new Float32Array(M).map(() => r());
  for (let i = 0; i < M; i++) {
    if (dseed[i] < 0.3) dp.set([(r() - 0.5) * 16, (r() - 0.5) * 10, -9 + r() * 12], i * 3);
    else {
      // cylinder around the spine, denser near the axis
      const rad = 0.5 + Math.pow(r(), 1.6) * 2.4;
      const ang = r() * Math.PI * 2;
      dp.set([Math.cos(ang) * rad, (r() - 0.5) * 10, Math.sin(ang) * rad], i * 3);
    }
  }
  const dg = new BufferGeometry();
  dg.setAttribute('position', new BufferAttribute(dp, 3));
  dg.setAttribute('aSeed', new BufferAttribute(dseed, 1));
  const dm = mat(dustVS, dustFS);
  const dust = new Points(dg, dm);

  // geometry moves in the shader; skip CPU culling against stale bounds
  points.frustumCulled = lines.frustumCulled = dust.frustumCulled = false;

  const group = new Group();
  group.add(lines, points);
  const scene = new Scene();
  scene.add(group, dust);
  const camera = new PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0, 0, 7.2);

  // swirl background → 1/3-resolution target, blitted behind everything
  const quad = new PlaneGeometry(2, 2);
  const bgRT = new WebGLRenderTarget(4, 4);
  const swirl = new ShaderMaterial({
    uniforms: { uTime: uniforms.uTime, uScroll: uniforms.uScroll, uAspect: uniforms.uAspect, uHue: { value: 0 } },
    vertexShader: FULLSCREEN_VS,
    fragmentShader: SWIRL_FS,
    depthTest: false,
    depthWrite: false,
  });
  const bgScene = new Scene();
  const swirlMesh = new Mesh(quad, swirl);
  swirlMesh.frustumCulled = false;
  bgScene.add(swirlMesh);
  const blit = new ShaderMaterial({
    uniforms: { tMap: { value: bgRT.texture }, uBg: { value: 1 } },
    vertexShader: FULLSCREEN_VS,
    fragmentShader: BLIT_FS,
    depthTest: false,
    depthWrite: false,
  });
  const blitMesh = new Mesh(quad, blit);
  blitMesh.frustumCulled = false;
  blitMesh.renderOrder = -10;
  scene.add(blitMesh);

  // glass pass: the scene is rendered to sceneRT, copied to the screen, then glass
  // materials draw on top while sampling sceneRT (refraction)
  const sceneRT = new WebGLRenderTarget(4, 4);
  const glass: GlassShared = { tScene: { value: sceneRT.texture }, uRes: { value: new Vector2(1, 1) } };
  const glassScene = new Scene();
  const copy = new ShaderMaterial({ uniforms: { tMap: { value: sceneRT.texture } }, vertexShader: FULLSCREEN_VS, fragmentShader: COPY_FS, depthTest: false, depthWrite: false, blending: NoBlending });
  const copyScene = new Scene();
  const copyMesh = new Mesh(quad, copy);
  copyMesh.frustumCulled = false;
  copyScene.add(copyMesh);
  const orb = createOrb(glass);
  glassScene.add(orb);

  let target = 3;
  let dimTarget = 1;
  const place = new Vector2(0, 0);
  const placeTarget = new Vector2(0, 0);
  const pointer = new Vector2(10, 10);
  const pointerTarget = new Vector2(10, 10);
  let scrollY = window.scrollY;
  uniforms.uScroll.value = scrollY;
  const layers: Layer[] = [];

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    bgRT.setSize(Math.ceil((w * dpr) / 3), Math.ceil((h * dpr) / 3));
    sceneRT.setSize(Math.floor(w * dpr), Math.floor(h * dpr));
    glass.uRes.value.set(Math.floor(w * dpr), Math.floor(h * dpr));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uAspect.value = w / h;
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    pointerTarget.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  };
  const onLeave = () => pointerTarget.set(10, 10);
  const onScroll = () => {
    scrollY = window.scrollY;
    uniforms.uScroll.value = scrollY;
  };
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  window.addEventListener('scroll', onScroll, { passive: true });

  let raf = 0;
  let last = performance.now();
  let running = true;
  let hidden = false;
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const ease = opts.reducedMotion ? 1 : 1 - Math.pow(0.002, dt);
    uniforms.uMorph.value += (target - uniforms.uMorph.value) * ease;
    uniforms.uDim.value += (dimTarget - uniforms.uDim.value) * ease;
    place.lerp(placeTarget, ease);
    pointer.lerp(pointerTarget, opts.reducedMotion ? 1 : 1 - Math.pow(0.0005, dt));
    uniforms.uPointer.value.copy(pointer);
    if (!opts.reducedMotion) uniforms.uTime.value += dt;
    const t = uniforms.uTime.value;

    const wide = window.innerWidth > 900;
    group.position.x = wide ? place.x : 0;
    group.position.y = wide ? place.y : place.y * 0.5;
    group.rotation.y = t * 0.045 + scrollY * 0.00035;
    // tilt for depth, except the helix spine, which stays upright
    const m = uniforms.uMorph.value;
    group.rotation.x = (0.12 + Math.sin(t * 0.1) * 0.05) * (1 - Math.max(0, 1 - Math.abs(m - 2)));
    // slight camera parallax with the pointer (desktop)
    if (pointerTarget.x < 5) {
      camera.position.x += (pointer.x * 0.25 - camera.position.x) * ease;
      camera.position.y += (pointer.y * 0.15 - camera.position.y) * ease;
      camera.lookAt(0, 0, 0);
    }
    // the orb wraps the thread sphere while the field is in its "resolved" formation
    const orbOn = Math.max(0, Math.min(1, (m - 2.4) / 0.6));
    orb.visible = orbOn > 0.01;
    orb.position.copy(group.position);
    orb.rotation.y = t * 0.1;
    (orb.material as ShaderMaterial).uniforms.uOpacity.value = orbOn * Math.min(1, uniforms.uDim.value * 1.4);
    (orb.material as ShaderMaterial).uniforms.uTime.value = t;
    swirl.uniforms.uHue.value += (Math.min(1, m / 2) - swirl.uniforms.uHue.value) * ease;
    blit.uniforms.uBg.value = 0.55 + 0.45 * Math.min(1, uniforms.uDim.value * 1.3);

    uniforms.uVortex.value = workPresence();
    for (const l of layers) l.update(dt, t);

    renderer.setRenderTarget(bgRT);
    renderer.render(bgScene, camera);
    const glassOn = glassScene.children.some((c) => c.visible);
    if (glassOn) {
      renderer.setRenderTarget(sceneRT);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(copyScene, camera);
      renderer.autoClear = false;
      renderer.render(glassScene, camera);
      renderer.autoClear = true;
    } else {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    }

    const settled =
      Math.abs(target - uniforms.uMorph.value) < 0.001 &&
      Math.abs(dimTarget - uniforms.uDim.value) < 0.001 &&
      place.distanceTo(placeTarget) < 0.001 &&
      pointer.distanceTo(pointerTarget) < 0.001;
    if ((opts.reducedMotion && settled) || hidden) {
      running = false;
      return;
    }
    raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    if (!running && !hidden) {
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  const onVis = () => {
    hidden = document.hidden;
    if (!hidden) wake();
  };
  document.addEventListener('visibilitychange', onVis);
  raf = requestAnimationFrame(frame);
  if (opts.reducedMotion) {
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('pointermove', wake, { passive: true });
    window.addEventListener('resize', wake);
  }

  return {
    setFormation(f) {
      target = f;
      wake();
    },
    setDim(d) {
      dimTarget = d * (small ? 0.65 : 1); // text sits over the field on phones
      wake();
    },
    setPlace(x, y) {
      placeTarget.set(x, y);
      wake();
    },
    addLayer(make) {
      const layer = make({ scene, glassScene, glass, camera, small, reducedMotion: opts.reducedMotion });
      layers.push(layer);
      wake();
      return () => {
        const i = layers.indexOf(layer);
        if (i >= 0) layers.splice(i, 1);
        layer.dispose();
      };
    },
    dispose() {
      cancelAnimationFrame(raf);
      layers.forEach((l) => l.dispose());
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('pointermove', wake);
      window.removeEventListener('resize', wake);
      [pg, lg, dg, quad, orb.geometry].forEach((g) => g.dispose());
      [pm, lm, dm, swirl, blit, copy, orb.material as ShaderMaterial].forEach((m) => m.dispose());
      bgRT.dispose();
      sceneRT.dispose();
      renderer.dispose();
    },
  };
}
