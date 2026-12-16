import { ITEMS_DB, MAPS_DB, MONSTERS_DB, WORLD_MAP_URL, getBaseFirstJob, isTranscendentJob, isTranscendentSecondJob } from './database';
import { drawRoComposedHero, preloadRoHeroBinaryAssets } from './roFormats/roCharacterRenderer';
import {
  drawRoOfficialCastCylinder,
  drawRoOfficialEffectTex,
  drawRoOfficialRing,
  drawRoParticle2Frame,
} from './roFormats/roEffectSprites';
import {
  HeroActMotion,
  classifyMonsterArchetype,
  drawRoCastingCircle,
  drawRoEntityBars,
  drawRoMvpAura,
  drawRoTranscendentAura,
  drawRoWeaponSlashTrail,
  getHeroActMotion,
  getMonsterActMotion,
  getRoElementPalette,
  getRoHandAnchors,
} from './roSpriteAnim';
import { Gender, HairColorId, PlayerCharacter, RoElement, RpgJobClass, WeaponType } from './types';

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
const loadingMobIds = new Set<number>();
const weaponSpriteImages = new Map<string, HTMLImageElement>();
const headgearSpriteImages = new Map<number, HTMLImageElement>();
let sharedAssetsRequested = false;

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

function ensureHeroRawImage(job: RpgJobClass, gender: Gender): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  const key = heroBaseKey(job, gender);
  const existing = rawHeroImages.get(key);
  if (existing) return existing;
  const img = new Image();
  img.referrerPolicy = 'no-referrer';
  img.decoding = 'async';
  img.src = `./src/assets/sprites/rpg/sheet_${key}.png`;
  rawHeroImages.set(key, img);
  return img;
}

