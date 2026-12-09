/**
 * The hero mark: a midnight shadow dragon. Its body forms the ring around the knowledge
 * orb, then its tail descends as one long coil — the column the project screens orbit in
 * the work gallery. As the page scrolls the dragon rises in lockstep with the screens, so
 * the camera travels down its body from the hero into the gallery.
 *
 * Fully procedural (no model files):
 *  - body: a tube swept along the curve, radius tapering neck → body → tail tip
 *  - head: a lofted skull (brow, snout) and a lower jaw with fangs that opens as you scroll,
 *          long swept-back horns, cheek frills, glowing slit-pupil eyes
 *  - wings: arm + finger bones (swept tubes) with a scalloped, translucent membrane
 *  - dorsal fin: a scalloped membrane strip along the back
 * Finish: midnight blue-black scales, violet-blue sheen, cold specular, shadow-energy pulses.
 * Entrance (anime.js): flips in from edge-on, draws head → tail, wings unfold, eyes ignite.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  DoubleSide,
  Group,
  Mesh,
  Object3D,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three';
import { createTimeline } from 'animejs';
import type { Layer, LayerCtx } from './field';
import { GALLERY_A, GALLERY_H, galleryScale } from './gallery';
import { loadSet, proceduralMembrane, proceduralScales } from './dragon-textures';
import { dragonTextures } from '@/content/site';

const R = 1.22; // ring radius
const COIL_R = 0.36; // radius of the descending coil
const COIL_TURNS = 10;
const COIL_DEPTH = 17; // how far the coil descends (world units, before scaling)

/* ── geometry helpers ─────────────────────────────────────────────── */

function bodyCurve() {
  const pts: Vector3[] = [];
  // the ring: from the neck (top, ~80°) anticlockwise round to the bottom (~300°)
  for (let a = 80; a <= 300; a += 5) {
    const t = (a * Math.PI) / 180;
    pts.push(new Vector3(Math.cos(t) * R, Math.sin(t) * R, 0.08 * Math.sin(t * 3)));
  }
  // leaves the ring and settles onto the central axis
  pts.push(new Vector3(0.5, -1.55, 0.25), new Vector3(0.2, -1.95, COIL_R * 0.9));
  // the descending coil (the gallery column)
  const steps = COIL_TURNS * 16;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const a = Math.PI / 2 + t * COIL_TURNS * Math.PI * 2;
    const rr = COIL_R * (1 - 0.35 * t);
    pts.push(new Vector3(Math.cos(a) * rr, -2.1 - t * COIL_DEPTH, Math.sin(a) * rr));
  }
  return new CatmullRomCurve3(pts, false, 'centripetal');
}

/** body radius along the length s ∈ [0,1] (the ring is the first ~16 % of the length) */
function radiusAt(s: number) {
  if (s < 0.008) return 0.085 + (s / 0.008) * 0.03; // neck
  if (s < 0.17) return 0.115;
  const k = (s - 0.17) / 0.83;
  return Math.max(0.008, 0.115 * Math.pow(1 - k, 0.9) * (0.75 + 0.25 * (1 - k)));
}

type Attr = { pos: number[]; nor: number[]; au: number[]; av: number[]; wave: number[]; idx: number[] };
const newAttr = (): Attr => ({ pos: [], nor: [], au: [], av: [], wave: [], idx: [] });
function toGeometry(a: Attr) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(a.pos), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(a.nor), 3));
  g.setAttribute('aU', new BufferAttribute(new Float32Array(a.au), 1));
  g.setAttribute('aV', new BufferAttribute(new Float32Array(a.av), 1));
  g.setAttribute('aWave', new BufferAttribute(new Float32Array(a.wave), 3));
  g.setIndex(a.idx);
  return g;
}
function gridIndex(a: Attr, rows: number, cols: number) {
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const p = i * (cols + 1) + j;
      const q = p + cols + 1;
      a.idx.push(p, p + 1, q, q, p + 1, q + 1); // CCW seen from outside
    }
}

