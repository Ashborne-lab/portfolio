/**
 * Project gallery: liquid-glass screens orbiting an iridescent spine on a spiral.
 * Scrolling the pinned #work-track turns the spiral so the active project faces the
 * camera. Screens and spine live in the glass pass: they refract the rendered scene
 * behind them (see glass.ts). Each screen shows the project's cover image — or an
 * empty cover slot, drawn on a canvas, until one is added in site.ts.
 */
import { CanvasTexture, Group, Mesh, PlaneGeometry, SRGBColorSpace, ShaderMaterial } from 'three';
import type { Layer, LayerCtx } from './field';
import { GLASS_LIB } from './glass';
import { workPresence, workProgress } from './work-progress';

type PanelData = { slug: string; title: string; category: string; year: string; kicker: string; cover?: string };

// marble tints per category: [colour A, colour B, vein]
const TINT: Record<string, [number[], number[], number[]]> = {
  Research: [[0.07, 0.36, 0.38], [0.16, 0.22, 0.52], [0.7, 0.98, 0.95]],
  'Open source': [[0.06, 0.38, 0.30], [0.10, 0.28, 0.42], [0.75, 1.0, 0.9]],
  Engineering: [[0.22, 0.14, 0.48], [0.42, 0.12, 0.34], [0.86, 0.78, 1.0]],
  Venture: [[0.38, 0.30, 0.10], [0.12, 0.34, 0.28], [1.0, 0.92, 0.7]],
};

