// ============================================================================
// Authentic Ragnarok Online (roBrowser-architecture) Multi-Layer Character Renderer
// Synchronizes real Gravity RO binary .ACT + .SPR + .PAL files across:
//   1. Body (인간족/몸통/{남|여}/{job}_{남|여}.act/.spr)
//   2. Head (인간족/머리통/{남|여}/{hairStyle}_{남|여}.act/.spr + 머리 .pal)
//   3. Headgears locked to the exact .ACT body attachPoint
//   4. Synchronized Weapon (인간족/{wJob}/{wJob}_{남|여}_{weapon}.act/.spr)
//   5. Synchronized Weapon Slash Trail (..._{weapon}_검광.act/.spr)
//   6. Synchronized Shield (방패/{sJob}/{sJob}_{남|여}_가드.act/.spr)
// All layers share the exact same (0,0) foot origin, actionIndex, and frameIndex
// so weapons sit 100% pixel-locked inside the hero's hand on every frame.
// ============================================================================

import { getBaseFirstJob, isTranscendentJob, isTranscendentSecondJob } from '../database';
import { getRoElementPalette } from '../roSpriteAnim';
import { Gender, HairColorId, RoElement, RpgJobClass, WeaponType } from '../types';
import { encodeEucKrBytes, fetchRoBinary } from './roBinary';
import { RO_CHAR_ACTION, RoActFile, RoActFrame, RoActLayer, parseRoAct } from './roActParser';
import { RoSprFile, getRoSprFrameCanvas, parseRoPal, parseRoSpr } from './roSprParser';

export interface RoSpriteBundle {
  act: RoActFile;
  spr: RoSprFile;
}

type BundleState =
  | { status: 'loading' }
  | { status: 'ready'; bundle: RoSpriteBundle }
  | { status: 'failed' };

type PalState =
  | { status: 'loading' }
  | { status: 'ready'; pal: Uint8Array }
  | { status: 'failed' };

const bundleCache = new Map<string, BundleState>();
const palCache = new Map<string, PalState>();

// Official Gravity RO EUC-KR directory & filename byte sequences (100% verified HTTP 200)
const KR_INGAN = encodeEucKrBytes([0xc0, 0xce, 0xb0, 0xa3, 0xc1, 0xb7]); // 인간족
const KR_MOMTONG = encodeEucKrBytes([0xb8, 0xf6, 0xc5, 0xeb]); // 몸통
const KR_MEORITONG = encodeEucKrBytes([0xb8, 0xd3, 0xb8, 0xae, 0xc5, 0xeb]); // 머리통
const KR_MEORI = encodeEucKrBytes([0xb8, 0xd3, 0xb8, 0xae]); // 머리
const KR_BANGPAE = encodeEucKrBytes([0xb9, 0xe6, 0xc6, 0xd0]); // 방패
const KR_GUARD = encodeEucKrBytes([0xb0, 0xa1, 0xb5, 0xe5]); // 가드
const KR_GEOMGWANG = encodeEucKrBytes([0xb0, 0xcb, 0xb1, 0xa4]); // 검광
const KR_NAM = encodeEucKrBytes([0xb3, 0xb2]); // 남
const KR_YEO = encodeEucKrBytes([0xbf, 0xa9]); // 여

