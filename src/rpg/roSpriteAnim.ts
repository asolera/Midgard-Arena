// ============================================================================
// RAGNAROK ONLINE (roBrowser-inspired) ACT-Style Animation & Visual Primitives
// Shared across PvE RPG, PvP 3v3 Arena, and Animated Character/Monster Previews
// ============================================================================

import { MonsterDef, RoElement, WeaponType } from './types';
import { drawRoOfficialCastCircle, drawRoParticle2Frame } from './roFormats/roEffectSprites';

export type RoPose = 'idle' | 'walk' | 'attack' | 'cast' | 'hurt' | 'dead';

export type MonsterArchetype = 'slime' | 'flyer' | 'plant' | 'heavy' | 'agile' | 'default';

export interface HeroActMotion {
  bodyOffsetX: number;
  bodyOffsetY: number;
  scaleX: number;
  scaleY: number;
  tiltRad: number;
  headDx: number;
  headDy: number;
  headTilt: number;
  shadowScale: number;
  weapon: {
    dx: number;
    dy: number;
    rot: number;
    scale: number;
    behindBody: boolean;
    slashProgress: number; // 0 when not slashing, 0..1 during active strike arc
  };
  shield: {
    dx: number;
    dy: number;
    rot: number;
    behindBody: boolean;
  };
}

export interface MonsterActMotion {
  offsetX: number;
  offsetY: number;
  scaleX: number;
  scaleY: number;
  tiltRad: number;
  shadowScale: number;
  hoverLift: number;
}

/** Element palette for casting circles, weapon endows, and slash smears */
export function getRoElementPalette(element: RoElement | string | undefined): {
  primary: string;
  bright: string;
  glow: string;
  dark: string;
} {
  switch ((element ?? 'neutral').toLowerCase()) {
    case 'fire':
      return { primary: '#ff6b2b', bright: '#ffd27d', glow: 'rgba(255,107,43,0.45)', dark: '#7c1d0d' };
    case 'water':
      return { primary: '#38bdf8', bright: '#d8f4ff', glow: 'rgba(56,189,248,0.45)', dark: '#0c4a6e' };
    case 'wind':
      return { primary: '#5eead4', bright: '#e6fffb', glow: 'rgba(94,234,212,0.45)', dark: '#115e59' };
    case 'earth':
      return { primary: '#c29248', bright: '#fde68a', glow: 'rgba(194,146,72,0.42)', dark: '#5c3d16' };
    case 'holy':
      return { primary: '#fbbf24', bright: '#fffbeb', glow: 'rgba(251,191,36,0.52)', dark: '#78350f' };
    case 'shadow':
    case 'undead':
      return { primary: '#a855f7', bright: '#e9d5ff', glow: 'rgba(168,85,247,0.48)', dark: '#3b0764' };
    case 'ghost':
      return { primary: '#94a3b8', bright: '#f1f5f9', glow: 'rgba(148,163,184,0.48)', dark: '#1e293b' };
    case 'poison':
      return { primary: '#4ade80', bright: '#dcfce7', glow: 'rgba(74,222,128,0.48)', dark: '#14532d' };
    default:
      return { primary: '#60a5fa', bright: '#e0f2fe', glow: 'rgba(96,165,250,0.45)', dark: '#1e3a8a' };
  }
}

/** Easing curves for crisp ACT-style keyframe timing */
export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

export interface RoHandAnchors {
  /** Weapon hand pixel offset relative to feet (64, 100) in 128x128 cell space, facing +1 right */
  wx: number;
  wy: number;
  wBehind: boolean;
  /** Off-hand shield forearm anchor relative to feet (64, 100) */
  sx: number;
  sy: number;
  sBehind: boolean;
}

type HandFrame = [number, number];

interface JobHandProfile {
  idleW: HandFrame;
  walkW: [HandFrame, HandFrame, HandFrame, HandFrame];
  atkW: [HandFrame, HandFrame, HandFrame, HandFrame];
  castW: HandFrame;
  hurtW: HandFrame;
  idleS: HandFrame;
  walkS: HandFrame;
  atkS: [HandFrame, HandFrame, HandFrame, HandFrame];
  castS: HandFrame;
  hurtS: HandFrame;
}