/** tube along a curve with radius(s); u along, v around; wave = binormal (undulation) */
function sweep(curve: CatmullRomCurve3, radius: (s: number) => number, segs: number, radial: number) {
  const a = newAttr();
  const frames = curve.computeFrenetFrames(segs, false);
  const p = new Vector3();
  for (let i = 0; i <= segs; i++) {
    const s = i / segs;
    curve.getPointAt(s, p);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = radius(s);
    for (let j = 0; j <= radial; j++) {
      const v = (j / radial) * Math.PI * 2;
      const nx = Math.cos(v) * N.x + Math.sin(v) * B.x;
      const ny = Math.cos(v) * N.y + Math.sin(v) * B.y;
      const nz = Math.cos(v) * N.z + Math.sin(v) * B.z;
      a.pos.push(p.x + r * nx, p.y + r * ny, p.z + r * nz);
      a.nor.push(nx, ny, nz);
      a.au.push(s);
      a.av.push(j / radial);
      a.wave.push(B.x, B.y, B.z);
    }
  }
  gridIndex(a, segs, radial);
  return { attr: a, frames };
}

/** loft along +x with super-elliptical sections: w (half-width, z), h (half-height, y), cy (centre y) */
function loftX(len: number, segs: number, radial: number, prof: (t: number) => { w: number; h: number; cy: number }) {
  const a = newAttr();
  const e = 2.6; // superellipse exponent: slightly boxy, like a skull
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const { w, h, cy } = prof(t);
    for (let j = 0; j <= radial; j++) {
      const ang = (j / radial) * Math.PI * 2;
      const c = Math.cos(ang);
      const sn = Math.sin(ang);
      const z = w * Math.sign(c) * Math.pow(Math.abs(c), 2 / e);
      const y = cy + h * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / e);
      const n = new Vector3(0, sn / Math.max(h, 1e-3), c / Math.max(w, 1e-3)).normalize();
      a.pos.push(t * len, y, z);
      a.nor.push(n.x, n.y, n.z);
      a.au.push(0);
      a.av.push(j / radial);
      a.wave.push(0, 0, 0);
    }
  }
  // sections run anticlockwise seen from +x; this winding makes the outside the front face
  for (let i = 0; i < segs; i++)
    for (let j = 0; j < radial; j++) {
      const p = i * (radial + 1) + j;
      const q = p + radial + 1;
      a.idx.push(p, q, p + 1, q, q + 1, p + 1);
    }
  return toGeometry(a);
}

const lerpTable = (t: number, xs: number[], ys: number[]) => {
  for (let i = 1; i < xs.length; i++)
    if (t <= xs[i]) {
      const k = (t - xs[i - 1]) / (xs[i] - xs[i - 1]);
      return ys[i - 1] + (ys[i] - ys[i - 1]) * (k * k * (3 - 2 * k));
    }
  return ys[ys.length - 1];
};

function flatAttrs(g: BufferGeometry) {
  const n = g.attributes.position.count;
  g.setAttribute('aU', new BufferAttribute(new Float32Array(n), 1));
  g.setAttribute('aV', new BufferAttribute(new Float32Array(n).map((_, i) => (i % 19) / 19), 1));
  g.setAttribute('aWave', new BufferAttribute(new Float32Array(n * 3), 3));
  return g;
}

/** membrane attributes for flat shapes: aU 0 (revealed with the head), aV = distance from the root */
function membraneAttrs(g: BufferGeometry, reach: number) {
  const pos = g.attributes.position;
  const n = pos.count;
  const av = new Float32Array(n);
  for (let i = 0; i < n; i++) av[i] = Math.min(1, Math.hypot(pos.getX(i), pos.getY(i)) / reach);
  g.setAttribute('aU', new BufferAttribute(new Float32Array(n), 1));
  g.setAttribute('aV', new BufferAttribute(av, 1));
  return g;
}

/* ── shaders ───────────────────────────────────────────────────────── */

const skinVS = /* glsl */ `
  uniform float uTime, uAlong;
  attribute float aU; attribute float aV; attribute vec3 aWave;
  varying vec3 vN; varying vec3 vV; varying float vU; varying float vVv; varying vec2 vUv; varying vec3 vVP;
  void main() {
    vec3 p = position;
    // a slow travelling wave down the coil; the ring stays still
    p += aWave * sin(aU * 120.0 - uTime * 1.6) * 0.03 * smoothstep(0.17, 0.3, aU);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    vVP = mv.xyz;
    vU = aU; vVv = aV;
    // texture coords: the body maps around × along (scales shrink as the tail thins);
    // head, horns and bones use object position
    vUv = aU > 0.0 ? vec2(aV, aU * uAlong) : vec2(position.x + position.z, position.y) * 7.0;
    gl_Position = projectionMatrix * mv;
  }
`;