const JOB_KR_ENCODED: Record<string, string> = {
  novice: encodeEucKrBytes([0xc3, 0xca, 0xba, 0xb8, 0xc0, 0xda]), // 초보자
  swordman: encodeEucKrBytes([0xb0, 0xcb, 0xbb, 0xe7]), // 검사
  mage: encodeEucKrBytes([0xb8, 0xb6, 0xb9, 0xfd, 0xbb, 0xe7]), // 마법사
  archer: encodeEucKrBytes([0xb1, 0xc3, 0xbc, 0xf6]), // 궁수
  acolyte: encodeEucKrBytes([0xbc, 0xba, 0xc1, 0xf7, 0xc0, 0xda]), // 성직자
  merchant: encodeEucKrBytes([0xbb, 0xf3, 0xc0, 0xce]), // 상인
  thief: encodeEucKrBytes([0xb5, 0xb5, 0xb5, 0xcf]), // 도둑
  knight: encodeEucKrBytes([0xb1, 0xe2, 0xbb, 0xe7]), // 기사
  priest: encodeEucKrBytes([0xc7, 0xc1, 0xb8, 0xae, 0xbd, 0xba, 0xc6, 0xae]), // 프리스트
  wizard: encodeEucKrBytes([0xc0, 0xa7, 0xc0, 0xfa, 0xb5, 0xe5]), // 위저드
  blacksmith: encodeEucKrBytes([0xc1, 0xa6, 0xc3, 0xb6, 0xb0, 0xf8]), // 제철공
  hunter: encodeEucKrBytes([0xc7, 0xe5, 0xc5, 0xcd]), // 헌터
  assassin: encodeEucKrBytes([0xbe, 0xee, 0xbc, 0xbc, 0xbd, 0xc5]), // 어세신
  crusader: encodeEucKrBytes([0xc5, 0xa9, 0xb7, 0xe7, 0xbc, 0xbc, 0xc0, 0xcc, 0xb4, 0xf5]), // 크루세이더
  monk: encodeEucKrBytes([0xb8, 0xf9, 0xc5, 0xa9]), // 몽크
  sage: encodeEucKrBytes([0xbc, 0xbc, 0xc0, 0xcc, 0xc1, 0xf6]), // 세이지
  rogue: encodeEucKrBytes([0xb7, 0xce, 0xb1, 0xd7]), // 로그
  alchemist: encodeEucKrBytes([0xbf, 0xac, 0xb1, 0xdd, 0xbc, 0xfa, 0xbb, 0xe7]), // 연금술사
  bard: encodeEucKrBytes([0xb9, 0xd9, 0xb5, 0xe5]), // 바드
  dancer: encodeEucKrBytes([0xb9, 0xab, 0xc8, 0xf1]), // 무희
  lord_knight: encodeEucKrBytes([0xb7, 0xce, 0xb5, 0xe5, 0xb3, 0xaa, 0xc0, 0xcc, 0xc6, 0xae]), // 로드나이트
  high_priest: encodeEucKrBytes([0xc7, 0xcf, 0xc0, 0xcc, 0xc7, 0xc1, 0xb8, 0xae]), // 하이프리
  high_wizard: encodeEucKrBytes([0xc7, 0xcf, 0xc0, 0xcc, 0xc0, 0xa7, 0xc0, 0xfa, 0xb5, 0xe5]), // 하이위저드
  whitesmith: encodeEucKrBytes([0xc8, 0xad, 0xc0, 0xcc, 0xc6, 0xae, 0xbd, 0xba, 0xb9, 0xcc, 0xbd, 0xba]), // 화이트스미스
  sniper: encodeEucKrBytes([0xbd, 0xba, 0xb3, 0xaa, 0xc0, 0xcc, 0xc6, 0xdb]), // 스나이퍼
  assassin_cross: encodeEucKrBytes([0xbe, 0xee, 0xbd, 0xd8, 0xbd, 0xc5, 0xc5, 0xa9, 0xb7, 0xce, 0xbd, 0xba]), // 어쌔신크로스
  paladin: encodeEucKrBytes([0xc6, 0xc8, 0xb6, 0xf3, 0xb5, 0xf2]), // 팔라딘
  champion: encodeEucKrBytes([0xc3, 0xa8, 0xc7, 0xc7, 0xbf, 0xc2]), // 챔피온
  professor: encodeEucKrBytes([0xc7, 0xc1, 0xb7, 0xce, 0xc6, 0xe4, 0xbc, 0xad]), // 프로페서
  stalker: encodeEucKrBytes([0xbd, 0xba, 0xc5, 0xe4, 0xc4, 0xbf]), // 스토커
  creator: encodeEucKrBytes([0xc5, 0xa9, 0xb8, 0xae, 0xbf, 0xa1, 0xc0, 0xcc, 0xc5, 0xcd]), // 크리에이터
  clown: encodeEucKrBytes([0xc5, 0xac, 0xb6, 0xf3, 0xbf, 0xee]), // 클라운
  gypsy: encodeEucKrBytes([0xc1, 0xfd, 0xbd, 0xc3]), // 집시
};

// Official Gravity RO WeaponJobInheritTable: Transcendent 2nd classes reuse base 2nd class weapon & shield ACT/SPR
const WEAPON_JOB_INHERIT: Record<string, string> = {
  lord_knight: 'knight',
  paladin: 'crusader',
  high_wizard: 'wizard',
  professor: 'sage',
  sniper: 'hunter',
  clown: 'bard',
  gypsy: 'dancer',
  assassin_cross: 'assassin',
  stalker: 'rogue',
  whitesmith: 'blacksmith',
  creator: 'alchemist',
  high_priest: 'priest',
  champion: 'monk',
};