function drawPanel(c: HTMLCanvasElement, p: PanelData, i: number, n: number, font: string, img?: HTMLImageElement) {
  const W = (c.width = 1024);
  const H = (c.height = 640);
  const g = c.getContext('2d')!;
  if (img) {
    // cover-fit the image
    const s = Math.max(W / img.width, H / img.height);
    g.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
    g.fillStyle = 'rgba(4,10,12,0.35)';
    g.fillRect(0, 0, W, H);
  } else {
    // no cover yet: keep the canvas transparent — the shader paints live liquid marble
    // behind the text (add a cover in site.ts to replace it)
    g.clearRect(0, 0, W, H);
  }
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillStyle = 'rgba(230,245,245,0.8)';
  g.font = `500 20px ${font}`;
  g.fillText(`${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`, 40, 36);
  const cat = `${p.category.toUpperCase()}  ·  ${p.year}`;
  g.fillText(cat, W - 40 - g.measureText(cat).width, 36);

  // title: centred, uppercase, wrapped, with an RGB split
  const size = p.title.length > 24 ? 72 : 96;
  g.font = `500 ${size}px ${font}`;
  const lines: string[] = [];
  let line = '';
  for (const w of p.title.toUpperCase().split(' ')) {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > W - 160 && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  lines.push(line);
  const lh = size * 1.0;
  const y0 = H * 0.46 - (lines.length * lh) / 2;
  g.textAlign = 'center';
  lines.forEach((l, k) => {
    const y = y0 + k * lh;
    g.fillStyle = 'rgba(255,60,140,0.5)';
    g.fillText(l, W / 2 - 4, y);
    g.fillStyle = 'rgba(60,230,255,0.5)';
    g.fillText(l, W / 2 + 4, y);
    g.fillStyle = '#f4fcfb';
    g.fillText(l, W / 2, y);
  });
}

const panelVS = /* glsl */ `
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const panelFS = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity, uFocus, uGlitch, uTime;
  uniform vec2 uSize;
  uniform vec3 uTintA, uTintB, uVein;
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  ${GLASS_LIB}
  // liquid marble: domain-warped noise with bright folded veins, slowly flowing
  vec3 marble(vec2 uv, float t) {
    vec2 p = uv * vec2(2.4, 1.5);
    vec2 q = vec2(fbm(p + t * 0.05), fbm(p + vec2(5.2, 1.3) - t * 0.04));
    vec2 r = vec2(fbm(p + 3.5 * q + vec2(1.7, 9.2) + t * 0.06), fbm(p + 3.5 * q + vec2(8.3, 2.8)));
    float f = fbm(p + 3.0 * r);
    float vein = pow(1.0 - abs(sin(f * 14.0 + r.x * 6.0)), 18.0);
    vec3 col = mix(vec3(0.02, 0.035, 0.045), uTintA, clamp((f - 0.3) * 1.8, 0.0, 1.0));
    col = mix(col, uTintB, clamp((r.x - 0.45) * 2.2, 0.0, 1.0) * 0.8);
    return col + uVein * vein * 0.55;
  }
  float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = rbox(p, uSize * 0.5, 0.17);
    if (d > 0.0) discard;
    // thick bevel: normal tilts outward near the edge (strong refraction there)
    float e = 0.012;
    vec2 grad = vec2(rbox(p + vec2(e, 0.0), uSize * 0.5, 0.17) - rbox(p - vec2(e, 0.0), uSize * 0.5, 0.17),
                     rbox(p + vec2(0.0, e), uSize * 0.5, 0.17) - rbox(p - vec2(0.0, e), uSize * 0.5, 0.17));
    float bevel = smoothstep(-0.16, 0.0, d);
    vec2 n = normalize(grad + 1e-5) * bevel;
    // liquid: a slow moving ripple across the slab
    vec2 ripple = vec2(fbm(vUv * 3.0 + uTime * 0.12), fbm(vUv * 3.0 + 7.0 - uTime * 0.1)) - 0.5;
    vec2 nn = n * 1.2 + ripple * 0.35;

    vec3 behind = refractScene(-nn, 0.05, 2.0);           // frosted, dispersed background
    // the content sits "inside" the glass: displaced by the ripple, chromatic on focus change
    float s = 0.002 + uGlitch * 0.014;
    float band = step(0.93, fract(vUv.y * 8.0 + uTime * 0.8)) * uGlitch;
    vec2 uv = vUv + ripple * 0.012 + vec2(band * 0.03, 0.0);
    vec4 tg = texture2D(uMap, uv);
    vec3 txt = vec3(texture2D(uMap, uv + vec2(s, 0.0)).r, tg.g, texture2D(uMap, uv - vec2(s, 0.0)).b);
    vec3 content = mix(marble(uv + ripple * 0.04, uTime), txt, tg.a);
    float inner = 1.0 - bevel;
    // frosted, milky glass: the refracted scene is lifted and the content shows through it
    vec3 frost = behind * 1.15 + vec3(0.05, 0.08, 0.09);
    vec3 col = mix(frost, content + frost * 0.35, inner * mix(0.45, 0.85, uFocus));
    col = mix(col, frost, bevel * 0.8);
    // glass light: fresnel sheen, thin-film rim, a soft top-left highlight
    float fres = pow(1.0 - abs(dot(vN, vV)), 2.0);
    // hairline edge: mostly white, faintly iridescent
    float hair = smoothstep(-0.01, 0.0, d);
    col += mix(thinFilm(vUv.x * 0.5 + vUv.y * 0.5 + uTime * 0.04), vec3(0.9, 1.0, 1.0), 0.6) * (hair * 0.45 + fres * 0.06);
    col += vec3(0.8, 1.0, 1.0) * smoothstep(0.55, 0.0, length(vUv - vec2(0.12, 0.92))) * 0.10;
    col *= vec3(0.9, 1.0, 0.98);
    gl_FragColor = vec4(col, uOpacity);
  }
`;

/** Spiral spacing, shared with the dragon so its tail moves in lockstep with the screens. */
export const GALLERY_A = 0.78; // angle between screens
export const GALLERY_H = 1.35; // vertical step between screens
export const galleryScale = (small: boolean) => (small ? 0.42 : 0.8);

export function createGallery(ctx: LayerCtx, data: PanelData[]): Layer {
  const n = data.length;
  const A = GALLERY_A;
  const H = GALLERY_H;
  const R = 3.3; // orbit radius
  const PW = 3.1;
  const PH = 1.94;
  const font = getComputedStyle(document.documentElement).getPropertyValue('--f-display').trim() || 'sans-serif';
  const geo = new PlaneGeometry(PW, PH);
  const group = new Group();
  const meshes = data.map((p, i) => {
    const canvas = document.createElement('canvas');
    drawPanel(canvas, p, i, n, font);
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = 4;
    if (p.cover) {
      const img = new Image();
      img.onload = () => {
        drawPanel(canvas, p, i, n, font, img);
        tex.needsUpdate = true;
      };
      img.src = p.cover;
    }
    const mat = new ShaderMaterial({
      uniforms: {
        ...ctx.glass,
        uMap: { value: tex },
        uOpacity: { value: 0 },
        uFocus: { value: 0 },
        uGlitch: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: [PW, PH] },
        uTintA: { value: (TINT[p.category] ?? TINT.Engineering)[0] },
        uTintB: { value: (TINT[p.category] ?? TINT.Engineering)[1] },
        uVein: { value: (TINT[p.category] ?? TINT.Engineering)[2] },
      },
      vertexShader: panelVS,
      fragmentShader: panelFS,
      transparent: true,
      depthWrite: false,
    });
    const m = new Mesh(geo, mat);
    const a = i * A;
    m.position.set(Math.sin(a) * R, -i * H, Math.cos(a) * R);
    m.rotation.y = a; // face outward
    group.add(m);
    return m;
  });

  const scale = galleryScale(ctx.small);
  group.scale.setScalar(scale);
  group.visible = false;
  meshes.forEach((m) => (m.renderOrder = 2));
  ctx.glassScene.add(group);

  let cur = 0; // eased index position
  let lastActive = -1;
  return {
    update(dt, time) {
      const pres = workPresence();
      group.visible = pres > 0.001;
      if (!group.visible) return;
      const prog = workProgress() ?? 0;
      const goal = prog * (n - 1);
      // follow the (already eased) scroll exactly: a second easing here would make the
      // screens lag behind the page and feel floaty
      cur = goal;
      group.rotation.y = -cur * A;
      group.position.y = cur * H * scale + (1 - pres) * -2.5 + (ctx.small ? 0.35 : 0.15);
      group.rotation.z = 0.05;
      const active = Math.round(cur);
      meshes.forEach((m, i) => {
        const u = (m.material as ShaderMaterial).uniforms;
        u.uFocus.value = Math.max(0, 1 - Math.abs(cur - i));
        u.uOpacity.value = pres * Math.max(0, 1 - Math.abs(cur - i) / 3.2);
        u.uTime.value = time;
        if (i === active && active !== lastActive && !ctx.reducedMotion) u.uGlitch.value = 1;
        u.uGlitch.value = Math.max(0, u.uGlitch.value - dt * 2.2);
      });
      lastActive = active;
    },
    dispose() {
      meshes.forEach((m) => {
        const mat = m.material as ShaderMaterial;
        mat.uniforms.uMap.value.dispose();
        mat.dispose();
      });
      geo.dispose();
      ctx.glassScene.remove(group);
    },
  };
}