// Pixel-verified hand coordinates in 128x128 cell space relative to feet (64, 100), facing +1 right.
// In classic RO (dir 7, facing bottom-right):
// - Melee right hand (weapon fist) sits on the LEFT side of the sprite (x ≈ -11..-19, y ≈ -37..-54)
//   during idle/walk/windup, swinging forward across the body (x ≈ +10..+20) on strike frames!
// - Off-hand left forearm (shield / bow hand) sits on the RIGHT side (x ≈ +10..+18, y ≈ -38..-46)!
const JOB_HAND_PROFILES: Record<string, JobHandProfile> = {
  novice: {
    idleW: [-16, -48],
    walkW: [[-11, -41], [-12, -41], [-11, -41], [-10, -40]],
    atkW: [[-16, -49], [-17, -51], [-17, -51], [17, -39]],
    castW: [-16, -49],
    hurtW: [-11, -40],
    idleS: [11, -43],
    walkS: [10, -40],
    atkS: [[11, -43], [11, -43], [10, -43], [6, -39]],
    castS: [11, -43],
    hurtS: [9, -39],
  },
  swordman: {
    idleW: [-17, -41],
    walkW: [[-12, -38], [-11, -39], [-12, -39], [-11, -38]],
    atkW: [[-15, -53], [-14, -52], [9, -40], [10, -40]],
    castW: [-17, -42],
    hurtW: [-10, -42],
    idleS: [15, -43],
    walkS: [11, -41],
    atkS: [[13, -44], [12, -44], [6, -38], [6, -38]],
    castS: [13, -44],
    hurtS: [10, -43],
  },
  knight: {
    idleW: [-12, -39],
    walkW: [[-12, -38], [-11, -39], [-12, -39], [-11, -38]],
    atkW: [[-16, -48], [-19, -56], [-17, -56], [12, -40]],
    castW: [-18, -39],
    hurtW: [-14, -40],
    idleS: [13, -42],
    walkS: [12, -42],
    atkS: [[15, -43], [10, -43], [9, -42], [11, -38]],
    castS: [15, -44],
    hurtS: [13, -42],
  },
  crusader: {
    idleW: [-15, -40],
    walkW: [[-13, -43], [-12, -42], [-13, -43], [-12, -42]],
    atkW: [[-14, -47], [-18, -48], [-17, -44], [18, -38]],
    castW: [-13, -40],
    hurtW: [-12, -40],
    idleS: [15, -43],
    walkS: [13, -43],
    atkS: [[14, -42], [16, -44], [15, -44], [10, -38]],
    castS: [15, -42],
    hurtS: [12, -41],
  },
  thief: {
    idleW: [-14, -43],
    walkW: [[-11, -40], [-10, -40], [-11, -40], [-10, -40]],
    atkW: [[-15, -51], [-16, -51], [-15, -51], [19, -38]],
    castW: [-14, -42],
    hurtW: [-11, -42],
    idleS: [13, -43],
    walkS: [9, -41],
    atkS: [[12, -43], [11, -43], [11, -43], [8, -38]],
    castS: [15, -44],
    hurtS: [13, -42],
  },
  assassin: {
    idleW: [-13, -40],
    walkW: [[-12, -40], [-11, -40], [-12, -40], [-11, -40]],
    atkW: [[-15, -42], [-18, -44], [18, -39], [19, -39]],
    castW: [-16, -40],
    hurtW: [-12, -42],
    idleS: [11, -43],
    walkS: [12, -43],
    atkS: [[10, -44], [12, -44], [8, -40], [8, -40]],
    castS: [12, -42],
    hurtS: [11, -42],
  },
  rogue: {
    idleW: [-14, -40],
    walkW: [[-12, -42], [-11, -42], [-12, -42], [-11, -42]],
    atkW: [[-13, -41], [-12, -42], [14, -40], [18, -36]],
    castW: [-14, -42],
    hurtW: [-11, -41],
    idleS: [14, -40],
    walkS: [10, -40],
    atkS: [[12, -42], [13, -41], [10, -40], [8, -38]],
    castS: [13, -40],
    hurtS: [11, -40],
  },
  archer: {
    idleW: [10, -43],
    walkW: [[10, -39], [9, -40], [10, -39], [9, -40]],
    atkW: [[10, -45], [10, -45], [10, -45], [10, -45]],
    castW: [11, -45],
    hurtW: [9, -42],
    idleS: [-11, -44],
    walkS: [-10, -39],
    atkS: [[-14, -46], [-16, -46], [-16, -46], [-14, -46]],
    castS: [-12, -46],
    hurtS: [-10, -41],
  },
  hunter: {
    idleW: [12, -42],
    walkW: [[8, -41], [9, -41], [8, -41], [9, -41]],
    atkW: [[12, -44], [12, -44], [14, -36], [14, -35]],
    castW: [15, -45],
    hurtW: [10, -41],
    idleS: [-11, -43],
    walkS: [-10, -40],
    atkS: [[-13, -46], [-14, -46], [-14, -38], [-13, -38]],
    castS: [-10, -41],
    hurtS: [-10, -41],
  },
  bard: {
    idleW: [14, -42],
    walkW: [[10, -38], [10, -38], [10, -38], [10, -38]],
    atkW: [[14, -42], [14, -41], [18, -43], [18, -39]],
    castW: [15, -42],
    hurtW: [11, -41],
    idleS: [-14, -43],
    walkS: [-11, -39],
    atkS: [[-14, -43], [-14, -41], [-10, -40], [-10, -38]],
    castS: [-11, -40],
    hurtS: [-11, -41],
  },
  dancer: {
    idleW: [14, -40],
    walkW: [[12, -39], [11, -39], [12, -39], [11, -39]],
    atkW: [[13, -40], [16, -42], [15, -43], [16, -38]],
    castW: [15, -40],
    hurtW: [11, -40],
    idleS: [-10, -39],
    walkS: [-11, -39],
    atkS: [[-11, -39], [-14, -41], [-10, -39], [-12, -39]],
    castS: [-12, -39],
    hurtS: [-10, -40],
  },
  mage: {
    idleW: [13, -42],
    walkW: [[12, -39], [11, -39], [12, -39], [11, -39]],
    atkW: [[16, -42], [16, -42], [17, -42], [17, -42]],
    castW: [16, -42],
    hurtW: [11, -40],
    idleS: [-11, -40],
    walkS: [-11, -40],
    atkS: [[-11, -42], [-11, -42], [-11, -42], [-11, -42]],
    castS: [-11, -42],
    hurtS: [-11, -40],
  },
  wizard: {
    idleW: [14, -43],
    walkW: [[12, -39], [12, -39], [12, -39], [12, -39]],
    atkW: [[14, -42], [15, -42], [15, -40], [17, -38]],
    castW: [13, -41],
    hurtW: [10, -41],
    idleS: [-12, -40],
    walkS: [-12, -39],
    atkS: [[-12, -43], [-12, -42], [-14, -42], [-14, -40]],
    castS: [-13, -40],
    hurtS: [-12, -41],
  },
  sage: {
    idleW: [15, -42],
    walkW: [[13, -42], [12, -41], [13, -42], [12, -41]],
    atkW: [[14, -44], [15, -41], [16, -41], [19, -39]],
    castW: [13, -44],
    hurtW: [10, -41],
    idleS: [-11, -41],
    walkS: [-12, -41],
    atkS: [[-11, -42], [-12, -41], [-11, -41], [-10, -39]],
    castS: [-11, -43],
    hurtS: [-12, -40],
  },
  acolyte: {
    idleW: [-15, -42],
    walkW: [[-11, -39], [-11, -39], [-11, -39], [-11, -39]],
    atkW: [[-8, -42], [-16, -48], [-4, -46], [2, -45]],
    castW: [-15, -47],
    hurtW: [-9, -43],
    idleS: [11, -40],
    walkS: [10, -39],
    atkS: [[9, -42], [13, -47], [8, -45], [8, -44]],
    castS: [12, -46],
    hurtS: [9, -43],
  },
  priest: {
    idleW: [-13, -40],
    walkW: [[-12, -40], [-12, -40], [-12, -40], [-12, -40]],
    atkW: [[-11, -40], [-10, -44], [16, -42], [17, -41]],
    castW: [-14, -40],
    hurtW: [-10, -40],
    idleS: [13, -42],
    walkS: [12, -41],
    atkS: [[11, -40], [12, -40], [8, -40], [8, -40]],
    castS: [11, -40],
    hurtS: [10, -40],
  },
  monk: {
    idleW: [-12, -40],
    walkW: [[-12, -40], [-11, -40], [-12, -40], [-11, -40]],
    atkW: [[-12, -41], [-10, -40], [15, -40], [19, -38]],
    castW: [-13, -40],
    hurtW: [-10, -40],
    idleS: [14, -43],
    walkS: [11, -41],
    atkS: [[12, -42], [13, -40], [9, -40], [9, -39]],
    castS: [13, -41],
    hurtS: [10, -40],
  },
  merchant: {
    idleW: [-13, -41],
    walkW: [[-13, -41], [-12, -41], [-13, -41], [-12, -41]],
    atkW: [[-14, -41], [-14, -41], [-18, -49], [18, -40]],
    castW: [-13, -41],
    hurtW: [-11, -41],
    idleS: [11, -40],
    walkS: [12, -41],
    atkS: [[9, -40], [8, -41], [6, -41], [8, -40]],
    castS: [10, -41],
    hurtS: [9, -41],
  },
  blacksmith: {
    idleW: [-15, -40],
    walkW: [[-12, -43], [-12, -43], [-12, -43], [-12, -43]],
    atkW: [[-17, -49], [-12, -44], [18, -36], [19, -35]],
    castW: [-12, -41],
    hurtW: [-11, -41],
    idleS: [13, -40],
    walkS: [10, -42],
    atkS: [[10, -40], [12, -40], [8, -38], [8, -38]],
    castS: [11, -40],
    hurtS: [10, -40],
  },
  alchemist: {
    idleW: [-15, -41],
    walkW: [[-12, -40], [-12, -40], [-12, -40], [-12, -40]],
    atkW: [[-15, -41], [-16, -46], [15, -44], [18, -38]],
    castW: [-12, -40],
    hurtW: [-11, -41],
    idleS: [12, -40],
    walkS: [11, -40],
    atkS: [[12, -40], [12, -44], [9, -41], [8, -39]],
    castS: [11, -40],
    hurtS: [10, -40],
  },
};