const WEAPON_KR_ENCODED: Record<Exclude<WeaponType, 'unarmed'>, string> = {
  dagger: encodeEucKrBytes([0xb4, 0xdc, 0xb0, 0xcb]), // 단검
  sword: encodeEucKrBytes([0xb0, 0xcb]), // 검
  bow: encodeEucKrBytes([0xc8, 0xb0]), // 활
  rod: encodeEucKrBytes([0xb7, 0xd4, 0xb5, 0xe5]), // 로드
  axe: encodeEucKrBytes([0xb5, 0xb5, 0xb3, 0xa2]), // 도끼
  mace: encodeEucKrBytes([0xc5, 0xac, 0xb7, 0xb4]), // 클럽
};

// Official RO hair dye palette indices (1..8) matching our HairColorId names
// 0 = embedded default golden blonde inside head .spr
const HAIR_COLOR_PAL_INDEX: Record<HairColorId, number> = {
  blonde: 0,
  violet: 2,
  brown: 3,
  emerald: 4,
  blue: 5,
  silver: 6,
  black: 8,
  crimson: 7,
};

function resolveVisualJob(job: RpgJobClass): string {
  if (job === 'high_novice') return 'novice';
  if (isTranscendentJob(job) && !isTranscendentSecondJob(job)) {
    return getBaseFirstJob(job);
  }
  return job;
}

function resolveGenderTag(job: string, gender: Gender): string {
  // Bard/Clown are strictly male sprites in classic RO; Dancer/Gypsy are strictly female
  if (job === 'bard' || job === 'clown') return KR_NAM;
  if (job === 'dancer' || job === 'gypsy') return KR_YEO;
  return gender === 'male' ? KR_NAM : KR_YEO;
}

function getOrLoadBundle(basePathNoExt: string): RoSpriteBundle | null {
  const cached = bundleCache.get(basePathNoExt);
  if (cached) {
    return cached.status === 'ready' ? cached.bundle : null;
  }

  bundleCache.set(basePathNoExt, { status: 'loading' });
  Promise.all([fetchRoBinary(`${basePathNoExt}.act`), fetchRoBinary(`${basePathNoExt}.spr`)])
    .then(([actBuf, sprBuf]) => {
      if (!actBuf || !sprBuf) {
        bundleCache.set(basePathNoExt, { status: 'failed' });
        return;
      }
      const act = parseRoAct(actBuf);
      const spr = parseRoSpr(sprBuf);
      if (!act || !spr) {
        bundleCache.set(basePathNoExt, { status: 'failed' });
        return;
      }
      bundleCache.set(basePathNoExt, { status: 'ready', bundle: { act, spr } });
    })
    .catch(() => {
      bundleCache.set(basePathNoExt, { status: 'failed' });
    });

  return null;
}

function getOrLoadHairPal(hairStyle: number, genderTag: string, hairColor: HairColorId): { pal: Uint8Array | null; key: string } {
  const palId = HAIR_COLOR_PAL_INDEX[hairColor] ?? 0;
  if (palId <= 0) return { pal: null, key: 'default' };

  const styleNum = ((Math.floor(hairStyle) % 6) + 6) % 6 + 1;
  const path = `palette/${KR_MEORI}/${KR_MEORI}${styleNum}_${genderTag}_${palId}.pal`;
  const cached = palCache.get(path);
  if (cached) {
    return cached.status === 'ready'
      ? { pal: cached.pal, key: `hair_${styleNum}_${palId}` }
      : { pal: null, key: 'default' };
  }

  palCache.set(path, { status: 'loading' });
  fetchRoBinary(path)
    .then((buf) => {
      if (!buf) {
        palCache.set(path, { status: 'failed' });
        return;
      }
      const pal = parseRoPal(buf);
      if (!pal) {
        palCache.set(path, { status: 'failed' });
        return;
      }
      palCache.set(path, { status: 'ready', pal });
    })
    .catch(() => {
      palCache.set(path, { status: 'failed' });
    });

  return { pal: null, key: 'default' };
}

