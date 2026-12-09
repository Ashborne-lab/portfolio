/**
 * A soft light shaft angling in from the top (screen space, uv 0–1). Shared by the dust
 * (motes inside it light up) and the background (faint volumetric haze).
 */
export const BEAM = /* glsl */ `
  float beam(vec2 uv, float aspect) {
    vec2 o = vec2(0.32, 1.12);
    vec2 d = normalize(vec2(0.22 * aspect, -1.0));
    vec2 v = (uv - o) * vec2(aspect, 1.0);
    float t = dot(v, normalize(d * vec2(aspect, 1.0)));
    float w = 0.05 + t * 0.2;
    float side = length(v - normalize(d * vec2(aspect, 1.0)) * t);
    return smoothstep(w, w * 0.15, side) * smoothstep(0.0, 0.3, t) * smoothstep(1.7, 0.5, t);
  }
`;

