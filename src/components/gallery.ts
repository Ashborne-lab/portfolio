/**
 * Project gallery: glass "screens" orbiting the helix spine on a spiral.
 * Scrolling the pinned #work-track turns the spiral so the active project faces
 * the camera. Each screen's image is drawn from the project data on a canvas.
 */
import { CanvasTexture, Group, Mesh, PlaneGeometry, SRGBColorSpace, ShaderMaterial, type Camera, type Scene } from 'three';
import type { Layer } from './field';
import { workPresence, workProgress } from './work-progress';

type PanelData = { title: string; category: string; year: string; kicker: string; pipeline?: string[] };

const HUES: Record<string, [string, string]> = {
  Research: ['#123a4a', '#2b1d52'],
  'Open source': ['#0f3d38', '#12263f'],
  Engineering: ['#1a2a44', '#2d1640'],
  Venture: ['#3a2a12', '#1d1640'],
};

function drawPanel(p: PanelData, i: number, n: number, font: string) {
  const W = 1024;
  const H = 640;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const [a, b] = HUES[p.category] ?? HUES.Engineering;
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, a);
  bg.addColorStop(1, b);
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  // light bloom + noise
  const glow = g.createRadialGradient(W * 0.7, H * 0.2, 10, W * 0.7, H * 0.2, W * 0.7);
  glow.addColorStop(0, 'rgba(160,255,240,0.22)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);
  for (let k = 0; k < 9000; k++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
    g.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5);
  }
  // fine grid
  g.strokeStyle = 'rgba(200,255,250,0.06)';
  g.lineWidth = 1;
  for (let x = 0; x < W; x += 32) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }
  for (let y = 0; y < H; y += 32) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }

  g.fillStyle = 'rgba(230,245,245,0.75)';
  g.font = `500 22px ${font}`;
  g.textBaseline = 'top';
  g.fillText(`${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`, 48, 44);
  const cat = `${p.category.toUpperCase()}  ·  ${p.year}`;
  g.fillText(cat, W - 48 - g.measureText(cat).width, 44);

  // title: centred, uppercase, wrapped, with an RGB split
  const words = p.title.toUpperCase().split(' ');
  const size = p.title.length > 24 ? 70 : 92;
  g.font = `500 ${size}px ${font}`;
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > W - 160 && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  lines.push(line);
  const lh = size * 1.02;
  const y0 = H * 0.42 - (lines.length * lh) / 2;
  g.textAlign = 'center';
  lines.forEach((l, k) => {
    const y = y0 + k * lh;
    g.fillStyle = 'rgba(255,60,140,0.45)';
    g.fillText(l, W / 2 - 3, y);
    g.fillStyle = 'rgba(60,230,255,0.45)';
    g.fillText(l, W / 2 + 3, y);
    g.fillStyle = '#f2fbfa';
    g.fillText(l, W / 2, y);
  });

  // pipeline schematic along the bottom
  const steps = (p.pipeline ?? []).slice(0, 7);
  if (steps.length) {
    const yy = H - 120;
    const x0 = 120;
    const dx = (W - 240) / Math.max(1, steps.length - 1);
    g.strokeStyle = 'rgba(150,255,235,0.55)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x0, yy);
    g.lineTo(x0 + dx * (steps.length - 1), yy);
    g.stroke();
    g.font = `500 15px ${font}`;
    steps.forEach((s, k) => {
      const x = x0 + dx * k;
      g.beginPath();
      g.arc(x, yy, k === steps.length - 1 ? 9 : 6, 0, Math.PI * 2);
      g.fillStyle = k === steps.length - 1 ? '#8ff5e4' : '#0b1418';
      g.fill();
      g.strokeStyle = '#8ff5e4';
      g.stroke();
      g.fillStyle = 'rgba(225,245,245,0.8)';
      const label = s.length > 15 ? `${s.slice(0, 14)}…` : s;
      // alternate labels below / above the line so neighbours never collide
      g.fillText(label.toUpperCase(), x, k % 2 ? yy - 36 : yy + 20);
    });
  } else {
    g.font = `400 24px ${font}`;
    g.fillStyle = 'rgba(225,245,245,0.8)';
    g.fillText(p.kicker.toUpperCase(), W / 2, H - 120);
  }
  g.textAlign = 'left';
  return c;
}

