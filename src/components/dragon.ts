/**
 * The hero mark: a shadow dragon whose own body forms the ring around the knowledge orb,
 * with the tail peeling away below into a loop. Fully procedural (no model files):
 *  - body: a tube swept along a curve with a tapering radius (neck → body → tail tip)
 *  - head: an extruded side profile (snout, jaw, swept horns) with glowing eyes
 *  - wings: two thin membranes at the shoulders that flap slowly
 *  - spines: instanced cones along the outside of the ring
 * Skin: obsidian scales, iridescent rim light and violet "shadow energy" flowing to the tail.
 * Entrance (anime.js): the body draws itself from head to tail, then the eyes ignite.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  Object3D,
  Quaternion,
  Shape,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import { createTimeline } from 'animejs';
import type { Layer, LayerCtx } from './field';

const R = 1.22; // ring radius

function bodyCurve() {
  const pts: Vector3[] = [];
  // the ring: from the neck (top, ~80°) anticlockwise round to the lower right (~330°)
  for (let a = 80; a <= 330; a += 6) {
    const t = (a * Math.PI) / 180;
    pts.push(new Vector3(Math.cos(t) * R, Math.sin(t) * R, 0.1 * Math.sin(t * 3)));
  }
  // the tail: peels away below, crosses under the ring and curls into a loop
  pts.push(
    new Vector3(0.82, -1.38, 0.1),
    new Vector3(0.22, -1.92, 0.16),
    new Vector3(-0.38, -2.38, 0.06),
    new Vector3(-0.58, -2.86, -0.08),
    new Vector3(-0.22, -3.2, -0.14),
    new Vector3(0.28, -3.02, -0.06),
    new Vector3(0.34, -2.56, 0.06),
    new Vector3(-0.02, -2.22, 0.12),
    new Vector3(-0.52, -2.02, 0.08),
    new Vector3(-0.98, -2.12, 0.0),
  );
  return new CatmullRomCurve3(pts, false, 'centripetal');
}

/** body radius along the length s ∈ [0,1] */
function radiusAt(s: number) {
  if (s < 0.05) return 0.08 + (s / 0.05) * 0.035; // neck
  if (s < 0.5) return 0.115 - (s - 0.05) * 0.04;
  return Math.max(0.007, 0.097 * Math.pow(1 - (s - 0.5) / 0.5, 1.3)); // tail taper
}

/** tube with a varying radius; aU = position along the body, aV = around it, aWave = wave direction */
function sweep(curve: CatmullRomCurve3, segs = 420, radial = 16) {
  const frames = curve.computeFrenetFrames(segs, false);
  const pos: number[] = [];
  const nor: number[] = [];
  const au: number[] = [];
  const av: number[] = [];
  const wave: number[] = [];
  const idx: number[] = [];
  const p = new Vector3();
  for (let i = 0; i <= segs; i++) {
    const s = i / segs;
    curve.getPointAt(s, p);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = radiusAt(s);
    for (let j = 0; j <= radial; j++) {
      const v = (j / radial) * Math.PI * 2;
      const cx = Math.cos(v);
      const cy = Math.sin(v);
      const nx = cx * N.x + cy * B.x;
      const ny = cx * N.y + cy * B.y;
      const nz = cx * N.z + cy * B.z;
      pos.push(p.x + r * nx, p.y + r * ny, p.z + r * nz);
      nor.push(nx, ny, nz);
      au.push(s);
      av.push(j / radial);
      wave.push(B.x, B.y, B.z);
    }
  }
  for (let i = 0; i < segs; i++)
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const b = a + radial + 1;
      // counter-clockwise seen from outside, so the outer surface is the front face
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('aU', new BufferAttribute(new Float32Array(au), 1));
  g.setAttribute('aV', new BufferAttribute(new Float32Array(av), 1));
  g.setAttribute('aWave', new BufferAttribute(new Float32Array(wave), 3));
  g.setIndex(idx);
  return g;
}