// normal mapping without tangents (screen-space derivatives), as in three.js
const PERTURB = /* glsl */ `
  vec3 perturbNormal(vec3 eyePos, vec3 n, vec3 mapN, vec2 uv) {
    vec3 q0 = dFdx(eyePos); vec3 q1 = dFdy(eyePos);
    vec2 st0 = dFdx(uv); vec2 st1 = dFdy(uv);
    vec3 q1perp = cross(q1, n); vec3 q0perp = cross(n, q0);
    vec3 T = q1perp * st0.x + q0perp * st1.x;
    vec3 B = q1perp * st0.y + q0perp * st1.y;
    float det = max(dot(T, T), dot(B, B));
    float sc = det == 0.0 ? 0.0 : inversesqrt(det);
    return normalize(T * (mapN.x * sc) + B * (mapN.y * sc) + mapN.z * n);
  }
`;

const skinFS = /* glsl */ `
  uniform float uTime, uReveal, uOpacity, uEnergy, uNormalStrength;
  uniform sampler2D tScaleN, tScaleC, tScaleR, tScaleE;
  uniform float uHasE;
  varying vec3 vN; varying vec3 vV; varying float vU; varying float vVv; varying vec2 vUv; varying vec3 vVP;
  ${PERTURB}
  vec3 film(float x) { return 0.5 + 0.5 * cos(6.28318 * (x + vec3(0.0, 0.33, 0.67))); }
  void main() {
    if (vU > uReveal) discard;
    vec3 n0 = gl_FrontFacing ? vN : -vN;
    vec3 mapN = texture2D(tScaleN, vUv).xyz * 2.0 - 1.0;
    mapN.xy *= uNormalStrength;
    vec3 n = perturbNormal(vVP, n0, mapN, vUv);
    float ndv = max(dot(n, vV), 0.0);
    vec3 albedo = texture2D(tScaleC, vUv).rgb;
    float rough = texture2D(tScaleR, vUv).r;
    // midnight base from the colour map, lifted a touch so the scales read
    vec3 col = albedo * 0.55 + vec3(0.004, 0.006, 0.018);
    // soft environment light (sky above, violet bounce below) so every scale reads, not only the glints
    col += albedo * mix(vec3(0.35, 0.3, 0.7), vec3(0.6, 0.65, 1.0), 0.5 + 0.5 * n.y) * 0.3;
    // sheen: violet-blue towards the silhouette
    float rim = pow(1.0 - max(dot(n0, vV), 0.0), 2.8);
    vec3 sheen = mix(vec3(0.16, 0.14, 0.42), vec3(0.18, 0.3, 0.62), 0.5 + 0.5 * sin(uTime * 0.4 + vU * 8.0));
    col += sheen * rim * 0.6;
    col += mix(film(rim + vU * 2.0 + uTime * 0.05), vec3(0.55, 0.6, 0.95), 0.7) * pow(1.0 - ndv, 6.0) * 0.35;
    col += vec3(0.04, 0.05, 0.11) * max(n.y, 0.0);
    // cold key + soft fill; roughness sets highlight size and strength
    vec3 L = normalize(vec3(-0.45, 0.75, 0.55));
    vec3 F = normalize(vec3(0.6, -0.2, 0.7));
    float gloss = 1.0 - rough;
    col += vec3(0.72, 0.84, 1.0) * pow(max(dot(reflect(-L, n), vV), 0.0), mix(10.0, 110.0, gloss)) * mix(0.15, 1.5, gloss);
    col += vec3(0.4, 0.35, 0.9) * pow(max(dot(reflect(-F, n), vV), 0.0), mix(6.0, 40.0, gloss)) * 0.18 * gloss;
    // shadow energy flowing down the body
    float pulse = smoothstep(0.93, 1.0, sin(vU * 160.0 - uTime * 2.8) * 0.5 + 0.5);
    col += vec3(0.4, 0.26, 0.95) * pulse * (0.15 + rim * 0.7) * uEnergy * step(0.0001, vU);
    // the same energy glows through the seams between scales (emission map, when provided)
    float seam = texture2D(tScaleE, vUv).r * uHasE;
    col += vec3(0.42, 0.3, 1.0) * seam * (0.06 + pulse * 1.1) * uEnergy;
    // drawing front while the body appears (body only)
    col += vec3(0.55, 0.6, 1.0) * smoothstep(0.012, 0.0, uReveal - vU) * step(uReveal, 0.999) * step(0.0001, vU) * 1.4;
    gl_FragColor = vec4(col, uOpacity);
  }
`;

