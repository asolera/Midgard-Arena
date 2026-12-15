// ============================================================================
// Ragnarok Online Binary .SPR Parser (v1.0, v1.1, v2.0, v2.1) & .PAL Decoder
// Faithfully matches Gravity RO / roBrowser sprite decoding including:
//   - 8-bit indexed frames with RLE-zero compression (v2.1+)
//   - 32-bit ABGR true-color frames (v2.0+)
//   - Embedded 1024-byte palette + external .PAL override (hair / cloth dyes)
//   - Offscreen HTMLCanvasElement caching per (frame, palette)
// ============================================================================

import { RoBinaryReader } from './roBinary';

export interface RoSprFrame {
  type: 0 | 1; // 0 = indexed 8-bit, 1 = RGBA 32-bit
  width: number;
  height: number;
  /** For type 0: palette indices (length w*h). For type 1: RGBA Uint8ClampedArray (length w*h*4). */
  data: Uint8Array;
}

export interface RoSprFile {
  version: number;
  indexedCount: number;
  rgbaCount: number;
  frames: RoSprFrame[];
  /** Embedded 256*4 RGBA palette (index 0 is always transparent in RO). */
  palette: Uint8Array | null;
  /** Per-palette-key baked frame canvas cache. */
  canvasCache: Map<string, (HTMLCanvasElement | null)[]>;
}

/**
 * Parses an official Ragnarok Online .PAL file (1024 bytes: 256 x RGBA).
 */
export function parseRoPal(buffer: ArrayBuffer): Uint8Array | null {
  if (buffer.byteLength < 1024) return null;
  const raw = new Uint8Array(buffer, 0, 1024);
  const out = new Uint8Array(1024);
  for (let i = 0; i < 256; i++) {
    out[i * 4 + 0] = raw[i * 4 + 0];
    out[i * 4 + 1] = raw[i * 4 + 1];
    out[i * 4 + 2] = raw[i * 4 + 2];
    out[i * 4 + 3] = i === 0 ? 0 : 255;
  }
  return out;
}

/**
 * Parses an official Ragnarok Online .SPR binary file (versions 1.0 .. 2.1).
 */
export function parseRoSpr(buffer: ArrayBuffer): RoSprFile | null {
  const reader = new RoBinaryReader(buffer);
  if (reader.length < 8) return null;

  const header = reader.readAscii(2);
  if (header !== 'SP') return null;

  const minor = reader.readUInt8();
  const major = reader.readUInt8();
  const version = major + minor / 10;

  const indexedCount = reader.readUInt16();
  const rgbaCount = version >= 2.0 ? reader.readUInt16() : 0;
  const frames: RoSprFrame[] = [];

  // 1. Decode 8-bit indexed frames
  for (let i = 0; i < indexedCount; i++) {
    if (reader.remaining < 4) break;
    const width = reader.readUInt16();
    const height = reader.readUInt16();
    const size = width * height;

    if (version >= 2.1) {
      // RLE-encoded zero-runs
      const compLen = reader.readUInt16();
      const endPos = Math.min(reader.length, reader.offset + compLen);
      const out = new Uint8Array(size);
      let dst = 0;

      while (reader.offset < endPos && dst < size) {
        const b = reader.readUInt8();
        if (b === 0) {
          const count = reader.offset < endPos ? reader.readUInt8() : 1;
          dst += count === 0 ? 1 : count;
        } else {
          out[dst++] = b;
        }
      }
      reader.seek(endPos);
      frames.push({ type: 0, width, height, data: out });
    } else {
      const raw = reader.readBytes(size);
      const copy = new Uint8Array(size);
      copy.set(raw);
      frames.push({ type: 0, width, height, data: copy });
    }
  }

  // 2. Decode 32-bit ABGR true-color frames (flipped vertically in RO .spr)
  for (let i = 0; i < rgbaCount; i++) {
    if (reader.remaining < 4) break;
    const width = reader.readUInt16();
    const height = reader.readUInt16();
    const size = width * height * 4;
    const raw = reader.readBytes(size);
    const out = new Uint8Array(size);

    for (let y = 0; y < height; y++) {
      const srcRow = (height - 1 - y) * width * 4;
      const dstRow = y * width * 4;
      for (let x = 0; x < width; x++) {
        const s = srcRow + x * 4;
        const d = dstRow + x * 4;
        // RO stores 32-bit SPR pixels as ABGR
        out[d + 0] = raw[s + 3]; // R
        out[d + 1] = raw[s + 2]; // G
        out[d + 2] = raw[s + 1]; // B
        out[d + 3] = raw[s + 0]; // A
      }
    }
    frames.push({ type: 1, width, height, data: out });
  }

  // 3. Embedded 1024-byte palette at the very end of the file (v1.1+)
  let palette: Uint8Array | null = null;
  if (version >= 1.1 && buffer.byteLength >= 1024) {
    const palRaw = new Uint8Array(buffer, buffer.byteLength - 1024, 1024);
    palette = new Uint8Array(1024);
    for (let i = 0; i < 256; i++) {
      palette[i * 4 + 0] = palRaw[i * 4 + 0];
      palette[i * 4 + 1] = palRaw[i * 4 + 1];
      palette[i * 4 + 2] = palRaw[i * 4 + 2];
      palette[i * 4 + 3] = i === 0 ? 0 : 255;
    }
  }

  return {
    version,
    indexedCount,
    rgbaCount,
    frames,
    palette,
    canvasCache: new Map(),
  };
}

/**
 * Returns a cached crisp pixel-art HTMLCanvasElement for a specific SPR frame index
 * (handling both indexed frames with optional external .PAL override and 32-bit RGBA frames).
 */
export function getRoSprFrameCanvas(
  spr: RoSprFile,
  sprIndex: number,
  sprType: 0 | 1,
  overridePalette?: Uint8Array | null,
  paletteKey = 'default'
): HTMLCanvasElement | null {
  if (sprIndex < 0) return null;
  const realIdx = sprType === 1 ? spr.indexedCount + sprIndex : sprIndex;
  const frame = spr.frames[realIdx];
  if (!frame || frame.width <= 0 || frame.height <= 0) return null;

  const key = sprType === 1 ? '__rgba__' : paletteKey;
  let bucket = spr.canvasCache.get(key);
  if (!bucket) {
    bucket = new Array<HTMLCanvasElement | null>(spr.frames.length).fill(null);
    spr.canvasCache.set(key, bucket);
  }
  const cached = bucket[realIdx];
  if (cached) return cached;

  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = frame.width;
  canvas.height = frame.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const imgData = ctx.createImageData(frame.width, frame.height);
  const dst = imgData.data;

  if (frame.type === 1) {
    dst.set(frame.data);
  } else {
    const pal = overridePalette ?? spr.palette;
    if (!pal) return null;
    const src = frame.data;
    const pixelCount = frame.width * frame.height;
    for (let p = 0; p < pixelCount; p++) {
      const idx = src[p];
      if (idx === 0) {
        dst[p * 4 + 3] = 0;
      } else {
        const pi = idx * 4;
        dst[p * 4 + 0] = pal[pi + 0];
        dst[p * 4 + 1] = pal[pi + 1];
        dst[p * 4 + 2] = pal[pi + 2];
        dst[p * 4 + 3] = 255;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  bucket[realIdx] = canvas;
  return canvas;
}
