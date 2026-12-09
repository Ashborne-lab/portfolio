/**
 * Texture maps for the dragon.
 *
 * Procedural defaults (generated once, tileable, power-of-two so they mipmap):
 *  - scales:   overlapping shield-shaped scales with a central keel → normal, colour, roughness
 *  - membrane: leathery wrinkles for the wings and fins → normal, roughness
 * If texture files are listed in `dragonTextures` (src/content/site.ts), those are loaded
 * instead — only listed files are requested, so nothing 404s while they are missing.
 */
import { CanvasTexture, LinearSRGBColorSpace, RepeatWrapping, SRGBColorSpace, TextureLoader, type Texture } from 'three';

export type TextureSet = { normal: Texture; color: Texture | null; roughness: Texture; emission?: Texture | null };
export type TextureFiles = { color?: string; normal: string; roughness?: string; emission?: string };

const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function toTexture(data: Uint8ClampedArray, size: number, srgb: boolean) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const img = g.createImageData(size, size);
  img.data.set(data);
  g.putImageData(img, 0, 0);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 8;
  t.colorSpace = srgb ? SRGBColorSpace : LinearSRGBColorSpace;
  return t;
}

/** height field → tangent-space normal map (wrapping, so it tiles) */
function heightToNormal(h: Float32Array, size: number, strength: number) {
  const out = new Uint8ClampedArray(size * size * 4);
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = (at(x - 1, y) - at(x + 1, y)) * strength;
      const dy = (at(x, y - 1) - at(x, y + 1)) * strength;
      const l = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      out[i] = ((dx / l) * 0.5 + 0.5) * 255;
      out[i + 1] = ((dy / l) * 0.5 + 0.5) * 255;
      out[i + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      out[i + 3] = 255;
    }
  return out;
}

/** dragon scales: rows of shields, each row overlapping the one below like roof tiles */
export function proceduralScales(size = 512, cols = 8, rows = 10): TextureSet {
  const H = new Float32Array(size * size);
  const color = new Uint8ClampedArray(size * size * 4);
  const rough = new Uint8ClampedArray(size * size * 4);
  const cw = size / cols;
  const ch = size / rows;
  const R = 0.64;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = x / cw;
      const v = y / ch;
      let best = -1e9;
      let h = 0;
      let id = 0;
      for (let dr = -1; dr <= 1; dr++) {
        const r = Math.floor(v) + dr;
        const off = (((r % 2) + 2) % 2) * 0.5;
        for (let dc = -1; dc <= 1; dc++) {
          const c = Math.floor(u - off) + dc;
          const dx = u - (c + off + 0.5);
          const dy = ((v - (r + 0.35)) * ch) / cw;
          const d = Math.hypot(dx, dy * 0.92);
          // shield: rounded top, tapering to a point downwards; later rows lie on top
          const inside = d < R && dy < 0.78 - Math.abs(dx) * 0.9;
          if (inside && r > best) {
            best = r;
            const dome = 1 - d / R;
            const keel = Math.max(0, 1 - Math.abs(dx) / (R * 0.55));
            h = 0.55 * Math.sqrt(dome) + 0.35 * keel * dome + 0.1;
            id = hash(((r % rows) + rows) % rows, ((c % cols) + cols) % cols);
          }
        }
      }
      const i = y * size + x;
      H[i] = h;
      const k = i * 4;
      // midnight blue-black, each scale a slightly different shade (blue ↔ violet), dark gaps
      const gap = h < 0.12 ? 0.35 : 1;
      const shade = (0.55 + 0.45 * h) * gap;
      color[k] = (10 + 14 * id) * shade;
      color[k + 1] = (12 + 6 * (1 - id)) * shade;
      color[k + 2] = (34 + 26 * id) * shade;
      color[k + 3] = 255;
      // glossy scale centres, rough gaps and edges
      const r8 = Math.min(1, 0.32 + (1 - h) * 0.55 + id * 0.1) * 255;
      rough[k] = rough[k + 1] = rough[k + 2] = r8;
      rough[k + 3] = 255;
    }
  return {
    normal: toTexture(heightToNormal(H, size, 6), size, false),
    color: toTexture(color, size, true),
    roughness: toTexture(rough, size, false),
  };
}

/** leathery membrane: layered wrinkles */
export function proceduralMembrane(size = 256): TextureSet {
  const H = new Float32Array(size * size);
  const rough = new Uint8ClampedArray(size * size * 4);
  const noise = (x: number, y: number, p: number) => {
    // periodic value noise with period p
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const n = (a: number, b: number) => hash(((a % p) + p) % p, ((b % p) + p) % p);
    const a = n(ix, iy);
    const b = n(ix + 1, iy);
    const c = n(ix, iy + 1);
    const d = n(ix + 1, iy + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let v = 0;
      let amp = 0.5;
      for (let o = 0; o < 4; o++) {
        const p = 8 << o;
        v += amp * noise((x / size) * p, (y / size) * p, p);
        amp *= 0.5;
      }
      // wrinkles: folded ridges of the noise
      const w = 1 - Math.abs(Math.sin(v * 18));
      const i = y * size + x;
      H[i] = v * 0.6 + w * 0.4;
      const r8 = (0.55 + w * 0.3) * 255;
      const k = i * 4;
      rough[k] = rough[k + 1] = rough[k + 2] = r8;
      rough[k + 3] = 255;
    }
  return { normal: toTexture(heightToNormal(H, size, 3), size, false), color: null, roughness: toTexture(rough, size, false) };
}

/** load uploaded maps (only the files listed), falling back to the procedural set per map */
export function loadSet(files: TextureFiles | null | undefined, fallback: TextureSet): TextureSet {
  if (!files) return fallback;
  const loader = new TextureLoader();
  const load = (src: string, srgb: boolean) => {
    const t = loader.load(src);
    t.wrapS = t.wrapT = RepeatWrapping;
    t.anisotropy = 8;
    t.colorSpace = srgb ? SRGBColorSpace : LinearSRGBColorSpace;
    return t;
  };
  return {
    normal: load(files.normal, false),
    color: files.color ? load(files.color, true) : fallback.color,
    roughness: files.roughness ? load(files.roughness, false) : fallback.roughness,
    emission: files.emission ? load(files.emission, false) : null,
  };
}
