import { MONSTERS_DB, getBaseFirstJob, isTranscendentJob, isTranscendentSecondJob } from './database';
import { Gender, HairColorId, RpgJobClass, WeaponType } from './types';

export type RpgSpritePose = 'idle' | 'walk' | 'attack' | 'cast' | 'hurt' | 'dead';

const CELL = 128;
const CELL_FOOT_Y = 100;

const POSE_ROWS: Record<RpgSpritePose, { row: number; frames: number }> = {
  idle: { row: 0, frames: 2 },
  walk: { row: 1, frames: 4 },
  attack: { row: 2, frames: 4 },
  cast: { row: 3, frames: 3 },
  hurt: { row: 4, frames: 2 },
  dead: { row: 5, frames: 1 },
};

interface BakedHeroSheet {
  sheet: HTMLCanvasElement | HTMLImageElement;
  flashSheet: HTMLCanvasElement;
}

interface BakedMobSheet {
  img: HTMLImageElement;
  flash: HTMLCanvasElement;
  frames: number;
  cellW: number;
  cellH: number;
}

const rawHeroImages = new Map<string, HTMLImageElement>();
const tintedHeroSheets = new Map<string, BakedHeroSheet>();
const hairPreviewImages = new Map<string, HTMLImageElement>();
const tintedHairPreviewSheets = new Map<string, HTMLCanvasElement>();
const mobSheets = new Map<number, BakedMobSheet>();
const weaponSpriteImages = new Map<string, HTMLImageElement>();
const headgearSpriteImages = new Map<number, HTMLImageElement>();

// Exact mapping from RO Headgear Item ID -> official Gravity RO worn sprite View ID (/src/assets/headgears/hg_${viewId}.png)
export const HEADGEAR_ITEM_TO_VIEW_ID: Record<number, number> = {
  2206: 44,  // Wedding Veil
  2207: 4,   // Fancy Flower
  2208: 17,  // Ribbon
  2209: 17,  // Ribbon [1]
  2211: 6,   // Bandana
  2212: 13,  // Eye Patch (Middle)
  2213: 2,   // Kitty Band
  2214: 15,  // Bunny Band
  2218: 8,   // Flu Mask (Lower)
  2220: 16,  // Hat
  2221: 16,  // Hat [1]
  2226: 14,  // Cap
  2228: 40,  // Helm
  2232: 18,  // Circlet
  2235: 45,  // Crown
  2236: 20,  // Santa's Hat
  2244: 28,  // Big Ribbon
  2245: 29,  // Sweet Gent
  2248: 32,  // Western Grace
  2254: 38,  // Angel Wing
  2255: 39,  // Evil Wing
  2259: 46,  // Mini Propeller
  2262: 49,  // Clown Nose (Lower)
  2263: 50,  // Zorro Masque (Middle)
  2264: 51,  // Munak Hat
  2268: 55,  // Pipe (Lower)
  2269: 56,  // Romantic Flower (Lower)
  2270: 57,  // Romantic Leaf (Lower)
  2272: 59,  // Stop Post
  2275: 62,  // Red Bandana
  2280: 67,  // Sakkat
  2285: 72,  // Apple of Archer
  2288: 75,  // Mr. Scream (Middle)
  2289: 76,  // Poo Poo Hat
  2291: 78,  // Masquerade (Middle)
  2297: 84,  // Goblin Mask (Middle)
  2298: 85,  // Green Feeler
  2299: 86,  // Orc Helm
  5007: 93,  // Grand Circlet
  5010: 96,  // Indian Fillet
  5015: 101, // Egg Shell
  5035: 120, // Poring Hat
  5037: 122, // Nut Shell
  5058: 142, // Drooping Cat
  5087: 171, // Poker Face (Middle)
  5088: 172, // Surprised Mask (Middle)
  5089: 173, // Annoyed Mask (Middle)
  5090: 174, // Goblin Leader Mask (Middle)
  5113: 194, // Angry Snarl (Lower)
  5118: 199, // Puppy Headband
  5125: 255, // Angel's Kiss [1]
};

// Calibrated per-job/gender face-anchor offset relative to novice_m (67.7, 41.6) so worn headgears snap with 1px accuracy
const JOB_HEADGEAR_OFFSETS: Record<string, { dx: number; dy: number }> = {
  novice_m: { dx: 0, dy: 0 },
  novice_f: { dx: -3, dy: -8 },
  swordman_m: { dx: -3, dy: -6 },
  swordman_f: { dx: 1, dy: -8 },
  archer_m: { dx: -2, dy: -7 },
  archer_f: { dx: -1, dy: -7 },
  mage_m: { dx: -2, dy: -9 },
  mage_f: { dx: -1, dy: -8 },
  acolyte_m: { dx: -1, dy: -10 },
  acolyte_f: { dx: -3, dy: -7 },
  merchant_m: { dx: -2, dy: -6 },
  merchant_f: { dx: -3, dy: -7 },
  thief_m: { dx: -1, dy: -6 },
  thief_f: { dx: -4, dy: -4 },
  knight_m: { dx: -1, dy: -8 },
  knight_f: { dx: -1, dy: -8 },
  crusader_m: { dx: -1, dy: -9 },
  crusader_f: { dx: -1, dy: -8 },
  wizard_m: { dx: -1, dy: -9 },
  wizard_f: { dx: -1, dy: -8 },
  sage_m: { dx: -1, dy: -8 },
  sage_f: { dx: -1, dy: -8 },
  hunter_m: { dx: -1, dy: -8 },
  hunter_f: { dx: -1, dy: -8 },
  bard_m: { dx: -1, dy: -8 },
  bard_f: { dx: -1, dy: -8 },
  dancer_m: { dx: -1, dy: -7 },
  dancer_f: { dx: -1, dy: -7 },
  assassin_m: { dx: -1, dy: -8 },
  assassin_f: { dx: -1, dy: -7 },
  rogue_m: { dx: -1, dy: -8 },
  rogue_f: { dx: -1, dy: -7 },
  blacksmith_m: { dx: -1, dy: -8 },
  blacksmith_f: { dx: -1, dy: -7 },
  alchemist_m: { dx: -1, dy: -8 },
  alchemist_f: { dx: -1, dy: -7 },
  priest_m: { dx: -1, dy: -9 },
  priest_f: { dx: -1, dy: -8 },
  monk_m: { dx: -1, dy: -8 },
  monk_f: { dx: -1, dy: -7 },
  lord_knight_m: { dx: -1, dy: -8 },
  lord_knight_f: { dx: -1, dy: -8 },
  paladin_m: { dx: -1, dy: -9 },
  paladin_f: { dx: -1, dy: -8 },
  high_wizard_m: { dx: -1, dy: -9 },
  high_wizard_f: { dx: -1, dy: -8 },
  professor_m: { dx: -1, dy: -8 },
  professor_f: { dx: -1, dy: -8 },
  sniper_m: { dx: -1, dy: -8 },
  sniper_f: { dx: -1, dy: -8 },
  clown_m: { dx: -1, dy: -8 },
  clown_f: { dx: -1, dy: -8 },
  gypsy_m: { dx: -1, dy: -7 },
  gypsy_f: { dx: -1, dy: -7 },
  assassin_cross_m: { dx: -1, dy: -8 },
  assassin_cross_f: { dx: -1, dy: -7 },
  stalker_m: { dx: -1, dy: -8 },
  stalker_f: { dx: -1, dy: -7 },
  whitesmith_m: { dx: -1, dy: -8 },
  whitesmith_f: { dx: -1, dy: -7 },
  creator_m: { dx: -1, dy: -8 },
  creator_f: { dx: -1, dy: -7 },
  high_priest_m: { dx: -1, dy: -9 },
  high_priest_f: { dx: -1, dy: -8 },
  champion_m: { dx: -1, dy: -8 },
  champion_f: { dx: -1, dy: -7 },
};