function resolveHandProfileKey(job?: string): string {
  if (!job) return 'swordman';
  const j = job.toLowerCase();
  if (j.includes('novice')) return 'novice';
  if (j.includes('lord_knight') || j === 'knight') return 'knight';
  if (j.includes('paladin') || j.includes('crusader')) return 'crusader';
  if (j.includes('swordman')) return 'swordman';
  if (j.includes('assassin')) return 'assassin';
  if (j.includes('stalker') || j.includes('rogue')) return 'rogue';
  if (j.includes('thief')) return 'thief';
  if (j.includes('sniper') || j.includes('hunter')) return 'hunter';
  if (j.includes('clown') || j.includes('bard')) return 'bard';
  if (j.includes('gypsy') || j.includes('dancer')) return 'dancer';
  if (j.includes('archer')) return 'archer';
  if (j.includes('wizard')) return 'wizard';
  if (j.includes('professor') || j.includes('sage')) return 'sage';
  if (j.includes('mage')) return 'mage';
  if (j.includes('priest')) return 'priest';
  if (j.includes('champion') || j.includes('monk')) return 'monk';
  if (j.includes('acolyte')) return 'acolyte';
  if (j.includes('whitesmith') || j.includes('blacksmith')) return 'blacksmith';
  if (j.includes('creator') || j.includes('alchemist')) return 'alchemist';
  if (j.includes('merchant')) return 'merchant';
  return 'swordman';
}

/**
 * Returns exact pixel-welded hand & shield-forearm coordinates in 128x128 cell space
 * (relative to feet at (64, 100), facing +1 right) for any RO job, gender, pose, and frame!
 */
export function getRoHandAnchors(
  job: string | undefined,
  gender: 'male' | 'female' | undefined,
  pose: RoPose,
  frameCol: number,
  weaponType: WeaponType = 'unarmed'
): RoHandAnchors {
  const prof = JOB_HAND_PROFILES[resolveHandProfileKey(job)] ?? JOB_HAND_PROFILES.swordman;
  const f = Math.max(0, Math.min(3, Math.floor(frameCol) || 0));
  const fDy = gender === 'female' ? 1.5 : 0;

  let w: HandFrame = prof.idleW;
  let s: HandFrame = prof.idleS;
  let wBehind = false;
  let sBehind = false;

  if (pose === 'walk') {
    w = prof.walkW[f];
    s = prof.walkS;
  } else if (pose === 'attack') {
    w = prof.atkW[f];
    s = prof.atkS[f];
    sBehind = f >= 2;
  } else if (pose === 'cast') {
    w = prof.castW;
    s = prof.castS;
  } else if (pose === 'hurt') {
    w = prof.hurtW;
    s = prof.hurtS;
  }

  // Bows & Staves (rod) always belong on the forward-right hand (x > 0), while off-hand shield sits on the other arm!
  if ((weaponType === 'bow' || weaponType === 'rod') && w[0] < 0 && s[0] > 0) {
    const tmp = w;
    w = s;
    s = tmp;
  }
  // Melee weapons (sword/dagger/axe/mace) belong on the character's right fist (left side x < 0 in idle/walk)!
  if (
    (weaponType === 'sword' || weaponType === 'dagger' || weaponType === 'axe' || weaponType === 'mace') &&
    pose !== 'attack' &&
    w[0] > 0 &&
    s[0] < 0
  ) {
    const tmp = w;
    w = s;
    s = tmp;
  }

  return {
    wx: w[0],
    wy: w[1] + fDy,
    wBehind,
    sx: s[0],
    sy: s[1] + fDy,
    sBehind,
  };
}

/**
 * Computes ACT-style multi-layer skeletal offsets for a hero sprite.
 * Weapon & shield translation offsets stay tightly near zero so the grip stays
 * pixel-welded to the sprite sheet's real baked hand coordinates (getRoHandAnchors),
 * while weapon rotation drives authentic RO swing/thrust arcs!
 */
