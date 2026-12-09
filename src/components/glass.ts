/**
 * Shared shaders for the "liquid glass" look and the swirling background.
 *
 * - SWIRL: a full-screen whirlpool of domain-warped noise in teal / violet / magenta / gold.
 *   Rendered into a low-resolution target and upscaled (it is soft by nature).
 * - GLASS: materials in the glass pass sample the already-rendered scene (tScene) at a
 *   screen-space offset given by their surface normal → refraction, with per-channel
 *   offsets (chromatic dispersion), a small blur (frost), fresnel rim and a moving
 *   liquid ripple.
 */
import { Mesh, ShaderMaterial, SphereGeometry, type Texture, type Vector2 } from 'three';
import { BEAM } from './beam';

export const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
    return v;
  }
`;

export const FULLSCREEN_VS = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const SWIRL_FS = /* glsl */ `
  uniform float uTime, uScroll, uAspect, uHue;
  varying vec2 vUv;
  ${NOISE}
  ${BEAM}
  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
  void main() {
    // Calm stage: a near-black base lit by large, soft washes at the edges.
    // A slow, low-contrast swirl of haze moves through it (barely there).
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);
    float t = uTime * 0.025 + uScroll * 0.00012;
    vec2 q = rot(0.8 / (length(p) + 0.6) + t) * p * 1.6;
    float haze = fbm(q * 1.3 + vec2(t, -t) + fbm(q * 2.0 - t));

    vec3 col = vec3(0.018, 0.032, 0.040);
    // washes: their colour drifts with the section (uHue 0 → 1)
    vec3 tl = mix(vec3(0.10, 0.42, 0.40), vec3(0.14, 0.30, 0.48), uHue);
    vec3 bl = mix(vec3(0.22, 0.13, 0.42), vec3(0.34, 0.14, 0.40), uHue);
    vec3 br = vec3(0.10, 0.16, 0.30);
    col += tl * pow(smoothstep(0.95, 0.0, length((uv - vec2(-0.02, 1.02)) * vec2(uAspect * 0.8, 1.0))), 1.6) * 0.85;
    col += bl * pow(smoothstep(0.9, 0.0, length((uv - vec2(-0.02, -0.04)) * vec2(uAspect * 0.8, 1.0))), 1.7) * 0.75;
    col += br * pow(smoothstep(0.8, 0.0, length((uv - vec2(1.05, 0.3)) * vec2(uAspect * 0.8, 1.0))), 2.0) * 0.4;
    col *= 0.86 + haze * 0.28;
    // the light shaft: faint volumetric haze, textured by the moving noise
    col += vec3(0.07, 0.095, 0.105) * beam(uv, uAspect) * (0.45 + haze * 0.9);
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Blit the low-res swirl into the main scene (soft upscale). */
export const BLIT_FS = /* glsl */ `
  uniform sampler2D tMap; uniform float uBg, uTime;
  varying vec2 vUv;
  float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    // film grain, animated, rendered here instead of a CSS overlay
    float g = h(gl_FragCoord.xy + floor(uTime * 24.0) * 17.0) - 0.5;
    gl_FragColor = vec4(texture2D(tMap, vUv).rgb * uBg + g * 0.035, 1.0);
  }
`;

export const COPY_FS = /* glsl */ `
  uniform sampler2D tMap;
  varying vec2 vUv;
  void main() { gl_FragColor = texture2D(tMap, vUv); }
`;

/** GLSL used by every glass material: refract the scene behind a surface. */
export const GLASS_LIB = /* glsl */ `
  uniform sampler2D tScene;
  uniform vec2 uRes;
  ${NOISE}
  // n: screen-space normal offset; amt: refraction strength; frost: blur radius in px
  vec3 refractScene(vec2 n, float amt, float frost) {
    vec2 uv = gl_FragCoord.xy / uRes;
    vec2 o = n * amt;
    vec2 px = frost / uRes;
    vec3 c = vec3(0.0);
    for (int i = 0; i < 4; i++) {
      vec2 j = vec2(i == 0 ? 1.0 : i == 1 ? -1.0 : 0.0, i == 2 ? 1.0 : i == 3 ? -1.0 : 0.0) * px;
      c.r += texture2D(tScene, uv + o * 1.10 + j).r;
      c.g += texture2D(tScene, uv + o * 1.00 + j).g;
      c.b += texture2D(tScene, uv + o * 0.88 + j).b;
    }
    return c * 0.25;
  }
  vec3 thinFilm(float x) { return 0.5 + 0.5 * cos(6.28318 * (x + vec3(0.0, 0.33, 0.67))); }
`;

/** A clear glass orb (hero + contact): the thread sphere sits inside it, refracted. */
export function createOrb(shared: { tScene: { value: Texture | null }; uRes: { value: Vector2 } }) {
  const mat = new ShaderMaterial({
    uniforms: { ...shared, uTime: { value: 0 }, uOpacity: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vW = position;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uOpacity;
      varying vec3 vN; varying vec3 vV; varying vec3 vW;
      ${GLASS_LIB}
      void main() {
        float ndv = max(dot(vN, vV), 0.0);
        float fres = pow(1.0 - ndv, 3.0);
        // clear centre (slight magnification), strong bending at the silhouette
        vec3 col = refractScene(-vN.xy * (0.15 + 2.2 * fres), 0.06, 0.0);
        col = mix(col, col * vec3(0.92, 1.0, 1.0), 0.5);
        // iridescence only at grazing angles, mostly silver
        vec3 film = mix(thinFilm(fres * 1.2 + vW.y * 0.15 + uTime * 0.02), vec3(0.9, 0.95, 1.0), 0.75);
        col += film * pow(1.0 - ndv, 6.0) * 0.6;
        // crisp studio highlights
        vec3 L1 = normalize(vec3(-0.55, 0.65, 0.55));
        vec3 L2 = normalize(vec3(0.7, -0.3, 0.6));
        col += vec3(1.0) * pow(max(dot(reflect(-L1, vN), vV), 0.0), 140.0) * 1.2;
        col += vec3(0.75, 0.95, 1.0) * pow(max(dot(reflect(-L2, vN), vV), 0.0), 40.0) * 0.18;
        // thin bright rim
        col += vec3(0.85, 1.0, 1.0) * smoothstep(0.12, 0.0, ndv) * 0.35;
        gl_FragColor = vec4(col, uOpacity);
      }`,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new Mesh(new SphereGeometry(0.72, 96, 64), mat);
  mesh.frustumCulled = false;
  return mesh;
}
