/**
 * Liquid-marble textures for the glass cards. Three palettes are generated once on the
 * client (domain-warped noise with bright veins), exposed as CSS variables
 * --marble-a / --marble-b / --marble-c, and drifted slowly by CSS. A pointer-following
 * highlight (--mx / --my) is set on whichever .glass card is under the pointer.
 */
type Pal = { base: [number, number, number]; c1: [number, number, number]; c2: [number, number, number]; vein: [number, number, number] };

const PALETTES: Record<'a' | 'b' | 'c', Pal> = {
  a: { base: [6, 18, 24], c1: [18, 92, 96], c2: [40, 60, 130], vein: [170, 245, 235] }, // teal / blue
  b: { base: [12, 8, 26], c1: [70, 36, 130], c2: [120, 30, 90], vein: [215, 190, 255] }, // violet / magenta
  c: { base: [14, 14, 10], c1: [96, 84, 30], c2: [30, 86, 70], vein: [250, 230, 170] }, // gold / green
};

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function fbm(x: number, y: number) {
  let v = 0;
  let a = 0.5;
  for (let i = 0; i < 4; i++) {
    v += a * noise(x, y);
    x = x * 2.03 + 11.7;
    y = y * 2.03 + 3.1;
    a *= 0.5;
  }
  return v;
}

function render(p: Pal, seed: number): Promise<string> {
  const W = 360;
  const H = 240;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const img = g.createImageData(W, H);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = (x / W) * 2.4 + seed;
      const v = (y / H) * 1.6 + seed * 0.7;
      const qx = fbm(u, v);
      const qy = fbm(u + 5.2, v + 1.3);
      const rx = fbm(u + 3.5 * qx + 1.7, v + 3.5 * qy + 9.2);
      const ry = fbm(u + 3.5 * qx + 8.3, v + 3.5 * qy + 2.8);
      const f = fbm(u + 3 * rx, v + 3 * ry);
      // marble veins where the warped field folds
      const vein = Math.pow(1 - Math.abs(Math.sin(f * 14 + rx * 6)), 18);
      const t1 = Math.min(1, Math.max(0, (f - 0.3) * 1.8));
      const t2 = Math.min(1, Math.max(0, (rx - 0.45) * 2.2));
      const i = (y * W + x) * 4;
      for (let k = 0; k < 3; k++) {
        let ch = mix(p.base[k], p.c1[k], t1);
        ch = mix(ch, p.c2[k], t2 * 0.8);
        ch = mix(ch, p.vein[k], vein * 0.75);
        img.data[i + k] = ch;
      }
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return new Promise((res) => c.toBlob((b) => res(URL.createObjectURL(b!)), 'image/png'));
}

let started = false;
export function initMarble() {
  if (started) return;
  started = true;
  const root = document.documentElement;
  const run = async () => {
    const entries = Object.entries(PALETTES) as ['a' | 'b' | 'c', Pal][];
    for (let i = 0; i < entries.length; i++) {
      const [k, p] = entries[i];
      const url = await render(p, 1.7 + i * 4.3);
      root.style.setProperty(`--marble-${k}`, `url(${url})`);
    }
    root.dataset.marble = 'on';
  };
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
  if (idle) idle(() => void run());
  else setTimeout(() => void run(), 300);

  // pointer-following highlight on glass cards
  window.addEventListener(
    'pointermove',
    (e) => {
      const el = (e.target as HTMLElement | null)?.closest?.('.glass, .media-empty') as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    },
    { passive: true },
  );
}
