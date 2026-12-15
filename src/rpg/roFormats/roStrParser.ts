// ============================================================================
// Ragnarok Online Binary .STR (STRM v0x94) Skill Effect Parser
// Faithfully decodes official Gravity RO multi-layer keyframed skill animations
// (Storm Gust, Lord of Vermilion, Meteor Storm, Fire Pillar, Fire Wall,
// Thunderstorm, Frost Diver/Freeze, Stone Curse, Holy Cross, Bowling Bash,
// Pierce, Brandish Spear, Sonic Blow, Venom Dust, Cart Revolution, Angelus,
// Kyrie, Magnificat, Gloria, Sanctuary, Lex Aeterna, Adrenaline, Two-Hand
// Quicken, Provoke, Concentration, Traps, Aura, MVP, Statuses, etc.).
// ============================================================================

import { RoBinaryReader } from './roBinary';

export interface RoStrKeyframe {
  frame: number;
  /** 0 = absolute keyframe, 1 = per-frame delta/morph keyframe */
  type: number;
  pos: [number, number];
  uv: [number, number, number, number, number, number, number, number];
  /** [x0, x1, x2, x3, y0, y1, y2, y3] relative to pos */
  xy: [number, number, number, number, number, number, number, number];
  aniframe: number;
  anitype: number;
  delay: number;
  /** Rotation in Gravity RO units (1024 = 360 deg) */
  angle: number;
  /** RGBA in 0..255 */
  color: [number, number, number, number];
  /** DirectX D3DBLEND enum */
  srcAlpha: number;
  /** DirectX D3DBLEND enum */
  dstAlpha: number;
  mtpreset: number;
}

export interface RoStrLayer {
  textures: string[];
  keyframes: RoStrKeyframe[];
}

export interface RoStrFile {
  version: number;
  fps: number;
  maxKey: number;
  layers: RoStrLayer[];
}

export function parseRoStr(buffer: ArrayBuffer): RoStrFile | null {
  const r = new RoBinaryReader(buffer);
  if (r.length < 36) return null;

  const sig = r.readAscii(4);
  if (sig !== 'STRM') return null;

  const version = r.readUInt32();
  if (version !== 0x94) return null;

  const fps = Math.max(1, r.readUInt32());
  const maxKey = Math.max(1, r.readUInt32());
  const layerCount = r.readUInt32();
  r.skip(16); // reserved

  const layers: RoStrLayer[] = [];

  for (let l = 0; l < layerCount; l++) {
    if (r.remaining < 4) break;
    const texCount = r.readInt32();
    const textures: string[] = [];
    for (let t = 0; t < texCount; t++) {
      if (r.remaining < 128) break;
      textures.push(r.readLatin1(128));
    }

    if (r.remaining < 4) break;
    const keyCount = r.readInt32();
    const keyframes: RoStrKeyframe[] = [];

    for (let k = 0; k < keyCount; k++) {
      if (r.remaining < 124) break;
      const frame = r.readInt32();
      const type = r.readInt32();
      const pos: [number, number] = [r.readFloat32(), r.readFloat32()];
      const uv: [number, number, number, number, number, number, number, number] = [
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
      ];
      const xy: [number, number, number, number, number, number, number, number] = [
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
      ];
      const aniframe = r.readFloat32();
      const anitype = r.readInt32();
      const delay = r.readFloat32();
      const angle = r.readFloat32();
      const color: [number, number, number, number] = [
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
        r.readFloat32(),
      ];
      const srcAlpha = r.readInt32();
      const dstAlpha = r.readInt32();
      const mtpreset = r.readInt32();

      keyframes.push({
        frame,
        type,
        pos,
        uv,
        xy,
        aniframe,
        anitype,
        delay,
        angle,
        color,
        srcAlpha,
        dstAlpha,
        mtpreset,
      });
    }

    if (textures.length > 0 && keyframes.length > 0) {
      layers.push({ textures, keyframes });
    }
  }

  return {
    version,
    fps,
    maxKey,
    layers,
  };
}
