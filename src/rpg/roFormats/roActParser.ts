// ============================================================================
// Ragnarok Online Binary .ACT Parser (v2.0 .. v2.5)
// Faithfully matches Gravity RO / roBrowser action animation tables:
//   - Actions (typically 8 directions x N poses: Idle, Walk, Sit, Pick,
//     ReadyFight, Attack1, Hurt, Freeze, Die, Freeze2, Attack2, Attack3, Skill)
//   - Frames with multi-layer sprite descriptors (x, y, sprIndex, isMirror,
//     color RGBA, scaleX, scaleY, angle, sprType, width, height)
//   - Attach points (v2.3+) used to pixel-lock Head & Headgear onto Body
//   - Frame intervals (v2.2+) in 25ms ticks
// ============================================================================

import { RoBinaryReader } from './roBinary';

export interface RoActLayer {
  x: number;
  y: number;
  sprIndex: number;
  isMirror: boolean;
  color: [number, number, number, number]; // R, G, B, A (0..255)
  scaleX: number;
  scaleY: number;
  angle: number; // degrees clockwise
  sprType: 0 | 1; // 0 = indexed, 1 = RGBA
  width: number;
  height: number;
}

export interface RoActAttachPoint {
  x: number;
  y: number;
  attr: number;
}

export interface RoActFrame {
  layers: RoActLayer[];
  soundId: number;
  attachPoints: RoActAttachPoint[];
}

export interface RoActAction {
  frames: RoActFrame[];
  /** Delay per frame in milliseconds (RO default: 100ms = 4 * 25ms). */
  delayMs: number;
}

export interface RoActFile {
  version: number;
  actions: RoActAction[];
  sounds: string[];
}

/**
 * Standard Gravity RO character action base indices (each action has 8 directions:
 * 0=S, 1=SW, 2=W, 3=NW, 4=N, 5=NE, 6=E, 7=SE).
 * For side-view battle facing RIGHT (+1), direction 6 (E) or 7 (SE, classic 3/4 view!) looks iconic.
 * Direction 7 (SE) is the classic Gravity RO 3/4 front-right view matching roBrowser!
 */
export const RO_CHAR_ACTION = {
  IDLE: 0,
  WALK: 8,
  SIT: 16,
  PICKUP: 24,
  READYFIGHT: 32,
  ATTACK1: 40,
  HURT: 48,
  FREEZE: 56,
  DIE: 64,
  FREEZE2: 72,
  ATTACK2: 80,
  ATTACK3: 88,
  SKILL: 96,
} as const;

export function parseRoAct(buffer: ArrayBuffer): RoActFile | null {
  const reader = new RoBinaryReader(buffer);
  if (reader.length < 16) return null;

  const header = reader.readAscii(2);
  if (header !== 'AC') return null;

  const minor = reader.readUInt8();
  const major = reader.readUInt8();
  const version = major + minor / 10;

  const actionCount = reader.readUInt16();
  reader.skip(10); // reserved bytes

  const actions: RoActAction[] = [];

  for (let a = 0; a < actionCount; a++) {
    if (reader.remaining < 4) break;
    const frameCount = reader.readUInt32();
    const frames: RoActFrame[] = [];

    for (let f = 0; f < frameCount; f++) {
      if (reader.remaining < 36) break;
      reader.skip(32); // range1 (16 bytes) + range2 (16 bytes) unused in RO
      const layerCount = reader.readUInt32();
      const layers: RoActLayer[] = [];

      for (let l = 0; l < layerCount; l++) {
        if (reader.remaining < 16) break;
        const x = reader.readInt32();
        const y = reader.readInt32();
        const sprIndex = reader.readInt32();
        const isMirror = reader.readInt32() !== 0;

        let r = 255;
        let g = 255;
        let b = 255;
        let alpha = 255;
        let scaleX = 1;
        let scaleY = 1;
        let angle = 0;
        let sprType: 0 | 1 = 0;
        let width = 0;
        let height = 0;

        if (version >= 2.0) {
          r = reader.readUInt8();
          g = reader.readUInt8();
          b = reader.readUInt8();
          alpha = reader.readUInt8();
          scaleX = reader.readFloat32();
          scaleY = version >= 2.4 ? reader.readFloat32() : scaleX;
          angle = reader.readInt32();
          sprType = reader.readInt32() === 1 ? 1 : 0;
          if (version >= 2.5) {
            width = reader.readInt32();
            height = reader.readInt32();
          }
        }

        layers.push({
          x,
          y,
          sprIndex,
          isMirror,
          color: [r, g, b, alpha],
          scaleX,
          scaleY,
          angle,
          sprType,
          width,
          height,
        });
      }

      const soundId = version >= 2.0 && reader.remaining >= 4 ? reader.readInt32() : -1;
      const attachPoints: RoActAttachPoint[] = [];

      if (version >= 2.3 && reader.remaining >= 4) {
        const attachCount = reader.readInt32();
        for (let p = 0; p < attachCount; p++) {
          if (reader.remaining < 16) break;
          reader.skip(4); // unknown int32
          const px = reader.readInt32();
          const py = reader.readInt32();
          const attr = reader.readInt32();
          attachPoints.push({ x: px, y: py, attr });
        }
      }

      frames.push({ layers, soundId, attachPoints });
    }

    actions.push({ frames, delayMs: 100 });
  }

  // Sound event names (v2.1+)
  const sounds: string[] = [];
  if (version >= 2.1 && reader.remaining >= 4) {
    const soundCount = reader.readInt32();
    for (let s = 0; s < soundCount; s++) {
      if (reader.remaining < 40) break;
      sounds.push(reader.readLatin1(40));
    }
  }

  // Per-action intervals (v2.2+): float32 ticks * 25ms
  if (version >= 2.2) {
    for (let a = 0; a < actions.length; a++) {
      if (reader.remaining < 4) break;
      const interval = reader.readFloat32();
      actions[a].delayMs = Math.max(25, (Number.isFinite(interval) && interval > 0 ? interval : 4) * 25);
    }
  }

  return { version, actions, sounds };
}
