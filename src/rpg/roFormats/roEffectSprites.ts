// ============================================================================
// Official Ragnarok Online Binary Effect Sprite & Texture Loader
// Streams real Gravity RO effect assets from assets.roclassicidle.com.br:
//   - sprite/이펙트/particle1.spr .. particle7.spr
//   - texture/effect/magic_target.tga (authentic RO ground cast circle!)
//   - texture/effect/ring_{blue,yellow,red,white,purple}.tga
//   - texture/effect/{fire,lightning,star01,star02,spark,light}.bmp
// ============================================================================

import { encodeEucKrBytes, encodeRoLatin1Path, fetchRoBinary, RO_ASSETS_BASE } from './roBinary';
import { getRoSprFrameCanvas, parseRoSpr, RoSprFile } from './roSprParser';

const KR_EFFECT = encodeEucKrBytes([0xc0, 0xcc, 0xc6, 0xd1, 0xc6, 0xae]); // 이펙트

const particleSprMap = new Map<number, RoSprFile>();
const particleLoadingSet = new Set<number>();

type TexRecord = {
  status: 'loading' | 'ready' | 'failed';
  canvas: HTMLCanvasElement | null;
};

const effectTexCache = new Map<string, TexRecord>();
const tintedEffectTexCache = new Map<string, HTMLCanvasElement>();

function decodeRoEffectTga(buffer: ArrayBuffer): { width: number; height: number; data: Uint8Array } | null {
  if (buffer.byteLength < 18) return null;
  const b = new Uint8Array(buffer);
  const idLen = b[0];
  const imgType = b[2];
  const width = b[12] | (b[13] << 8);
  const height = b[14] | (b[15] << 8);
  const bpp = b[16];
  const descriptor = b[17];
  if (width <= 0 || height <= 0 || width > 1024 || height > 1024) return null;
  if ((bpp !== 24 && bpp !== 32) || (imgType !== 2 && imgType !== 10)) return null;

  const bytesPerPx = bpp / 8;
  const total = width * height;
  const raw = new Uint8Array(total * 4);
  let src = 18 + idLen;
  let dst = 0;

  if (imgType === 2) {
    while (dst < total && src + bytesPerPx <= b.length) {
      raw[dst * 4 + 0] = b[src + 2];
      raw[dst * 4 + 1] = b[src + 1];
      raw[dst * 4 + 2] = b[src + 0];
      raw[dst * 4 + 3] = bytesPerPx === 4 ? b[src + 3] : 255;
      src += bytesPerPx;
      dst++;
    }
  } else {
    while (dst < total && src < b.length) {
      const h = b[src++];
      const count = (h & 0x7f) + 1;
      if (h & 0x80) {
        if (src + bytesPerPx > b.length) break;
        const r = b[src + 2];
        const g = b[src + 1];
        const bl = b[src + 0];
        const a = bytesPerPx === 4 ? b[src + 3] : 255;
        src += bytesPerPx;
        for (let k = 0; k < count && dst < total; k++, dst++) {
          raw[dst * 4 + 0] = r;
          raw[dst * 4 + 1] = g;
          raw[dst * 4 + 2] = bl;
          raw[dst * 4 + 3] = a;
        }
      } else {
        for (let k = 0; k < count && dst < total && src + bytesPerPx <= b.length; k++, dst++) {
          raw[dst * 4 + 0] = b[src + 2];
          raw[dst * 4 + 1] = b[src + 1];
          raw[dst * 4 + 2] = b[src + 0];
          raw[dst * 4 + 3] = bytesPerPx === 4 ? b[src + 3] : 255;
          src += bytesPerPx;
        }
      }
    }
  }

  if ((descriptor & 0x20) !== 0) return { width, height, data: raw };
  const flipped = new Uint8Array(total * 4);
  const rowBytes = width * 4;
  for (let y = 0; y < height; y++) {
    flipped.set(raw.subarray((height - 1 - y) * rowBytes, (height - y) * rowBytes), y * rowBytes);
  }
  return { width, height, data: flipped };
}