// translucent membrane (wings, fin, frills): dark near the bones, violet where light passes through
const membraneVS = /* glsl */ `
  attribute float aU; attribute float aV;
  varying vec3 vN; varying vec3 vV; varying float vU; varying float vT; varying vec2 vP; varying vec3 vVP;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vVP = mv.xyz;
    vU = aU; vT = aV; vP = position.xy * 2.2;
    gl_Position = projectionMatrix * mv;
  }
`;
const membraneFS = /* glsl */ `
  uniform float uTime, uReveal, uOpacity, uEnergy;
  uniform sampler2D tMemN, tMemR;
  varying vec3 vN; varying vec3 vV; varying float vU; varying float vT; varying vec2 vP; varying vec3 vVP;
  ${PERTURB}
  void main() {
    if (vU > uReveal) discard;
    vec3 n0 = gl_FrontFacing ? vN : -vN;
    vec3 n = perturbNormal(vVP, n0, texture2D(tMemN, vP).xyz * 2.0 - 1.0, vP);
    float ndv = abs(dot(n, vV));
    float mrough = texture2D(tMemR, vP).r;
    // light through the membrane grows towards the outer edge (vT: 0 at the bone, 1 at the edge)
    float thru = smoothstep(0.25, 1.0, vT);
    // leathery and dark; light only bleeds through the thin outer membrane
    vec3 col = mix(vec3(0.008, 0.01, 0.028), vec3(0.09, 0.07, 0.24), thru);
    col += vec3(0.18, 0.22, 0.55) * pow(1.0 - ndv, 3.0) * 0.3;
    col += vec3(0.32, 0.22, 0.8) * smoothstep(0.94, 1.0, vT) * 0.25 * uEnergy; // rim glow on the edge
    // the wrinkles catch the key light
    vec3 L = normalize(vec3(-0.45, 0.75, 0.55));
    col += vec3(0.5, 0.55, 0.95) * pow(max(dot(reflect(-L, n), vV), 0.0), 24.0) * (1.0 - mrough) * 0.35;
    gl_FragColor = vec4(col, uOpacity * mix(0.97, 0.8, thru));
  }
`;

const eyeFS = /* glsl */ `
  uniform float uEyes, uTime, uOpacity;
  varying vec3 vN; varying vec3 vV; varying vec3 vL;
  void main() {
    float core = pow(max(dot(vN, vV), 0.0), 2.0);
    // a vertical slit pupil
    float slit = smoothstep(0.012, 0.004, abs(vL.x)) * step(abs(vL.y), 0.02);
    float flicker = 0.88 + 0.12 * sin(uTime * 9.0) * sin(uTime * 3.7);
    vec3 col = mix(vec3(0.35, 0.25, 1.0), vec3(0.8, 0.95, 1.0), core) * (0.7 + 1.5 * core) * flicker;
    col = mix(col, vec3(0.0), slit * 0.85);
    gl_FragColor = vec4(col * uEyes, uOpacity);
  }
`;

/* ── head ─────────────────────────────────────────────────────────── */

const skullW = (t: number) => lerpTable(t, [0, 0.2, 0.42, 0.75, 1], [0.12, 0.135, 0.12, 0.075, 0.035]);