const vs = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN; varying vec3 vV;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fs = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity, uFocus, uGlitch, uTime;
  uniform vec2 uSize;
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = rbox(p, uSize * 0.5, 0.16);
    if (d > 0.0) discard;
    // chromatic split, stronger while the screen is changing focus
    float s = 0.002 + uGlitch * 0.012;
    float band = step(0.92, fract(vUv.y * 9.0 + uTime * 0.7)) * uGlitch;
    vec2 uv = vUv + vec2(band * 0.03, 0.0);
    vec3 col = vec3(texture2D(uMap, uv + vec2(s, 0.0)).r, texture2D(uMap, uv).g, texture2D(uMap, uv - vec2(s, 0.0)).b);
    // glass: fresnel sheen + iridescent rim
    float fres = pow(1.0 - abs(dot(vN, vV)), 2.0);
    float rim = smoothstep(-0.05, 0.0, d);
    vec3 iri = 0.5 + 0.5 * cos(6.28318 * (vUv.x * 0.6 + vUv.y * 0.4 + vec3(0.0, 0.33, 0.67) + uTime * 0.05));
    // keep the rim in the teal–violet range rather than a full rainbow
    iri = mix(vec3(0.35, 0.95, 0.88), vec3(0.62, 0.55, 1.0), iri.r);
    col = col * mix(0.35, 1.0, uFocus) + iri * (rim * 0.4 + fres * 0.18);
    col += vec3(0.02, 0.05, 0.05) * (1.0 - vUv.y);
    float a = uOpacity * mix(0.55, 0.96, uFocus);
    gl_FragColor = vec4(col, a);
  }
`;

export function createGallery(ctx: { scene: Scene; camera: Camera; small: boolean; reducedMotion: boolean }, data: PanelData[]): Layer {
  const n = data.length;
  const A = 0.78; // angle between screens
  const H = 1.35; // vertical step between screens
  const R = 3.3; // orbit radius
  const font = getComputedStyle(document.documentElement).getPropertyValue('--f-display').trim() || 'sans-serif';
  const geo = new PlaneGeometry(3.1, 1.94);
  const group = new Group();
  const meshes = data.map((p, i) => {
    const tex = new CanvasTexture(drawPanel(p, i, n, font));
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = 4;
    const mat = new ShaderMaterial({
      uniforms: {
        uMap: { value: tex },
        uOpacity: { value: 0 },
        uFocus: { value: 0 },
        uGlitch: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: [3.1, 1.94] },
      },
      vertexShader: vs,
      fragmentShader: fs,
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
  const scale = ctx.small ? 0.42 : 0.8;
  group.scale.setScalar(scale);
  group.visible = false;
  ctx.scene.add(group);

  let cur = 0; // eased index position
  let lastActive = -1;
  return {
    update(dt, time) {
      const pres = workPresence();
      group.visible = pres > 0.001;
      if (!group.visible) return;
      const prog = workProgress() ?? 0;
      const goal = prog * (n - 1);
      cur += (goal - cur) * (ctx.reducedMotion ? 1 : 1 - Math.pow(0.004, dt));
      group.rotation.y = -cur * A;
      group.position.y = cur * H * scale + (1 - pres) * -2.5 + (ctx.small ? 0.35 : 0.15);
      group.rotation.z = 0.05;
      const active = Math.round(cur);
      meshes.forEach((m, i) => {
        const u = (m.material as ShaderMaterial).uniforms;
        const focus = Math.max(0, 1 - Math.abs(cur - i));
        u.uFocus.value = focus;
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
      ctx.scene.remove(group);
    },
  };
}