export function getHeroActMotion(
  pose: RoPose,
  frameIdx: number,
  poseProgress: number,
  animTime: number,
  weaponType: WeaponType = 'unarmed',
  sitting = false,
): HeroActMotion {
  const p = Math.max(0, Math.min(1, poseProgress));
  const breathWave = Math.sin(animTime * 3.1);
  const breathSoft = Math.sin(animTime * 2.2);

  let bodyOffsetX = 0;
  let bodyOffsetY = 0;
  let scaleX = 1;
  let scaleY = 1;
  let tiltRad = 0;
  let headDx = 0;
  let headDy = 0;
  let headTilt = 0;
  let shadowScale = 1;

  let wDx = 0;
  let wDy = 0;
  let wRot = 0;
  let wScale = 1;
  let wBehind = false;
  let slashProgress = 0;

  let sDx = 0;
  let sDy = 0;
  let sRot = 0;
  let sBehind = false;

  if (pose === 'dead') {
    bodyOffsetY = 5;
    headDy = 12;
    headTilt = -0.35;
    shadowScale = 1.18;
    wBehind = true;
    sBehind = true;
    return {
      bodyOffsetX,
      bodyOffsetY,
      scaleX,
      scaleY,
      tiltRad,
      headDx,
      headDy,
      headTilt,
      shadowScale,
      weapon: { dx: wDx, dy: wDy, rot: wRot, scale: wScale, behindBody: wBehind, slashProgress },
      shield: { dx: sDx, dy: sDy, rot: sRot, behindBody: sBehind },
    };
  }

  if (sitting && pose === 'idle') {
    const sitBreath = Math.sin(animTime * 2.1);
    bodyOffsetY = 6 + sitBreath * 0.6;
    scaleX = 1.03;
    scaleY = 0.91 - sitBreath * 0.015;
    headDy = 5.5 + sitBreath * 0.9;
    headTilt = Math.sin(animTime * 1.1) * 0.04;
    shadowScale = 1.12;
    wDx = -1;
    wDy = 2;
    wRot = 0.42;
    wBehind = false;
    sDx = 0;
    sDy = 1.5;
    sRot = 0.08;
    return {
      bodyOffsetX,
      bodyOffsetY,
      scaleX,
      scaleY,
      tiltRad,
      headDx,
      headDy,
      headTilt,
      shadowScale,
      weapon: { dx: wDx, dy: wDy, rot: wRot, scale: wScale, behindBody: wBehind, slashProgress },
      shield: { dx: sDx, dy: sDy, rot: sRot, behindBody: sBehind },
    };
  }

  if (pose === 'idle') {
    const frameBob = frameIdx % 2 === 1 ? 1.0 : 0;
    bodyOffsetY = Math.round((breathSoft * 0.45 + frameBob * 0.35) * 10) / 10;
    scaleY = 1 + breathWave * 0.012;
    scaleX = 1 - breathWave * 0.008;
    headDy = frameBob * 1.05 + breathSoft * 0.4;
    headTilt = breathSoft * 0.014;
    // Weapon stays locked to hand; only subtle wrist angle breath!
    wDy = frameBob * 0.5;
    wRot = Math.sin(animTime * 2.2 + 0.4) * 0.035;
    sDy = frameBob * 0.4;
    sRot = -breathSoft * 0.02;
  } else if (pose === 'walk') {
    const stridePhase = (animTime * 9.5) % (Math.PI * 2);
    const stepBounce = Math.abs(Math.sin(stridePhase));
    const strideSwing = Math.sin(stridePhase);
    bodyOffsetY = -stepBounce * 2.5;
    tiltRad = 0.05 + strideSwing * 0.02;
    scaleY = 1 + stepBounce * 0.02 - 0.01;
    scaleX = 1 - stepBounce * 0.014 + 0.008;
    shadowScale = 1 - stepBounce * 0.1;

    headDx = 1.0 + Math.abs(strideSwing) * 0.5;
    headDy = -stepBounce * 2.0 + (frameIdx % 2 === 1 ? 0.8 : 0);
    headTilt = 0.028 + strideSwing * 0.022;

    // Tiny wrist swing only — weapon stays glued to the walking hand!
    wDx = strideSwing * 0.8;
    wDy = 0;
    wRot = 0.08 + strideSwing * 0.16;
    sDx = -strideSwing * 0.6;
    sDy = 0;
    sRot = -strideSwing * 0.05;
  } else if (pose === 'attack') {
    const isRanged = weaponType === 'bow';
    const isThrust = weaponType === 'dagger';
    const isHeavy = weaponType === 'axe' || weaponType === 'mace';
    const isCaster = weaponType === 'rod';

    if (p < 0.28) {
      const k = easeInOutQuad(p / 0.28);
      bodyOffsetX = -k * (isHeavy ? 3.8 : isRanged ? 2.4 : 2.4);
      bodyOffsetY = -k * (isHeavy ? 1.2 : 0.5);
      tiltRad = -k * (isHeavy ? 0.09 : 0.055);
      scaleX = 1 - k * 0.025;
      scaleY = 1 + k * 0.025;
      headDx = -k * 2.0;
      headDy = -k * 0.7;
      headTilt = -k * 0.045;
      shadowScale = 1 - k * 0.06;

      if (isRanged) {
        wRot = -0.03 - k * 0.05;
      } else if (isThrust) {
        wDx = -k * 0.8;
        wRot = -0.15 - k * 0.25;
      } else if (isCaster) {
        wRot = -0.14 - k * 0.22;
      } else {
        // Cock blade up/back around gripped right wrist (zero detached drift!)
        wRot = -0.12 - k * (isHeavy ? 0.36 : 0.28);
      }
      sDx = k * 0.5;
      sRot = -k * 0.1;
    } else if (p < 0.68) {
      const k = easeOutCubic((p - 0.28) / 0.4);
      slashProgress = k;
      const impactPulse = Math.sin(k * Math.PI);
      bodyOffsetX = isRanged ? -2.4 + k * 3.8 : -2.4 + k * (isHeavy ? 9.5 : 7.6);
      bodyOffsetY = impactPulse * 1.2;
      tiltRad = isRanged ? -0.03 + k * 0.06 : -0.055 + k * (isHeavy ? 0.17 : 0.12);
      scaleX = 1 + impactPulse * 0.048;
      scaleY = 1 - impactPulse * 0.035;
      headDx = 0.8 + k * (isRanged ? 1.2 : 2.8);
      headDy = 0.6 + impactPulse * 1.4;
      headTilt = k * 0.06;
      shadowScale = 1 + impactPulse * 0.08;

      if (isRanged) {
        wDx = impactPulse * 0.8;
        wRot = -0.08 + k * 0.12;
      } else if (isThrust) {
        // Sweep dagger cleanly from back-ready into forward lunge thrust
        wDx = k * 2.0;
        wRot = -0.4 + k * 3.2;
        wScale = 1 + impactPulse * 0.06;
      } else if (isCaster) {
        wRot = -0.36 + k * 0.78;
      } else {
        // Classic RO overhead-to-forward cleave from right hand around exact pommel pivot!
        wRot = (isHeavy ? -0.48 : -0.4) + k * (isHeavy ? 2.48 : 2.38);
        wScale = 1 + impactPulse * 0.07;
      }
      sDx = 0.5 - k * 1.0;
      sRot = -0.1 + k * 0.18;
      sBehind = k > 0.35;
    } else {
      const k = easeInOutQuad((p - 0.68) / 0.32);
      const inv = 1 - k;
      bodyOffsetX = inv * (isRanged ? 1.4 : isHeavy ? 7.1 : 5.2);
      tiltRad = inv * (isHeavy ? 0.115 : 0.065);
      headDx = inv * 2.8;
      headDy = inv * 1.2;
      headTilt = inv * 0.045;
      wDx = inv * (isThrust ? 1.8 : 0.6);
      wDy = 0;
      wRot = inv * (isRanged ? 0.04 : isThrust ? 2.8 : isHeavy ? 2.0 : 1.98);
      sDx = -inv * 0.5;
      sRot = inv * 0.08;
    }
  } else if (pose === 'cast') {
    const pulse = Math.sin(animTime * 11.5);
    const sway = Math.sin(animTime * 4.8);
    bodyOffsetY = -1.2 + pulse * 0.8;
    scaleY = 1.018 + pulse * 0.012;
    scaleX = 0.988 - pulse * 0.008;
    headDy = -1.5 + pulse * 0.7;
    headTilt = -0.04 + sway * 0.025;
    shadowScale = 0.95;
    wDx = 0;
    wDy = -1.5 + pulse * 0.6;
    wRot = -0.22 + sway * 0.08;
    sDx = 0;
    sDy = -0.5;
    sRot = -0.08;
  } else if (pose === 'hurt') {
    const knock = Math.sin(Math.min(1, p * 1.15) * Math.PI);
    const jitter = p < 0.45 ? Math.sin(animTime * 70) * 1.3 : 0;
    bodyOffsetX = -knock * 5.2 + jitter;
    bodyOffsetY = -knock * 1.5;
    tiltRad = -knock * 0.13;
    scaleX = 1 - knock * 0.06;
    scaleY = 1 + knock * 0.05;
    headDx = -knock * 3.4;
    headDy = -knock * 1.0;
    headTilt = -knock * 0.14;
    wDx = -knock * 1.0;
    wDy = knock * 0.8;
    wRot = -knock * 0.35;
    sDx = knock * 1.0;
    sDy = -knock * 0.8;
    sRot = -knock * 0.15;
  }

  return {
    bodyOffsetX,
    bodyOffsetY,
    scaleX,
    scaleY,
    tiltRad,
    headDx,
    headDy,
    headTilt,
    shadowScale,
    weapon: {
      dx: wDx,
      dy: wDy,
      rot: wRot,
      scale: wScale,
      behindBody: wBehind,
      slashProgress,
    },
    shield: {
      dx: sDx,
      dy: sDy,
      rot: sRot,
      behindBody: sBehind,
    },
  };
}