const RADIAL_SOFT_MASK_TEXTURES = new Set([
  'shockwave_c.bmp',
  'spark.bmp',
  'light.bmp',
  'star01.bmp',
  'star02.bmp',
]);

/**
 * Strips RO magenta (#FF00FF) key pixels and converts dark black backgrounds
 * cleanly for additive effect BMP/TGA textures so zero rectangular edges appear.
 */
function buildEffectCanvas(
  w: number,
  h: number,
  rgba: Uint8ClampedArray | Uint8Array,
  treatBlackAsAlpha: boolean,
  applyRadialEdgeFade = false
): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || w <= 0 || h <= 0) return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const cctx = canvas.getContext('2d');
  if (!cctx) return null;
  const imgData = cctx.createImageData(w, h);
  const dst = imgData.data;
  const cx = (w - 1) * 0.5;
  const cy = (h - 1) * 0.5;
  const invRx = 1 / Math.max(1, w * 0.5);
  const invRy = 1 / Math.max(1, h * 0.5);

  for (let y = 0; y < h; y++) {
    const ny = (y - cy) * invRy;
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const o = i * 4;
      const r = rgba[o];
      const g = rgba[o + 1];
      const b = rgba[o + 2];
      let a = rgba[o + 3];

      // Strip RO magenta colorkey (#FF00FF & near-magenta fringe)
      if (r >= 230 && g <= 32 && b >= 230) {
        dst[o] = 0;
        dst[o + 1] = 0;
        dst[o + 2] = 0;
        dst[o + 3] = 0;
        continue;
      }

      if (treatBlackAsAlpha) {
        const lum = Math.max(r, g, b);
        if (lum <= 18) {
          dst[o] = 0;
          dst[o + 1] = 0;
          dst[o + 2] = 0;
          dst[o + 3] = 0;
          continue;
        }
        const remapped = Math.min(255, Math.round(((lum - 18) / 237) * 255 * 1.15));
        a = Math.min(a, remapped);
      }

      if (applyRadialEdgeFade) {
        const nx = (x - cx) * invRx;
        const dist = Math.hypot(nx, ny);
        if (dist >= 0.98) {
          dst[o] = 0;
          dst[o + 1] = 0;
          dst[o + 2] = 0;
          dst[o + 3] = 0;
          continue;
        }
        if (dist > 0.76) {
          const edgeFade = Math.max(0, 1 - (dist - 0.76) / 0.22);
          a = Math.round(a * edgeFade * edgeFade);
        }
      }

      dst[o] = r;
      dst[o + 1] = g;
      dst[o + 2] = b;
      dst[o + 3] = a;
    }
  }

  cctx.putImageData(imgData, 0, 0);
  return canvas;
}

function getOrLoadEffectTextureCanvas(name: string): HTMLCanvasElement | null {
  const key = name.toLowerCase();
  const cached = effectTexCache.get(key);
  if (cached) return cached.status === 'ready' ? cached.canvas : null;

  const rec: TexRecord = { status: 'loading', canvas: null };
  effectTexCache.set(key, rec);

  const url = `${RO_ASSETS_BASE}texture/effect/${encodeRoLatin1Path(key)}`;
  const isTga = key.endsWith('.tga');

  if (isTga) {
    fetchRoBinary(url)
      .then((buf) => {
        if (!buf) {
          rec.status = 'failed';
          return;
        }
        const dec = decodeRoEffectTga(buf);
        if (!dec) {
          rec.status = 'failed';
          return;
        }
        // Check if TGA actually has varying alpha; if 24-bit opaque, treat black as alpha
        let hasTransparent = false;
        for (let i = 3; i < dec.data.length; i += 4) {
          if (dec.data[i] < 250) {
            hasTransparent = true;
            break;
          }
        }
        const c = buildEffectCanvas(dec.width, dec.height, dec.data, !hasTransparent);
        rec.canvas = c;
        rec.status = c ? 'ready' : 'failed';
      })
      .catch(() => {
        rec.status = 'failed';
      });
  } else if (typeof Image !== 'undefined') {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      if (img.naturalWidth <= 0 || typeof document === 'undefined') {
        rec.status = 'failed';
        return;
      }
      try {
        const tmp = document.createElement('canvas');
        tmp.width = img.naturalWidth;
        tmp.height = img.naturalHeight;
        const tctx = tmp.getContext('2d');
        if (!tctx) {
          rec.status = 'failed';
          return;
        }
        tctx.drawImage(img, 0, 0);
        const id = tctx.getImageData(0, 0, tmp.width, tmp.height);
        const c = buildEffectCanvas(tmp.width, tmp.height, id.data, true, RADIAL_SOFT_MASK_TEXTURES.has(key));
        rec.canvas = c;
        rec.status = c ? 'ready' : 'failed';
      } catch {
        rec.status = 'failed';
      }
    };
    img.onerror = () => {
      rec.status = 'failed';
    };
    img.src = url;
  }

  return null;
}