/** side profile of the head, facing +x (snout), horns sweeping back */
function headShape() {
  const s = new Shape();
  s.moveTo(-0.02, 0.0);
  s.lineTo(-0.06, 0.1);
  s.quadraticCurveTo(-0.22, 0.3, -0.42, 0.36); // long horn
  s.quadraticCurveTo(-0.18, 0.2, -0.02, 0.13);
  s.quadraticCurveTo(-0.16, 0.2, -0.3, 0.2); // second horn
  s.quadraticCurveTo(-0.1, 0.12, 0.06, 0.11);
  s.quadraticCurveTo(0.16, 0.13, 0.24, 0.1); // brow ridge
  s.quadraticCurveTo(0.34, 0.08, 0.46, 0.05); // snout
  s.quadraticCurveTo(0.52, 0.035, 0.53, 0.01); // nose
  s.lineTo(0.5, -0.005);
  s.quadraticCurveTo(0.44, -0.03, 0.36, -0.035); // upper jaw
  s.lineTo(0.18, -0.03); // mouth corner
  s.lineTo(0.38, -0.075); // lower jaw
  s.quadraticCurveTo(0.34, -0.11, 0.26, -0.115);
  s.quadraticCurveTo(0.1, -0.12, 0.02, -0.09); // throat
  s.lineTo(-0.02, 0.0);
  return s;
}

function wingShape() {
  const s = new Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(0.15, 0.35, 0.05, 0.78); // leading edge to the tip
  s.quadraticCurveTo(0.12, 0.55, 0.3, 0.52); // scallop 1
  s.quadraticCurveTo(0.28, 0.4, 0.44, 0.32); // finger
  s.quadraticCurveTo(0.34, 0.22, 0.46, 0.1); // scallop 2
  s.quadraticCurveTo(0.24, 0.06, 0.12, -0.02);
  s.lineTo(0, 0);
  return s;
}

const skinVS = /* glsl */ `
  uniform float uTime, uReveal;
  attribute float aU; attribute float aV; attribute vec3 aWave;
  varying vec3 vN; varying vec3 vV; varying float vU; varying float vVv; varying vec3 vP;
  void main() {
    vec3 p = position;
    // tail undulation: a travelling wave that grows towards the tip
    float amp = 0.075 * smoothstep(0.5, 1.0, aU);
    p += aWave * sin(aU * 22.0 - uTime * 2.2) * amp;
    // breathing ripple along the body
    p += normal * sin(aU * 90.0 - uTime * 3.0) * 0.004 * (1.0 - aU);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    vU = aU; vVv = aV; vP = p;
    gl_Position = projectionMatrix * mv;
  }
`;

const skinFS = /* glsl */ `
  uniform float uTime, uReveal, uOpacity, uEnergy;
  varying vec3 vN; varying vec3 vV; varying float vU; varying float vVv; varying vec3 vP;
  vec3 film(float x) { return 0.5 + 0.5 * cos(6.28318 * (x + vec3(0.0, 0.33, 0.67))); }
  void main() {
    if (vU > uReveal) discard;
    // double-sided parts (wings): light the back face with the flipped normal
    vec3 n = gl_FrontFacing ? vN : -vN;
    float ndv = max(dot(n, vV), 0.0);
    float fres = pow(1.0 - ndv, 2.6);
    // overlapping scales: offset rows, each scale catches light on its lower edge
    vec2 sc = vec2(vU * 260.0, vVv * 14.0);
    sc.x += step(1.0, mod(floor(sc.y), 2.0)) * 0.5;
    vec2 f = fract(sc) - 0.5;
    float scale = smoothstep(0.5, 0.1, length(f * vec2(1.0, 1.4)));
    float edge = smoothstep(0.32, 0.46, length(f * vec2(1.0, 1.4)));
    vec3 base = vec3(0.012, 0.016, 0.026) + vec3(0.02, 0.01, 0.04) * scale;
    // iridescent rim (oil on obsidian)
    // the rim colour cycles over time (blue → copper → violet → chrome)
    vec3 iri = mix(film(fres * 1.1 + vU * 0.8 + uTime * 0.11), vec3(0.75, 0.88, 1.0), 0.25);
    float rim = pow(1.0 - ndv, 3.4);
    vec3 col = base + iri * (rim * 1.25 + 0.025);
    // key light glints on scale edges
    vec3 L = normalize(vec3(-0.5, 0.7, 0.6));
    float spec = pow(max(dot(reflect(-L, n), vV), 0.0), 36.0);
    // polished obsidian: a soft environment sheen so the body reads as a solid form
    col += vec3(0.07, 0.09, 0.13) * pow(1.0 - ndv, 1.4) + vec3(0.05, 0.06, 0.08) * max(n.y, 0.0);
    col += vec3(0.75, 0.95, 1.0) * spec * (0.25 + edge * 0.9);
    // shadow energy: violet pulses flowing from head to tail
    float pulse = smoothstep(0.92, 1.0, sin(vU * 46.0 - uTime * 3.2) * 0.5 + 0.5);
    col += vec3(0.55, 0.32, 1.0) * pulse * (0.35 + fres) * uEnergy;
    // drawing front: a bright line where the body is still appearing
    // (body only: head, wings and spines sit at vU = 0 and must not flash)
    col += vec3(0.6, 1.0, 0.95) * smoothstep(0.03, 0.0, uReveal - vU) * step(uReveal, 0.999) * step(0.0001, vU) * 1.5;
    gl_FragColor = vec4(col, uOpacity);
  }
`;