/**
 * Classifies a Ragnarok Online monster into an animation locomotion archetype.
 */
export function classifyMonsterArchetype(
  def?: Pick<MonsterDef, 'id' | 'name' | 'race' | 'size'> & {
    immobile?: boolean;
    behavior?: string[];
    isBoss?: boolean;
    isMiniBoss?: boolean;
  }
): MonsterArchetype {
  if (!def) return 'default';
  const n = (def.name || '').toLowerCase();
  const isBossMob = Boolean(
    def.isBoss || def.behavior?.some((b) => b.includes('MVP') || b.includes('Boss'))
  );

  // Slimes / Porings (classic RO bouncy squash-stretch!)
  if (
    n.includes('poring') ||
    n.includes('drops') ||
    n.includes('marin') ||
    n.includes('mastering') ||
    n.includes('angeling') ||
    n.includes('deviling') ||
    n.includes('ghostring') ||
    n.includes('archangeling') ||
    n.includes('metaling') ||
    n.includes('magmaring') ||
    n.includes('stapo')
  ) {
    return 'slime';
  }

  // Rooted plants & mushrooms
  if (
    def.immobile ||
    n.includes('plant') ||
    n.includes('flora') ||
    n.includes('mandragora') ||
    n.includes('geographer') ||
    n.includes('hydra') ||
    n.includes('drosera') ||
    n.includes('muscipular') ||
    n.includes('mushroom') ||
    n.includes('parasite')
  ) {
    return 'plant';
  }

  // Flying / floating monsters
  if (
    n.includes('chonchon') ||
    n.includes('hornet') ||
    n.includes('creamy') ||
    n.includes('whisper') ||
    n.includes('marionette') ||
    n.includes('bathory') ||
    n.includes('gargoyle') ||
    n.includes('harpy') ||
    n.includes('deviruchi') ||
    n.includes('petite') ||
    n.includes('deleter') ||
    n.includes('drainliar') ||
    n.includes('familiar') ||
    n.includes('hunter fly') ||
    n.includes('dragon fly') ||
    n.includes('mistress') ||
    n.includes('evil cloud') ||
    n.includes('rideword') ||
    n.includes('nightmare') ||
    n.includes('wraith') ||
    n.includes('baphomet jr') ||
    n.includes('incantation') ||
    n.includes('alice') ||
    n.includes('marse') ||
    n.includes('phen') ||
    n.includes('swordfish') ||
    n.includes('marc') ||
    n.includes('obeaune') ||
    n.includes('deviace') ||
    n.includes('myst case') ||
    n.includes('loli ruri') ||
    n.includes('bloody butterfly')
  ) {
    return 'flyer';
  }

  // Heavy giants / MVPs / Golems / Bosses
  if (
    isBossMob ||
    def.size === 'Large' ||
    n.includes('golem') ||
    n.includes('orc') ||
    n.includes('baphomet') ||
    n.includes('eddga') ||
    n.includes('pharaoh') ||
    n.includes('dark lord') ||
    n.includes('drake') ||
    n.includes('maya') ||
    n.includes('garm') ||
    n.includes('turtle') ||
    n.includes('minorous') ||
    n.includes('abysmal') ||
    n.includes('knight') ||
    n.includes('bigfoot') ||
    n.includes('grizzly') ||
    n.includes('elder')
  ) {
    return 'heavy';
  }

  // Agile beasts / scouts
  if (
    n.includes('wolf') ||
    n.includes('lunatic') ||
    n.includes('thief bug') ||
    n.includes('peco') ||
    n.includes('savage') ||
    n.includes('nine tail') ||
    n.includes('sohee') ||
    n.includes('isis') ||
    n.includes('raydric') ||
    n.includes('khalitzburg') ||
    n.includes('wanderer') ||
    n.includes('yoyo') ||
    n.includes('smokie') ||
    n.includes('dokebi') ||
    n.includes('kobold') ||
    n.includes('goblin')
  ) {
    return 'agile';
  }

  return 'default';
}

/**
 * Computes archetype-aware ACT-style monster motion for crisp, living RO combat.
 */