function getTintedEffectCanvas(name: string, tint?: string): HTMLCanvasElement | null {
  const base = getOrLoadEffectTextureCanvas(name);
  if (!base) return null;
  if (!tint || tint === '#ffffff' || tint === 'white') return base;

  const key = `${name.toLowerCase()}:${tint}`;
  const cached = tintedEffectTexCache.get(key);
  if (cached) return cached;

  if (typeof document === 'undefined') return base;
  const c = document.createElement('canvas');
  c.width = base.width;
  c.height = base.height;
  const cctx = c.getContext('2d');
  if (!cctx) return base;

  cctx.drawImage(base, 0, 0);
  cctx.globalCompositeOperation = 'source-atop';
  cctx.fillStyle = tint;
  cctx.globalAlpha = 0.72;
  cctx.fillRect(0, 0, c.width, c.height);

  // Restore luminous highlights from original white cores
  cctx.globalCompositeOperation = 'lighter';
  cctx.globalAlpha = 0.28;
  cctx.drawImage(base, 0, 0);

  tintedEffectTexCache.set(key, c);
  return c;
}

function loadParticleSpr(index: number): void {
  if (particleSprMap.has(index) || particleLoadingSet.has(index)) return;
  particleLoadingSet.add(index);
  fetchRoBinary(`sprite/${KR_EFFECT}/particle${index}.spr`)
    .then((buf) => {
      if (!buf) return;
      const parsed = parseRoSpr(buf);
      if (parsed) particleSprMap.set(index, parsed);
    })
    .catch(() => {
      // Quiet fallback
    });
}

const OFFICIAL_EFFECT_TEX_LIST = [
  'magic_target.tga',
  'shockwave_c.bmp',
  'fire.bmp',
  'lightning.bmp',
  'star01.bmp',
  'star02.bmp',
  'spark.bmp',
  'light.bmp',
];

export function preloadRoOfficialEffectTextures(): void {
  for (const name of OFFICIAL_EFFECT_TEX_LIST) {
    getOrLoadEffectTextureCanvas(name);
  }
}

export function preloadRoParticleEffects(): void {
  for (let i = 1; i <= 7; i++) {
    loadParticleSpr(i);
  }
  preloadRoOfficialEffectTextures();
}

/**
 * Draws an official Gravity RO particle{1..7}.spr frame with additive blending.
 * Returns true if the official binary sprite frame was ready and drawn.
 */
export function drawRoParticle2Frame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  frameSeed: number,
  alpha: number,
  squashY = 1,
  sheetIndex = 2
): boolean {
  preloadRoParticleEffects();
  const spr = particleSprMap.get(sheetIndex) ?? particleSprMap.get(2);
  if (!spr || spr.frames.length === 0 || alpha <= 0.01 || size <= 1) {
    return false;
  }

  const total = spr.frames.length;
  const idx = ((Math.floor(frameSeed) % total) + total) % total;
  const frame = spr.frames[idx];
  const sprType: 0 | 1 = frame.type === 1 ? 1 : 0;
  const localIdx = sprType === 1 ? idx - spr.indexedCount : idx;
  const canvas = getRoSprFrameCanvas(spr, localIdx, sprType);
  if (!canvas) return false;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(x, y);
  if (squashY !== 1) ctx.scale(1, squashY);
  if (Math.abs(rotation) > 0.001) ctx.rotate(rotation);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(canvas, -size, -size, size * 2, size * 2);
  ctx.restore();
  return true;
}