function getWeaponBundleWithFallback(
  visualJob: string,
  genderTag: string,
  weaponType: WeaponType
): { weapon: RoSpriteBundle | null; slash: RoSpriteBundle | null } {
  if (weaponType === 'unarmed') return { weapon: null, slash: null };

  const wJob = WEAPON_JOB_INHERIT[visualJob] ?? visualJob;
  const wJobKr = JOB_KR_ENCODED[wJob] ?? JOB_KR_ENCODED.novice;
  const wKr = WEAPON_KR_ENCODED[weaponType];
  const primaryPath = `sprite/${KR_INGAN}/${wJobKr}/${wJobKr}_${genderTag}_${wKr}`;

  let weapon = getOrLoadBundle(primaryPath);
  let slashPath = `${primaryPath}_${KR_GEOMGWANG}`;

  // If the specific job+weapon combo doesn't exist in RO (e.g. a cross-class weapon), try base 1st class folder
  const primaryState = bundleCache.get(primaryPath);
  if (!weapon && primaryState?.status === 'failed') {
    const base1st = getBaseFirstJob(wJob as RpgJobClass);
    if (base1st && base1st !== wJob && JOB_KR_ENCODED[base1st]) {
      const fbJobKr = JOB_KR_ENCODED[base1st];
      const fbPath = `sprite/${KR_INGAN}/${fbJobKr}/${fbJobKr}_${genderTag}_${wKr}`;
      weapon = getOrLoadBundle(fbPath);
      slashPath = `${fbPath}_${KR_GEOMGWANG}`;
    }
  }

  // Only melee weapons have _검광 slash trails in RO
  const slash =
    weapon && weaponType !== 'bow' && weaponType !== 'rod' ? getOrLoadBundle(slashPath) : null;

  return { weapon, slash };
}

function getShieldBundleWithFallback(visualJob: string, genderTag: string): RoSpriteBundle | null {
  const sJob = WEAPON_JOB_INHERIT[visualJob] ?? visualJob;
  const sJobKr = JOB_KR_ENCODED[sJob] ?? JOB_KR_ENCODED.novice;
  const path = `sprite/${KR_BANGPAE}/${sJobKr}/${sJobKr}_${genderTag}_${KR_GUARD}`;
  const shield = getOrLoadBundle(path);
  if (!shield && bundleCache.get(path)?.status === 'failed') {
    const base1st = getBaseFirstJob(sJob as RpgJobClass);
    if (base1st && base1st !== sJob && JOB_KR_ENCODED[base1st]) {
      const fbKr = JOB_KR_ENCODED[base1st];
      return getOrLoadBundle(`sprite/${KR_BANGPAE}/${fbKr}/${fbKr}_${genderTag}_${KR_GUARD}`);
    }
  }
  return shield;
}

function actionHasSprites(act: RoActFile, actionIdx: number): boolean {
  const action = act.actions[actionIdx];
  if (!action || action.frames.length === 0) return false;
  for (let f = 0; f < action.frames.length; f++) {
    const layers = action.frames[f].layers;
    for (let l = 0; l < layers.length; l++) {
      if (layers[l].sprIndex >= 0) return true;
    }
  }
  return false;
}

/**
 * Draws a single RO .ACT frame (all its layers) at pixel origin (ox, oy) in local
 * sprite coordinate space, matching roBrowser's exact transform order:
 *   translate(layer.x, layer.y) -> rotate(layer.angle) -> scale(scaleX * mirror, scaleY)
 */
function drawActFrameLayers(
  ctx: CanvasRenderingContext2D,
  spr: RoSprFile,
  frame: RoActFrame | undefined,
  ox: number,
  oy: number,
  overridePal?: Uint8Array | null,
  palKey = 'default',
  options?: {
    additive?: boolean;
    tintColor?: string;
    alphaMul?: number;
  }
): void {
  if (!frame || frame.layers.length === 0) return;

  for (let i = 0; i < frame.layers.length; i++) {
    const layer: RoActLayer = frame.layers[i];
    if (layer.sprIndex < 0) continue;

    const canvas = getRoSprFrameCanvas(spr, layer.sprIndex, layer.sprType, overridePal, palKey);
    if (!canvas) continue;

    const layerAlpha = (layer.color[3] / 255) * (options?.alphaMul ?? 1);
    if (layerAlpha <= 0.01) continue;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (options?.additive) {
      ctx.globalCompositeOperation = 'lighter';
    }
    ctx.globalAlpha *= layerAlpha;
    ctx.translate(ox + layer.x, oy + layer.y);
    if (layer.angle !== 0) {
      ctx.rotate((layer.angle * Math.PI) / 180);
    }
    const sx = layer.scaleX * (layer.isMirror ? -1 : 1);
    const sy = layer.scaleY;
    if (sx !== 1 || sy !== 1) {
      ctx.scale(sx, sy);
    }
    ctx.drawImage(canvas, -canvas.width * 0.5, -canvas.height * 0.5);
    ctx.restore();
  }
}

// Reusable scratch canvas for crisp hitFlash silhouette overlay & elemental slash tinting (zero GC!)
let scratchCanvas: HTMLCanvasElement | null = null;
let scratchCtx: CanvasRenderingContext2D | null = null;