function buildHead(skinMat: ShaderMaterial, memMat: ShaderMaterial, uniforms: Record<string, { value: unknown }>) {
  const head = new Group();
  // skull: neck → brow → snout → nose (local +x forward)
  head.add(
    new Mesh(
      loftX(0.68, 40, 22, (t) => ({
        w: skullW(t),
        h: lerpTable(t, [0, 0.2, 0.42, 0.75, 1], [0.11, 0.125, 0.1, 0.06, 0.03]),
        cy: lerpTable(t, [0, 0.3, 0.45, 1], [0.0, 0.04, 0.035, 0.0]),
      })),
      skinMat,
    ),
  );
  // lower jaw: closed at rest, opened by scroll (see update); pivots at the back of the mouth
  const jaw = new Mesh(
    loftX(0.6, 30, 18, (t) => ({ w: lerpTable(t, [0, 0.4, 1], [0.1, 0.085, 0.03]), h: lerpTable(t, [0, 0.5, 1], [0.05, 0.035, 0.018]), cy: -0.07 })),
    skinMat,
  );
  jaw.position.set(0.04, 0, 0);
  jaw.rotation.z = -0.02;
  head.add(jaw);
  head.userData.jaw = jaw;
  // breath gathering in the mouth as it opens: a violet-amber glow behind the teeth
  const mouthGlow = new Mesh(
    new BufferGeometry()
      .setAttribute('position', new BufferAttribute(new Float32Array(12), 3))
      .setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2))
      .setIndex([0, 1, 2, 0, 2, 3]),
    new ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); mv.xy += (uv - 0.5) * vec2(0.55, 0.36); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `uniform float uMouth, uOpacity, uTime; varying vec2 vUv;
        void main(){ vec2 d = (vUv - 0.5) * vec2(1.0, 1.5); float a = smoothstep(0.5, 0.0, length(d));
          float flick = 0.8 + 0.2 * sin(uTime * 11.0) * sin(uTime * 4.3);
          vec3 c = mix(vec3(0.55, 0.3, 1.0), vec3(1.0, 0.62, 0.3), a * a);
          gl_FragColor = vec4(c * a * a * uMouth * uOpacity * flick, 1.0); }`,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  mouthGlow.position.set(0.36, -0.05, 0);
  head.add(mouthGlow);
  // teeth along the upper jaw, one long fang each side
  const tooth = flatAttrs(new ConeGeometry(0.012, 0.05, 5));
  tooth.rotateX(Math.PI);
  for (const z of [-1, 1])
    for (let k = 0; k < 6; k++) {
      const x = 0.28 + k * 0.06;
      const m = new Mesh(tooth, skinMat);
      m.position.set(x, -0.045, z * skullW(x / 0.68) * 0.78);
      m.scale.setScalar(k === 4 ? 1.8 : 0.9);
      head.add(m);
    }
  // horns: long, swept back, tapering to a point (a main pair and a shorter pair)
  for (const z of [-1, 1])
    for (const [len, lift, spread, r0] of [
      [1, 1, 1, 0.034],
      [0.62, 0.55, 1.25, 0.022],
    ] as const) {
      const c = new CatmullRomCurve3([
        new Vector3(0.18, 0.09, z * 0.08),
        new Vector3(0.04, 0.17 * lift, z * 0.1 * spread),
        new Vector3(-0.2 * len, 0.28 * lift, z * 0.13 * spread),
        new Vector3(-0.5 * len, 0.32 * lift, z * 0.12 * spread),
        new Vector3(-0.72 * len, 0.26 * lift, z * 0.1 * spread),
      ]);
      const { attr } = sweep(c, (s) => r0 * Math.pow(1 - s, 1.1) + 0.002, 40, 8);
      attr.au.fill(0);
      attr.wave.fill(0);
      head.add(new Mesh(toGeometry(attr), skinMat));
    }
  // cheek frills sweeping back from the jaw
  const frill = new Shape();
  frill.moveTo(0, 0);
  frill.lineTo(-0.34, 0.14);
  frill.quadraticCurveTo(-0.24, 0.04, -0.4, -0.02);
  frill.quadraticCurveTo(-0.26, -0.05, -0.36, -0.16);
  frill.quadraticCurveTo(-0.18, -0.1, 0, -0.05);
  const frillGeo = membraneAttrs(new ShapeGeometry(frill, 12), 0.4);
  for (const z of [-1, 1]) {
    const m = new Mesh(frillGeo, memMat);
    m.position.set(0.1, -0.02, z * 0.11);
    m.rotation.y = z * -0.35;
    head.add(m);
  }
  // eyes with a slit pupil and a soft glow
  const eyeMat = new ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vV; varying vec3 vL; void main(){ vL = position; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: eyeFS,
    transparent: true,
  });
  const glowMat = new ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); mv.xy += (uv - 0.5) * 0.3; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `uniform float uEyes, uOpacity; varying vec2 vUv; void main(){ float a = smoothstep(0.5, 0.0, length(vUv - 0.5)); gl_FragColor = vec4(vec3(0.45, 0.35, 1.0) * a * a * uEyes * uOpacity, 1.0); }`,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const eyeGeo = new SphereGeometry(0.026, 18, 12);
  eyeGeo.scale(1.25, 0.85, 1);
  const quad = new BufferGeometry()
    .setAttribute('position', new BufferAttribute(new Float32Array(12), 3))
    .setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2))
    .setIndex([0, 1, 2, 0, 2, 3]);
  for (const z of [-1, 1]) {
    const eye = new Mesh(eyeGeo, eyeMat);
    eye.position.set(0.3, 0.075, z * 0.108);
    eye.rotation.y = z * 0.35;
    head.add(eye);
    const glow = new Mesh(quad, glowMat);
    glow.position.copy(eye.position);
    head.add(glow);
  }
  return head;
}

/* ── wings ─────────────────────────────────────────────────────────── */