// Exact official Gravity Ragnarok Online hair .pal shades extracted from charsim.php hdye=1..8
const RO_HAIR_SOURCE_SHADES: [number, number, number][] = [
  [103, 52, 41],   // 0: darkest outline/root
  [141, 78, 57],   // 1: deep shadow
  [178, 105, 71],  // 2: shadow
  [207, 133, 92],  // 3: lower midtone
  [235, 161, 113], // 4: main midtone
  [255, 192, 140], // 5: light midtone
  [255, 222, 172], // 6: highlight
  [255, 255, 203], // 7: peak shine
];

// Complete lookup of ALL official Gravity RO blonde base hair shades across all 6 hairstyles (male & female) and all 14 class sheets.
// Maps exact RGB -> shade ramp index (0..7) while strictly excluding skin/face/eye/vest tones!
const RO_HAIR_MULTI_SHADES: [number, number, number, number][] = [
  // Shade 0 (darkest root / outline)
  [59, 18, 15, 0], [85, 37, 26, 0], [103, 52, 41, 0], [105, 59, 56, 0], [110, 59, 45, 0],
  // Shade 1 (deep shadow)
  [122, 65, 50, 1], [130, 57, 40, 1], [130, 63, 59, 1], [133, 82, 68, 1], [138, 78, 74, 1], [141, 78, 57, 1], [145, 81, 78, 1],
  // Shade 2 (shadow)
  [151, 90, 70, 2], [158, 97, 81, 2], [171, 105, 87, 2], [178, 105, 71, 2], [179, 114, 89, 2], [189, 124, 102, 2],
  // Shade 3 (lower midtone)
  [197, 122, 96, 3], [204, 126, 100, 3], [207, 133, 92, 3], [211, 140, 110, 3], [214, 132, 105, 3], [214, 147, 116, 3], [218, 151, 115, 3],
  // Shade 4 (main midtone)
  [230, 170, 134, 4], [235, 161, 113, 4], [237, 165, 126, 4], [238, 179, 133, 4], [240, 177, 129, 4],
  // Shade 5 (light midtone)
  [240, 176, 139, 5], [240, 209, 155, 5], [241, 192, 155, 5], [243, 200, 158, 5], [245, 184, 137, 5],
  [248, 188, 136, 5], [251, 200, 156, 5], [251, 203, 156, 5], [255, 192, 140, 5],
  // Shade 6 (highlight)
  [243, 225, 164, 6], [249, 233, 182, 6], [251, 214, 170, 6], [253, 227, 178, 6], [253, 232, 192, 6], [255, 214, 158, 6], [255, 222, 172, 6], [255, 229, 181, 6], [255, 233, 172, 6],
  // Shade 7 (peak shine)
  [255, 244, 178, 7], [255, 248, 189, 7], [255, 251, 200, 7], [255, 255, 178, 7], [255, 255, 203, 7],
];

// Fast packed-RGB exact lookup table + explicit face/skin exclusion set
const RO_HAIR_RGB_EXACT = new Map<number, number>();
for (const [r, g, b, idx] of RO_HAIR_MULTI_SHADES) {
  RO_HAIR_RGB_EXACT.set((r << 16) | (g << 8) | b, idx);
}

const RO_SKIN_FACE_PROTECTED = new Set<number>(
  [
    [255, 222, 196], [255, 198, 178], [246, 174, 159], [220, 144, 132],
    [189, 115, 107], [158, 92, 102], [158, 86, 82], [130, 83, 83],
    [109, 73, 79], [84, 54, 64], [92, 37, 59], [59, 35, 49],
    [184, 116, 124], [145, 106, 99], [137, 103, 107], [163, 129, 113],
    [209, 176, 148], [186, 153, 131], [184, 163, 155], [238, 223, 215],
  ].map(([r, g, b]) => (r << 16) | (g << 8) | b)
);

const RO_HAIR_PALETTES: Record<HairColorId, [number, number, number][]> = {
  blonde: RO_HAIR_SOURCE_SHADES,
  violet: [
    [56, 39, 59],
    [83, 63, 83],
    [110, 87, 106],
    [136, 111, 130],
    [163, 135, 153],
    [189, 159, 176],
    [214, 184, 199],
    [255, 233, 214],
  ],
  brown: [
    [78, 46, 28],
    [110, 70, 52],
    [138, 91, 73],
    [166, 112, 93],
    [186, 138, 117],
    [215, 170, 145],
    [229, 181, 156],
    [255, 222, 191],
  ],
  emerald: [
    [22, 43, 67],
    [49, 74, 84],
    [76, 104, 100],
    [102, 134, 116],
    [128, 163, 135],
    [154, 191, 148],
    [184, 216, 165],
    [232, 240, 202],
  ],
  blue: [
    [54, 52, 86],
    [76, 75, 108],
    [98, 98, 132],
    [122, 122, 155],
    [148, 146, 180],
    [175, 173, 204],
    [206, 206, 228],
    [234, 238, 246],
  ],
  silver: [
    [108, 86, 90],
    [134, 108, 112],
    [154, 130, 130],
    [184, 163, 158],
    [204, 185, 178],
    [222, 206, 198],
    [240, 226, 218],
    [255, 252, 242],
  ],
  black: [
    [22, 21, 28],
    [36, 35, 44],
    [52, 50, 62],
    [68, 66, 80],
    [86, 84, 100],
    [108, 106, 122],
    [136, 134, 148],
    [172, 170, 182],
  ],
  crimson: [
    [110, 37, 45],
    [140, 53, 62],
    [178, 70, 81],
    [203, 98, 102],
    [233, 126, 122],
    [244, 152, 146],
    [250, 187, 171],
    [255, 232, 208],
  ],
};

function safeMod(n: number, len: number): number {
  const idx = Number.isFinite(n) ? Math.floor(n) : 0;
  return ((idx % len) + len) % len;
}

function heroBaseKey(job: RpgJobClass, gender: Gender): string {
  // High Novice and High 1st Classes share classic Novice/1st sprites visually (official RO behavior)
  const visualJob: RpgJobClass =
    job === 'high_novice'
      ? 'novice'
      : isTranscendentJob(job) && !isTranscendentSecondJob(job)
        ? getBaseFirstJob(job)
        : job;
  return `${visualJob}_${gender === 'male' ? 'm' : 'f'}`;
}

