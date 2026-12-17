import * as THREE from 'three';

export const MAX_PROCEDURAL_TEXTURE_SIZE = 512;

export interface TexturePair {
  map: THREE.Texture;
  bumpMap: THREE.Texture;
}

export interface AlbedoRoughnessPair {
  map: THREE.Texture;
  roughnessMap: THREE.Texture;
}

/**
 * Deterministic Mulberry32 PRNG — single source of truth for procedural textures & scatter.
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampDim(size: number): number {
  return Math.max(16, Math.min(MAX_PROCEDURAL_TEXTURE_SIZE, Math.round(size)));
}

function createFallbackTexture(
  rgba: readonly [number, number, number, number],
  srgb: boolean,
): THREE.DataTexture {
  const tex = new THREE.DataTexture(
    new Uint8Array(rgba),
    1,
    1,
    THREE.RGBAFormat,
  );
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createCanvasTexture(
  width: number,
  height: number,
  fallbackRgba: readonly [number, number, number, number],
  srgb: boolean,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  wrapMode: THREE.Wrapping = THREE.RepeatWrapping,
): THREE.Texture {
  const w = clampDim(width);
  const h = clampDim(height);

  if (typeof document === 'undefined') {
    return createFallbackTexture(fallbackRgba, srgb);
  }

  let canvas: HTMLCanvasElement | null = null;
  let ctx: CanvasRenderingContext2D | null = null;
  try {
    canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    ctx = canvas.getContext('2d');
  } catch {
    ctx = null;
  }

  if (!canvas || !ctx) {
    return createFallbackTexture(fallbackRgba, srgb);
  }

  draw(ctx, w, h);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.wrapS = wrapMode;
  texture.wrapT = wrapMode;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function createStonewareTextures(seed = 195801): TexturePair {
  const map = createCanvasTexture(
    512,
    512,
    [234, 224, 207, 255],
    true,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed);
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#9C5233'); // Raw terracotta rim band at top UV
      grad.addColorStop(0.08, '#C99875');
      grad.addColorStop(0.14, '#EAE0CF');
      grad.addColorStop(0.82, '#E4D8C4');
      grad.addColorStop(1, '#D5C5AC');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle wheel-thrown throwing bands
      for (let y = 0; y < h; y += 4) {
        const alpha = 0.02 + rand() * 0.035;
        ctx.fillStyle = rand() > 0.5 ? `rgba(110,85,62,${alpha})` : `rgba(255,250,242,${alpha})`;
        ctx.fillRect(0, y, w, 2);
      }

      // 600 seeded kiln mineral speckles
      for (let i = 0; i < 600; i += 1) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 0.6 + rand() * 1.9;
        ctx.fillStyle = rand() > 0.45 ? 'rgba(94,73,58,0.48)' : 'rgba(140,114,91,0.38)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  );

  const bumpMap = createCanvasTexture(
    256,
    256,
    [128, 128, 128, 255],
    false,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed + 17);
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);

      for (let y = 0; y < h; y += 3) {
        const shade = Math.round(118 + Math.sin(y * 0.35) * 14 + (rand() - 0.5) * 8);
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(0, y, w, 2);
      }

      for (let i = 0; i < 320; i += 1) {
        const x = rand() * w;
        const y = rand() * h;
        const shade = rand() > 0.5 ? 162 : 98;
        ctx.fillStyle = `rgba(${shade},${shade},${shade},0.45)`;
        ctx.fillRect(x, y, 2, 2);
      }
    },
  );

  return { map, bumpMap };
}

export function createOliveWoodTextures(seed = 195802): TexturePair {
  const map = createCanvasTexture(
    512,
    512,
    [155, 107, 63, 255],
    true,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed);
      ctx.fillStyle = '#9B6B3F';
      ctx.fillRect(0, 0, w, h);

      // Layered sinusoidal olive-wood fibers
      for (let y = 0; y < h; y += 2) {
        const wave = Math.sin(y * 0.045) * 28 + Math.sin(y * 0.13) * 8;
        const tone = Math.sin((y + wave) * 0.085);
        ctx.fillStyle =
          tone > 0.35
            ? 'rgba(184,134,82,0.52)'
            : tone < -0.35
              ? 'rgba(104,63,31,0.55)'
              : 'rgba(138,90,50,0.34)';
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= w; x += 24) {
          const offset = Math.sin(x * 0.018 + y * 0.03) * 9;
          ctx.lineTo(x, y + offset);
        }
        ctx.lineTo(w, y + 3);
        ctx.lineTo(0, y + 3);
        ctx.closePath();
        ctx.fill();
      }

      // Organic olive knots
      for (let k = 0; k < 5; k += 1) {
        const kx = rand() * w;
        const ky = rand() * h;
        const rx = 18 + rand() * 28;
        const ry = 8 + rand() * 14;
        const g = ctx.createRadialGradient(kx, ky, 2, kx, ky, rx);
        g.addColorStop(0, 'rgba(72,41,19,0.72)');
        g.addColorStop(0.55, 'rgba(116,74,38,0.38)');
        g.addColorStop(1, 'rgba(155,107,63,0)');
        ctx.fillStyle = g;
        ctx.save();
        ctx.translate(kx, ky);
        ctx.scale(1, ry / rx);
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
  );

  const bumpMap = createCanvasTexture(
    256,
    256,
    [128, 128, 128, 255],
    false,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        const v = Math.round(128 + Math.sin(y * 0.22) * 28 + Math.cos(y * 0.07) * 14);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(0, y, w, 2);
      }
    },
  );

  return { map, bumpMap };
}

export function createPastaRibbonTextures(seed = 195803): AlbedoRoughnessPair {
  const map = createCanvasTexture(
    256,
    256,
    [226, 190, 107, 255],
    true,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed);
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#E8C676');
      grad.addColorStop(0.5, '#DFB457');
      grad.addColorStop(1, '#E6C26D');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle semolina flour micro-grain & pepper/herb flecks
      for (let i = 0; i < 480; i += 1) {
        const x = rand() * w;
        const y = rand() * h;
        ctx.fillStyle =
          rand() > 0.94
            ? 'rgba(54,40,28,0.45)'
            : rand() > 0.5
              ? 'rgba(255,244,208,0.28)'
              : 'rgba(182,134,56,0.22)';
        ctx.fillRect(x, y, 2, 2);
      }
    },
  );

  const roughnessMap = createCanvasTexture(
    256,
    256,
    [68, 68, 68, 255],
    false,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed + 13);
      ctx.fillStyle = '#484848'; // ~0.28 glossy butter sheen base
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 160; i += 1) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 8 + rand() * 20;
        const shade = Math.round(46 + rand() * 52); // 0.18..0.38
        ctx.fillStyle = `rgba(${shade},${shade},${shade},0.35)`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  );

  return { map, roughnessMap };
}

export function createTruffleTextures(seed = 195804): TexturePair {
  const map = createCanvasTexture(
    256,
    256,
    [36, 28, 23, 255],
    true,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed);
      ctx.fillStyle = '#241C17';
      ctx.fillRect(0, 0, w, h);

      // Organic pale marbling veins characteristic of Norcia black truffle
      ctx.strokeStyle = 'rgba(166, 148, 128, 0.58)';
      ctx.lineCap = 'round';
      for (let i = 0; i < 42; i += 1) {
        ctx.lineWidth = 0.7 + rand() * 1.4;
        ctx.beginPath();
        let x = rand() * w;
        let y = rand() * h;
        ctx.moveTo(x, y);
        for (let step = 0; step < 5; step += 1) {
          x += (rand() - 0.5) * 44;
          y += (rand() - 0.5) * 44;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
  );

  const bumpMap = createCanvasTexture(
    256,
    256,
    [120, 120, 120, 255],
    false,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed + 19);
      ctx.fillStyle = '#747474';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i += 1) {
        const shade = Math.round(90 + rand() * 90);
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(rand() * w, rand() * h, 3, 3);
      }
    },
  );

  return { map, bumpMap };
}

export function createBlisteredCrustTextures(seed = 195805): TexturePair {
  const map = createCanvasTexture(
    512,
    512,
    [213, 162, 100, 255],
    true,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed);
      ctx.fillStyle = '#D5A264';
      ctx.fillRect(0, 0, w, h);

      // Warm toasted patches & wood-oven flour dusting
      for (let i = 0; i < 90; i += 1) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 14 + rand() * 34;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        if (rand() > 0.5) {
          g.addColorStop(0, 'rgba(234,217,188,0.45)');
          g.addColorStop(1, 'rgba(234,217,188,0)');
        } else {
          g.addColorStop(0, 'rgba(166,104,48,0.48)');
          g.addColorStop(1, 'rgba(166,104,48,0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Authentic Neapolitan leopard-spot blisters
      for (let i = 0; i < 55; i += 1) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 6 + rand() * 18;
        const g = ctx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, 'rgba(35,22,14,0.92)');
        g.addColorStop(0.55, 'rgba(91,51,24,0.68)');
        g.addColorStop(1, 'rgba(213,162,100,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  );

  const bumpMap = createCanvasTexture(
    256,
    256,
    [128, 128, 128, 255],
    false,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed + 23);
      ctx.fillStyle = '#7a7a7a';
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 110; i += 1) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 5 + rand() * 16;
        const g = ctx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, 'rgba(235,235,235,0.85)');
        g.addColorStop(1, 'rgba(122,122,122,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  );

  return { map, bumpMap };
}

export function createSanMarzanoSauceTextures(seed = 195806): TexturePair {
  const map = createCanvasTexture(
    512,
    512,
    [176, 42, 30, 255],
    true,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed);
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 24, w * 0.5, h * 0.5, w * 0.55);
      grad.addColorStop(0, '#B52D20');
      grad.addColorStop(0.75, '#9A2419');
      grad.addColorStop(1, '#7D1B12');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Hand-crushed tomato pulp texture
      for (let i = 0; i < 240; i += 1) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 4 + rand() * 14;
        ctx.fillStyle =
          rand() > 0.5 ? 'rgba(141,30,20,0.42)' : 'rgba(205,62,44,0.34)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle crushed seeds & basil micro-flecks
      for (let i = 0; i < 95; i += 1) {
        const x = rand() * w;
        const y = rand() * h;
        ctx.fillStyle =
          rand() > 0.25 ? 'rgba(236,196,132,0.52)' : 'rgba(54,96,40,0.65)';
        ctx.beginPath();
        ctx.ellipse(x, y, 2.2, 1.2, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  );

  const bumpMap = createCanvasTexture(
    256,
    256,
    [128, 128, 128, 255],
    false,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed + 29);
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i += 1) {
        const shade = Math.round(92 + rand() * 96);
        ctx.fillStyle = `rgba(${shade},${shade},${shade},0.55)`;
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, 2 + rand() * 6, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  );

  return { map, bumpMap };
}

export function createCocoaDustTextures(seed = 195807): TexturePair {
  const map = createCanvasTexture(
    256,
    256,
    [60, 33, 21, 255],
    true,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed);
      ctx.fillStyle = '#3C2115';
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 1200; i += 1) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 0.7 + rand() * 1.8;
        ctx.fillStyle =
          rand() > 0.45 ? 'rgba(82,46,30,0.55)' : 'rgba(40,20,12,0.55)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  );

  const bumpMap = createCanvasTexture(
    256,
    256,
    [128, 128, 128, 255],
    false,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed + 31);
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1400; i += 1) {
        const shade = Math.round(70 + rand() * 130);
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(rand() * w, rand() * h, 2, 2);
      }
    },
  );

  return { map, bumpMap };
}

export function createTiramisuStrataTextures(seed = 195808): TexturePair {
  const map = createCanvasTexture(
    512,
    256,
    [243, 230, 201, 255],
    true,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed);
      // Creamy mascarpone base
      ctx.fillStyle = '#F3E6C9';
      ctx.fillRect(0, 0, w, h);

      // Top cocoa dust band
      ctx.fillStyle = '#3C2115';
      ctx.fillRect(0, 0, w, h * 0.1);

      // Two distinct espresso-soaked savoiardi strata
      const bands = [
        { y: h * 0.34, bandH: h * 0.2 },
        { y: h * 0.74, bandH: h * 0.2 },
      ];

      for (const band of bands) {
        // Subtle espresso syrup bleed halo
        const halo = ctx.createLinearGradient(0, band.y - 10, 0, band.y + band.bandH + 10);
        halo.addColorStop(0, 'rgba(91,55,33,0)');
        halo.addColorStop(0.2, 'rgba(91,55,33,0.42)');
        halo.addColorStop(0.8, 'rgba(74,42,27,0.48)');
        halo.addColorStop(1, 'rgba(91,55,33,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, band.y - 10, w, band.bandH + 20);

        // Rounded ladyfinger sponge cross-sections
        const count = 7;
        const step = w / count;
        for (let i = 0; i < count; i += 1) {
          const cx = step * (i + 0.5);
          const cy = band.y + band.bandH * 0.5;
          const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, step * 0.48);
          g.addColorStop(0, '#784A2C');
          g.addColorStop(0.65, '#4A2A1B');
          g.addColorStop(1, '#361D12');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(cx, cy, step * 0.44, band.bandH * 0.46, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Soft mascarpone aeration speckles
      for (let i = 0; i < 420; i += 1) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,251,240,0.28)' : 'rgba(180,152,118,0.18)';
        ctx.fillRect(rand() * w, rand() * h, 2, 2);
      }
    },
  );

  const bumpMap = createCanvasTexture(
    256,
    128,
    [128, 128, 128, 255],
    false,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed + 37);
      ctx.fillStyle = '#909090';
      ctx.fillRect(0, 0, w, h);
      // Sponge pores in savoiardi rows
      for (let i = 0; i < 500; i += 1) {
        const y = rand() > 0.5 ? h * (0.34 + rand() * 0.2) : h * (0.74 + rand() * 0.2);
        const shade = Math.round(70 + rand() * 85);
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(rand() * w, y, 2, 2);
      }
    },
  );

  return { map, bumpMap };
}

export function createEspressoCremaTextures(seed = 195809): THREE.Texture {
  return createCanvasTexture(
    256,
    256,
    [168, 104, 52, 255],
    true,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const base = ctx.createRadialGradient(cx, cy, 8, cx, cy, w * 0.5);
      base.addColorStop(0, '#C98B4D');
      base.addColorStop(0.55, '#965627');
      base.addColorStop(0.88, '#5E3016');
      base.addColorStop(1, '#3D1E0E');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);

      // Tiger-stripe concentric crema swirls
      for (let i = 0; i < 24; i += 1) {
        const r = 18 + (i / 24) * (w * 0.42);
        const start = rand() * Math.PI * 2;
        const arcLen = 0.8 + rand() * 2.1;
        ctx.strokeStyle =
          i % 2 === 0 ? 'rgba(72,34,15,0.48)' : 'rgba(218,162,102,0.36)';
        ctx.lineWidth = 2.5 + rand() * 4;
        ctx.beginPath();
        ctx.arc(cx, cy, r, start, start + arcLen);
        ctx.stroke();
      }

      // Fine micro-foam bubbles
      for (let i = 0; i < 220; i += 1) {
        const angle = rand() * Math.PI * 2;
        const rad = Math.sqrt(rand()) * (w * 0.46);
        const x = cx + Math.cos(angle) * rad;
        const y = cy + Math.sin(angle) * rad;
        ctx.fillStyle = rand() > 0.5 ? 'rgba(244,205,152,0.45)' : 'rgba(58,28,12,0.45)';
        ctx.beginPath();
        ctx.arc(x, y, 0.8 + rand() * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    THREE.ClampToEdgeWrapping,
  );
}

export function createCannoloShellTextures(seed = 195810): TexturePair {
  const map = createCanvasTexture(
    256,
    256,
    [164, 96, 42, 255],
    true,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed);
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#B56B2E');
      grad.addColorStop(0.5, '#9A5422');
      grad.addColorStop(1, '#7F4118');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Crisp fried-pastry blisters
      for (let i = 0; i < 95; i += 1) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 4 + rand() * 10;
        const g = ctx.createRadialGradient(x - 1, y - 1, 1, x, y, r);
        g.addColorStop(0, 'rgba(216,154,88,0.75)');
        g.addColorStop(0.65, 'rgba(130,68,26,0.45)');
        g.addColorStop(1, 'rgba(130,68,26,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Light powdered sugar dusting highlights
      for (let i = 0; i < 180; i += 1) {
        ctx.fillStyle = `rgba(252,246,236,${0.12 + rand() * 0.24})`;
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, 0.8 + rand() * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  );

  const bumpMap = createCanvasTexture(
    256,
    256,
    [128, 128, 128, 255],
    false,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed + 41);
      ctx.fillStyle = '#707070';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 110; i += 1) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 4 + rand() * 10;
        const g = ctx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, 'rgba(245,245,245,0.92)');
        g.addColorStop(1, 'rgba(112,112,112,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  );

  return { map, bumpMap };
}

export function createSteamWispTexture(): THREE.Texture {
  return createCanvasTexture(
    128,
    128,
    [255, 248, 236, 120],
    true,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.52, 4, w * 0.5, h * 0.5, w * 0.46);
      grad.addColorStop(0, 'rgba(255, 248, 238, 0.65)');
      grad.addColorStop(0.45, 'rgba(248, 238, 224, 0.32)');
      grad.addColorStop(1, 'rgba(248, 238, 224, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    },
    THREE.ClampToEdgeWrapping,
  );
}

export function createContactShadowTexture(): THREE.Texture {
  return createCanvasTexture(
    256,
    256,
    [42, 26, 16, 128],
    true,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const grad = ctx.createRadialGradient(cx, cy, w * 0.08, cx, cy, w * 0.48);
      grad.addColorStop(0, 'rgba(38, 22, 12, 0.92)');
      grad.addColorStop(0.55, 'rgba(42, 26, 16, 0.48)');
      grad.addColorStop(0.82, 'rgba(42, 26, 16, 0.14)');
      grad.addColorStop(1, 'rgba(42, 26, 16, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    },
    THREE.ClampToEdgeWrapping,
  );
}

export function createWalnutPlinthTextures(seed = 195811): TexturePair {
  const map = createCanvasTexture(
    256,
    256,
    [52, 34, 24, 255],
    true,
    (ctx, w, h) => {
      const rand = createSeededRandom(seed);
      ctx.fillStyle = '#312017';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        const alpha = 0.14 + rand() * 0.22;
        ctx.fillStyle =
          Math.sin(y * 0.11) > 0
            ? `rgba(74,48,34,${alpha})`
            : `rgba(28,17,11,${alpha})`;
        ctx.fillRect(0, y, w, 2);
      }
    },
  );

  const bumpMap = createCanvasTexture(
    256,
    256,
    [128, 128, 128, 255],
    false,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        const shade = Math.round(128 + Math.sin(y * 0.18) * 18);
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(0, y, w, 2);
      }
    },
  );

  return { map, bumpMap };
}