export function ensureMobSheet(mobId: number): BakedMobSheet | null {
  const existing = mobSheets.get(mobId);
  if (existing) return existing;
  if (typeof Image === 'undefined' || loadingMobIds.has(mobId)) return null;
  const mob = MONSTERS_DB[mobId];
  if (!mob) return null;

  loadingMobIds.add(mobId);
  const img = new Image();
  img.referrerPolicy = 'no-referrer';
  img.decoding = 'async';
  img.onload = () => {
    loadingMobIds.delete(mobId);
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
  img.onerror = () => {
    loadingMobIds.delete(mobId);
  };
  img.src = mob.sheetUrl;
  return null;
}

/**
 * Lightweight shared asset preloader (only 2 hair sheets + 7 weapon sprites).
 * Hero class sheets and monster sheets are now loaded strictly on-demand to keep mobile startup smooth!
 */
export function preloadRpgAssets(): void {
  if (typeof Image === 'undefined' || sharedAssetsRequested) return;
  sharedAssetsRequested = true;

  for (const g of ['m', 'f']) {
    if (!hairPreviewImages.has(g)) {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.decoding = 'async';
      img.src = `./src/assets/sprites/rpg/hairs_novice_${g}.png`;
      hairPreviewImages.set(g, img);
    }
  }

  for (const wKey of ['dagger', 'sword', 'bow', 'rod', 'axe', 'mace', 'shield']) {
    if (!weaponSpriteImages.has(wKey)) {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.decoding = 'async';
      img.src = `./src/assets/weapons/${wKey}.png`;
      weaponSpriteImages.set(wKey, img);
    }
  }
}

function loadImageWithPromise(url: string, timeoutMs = 1800): Promise<void> {
  if (typeof Image === 'undefined' || !url) return Promise.resolve();
  return new Promise<void>((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(done, timeoutMs);
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    img.onload = done;
    img.onerror = done;
    img.src = url;
    if (img.complete) done();
  });
}

/**
 * Targeted startup preloader driven by the Initial Loading Screen.
 * Preloads ONLY essential first-paint assets (World Map, active party sprites,
 * current map minimap + monsters) with progress reporting and a hard mobile-safe timeout.
 */
export async function preloadInitialGameAssets(params: {
  characters: PlayerCharacter[];
  currentMapId: string;
  onProgress?: (pct: number, stage: string) => void;
}): Promise<void> {
  const { characters, currentMapId, onProgress } = params;
  preloadRpgAssets();

  const tasks: { label: string; run: () => Promise<void> }[] = [
    {
      label: 'Carregando mapa de Rune-Midgarts...',
      run: () => loadImageWithPromise(WORLD_MAP_URL, 2000),
    },
  ];

  // Current map minimap + immediate monsters (max 6)
  const curMap = MAPS_DB[currentMapId];
  if (curMap?.minimapUrl) {
    tasks.push({
      label: `Carregando ${curMap.name}...`,
      run: () => loadImageWithPromise(curMap.minimapUrl, 1200),
    });
  }

  // Active account characters (up to 4)
  const sampleChars = characters.slice(0, 4);
  for (const ch of sampleChars) {
    const wType = ch.equipment.weapon ? (ITEMS_DB[ch.equipment.weapon]?.weaponType ?? 'unarmed') : 'unarmed';
    const hasShield = Boolean(ch.equipment.shield);
    tasks.push({
      label: `Preparando ${ch.name}...`,
      run: async () => {
        ensureHeroRawImage(ch.job, ch.gender);
        preloadRoHeroBinaryAssets(ch.job, ch.gender, ch.hairStyle, ch.hairColor, wType, hasShield);
        await loadImageWithPromise(`./src/assets/sprites/rpg/sheet_${heroBaseKey(ch.job, ch.gender)}.png`, 1000);
      },
    });
  }

  // Trigger lazy preload for current map's monsters (non-blocking warm cache, capped to 6)
  if (curMap && !curMap.isTown) {
    const mobIds = curMap.spawns.slice(0, 6).map((s) => s.mobId);
    for (const mid of mobIds) {
      ensureMobSheet(mid);
    }
  }

  const total = Math.max(1, tasks.length);
  let completed = 0;
  onProgress?.(12, tasks[0]?.label ?? 'Carregando recursos...');

  const allPromise = Promise.all(
    tasks.map((task) =>
      task.run().finally(() => {
        completed += 1;
        const pct = Math.min(98, Math.round(12 + (completed / total) * 86));
        onProgress?.(pct, completed >= total ? 'Tudo pronto!' : task.label);
      })
    )
  ).then(() => undefined);

  // Hard ceiling so slow/offline connections never block entry
  await Promise.race([
    allPromise,
    new Promise<void>((resolve) => window.setTimeout(resolve, 2400)),
  ]);

  onProgress?.(100, 'Tudo pronto!');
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
    actMotion?: HeroActMotion;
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
  const act = params.actMotion;
  const dynDx = act ? act.headDx * cellScale : 0;
  const dynDy = act
    ? act.headDy * cellScale
    : (params.pose === 'walk' ? Math.sin(params.animTime * 9.5) * 1.4 * cellScale : 0) +
      (params.pose === 'cast' ? -1.2 * cellScale : 0) +
      (params.pose === 'hurt' ? 1.5 * cellScale : 0);
  const headTilt = act ? act.headTilt : 0;

  const ox = Math.round(params.drawX + offset.dx * cellScale + dynDx);
  const oy = Math.round(params.drawY + offset.dy * cellScale + dynDy);

  // Classic RO official layering order: Lower -> Middle -> Upper
  const orderedIds = [headLowId, headMidId, headTopId];
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (Math.abs(headTilt) > 0.005) {
    const pivotX = ox + params.drawCellSize * 0.52;
    const pivotY = oy + params.drawCellSize * 0.36;
    ctx.translate(pivotX, pivotY);
    ctx.rotate(headTilt);
    ctx.translate(-pivotX, -pivotY);
  }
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
  const img = ensureHeroRawImage(job, gender);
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
  animTime: number,
  options?: {
    pass?: 'behind' | 'front' | 'all';
    actMotion?: HeroActMotion;
    elementEndow?: RoElement;
    job?: RpgJobClass;
    gender?: Gender;
    frameCol?: number;
  }
): void {
  if (pose === 'dead') return;
  preloadRpgAssets();

  const pass = options?.pass ?? 'all';
  const act = options?.actMotion;
  const pxScale = (138 / 128) * scale;
  const anchors = getRoHandAnchors(
    options?.job,
    options?.gender,
    pose,
    options?.frameCol ?? 0,
    weaponType
  );

  // 1. Official RO Guard Shield strapped snugly onto the character's off-hand forearm
  if (hasShield && weaponType !== 'bow') {
    const shieldBehind = anchors.sBehind || (act ? act.shield.behindBody : false);
    const drawShieldNow =
      pass === 'all' || (pass === 'behind' && shieldBehind) || (pass === 'front' && !shieldBehind);
    if (drawShieldNow) {
      const shImg = weaponSpriteImages.get('shield');
      if (shImg && shImg.complete && shImg.naturalWidth > 0) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        const sx = (anchors.sx + (act ? act.shield.dx : 0)) * pxScale;
        const sy = (anchors.sy + (act ? act.shield.dy : 0)) * pxScale;
        const dw = shImg.naturalWidth * pxScale * 0.72;
        const dh = shImg.naturalHeight * pxScale * 0.72;
        ctx.translate(Math.round(sx), Math.round(sy));
        if (act && Math.abs(act.shield.rot) > 0.004) {
          ctx.rotate(act.shield.rot);
        }
        // Official RO Guard shield faces front-right cleanly on the character's left forearm
        ctx.drawImage(shImg, -dw * 0.48, -dh * 0.52, dw, dh);
        ctx.restore();
      }
    }
  }

  if (weaponType === 'unarmed') return;

  const weaponBehind = anchors.wBehind || (act ? act.weapon.behindBody : false);
  const drawWeaponNow =
    pass === 'all' || (pass === 'behind' && weaponBehind) || (pass === 'front' && !weaponBehind);
  if (!drawWeaponNow) return;

  const wImg = weaponSpriteImages.get(weaponType);
  if (!wImg || !wImg.complete || wImg.naturalWidth <= 0) return;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Visually verified grip pixel coordinates on each official RO weapon PNG:
  // - sword/mace/axe/dagger: hilt/gauntlet at bottom-right -> flipX:false welds hilt INSIDE right fist (left side of sprite)!
  // - rod: transparent hand cutout at (0.67, 0.69) -> flipX:true welds staff onto forward hand with ornate head forward-up!
  // - bow: convex stave curves right toward enemy -> flipX:false welds grip at (0.54, 0.56) right onto bow-hand!
  const config: Record<
    Exclude<WeaponType, 'unarmed'>,
    {
      nudgeX: number;
      nudgeY: number;
      rot: number;
      flipX: boolean;
      sizeScale: number;
      pivotX: number;
      pivotY: number;
    }
  > = {
    dagger: { nudgeX: 0, nudgeY: 0, rot: -0.2, flipX: false, sizeScale: 0.84, pivotX: 0.85, pivotY: 0.56 },
    sword: { nudgeX: 0, nudgeY: 0, rot: 0.05, flipX: false, sizeScale: 0.92, pivotX: 0.88, pivotY: 0.9 },
    mace: { nudgeX: 0, nudgeY: 0, rot: 0.05, flipX: false, sizeScale: 0.88, pivotX: 0.86, pivotY: 0.88 },
    axe: { nudgeX: 0, nudgeY: 0, rot: 0.08, flipX: false, sizeScale: 0.9, pivotX: 0.84, pivotY: 0.78 },
    bow: { nudgeX: 0, nudgeY: 0, rot: 0.03, flipX: false, sizeScale: 0.88, pivotX: 0.54, pivotY: 0.56 },
    rod: { nudgeX: 0, nudgeY: 0, rot: -0.08, flipX: true, sizeScale: 0.92, pivotX: 0.67, pivotY: 0.69 },
  };

  const cfg = config[weaponType];
  let hx = (anchors.wx + cfg.nudgeX) * pxScale;
  let hy = (anchors.wy + cfg.nudgeY) * pxScale;
  let rot = cfg.rot;
  const wScale = act ? act.weapon.scale : 1;

  if (act) {
    hx += act.weapon.dx * pxScale;
    hy += act.weapon.dy * pxScale;
    rot += act.weapon.rot;
  } else if (pose === 'walk') {
    rot += Math.sin(animTime * 9.5) * 0.12;
  } else if (pose === 'attack') {
    if (weaponType === 'bow') {
      rot += -0.05 * Math.sin(attackProgress * Math.PI);
    } else if (weaponType === 'dagger') {
      rot += attackProgress * 2.8;
    } else if (weaponType === 'rod') {
      rot += -0.25 + attackProgress * 0.7;
    } else {
      rot += -0.35 + attackProgress * 2.3;
    }
  } else if (pose === 'cast') {
    rot -= 0.18;
  } else if (pose === 'hurt') {
    rot -= 0.25;
  }

  ctx.translate(Math.round(hx), Math.round(hy));
  ctx.rotate(rot);

  const dw = wImg.naturalWidth * pxScale * cfg.sizeScale * wScale;
  const dh = wImg.naturalHeight * pxScale * cfg.sizeScale * wScale;

  // Elemental Endow aura shimmer around blade/staff tip when endowed
  if (options?.elementEndow && options.elementEndow !== 'neutral') {
    const pal = getRoElementPalette(options.elementEndow);
    const glint = 0.45 + Math.sin(animTime * 11) * 0.25;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = glint * 0.55;
    const tipX = cfg.flipX ? dw * 0.55 : weaponType === 'bow' ? dw * 0.3 : -dw * 0.52;
    const tipY = -dh * 0.46;
    const glow = ctx.createRadialGradient(tipX, tipY, 1, tipX, tipY, Math.max(dw, dh) * 0.56);
    glow.addColorStop(0, pal.bright);
    glow.addColorStop(0.5, pal.primary);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(tipX, tipY, Math.max(dw, dh) * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Crisp RO bowstring tension line while Archer/Hunter draws an arrow
  if (weaponType === 'bow') {
    const drawPull = pose === 'attack' ? Math.sin(Math.min(1, attackProgress * 1.25) * Math.PI) : 0;
    const topX = dw * (0.76 - cfg.pivotX);
    const topY = -dh * cfg.pivotY + 2 * pxScale;
    const botX = dw * (0.28 - cfg.pivotX);
    const botY = dh * (1 - cfg.pivotY) - 2 * pxScale;
    const pullX = (topX + botX) * 0.5 - (3.5 + drawPull * 7.5) * pxScale;
    const pullY = (topY + botY) * 0.5;
    ctx.save();
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.72)';
    ctx.lineWidth = Math.max(1, 1.15 * pxScale);
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(pullX, pullY);
    ctx.lineTo(botX, botY);
    ctx.stroke();
    if (drawPull > 0.15) {
      // Nocked wooden arrow gleaming ready to fire
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = Math.max(1.2, 1.5 * pxScale);
      ctx.beginPath();
      ctx.moveTo(pullX, pullY);
      ctx.lineTo(pullX + 18 * pxScale, pullY);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Classic RO piercing dagger thrust gleam attached directly to weapon frame
  if (pose === 'attack' && weaponType === 'dagger' && attackProgress > 0.24 && attackProgress < 0.78) {
    const flashAlpha = Math.sin(((attackProgress - 0.24) / 0.54) * Math.PI);
    const pal =
      options?.elementEndow && options.elementEndow !== 'neutral'
        ? getRoElementPalette(options.elementEndow)
        : { primary: 'rgba(196, 181, 253, 0.9)', bright: 'rgba(255, 255, 255, 0.96)', glow: '', dark: '' };
    ctx.save();
    ctx.globalAlpha = flashAlpha * 0.92;
    const grad = ctx.createLinearGradient(4 * pxScale, 0, 36 * pxScale, 0);
    grad.addColorStop(0, 'rgba(226, 232, 240, 0.18)');
    grad.addColorStop(0.55, pal.bright);
    grad.addColorStop(1, pal.primary);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(6 * pxScale, -4 * pxScale);
    ctx.lineTo(37 * pxScale, 0);
    ctx.lineTo(6 * pxScale, 4 * pxScale);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (cfg.flipX) {
    ctx.scale(-1, 1);
  }
  ctx.drawImage(wImg, -dw * cfg.pivotX, -dh * cfg.pivotY, dw, dh);

  ctx.restore();
}

export function drawRpgHeroSprite(
  ctx: CanvasRenderingContext2D,
  params: {
    job: RpgJobClass;
    gender: Gender;
    hairStyle?: number;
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
    trailHp?: number;
    sp: number;
    maxSp: number;
    name: string;
    casting?: { elapsed: number; duration: number; skillName?: string; element?: string } | null;
    buffGlow?: string | null;
    elementEndow?: RoElement;
    afterimageAlpha?: number;
    baseLevel?: number;
    hasSight?: boolean;
  }
): void {
  const { scale, pose } = params;
  const sx = Math.round(params.sx);
  const sy = Math.round(params.sy);
  const asset = getHeroSheet(params.job, params.gender, params.hairColor);

  const poseProgress =
    params.poseDuration > 0
      ? Math.max(0, Math.min(0.999, 1 - params.poseTimer / params.poseDuration))
      : 0;
  const attackProgress = pose === 'attack' ? poseProgress : 0;

  // Resolve exact sheet frame index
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
    col = safeMod(poseProgress * spec.frames, spec.frames);
  } else {
    col = safeMod(params.animTime * 2.6, spec.frames);
  }

  const act = getHeroActMotion(pose, col, poseProgress, params.animTime, params.weaponType);

  ctx.save();

  // Soft two-tier ground contact shadow (reacts to stride bob & lunge like roBrowser)
  const shScale = act.shadowScale;
  const shRx = (pose === 'dead' ? 27 : 20) * scale * shScale;
  const shRy = (pose === 'dead' ? 10 : 7.8) * scale * shScale;
  const shadowGrad = ctx.createRadialGradient(sx, sy + 2 * scale, shRx * 0.15, sx, sy + 2 * scale, shRx);
  shadowGrad.addColorStop(0, 'rgba(10, 14, 12, 0.48)');
  shadowGrad.addColorStop(0.65, 'rgba(10, 14, 12, 0.24)');
  shadowGrad.addColorStop(1, 'rgba(10, 14, 12, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(sx, sy + 2 * scale, shRx, shRy, 0, 0, Math.PI * 2);
  ctx.fill();

  // Upgraded Classic RO Lv99 / Transcendent swirling aura under feet
  if ((isTranscendentJob(params.job) || (params.baseLevel ?? 1) >= 99) && pose !== 'dead') {
    drawRoTranscendentAura(
      ctx,
      sx,
      sy + 1 * scale,
      params.animTime,
      scale * (isTranscendentSecondJob(params.job) ? 1.04 : 0.9),
      isTranscendentSecondJob(params.job) ? 'transcendent' : 'lv99'
    );
  }

  // Buff ring with subtle pulse
  if (params.buffGlow && pose !== 'dead') {
    const buffPulse = 0.72 + Math.sin(params.animTime * 6) * 0.28;
    ctx.save();
    ctx.strokeStyle = params.buffGlow;
    ctx.globalAlpha = buffPulse;
    ctx.lineWidth = 2.1 * scale;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 26 * scale, 10.5 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Helper to draw authentic Classic RO Mage Sight orbiting fireball (back & front depth passes!)
  const drawSightOrbPass = (pass: 'back' | 'front') => {
    if (!params.hasSight || pose === 'dead') return;
    const t = params.animTime;
    const baseAngle = t * 4.2;
    const rx = 31 * scale;
    const ry = 10.5 * scale;
    const centerY = sy - 35 * scale;

    // 4 trailing fiery embers + main blazing Sight orb
    for (let k = 4; k >= 0; k--) {
      const ang = baseAngle - k * 0.28;
      const sinA = Math.sin(ang);
      const isFront = sinA >= 0;
      if ((pass === 'front' && !isFront) || (pass === 'back' && isFront)) continue;

      const ox = sx + Math.cos(ang) * rx;
      const oy = centerY + sinA * ry - Math.sin(t * 9 + k) * 1.8 * scale;
      const depthScale = 0.82 + (sinA + 1) * 0.14;
      const trailFade = k === 0 ? 1 : 0.72 - k * 0.14;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glowR = (k === 0 ? 20 : 12 - k * 1.6) * scale * depthScale;
      const grad = ctx.createRadialGradient(ox, oy, glowR * 0.1, ox, oy, glowR);
      grad.addColorStop(0, `rgba(255, 252, 224, ${(0.95 * trailFade).toFixed(3)})`);
      grad.addColorStop(0.38, `rgba(251, 146, 60, ${(0.78 * trailFade).toFixed(3)})`);
      grad.addColorStop(0.75, `rgba(239, 68, 68, ${(0.36 * trailFade).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ox, oy, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (k === 0) {
        const fireSz = 30 * scale * depthScale;
        drawRoOfficialEffectTex(ctx, 'fire.bmp', ox, oy - 3 * scale, fireSz, fireSz, t * 2.2, 0.96, true);
        const starSz = 22 * scale * depthScale;
        drawRoOfficialEffectTex(ctx, 'star01.bmp', ox, oy, starSz, starSz, -t * 3.4, 0.85, true, '#fef08a');
      } else {
        const emberSz = (16 - k * 2.2) * scale * depthScale;
        drawRoOfficialEffectTex(ctx, 'fire.bmp', ox, oy, emberSz, emberSz, t * 2 + k, trailFade * 0.78, true);
      }
    }
  };

  drawSightOrbPass('back');

  // Ornate roBrowser-style Ground Casting Magic Circle + Luminous Vertical Pillar (Back Layer)
  const castColors = (() => {
    const el = (params.casting?.element ?? 'fire').toLowerCase();
    if (el === 'water') {
      return {
        core: 'rgba(235, 250, 255, 0.82)',
        mid: 'rgba(125, 211, 252, 0.44)',
        outer: 'rgba(56, 189, 248, 0)',
        ring: 'rgba(186, 230, 253, 0.88)',
      };
    }
    if (el === 'wind') {
      return {
        core: 'rgba(236, 254, 255, 0.82)',
        mid: 'rgba(94, 234, 212, 0.44)',
        outer: 'rgba(45, 212, 191, 0)',
        ring: 'rgba(153, 246, 228, 0.88)',
      };
    }
    if (el === 'ghost' || el === 'shadow') {
      return {
        core: 'rgba(248, 240, 255, 0.8)',
        mid: 'rgba(192, 132, 252, 0.42)',
        outer: 'rgba(168, 85, 247, 0)',
        ring: 'rgba(233, 213, 255, 0.88)',
      };
    }
    if (el === 'holy') {
      return {
        core: 'rgba(255, 254, 240, 0.86)',
        mid: 'rgba(253, 224, 71, 0.46)',
        outer: 'rgba(250, 204, 21, 0)',
        ring: 'rgba(254, 249, 195, 0.92)',
      };
    }
    return {
      core: 'rgba(255, 250, 220, 0.84)',
      mid: 'rgba(253, 211, 118, 0.48)',
      outer: 'rgba(245, 158, 11, 0)',
      ring: 'rgba(254, 240, 138, 0.9)',
    };
  })();

  if (params.casting && pose !== 'dead') {
    const t = params.animTime;
    const castPct =
      params.casting.duration > 0
        ? Math.min(1, params.casting.elapsed / params.casting.duration)
        : 0.5;
    const pulse = 0.9 + Math.sin(t * 9) * 0.1;
    const pillarW = 36 * scale * pulse;
    const pillarH = 145 * scale;
    const castRingTint =
      params.casting.element === 'water'
        ? '#38bdf8'
        : params.casting.element === 'fire'
          ? '#f97316'
          : params.casting.element === 'wind'
            ? '#5eead4'
            : params.casting.element === 'ghost' || params.casting.element === 'shadow'
              ? '#a855f7'
              : params.casting.element === 'poison'
                ? '#4ade80'
                : '#fde047';

    // 1. Official RO magic_target.tga + lockon128.tga rotating ground casting circle
    drawRoCastingCircle(ctx, sx, sy + 1 * scale, 40 * scale, params.casting.element, t, castPct);

    // 2. Official RO EF_BEGINSPELL 3D casting cylinders (BACK semicircle behind hero)
    const drewCastCylinder = drawRoOfficialCastCylinder(
      ctx,
      sx,
      sy + 1 * scale,
      scale,
      params.casting.element,
      t,
      castPct,
      'back'
    );

    if (!drewCastCylinder) {
      // Seamless fallback vertical back-glow while official ring_*.tga assets stream
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const vFade = ctx.createLinearGradient(sx, sy + 4 * scale, sx, sy - pillarH);
      vFade.addColorStop(0, castColors.mid);
      vFade.addColorStop(0.55, 'rgba(255, 245, 200, 0.14)');
      vFade.addColorStop(1, 'rgba(255, 245, 200, 0)');
      ctx.fillStyle = vFade;
      ctx.globalAlpha = (0.28 + castPct * 0.16) * pulse;
      ctx.fillRect(sx - pillarW * 0.5, sy - pillarH, pillarW, pillarH + 4 * scale);
      ctx.restore();
    }

    // 3. Authentic RO rising energy ring behind the caster
    const risePhase = (t * 1.15) % 1;
    drawRoOfficialRing(
      ctx,
      sx,
      sy - risePhase * 68 * scale,
      (28 - risePhase * 8) * scale,
      (11 - risePhase * 3) * scale,
      t * 2.4,
      castRingTint,
      Math.sin(risePhase * Math.PI) * 0.58
    );
  }

  const drawCellSize = Math.round(138 * scale);

  // Primary roBrowser Path: Official RO binary .ACT + .SPR + .PAL multi-layer character
  // with 100% pixel-synchronized Weapon, Weapon Slash Trail (_검광), Shield & Head attachPoints!
  const drewRoBinary = drawRoComposedHero(ctx, {
    job: params.job,
    gender: params.gender,
    hairStyle: params.hairStyle ?? 0,
    hairColor: params.hairColor,
    weaponType: params.weaponType,
    hasShield: params.hasShield,
    headTopImg: getHeadgearSprite(params.headTopId),
    headMidImg: getHeadgearSprite(params.headMidId),
    headLowImg: getHeadgearSprite(params.headLowId),
    pose,
    combatStance: true,
    animTime: params.animTime,
    poseProgress,
    castElapsed: params.casting?.elapsed,
    facing: params.facing,
    hitFlash: params.hitFlash,
    sx,
    sy,
    scale,
    elementEndow: params.elementEndow,
  });

  if (!drewRoBinary) {
    // Seamless fallback while official .ACT/.SPR files finish streaming
    if (asset && pose === 'attack' && act.weapon.slashProgress > 0.15 && act.weapon.slashProgress < 0.85) {
      const echoAlpha = (params.afterimageAlpha ?? 0.22) * Math.sin(act.weapon.slashProgress * Math.PI);
      if (echoAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = echoAlpha;
        ctx.translate(
          Math.round(sx + (act.bodyOffsetX - 6) * params.facing * scale),
          Math.round(sy + act.bodyOffsetY * scale)
        );
        if (params.facing === -1) ctx.scale(-1, 1);
        ctx.imageSmoothingEnabled = false;
        const drawX = -drawCellSize / 2;
        const drawY = -drawCellSize * (CELL_FOOT_Y / CELL);
        ctx.drawImage(asset.sheet, col * CELL, spec.row * CELL, CELL, CELL, drawX, drawY, drawCellSize, drawCellSize);
        ctx.restore();
      }
    }

    ctx.save();
    ctx.translate(
      Math.round(sx + act.bodyOffsetX * params.facing * scale),
      Math.round(sy + act.bodyOffsetY * scale)
    );
    if (params.facing === -1) {
      ctx.scale(-1, 1);
    }
    if (Math.abs(act.tiltRad) > 0.002) {
      ctx.rotate(act.tiltRad);
    }
    if (Math.abs(act.scaleX - 1) > 0.002 || Math.abs(act.scaleY - 1) > 0.002) {
      ctx.scale(act.scaleX, act.scaleY);
    }

    if (asset) {
      const srcX = col * CELL;
      const srcY = spec.row * CELL;
      const drawX = Math.round(-drawCellSize / 2);
      const drawY = Math.round(-drawCellSize * (CELL_FOOT_Y / CELL));

      drawEquippedWeaponOverlay(
        ctx,
        params.weaponType,
        params.hasShield,
        pose,
        attackProgress,
        scale,
        params.animTime,
        {
          pass: 'behind',
          actMotion: act,
          elementEndow: params.elementEndow,
          job: params.job,
          gender: params.gender,
          frameCol: col,
        }
      );

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(asset.sheet, srcX, srcY, CELL, CELL, drawX, drawY, drawCellSize, drawCellSize);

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
        actMotion: act,
      });

      drawEquippedWeaponOverlay(
        ctx,
        params.weaponType,
        params.hasShield,
        pose,
        attackProgress,
        scale,
        params.animTime,
        {
          pass: 'front',
          actMotion: act,
          elementEndow: params.elementEndow,
          job: params.job,
          gender: params.gender,
          frameCol: col,
        }
      );

      if (params.hitFlash > 0 && pose !== 'dead') {
        ctx.globalAlpha = Math.min(0.72, params.hitFlash * 4.8);
        ctx.drawImage(asset.flashSheet, srcX, srcY, CELL, CELL, drawX, drawY, drawCellSize, drawCellSize);
      }
    } else {
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.ellipse(0, -38 * scale, 16 * scale, 34 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    if (pose === 'attack' && act.weapon.slashProgress > 0 && params.weaponType !== 'unarmed' && params.weaponType !== 'bow') {
      drawRoWeaponSlashTrail(
        ctx,
        sx + act.bodyOffsetX * params.facing * scale,
        sy - 26 * scale + act.bodyOffsetY * scale,
        params.facing,
        act.weapon.slashProgress,
        params.weaponType,
        params.elementEndow,
        scale
      );
    }
  }

  // Front pass of Classic RO Mage Sight orbiting fireball!
  drawSightOrbPass('front');

  // Official RO EF_BEGINSPELL front cylinder wrap + spiraling rising casting sparks!
  if (params.casting && params.casting.duration > 0 && pose !== 'dead') {
    const t = params.animTime;
    const pct = Math.min(1, params.casting.elapsed / params.casting.duration);
    const sparkTint =
      params.casting.element === 'water'
        ? '#38bdf8'
        : params.casting.element === 'fire'
          ? '#fb923c'
          : params.casting.element === 'wind'
            ? '#5eead4'
            : params.casting.element === 'ghost' || params.casting.element === 'shadow'
              ? '#c084fc'
              : params.casting.element === 'poison'
                ? '#4ade80'
                : '#fde047';

    // Front semicircle of official RO ring_*.tga & alpha_down.tga 3D casting cylinders
    drawRoOfficialCastCylinder(
      ctx,
      sx,
      sy + 1 * scale,
      scale,
      params.casting.element,
      t,
      pct,
      'front'
    );

    // Spiraling official RO particle2.spr + star01.bmp rising casting motes
    for (let i = 0; i < 6; i++) {
      const phase = (t * 1.45 + i * (1 / 6)) % 1;
      const angle = i * ((Math.PI * 2) / 6) + t * 2.4;
      const orbitR = (22 + (i % 2) * 7 - phase * 5) * scale;
      const wx = sx + Math.cos(angle) * orbitR;
      const wy = sy - 4 * scale - phase * 82 * scale + Math.sin(angle) * 6 * scale;
      const wAlpha = Math.sin(phase * Math.PI) * 0.78;
      if (i % 2 === 0) {
        drawRoParticle2Frame(ctx, wx, wy, (5.5 + (1 - phase) * 3.5) * scale, t * 3 + i, i * 3, wAlpha, 1, 2);
      } else {
        const starSz = (11 + (1 - phase) * 6) * scale;
        drawRoOfficialEffectTex(ctx, 'star01.bmp', wx, wy, starSz, starSz, t * 2.5 + i, wAlpha * 0.85, true, sparkTint);
      }
    }

    // Cast Skill Callout + Crisp Classic RO Green Cast Bar above head
    const cw = Math.round(62 * scale);
    const ch = Math.max(5, Math.round(6.5 * scale));
    const cx = Math.round(sx - cw / 2);
    const cy = Math.round(sy - 108 * scale);
    if (params.casting.skillName) {
      const label = `${params.casting.skillName} !!`;
      ctx.save();
      ctx.font = `700 ${Math.round(12.5 * scale)}px "Plus Jakarta Sans", sans-serif`;
      const tw = ctx.measureText(label).width;
      const padX = 7 * scale;
      const boxH = 18 * scale;
      const boxY = cy - boxH - 4 * scale;
      ctx.fillStyle = 'rgba(13, 16, 22, 0.78)';
      ctx.fillRect(sx - tw / 2 - padX, boxY, tw + padX * 2, boxH);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(sx - tw / 2 - padX + 0.5, boxY + 0.5, tw + padX * 2 - 1, boxH - 1);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, sx, boxY + boxH / 2);
      ctx.restore();
    }
    ctx.fillStyle = '#0d0b10';
    ctx.fillRect(cx - 1, cy - 1, cw + 2, ch + 2);
    ctx.fillStyle = '#263244';
    ctx.fillRect(cx, cy, cw, ch);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(cx, cy, Math.round(cw * pct), ch);
    ctx.fillStyle = 'rgba(187, 247, 208, 0.65)';
    ctx.fillRect(cx, cy, Math.round(cw * pct), 1);
  }

  // Crisp roBrowser-style entity-life HP & SP twin bar + shadowed nameplate
  if (pose !== 'dead') {
    const bw = Math.round(60 * scale);
    const hpH = Math.max(4, Math.round(5 * scale));
    const spH = Math.max(3, Math.round(3.5 * scale));
    const by = Math.round(sy + 10 * scale);
    const hpPct = Math.max(0, Math.min(1, params.hp / Math.max(1, params.maxHp)));
    const trailPct =
      params.trailHp !== undefined
        ? Math.max(hpPct, Math.min(1, params.trailHp / Math.max(1, params.maxHp)))
        : hpPct;
    const spPct = Math.max(0, Math.min(1, params.sp / Math.max(1, params.maxSp)));

    drawRoEntityBars(ctx, sx, by, {
      width: bw,
      hpRatio: hpPct,
      trailHpRatio: trailPct,
      spRatio: spPct,
      hpHeight: hpH,
      spHeight: spH,
      isAlly: true,
    });

    ctx.font = `700 ${Math.round(12 * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = 'rgba(10, 10, 12, 0.94)';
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
    trailHp?: number;
    alive: boolean;
    deathElapsed?: number;
    pose: 'idle' | 'walk' | 'attack' | 'hurt' | 'dead';
    poseTimer?: number;
    poseDuration?: number;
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
  const sheet = ensureMobSheet(params.mobId);
  const { scale } = params;
  const sx = Math.round(params.sx);
  const sy = Math.round(params.sy);
  const deathElapsed = params.deathElapsed ?? 0;

  // Completely gone once death spirit ascent finishes!
  if (!params.alive && deathElapsed >= 0.98) {
    return;
  }

  const mobDef = MONSTERS_DB[params.mobId];
  const archetype = classifyMonsterArchetype(mobDef ?? { id: params.mobId, name: params.name, race: 'Formless', size: 'Medium', isBoss: params.isMvp, isMiniBoss: params.isEliteOrMvp });
  const poseDur = params.poseDuration ?? (params.pose === 'attack' ? 0.28 : 0.22);
  const poseProgress =
    params.poseTimer !== undefined && poseDur > 0
      ? Math.max(0, Math.min(0.999, 1 - params.poseTimer / poseDur))
      : 0.5;
  const mobAct = getMonsterActMotion(
    params.alive ? params.pose : 'dead',
    poseProgress,
    params.animTime,
    params.facing,
    archetype
  );

  ctx.save();

  const fps = params.mobId === 1063 ? 11 : params.mobId === 1008 ? 6 : 6.5;
  const isMvpMob = Boolean(
    params.isMvp ||
      mobDef?.behavior.includes('MVP Boss') ||
      mobDef?.behavior.includes('MVP')
  );
  const isMiniBossMob = Boolean(
    params.isEliteOrMvp || mobDef?.behavior.includes('Mini-Boss')
  );

  // Authentic RO proportional scaling relative to player characters (~92px tall at roScale 1.34).
  // Monster sprite sheets are stored at native Gravity RO pixel resolution, so scaling near
  // ~1.14x–1.28x with size-aware caps keeps Small/Medium/Large/MVP monsters true to RO proportions.
  const MONSTER_TARGET_HEIGHT_OVERRIDES: Record<number, number> = {
    1052: 132, // Rocker (tall antennae/violin — body matches hero height)
    1058: 132, // Metaller
    1088: 144, // Vocal (Mini-Boss Rocker)
    1026: 118, // Munak (humanoid + tall hat)
    1188: 110, // Bongun (humanoid + tall hat)
    1016: 104, // Archer Skeleton (humanoid)
    1086: 94,  // Golden Thief Bug (wide low-slung MVP beetle)
    1040: 142, // Golem
    1278: 152, // Stalactic Golem
    1366: 144, // Lava Golem
    1065: 156, // Strouf
    1190: 146, // Orc Lord (MVP)
    1087: 154, // Orc Hero (MVP)
    1059: 86,  // Mistress (Small MVP Bee Queen)
    1090: 102, // Mastering (giant Poring Mini-Boss)
  };

  let baseScale = 1.15;
  if (sheet && sheet.img.complete && sheet.img.naturalWidth > 0 && sheet.cellH > 0) {
    const overrideH = MONSTER_TARGET_HEIGHT_OVERRIDES[params.mobId];
    if (overrideH !== undefined) {
      baseScale = overrideH / sheet.cellH;
    } else if (params.mobId === 1031) {
      // Poporing: classic slime proportion
      baseScale = 1.12;
    } else if (params.mobId === 1002 || params.mobId === 1113 || params.mobId === 1242) {
      // Poring, Drops, Marin: classic iconic slime proportion (~46px)
      baseScale = 1.18;
    } else {
      const mobSize = mobDef?.size ?? 'Medium';
      const isBossScale = isMvpMob || isMiniBossMob;
      if (mobSize === 'Small') {
        const natScale = isBossScale ? 1.22 : 1.14;
        const maxH = isBossScale ? 94 : 82;
        const targetH = Math.max(28, Math.min(maxH, sheet.cellH * natScale));
        baseScale = targetH / sheet.cellH;
      } else if (mobSize === 'Large') {
        const natScale = isMvpMob ? 1.3 : isMiniBossMob ? 1.26 : 1.24;
        const maxH = isMvpMob ? 162 : isMiniBossMob ? 152 : 146;
        const minH = 74; // Keep wide low-slung Large beasts (Savage, Argiope, Argos) substantial
        const targetH = Math.max(minH, Math.min(maxH, sheet.cellH * natScale));
        baseScale = targetH / sheet.cellH;
      } else {
        // Medium monsters (humanoids, wolves, orcs, undead, medium insects/plants)
        const natScale = isMvpMob ? 1.26 : isMiniBossMob ? 1.22 : 1.18;
        const maxH = isMvpMob ? 142 : isMiniBossMob ? 132 : 124;
        const targetH = Math.max(42, Math.min(maxH, sheet.cellH * natScale));
        baseScale = targetH / sheet.cellH;
      }
    }
  }
  const drawScale = baseScale * scale;
  const estDrawW = sheet && sheet.cellW > 0 ? sheet.cellW * drawScale : 44 * scale;
  const estDrawH = sheet && sheet.cellH > 0 ? sheet.cellH * drawScale : 54 * scale;

  // Soft two-tier ground shadow (reacts to sprite width, slime bounce & flyer altitude!)
  const shadowAlpha = params.alive ? 0.42 : Math.max(0, 0.42 * (1 - deathElapsed / 0.52));
  if (shadowAlpha > 0.01) {
    const shRx = Math.max(14 * scale, Math.min(44 * scale, estDrawW * 0.36)) * mobAct.shadowScale;
    const shRy = Math.max(5.5 * scale, Math.min(14 * scale, shRx * 0.36));
    const shGrad = ctx.createRadialGradient(sx, sy + 2 * scale, shRx * 0.15, sx, sy + 2 * scale, shRx);
    shGrad.addColorStop(0, `rgba(10, 14, 12, ${shadowAlpha.toFixed(3)})`);
    shGrad.addColorStop(0.65, `rgba(10, 14, 12, ${(shadowAlpha * 0.45).toFixed(3)})`);
    shGrad.addColorStop(1, 'rgba(10, 14, 12, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 2 * scale, shRx, shRy, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // MVP / Elite crimson-gold swirling aura beneath monster
  if (params.alive && (params.isMvp || params.isEliteOrMvp)) {
    drawRoMvpAura(ctx, sx, sy + 1 * scale, params.animTime, Boolean(params.isMvp), scale);
  }
  const flip = params.facing === 1 ? -1 : 1;

  // 1. Main Monster Body with archetype-aware ACT kinematics & smooth death dissolve
  const bodyAlpha = params.alive ? 1 : Math.max(0, 1 - deathElapsed / 0.55);
  if (bodyAlpha > 0.01) {
    ctx.save();
    ctx.translate(
      Math.round(sx + (params.alive ? mobAct.offsetX * scale : 0)),
      Math.round(sy + (params.alive ? mobAct.offsetY * scale : 0))
    );

    let scaleX = mobAct.scaleX;
    let scaleY = mobAct.scaleY;

    if (!params.alive) {
      const dtNorm = Math.min(1, deathElapsed / 0.55);
      ctx.globalAlpha = bodyAlpha * 0.92;
      scaleY = 1 - dtNorm * 0.4;
      scaleX = 1 + dtNorm * 0.16;
    } else if (Math.abs(mobAct.tiltRad) > 0.003) {
      ctx.rotate(mobAct.tiltRad);
    }

    // Most RMS mob GIFs naturally face left (-1)
    ctx.scale(flip * scaleX, scaleY);

    if (sheet && sheet.img.complete && sheet.img.naturalWidth > 0) {
      const speedMult = params.pose === 'walk' ? 1.25 : params.pose === 'attack' ? 1.45 : 1;
      const frame = params.alive ? safeMod(params.animTime * fps * speedMult, sheet.frames) : 0;
      const dw = Math.round(sheet.cellW * drawScale);
      const dh = Math.round(sheet.cellH * drawScale);

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        sheet.img,
        frame * sheet.cellW,
        0,
        sheet.cellW,
        sheet.cellH,
        Math.round(-dw / 2),
        Math.round(-dh + 4 * scale),
        dw,
        dh
      );

      if (params.hitFlash > 0 && params.alive) {
        ctx.globalAlpha = Math.min(0.78, params.hitFlash * 4.8);
        ctx.drawImage(
          sheet.flash,
          frame * sheet.cellW,
          0,
          sheet.cellW,
          sheet.cellH,
          Math.round(-dw / 2),
          Math.round(-dh + 4 * scale),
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
      ctx.arc(
        sx + Math.sin(params.animTime * 5) * 14 * scale,
        sy - Math.max(36 * scale, estDrawH * 0.72),
        3 * scale,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    if (params.stunned) {
      for (let i = 0; i < 3; i++) {
        const a = params.animTime * 6 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(
          sx + Math.cos(a) * 14 * scale,
          sy - Math.max(48 * scale, estDrawH * 0.96) + Math.sin(a) * 4 * scale,
          3 * scale,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }

    // Crisp roBrowser-style Monster HP bar with delayed damage-drain trail
    const bw = Math.round((params.isEliteOrMvp ? 58 : 48) * scale);
    const bh = Math.max(4, Math.round((params.isEliteOrMvp ? 6 : 4.5) * scale));
    const by = Math.round(sy + 7 * scale);
    const pct = Math.max(0, Math.min(1, params.hp / Math.max(1, params.maxHp)));
    const trailPct =
      params.trailHp !== undefined
        ? Math.max(pct, Math.min(1, params.trailHp / Math.max(1, params.maxHp)))
        : pct;

    drawRoEntityBars(ctx, sx, by, {
      width: bw,
      hpRatio: pct,
      trailHpRatio: trailPct,
      hpHeight: bh,
      isAlly: false,
      isBoss: Boolean(params.isEliteOrMvp || params.isMvp),
      hpOverrideColor: params.isEliteOrMvp ? '#ff2424' : undefined,
    });

    const displayName = params.isMvp
      ? `[MVP] ${params.name}`
      : params.isEliteOrMvp
        ? `[ELITE] ${params.name}`
        : params.name;

    ctx.save();
    ctx.font = `${params.isEliteOrMvp ? 800 : 700} ${Math.round((params.isEliteOrMvp ? 12.5 : 11) * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = params.isEliteOrMvp ? 3.8 : 3;
    ctx.strokeStyle = 'rgba(10, 10, 12, 0.96)';
    if (params.isEliteOrMvp) {
      ctx.shadowColor = 'rgba(255, 24, 24, 0.85)';
      ctx.shadowBlur = 7 * scale;
    }
    ctx.strokeText(displayName, sx, by + bh + 13 * scale);
    ctx.fillStyle = params.isEliteOrMvp ? '#ff3b3b' : '#fecaca';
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
    animTime?: number;
    pose?: RpgSpritePose;
    sitting?: boolean;
    showShadow?: boolean;
    showAura?: boolean;
  }
): void {
  preloadRpgAssets();
  ctx.clearRect(0, 0, w, h);

  const animTime = params.animTime ?? 0;
  const pose: RpgSpritePose = params.pose ?? 'idle';
  const sitting = Boolean(params.sitting);
  const size = Math.round(Math.min(w, h) * 1.15);
  const footX = Math.round(w / 2);
  const footY = Math.round((h - size) / 2 + 8 + size * (CELL_FOOT_Y / CELL));
  const scale = size / 138;

  const spec = POSE_ROWS[pose] ?? POSE_ROWS.idle;
  const frameCol =
    pose === 'dead' || sitting
      ? 0
      : pose === 'walk'
        ? safeMod(animTime * 7.5, spec.frames)
        : pose === 'attack'
          ? safeMod(animTime * 6.5, spec.frames)
          : safeMod(animTime * 2.2, spec.frames);
  const act = getHeroActMotion(pose, frameCol, (animTime * 1.6) % 1, animTime, params.weaponType ?? 'unarmed', sitting);

  // Subtle grounded contact shadow beneath preview hero
  if (params.showShadow !== false && w >= 44) {
    ctx.save();
    const shRx = 18 * scale * act.shadowScale;
    const shRy = 6.5 * scale * act.shadowScale;
    const grad = ctx.createRadialGradient(footX, footY + 1, shRx * 0.15, footX, footY + 1, shRx);
    grad.addColorStop(0, 'rgba(6, 8, 12, 0.5)');
    grad.addColorStop(0.65, 'rgba(6, 8, 12, 0.22)');
    grad.addColorStop(1, 'rgba(6, 8, 12, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(footX, footY + 1, shRx, shRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Subtle Transcendent aura in larger previews
  if ((params.showAura ?? isTranscendentJob(params.job)) && w >= 72 && pose !== 'dead') {
    drawRoTranscendentAura(
      ctx,
      footX,
      footY,
      animTime,
      scale * 0.85,
      isTranscendentSecondJob(params.job) ? 'transcendent' : 'lv99'
    );
  }

  // Primary roBrowser Path for Previews (Character Select, Equipment, Party Cards):
  // Real synchronized RO .ACT + .SPR + .PAL Body, Head, HairStyle, Weapon & Shield!
  const drewPreviewRo = drawRoComposedHero(ctx, {
    job: params.job,
    gender: params.gender,
    hairStyle: params.hairStyle,
    hairColor: params.hairColor,
    weaponType: params.weaponType ?? 'unarmed',
    hasShield: Boolean(params.hasShield),
    headTopImg: getHeadgearSprite(params.headTopId),
    headMidImg: getHeadgearSprite(params.headMidId),
    headLowImg: getHeadgearSprite(params.headLowId),
    pose,
    sitting,
    combatStance: !sitting && Boolean(params.weaponType && params.weaponType !== 'unarmed'),
    animTime,
    poseProgress: (animTime * 1.6) % 1,
    facing: 1,
    hitFlash: 0,
    sx: footX,
    sy: footY,
    scale,
  });
  if (drewPreviewRo) {
    return;
  }

  const drawX = Math.round((w - size) / 2);
  const drawY = Math.round((h - size) / 2 + 8);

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
      ctx.translate(footX, footY);
      ctx.translate(Math.round(act.bodyOffsetX * scale), Math.round(act.bodyOffsetY * scale));
      ctx.scale(act.scaleX, act.scaleY);
      ctx.translate(-footX, -footY);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tinted, col * CELL, 0, CELL, CELL, drawX, drawY, size, size);
      drawEquippedHeadgearsOverlay(ctx, {
        headTopId: params.headTopId,
        headMidId: params.headMidId,
        headLowId: params.headLowId,
        job: params.job,
        gender: params.gender,
        pose,
        animTime,
        drawX,
        drawY,
        drawCellSize: size,
        useHairStylePreview: true,
        actMotion: act,
      });
      ctx.restore();
      return;
    }
  }

  const asset = getHeroSheet(params.job, params.gender, params.hairColor);
  if (!asset) return;

  ctx.save();
  ctx.translate(footX, footY);
  ctx.translate(Math.round(act.bodyOffsetX * scale), Math.round(act.bodyOffsetY * scale));
  if (Math.abs(act.tiltRad) > 0.002) ctx.rotate(act.tiltRad);
  if (Math.abs(act.scaleX - 1) > 0.002 || Math.abs(act.scaleY - 1) > 0.002) {
    ctx.scale(act.scaleX, act.scaleY);
  }

  // Pass 1: Behind weapon/shield
  if (params.weaponType || params.hasShield) {
    drawEquippedWeaponOverlay(
      ctx,
      params.weaponType ?? 'unarmed',
      Boolean(params.hasShield),
      pose,
      pose === 'attack' ? (animTime * 1.6) % 1 : 0,
      scale,
      animTime,
      { pass: 'behind', actMotion: act, job: params.job, gender: params.gender, frameCol }
    );
  }

  const localDrawX = Math.round(-size / 2);
  const localDrawY = Math.round(-size * (CELL_FOOT_Y / CELL));

  // Pass 2: Body sprite
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(asset.sheet, frameCol * CELL, spec.row * CELL, CELL, CELL, localDrawX, localDrawY, size, size);

  // Pass 3: Headgears locked to ACT head offset
  drawEquippedHeadgearsOverlay(ctx, {
    headTopId: params.headTopId,
    headMidId: params.headMidId,
    headLowId: params.headLowId,
    job: params.job,
    gender: params.gender,
    pose,
    animTime,
    drawX: localDrawX,
    drawY: localDrawY,
    drawCellSize: size,
    actMotion: act,
  });

  // Pass 4: Front weapon/shield
  if (params.weaponType || params.hasShield) {
    drawEquippedWeaponOverlay(
      ctx,
      params.weaponType ?? 'unarmed',
      Boolean(params.hasShield),
      pose,
      pose === 'attack' ? (animTime * 1.6) % 1 : 0,
      scale,
      animTime,
      { pass: 'front', actMotion: act, job: params.job, gender: params.gender, frameCol }
    );
  }
  ctx.restore();
}