export function preloadRpgAssets(): void {
  if (typeof Image === 'undefined') return;

  const jobs: RpgJobClass[] = [
    'novice',
    'swordman',
    'archer',
    'mage',
    'thief',
    'merchant',
    'acolyte',
    'knight',
    'crusader',
    'wizard',
    'sage',
    'hunter',
    'bard',
    'dancer',
    'assassin',
    'rogue',
    'blacksmith',
    'alchemist',
    'priest',
    'monk',
    // All 13 Transcendent 2nd Classes
    'lord_knight',
    'paladin',
    'high_wizard',
    'professor',
    'sniper',
    'clown',
    'gypsy',
    'assassin_cross',
    'stalker',
    'whitesmith',
    'creator',
    'high_priest',
    'champion',
  ];
  const genders: Gender[] = ['male', 'female'];

  for (const job of jobs) {
    for (const gender of genders) {
      const key = heroBaseKey(job, gender);
      if (rawHeroImages.has(key)) continue;
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = `./src/assets/sprites/rpg/sheet_${key}.png`;
      rawHeroImages.set(key, img);
    }
  }

  for (const g of ['m', 'f']) {
    if (!hairPreviewImages.has(g)) {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = `./src/assets/sprites/rpg/hairs_novice_${g}.png`;
      hairPreviewImages.set(g, img);
    }
  }

  for (const wKey of ['dagger', 'sword', 'bow', 'rod', 'axe', 'mace', 'shield']) {
    if (!weaponSpriteImages.has(wKey)) {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = `./src/assets/weapons/${wKey}.png`;
      weaponSpriteImages.set(wKey, img);
    }
  }

  Object.values(MONSTERS_DB).forEach((mob) => {
    if (mobSheets.has(mob.id)) return;
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      if (img.naturalWidth <= 0) return;
      const flash = document.createElement('canvas');
      flash.width = img.naturalWidth;
      flash.height = img.naturalHeight;
      const ctx = flash.getContext('2d')!;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, flash.width, flash.height);
      mobSheets.set(mob.id, {
        img,
        flash,
        frames: mob.sheetFrames,
        cellW: mob.cellW,
        cellH: mob.cellH,
      });
    };
    img.src = mob.sheetUrl;
  });
}

/**
 * Swaps ALL official Gravity RO blonde hair palette shades (across all 6 hairstyles and 14 class sheets)
 * inside the head zone to the authentic target RO hair palette while strictly preserving face/skin/eyes/clothes.
 */