/**
 * Draws any official RO texture/effect/{name} (.tga or .bmp) onto the battle canvas.
 */
export function drawRoOfficialEffectTex(
  ctx: CanvasRenderingContext2D,
  name: string,
  x: number,
  y: number,
  w: number,
  h: number,
  rotation: number,
  alpha: number,
  additive = true,
  tint?: string,
  squashY = 1
): boolean {
  if (alpha <= 0.01 || w <= 1 || h <= 1) return false;
  const canvas = getTintedEffectCanvas(name, tint);
  if (!canvas) return false;

  ctx.save();
  ctx.globalCompositeOperation = additive ? 'lighter' : 'source-over';
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(x, y);
  if (squashY !== 1) ctx.scale(1, squashY);
  if (Math.abs(rotation) > 0.001) ctx.rotate(rotation);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(canvas, -w * 0.5, -h * 0.5, w, h);
  ctx.restore();
  return true;
}

/**
 * Draws an official Gravity RO circular radial shockwave (`shockwave_c.bmp`)
 * with element/hit tinting. (Note: `ring_*.tga` in RO are 3D cylinder-wall strip
 * textures rather than top-down circular rings, so `shockwave_c.bmp` is the proper
 * circular ring texture for 2D/isometric impacts & halos!)
 */
export function drawRoOfficialRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rotation: number,
  tint: string,
  alpha: number
): boolean {
  if (alpha <= 0.01 || rx <= 1 || ry <= 1) return false;
  const canvas = getTintedEffectCanvas('shockwave_c.bmp', tint);
  if (!canvas) return false;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(x, y);
  ctx.scale(1, ry / Math.max(1, rx));
  if (Math.abs(rotation) > 0.001) ctx.rotate(rotation);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(canvas, -rx, -rx, rx * 2, rx * 2);
  ctx.restore();
  return true;
}

/**
 * Draws the official Gravity RO ground casting circle (`magic_target.tga`)
 * projected cleanly onto the isometric floor plane with element tinting.
 */
export function drawRoOfficialCastCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  element: string | undefined,
  animTime: number,
  progress = 0.5
): boolean {
  const el = (element ?? 'neutral').toLowerCase();
  const tint =
    el === 'fire'
      ? '#fb923c'
      : el === 'water'
        ? '#38bdf8'
        : el === 'wind'
          ? '#5eead4'
          : el === 'earth'
            ? '#d97706'
            : el === 'holy'
              ? '#fde047'
              : el === 'shadow' || el === 'ghost' || el === 'undead'
                ? '#c084fc'
                : el === 'poison'
                  ? '#4ade80'
                  : '#60a5fa';

  const canvas = getTintedEffectCanvas('magic_target.tga', tint);
  if (!canvas) return false;

  const p = Math.max(0.08, Math.min(1, progress));
  const introScale = Math.min(1.06, 0.78 + p * 0.3);
  const r = radius * 1.15 * introScale;
  const pulse = 0.86 + Math.sin(animTime * 8) * 0.14;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(x, y);
  ctx.scale(1, 0.44);

  // Primary official magic_target.tga rotating rune circle
  ctx.save();
  ctx.rotate(animTime * 1.15);
  ctx.globalAlpha = Math.min(0.95, (0.72 + p * 0.22) * pulse);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(canvas, -r, -r, r * 2, r * 2);
  ctx.restore();

  // Subtle counter-rotating circular inner shockwave ring for classic RO cast depth
  const ringCanvas = getTintedEffectCanvas('shockwave_c.bmp', tint);
  if (ringCanvas) {
    ctx.save();
    ctx.rotate(-animTime * 2.2);
    ctx.globalAlpha = 0.44 * pulse;
    const ir = r * 0.72;
    ctx.drawImage(ringCanvas, -ir, -ir, ir * 2, ir * 2);
    ctx.restore();
  }

  ctx.restore();
  return true;
}