function buildWing(skinMat: ShaderMaterial, memMat: ShaderMaterial) {
  const wing = new Group();
  // bones in the wing plane (x outward, y up), billowed back in z
  const shoulder = new Vector3(0, 0, 0);
  const elbow = new Vector3(0.55, 0.62, -0.05);
  const wrist = new Vector3(1.05, 0.95, -0.12);
  const tips = [new Vector3(2.05, 1.35, -0.3), new Vector3(2.15, 0.62, -0.32), new Vector3(1.85, 0.0, -0.28), new Vector3(1.3, -0.42, -0.2)];
  const bone = (pts: Vector3[], r0: number) => {
    const { attr } = sweep(new CatmullRomCurve3(pts), (s) => r0 * (1 - 0.75 * s) + 0.004, 32, 8);
    attr.au.fill(0);
    attr.wave.fill(0);
    wing.add(new Mesh(toGeometry(attr), skinMat));
  };
  bone([shoulder, new Vector3(0.28, 0.36, -0.02), elbow], 0.045);
  bone([elbow, new Vector3(0.8, 0.82, -0.09), wrist], 0.035);
  for (const t of tips) bone([wrist, wrist.clone().lerp(t, 0.5).add(new Vector3(0, 0.06, 0)), t], 0.022);
  // claw at the wrist
  const cm = new Mesh(flatAttrs(new ConeGeometry(0.02, 0.12, 6)), skinMat);
  cm.position.copy(wrist).add(new Vector3(0, 0.07, 0));
  cm.rotation.z = 0.3;
  wing.add(cm);

  // membrane: shoulder → arm → scalloped between the finger tips → back to the body
  const outline: Vector3[] = [shoulder, elbow, wrist, tips[0]];
  for (let i = 0; i < tips.length - 1; i++) {
    const a = tips[i];
    const b = tips[i + 1];
    for (let k = 1; k < 6; k++) {
      const t = k / 6;
      const p = a.clone().lerp(b, t);
      p.lerp(wrist, Math.sin(t * Math.PI) * 0.32); // the scallop sags towards the wrist
      outline.push(p);
    }
    outline.push(b);
  }
  outline.push(new Vector3(0.85, -0.45, -0.12), new Vector3(0.35, -0.22, -0.04));
  const mem = new ShapeGeometry(new Shape(outline.map((p) => new Vector2(p.x, p.y))), 1);
  const pos = mem.attributes.position;
  const n = pos.count;
  const av = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = Math.hypot(pos.getX(i) - wrist.x, pos.getY(i) - wrist.y);
    pos.setZ(i, -0.12 - 0.18 * Math.min(1, r / 1.1) - 0.06 * pos.getX(i)); // billow
    av[i] = Math.min(1, r / 1.15);
  }
  mem.computeVertexNormals();
  mem.setAttribute('aU', new BufferAttribute(new Float32Array(n), 1));
  mem.setAttribute('aV', new BufferAttribute(av, 1));
  const memMesh = new Mesh(mem, memMat);
  memMesh.renderOrder = 1;
  wing.add(memMesh);
  return wing;
}

/* ── dorsal fin ────────────────────────────────────────────────────── */

function buildFin(curve: CatmullRomCurve3, frames: ReturnType<CatmullRomCurve3['computeFrenetFrames']>, segs: number) {
  const a = newAttr();
  const p = new Vector3();
  const s0 = 0.01;
  const s1 = 0.6;
  const rows = Math.round(segs * (s1 - s0));
  for (let i = 0; i <= rows; i++) {
    const s = s0 + (i / rows) * (s1 - s0);
    curve.getPointAt(s, p);
    const k = Math.min(segs, Math.round(s * segs));
    const out = frames.normals[k].clone().negate(); // away from the centre of curvature
    const B = frames.binormals[k];
    const r = radiusAt(s);
    // scalloped height: a spike every few scales, fading down the tail
    const spike = 0.55 + 0.45 * Math.pow(Math.abs(Math.sin(s * Math.PI * 140)), 0.6);
    const h = (s < 0.17 ? 0.2 : 0.2 * Math.pow(1 - (s - 0.17) / 0.43, 1.2)) * spike + 0.01;
    const base = p.clone().addScaledVector(out, r * 0.75);
    const top = base.clone().addScaledVector(out, h);
    for (const [v, q] of [
      [0, base],
      [1, top],
    ] as const) {
      a.pos.push(q.x, q.y, q.z);
      a.nor.push(B.x, B.y, B.z);
      a.au.push(s);
      a.av.push(v);
      a.wave.push(B.x, B.y, B.z);
    }
  }
  gridIndex(a, rows, 1);
  return toGeometry(a);
}