const eyeFS = /* glsl */ `
  uniform float uEyes, uTime, uOpacity;
  varying vec3 vN; varying vec3 vV;
  void main() {
    float core = pow(max(dot(vN, vV), 0.0), 2.0);
    float flicker = 0.85 + 0.15 * sin(uTime * 9.0) * sin(uTime * 3.7);
    vec3 col = mix(vec3(0.45, 0.2, 1.0), vec3(0.85, 1.0, 1.0), core) * (0.6 + 1.6 * core) * flicker;
    gl_FragColor = vec4(col * uEyes, uOpacity);
  }
`;

const glowFS = /* glsl */ `
  uniform float uEyes, uOpacity;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vec3(0.55, 0.4, 1.0) * a * a * uEyes * uOpacity, 1.0);
  }
`;

export function createDragon(ctx: LayerCtx, opts: { introDelay: number }): Layer {
  const curve = bodyCurve();
  const anim = { reveal: 0, head: 0, eyes: 0, energy: 0, wings: 0, flip: 1 };
  const uniforms = {
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uOpacity: { value: 1 },
    uEnergy: { value: 0 },
    uEyes: { value: 0 },
  };
  const skin = (side = false) =>
    new ShaderMaterial({ uniforms, vertexShader: skinVS, fragmentShader: skinFS, transparent: true, side: side ? DoubleSide : undefined });

  const root = new Group();
  const bodyGeo = sweep(curve);
  const body = new Mesh(bodyGeo, skin());
  root.add(body);

  // shared attributes for non-body parts: aU = 0 (always revealed with the head), no wave
  const flat = (g: BufferGeometry, u = 0) => {
    const n = g.attributes.position.count;
    g.setAttribute('aU', new BufferAttribute(new Float32Array(n).fill(u), 1));
    g.setAttribute('aV', new BufferAttribute(new Float32Array(n).map((_, i) => (i % 17) / 17), 1));
    g.setAttribute('aWave', new BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  };

  // head at the start of the curve, facing away from the body
  const headGeo = flat(new ExtrudeGeometry(headShape(), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 3, curveSegments: 18 }));
  headGeo.translate(0, 0, -0.06);
  const head = new Group();
  const headMesh = new Mesh(headGeo, skin());
  head.add(headMesh);
  const eyeMat = new ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: eyeFS,
    transparent: true,
  });
  const eyeGeo = new SphereGeometry(0.022, 16, 12);
  const glowMat = new ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); mv.xy += (uv - 0.5) * 0.34; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: glowFS,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  for (const z of [0.085, -0.085]) {
    const eye = new Mesh(eyeGeo, eyeMat);
    eye.position.set(0.25, 0.06, z);
    head.add(eye);
    const glow = new Mesh(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), 3)).setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)).setIndex([0, 1, 2, 0, 2, 3]), glowMat);
    glow.position.copy(eye.position);
    glow.frustumCulled = false;
    head.add(glow);
  }
  const start = curve.getPointAt(0);
  const t0 = curve.getTangentAt(0); // points into the body
  head.position.copy(start).addScaledVector(t0, -0.02);
  head.scale.setScalar(1.4);
  // face away from the body: +x of the profile along -tangent, roughly upright
  const ang = Math.atan2(-t0.y, -t0.x);
  head.rotation.z = ang;
  root.add(head);

  // wings at the shoulders
  const wingGeo = flat(new ExtrudeGeometry(wingShape(), { depth: 0.008, bevelEnabled: false, curveSegments: 16 }));
  const shoulder = curve.getPointAt(0.06);
  const wings = [1, -1].map((side) => {
    const pivot = new Object3D();
    pivot.position.copy(shoulder);
    const m = new Mesh(wingGeo, skin(true));
    m.scale.setScalar(0.85);
    m.rotation.z = 0.35;
    pivot.add(m);
    pivot.userData.side = side;
    root.add(pivot);
    return pivot;
  });

  // dorsal spines along the outside of the ring
  const spineGeo = flat(new ConeGeometry(0.03, 0.14, 5));
  spineGeo.translate(0, 0.07, 0);
  const COUNT = 34;
  const spines = new InstancedMesh(spineGeo, skin(), COUNT);
  const m4 = new Matrix4();
  const q = new Quaternion();
  const up = new Vector3(0, 1, 0);
  for (let i = 0; i < COUNT; i++) {
    const s = 0.04 + (i / COUNT) * 0.5;
    const p = curve.getPointAt(s);
    const out = new Vector3(p.x, p.y, 0).normalize();
    q.setFromUnitVectors(up, out);
    const k = 1 - i / COUNT;
    m4.compose(p.clone().addScaledVector(out, radiusAt(s) * 0.7), q, new Vector3(1, 0.5 + k * 0.9, 1));
    spines.setMatrixAt(i, m4);
  }
  spines.userData.count = COUNT;
  root.add(spines);

  root.visible = false;
  ctx.scene.add(root);

  // entrance: draw the body head → tail, then the head and eyes ignite (anime.js)
  const tl = createTimeline({ autoplay: false, delay: opts.introDelay })
    .add(anim, { flip: [1, 0], duration: 2200, ease: 'outQuart' }, 0)
    .add(anim, { head: [0, 1], duration: 900, ease: 'outBack' }, 0)
    .add(anim, { reveal: [0, 1], duration: 2400, ease: 'inOutQuart' }, 200)
    .add(anim, { wings: [0, 1], duration: 1400, ease: 'outElastic(1, .7)' }, 700)
    .add(anim, { eyes: [0, 1], duration: 500, ease: 'outExpo' }, 1900)
    .add(anim, { energy: [0, 1], duration: 1200, ease: 'outQuad' }, 2200);
  if (ctx.reducedMotion) Object.assign(anim, { reveal: 1, head: 1, eyes: 1, energy: 1, wings: 1, flip: 0 });
  else tl.play();

  const pointer = { x: 0, y: 0 };
  const onMove = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  return {
    update(dt, time) {
      const h = ctx.hero;
      root.visible = h.weight > 0.01;
      if (!root.visible) return;
      // scrolling out of the hero: the mark sinks and tilts back
      const sc = Math.min(1.5, window.scrollY / window.innerHeight);
      root.position.set(h.x, h.y + 0.22 - sc * 1.1, 0);
      root.scale.setScalar(0.8);
      // flips in from edge-on, then keeps turning slowly so its depth shows
      root.rotation.y = anim.flip * 1.5 + Math.sin(time * 0.32) * 0.42 + pointer.x * 0.12 + sc * 0.6;
      root.rotation.x = -pointer.y * 0.06 + sc * 0.45;
      uniforms.uTime.value = time;
      uniforms.uReveal.value = anim.reveal;
      uniforms.uEyes.value = anim.eyes;
      uniforms.uEnergy.value = anim.energy;
      uniforms.uOpacity.value = Math.min(1, h.weight * 1.4);
      head.scale.setScalar(1.4 * anim.head);
      // the head turns a little towards the pointer and bobs
      head.rotation.y = pointer.x * 0.25;
      head.rotation.z = ang + Math.sin(time * 1.3) * 0.04 + pointer.y * 0.08;
      for (const w of wings) {
        const side = w.userData.side as number;
        w.rotation.set(0, side > 0 ? 0.5 : Math.PI - 0.5, Math.sin(time * 2.1) * 0.22 * anim.wings - 0.3);
        w.scale.setScalar(anim.wings);
      }
      spines.visible = anim.reveal > 0.15;
    },
    dispose() {
      tl.pause();
      window.removeEventListener('pointermove', onMove);
      ctx.scene.remove(root);
      [bodyGeo, headGeo, eyeGeo, wingGeo, spineGeo].forEach((g) => g.dispose());
      root.traverse((o) => {
        const m = (o as Mesh).material as ShaderMaterial | undefined;
        m?.dispose?.();
      });
    },
  };
}