function getScratch(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null;
  if (!scratchCanvas) {
    scratchCanvas = document.createElement('canvas');
    scratchCtx = scratchCanvas.getContext('2d');
  }
  if (!scratchCtx) return null;
  if (scratchCanvas.width < w || scratchCanvas.height < h) {
    scratchCanvas.width = Math.max(256, w);
    scratchCanvas.height = Math.max(256, h);
  }
  scratchCtx.clearRect(0, 0, scratchCanvas.width, scratchCanvas.height);
  return { canvas: scratchCanvas, ctx: scratchCtx };
}

export interface RoComposedHeroParams {
  job: RpgJobClass;
  gender: Gender;
  hairStyle: number;
  hairColor: HairColorId;
  weaponType: WeaponType;
  hasShield: boolean;
  headTopImg?: HTMLImageElement | null;
  headMidImg?: HTMLImageElement | null;
  headLowImg?: HTMLImageElement | null;
  pose: 'idle' | 'walk' | 'attack' | 'cast' | 'hurt' | 'dead';
  sitting?: boolean;
  /** When true (battle mode), 'idle' with a weapon uses RO READYFIGHT (action 32) so hero holds weapon in combat stance! */
  combatStance?: boolean;
  animTime: number;
  poseProgress: number; // 0..1 for one-shot poses (attack, hurt)
  /** Elapsed time (seconds) in active spell casting so SKILL pose raises arms cleanly and holds! */
  castElapsed?: number;
  facing: 1 | -1;
  hitFlash: number;
  sx: number;
  sy: number;
  /** Visual scale matching legacy 138px hero sizing (~1.0 at standard viewport). */
  scale: number;
  elementEndow?: RoElement;
}

/**
 * Triggers async background preload for a hero's real RO .ACT/.SPR/.PAL assets.
 */
export function preloadRoHeroBinaryAssets(
  job: RpgJobClass,
  gender: Gender,
  hairStyle: number,
  hairColor: HairColorId,
  weaponType: WeaponType,
  hasShield: boolean
): void {
  const visualJob = resolveVisualJob(job);
  const jobKr = JOB_KR_ENCODED[visualJob] ?? JOB_KR_ENCODED.novice;
  const gTag = resolveGenderTag(visualJob, gender);
  const styleNum = ((Math.floor(hairStyle) % 6) + 6) % 6 + 1;

  getOrLoadBundle(`sprite/${KR_INGAN}/${KR_MOMTONG}/${gTag}/${jobKr}_${gTag}`);
  getOrLoadBundle(`sprite/${KR_INGAN}/${KR_MEORITONG}/${gTag}/${styleNum}_${gTag}`);
  getOrLoadHairPal(hairStyle, gTag, hairColor);
  if (weaponType !== 'unarmed') {
    getWeaponBundleWithFallback(visualJob, gTag, weaponType);
  }
  if (hasShield && weaponType !== 'bow') {
    getShieldBundleWithFallback(visualJob, gTag);
  }
}

/**
 * Returns the exact normalized progress (0..1) inside a hero's RO `.ACT` attack
 * action where the weapon actually strikes the target (e.g. Novice dagger `f5/9`
 * = 0.556, where the blade lunges forward, the `_검광` slash arc ignites, and
 * `soundId >= 0` fires). Used to synchronize hit rings, damage numbers, target
 * flinches, and impact SFX with the visual sprite frame.
 */
export function getRoHeroAttackHitFraction(
  job: RpgJobClass,
  gender: Gender,
  weaponType: WeaponType
): number {
  const visualJob = resolveVisualJob(job);
  const jobKr = JOB_KR_ENCODED[visualJob] ?? JOB_KR_ENCODED.novice;
  const gTag = resolveGenderTag(visualJob, gender);
  const bodyPath = `sprite/${KR_INGAN}/${KR_MOMTONG}/${gTag}/${jobKr}_${gTag}`;
  const body = getOrLoadBundle(bodyPath);
  const { weapon, slash } = getWeaponBundleWithFallback(visualJob, gTag, weaponType);

  const dir = 7;
  let actionBase: number = RO_CHAR_ACTION.ATTACK2;
  if (weapon && actionHasSprites(weapon.act, RO_CHAR_ACTION.ATTACK2 + dir)) {
    actionBase = RO_CHAR_ACTION.ATTACK2;
  } else if (weapon && actionHasSprites(weapon.act, RO_CHAR_ACTION.ATTACK3 + dir)) {
    actionBase = RO_CHAR_ACTION.ATTACK3;
  } else if (weapon && actionHasSprites(weapon.act, RO_CHAR_ACTION.ATTACK1 + dir)) {
    actionBase = RO_CHAR_ACTION.ATTACK1;
  } else if (weaponType === 'unarmed') {
    actionBase = RO_CHAR_ACTION.ATTACK1;
  }

  const actionIdx = actionBase + dir;
  const bodyAction = body?.act.actions[actionIdx];
  const frameCount = bodyAction?.frames.length ?? 0;

  if (frameCount > 1) {
    // 1. Prefer the exact first frame where the official RO `_검광` slash trail appears
    const slashAction = slash?.act.actions[actionIdx];
    if (slashAction && slashAction.frames.length > 0) {
      for (let i = 0; i < Math.min(frameCount, slashAction.frames.length); i++) {
        if (slashAction.frames[i].layers.some((l) => l.sprIndex >= 0)) {
          return Math.max(0.35, Math.min(0.75, i / frameCount));
        }
      }
    }

    // 2. Otherwise use the official Gravity RO `.ACT` impact sound frame (`soundId >= 0`)
    for (let i = 1; i < frameCount; i++) {
      if (bodyAction!.frames[i].soundId >= 0) {
        return Math.max(0.35, Math.min(0.75, i / frameCount));
      }
    }
  }

  return weaponType === 'bow' ? 0.48 : 0.56;
}