export function getMonsterActMotion(
  pose: 'idle' | 'walk' | 'attack' | 'hurt' | 'dead',
  poseProgress: number,
  animTime: number,
  facing: 1 | -1,
  archetype: MonsterArchetype,
): MonsterActMotion {
  const p = Math.max(0, Math.min(1, poseProgress));
  let offsetX = 0;
  let offsetY = 0;
  let scaleX = 1;
  let scaleY = 1;
  let tiltRad = 0;
  let shadowScale = 1;
  let hoverLift = 0;

  if (pose === 'dead') {
    return { offsetX: 0, offsetY: 4, scaleX: 1.08, scaleY: 0.78, tiltRad: -facing * 0.14, shadowScale: 1.12, hoverLift: 0 };
  }

  // Base locomotion / idle feel by archetype
  if (archetype === 'flyer') {
    const hover = Math.sin(animTime * 4.4);
    hoverLift = 7 + hover * 3.8;
    offsetY -= hoverLift;
    shadowScale = 0.86 - hover * 0.08;
    tiltRad = Math.sin(animTime * 2.2) * 0.04;
  } else if (archetype === 'slime') {
    const jiggle = Math.sin(animTime * 5.2);
    scaleX = 1 + jiggle * 0.045;
    scaleY = 1 - jiggle * 0.045;
  } else if (archetype === 'plant') {
    const sway = Math.sin(animTime * 2.8);
    tiltRad = sway * 0.06;
    scaleY = 1 + Math.cos(animTime * 2.8) * 0.02;
  } else if (archetype === 'heavy') {
    const breath = Math.sin(animTime * 2.3);
    scaleY = 1 + breath * 0.015;
    scaleX = 1 - breath * 0.01;
  } else {
    const breath = Math.sin(animTime * 3.4);
    scaleY = 1 + breath * 0.018;
    scaleX = 1 - breath * 0.012;
  }

  if (pose === 'walk') {
    if (archetype === 'slime') {
      // Classic RO Poring gelatinous hop!
      const hopPhase = (animTime * 5.8) % Math.PI;
      const hop = Math.sin(hopPhase);
      offsetY -= hop * 7.5;
      scaleY = 0.9 + hop * 0.2;
      scaleX = 1.12 - hop * 0.18;
      shadowScale = 1 - hop * 0.24;
    } else if (archetype === 'flyer') {
      tiltRad += facing * 0.1;
      offsetY -= Math.sin(animTime * 8) * 1.8;
    } else if (archetype === 'plant') {
      // Slight inch-hop sway
      const creep = Math.abs(Math.sin(animTime * 4.5));
      offsetY -= creep * 2.0;
      tiltRad += Math.sin(animTime * 4.5) * 0.08;
    } else if (archetype === 'heavy') {
      // Heavy weighty stomp
      const stride = Math.abs(Math.sin(animTime * 5.2));
      offsetY -= stride * 2.6;
      tiltRad += Math.sin(animTime * 5.2) * 0.045;
      scaleX = 1 + (1 - stride) * 0.03;
      scaleY = 1 - (1 - stride) * 0.025;
      shadowScale = 1.04 - stride * 0.07;
    } else if (archetype === 'agile') {
      const bound = Math.abs(Math.sin(animTime * 10.5));
      offsetY -= bound * 4.6;
      tiltRad += facing * 0.09;
      scaleX = 1.03 - bound * 0.03;
      scaleY = 0.97 + bound * 0.04;
      shadowScale = 1 - bound * 0.14;
    } else {
      const hop = Math.abs(Math.sin(animTime * 8.2));
      offsetY -= hop * 3.8;
      tiltRad += facing * 0.05;
      shadowScale = 1 - hop * 0.12;
    }
  } else if (pose === 'attack') {
    // Eased anticipation -> snap lunge -> settle
    if (p < 0.28) {
      const k = easeInOutQuad(p / 0.28);
      offsetX -= facing * k * (archetype === 'heavy' ? 5.5 : 4.0);
      scaleX *= 1 + k * (archetype === 'slime' ? 0.14 : 0.05);
      scaleY *= 1 - k * (archetype === 'slime' ? 0.12 : 0.04);
      tiltRad -= facing * k * 0.09;
    } else if (p < 0.65) {
      const k = easeOutCubic((p - 0.28) / 0.37);
      const snap = Math.sin(k * Math.PI);
      const reach = archetype === 'heavy' ? 14 : archetype === 'flyer' ? 13 : 11;
      offsetX += facing * (-4.0 + k * (reach + 4.0));
      offsetY -= snap * (archetype === 'slime' ? 6.5 : 3.2);
      scaleX *= 1 + snap * 0.09;
      scaleY *= 1 - snap * 0.06;
      tiltRad += facing * k * 0.13;
      shadowScale *= 1 + snap * 0.08;
    } else {
      const inv = 1 - easeInOutQuad((p - 0.65) / 0.35);
      offsetX += facing * inv * (archetype === 'heavy' ? 11 : 8.5);
      tiltRad += facing * inv * 0.09;
    }
  } else if (pose === 'hurt') {
    const knock = Math.sin(Math.min(1, p * 1.1) * Math.PI);
    const rattle = p < 0.45 ? Math.sin(animTime * 68) * 1.6 : 0;
    offsetX -= facing * knock * 7.5 - rattle;
    offsetY -= knock * 2.5;
    scaleX *= 1 - knock * 0.1;
    scaleY *= 1 + knock * 0.09;
    tiltRad -= facing * knock * 0.16;
  }

  return {
    offsetX,
    offsetY,
    scaleX,
    scaleY,
    tiltRad,
    shadowScale,
    hoverLift,
  };
}

/**
 * Draws an ornate roBrowser / classic RO ground casting magic circle
 * with concentric rune rings, counter-rotating geometric star, and rising mana motes.
 */
