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
  Object3D,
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
import { onFrame } from './ticker';
import { BEAM } from './beam';

export type Layer = { update(dt: number, time: number): void; dispose(): void };

/** Uniforms shared by every glass material: the rendered scene behind the glass. */
export type GlassShared = { tScene: { value: Texture | null }; uRes: { value: Vector2 } };
/** Where the hero mark is: how much of the "resolved" formation shows, and its placement. */
export type HeroState = { weight: number; x: number; y: number };
export type LayerCtx = { scene: Scene; glassScene: Scene; glass: GlassShared; camera: Camera; small: boolean; reducedMotion: boolean; hero: HeroState };

export type FieldHandle = {
  /** Sections with data-formation / data-dim / data-place drive the scene by scroll position. */
  setSections(els: HTMLElement[]): void;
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
    const R = 0.5 + (r() - 0.5) * 0.03;
    F[3][i * 3] = Math.cos(a) * rad * R;
    F[3][i * 3 + 1] = y * R;
    F[3][i * 3 + 2] = Math.sin(a) * rad * R;
  }

  for (let i = 0; i < N; i++) if (parent[i] >= 0) edges.push(parent[i], i);
  return { F, edges };
}

const common = /* glsl */ `
  uniform float uFrom, uTo, uT, uTime, uDim, uAspect, uDpr;
  uniform vec2 uPointer;
  attribute vec3 aP0, aP1, aP2, aP3;
  vec3 pick(float i) { return i < 0.5 ? aP0 : i < 1.5 ? aP1 : i < 2.5 ? aP2 : aP3; }
  // a direct morph between the two formations either side of the scroll position
  vec3 morph() { return mix(pick(uFrom), pick(uTo), uT); }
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
    gl_PointSize = (4.5 + 7.0 * vQ + 5.0 * step(0.985, aSeed)) * (6.0 / -mv.z) * uDpr;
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

// dust, two populations (aSeed < 0.72 → ambient, else vortex):
//  · ambient: fine, irregular motes drifting on their own slow paths with a little jitter;
//    they brighten inside the light shaft and fly gently towards the camera on scroll
//  · vortex: a finer colourful swirl around the dragon's coil, only in the gallery
const dustVS = /* glsl */ `
  uniform float uTime, uDim, uScroll, uVortex, uDpr, uAspect;
  attribute float aSeed;
  varying float vA; varying float vRing; varying vec3 vCol; varying float vShape;
  ${BEAM}
  void main() {
    vec3 p = position;
    bool amb = aSeed < 0.72;
    float k = fract(aSeed * 7.13);
    if (amb) {
      // slow individual drift + fine jitter (Brownian-like)
      p += vec3(sin(uTime * 0.13 + aSeed * 40.0) * 0.3, 0.0, cos(uTime * 0.11 + aSeed * 25.0) * 0.25);
      p += 0.025 * vec3(sin(uTime * 1.7 + aSeed * 91.0), sin(uTime * 1.3 + aSeed * 57.0), sin(uTime * 1.1 + aSeed * 33.0));
      p.y = mod(p.y + uTime * (0.02 + k * 0.03) + 5.0, 10.0) - 5.0;
      p.z = mod(p.z + uScroll * 0.0016 + 9.0, 12.0) - 9.0;
    } else {
      float r = length(p.xz);
      float a = atan(p.z, p.x) + uTime * (0.08 + 0.5 / (r + 0.35)) + uScroll * 0.0009 / (r + 0.3);
      p.xz = vec2(cos(a), sin(a)) * r;
      p.y = mod(p.y + uTime * (0.1 + aSeed * 0.08) + 5.0, 10.0) - 5.0;
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = -mv.z;
    float blur = clamp(abs(depth - 6.0) / 3.5, 0.0, 1.0);
    vec2 suv = gl_Position.xy / gl_Position.w * 0.5 + 0.5;
    float lit = beam(suv, uAspect);
    vShape = aSeed;
    if (amb) {
      bool speck = k > 0.975; // a rare near, out-of-focus speck
      float glint = pow(0.5 + 0.5 * sin(uTime * (0.7 + k * 1.9) + aSeed * 77.0), 40.0) * lit;
      gl_PointSize = (speck ? 4.0 + blur * 9.0 : 1.0 + k * 2.2 + glint * 2.5) * (6.0 / max(depth, 0.5)) * uDpr;
      vA = speck ? 0.07 : (0.16 + 0.3 * k) * (0.55 + 2.2 * lit) + glint * 0.8;
      vA *= 0.6 + 0.4 * uDim;
      vec3 dust = k < 0.86 ? vec3(0.86, 0.8, 0.68) : k < 0.93 ? vec3(0.55, 0.85, 0.82) : vec3(0.7, 0.62, 1.0);
      vCol = mix(dust, vec3(1.0, 0.97, 0.9), lit * 0.5 + glint);
      vRing = speck ? blur : 0.0;
    } else {
      gl_PointSize = (1.4 + k * 2.6) * (6.0 / max(depth, 0.5)) * uDpr;
      vA = mix(0.6, 0.15, blur) * uVortex * (0.7 + 0.8 * lit);
      vCol = k < 0.3 ? vec3(0.9, 0.45, 0.75) : k < 0.55 ? vec3(0.6, 0.52, 1.0) : k < 0.8 ? vec3(0.42, 0.9, 0.84) : vec3(0.95, 0.82, 0.48);
      vRing = 0.0;
    }
    vA *= smoothstep(0.2, 1.2, depth);
  }
`;

const dustFS = /* glsl */ `
  varying float vA; varying float vRing; varying vec3 vCol; varying float vShape;
  void main() {
    // irregular, slightly elongated specks (each mote has its own orientation and stretch)
    vec2 q = gl_PointCoord - 0.5;
    float an = vShape * 31.4;
    q = mat2(cos(an), -sin(an), sin(an), cos(an)) * q;
    q.y *= 1.0 + 0.7 * fract(vShape * 13.7);
    float d = length(q);
    if (d > 0.5) discard;
    float a = mix(smoothstep(0.5, 0.05, d), smoothstep(0.5, 0.3, d) * 0.6, vRing) * vA;
    gl_FragColor = vec4(vCol, a);
  }
`;

// beads: a pool of glassy beads that behaves like liquid in a bottle. They settle at the
// bottom of the landing screen; scrolling blows into the pool, the beads splash up, fall back,
// bounce off the floor and the sides of the screen and slosh as a wave before settling again.
const beadVS = /* glsl */ `
  uniform float uTime, uDpr, uBeadAmt;
  attribute float aSeed;
  varying float vA, vBig; varying vec3 vCol;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    vBig = step(0.94, aSeed);
    float size = mix(5.0 + aSeed * 8.0, 18.0 + aSeed * 12.0, vBig);
    gl_PointSize = size * (6.0 / max(-mv.z, 0.5)) * uDpr;
    // the whole pool shifts colour together (gold-green, lilac, ice, amber), each bead a little off
    float h = uTime * 0.035 + aSeed * 0.16 + position.y * 0.03;
    vCol = 0.62 + 0.38 * cos(6.2832 * (h + vec3(0.0, 0.33, 0.67)));
    vCol = mix(vCol, vec3(1.0, 0.8, 0.45), 0.25);
    float tw = 0.8 + 0.2 * sin(uTime * (1.5 + aSeed * 3.0) + aSeed * 40.0);
    vA = uBeadAmt * tw * mix(1.0, 0.25, vBig);
  }
