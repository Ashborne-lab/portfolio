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
  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) * 1.7;
    float t = uTime * 0.035 + uScroll * 0.00018;
    // whirlpool: rotation grows towards the centre and turns with time + scroll
    float r = length(p);
    p = rot(1.6 / (r + 0.55) + t * 2.0) * p;
    vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
    vec2 w = vec2(fbm(p + 3.2 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p + 3.2 * q + vec2(8.3, 2.8) - t));
    float f = fbm(p + 3.0 * w);

    vec3 base = vec3(0.016, 0.028, 0.036);
    vec3 teal = vec3(0.06, 0.42, 0.40);
    vec3 violet = vec3(0.28, 0.14, 0.58);
    vec3 magenta = vec3(0.52, 0.10, 0.38);
    vec3 gold = vec3(0.62, 0.48, 0.16);
    // section tint rotates which colour leads
    teal = mix(teal, violet, uHue * 0.35);
    vec3 col = base;
    col = mix(col, teal, smoothstep(0.35, 0.95, f) * 0.62);
    col = mix(col, violet, clamp(length(q) - 0.35, 0.0, 1.0) * 0.55);
    col = mix(col, magenta, smoothstep(0.55, 1.05, w.x) * smoothstep(0.4, 0.9, f) * 0.45);
    col += gold * pow(clamp(f, 0.0, 1.0), 5.0) * 0.55;
    // thin bright filaments where the warp folds
    col += vec3(0.5, 0.9, 0.95) * smoothstep(0.012, 0.0, abs(f - 0.62)) * 0.12;
    // light washes like a stage: teal top-left, violet bottom-left
    vec2 s = vUv;
    col += vec3(0.05, 0.30, 0.28) * smoothstep(0.75, 0.0, length(s - vec2(0.02, 0.98))) * 0.55;
    col += vec3(0.22, 0.10, 0.42) * smoothstep(0.7, 0.0, length(s - vec2(0.0, 0.02))) * 0.5;
    // vignette keeps the centre readable and the edges deep
    col *= mix(0.35, 1.0, smoothstep(1.25, 0.25, length((vUv - 0.5) * vec2(uAspect, 1.0))));
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Blit the low-res swirl into the main scene (soft upscale). */
export const BLIT_FS = /* glsl */ `
  uniform sampler2D tMap; uniform float uBg;
  varying vec2 vUv;
  void main() { gl_FragColor = vec4(texture2D(tMap, vUv).rgb * uBg, 1.0); }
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

/** A liquid-glass orb (hero + contact): the thread sphere sits inside it, refracted. */
export function createOrb(shared: { tScene: { value: Texture | null }; uRes: { value: Vector2 } }) {
  const mat = new ShaderMaterial({
    uniforms: { ...shared, uTime: { value: 0 }, uOpacity: { value: 0 } },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main() {
        // slow liquid wobble of the surface
        vec3 p = position + normal * 0.035 * sin(position.y * 3.0 + uTime * 0.9) * cos(position.x * 2.6 - uTime * 0.7);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vW = p;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uOpacity;
      varying vec3 vN; varying vec3 vV; varying vec3 vW;
      ${GLASS_LIB}
      void main() {
        float fres = pow(1.0 - max(dot(vN, vV), 0.0), 2.2);
        vec2 ripple = vec2(fbm(vW.xy * 2.0 + uTime * 0.15), fbm(vW.yz * 2.0 - uTime * 0.12)) - 0.5;
        vec3 col = refractScene(-vN.xy * (0.35 + fres) + ripple * 0.25, 0.09, 2.5);
        col *= vec3(0.86, 1.0, 0.98);
        vec3 film = mix(thinFilm(fres * 1.4 + vW.y * 0.25 + uTime * 0.03), vec3(0.85, 0.92, 0.96), 0.4);
        col += film * fres * 0.6;
        // two soft highlights
        vec3 L = normalize(vec3(-0.5, 0.7, 0.6));
        col += vec3(1.0) * pow(max(dot(reflect(-L, vN), vV), 0.0), 60.0) * 0.9;
        col += vec3(0.6, 0.9, 1.0) * pow(max(dot(reflect(-normalize(vec3(0.6, -0.4, 0.5)), vN), vV), 0.0), 24.0) * 0.25;
        gl_FragColor = vec4(col, uOpacity);
      }`,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new Mesh(new SphereGeometry(1.42, 96, 64), mat);
  mesh.frustumCulled = false;
  return mesh;
}