export function drawRoCastingCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  element: RoElement | string | undefined,
  animTime: number,
  castProgress = 0.5,
) {
  const pal = getRoElementPalette(element);
  const progress = Math.max(0.08, Math.min(1, castProgress));
  const introScale = Math.min(1, 0.72 + progress * 0.36);
  const pulse = 0.88 + Math.sin(animTime * 9) * 0.12;
  const r = radius * introScale;

  // Prefer official Gravity RO magic_target.tga rotating ground circle when ready
  if (drawRoOfficialCastCircle(ctx, x, y, radius, element, animTime, progress)) {
    for (let i = 0; i < 4; i++) {
      const cycle = (animTime * 1.35 + i * 0.25) % 1;
      const angle = i * 1.57 + animTime * 1.5;
      const mx = x + Math.cos(angle) * r * (0.55 + (i % 2) * 0.22);
      const my = y + Math.sin(angle) * r * 0.28 - cycle * (42 + progress * 14);
      const alpha = Math.sin(cycle * Math.PI) * 0.72;
      drawRoParticle2Frame(ctx, mx, my, (4.5 + (1 - cycle) * 2.5), animTime * 2 + i, i * 2, alpha, 1, 2);
    }
    return;
  }

  ctx.save();
  ctx.translate(x, y);

  // Soft elemental ground bloom
  const bgGrad = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.25);
  bgGrad.addColorStop(0, pal.glow);
  bgGrad.addColorStop(0.65, pal.glow.replace(/0\.\d+\)/, '0.16)'));
  bgGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.scale(1, 0.42);
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Outer rotating double rune ring
  ctx.rotate(animTime * 1.35);
  ctx.strokeStyle = pal.bright;
  ctx.globalAlpha = 0.86 * pulse;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = pal.primary;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
  ctx.stroke();

  // Arcane rune tick marks between outer & middle rings
  const runeCount = 12;
  for (let i = 0; i < runeCount; i++) {
    const a = (i / runeCount) * Math.PI * 2;
    const x1 = Math.cos(a) * r * 0.85;
    const y1 = Math.sin(a) * r * 0.85;
    const x2 = Math.cos(a) * r * 0.99;
    const y2 = Math.sin(a) * r * 0.99;
    ctx.strokeStyle = i % 2 === 0 ? pal.bright : pal.primary;
    ctx.lineWidth = i % 3 === 0 ? 2.1 : 1.2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Hexagram / overlapping triangles (iconic RO magic circle geometry)
  ctx.strokeStyle = pal.bright;
  ctx.globalAlpha = 0.62 + progress * 0.25;
  ctx.lineWidth = 1.6;
  for (let tri = 0; tri < 2; tri++) {
    const offset = tri * (Math.PI / 3);
    ctx.beginPath();
    for (let v = 0; v < 3; v++) {
      const a = offset + (v * Math.PI * 2) / 3;
      const vx = Math.cos(a) * r * 0.82;
      const vy = Math.sin(a) * r * 0.82;
      if (v === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.stroke();
  }

  // Counter-rotating inner sigil ring
  ctx.rotate(-animTime * 3.1);
  ctx.strokeStyle = pal.bright;
  ctx.globalAlpha = 0.78;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.fillStyle = pal.bright;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.46, Math.sin(a) * r * 0.46, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Rising vertical elemental mana motes (in screen space, above the circle)
  for (let i = 0; i < 6; i++) {
    const cycle = (animTime * 1.45 + i * 0.17) % 1;
    const angle = i * 1.05 + animTime * 1.6;
    const mx = Math.cos(angle) * r * (0.45 + (i % 3) * 0.18);
    const my = Math.sin(angle) * r * 0.34 - cycle * (34 + progress * 16);
    const alpha = Math.sin(cycle * Math.PI) * 0.85;
    ctx.fillStyle = i % 2 === 0 ? pal.bright : pal.primary;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(mx, my, 1.8 + (1 - cycle) * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws a crisp tapered weapon slash smear arc during the strike phase of an attack.
 */
export function drawRoWeaponSlashTrail(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: 1 | -1,
  slashProgress: number,
  weaponType: WeaponType,
  element: RoElement | string | undefined,
  scale = 1,
) {
  if (slashProgress <= 0.04 || slashProgress >= 0.96 || weaponType === 'bow' || weaponType === 'unarmed') {
    return;
  }

  const isHeavy = weaponType === 'axe' || weaponType === 'mace';
  const isThrust = weaponType === 'dagger';
  const elKey = (element ?? 'neutral').toLowerCase();
  const pal = elKey !== 'neutral'
    ? getRoElementPalette(element)
    : { primary: '#dbeafe', bright: '#ffffff', glow: 'rgba(226,232,240,0.55)', dark: '#64748b' };

  const alpha = Math.sin(slashProgress * Math.PI) * (isHeavy ? 0.82 : 0.68);
  if (alpha <= 0.03) return;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  if (isThrust) {
    // Crisp piercing dagger gleam streak
    const len = 28 * (0.55 + slashProgress * 0.55);
    const grad = ctx.createLinearGradient(0, -4, len, -4);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.55, pal.primary);
    grad.addColorStop(1, pal.bright);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(2, -7);
    ctx.lineTo(len, -4);
    ctx.lineTo(2, -1);
    ctx.closePath();
    ctx.fill();
  } else {
    // Classic RO crescent cleave ribbon
    const radius = isHeavy ? 34 : 26;
    const headAngle = -1.35 + slashProgress * 2.45;
    const tailAngle = headAngle - (isHeavy ? 1.3 : 1.0);

    // Outer elemental glow arc
    ctx.globalAlpha = alpha * 0.48;
    ctx.strokeStyle = pal.primary;
    ctx.lineWidth = isHeavy ? 10 : 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(4, -6, radius, tailAngle, headAngle);
    ctx.stroke();

    // Inner razor-white core arc
    ctx.globalAlpha = alpha * 0.92;
    ctx.strokeStyle = pal.bright;
    ctx.lineWidth = isHeavy ? 3.8 : 2.6;
    ctx.beginPath();
    ctx.arc(4, -6, radius + 1.5, tailAngle + 0.22, headAngle);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws the iconic Ragnarok Online Lv99 / Transcendent swirling aura beneath a hero.
 */
export function drawRoTranscendentAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  animTime: number,
  scale = 1,
  variant: 'lv99' | 'transcendent' = 'lv99',
) {
  const isTrans = variant === 'transcendent';
  const pulse = 0.85 + Math.sin(animTime * 4.2) * 0.15;
  const rx = 28 * scale;
  const ry = 11.5 * scale;

  ctx.save();
  ctx.translate(x, y);

  // Soft ground radiance
  const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, rx * 1.25);
  grad.addColorStop(0, isTrans ? 'rgba(255, 226, 130, 0.38)' : 'rgba(125, 211, 252, 0.36)');
  grad.addColorStop(0.6, isTrans ? 'rgba(147, 197, 253, 0.2)' : 'rgba(56, 189, 248, 0.18)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.save();
  ctx.scale(1, 0.42);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rx * 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Outer swirling double crescent arcs
  ctx.rotate(animTime * 1.85);
  ctx.lineWidth = 2.4 * scale;
  ctx.strokeStyle = isTrans ? `rgba(253, 224, 71, ${0.75 * pulse})` : `rgba(125, 211, 252, ${0.78 * pulse})`;
  for (let i = 0; i < 3; i++) {
    const start = (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(0, 0, rx * 0.94, start, start + 1.15);
    ctx.stroke();
  }

  // Counter-rotating inner crystalline ring
  ctx.rotate(-animTime * 3.7);
  ctx.lineWidth = 1.6 * scale;
  ctx.strokeStyle = isTrans ? `rgba(186, 230, 253, ${0.85 * pulse})` : `rgba(224, 242, 254, ${0.85 * pulse})`;
  for (let i = 0; i < 2; i++) {
    const start = i * Math.PI;
    ctx.beginPath();
    ctx.arc(0, 0, rx * 0.68, start, start + 1.8);
    ctx.stroke();
  }
  ctx.restore();

  // Rising prismatic aura sparks (classic RO Lv99 shimmer)
  for (let i = 0; i < 5; i++) {
    const cycle = (animTime * 0.9 + i * 0.2) % 1;
    const ang = i * 1.26 + animTime * 1.2;
    const px = Math.cos(ang) * rx * 0.72;
    const py = Math.sin(ang) * ry * 0.65 - cycle * 32 * scale;
    const alpha = Math.sin(cycle * Math.PI) * 0.85;
    ctx.fillStyle = i % 2 === 0 ? (isTrans ? '#fef08a' : '#e0f2fe') : '#7dd3fc';
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(px, py, (1.6 + (1 - cycle) * 1.1) * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws a menacing crimson-gold rotating aura under MVP / Mini-Boss monsters.
 */
export function drawRoMvpAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  animTime: number,
  isBoss: boolean,
  scale = 1,
) {
  const rx = (isBoss ? 36 : 26) * scale;
  const pulse = 0.84 + Math.sin(animTime * 5.2) * 0.16;

  ctx.save();
  ctx.translate(x, y);
  ctx.save();
  ctx.scale(1, 0.4);

  const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, rx * 1.3);
  grad.addColorStop(0, isBoss ? 'rgba(239,68,68,0.42)' : 'rgba(245,158,11,0.34)');
  grad.addColorStop(0.65, isBoss ? 'rgba(245,158,11,0.18)' : 'rgba(251,191,36,0.12)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rx * 1.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(-animTime * 1.5);
  ctx.strokeStyle = isBoss ? `rgba(251, 191, 36, ${0.8 * pulse})` : `rgba(253, 224, 71, ${0.65 * pulse})`;
  ctx.lineWidth = isBoss ? 2.4 : 1.7;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.arc(0, 0, rx * 0.95, a, a + 0.9);
    ctx.stroke();
  }
  ctx.restore();

  // Rising boss embers
  const count = isBoss ? 5 : 3;
  for (let i = 0; i < count; i++) {
    const cycle = (animTime * 1.1 + i / count) % 1;
    const a = i * 1.7 + animTime * 1.4;
    const px = Math.cos(a) * rx * 0.72;
    const py = Math.sin(a) * rx * 0.25 - cycle * 36 * scale;
    ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#ef4444';
    ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.85;
    ctx.beginPath();
    ctx.arc(px, py, 2.0 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws crisp roBrowser-style entity HP & SP bars with 1px dark framing,
 * top specular bevel, and delayed white/gold damage-drain ghost bar.
 */
export function drawRoEntityBars(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  topY: number,
  options: {
    width: number;
    hpRatio: number;
    trailHpRatio?: number;
    spRatio?: number;
    hpHeight?: number;
    spHeight?: number;
    isAlly: boolean;
    isBoss?: boolean;
    hpOverrideColor?: string;
  },
) {
  const w = Math.round(options.width);
  const hpH = options.hpHeight ?? (options.isBoss ? 6 : 5);
  const hasSp = options.spRatio !== undefined;
  const spH = hasSp ? (options.spHeight ?? 3) : 0;
  const totalH = hpH + (hasSp ? spH + 1 : 0);

  const bx = Math.round(centerX - w / 2);
  const by = Math.round(topY);
  const hpRatio = Math.max(0, Math.min(1, options.hpRatio));
  const trailRatio = Math.max(hpRatio, Math.min(1, options.trailHpRatio ?? hpRatio));

  ctx.save();

  // Outer 1px crisp dark frame (matches roBrowser entity-life canvas)
  ctx.fillStyle = '#0d0b10';
  ctx.fillRect(bx - 1, by - 1, w + 2, totalH + 2);

  // HP track background
  ctx.fillStyle = '#241a1d';
  ctx.fillRect(bx, by, w, hpH);

  // Delayed damage-drain trailing bar (white-amber flash)
  if (trailRatio > hpRatio + 0.004) {
    const tw = Math.max(1, Math.round(w * trailRatio));
    ctx.fillStyle = options.isAlly ? '#fde68a' : '#fef3c7';
    ctx.fillRect(bx, by, tw, hpH);
  }

  // Primary HP fill
  const fillW = Math.round(w * hpRatio);
  if (fillW > 0) {
    const mainColor =
      options.hpOverrideColor ??
      (options.isAlly
        ? hpRatio > 0.35
          ? '#22c55e'
          : hpRatio > 0.18
            ? '#f59e0b'
            : '#ef4444'
        : options.isBoss
          ? '#f97316'
          : '#e11d48');
    const hiColor =
      options.hpOverrideColor
        ? 'rgba(255,255,255,0.32)'
        : options.isAlly
          ? hpRatio > 0.35
            ? '#86efac'
            : '#fde68a'
          : options.isBoss
            ? '#fdba74'
            : '#fda4af';

    ctx.fillStyle = mainColor;
    ctx.fillRect(bx, by, fillW, hpH);
    // Top 1px specular sheen
    ctx.fillStyle = hiColor;
    ctx.globalAlpha = 0.65;
    ctx.fillRect(bx, by, fillW, 1);
    ctx.globalAlpha = 1;
  }

  // SP Bar directly beneath HP (exact roBrowser 60x9 hero life layout)
  if (hasSp) {
    const spy = by + hpH + 1;
    const spRatio = Math.max(0, Math.min(1, options.spRatio ?? 0));
    ctx.fillStyle = '#141a2b';
    ctx.fillRect(bx, spy, w, spH);
    const spW = Math.round(w * spRatio);
    if (spW > 0) {
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(bx, spy, spW, spH);
      ctx.fillStyle = '#93c5fd';
      ctx.globalAlpha = 0.65;
      ctx.fillRect(bx, spy, spW, 1);
      ctx.globalAlpha = 1;
    }
  }

  ctx.restore();
}