/* ── the dragon ────────────────────────────────────────────────────── */

export function createDragon(ctx: LayerCtx, opts: { introDelay: number; projects: number }): Layer {
  const curve = bodyCurve();
  // scale + membrane maps: uploaded files if listed in site.ts, otherwise generated
  const scales = loadSet(dragonTextures.scales, proceduralScales());
  const membrane = loadSet(dragonTextures.membrane, proceduralMembrane());
  const anim = { reveal: 0, head: 0, eyes: 0, energy: 0, wings: 0, flip: 1 };
  const uniforms = {
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uOpacity: { value: 1 },
    uEnergy: { value: 0 },
    uEyes: { value: 0 },
    uMouth: { value: 0 },
    uAlong: { value: curve.getLength() / 0.75 },
    uNormalStrength: { value: 1.7 },
    tScaleN: { value: scales.normal },
    tScaleC: { value: scales.color },
    tScaleR: { value: scales.roughness },
    tScaleE: { value: scales.emission ?? null },
    uHasE: { value: scales.emission ? 1 : 0 },
    tMemN: { value: membrane.normal },
    tMemR: { value: membrane.roughness },
  };
  const skinMat = new ShaderMaterial({ uniforms, vertexShader: skinVS, fragmentShader: skinFS, transparent: true, side: DoubleSide });
  const memMat = new ShaderMaterial({ uniforms, vertexShader: membraneVS, fragmentShader: membraneFS, transparent: true, side: DoubleSide, depthWrite: false });

  const root = new Group();
  const SEGS = 1600;
  const RADIAL = 16;
  const { attr: bodyAttr, frames } = sweep(curve, radiusAt, SEGS, RADIAL);
  // split the body into chunks (copied rows of the same sweep, so there are no seams):
  // off-screen chunks are culled instead of the whole 20-unit body being drawn every frame
  const CHUNK = 100;
  const chunks: Mesh[] = [];
  for (let r0 = 0; r0 < SEGS; r0 += CHUNK) {
    const r1 = Math.min(SEGS, r0 + CHUNK);
    const v0 = r0 * (RADIAL + 1);
    const v1 = (r1 + 1) * (RADIAL + 1);
    const part = newAttr();
    part.pos = bodyAttr.pos.slice(v0 * 3, v1 * 3);
    part.nor = bodyAttr.nor.slice(v0 * 3, v1 * 3);
    part.au = bodyAttr.au.slice(v0, v1);
    part.av = bodyAttr.av.slice(v0, v1);
    part.wave = bodyAttr.wave.slice(v0 * 3, v1 * 3);
    gridIndex(part, r1 - r0, RADIAL);
    const g = toGeometry(part);
    g.computeBoundingSphere();
    g.boundingSphere!.radius += 0.1; // room for the wave displacement
    const m = new Mesh(g, skinMat);
    m.renderOrder = 1; // before the glass screens, writing depth (screens behind are hidden by it)
    chunks.push(m);
    root.add(m);
  }
  const fin = new Mesh(buildFin(curve, frames, SEGS), memMat);
  fin.renderOrder = 1;
  root.add(fin);

  // head at the start of the curve, facing away from the body, roughly upright
  const head = buildHead(skinMat, memMat, uniforms);
  const start = curve.getPointAt(0);
  const t0 = curve.getTangentAt(0);
  head.position.copy(start).addScaledVector(t0, 0.03);
  const ang = Math.atan2(-t0.y, -t0.x);
  root.add(head);

  // large wings at the shoulders, spreading behind the ring
  const shoulder = curve.getPointAt(0.012);
  const wings = [1, -1].map((side) => {
    const pivot = new Object3D();
    pivot.position.copy(shoulder).add(new Vector3(0, 0.12, -0.14));
    const w = buildWing(skinMat, memMat);
    w.scale.set(side, 1, 1);
    pivot.add(w);
    pivot.userData.side = side;
    root.add(pivot);
    return pivot;
  });

  root.visible = false;
  // geometry moves slightly in the shader: keep culling only for the body chunks (padded bounds)
  root.traverse((o) => (o.frustumCulled = chunks.includes(o as Mesh)));
  ctx.glassScene.add(root);

  // entrance (anime.js)
  const tl = createTimeline({ autoplay: false, delay: opts.introDelay })
    .add(anim, { flip: [1, 0], duration: 2200, ease: 'outQuart' }, 0)
    .add(anim, { head: [0, 1], duration: 1000, ease: 'outBack' }, 0)
    .add(anim, { reveal: [0, 1], duration: 3600, ease: 'inOutCubic' }, 250)
    .add(anim, { wings: [0, 1], duration: 1800, ease: 'outElastic(1, .75)' }, 600)
    .add(anim, { eyes: [0, 1], duration: 500, ease: 'outExpo' }, 1600)
    .add(anim, { energy: [0, 1], duration: 1400, ease: 'outQuad' }, 2000);
  if (ctx.reducedMotion) Object.assign(anim, { reveal: 1, head: 1, eyes: 1, energy: 1, wings: 1, flip: 0 });
  else tl.play();

  const pointer = { x: 0, y: 0 };
  const onMove = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  const gScale = galleryScale(ctx.small);
  const dScale = ctx.small ? 0.5 : 0.8;
  return {
    update(_dt, time) {
      // scroll mapping: the dragon rises at the same rate as the gallery screens, so the
      // coil the screens orbit is the dragon's own tail
      const y = window.scrollY;
      const vh = window.innerHeight;
      const track = document.getElementById('work-track');
      let rate = 0.0013;
      let vis = 1;
      let galleryTurn = 0;
      if (track && track.offsetParent !== null) {
        const r = track.getBoundingClientRect();
        const top = r.top + y;
        const scrollable = Math.max(1, r.height - vh);
        rate = ((opts.projects - 1) * GALLERY_H * gScale) / scrollable;
        vis = 1 - Math.min(1, Math.max(0, (y - top - scrollable) / (vh * 0.6)));
        galleryTurn = -Math.min(1, Math.max(0, (y - top) / scrollable)) * (opts.projects - 1) * GALLERY_A;
      } else {
        vis = 1 - Math.min(1, y / vh);
      }
      root.visible = vis > 0.01;
      if (!root.visible) return;
      const hero = 1 - Math.min(1, y / vh);
      root.scale.setScalar(dScale);
      // hovering: the body lifts just after each wing downstroke (same 1.25 rad/s as the beat)
      const lift = Math.sin(time * 1.25 - 1.1) * 0.045 * anim.wings * hero;
      root.position.set(ctx.hero.x * hero, -0.28 + y * rate + lift, 0);
      // flips in from edge-on, turns slowly, follows the pointer; in the gallery it turns with the screens
      // no side-to-side sway: only the entrance flip, a faint pointer parallax and, in the
      // gallery, the turn that keeps the coil in step with the screens
      root.rotation.y = anim.flip * 1.5 + pointer.x * 0.04 * hero + galleryTurn;
      root.rotation.x = -pointer.y * 0.03 * hero;
      root.rotation.z = Math.sin(time * 0.55) * 0.012 * hero; // a slight roll, as if riding the air
      uniforms.uTime.value = time;
      uniforms.uReveal.value = anim.reveal;
      uniforms.uEyes.value = anim.eyes;
      uniforms.uEnergy.value = anim.energy;
      uniforms.uOpacity.value = vis;
      head.scale.setScalar(1.9 * anim.head);
      // the mouth opens as you scroll down through the first screen (closed at rest)
      const open = Math.min(1, Math.max(0, y / (vh * 0.6)));
      const eased = open * open * (3 - 2 * open);
      (head.userData.jaw as Mesh).rotation.z = -0.02 - eased * 0.5;
      uniforms.uMouth.value = eased * anim.eyes;
      // the head steadies itself against the bob and glances slowly
      head.rotation.set(pointer.y * 0.05, pointer.x * 0.12 + Math.sin(time * 0.37) * 0.06, ang - lift * 0.6 + Math.sin(time * 0.9) * 0.02);
      for (const w of wings) {
        const side = w.userData.side as number;
        // slow, heavy wingbeat; wings angled back so they frame the ring
        const beat = Math.sin(time * 1.25) * 0.28 * anim.wings;
        w.rotation.set(0.1, side * -0.6, side * (beat + 0.12));
        w.scale.setScalar(0.85 * Math.max(0.001, anim.wings));
      }
    },
    dispose() {
      tl.pause();
      window.removeEventListener('pointermove', onMove);
      ctx.glassScene.remove(root);
      root.traverse((o) => (o as Mesh).geometry?.dispose?.());
      skinMat.dispose();
      memMat.dispose();
      for (const t of [scales.normal, scales.color, scales.roughness, scales.emission, membrane.normal, membrane.roughness]) t?.dispose();
    },
  };
}