function tintHairCanvas(
  source: HTMLImageElement,
  hairColor: HairColorId,
  cols: number,
  rows: number,
  maxStandingHeadY = 51
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = source.naturalWidth;
  c.height = source.naturalHeight;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(source, 0, 0);

  if (hairColor === 'blonde') return c;

  const palette = RO_HAIR_PALETTES[hairColor];
  if (!palette) return c;

  try {
    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const d = imgData.data;

    for (let row = 0; row < rows; row++) {
      // Hair sits cleanly in y=8..51 on standing/walk/attack/cast/hurt rows (above Novice vest/collar!)
      const minHeadY = row === 5 ? 20 : 8;
      const maxHeadY = row === 5 ? 116 : maxStandingHeadY;
      for (let col = 0; col < cols; col++) {
        for (let cy = minHeadY; cy < maxHeadY; cy++) {
          const y = row * CELL + cy;
          for (let cx = 28; cx < 100; cx++) {
            const x = col * CELL + cx;
            const i = (y * c.width + x) * 4;
            if (d[i + 3] < 200) continue;
            const r = d[i];
            const g = d[i + 1];
            const b = d[i + 2];
            const packed = (r << 16) | (g << 8) | b;

            // Strictly protect face/skin/eye/collar pixels
            if (RO_SKIN_FACE_PROTECTED.has(packed)) continue;

            // 1. Exact O(1) lookup against all official RO hairstyle blonde shades
            let shadeIdx = RO_HAIR_RGB_EXACT.get(packed);

            // 2. Tight fallback (dist <= 6) for subtle anti-aliased hair shades across frames
            if (shadeIdx === undefined) {
              let bestIdx = -1;
              let bestDist = 999;
              for (let s = 0; s < RO_HAIR_MULTI_SHADES.length; s++) {
                const entry = RO_HAIR_MULTI_SHADES[s];
                const dist = Math.abs(r - entry[0]) + Math.abs(g - entry[1]) + Math.abs(b - entry[2]);
                if (dist < bestDist) {
                  bestDist = dist;
                  bestIdx = entry[3];
                }
              }
              if (bestIdx >= 0 && bestDist <= 6) {
                shadeIdx = bestIdx;
              }
            }

            if (shadeIdx !== undefined) {
              const rep = palette[shadeIdx];
              d[i] = rep[0];
              d[i + 1] = rep[1];
              d[i + 2] = rep[2];
            }
          }
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } catch {
    // Fallback to untinted sheet if readback restricted
  }

  return c;
}

function getHeadgearSprite(itemId?: number): HTMLImageElement | null {
  if (!itemId) return null;
  const viewId = HEADGEAR_ITEM_TO_VIEW_ID[itemId];
  if (!viewId) return null;
  let img = headgearSpriteImages.get(viewId);
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = `./src/assets/headgears/hg_${viewId}.png`;
    headgearSpriteImages.set(viewId, img);
  }
  if (!img || !img.complete || img.naturalWidth <= 0) return null;
  return img;
}

/**
 * Draws authentic official Gravity RO worn headgear sprites (Lower -> Middle -> Upper)
 * aligned pixel-accurately to the hero's head for both paper-doll previews and live battles!
 */
export function drawEquippedHeadgearsOverlay(
  ctx: CanvasRenderingContext2D,
  params: {
    headTopId?: number;
    headMidId?: number;
    headLowId?: number;
    job: RpgJobClass;
    gender: Gender;
    pose: RpgSpritePose;
    animTime: number;
    drawX: number;
    drawY: number;
    drawCellSize: number;
    useHairStylePreview?: boolean;
  }
): void {
  if (params.pose === 'dead') return;
  const { headTopId, headMidId, headLowId } = params;
  if (!headTopId && !headMidId && !headLowId) return;

  const baseKey = heroBaseKey(params.job, params.gender);
  const offset =
    params.useHairStylePreview && (params.job === 'novice' || params.job === 'high_novice')
      ? params.gender === 'female'
        ? { dx: -3, dy: -8 }
        : { dx: 0, dy: 0 }
      : (JOB_HEADGEAR_OFFSETS[baseKey] ?? { dx: 0, dy: 0 });

  const cellScale = params.drawCellSize / CELL;
  const walkBob = params.pose === 'walk' ? Math.sin(params.animTime * 9.5) * 1.4 * cellScale : 0;
  const castLift = params.pose === 'cast' ? -1.2 * cellScale : 0;
  const hurtTilt = params.pose === 'hurt' ? 1.5 * cellScale : 0;

  const ox = params.drawX + offset.dx * cellScale;
  const oy = params.drawY + offset.dy * cellScale + walkBob + castLift + hurtTilt;

  // Classic RO official layering order: Lower -> Middle -> Upper
  const orderedIds = [headLowId, headMidId, headTopId];
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (const itemId of orderedIds) {
    const img = getHeadgearSprite(itemId);
    if (!img) continue;
    ctx.drawImage(img, 0, 0, CELL, CELL, ox, oy, params.drawCellSize, params.drawCellSize);
  }
  ctx.restore();
}

function getHeroSheet(
  job: RpgJobClass,
  gender: Gender,
  hairColor: HairColorId
): BakedHeroSheet | null {
  preloadRpgAssets();
  const baseKey = heroBaseKey(job, gender);
  const img = rawHeroImages.get(baseKey);
  if (!img || !img.complete || img.naturalWidth <= 0) return null;

  const cacheKey = `${baseKey}_${hairColor}`;
  const cached = tintedHeroSheets.get(cacheKey);
  if (cached) return cached;

  const sheet = tintHairCanvas(img, hairColor, 4, 6);
  const flashSheet = document.createElement('canvas');
  flashSheet.width = sheet.width;
  flashSheet.height = sheet.height;
  const fCtx = flashSheet.getContext('2d')!;
  fCtx.imageSmoothingEnabled = false;
  fCtx.drawImage(sheet, 0, 0);
  fCtx.globalCompositeOperation = 'source-in';
  fCtx.fillStyle = '#ffffff';
  fCtx.fillRect(0, 0, flashSheet.width, flashSheet.height);

  const baked = { sheet, flashSheet };
  tintedHeroSheets.set(cacheKey, baked);
  return baked;
}

/**
 * Draws the genuine extracted official Ragnarok Online weapon & shield sprites
 * anchored snugly to the hero's waist/hand at authentic RO scale, plus the classic
 * silver-white RO piercing thrust / slash flash during attacks.
 */
export function drawEquippedWeaponOverlay(
  ctx: CanvasRenderingContext2D,
  weaponType: WeaponType,
  hasShield: boolean,
  pose: RpgSpritePose,
  attackProgress: number,
  scale: number,
  animTime: number
): void {
  if (pose === 'dead') return;
  preloadRpgAssets();

  const pxScale = (138 / 128) * scale;
  const walkBob = pose === 'walk' ? Math.sin(animTime * 10) * 1.6 * pxScale : 0;
  const idleBob = Math.sin(animTime * 3.5) * 0.5 * pxScale;

  // 1. Official RO Guard Shield on off-hand (held close against torso)
  if (hasShield && weaponType !== 'bow') {
    const shImg = weaponSpriteImages.get('shield');
    if (shImg && shImg.complete && shImg.naturalWidth > 0) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      const sx = -11 * pxScale;
      const sy = (-27 + (pose === 'walk' ? Math.sin(animTime * 10) * 1.4 : 0)) * pxScale;
      const dw = shImg.naturalWidth * pxScale * 0.85;
      const dh = shImg.naturalHeight * pxScale * 0.85;
      ctx.translate(sx, sy);
      ctx.scale(-1, 1);
      ctx.drawImage(shImg, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    }
  }

  if (weaponType === 'unarmed') return;

  const wImg = weaponSpriteImages.get(weaponType);
  if (!wImg || !wImg.complete || wImg.naturalWidth <= 0) return;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Calibrated hand-grip anchors (facing +1 = right, feet at y=0, waist/hand at y=-20..-24)
  // Matches RO reference screenshots: weapon grip tucked in hand, blade extending forward cleanly!
  const config: Record<
    Exclude<WeaponType, 'unarmed'>,
    {
      x: number;
      y: number;
      rot: number;
      flipX: boolean;
      sizeScale: number;
      pivotX: number;
      pivotY: number;
    }
  > = {
    dagger: { x: 8, y: -21, rot: 0.14, flipX: true, sizeScale: 0.78, pivotX: 0.9, pivotY: 0.45 },
    sword: { x: 8, y: -23, rot: 0.28, flipX: true, sizeScale: 0.86, pivotX: 0.9, pivotY: 0.9 },
    mace: { x: 8, y: -23, rot: 0.24, flipX: true, sizeScale: 0.84, pivotX: 0.86, pivotY: 0.9 },
    axe: { x: 8, y: -23, rot: 0.18, flipX: true, sizeScale: 0.84, pivotX: 0.86, pivotY: 0.78 },
    bow: { x: 13, y: -28, rot: 0.04, flipX: false, sizeScale: 0.88, pivotX: 0.45, pivotY: 0.5 },
    rod: { x: 9, y: -26, rot: -0.1, flipX: false, sizeScale: 0.84, pivotX: 0.55, pivotY: 0.65 },
  };

  const cfg = config[weaponType];
  let hx = cfg.x * pxScale;
  let hy = cfg.y * pxScale + walkBob + idleBob;
  let rot = cfg.rot + (pose === 'walk' ? Math.sin(animTime * 10) * 0.1 : 0);

  if (pose === 'attack') {
    if (weaponType === 'bow') {
      const draw = Math.sin(attackProgress * Math.PI);
      hx = (cfg.x + draw * 3.5) * pxScale;
      hy = (cfg.y - 2) * pxScale;
      rot = -0.05 * draw;
    } else if (weaponType === 'dagger') {
      // Classic RO horizontal forward dagger thrust (matching reference screenshot #2!)
      const thrust = Math.sin(attackProgress * Math.PI);
      hx = (cfg.x + 2 + thrust * 10) * pxScale;
      hy = (cfg.y - 1 + thrust * 2) * pxScale;
      rot = 0.08 + thrust * 0.08;
    } else {
      const swing = -0.75 + attackProgress * 1.65;
      hx = (cfg.x + Math.sin(attackProgress * Math.PI) * 5) * pxScale;
      hy = (cfg.y - 3) * pxScale;
      rot = cfg.rot + swing;
    }
  } else if (pose === 'cast') {
    hx = (cfg.x + 2) * pxScale;
    hy = (cfg.y - 6 + Math.sin(animTime * 8) * 1.2) * pxScale;
    rot = cfg.rot - 0.3;
  } else if (pose === 'hurt') {
    hx = (cfg.x - 3) * pxScale;
    hy = (cfg.y + 1.5) * pxScale;
    rot = cfg.rot - 0.32;
  }

  ctx.translate(hx, hy);
  ctx.rotate(rot);

  const dw = wImg.naturalWidth * pxScale * cfg.sizeScale;
  const dh = wImg.naturalHeight * pxScale * cfg.sizeScale;

  // Classic RO piercing silver-white spear/thrust flash on dagger & melee attacks (reference screenshot #2)
  if (pose === 'attack' && weaponType !== 'bow' && attackProgress > 0.22 && attackProgress < 0.82) {
    const flashAlpha = Math.sin(((attackProgress - 0.22) / 0.6) * Math.PI);
    ctx.save();
    ctx.globalAlpha = flashAlpha * 0.9;
    if (weaponType === 'dagger') {
      // Sharp tapered silver-white thrust cone extending from blade tip
      const grad = ctx.createLinearGradient(6 * pxScale, 0, 38 * pxScale, 0);
      grad.addColorStop(0, 'rgba(226, 232, 240, 0.25)');
      grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.95)');
      grad.addColorStop(1, 'rgba(196, 181, 253, 0.9)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(8 * pxScale, -4.5 * pxScale);
      ctx.lineTo(39 * pxScale, 0);
      ctx.lineTo(8 * pxScale, 4.5 * pxScale);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.65)';
      ctx.lineWidth = 1.2 * pxScale;
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 3 * pxScale;
      ctx.beginPath();
      ctx.arc(4 * pxScale, -6 * pxScale, 22 * pxScale, -1.05, 0.45);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (cfg.flipX) {
    ctx.scale(-1, 1);
  }
  // When flipped horizontally, mirror pivotX so the weapon's grip sits right on (0, 0)!
  const drawLeft = cfg.flipX ? -dw * cfg.pivotX : -dw * cfg.pivotX;
  ctx.drawImage(wImg, drawLeft, -dh * cfg.pivotY, dw, dh);

  ctx.restore();
}

export function drawRpgHeroSprite(
  ctx: CanvasRenderingContext2D,
  params: {
    job: RpgJobClass;
    gender: Gender;
    hairColor: HairColorId;
    weaponType: WeaponType;
    hasShield: boolean;
    headTopId?: number;
    headMidId?: number;
    headLowId?: number;
    pose: RpgSpritePose;
    animTime: number;
    poseTimer: number;
    poseDuration: number;
    facing: 1 | -1;
    hitFlash: number;
    sx: number;
    sy: number;
    scale: number;
    hp: number;
    maxHp: number;
    sp: number;
    maxSp: number;
    name: string;
    casting?: { elapsed: number; duration: number; skillName?: string; element?: string } | null;
    buffGlow?: string | null;
  }
): void {
  const { sx, sy, scale, pose } = params;
  const asset = getHeroSheet(params.job, params.gender, params.hairColor);

  ctx.save();

  // Ground shadow
  ctx.fillStyle = 'rgba(15, 23, 15, 0.34)';
  ctx.beginPath();
  ctx.ellipse(
    sx,
    sy + 2 * scale,
    (pose === 'dead' ? 26 : 19) * scale,
    (pose === 'dead' ? 9.5 : 8) * scale,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Subtle Golden Transcendent Halo under feet for Reborn / Transclass heroes!
  if (isTranscendentJob(params.job) && pose !== 'dead') {
    const pulse = 0.72 + Math.sin(params.animTime * 4.5) * 0.22;
    ctx.save();
    ctx.strokeStyle = isTranscendentSecondJob(params.job)
      ? `rgba(254, 240, 138, ${(0.72 * pulse).toFixed(2)})`
      : `rgba(186, 230, 253, ${(0.58 * pulse).toFixed(2)})`;
    ctx.lineWidth = (isTranscendentSecondJob(params.job) ? 2.4 : 1.7) * scale;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 1 * scale, 24 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Buff ring
  if (params.buffGlow && pose !== 'dead') {
    ctx.strokeStyle = params.buffGlow;
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 26 * scale, 11 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Authentic Classic RO Casting Aura Pillar (Back Layer): luminous warm-golden/elemental vertical light column & base mist!
  const castColors = (() => {
    const el = params.casting?.element ?? 'fire';
    if (el === 'water') {
      return {
        core: 'rgba(235, 250, 255, 0.82)',
        mid: 'rgba(125, 211, 252, 0.44)',
        outer: 'rgba(56, 189, 248, 0)',
        ring: 'rgba(186, 230, 253, 0.85)',
      };
    }
    if (el === 'wind') {
      return {
        core: 'rgba(254, 252, 224, 0.82)',
        mid: 'rgba(147, 197, 253, 0.44)',
        outer: 'rgba(96, 165, 250, 0)',
        ring: 'rgba(254, 240, 138, 0.85)',
      };
    }
    if (el === 'ghost') {
      return {
        core: 'rgba(248, 240, 255, 0.8)',
        mid: 'rgba(192, 132, 252, 0.42)',
        outer: 'rgba(168, 85, 247, 0)',
        ring: 'rgba(233, 213, 255, 0.85)',
      };
    }
    if (el === 'holy') {
      return {
        core: 'rgba(255, 254, 240, 0.86)',
        mid: 'rgba(253, 224, 71, 0.46)',
        outer: 'rgba(250, 204, 21, 0)',
        ring: 'rgba(254, 249, 195, 0.9)',
      };
    }
    // Classic RO Golden-Amber Casting Pillar (matching Mage Fire Bolt reference screenshot!)
    return {
      core: 'rgba(255, 250, 220, 0.84)',
      mid: 'rgba(253, 211, 118, 0.48)',
      outer: 'rgba(245, 158, 11, 0)',
      ring: 'rgba(254, 240, 138, 0.88)',
    };
  })();

  if (params.casting && pose !== 'dead') {
    const t = params.animTime;
    const pulse = 0.88 + Math.sin(t * 11) * 0.12;
    const pillarW = 54 * scale * pulse;
    const pillarH = 250 * scale;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1. Tall vertical luminous shaft rising from the caster into the sky
    const hGrad = ctx.createLinearGradient(sx - pillarW * 0.85, sy, sx + pillarW * 0.85, sy);
    hGrad.addColorStop(0, castColors.outer);
    hGrad.addColorStop(0.28, castColors.mid);
    hGrad.addColorStop(0.5, castColors.core);
    hGrad.addColorStop(0.72, castColors.mid);
    hGrad.addColorStop(1, castColors.outer);

    const vFade = ctx.createLinearGradient(sx, sy + 12 * scale, sx, sy - pillarH);
    vFade.addColorStop(0, 'rgba(255, 246, 205, 0.82)');
    vFade.addColorStop(0.22, 'rgba(255, 236, 170, 0.52)');
    vFade.addColorStop(0.65, 'rgba(255, 230, 150, 0.22)');
    vFade.addColorStop(1, 'rgba(255, 230, 150, 0)');

    ctx.fillStyle = hGrad;
    ctx.globalAlpha = 0.62 * pulse;
    ctx.fillRect(sx - pillarW * 0.85, sy - pillarH, pillarW * 1.7, pillarH + 8 * scale);

    ctx.fillStyle = vFade;
    ctx.globalAlpha = 0.72;
    ctx.fillRect(sx - pillarW * 0.56, sy - pillarH, pillarW * 1.12, pillarH + 6 * scale);

    // 2. Billowing warm radiant haze around the caster's feet/base
    const baseGlow = ctx.createRadialGradient(
      sx,
      sy - 14 * scale,
      4 * scale,
      sx,
      sy - 14 * scale,
      54 * scale * pulse
    );
    baseGlow.addColorStop(0, castColors.core);
    baseGlow.addColorStop(0.42, castColors.mid);
    baseGlow.addColorStop(1, castColors.outer);
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = baseGlow;
    ctx.beginPath();
    ctx.ellipse(sx, sy - 10 * scale, 52 * scale * pulse, 28 * scale * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Soft rotating ground cast circle
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = castColors.ring;
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 1 * scale, 34 * scale, 13 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  const drawCellSize = 138 * scale;
  const attackProgress =
    pose === 'attack' && params.poseDuration > 0
      ? Math.max(0, Math.min(0.999, 1 - params.poseTimer / params.poseDuration))
      : 0;

  ctx.save();
  ctx.translate(sx, sy);
  if (pose === 'hurt' && params.hitFlash > 0) {
    ctx.translate(-params.facing * 2.5 * scale, 0);
  }
  if (params.facing === -1) {
    ctx.scale(-1, 1);
  }

  if (asset) {
    const spec = POSE_ROWS[pose] ?? POSE_ROWS.idle;
    let col = 0;
    if (pose === 'dead') {
      col = 0;
    } else if (pose === 'walk') {
      col = safeMod(params.animTime * 9.5, spec.frames);
    } else if (pose === 'attack') {
      col = safeMod(attackProgress * spec.frames, spec.frames);
    } else if (pose === 'cast') {
      col = safeMod((params.casting ? params.casting.elapsed : params.animTime) * 6.5, spec.frames);
    } else if (pose === 'hurt') {
      const p =
        params.poseDuration > 0
          ? Math.max(0, Math.min(0.999, 1 - params.poseTimer / params.poseDuration))
          : 0.5;
      col = safeMod(p * spec.frames, spec.frames);
    } else {
      col = safeMod(params.animTime * 3.5, spec.frames);
    }

    const srcX = col * CELL;
    const srcY = spec.row * CELL;
    const drawX = -drawCellSize / 2;
    const drawY = -drawCellSize * (CELL_FOOT_Y / CELL);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(asset.sheet, srcX, srcY, CELL, CELL, drawX, drawY, drawCellSize, drawCellSize);

    // Draw equipped Upper / Middle / Lower headgears right on the hero's head!
    drawEquippedHeadgearsOverlay(ctx, {
      headTopId: params.headTopId,
      headMidId: params.headMidId,
      headLowId: params.headLowId,
      job: params.job,
      gender: params.gender,
      pose,
      animTime: params.animTime,
      drawX,
      drawY,
      drawCellSize,
    });

    // Draw equipped weapon & shield right on the hero sprite!
    drawEquippedWeaponOverlay(
      ctx,
      params.weaponType,
      params.hasShield,
      pose,
      attackProgress,
      scale,
      params.animTime
    );

    if (params.hitFlash > 0 && pose !== 'dead') {
      ctx.globalAlpha = Math.min(0.68, params.hitFlash * 4.5);
      ctx.drawImage(asset.flashSheet, srcX, srcY, CELL, CELL, drawX, drawY, drawCellSize, drawCellSize);
    }
  } else {
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.ellipse(0, -38 * scale, 16 * scale, 34 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Foreground translucent aura veil & rising light motes while casting (envelops caster naturally!)
  if (params.casting && params.casting.duration > 0 && pose !== 'dead') {
    const t = params.animTime;
    const pct = Math.min(1, params.casting.elapsed / params.casting.duration);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // Soft vertical luminous veil wrapping the front of the caster
    const frontGrad = ctx.createLinearGradient(sx, sy + 6 * scale, sx, sy - 175 * scale);
    frontGrad.addColorStop(0, castColors.mid);
    frontGrad.addColorStop(0.35, 'rgba(255, 246, 200, 0.22)');
    frontGrad.addColorStop(1, 'rgba(255, 246, 200, 0)');
    ctx.fillStyle = frontGrad;
    ctx.fillRect(sx - 24 * scale, sy - 175 * scale, 48 * scale, 180 * scale);

    // Rising vertical shimmer wisps inside the pillar
    for (let i = 0; i < 6; i++) {
      const phase = ((t * 1.7 + i * 0.19) % 1);
      const wx = sx + Math.sin(i * 2.1 + t * 3) * 18 * scale;
      const wy = sy - phase * 155 * scale;
      const wAlpha = Math.sin(phase * Math.PI) * 0.72;
      ctx.globalAlpha = wAlpha;
      ctx.fillStyle = castColors.core;
      ctx.fillRect(wx - 1.5 * scale, wy - 14 * scale, 3 * scale, 22 * scale);
    }
    ctx.restore();

    // Cast Skill Callout + Crisp Classic RO Green Cast Bar directly above head!
    const cw = 62 * scale;
    const ch = 6.5 * scale;
    const cx = sx - cw / 2;
    const cy = sy - 108 * scale;
    if (params.casting.skillName) {
      const label = `${params.casting.skillName} !!`;
      ctx.save();
      ctx.font = `700 ${Math.round(12.5 * scale)}px "Plus Jakarta Sans", sans-serif`;
      const tw = ctx.measureText(label).width;
      const padX = 7 * scale;
      const boxH = 18 * scale;
      const boxY = cy - boxH - 4 * scale;
      ctx.fillStyle = 'rgba(15, 18, 22, 0.72)';
      ctx.fillRect(sx - tw / 2 - padX, boxY, tw + padX * 2, boxH);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, sx, boxY + boxH / 2);
      ctx.restore();
    }
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 1, cy - 1, cw + 2, ch + 2);
    ctx.fillStyle = '#334155';
    ctx.fillRect(cx, cy, cw, ch);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(cx, cy, cw * pct, ch);
  }

  // Under-foot classic RO HP & SP twin mini-bars + Name
  if (pose !== 'dead') {
    const bw = 58 * scale;
    const hpH = 5.5 * scale;
    const spH = 3.5 * scale;
    const bx = sx - bw / 2;
    const by = sy + 10 * scale;
    const hpPct = Math.max(0, Math.min(1, params.hp / Math.max(1, params.maxHp)));
    const spPct = Math.max(0, Math.min(1, params.sp / Math.max(1, params.maxSp)));

    ctx.fillStyle = '#111827';
    ctx.fillRect(bx - 1, by - 1, bw + 2, hpH + spH + 3);
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(bx, by, bw, hpH);
    ctx.fillStyle = hpPct > 0.25 ? '#22c55e' : '#ef4444';
    ctx.fillRect(bx, by, bw * hpPct, hpH);
    ctx.fillStyle = '#172554';
    ctx.fillRect(bx, by + hpH + 1, bw, spH);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(bx, by + hpH + 1, bw * spPct, spH);

    ctx.font = `700 ${Math.round(12 * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = 'rgba(12, 10, 9, 0.92)';
    ctx.strokeText(params.name, sx, by + hpH + spH + 14 * scale);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText(params.name, sx, by + hpH + spH + 14 * scale);
  }

  ctx.restore();
}

export function drawRpgMonsterSprite(
  ctx: CanvasRenderingContext2D,
  params: {
    mobId: number;
    name: string;
    hp: number;
    maxHp: number;
    alive: boolean;
    deathElapsed?: number;
    pose: 'idle' | 'walk' | 'attack' | 'hurt' | 'dead';
    animTime: number;
    hitFlash: number;
    facing: 1 | -1;
    sx: number;
    sy: number;
    scale: number;
    poisoned?: boolean;
    stunned?: boolean;
    isEliteOrMvp?: boolean;
    isMvp?: boolean;
  }
): void {
  preloadRpgAssets();
  const sheet = mobSheets.get(params.mobId);
  const { sx, sy, scale } = params;
  const deathElapsed = params.deathElapsed ?? 0;

  // Completely gone once death spirit ascent finishes!
  if (!params.alive && deathElapsed >= 0.98) {
    return;
  }

  ctx.save();

  // Ground shadow (fades out cleanly as monster dies; wider for massive Golems & MVPs)
  const isMassiveMob =
    params.mobId === 1040 ||
    params.mobId === 1278 ||
    params.mobId === 1366 ||
    params.mobId === 1065 ||
    params.mobId === 1086 ||
    params.mobId === 1190;
  const shadowAlpha = params.alive ? 0.34 : Math.max(0, 0.34 * (1 - deathElapsed / 0.52));
  if (shadowAlpha > 0.01) {
    ctx.fillStyle = `rgba(15, 23, 15, ${shadowAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(
      sx,
      sy + 2 * scale,
      (isMassiveMob ? 24 : 14.5) * scale,
      (isMassiveMob ? 9 : 6) * scale,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  const fps = params.mobId === 1063 ? 11 : params.mobId === 1008 ? 6 : 6.5;
  let baseScale = 1.12;
  if (sheet && sheet.img.complete && sheet.img.naturalWidth > 0) {
    if (params.mobId === 1040) {
      // Golem (Large stone colossus — towers over heroes!)
      baseScale = 116 / sheet.cellH;
    } else if (params.mobId === 1278) {
      // Stalactic Golem (Massive cave colossus)
      baseScale = 128 / sheet.cellH;
    } else if (params.mobId === 1366) {
      // Lava Golem (Massive magma colossus)
      baseScale = 122 / sheet.cellH;
    } else if (params.mobId === 1190) {
      // Orc Lord (Large MVP)
      baseScale = 118 / sheet.cellH;
    } else if (params.mobId === 1065) {
      // Strouf (Large tall sea-lord of Byalan F5)
      baseScale = 104 / sheet.cellH;
    } else if (params.mobId === 1264) {
      // Merman (Tall Byalan warrior)
      baseScale = 90 / sheet.cellH;
    } else if (params.mobId === 1308) {
      // Panzer Goblin (Tall armored goblin)
      baseScale = 92 / sheet.cellH;
    } else if (params.mobId === 1280) {
      // Goblin Steamrider (Large jetpack goblin)
      baseScale = 86 / sheet.cellH;
    } else if (params.mobId === 1059) {
      // Mistress (MVP Bee Queen)
      baseScale = 78 / sheet.cellH;
    } else if (params.mobId === 1215) {
      // Stem Worm (Tall Mjolnir worm)
      baseScale = 82 / sheet.cellH;
    } else if (params.mobId === 1213) {
      // High Orc (Large fierce orc)
      baseScale = 98 / sheet.cellH;
    } else if (params.mobId === 1189) {
      // Orc Archer (Tall humanoid orc archer)
      baseScale = 94 / sheet.cellH;
    } else if (params.mobId === 1023) {
      // Orc Warrior (Medium humanoid orc)
      baseScale = 84 / sheet.cellH;
    } else if (params.mobId === 1273) {
      // Orc Lady (Medium humanoid orc)
      baseScale = 82 / sheet.cellH;
    } else if (params.mobId === 1152 || params.mobId === 1153) {
      // Orc Skeleton & Orc Zombie (Medium humanoid undead)
      baseScale = 78 / sheet.cellH;
    } else if (params.mobId === 1052) {
      // Rocker: slightly larger/taller than player character (~104px vs ~86px hero)
      baseScale = 104 / sheet.cellH;
    } else if (params.mobId === 1088) {
      // Vocal (Rocker Mini-Boss): slightly larger than Rocker
      baseScale = 114 / sheet.cellH;
    } else if (params.mobId === 1031) {
      // Poporing: slightly smaller than default slime scale
      baseScale = 0.88;
    } else if (params.mobId === 1118) {
      // Flora (Large carnivorous plant)
      baseScale = 86 / sheet.cellH;
    } else if (params.mobId === 1155) {
      // Petite (Medium flying dragon)
      baseScale = 78 / sheet.cellH;
    } else if (params.mobId === 1139) {
      // Mantis (Medium praying mantis)
      baseScale = 74 / sheet.cellH;
    } else if (params.mobId === 1100) {
      // Argos (Large spider)
      baseScale = 64 / sheet.cellH;
    } else if (params.mobId === 1086) {
      // Golden Thief Bug (Large MVP Boss!)
      baseScale = 86 / sheet.cellH;
    } else if (params.mobId === 1014 || params.mobId === 1077) {
      // Spore & Poison Spore (Medium mushrooms)
      baseScale = 56 / sheet.cellH;
    } else {
      const maxTargetH = 52;
      baseScale = sheet.cellH > maxTargetH ? maxTargetH / sheet.cellH : 1.12;
    }
  }
  const drawScale = baseScale * scale;
  const flip = params.facing === 1 ? -1 : 1;

  // 1. Main Monster Body (smoothly fades & flattens on death!)
  const bodyAlpha = params.alive ? 1 : Math.max(0, 1 - deathElapsed / 0.55);
  if (bodyAlpha > 0.01) {
    ctx.save();
    ctx.translate(sx, sy);

    let hopY = 0;
    let lungeX = 0;
    let scaleX = 1;
    let scaleY = 1;

    if (!params.alive) {
      const dtNorm = Math.min(1, deathElapsed / 0.55);
      ctx.globalAlpha = bodyAlpha * 0.9;
      scaleY = 1 - dtNorm * 0.38;
      scaleX = 1 + dtNorm * 0.14;
    } else if (params.pose === 'walk') {
      hopY = -Math.abs(Math.sin(params.animTime * 9)) * 7 * scale;
    } else if (params.pose === 'attack') {
      lungeX = params.facing * 9 * scale;
      hopY = -4 * scale;
      scaleX = 1.12;
      scaleY = 0.92;
    } else if (params.pose === 'hurt') {
      lungeX = -params.facing * 6 * scale;
      scaleX = 0.9;
      scaleY = 1.1;
    }

    ctx.translate(lungeX, hopY);
    // Most RMS mob GIFs naturally face left (-1)
    ctx.scale(flip * scaleX, scaleY);

    if (sheet && sheet.img.complete && sheet.img.naturalWidth > 0) {
      const frame = params.alive ? safeMod(params.animTime * fps, sheet.frames) : 0;
      const dw = sheet.cellW * drawScale;
      const dh = sheet.cellH * drawScale;

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        sheet.img,
        frame * sheet.cellW,
        0,
        sheet.cellW,
        sheet.cellH,
        -dw / 2,
        -dh + 4 * scale,
        dw,
        dh
      );

      if (params.hitFlash > 0 && params.alive) {
        ctx.globalAlpha = Math.min(0.75, params.hitFlash * 4.8);
        ctx.drawImage(
          sheet.flash,
          frame * sheet.cellW,
          0,
          sheet.cellW,
          sheet.cellH,
          -dw / 2,
          -dh + 4 * scale,
          dw,
          dh
        );
      }
    } else {
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.ellipse(0, -18 * scale, 18 * scale, 15 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // 2. Classic RO Monster Death Spirit / Soul Ascending & Dissolving (matching RO original!)
  if (!params.alive && deathElapsed < 0.98) {
    const t = Math.min(1, deathElapsed / 0.95);
    const spiritAlpha =
      t < 0.14 ? (t / 0.14) * 0.72 : Math.max(0, (1 - (t - 0.14) / 0.86) * 0.72);
    const riseY = -t * 58 * scale;
    const swayX = Math.sin(t * Math.PI * 2.1) * 5.5 * scale;

    ctx.save();
    ctx.translate(sx + swayX, sy + riseY);

    // Wispy translucent pale-mist soul trail puffs rising off the defeated monster
    const mistPuffs = [
      { ox: 0, oy: -18 * scale, r: (24 + t * 18) * scale, a: spiritAlpha * 0.58 },
      { ox: -7 * scale, oy: -8 * scale, r: (16 + t * 14) * scale, a: spiritAlpha * 0.42 },
      { ox: 6 * scale, oy: -28 * scale, r: (14 + t * 12) * scale, a: spiritAlpha * 0.38 },
    ];
    for (const p of mistPuffs) {
      const grad = ctx.createRadialGradient(p.ox, p.oy, p.r * 0.1, p.ox, p.oy, p.r);
      grad.addColorStop(0, `rgba(242, 248, 255, ${p.a.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(210, 224, 232, ${(p.a * 0.45).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(200, 215, 225, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.ox, p.oy, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Translucent ghostly silhouette echo of the monster itself rising upward!
    if (sheet && sheet.img.complete && sheet.img.naturalWidth > 0) {
      const dw = sheet.cellW * drawScale;
      const dh = sheet.cellH * drawScale;
      ctx.save();
      ctx.globalAlpha = spiritAlpha * 0.62;
      ctx.scale(flip * (0.98 - t * 0.12), 1.04 + t * 0.28);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        sheet.flash,
        0,
        0,
        sheet.cellW,
        sheet.cellH,
        -dw / 2,
        -dh + 2 * scale,
        dw,
        dh
      );
      ctx.restore();
    }

    ctx.restore();
  }

  if (params.alive) {
    if (params.poisoned) {
      ctx.fillStyle = 'rgba(192, 132, 252, 0.85)';
      ctx.beginPath();
      ctx.arc(sx + Math.sin(params.animTime * 5) * 14 * scale, sy - 42 * scale, 3 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    if (params.stunned) {
      for (let i = 0; i < 3; i++) {
        const a = params.animTime * 6 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(sx + Math.cos(a) * 14 * scale, sy - 56 * scale + Math.sin(a) * 4 * scale, 3 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Monster HP bar
    const bw = (params.isEliteOrMvp ? 54 : 44) * scale;
    const bh = (params.isEliteOrMvp ? 5.5 : 4.5) * scale;
    const bx = sx - bw / 2;
    const by = sy + 7 * scale;
    const pct = Math.max(0, Math.min(1, params.hp / Math.max(1, params.maxHp)));

    ctx.fillStyle = params.isEliteOrMvp ? '#dc2626' : '#111827';
    ctx.fillRect(bx - 1.5, by - 1.5, bw + 3, bh + 3);
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = params.isEliteOrMvp ? '#ff2424' : pct > 0.3 ? '#ef4444' : '#f97316';
    ctx.fillRect(bx, by, bw * pct, bh);

    const displayName = params.isMvp
      ? `[MVP] ${params.name}`
      : params.isEliteOrMvp
        ? `[ELITE] ${params.name}`
        : params.name;

    ctx.save();
    ctx.font = `${params.isEliteOrMvp ? 800 : 700} ${Math.round((params.isEliteOrMvp ? 12.5 : 11) * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = params.isEliteOrMvp ? 3.8 : 3;
    ctx.strokeStyle = 'rgba(12, 10, 9, 0.96)';
    if (params.isEliteOrMvp) {
      ctx.shadowColor = 'rgba(255, 24, 24, 0.85)';
      ctx.shadowBlur = 7 * scale;
    }
    ctx.strokeText(displayName, sx, by + bh + 13 * scale);
    ctx.fillStyle = params.isEliteOrMvp ? '#ff2424' : '#fecaca';
    ctx.fillText(displayName, sx, by + bh + 13 * scale);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws a standalone character preview (for Character Creation, Character Select, and Equipment window)
 */
export function drawHeroPreviewOnCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: {
    job: RpgJobClass;
    gender: Gender;
    hairStyle: number;
    hairColor: HairColorId;
    weaponType?: WeaponType;
    hasShield?: boolean;
    headTopId?: number;
    headMidId?: number;
    headLowId?: number;
    useHairStylePreview?: boolean;
  }
): void {
  preloadRpgAssets();
  ctx.clearRect(0, 0, w, h);

  const size = Math.min(w, h) * 1.15;
  const drawX = (w - size) / 2;
  const drawY = (h - size) / 2 + 8;

  if (params.useHairStylePreview && (params.job === 'novice' || params.job === 'high_novice')) {
    const gTag = params.gender === 'male' ? 'm' : 'f';
    const img = hairPreviewImages.get(gTag);
    if (img && img.complete && img.naturalWidth > 0) {
      const cacheKey = `${gTag}_${params.hairColor}`;
      let tinted = tintedHairPreviewSheets.get(cacheKey);
      if (!tinted) {
        tinted = tintHairCanvas(img, params.hairColor, 6, 1, gTag === 'f' ? 46 : 52);
        tintedHairPreviewSheets.set(cacheKey, tinted);
      }
      const col = safeMod(params.hairStyle, 6);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tinted, col * CELL, 0, CELL, CELL, drawX, drawY, size, size);
      drawEquippedHeadgearsOverlay(ctx, {
        headTopId: params.headTopId,
        headMidId: params.headMidId,
        headLowId: params.headLowId,
        job: params.job,
        gender: params.gender,
        pose: 'idle',
        animTime: 0,
        drawX,
        drawY,
        drawCellSize: size,
        useHairStylePreview: true,
      });
      ctx.restore();
      return;
    }
  }

  const asset = getHeroSheet(params.job, params.gender, params.hairColor);
  if (!asset) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(asset.sheet, 0, 0, CELL, CELL, drawX, drawY, size, size);

  drawEquippedHeadgearsOverlay(ctx, {
    headTopId: params.headTopId,
    headMidId: params.headMidId,
    headLowId: params.headLowId,
    job: params.job,
    gender: params.gender,
    pose: 'idle',
    animTime: 0,
    drawX,
    drawY,
    drawCellSize: size,
  });

  if (params.weaponType || params.hasShield) {
    ctx.translate(w / 2, drawY + size * (CELL_FOOT_Y / CELL));
    drawEquippedWeaponOverlay(
      ctx,
      params.weaponType ?? 'unarmed',
      Boolean(params.hasShield),
      'idle',
      0,
      size / 138,
      0
    );
  }
  ctx.restore();
}