/**
 * Attempts to render the hero using 100% genuine Ragnarok Online binary
 * .ACT + .SPR + .PAL multi-layer composition (Body + Head + Headgears +
 * Pixel-Synchronized Weapon + Slash Trail + Shield).
 *
 * Returns `true` if the real RO Body & Head bundles are ready and drawn,
 * or `false` while still streaming so the caller can seamlessly draw the
 * local fallback sheet without flickering.
 */
export function drawRoComposedHero(
  ctx: CanvasRenderingContext2D,
  params: RoComposedHeroParams
): boolean {
  const visualJob = resolveVisualJob(params.job);
  const jobKr = JOB_KR_ENCODED[visualJob] ?? JOB_KR_ENCODED.novice;
  const gTag = resolveGenderTag(visualJob, params.gender);
  const styleNum = ((Math.floor(params.hairStyle) % 6) + 6) % 6 + 1;

  const bodyPath = `sprite/${KR_INGAN}/${KR_MOMTONG}/${gTag}/${jobKr}_${gTag}`;
  const headPath = `sprite/${KR_INGAN}/${KR_MEORITONG}/${gTag}/${styleNum}_${gTag}`;

  const body = getOrLoadBundle(bodyPath);
  const head = getOrLoadBundle(headPath);
  const hairPal = getOrLoadHairPal(params.hairStyle, gTag, params.hairColor);
  const { weapon, slash } = getWeaponBundleWithFallback(visualJob, gTag, params.weaponType);
  const shield =
    params.hasShield && params.weaponType !== 'bow'
      ? getShieldBundleWithFallback(visualJob, gTag)
      : null;

  // Require both Body & Head binary assets before switching over from fallback
  if (!body || !head) return false;

  // Classic Gravity RO 3/4 direction: 7 = SE (facing right), 1 = SW (facing left)
  const dir = params.facing === 1 ? 7 : 1;

  // Resolve exact RO action base index synchronized across Body, Weapon, Slash & Shield!
  let actionBase: number = RO_CHAR_ACTION.IDLE;
  if (params.pose === 'dead') {
    actionBase = RO_CHAR_ACTION.DIE;
  } else if (params.sitting) {
    actionBase = RO_CHAR_ACTION.SIT;
  } else if (params.pose === 'walk') {
    actionBase = RO_CHAR_ACTION.WALK;
  } else if (params.pose === 'hurt') {
    actionBase = RO_CHAR_ACTION.HURT;
  } else if (params.pose === 'cast') {
    actionBase = RO_CHAR_ACTION.SKILL;
  } else if (params.pose === 'attack') {
    // Pick the exact attack action where the equipped weapon ACT actually has sprites!
    if (weapon && actionHasSprites(weapon.act, RO_CHAR_ACTION.ATTACK2 + dir)) {
      actionBase = RO_CHAR_ACTION.ATTACK2;
    } else if (weapon && actionHasSprites(weapon.act, RO_CHAR_ACTION.ATTACK3 + dir)) {
      actionBase = RO_CHAR_ACTION.ATTACK3;
    } else if (weapon && actionHasSprites(weapon.act, RO_CHAR_ACTION.ATTACK1 + dir)) {
      actionBase = RO_CHAR_ACTION.ATTACK1;
    } else {
      actionBase =
        params.weaponType !== 'unarmed' && body.act.actions[RO_CHAR_ACTION.ATTACK2 + dir]
          ? RO_CHAR_ACTION.ATTACK2
          : RO_CHAR_ACTION.ATTACK1;
    }
  } else {
    // Idle: in battle (or preview with weapon), use READYFIGHT (32) so weapon & shield are held in hand!
    const wantCombatReady =
      (params.combatStance || params.weaponType !== 'unarmed') &&
      body.act.actions[RO_CHAR_ACTION.READYFIGHT + dir] &&
      (!weapon || actionHasSprites(weapon.act, RO_CHAR_ACTION.READYFIGHT + dir));
    actionBase = wantCombatReady ? RO_CHAR_ACTION.READYFIGHT : RO_CHAR_ACTION.IDLE;
  }

  const actionIdx =
    actionBase + dir < body.act.actions.length
      ? actionBase + dir
      : Math.min(dir, body.act.actions.length - 1);
  const bodyAction = body.act.actions[actionIdx];
  if (!bodyAction || bodyAction.frames.length === 0) return false;

  // Resolve synchronized frame index matching RO action delay
  const frameCount = bodyAction.frames.length;
  let frameIdx = 0;
  if (params.pose === 'dead') {
    frameIdx = frameCount - 1;
  } else if (params.pose === 'attack' || params.pose === 'hurt') {
    frameIdx = Math.min(frameCount - 1, Math.max(0, Math.floor(params.poseProgress * frameCount)));
  } else if (params.pose === 'walk') {
    const fps = 1000 / Math.max(55, Math.min(130, bodyAction.delayMs));
    frameIdx = Math.floor(params.animTime * fps) % frameCount;
  } else if (params.pose === 'cast') {
    if (params.castElapsed !== undefined && frameCount >= 2) {
      // Raise into the official RO SKILL casting stance cleanly, then gently breathe on the final 2 chanting frames
      const windup = Math.floor(params.castElapsed * 10);
      if (windup < frameCount - 1) {
        frameIdx = windup;
      } else {
        frameIdx = frameCount - 2 + (Math.floor(params.castElapsed * 4.2) % 2);
      }
    } else {
      frameIdx = Math.min(frameCount - 1, Math.max(0, Math.floor(params.poseProgress * frameCount)));
    }
  } else {
    // Smooth RO combat breathing / idle cadence
    const delaySec = Math.max(0.11, Math.min(0.28, bodyAction.delayMs / 1000));
    frameIdx = Math.floor(params.animTime / delaySec) % frameCount;
  }

  const bodyFrame = bodyAction.frames[frameIdx];

  // Resolve Head action & frame (in RO head ACTs, IDLE/SIT/WALK/READYFIGHT/ATTACK use head frame 0
  // to stay looking forward; HURT & DIE track the body frame).
  const headActionIdx =
    actionIdx < head.act.actions.length
      ? actionIdx
      : Math.min(dir, head.act.actions.length - 1);
  const headAction = head.act.actions[headActionIdx];
  const headFrameIdx =
    headAction && headAction.frames.length > 0
      ? actionBase === RO_CHAR_ACTION.HURT || actionBase === RO_CHAR_ACTION.DIE
        ? Math.min(frameIdx, headAction.frames.length - 1)
        : 0
      : 0;
  const headFrame = headAction?.frames[headFrameIdx];

  // Exact Gravity RO .ACT attachPoint alignment between Body & Head!
  const bodyAp = bodyFrame.attachPoints[0] ?? { x: 0, y: -32 };
  const headAp = headFrame?.attachPoints[0] ?? { x: 0, y: 0 };
  const headDx = bodyAp.x - headAp.x;
  const headDy = bodyAp.y - headAp.y;

  // Synchronized Weapon, Weapon Slash & Shield frames (EXACT same actionIdx & frameIdx!)
  const weaponAction = weapon?.act.actions[actionIdx];
  const weaponFrame =
    weaponAction && weaponAction.frames.length > 0
      ? weaponAction.frames[Math.min(frameIdx, weaponAction.frames.length - 1)]
      : undefined;

  const slashAction = slash?.act.actions[actionIdx];
  const slashFrame =
    slashAction && slashAction.frames.length > 0 && params.pose === 'attack'
      ? slashAction.frames[Math.min(frameIdx, slashAction.frames.length - 1)]
      : undefined;

  const shieldAction = shield?.act.actions[actionIdx];
  const shieldFrame =
    shieldAction && shieldAction.frames.length > 0
      ? shieldAction.frames[Math.min(frameIdx, shieldAction.frames.length - 1)]
      : undefined;

  // Match classic RO sprite sizing (~1.34x raw RO pixel units at scale=1.0 so heroes match monsters & UI bars)
  const roScale = 1.34 * params.scale;

  const drawComposite = (targetCtx: CanvasRenderingContext2D, originX: number, originY: number) => {
    targetCtx.save();
    targetCtx.translate(originX, originY);
    targetCtx.scale(roScale, roScale);
    targetCtx.imageSmoothingEnabled = false;

    // 1. Body layer (foot origin at 0, 0)
    drawActFrameLayers(targetCtx, body.spr, bodyFrame, 0, 0);

    // 2. Head layer (locked pixel-accurately via Body & Head .ACT attachPoints!)
    drawActFrameLayers(targetCtx, head.spr, headFrame, headDx, headDy, hairPal.pal, hairPal.key);

    // 3. Worn Headgears (Lower -> Middle -> Upper) locked to the exact Body .ACT attachPoint!
    if (params.pose !== 'dead' && (params.headLowImg || params.headMidImg || params.headTopImg)) {
      // Our hg_${viewId}.png sheets are 128x128 pre-aligned with head center at (67.7, 41.6) facing SE (right)
      const hgImgs = [params.headLowImg, params.headMidImg, params.headTopImg];
      const hgScale = 0.78;
      targetCtx.save();
      targetCtx.translate(bodyAp.x, bodyAp.y - 11);
      if (params.facing === -1) {
        targetCtx.scale(-1, 1);
      }
      for (const hgImg of hgImgs) {
        if (!hgImg || !hgImg.complete || hgImg.naturalWidth <= 0) continue;
        targetCtx.drawImage(
          hgImg,
          0,
          0,
          128,
          128,
          -67.7 * hgScale,
          -41.6 * hgScale,
          128 * hgScale,
          128 * hgScale
        );
      }
      targetCtx.restore();
    }

    // 4. Synchronized Weapon layer (shares exact 0,0 origin, actionIdx & frameIdx with Body!)
    if (weapon && weaponFrame) {
      drawActFrameLayers(targetCtx, weapon.spr, weaponFrame, 0, 0);

      // Subtle elemental endow shimmer on active weapon during combat
      if (params.elementEndow && params.elementEndow !== 'neutral' && weaponFrame.layers.length > 0) {
        const wl = weaponFrame.layers[0];
        if (wl.sprIndex >= 0) {
          const pal = getRoElementPalette(params.elementEndow);
          targetCtx.save();
          targetCtx.globalCompositeOperation = 'lighter';
          targetCtx.globalAlpha = 0.32 + Math.sin(params.animTime * 10) * 0.14;
          const grad = targetCtx.createRadialGradient(wl.x, wl.y, 1, wl.x, wl.y, 20);
          grad.addColorStop(0, pal.bright);
          grad.addColorStop(0.55, pal.primary);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          targetCtx.fillStyle = grad;
          targetCtx.beginPath();
          targetCtx.arc(wl.x, wl.y, 20, 0, Math.PI * 2);
          targetCtx.fill();
          targetCtx.restore();
        }
      }
    }

    // 5. Synchronized Official RO Weapon Slash Trail (_검광.act/.spr) during attacks!
    if (slash && slashFrame) {
      drawActFrameLayers(targetCtx, slash.spr, slashFrame, 0, 0, null, 'default', {
        additive: true,
        alphaMul: 0.92,
      });
    }

    // 6. Synchronized Official RO Shield layer (방패) on off-hand forearm!
    if (shield && shieldFrame) {
      drawActFrameLayers(targetCtx, shield.spr, shieldFrame, 0, 0);
    }

    targetCtx.restore();
  };

  // Draw crisp composed hero directly onto main battle/preview canvas
  drawComposite(ctx, Math.round(params.sx), Math.round(params.sy));

  // Crisp white hit-flash silhouette using reusable scratch canvas (only when taking a hit!)
  if (params.hitFlash > 0 && params.pose !== 'dead') {
    const pad = Math.ceil(160 * params.scale);
    const scratch = getScratch(pad * 2, pad * 2);
    if (scratch) {
      const sCtx = scratch.ctx;
      drawComposite(sCtx, pad, Math.round(pad * 1.45));
      sCtx.save();
      sCtx.globalCompositeOperation = 'source-in';
      sCtx.fillStyle = '#ffffff';
      sCtx.fillRect(0, 0, pad * 2, pad * 2);
      sCtx.restore();

      ctx.save();
      ctx.globalAlpha = Math.min(0.72, params.hitFlash * 4.8);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        scratch.canvas,
        0,
        0,
        pad * 2,
        pad * 2,
        Math.round(params.sx - pad),
        Math.round(params.sy - pad * 1.45),
        pad * 2,
        pad * 2
      );
      ctx.restore();
    }
  }

  return true;
}