`;
const beadFS = /* glsl */ `
  varying float vA, vBig; varying vec3 vCol;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    if (d > 1.0 || vA <= 0.0) discard;
    // a glass bead: faint body, brighter rim, a small highlight up and to the left
    float body = smoothstep(1.0, 0.8, d);
    float rim = smoothstep(0.55, 0.92, d) * body;
    float spec = smoothstep(0.32, 0.0, length(c - vec2(-0.16, -0.16)));
    float a = mix(body * 0.35 + rim * 0.75 + spec * 0.9, smoothstep(1.0, 0.0, d) * 0.6, vBig);
    gl_FragColor = vec4(mix(vCol, vec3(1.0), spec * 0.6 * (1.0 - vBig)), a * vA);
  }
`;

export function createField(canvas: HTMLCanvasElement, opts: { reducedMotion: boolean }): FieldHandle | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }); // so page transitions can capture the canvas
  } catch {
    return null;
  }
  // pixel ratio adapts at run time (see "adaptive quality" below)
  let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);

  const small = window.innerWidth < 760;
  const N = small ? 900 : (navigator.hardwareConcurrency || 4) >= 8 ? 2200 : 1500;
  const { F, edges } = build(N);
  const seeds = new Float32Array(N).map((_, i) => ((i * 9301 + 49297) % 233280) / 233280);

  const uniforms = {
    uFrom: { value: 3 },
    uTo: { value: 3 },
    uT: { value: 0 },
    uDpr: { value: dpr },
    uTime: { value: 0 },
    uDim: { value: 1 },
    uPulse: { value: opts.reducedMotion ? 0 : 1 },
    uAspect: { value: 1 },
    uScroll: { value: 0 },
    uVortex: { value: 0 },
    uBeadAmt: { value: 0 },
    uPointer: { value: new Vector2(10, 10) },
  };
  const mat = (vs: string, fs: string) =>
    new ShaderMaterial({
      uniforms,
      vertexShader: vs,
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
  const M = small ? 1400 : 3200;
  const r = rng(99);
  const dp = new Float32Array(M * 3);
  const dseed = new Float32Array(M).map(() => r());
  for (let i = 0; i < M; i++) {
    // ambient dust fills the space evenly
    if (dseed[i] < 0.72) dp.set([(r() - 0.5) * 13, (r() - 0.5) * 10, -8 + r() * 10.5], i * 3);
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

  // beads (landing screen): a small liquid simulation on the CPU. Each bead is held loosely
  // to a home in the pool; gravity, a floor and walls at the screen edges, and bead-to-bead
  // pressure make a push travel through the pool as a wave and bounce back.
  const BN = small ? 150 : 280;
  const br = rng(7);
  const bPos = new Float32Array(BN * 3);
  const bVel = new Float32Array(BN * 2);
  const bHome = new Float32Array(BN * 2);
  const bSeed = new Float32Array(BN);
  for (let i = 0; i < BN; i++) {
    const g = () => br() + br() + br() - 1.5; // roughly normal
    const side = i % 2 ? 1 : -1;
    bHome[i * 2] = side * (0.4 + Math.abs(g()) * 1.5); // two lobes either side of the tail
    bHome[i * 2 + 1] = 0.1 + Math.abs(g()) * (br() < 0.08 ? 3.0 : 1.5); // height above the floor
    bPos[i * 3 + 2] = -1.4 + br() * 2.4;
    bSeed[i] = br();
  }
  const bg = new BufferGeometry();
  const bPosAttr = new BufferAttribute(bPos, 3);
  bg.setAttribute('position', bPosAttr);
  bg.setAttribute('aSeed', new BufferAttribute(bSeed, 1));
  const beads = new Points(bg, mat(beadVS, beadFS));
  // the pool's sway, a damped oscillator: its surface tilts one way, then the other
  let slosh = 0;
  let sloshV = 0;
  let placed = false;
  const halfH = (z: number) => (7.2 - z) * Math.tan((21 * Math.PI) / 180);
  const stepBeads = (dt: number, t: number, push: number) => {
    const aspect = camera.aspect || 1.6;
    if (!placed) {
      placed = true;
      for (let i = 0; i < BN; i++) {
        const z = bPos[i * 3 + 2];
        bPos[i * 3] = bHome[i * 2] * Math.min(1, aspect / 1.6);
        bPos[i * 3 + 1] = -halfH(z) + 0.06 + bHome[i * 2 + 1];
      }
    }
    // scrolling down blows up into the pool; up presses it down. Either way it starts the sway.
    sloshV += (-9 * slosh - 0.9 * sloshV) * dt + push * 0.004 * dt * Math.sin(t * 0.7 + 1);
    slosh += sloshV * dt;
    const R = 0.2;
    const steps = 2;
    const h = Math.min(dt, 1 / 30) / steps;
    for (let s = 0; s < steps; s++) {
      for (let i = 0; i < BN; i++) {
        const k = i * 3;
        const x = bPos[k];
        const y = bPos[k + 1];
        const z = bPos[k + 2];
        const floor = -halfH(z) + 0.06;
        const xn = x / (halfH(z) * aspect);
        // home, tilted by the sway (the surface rises on one side as it falls on the other)
        const hx = bHome[i * 2] * Math.min(1, aspect / 1.6) - slosh * 0.5;
        const hy = floor + bHome[i * 2 + 1] * (1 + slosh * xn * 0.9);
        let ax = (hx - x) * 1.6;
        let ay = (hy - y) * 2.2 - 1.2; // a loose spring home, plus a little gravity
        // the blow: an upward jet from the bottom centre, fanning outwards
        const dx = x;
        const dy = y - floor;
        const fall = Math.exp(-(dx * dx) / 5 - (dy * dy) / 4);
        ay += push * 0.032 * fall * (0.6 + bSeed[i] * 0.8);
        ax += push * 0.014 * fall * Math.sign(dx || 1) * (0.4 + bSeed[i]);
        // bead-to-bead pressure, so the push travels through the pool
        for (let j = i + 1; j < BN; j++) {
          const ex = bPos[j * 3] - x;
          const ey = bPos[j * 3 + 1] - y;
          const d2 = ex * ex + ey * ey;
          if (d2 >= R * R || d2 < 1e-8) continue;
          const d = Math.sqrt(d2);
          const f = (1 - d / R) * 22 * h;
          const fx = (ex / d) * f;
          const fy = (ey / d) * f;
          bVel[i * 2] -= fx;
          bVel[i * 2 + 1] -= fy;
          bVel[j * 2] += fx;
          bVel[j * 2 + 1] += fy;
        }
        let vx = (bVel[i * 2] + ax * h) * Math.exp(-1.1 * h);
        let vy = (bVel[i * 2 + 1] + ay * h) * Math.exp(-1.1 * h);
        let nx = x + vx * h;
        let ny = y + vy * h;
        // the bottle: bounce off the floor and the sides of the screen
        const wall = halfH(z) * aspect - 0.08;
        if (ny < floor) { ny = floor; vy = Math.abs(vy) * 0.45; vx *= 0.9; }
        if (nx > wall) { nx = wall; vx = -Math.abs(vx) * 0.6; }
        if (nx < -wall) { nx = -wall; vx = Math.abs(vx) * 0.6; }
        bVel[i * 2] = vx;
        bVel[i * 2 + 1] = vy;
        bPos[k] = nx;
        bPos[k + 1] = ny;
      }
    }
    bPosAttr.needsUpdate = true;
  };
  // ponytail: O(n²) bead pressure (~90k pairs a frame); add a grid if BN goes past ~800

  // geometry moves in the shader; skip CPU culling against stale bounds
  points.frustumCulled = lines.frustumCulled = dust.frustumCulled = beads.frustumCulled = false;

  const group = new Group();
  group.add(lines, points);
  const scene = new Scene();
  scene.add(group, dust, beads);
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
    uniforms: { tMap: { value: bgRT.texture }, uBg: { value: 1 }, uTime: uniforms.uTime },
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

  const pointer = new Vector2(10, 10);
  const pointerTarget = new Vector2(10, 10);
  const layers: Layer[] = [];
  const hero: HeroState = { weight: 1, x: 0, y: 0 };

  /* ── scene state as a pure function of the scroll position ──────────────
     Each section has a "hold" zone where its formation / dim / placement are exact;
     between two zones the state is interpolated by scroll distance (smoothstep).
     No timers: the scene moves exactly as much as the page does. */
  type Stop = { from: number; to: number; f: number; dim: number; x: number; y: number };
  let sectionEls: HTMLElement[] = [];
  let stops: Stop[] = [];
  const measure = () => {
    const vh = window.innerHeight;
    stops = sectionEls
      .map((el) => {
        const r = el.getBoundingClientRect();
        const top = r.top + window.scrollY;
        const pad = Math.min(vh * 0.35, r.height * 0.45);
        const [x, y] = (el.dataset.place ?? '0,0').split(',').map(Number);
        return { from: top + pad, to: top + r.height - pad, f: Number(el.dataset.formation ?? 0), dim: Number(el.dataset.dim ?? 1) * (small ? 0.65 : 1), x: x || 0, y: y || 0 };
      })
      .sort((p, q) => p.from - q.from);
  };
  const ro = new ResizeObserver(measure);
  ro.observe(document.body);
  const state = { from: 3, to: 3, t: 0, dim: 1, x: 0, y: 0 };
  const hold = (st: Stop) => Object.assign(state, { from: st.f, to: st.f, t: 0, dim: st.dim, x: st.x, y: st.y });
  const sample = (mid: number) => {
    if (!stops.length) return;
    const i = stops.findIndex((st) => mid < st.from);
    if (i === 0) return hold(stops[0]);
    if (i === -1) return hold(stops[stops.length - 1]);
    const a = stops[i - 1];
    const b = stops[i];
    if (mid <= a.to) return hold(a);
    const k = Math.min(1, (mid - a.to) / Math.max(1, b.from - a.to));
    const e = k * k * (3 - 2 * k);
    Object.assign(state, { from: a.f, to: b.f, t: e, dim: a.dim + (b.dim - a.dim) * e, x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e });
  };
  /** how much of formation f is showing (0–1) */
  const weight = (f: number) => (state.from === f ? 1 - state.t : 0) + (state.to === f ? state.t : 0);

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    bgRT.setSize(Math.ceil((w * dpr) / 3), Math.ceil((h * dpr) / 3));
    sceneRT.setSize(Math.floor(w * dpr), Math.floor(h * dpr));
    glass.uRes.value.set(Math.floor(w * dpr), Math.floor(h * dpr));
    uniforms.uDpr.value = dpr;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uAspect.value = w / h;
    measure();
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    pointerTarget.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  };
  const onLeave = () => pointerTarget.set(10, 10);
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);

  let lastKey = '';
  let lastY = window.scrollY;
  let vel = 0; // smoothed scroll speed (px/s)
  let beadsOn = false;
  let qFrames = 0;
  let qTime = 0;
  const off = onFrame((dt) => {
    if (document.hidden) return;
    const y = window.scrollY; // already moved by the smooth scroll earlier in this frame
    uniforms.uScroll.value = y;
    sample(y + window.innerHeight / 2);
    uniforms.uFrom.value = state.from;
    uniforms.uTo.value = state.to;
    uniforms.uT.value = state.t;
    uniforms.uDim.value = state.dim;
    pointer.lerp(pointerTarget, opts.reducedMotion ? 1 : 1 - Math.exp(-6 * dt));
    uniforms.uPointer.value.copy(pointer);
    if (!opts.reducedMotion) uniforms.uTime.value += dt;
    const t = uniforms.uTime.value;

    const wide = window.innerWidth > 900;
    group.position.x = wide ? state.x : 0;
    group.position.y = wide ? state.y : state.y * 0.5;
    group.rotation.y = t * 0.045 + y * 0.00035;
    // tilt for depth, except the helix spine, which stays upright
    group.rotation.x = (0.12 + Math.sin(t * 0.1) * 0.05) * (1 - weight(2));
    // slight camera parallax with the pointer (desktop)
    if (pointerTarget.x < 5) {
      const ease = 1 - Math.exp(-4 * dt);
      camera.position.x += (pointer.x * 0.25 - camera.position.x) * ease;
      camera.position.y += (pointer.y * 0.15 - camera.position.y) * ease;
      camera.lookAt(0, 0, 0);
    }
    // the glass orb wraps the thread sphere while the field is "resolved"
    const orbOn = weight(3);
    orb.visible = orbOn > 0.01;
    orb.position.copy(group.position);
    orb.rotation.y = t * 0.1;
    (orb.material as ShaderMaterial).uniforms.uOpacity.value = orbOn * Math.min(1, state.dim * 1.4);
    (orb.material as ShaderMaterial).uniforms.uTime.value = t;
    swirl.uniforms.uHue.value = Math.min(1, (state.from + (state.to - state.from) * state.t) / 2);
    blit.uniforms.uBg.value = 0.55 + 0.45 * Math.min(1, state.dim * 1.3);
    uniforms.uVortex.value = workPresence();
    // beads: scrolling (signed, smoothed) pushes the pool; they show on the landing screen only
    const sv = (y - lastY) / Math.max(dt, 1e-3);
    lastY = y;
    vel += (sv - vel) * (1 - Math.exp(-8 * dt));
    const landing = beadsOn ? Math.max(0, 1 - y / (window.innerHeight * 0.9)) : 0;
    uniforms.uBeadAmt.value = landing;
    if (!opts.reducedMotion && landing > 0) stepBeads(dt, t, Math.max(-1500, Math.min(1500, vel)));
    hero.weight = orbOn;
    hero.x = group.position.x;
    hero.y = group.position.y;
    for (const l of layers) l.update(dt, t);

    // reduced motion: nothing animates on its own, so only draw when something changed
    if (opts.reducedMotion) {
      const key = `${y}|${pointer.x.toFixed(3)}|${pointer.y.toFixed(3)}|${window.innerWidth}x${window.innerHeight}`;
      if (key === lastKey) return;
      lastKey = key;
    }

    renderer.setRenderTarget(bgRT);
    renderer.render(bgScene, camera);
    if (glassScene.children.some((c) => c.visible)) {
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

    // adaptive quality: if frames run long for ~1.5 s, lower the pixel ratio a step
    qFrames++;
    qTime += dt;
    if (qFrames === 90) {
      if (qTime / qFrames > 0.0185 && dpr > 1) {
        dpr = Math.max(1, dpr - 0.25);
        resize();
      }
      qFrames = 0;
      qTime = 0;
    }
  }, 10);

  return {
    setSections(els) {
      sectionEls = els;
      beadsOn = els.some((e) => e.id === 'home'); // the bead pool belongs to the home landing screen
      measure();
    },
    addLayer(make) {
      const layer = make({ scene, glassScene, glass, camera, small, reducedMotion: opts.reducedMotion, hero });
      layers.push(layer);
      // compile the new shaders now (hidden behind the intro on a first visit) rather than
      // on the first frame they draw, which would hitch mid-scroll
      const hidden: Object3D[] = [];
      for (const sc of [scene, glassScene]) sc.traverse((o) => { if (!o.visible) { o.visible = true; hidden.push(o); } });
      renderer.compile(scene, camera);
      renderer.compile(glassScene, camera);
      hidden.forEach((o) => (o.visible = false));
      // upload textures now too (a first-use upload mid-scroll is a visible hitch)
      for (const sc of [scene, glassScene])
        sc.traverse((o) => {
          const u = ((o as Mesh).material as ShaderMaterial | undefined)?.uniforms;
          if (u) for (const k in u) if ((u[k].value as Texture)?.isTexture) renderer.initTexture(u[k].value as Texture);
        });
      return () => {
        const i = layers.indexOf(layer);
        if (i >= 0) layers.splice(i, 1);
        layer.dispose();
      };
    },
    dispose() {
      off();
      ro.disconnect();
      layers.forEach((l) => l.dispose());
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      [pg, lg, dg, bg, quad, orb.geometry].forEach((g) => g.dispose());
      [pm, lm, dm, beads.material as ShaderMaterial, swirl, blit, copy, orb.material as ShaderMaterial].forEach((m) => m.dispose());
      bgRT.dispose();
      sceneRT.dispose();
      renderer.dispose();
    },
  };
}
