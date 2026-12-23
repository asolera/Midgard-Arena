import { roAudio } from '../game/audio';
import { AggregatedCardBonuses, aggregateCharacterCardBonuses } from './cards';
import {
  DROP_RATE_MULTIPLIER,
  EXP_RATE_MULTIPLIER,
  ITEMS_DB,
  MAPS_DB,
  MONSTERS_DB,
  SKILLS_DB,
  getBaseFirstJob,
  getDifficultyCountWeights,
  getDifficultyFlankChance,
  getDifficultySpawnWeights,
  getMiniBossEncounterChance,
  getMvpEncounterChance,
  getPreRenewalElementMult,
  getSkillIconUrl,
  isEliteOrMvpMonster,
  isInfernoDifficulty,
  isMiniBossMonster,
  isMvpMonster,
  isTranscendentJob,
} from './database';
import {
  calculateMonsterAttackDamage,
  calculatePlayerMagicDamage,
  calculatePlayerPhysicalDamage,
  computeRpgDerivedStats,
  getActiveAspdPotion,
  getActiveSkillBuffs,
  getExpLevelPenaltyInfo,
  getMobSwarmPenalties,
  getRequiredBaseExp,
  getRequiredJobExp,
  getSkillCastLevel,
} from './formulas';
import { drawRoBitmapNumber, drawRoCritStarburst } from './roDamageFont';
import {
  RoSpellFlash,
  drawRoBattleStageAtmosphere,
  drawRoBattleStageBackground,
  drawRoIsometricCellHighlight,
  getRoStageDrawRect,
} from './roMapStage';
import {
  drawRoAsuraBlastStr,
  drawRoBashSlashStr,
  drawRoBuffAuraStr,
  drawRoColdBoltStr,
  drawRoDoubleStrafeStr,
  drawRoEnvenomSlashStr,
  drawRoFireBallStr,
  drawRoFireBoltStr,
  drawRoGrandCrossStr,
  drawRoHealStr,
  drawRoHolyLightStr,
  drawRoLightningBoltStr,
  drawRoMagnumBreakStr,
  drawRoMammoniteStr,
  drawRoMeleeHitStr,
  drawRoMeteorStormStr,
  drawRoStormGustStr,
  drawRoStrRing,
  drawRoStrSpark,
  drawRoVermilionStr,
  preloadRoStrTextures,
} from './roStrEffects';
import { drawRoVfxSprite, preloadRoVfxSprites } from './roVfxSprites';
import {
  RpgSpritePose,
  drawRpgHeroSprite,
  drawRpgMonsterSprite,
  preloadRpgAssets,
} from './rpgSprites';
import { getRoHeroAttackHitFraction, preloadRoHeroBinaryAssets } from './roFormats/roCharacterRenderer';
import {
  drawRoOfficialLockOn,
  preloadRoOfficialEffectTextures,
  preloadRoParticleEffects,
} from './roFormats/roEffectSprites';
import {
  flushRoBinaryStrEffects,
  preloadCommonRoStrEffects,
  queueRoBinaryStrEffect,
} from './roFormats/roStrRenderer';
import {
  BattleDroppedItem,
  BattleReport,
  CombatMode,
  Gender,
  HairColorId,
  InventoryEntry,
  MapDifficulty,
  MonsterDef,
  PartyMemberBattleReport,
  PersistentSkillBuff,
  PlayerCharacter,
  RoElement,
  RpgDerivedStats,
  RpgJobClass,
  WeaponType,
} from './types';

// Open grassy field walkable trapezoid on authentic RO battle stage
const FIELD_CORNERS = {
  tl: { x: 0.10, y: 0.41 },
  tr: { x: 0.90, y: 0.41 },
  br: { x: 0.92, y: 0.89 },
  bl: { x: 0.08, y: 0.89 },
};

interface BattleHero {
  slotIndex: number;
  char: PlayerCharacter;
  derived: RpgDerivedStats;
  cardBonuses: AggregatedCardBonuses;
  x: number;
  y: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  trailHp: number;
  sp: number;
  maxSp: number;
  alive: boolean;
  pose: RpgSpritePose;
  poseTimer: number;
  poseDuration: number;
  animTime: number;
  attackTimer: number;
  globalDelay: number;
  hitFlash: number;
  noArrowWarnTimer: number;
  cooldowns: Record<string, number>;
  // Per-hero battle telemetry
  damageDealt: number;
  damageTaken: number;
  healingDone: number;
  hitsLanded: number;
  critsLanded: number;
  misses: number;
  casting: {
    skillId: string;
    skillName: string;
    element: RoElement;
    targetId: string | null;
    allyTargetId?: string | null;
    elapsed: number;
    duration: number;
  } | null;
  buffs: {
    bonusStr: number;
    bonusAgi: number;
    bonusVit: number;
    bonusInt: number;
    bonusDex: number;
    bonusLuk: number;
    angelusPct: number;
    endureMdef: number;
    fireEndowTimer: number;
    elementEndow?: RoElement;
    aspdBonusPct: number;
    atkBonusPct: number;
    matkBonusPct: number;
    bonusWeaponAtk: number;
    auraBladeFlatAtk: number;
    edpBonusPct: number;
    frenzy: boolean;
    doubleCastChancePct: number;
    assumptio: boolean;
    bonusDef: number;
    bonusMdef: number;
    bonusMaxHpPct: number;
    meltdownDefShred: boolean;
    rejectSwordPct: number;
    bonusHit: number;
    bonusFlee: number;
    bonusPerfectDodge: number;
    bonusCrit: number;
    castTimeCutPct: number;
    blockChancePct: number;
    reflectPct: number;
    kyrieShieldPct: number;
    maximizePower: boolean;
    weaponPerfection: boolean;
    autoSpellLv: number;
    steelBody: boolean;
    magnificat: boolean;
    spiritSpheres: number;
    appleIdunPct: number;
    serviceSpCutPct: number;
    buffTimer: number;
    endureTimer: number;
  };
  activeEffects: ActiveStatusEffect[];
  poisonTick: number;
  magSpTick: number;
  hpRegenTick: number;
  spRegenTick: number;
  skillRegenTick: number;
  currentTargetId: string | null;
  attackersCount: number;
}

interface BattleMonster {
  uid: string;
  def: MonsterDef;
  x: number;
  y: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  trailHp: number;
  pendingVisualDmg: number;
  alive: boolean;
  deathDelay: number;
  deathElapsed: number;
  pose: 'idle' | 'walk' | 'attack' | 'hurt' | 'dead';
  poseTimer: number;
  poseDuration: number;
  animTime: number;
  attackTimer: number;
  hitFlash: number;
  stolen: boolean;
  provokeDefCut: number;
  stripAtkCut: number;
  lexAeterna: boolean;
  poisonTimer: number;
  poisonTick: number;
  stunTimer: number;
  targetHeroId: string | null;
}

interface RoDamageNumber {
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  offsetX?: number;
  offsetY: number;
  elapsed: number;
  duration: number;
  delay: number;
  targetUid?: string;
  style:
    | 'normal'
    | 'skill'
    | 'crit'
    | 'enemyHit'
    | 'heal'
    | 'miss'
    | 'callout'
    | 'poison'
    | 'loot'
    | 'warn';
}

interface BattleVfx {
  type:
    | 'fireBolt'
    | 'coldBolt'
    | 'lightningBolt'
    | 'soulStrike'
    | 'napalmBeat'
    | 'fireBall'
    | 'frostDiver'
    | 'thunderstorm'
    | 'stoneCurse'
    | 'jupitel'
    | 'waterBall'
    | 'earthSpike'
    | 'heavenDrive'
    | 'firePillar'
    | 'holyLight'
    | 'magnumBreak'
    | 'bashSlash'
    | 'provoke'
    | 'doubleStrafeBurst'
    | 'arrow'
    | 'arrowShower'
    | 'envenomSlash'
    | 'stealSwirl'
    | 'mammonite'
    | 'cartRevolution'
    | 'healPillar'
    | 'buffAura'
    | 'waterSplash'
    | 'hitRing'
    | 'stormGust'
    | 'meteorStorm'
    | 'vermilion'
    | 'grandCross'
    | 'songWave'
    | 'asuraBlast';
  x: number;
  y: number;
  startX?: number;
  startY?: number;
  color: string;
  variant?: 'blessing' | 'agi' | 'angelus' | 'focus' | 'endure' | 'uproar';
  elapsed: number;
  duration: number;
  delay?: number;
  seed?: number;
  radius?: number;
  targetUid?: string;
  offsetX?: number;
  offsetY?: number;
  strName?: string;
}

interface GroundDropIcon {
  itemId: number;
  name: string;
  x: number;
  y: number;
  elapsed: number;
  img: HTMLImageElement;
}

interface DustPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  elapsed: number;
  duration: number;
  size: number;
  color: string;
}

export interface ActiveStatusEffect {
  id: string;
  skillId: string;
  name: string;
  icon: string;
  isDebuff?: boolean;
  remaining: number;
  duration: number;
  persistAcrossBattles?: boolean;
  bonusStr?: number;
  bonusAgi?: number;
  bonusVit?: number;
  bonusInt?: number;
  bonusDex?: number;
  bonusLuk?: number;
  angelusPct?: number;
  endureMdef?: number;
  fireEndow?: boolean;
  elementEndow?: RoElement;
  aspdBonusPct?: number;
  atkBonusPct?: number;
  matkBonusPct?: number;
  bonusWeaponAtk?: number;
  auraBladeFlatAtk?: number;
  edpBonusPct?: number;
  frenzy?: boolean;
  doubleCastChancePct?: number;
  assumptio?: boolean;
  bonusDef?: number;
  bonusMdef?: number;
  bonusMaxHpPct?: number;
  meltdownDefShred?: boolean;
  rejectSwordPct?: number;
  bonusHit?: number;
  bonusFlee?: number;
  bonusPerfectDodge?: number;
  bonusCrit?: number;
  castTimeCutPct?: number;
  blockChancePct?: number;
  reflectPct?: number;
  kyrieShieldPct?: number;
  maximizePower?: boolean;
  weaponPerfection?: boolean;
  autoSpellLv?: number;
  steelBody?: boolean;
  magnificat?: boolean;
  spiritSpheres?: number;
  appleIdunPct?: number;
  serviceSpCutPct?: number;
}

export interface PveHeroHud {
  charId: string;
  name: string;
  job: RpgJobClass;
  gender: Gender;
  hairStyle: number;
  hairColor: HairColorId;
  weaponType: WeaponType;
  hasShield: boolean;
  combatMode: CombatMode;
  ammoItemId?: number;
  ammoRemaining?: number;
  baseLevel: number;
  baseExp: number;
  baseReq: number;
  jobLevel: number;
  jobExp: number;
  jobReq: number;
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  alive: boolean;
  damageDealt: number;
  attackersCount: number;
  activeEffects: ActiveStatusEffect[];
}

export interface PveHudState {
  phase: 'FIGHTING' | 'PAUSED' | 'ENDED';
  elapsedSec: number;
  heroes: PveHeroHud[];
  enemiesAlive: number;
  enemiesTotal: number;
  enemies: {
    uid: string;
    mobId: number;
    name: string;
    hp: number;
    maxHp: number;
    alive: boolean;
    level: number;
    isEliteOrMvp: boolean;
    isMvp: boolean;
  }[];
  waveInfo?: {
    currentWave: number;
    totalWaves: number;
    nextWaveCountdown: number | null;
    wave2JustSpawned: boolean;
  };
  flankAlert?: {
    count: number;
    visible: boolean;
  };
  report: BattleReport | null;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

function rollWeighted<T extends { weight: number }>(list: T[]): T {
  const total = list.reduce((acc, x) => acc + x.weight, 0);
  let r = Math.random() * total;
  for (const item of list) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return list[list.length - 1];
}

export function generateEncounterMobIds(
  mapId: string,
  isFirstBattleEver: boolean,
  difficulty: MapDifficulty = 'easy'
): number[] {
  // Always 1x Poring on very first battle!
  if (isFirstBattleEver) return [1002];

  const map = MAPS_DB[mapId] ?? MAPS_DB.prt_fild08;
  if (map.spawns.length === 0) return [1002];

  const countTable = getDifficultyCountWeights(difficulty);
  const count = rollWeighted(countTable).count;
  const spawnWeights = getDifficultySpawnWeights(map.id, difficulty);

  const mvpPool = spawnWeights.filter((s) => isMvpMonster(MONSTERS_DB[s.mobId]));
  const miniPool = spawnWeights.filter((s) => isMiniBossMonster(MONSTERS_DB[s.mobId]));
  const normalPool = spawnWeights.filter(
    (s) => !isMvpMonster(MONSTERS_DB[s.mobId]) && !isMiniBossMonster(MONSTERS_DB[s.mobId])
  );

  // Fill encounter primarily with normal monsters first
  const basePool = normalPool.length > 0 ? normalPool : spawnWeights;
  const mobIds: number[] = [];
  for (let i = 0; i < count; i++) {
    mobIds.push(rollWeighted(basePool).mobId);
  }

  // Strictly at most 1 Mini-Boss per encounter wave, rolled once with a small per-battle probability
  let miniIndex = -1;
  if (miniPool.length > 0 && normalPool.length > 0) {
    if (Math.random() < getMiniBossEncounterChance(difficulty)) {
      miniIndex = Math.floor(Math.random() * mobIds.length);
      mobIds[miniIndex] = rollWeighted(miniPool).mobId;
    }
  }

  // Strictly at most 1 MVP per encounter wave, rolled once with an even smaller per-battle probability
  if (mvpPool.length > 0 && normalPool.length > 0) {
    if (Math.random() < getMvpEncounterChance(difficulty)) {
      let mvpIndex = Math.floor(Math.random() * mobIds.length);
      if (mobIds.length > 1 && mvpIndex === miniIndex) {
        mvpIndex = (mvpIndex + 1) % mobIds.length;
      }
      mobIds[mvpIndex] = rollWeighted(mvpPool).mobId;
    }
  }

  return mobIds;
}

export class PveAutoBattleEngine {
  public phase: 'FIGHTING' | 'PAUSED' | 'ENDED' = 'FIGHTING';
  public elapsedSec = 0;
  public visualTime = 0;
  public report: BattleReport | null = null;

  private mapId: string;
  private heroes: BattleHero[] = [];
  private monsters: BattleMonster[] = [];
  private dmgNumbers: RoDamageNumber[] = [];
  private vfx: BattleVfx[] = [];
  private dustPuffs: DustPuff[] = [];
  private dustTick = 0;
  private groundDrops: GroundDropIcon[] = [];
  private bgImg: HTMLImageElement | null = null;
  private bgLoaded = false;

  // Viewport cache & horizontal camera pan (used on mobile portrait / narrow viewports)
  private viewW = 1280;
  private viewH = 720;
  private imgX = 0;
  private imgY = 0;
  private imgW = 1280;
  private imgH = 720;
  private cameraZoom = 1;
  private cameraPanX = 0;
  private maxPanX = 0;
  private camTrackX = 0;
  private camTrackY = 0;
  private autoCamera = true;
  private cameraInitialized = false;
  private cameraFocusHeroName: string | null = null;
  private stageRect = { x: 0, y: 0, w: 1280, h: 720 };
  private flankedCount = 0;
  private flankAlertTimer = 0;

  // Party combat report accumulators
  private difficulty: MapDifficulty = 'easy';
  private expRate: number = EXP_RATE_MULTIPLIER;
  private dropRate: number = DROP_RATE_MULTIPLIER;
  private suppressDrops = false;
  private arenaBossMode = false;
  private zenySpent = 0;
  private bonusCardZeny = 0;
  private remainingWeight: number;
  private arrowStock: Record<number, number> = {};
  private catalystStock: Record<number, number> = {};
  private arrowsConsumed: Record<number, number> = {};
  private dropsCollected: BattleDroppedItem[] = [];
  private victoryDelay = 0;
  private pendingVictory = false;
  private shakeIntensity = 0;
  private currentWave = 1;
  private totalWaves = 1;
  private nextWaveCountdown: number | null = null;
  private wave2AlertTimer = 0;
  private pendingHitFlashes: {
    mobUid?: string;
    heroId?: string;
    delay: number;
    isCrit: boolean;
    visualDmg: number;
    sfx?: 'crit' | 'sword' | 'slash' | 'arrow' | 'hitTaken' | 'double1' | 'double2';
  }[] = [];

  constructor(
    characters: PlayerCharacter[],
    mapId: string,
    mobIds: number[],
    private availableZeny: number,
    remainingWeightCapacity = Number.POSITIVE_INFINITY,
    inventory: InventoryEntry[] = [],
    options?: {
      difficulty?: MapDifficulty;
      expRate?: number;
      dropRate?: number;
      suppressDrops?: boolean;
      arenaBossMode?: boolean;
    }
  ) {
    preloadRpgAssets();
    preloadRoVfxSprites();
    preloadRoStrTextures();
    preloadRoParticleEffects();
    preloadRoOfficialEffectTextures();
    preloadCommonRoStrEffects();
    for (const c of characters.slice(0, 4)) {
      const d = computeRpgDerivedStats(c);
      preloadRoHeroBinaryAssets(
        c.job,
        c.gender,
        c.hairStyle,
        c.hairColor,
        d.weaponType,
        Boolean(c.equipment.shield)
      );
    }
    this.mapId = mapId;
    this.difficulty = options?.difficulty ?? 'easy';
    this.expRate = Math.max(0.1, options?.expRate ?? EXP_RATE_MULTIPLIER);
    this.dropRate = Math.max(0.1, options?.dropRate ?? DROP_RATE_MULTIPLIER);
    this.suppressDrops = Boolean(options?.suppressDrops);
    this.arenaBossMode = Boolean(options?.arenaBossMode);
    this.remainingWeight = Math.max(0, remainingWeightCapacity);
    for (const entry of inventory) {
      const def = ITEMS_DB[entry.itemId];
      if (def?.equipSlot === 'ammo' && entry.quantity > 0) {
        this.arrowStock[entry.itemId] = (this.arrowStock[entry.itemId] ?? 0) + entry.quantity;
      }
      if ((entry.itemId === 717 || entry.itemId === 720) && entry.quantity > 0) {
        this.catalystStock[entry.itemId] = (this.catalystStock[entry.itemId] ?? 0) + entry.quantity;
      }
    }
    const map = MAPS_DB[mapId] ?? MAPS_DB.prt_fild08;

    if (typeof Image !== 'undefined') {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        this.bgLoaded = true;
      };
      img.src = map.bgUrl;
      this.bgImg = img;
    }

    const isInfernoMode = isInfernoDifficulty(this.difficulty);
    if (this.difficulty === 'inferno2') {
      this.currentWave = 1;
      this.totalWaves = 2;
      this.nextWaveCountdown = 10.0;
    }
    const activeParty = characters.slice(0, 4);
    const formations: Record<number, { x: number; y: number }[]> = isInfernoMode
      ? {
          1: [{ x: 0.0, y: 0.0 }],
          2: [
            { x: -1.0, y: 0.0 },
            { x: 1.0, y: 0.0 },
          ],
          3: [
            { x: 0.0, y: -1.0 },
            { x: -1.1, y: 0.8 },
            { x: 1.1, y: 0.8 },
          ],
          4: [
            { x: -1.0, y: -0.9 },
            { x: 1.0, y: -0.9 },
            { x: -1.0, y: 0.9 },
            { x: 1.0, y: 0.9 },
          ],
        }
      : {
          1: [{ x: -4.2, y: 0.4 }],
          2: [
            { x: -3.8, y: -3.0 },
            { x: -4.4, y: 3.0 },
          ],
          3: [
            { x: -2.8, y: -3.6 },
            { x: -3.2, y: 3.6 },
            { x: -5.8, y: 0.0 },
          ],
          4: [
            { x: -2.6, y: -3.8 },
            { x: -2.8, y: 3.8 },
            { x: -5.8, y: -1.6 },
            { x: -5.8, y: 1.8 },
          ],
        };
    const spots = formations[Math.max(1, Math.min(4, activeParty.length))];

    const battleStartNow = Date.now();
    this.heroes = activeParty.map((character, idx) => {
      const pos = spots[idx % spots.length];
      const activePot = getActiveAspdPotion(character, battleStartNow);
      const initialEffects: ActiveStatusEffect[] = [];
      if (activePot) {
        const potItem = ITEMS_DB[activePot.itemId];
        const totalDur = potItem?.buffDurationSec ?? 1800;
        const remSec = Math.max(1, (activePot.expiresAt - battleStartNow) / 1000);
        initialEffects.push({
          id: 'aspd_potion',
          skillId: 'aspd_potion',
          name: `${activePot.name} (+${activePot.bonusPct}% ASPD)`,
          icon: potItem?.icon ?? '',
          isDebuff: false,
          remaining: remSec,
          duration: totalDur,
        });
      }
      // Hydrate persistent skill buffs carried over from previous battles!
      for (const pb of getActiveSkillBuffs(character, battleStartNow)) {
        const remSec = Math.max(0.5, (pb.expiresAt - battleStartNow) / 1000);
        initialEffects.push({
          id: pb.id,
          skillId: pb.skillId,
          name: pb.name,
          icon: pb.icon,
          isDebuff: false,
          remaining: remSec,
          duration: Math.max(pb.duration, remSec),
          persistAcrossBattles: true,
          bonusStr: pb.bonusStr,
          bonusAgi: pb.bonusAgi,
          bonusVit: pb.bonusVit,
          bonusInt: pb.bonusInt,
          bonusDex: pb.bonusDex,
          bonusLuk: pb.bonusLuk,
          angelusPct: pb.angelusPct,
          endureMdef: pb.endureMdef,
          fireEndow: pb.fireEndow,
          elementEndow: pb.elementEndow,
          aspdBonusPct: pb.aspdBonusPct,
          atkBonusPct: pb.atkBonusPct,
          matkBonusPct: pb.matkBonusPct,
          bonusWeaponAtk: pb.bonusWeaponAtk,
          auraBladeFlatAtk: pb.auraBladeFlatAtk,
          edpBonusPct: pb.edpBonusPct,
          frenzy: pb.frenzy,
          doubleCastChancePct: pb.doubleCastChancePct,
          assumptio: pb.assumptio,
          bonusDef: pb.bonusDef,
          bonusMdef: pb.bonusMdef,
          bonusMaxHpPct: pb.bonusMaxHpPct,
          meltdownDefShred: pb.meltdownDefShred,
          rejectSwordPct: pb.rejectSwordPct,
          bonusHit: pb.bonusHit,
          bonusFlee: pb.bonusFlee,
          bonusPerfectDodge: pb.bonusPerfectDodge,
          bonusCrit: pb.bonusCrit,
          castTimeCutPct: pb.castTimeCutPct,
          blockChancePct: pb.blockChancePct,
          reflectPct: pb.reflectPct,
          kyrieShieldPct: pb.kyrieShieldPct,
          maximizePower: pb.maximizePower,
          weaponPerfection: pb.weaponPerfection,
          autoSpellLv: pb.autoSpellLv,
          steelBody: pb.steelBody,
          magnificat: pb.magnificat,
          spiritSpheres: pb.spiritSpheres,
          appleIdunPct: pb.appleIdunPct,
          serviceSpCutPct: pb.serviceSpCutPct,
        });
      }

      const isArcherLine = getBaseFirstJob(character.job) === 'archer';
      const spawnX =
        !isInfernoMode && isArcherLine ? clamp(pos.x - 1.6, -7.2, -4.0) : pos.x;

      const hero: BattleHero = {
        slotIndex: idx,
        char: character,
        derived: computeRpgDerivedStats(character),
        cardBonuses: aggregateCharacterCardBonuses(character),
        x: spawnX,
        y: pos.y,
        facing: isInfernoMode && pos.x < 0 ? -1 : 1,
        hp: 1,
        maxHp: 1,
        trailHp: 1,
        sp: 0,
        maxSp: 1,
        alive: true,
        pose: 'idle',
        poseTimer: 0,
        poseDuration: 0,
        animTime: idx * 0.35,
        attackTimer: 0.28 + idx * 0.12,
        globalDelay: 0.2 + idx * 0.1,
        hitFlash: 0,
        noArrowWarnTimer: 0,
        cooldowns: {},
        damageDealt: 0,
        damageTaken: 0,
        healingDone: 0,
        hitsLanded: 0,
        critsLanded: 0,
        misses: 0,
        casting: null,
        buffs: {
          bonusStr: 0,
          bonusAgi: 0,
          bonusVit: 0,
          bonusInt: 0,
          bonusDex: 0,
          bonusLuk: 0,
          angelusPct: 0,
          endureMdef: 0,
          fireEndowTimer: 0,
          aspdBonusPct: 0,
          atkBonusPct: 0,
          matkBonusPct: 0,
          bonusWeaponAtk: 0,
          auraBladeFlatAtk: 0,
          edpBonusPct: 0,
          frenzy: false,
          doubleCastChancePct: 0,
          assumptio: false,
          bonusDef: 0,
          bonusMdef: 0,
          bonusMaxHpPct: 0,
          meltdownDefShred: false,
          rejectSwordPct: 0,
          bonusHit: 0,
          bonusFlee: 0,
          bonusPerfectDodge: 0,
          bonusCrit: 0,
          castTimeCutPct: 0,
          blockChancePct: 0,
          reflectPct: 0,
          kyrieShieldPct: 0,
          maximizePower: false,
          weaponPerfection: false,
          autoSpellLv: 0,
          steelBody: false,
          magnificat: false,
          spiritSpheres: 0,
          appleIdunPct: 0,
          serviceSpCutPct: 0,
          buffTimer: 0,
          endureTimer: 0,
        },
        activeEffects: initialEffects,
        poisonTick: 0,
        magSpTick: 0,
        hpRegenTick: 0,
        spRegenTick: 0,
        skillRegenTick: 0,
        currentTargetId: null,
        attackersCount: 0,
      };
      this.recomputeHeroBuffs(hero);
      hero.maxHp = hero.derived.maxHp;
      hero.maxSp = hero.derived.maxSp;
      hero.hp = Math.max(1, Math.min(hero.maxHp, character.hp));
      hero.trailHp = hero.hp;
      hero.sp = Math.max(0, Math.min(hero.maxSp, character.sp));
      return hero;
    });

    this.monsters = this.createBattleMonsters(mobIds, 'mob', isInfernoMode);

    roAudio.unlock();
    roAudio.playStart();
  }

  private createBattleMonsters(
    mobIds: number[],
    uidPrefix: string,
    isInfernoMode: boolean
  ): BattleMonster[] {
    // Staggered 20-slot right-half monster formation for Easy–Insane;
    // Full 360-degree outer visible border encirclement for Inferno challenges!
    const spawnOffsets = [
      { x: 4.1, y: 0.2 },
      { x: 5.1, y: -2.8 },
      { x: 5.0, y: 3.0 },
      { x: 6.2, y: -1.2 },
      { x: 6.1, y: 1.6 },
      { x: 3.8, y: -5.0 },
      { x: 3.9, y: 5.1 },
      { x: 7.4, y: -3.9 },
      { x: 7.4, y: 4.1 },
      { x: 7.8, y: 0.2 },
      { x: 4.8, y: -6.8 },
      { x: 4.9, y: 6.9 },
      { x: 6.4, y: -5.6 },
      { x: 6.5, y: 5.7 },
      { x: 8.6, y: -2.2 },
      { x: 8.6, y: 2.3 },
      { x: 8.8, y: -5.4 },
      { x: 8.8, y: 5.5 },
      { x: 3.3, y: -1.8 },
      { x: 3.4, y: 2.0 },
    ];

    const total = Math.max(1, mobIds.length);
    const innerCount = Math.min(Math.floor(total * 0.45), Math.ceil(total * 0.45));
    const flankChance = isInfernoMode ? 0 : getDifficultyFlankChance(this.difficulty);
    let flankSpawnCount = 0;

    const created: BattleMonster[] = mobIds.map((mobId, idx) => {
      const def = MONSTERS_DB[mobId] ?? MONSTERS_DB[1002];
      let pos: { x: number; y: number };
      let isFlankSpawn = false;
      if (isInfernoMode) {
        const isInner = idx < innerCount;
        const ringIdx = isInner ? idx : idx - innerCount;
        const ringTotal = isInner ? Math.max(1, innerCount) : Math.max(1, total - innerCount);
        const angle =
          (ringIdx / ringTotal) * Math.PI * 2 +
          (isInner ? 0 : Math.PI / ringTotal) +
          (Math.random() - 0.5) * 0.14;

        if (def.immobile) {
          // Keep immobile mobs (Hydra, Flora, Pupa, Plants) near the outer playable floor so melee can still reach them
          const rx = 9.0 + (Math.random() - 0.5) * 0.6;
          const ry = 8.4 + (Math.random() - 0.5) * 0.6;
          pos = {
            x: clamp(Math.cos(angle) * rx, -9.6, 9.6),
            y: clamp(Math.sin(angle) * ry, -9.0, 9.0),
          };
        } else {
          // Spawn mobile challenge hordes right along the outer visible borders of the battle screen
          // so they visibly march inward from 360° and give heroes time to buff, cast, and react!
          const rx = (isInner ? 12.6 : 14.4) + (Math.random() - 0.5) * 0.9;
          const ry = (isInner ? 11.8 : 13.8) + (Math.random() - 0.5) * 0.9;
          pos = {
            x: clamp(Math.cos(angle) * rx, -15.4, 15.4),
            y: clamp(Math.sin(angle) * ry, -16.0, 14.8),
          };
        }
      } else {
        const isTutorialSinglePoring =
          mobIds.length === 1 && def.id === 1002 && this.difficulty === 'easy';
        const rollFlank = !isTutorialSinglePoring && Math.random() < flankChance;

        if (rollFlank) {
          isFlankSpawn = true;
          flankSpawnCount++;
          // Distribute flankers across rear-left (pressures backline mages/archers!), top, and bottom edges
          const sideRoll = Math.random();
          if (sideRoll < 0.46) {
            // Rear / Left flank behind the party backline
            if (def.immobile) {
              pos = {
                x: -8.6 + Math.random() * 0.8,
                y: clamp((Math.random() - 0.5) * 10.4, -5.8, 5.8),
              };
            } else {
              pos = {
                x: -10.8 - Math.random() * 1.6,
                y: clamp((Math.random() - 0.5) * 11.2, -6.2, 6.2),
              };
            }
          } else if (sideRoll < 0.73) {
            // Upper flank (north side of the party)
            if (def.immobile) {
              pos = {
                x: -7.4 + Math.random() * 8.4,
                y: -8.3 + Math.random() * 0.6,
              };
            } else {
              pos = {
                x: -8.2 + Math.random() * 9.8,
                y: -9.8 - Math.random() * 1.6,
              };
            }
          } else {
            // Lower flank (south side of the party)
            if (def.immobile) {
              pos = {
                x: -7.4 + Math.random() * 8.4,
                y: 8.3 - Math.random() * 0.6,
              };
            } else {
              pos = {
                x: -8.2 + Math.random() * 9.8,
                y: 9.8 + Math.random() * 1.6,
              };
            }
          }
        } else {
          const basePos = spawnOffsets[idx % spawnOffsets.length];
          const jitterX =
            idx >= spawnOffsets.length
              ? (Math.random() - 0.5) * 0.7
              : (Math.random() - 0.5) * 0.25;
          const jitterY =
            idx >= spawnOffsets.length
              ? (Math.random() - 0.5) * 0.7
              : (Math.random() - 0.5) * 0.25;
          pos = { x: basePos.x + jitterX, y: basePos.y + jitterY };
        }
      }
      return {
        uid: `${uidPrefix}_${idx}_${mobId}`,
        def,
        x: pos.x,
        y: pos.y,
        facing: isInfernoMode
          ? pos.x >= 0
            ? -1
            : 1
          : isFlankSpawn
            ? pos.x >= -3.5
              ? -1
              : 1
            : -1,
        hp: def.hp,
        maxHp: def.hp,
        trailHp: def.hp,
        pendingVisualDmg: 0,
        alive: true,
        deathDelay: 0,
        deathElapsed: 0,
        pose: 'idle',
        poseTimer: 0,
        poseDuration: 0,
        animTime: Math.random() * 2,
        attackTimer: isInfernoMode ? 0.55 + (idx % 6) * 0.18 : 0.6 + idx * 0.25,
        hitFlash: 0,
        stolen: false,
        provokeDefCut: 0,
        stripAtkCut: 0,
        lexAeterna: false,
        poisonTimer: 0,
        poisonTick: 0,
        stunTimer: 0,
        targetHeroId: null,
      };
    });

    if (!isInfernoMode && flankSpawnCount > 0) {
      this.flankedCount = flankSpawnCount;
      this.flankAlertTimer = 3.2;
    }

    return created;
  }

  public setPaused(paused: boolean): void {
    if (this.phase === 'ENDED') return;
    this.phase = paused ? 'PAUSED' : 'FIGHTING';
  }

  public flee(): BattleReport {
    this.phase = 'ENDED';
    this.report = this.buildReport(false, true);
    return this.report;
  }

  public panCameraX(deltaPx: number, fromUser = true): void {
    if (this.maxPanX <= 0 || !Number.isFinite(deltaPx)) return;
    if (fromUser && Math.abs(deltaPx) > 0.5) {
      this.autoCamera = false;
    }
    this.cameraPanX = clamp(this.cameraPanX + deltaPx, -this.maxPanX, this.maxPanX);
  }

  public setAutoCamera(enabled: boolean): void {
    this.autoCamera = enabled;
  }

  public isAutoCamera(): boolean {
    return this.autoCamera;
  }

  public resetCameraPan(): void {
    this.autoCamera = true;
    const front = this.getFrontmostAliveHero();
    if (front) {
      const targets = this.computeAutoCameraTargets(front);
      if (this.maxPanX > 0) {
        this.cameraPanX = targets.panX;
      }
      this.camTrackX = targets.trackX;
      this.camTrackY = targets.trackY;
    } else {
      this.cameraPanX = 0;
    }
  }

  public getCameraPanInfo(): {
    canPan: boolean;
    ratio: number;
    visibleFraction: number;
    autoCamera: boolean;
    focusHeroName: string | null;
  } {
    const canPan = this.maxPanX > 20;
    const ratio =
      this.maxPanX > 0 ? clamp(0.5 - this.cameraPanX / (2 * this.maxPanX), 0, 1) : 0.5;
    const visibleFraction = clamp(this.viewW / Math.max(1, this.imgW), 0.15, 1);
    return {
      canPan,
      ratio,
      visibleFraction,
      autoCamera: this.autoCamera,
      focusHeroName: this.cameraFocusHeroName,
    };
  }

  private getFrontmostAliveHero(): BattleHero | null {
    const alive = this.heroes.filter((h) => h.alive);
    if (alive.length === 0) return null;
    if (alive.length === 1) return alive[0];

    const aliveMobs = this.monsters.filter((m) => m.alive);
    const nearestMobDist = (h: BattleHero): number => {
      if (aliveMobs.length === 0) return 0;
      let best = Infinity;
      for (const m of aliveMobs) {
        const d = dist(h.x, h.y, m.x, m.y);
        if (d < best) best = d;
      }
      return best;
    };

    let bestHero = alive[0];
    for (let i = 1; i < alive.length; i++) {
      const cand = alive[i];
      if (cand.x > bestHero.x + 0.25) {
        bestHero = cand;
      } else if (Math.abs(cand.x - bestHero.x) <= 0.25) {
        if (nearestMobDist(cand) < nearestMobDist(bestHero)) {
          bestHero = cand;
        }
      }
    }
    return bestHero;
  }

  private computeAutoCameraTargets(hero: BattleHero): {
    panX: number;
    trackX: number;
    trackY: number;
  } {
    const u = (hero.x + 10) / 20;
    const v = (hero.y + 10) / 20;
    const topX = FIELD_CORNERS.tl.x + (FIELD_CORNERS.tr.x - FIELD_CORNERS.tl.x) * u;
    const topY = FIELD_CORNERS.tl.y + (FIELD_CORNERS.tr.y - FIELD_CORNERS.tl.y) * u;
    const botX = FIELD_CORNERS.bl.x + (FIELD_CORNERS.br.x - FIELD_CORNERS.bl.x) * u;
    const botY = FIELD_CORNERS.bl.y + (FIELD_CORNERS.br.y - FIELD_CORNERS.bl.y) * u;
    const nx = topX + (botX - topX) * v;
    const ny = topY + (botY - topY) * v;

    const overscan = 1.075;
    const dw = this.imgW * overscan;
    const dh = this.imgH * overscan;
    const maxDriftX = Math.max((dw - this.imgW) * 0.45, this.imgW * 0.16);
    const maxDriftY = Math.max((dh - this.imgH) * 0.36, this.imgH * 0.09);

    // On narrow/mobile viewports (maxPanX > 0), pan the full horizontal stage to center on the frontmost hero
    // with a slight look-ahead in their facing direction so enemies directly ahead stay in view.
    let panX = 0;
    if (this.maxPanX > 0) {
      const unpannedHeroX = (this.viewW - dw) * 0.5 + nx * dw;
      const desiredScreenX = this.viewW * 0.5 - hero.facing * Math.min(28, this.viewW * 0.055);
      panX = clamp(desiredScreenX - unpannedHeroX, -this.maxPanX, this.maxPanX);
    }

    // Smooth camera drift tracking the frontmost character (full horizontal drift on desktop where maxPanX === 0)
    const trackX =
      this.maxPanX > 0
        ? clamp(-hero.x * 2.0, -Math.min(18, maxDriftX), Math.min(18, maxDriftX))
        : clamp((0.5 - nx) * dw * 0.72, -maxDriftX, maxDriftX);
    const trackY = clamp((0.56 - ny) * dh * 0.5, -maxDriftY, maxDriftY);

    return { panX, trackX, trackY };
  }

  private updateViewport(w: number, h: number): void {
    this.viewW = Math.max(1, w);
    this.viewH = Math.max(1, h);
    const aspect = 16 / 9;

    // Pull the battle camera further back on mobile viewports (portrait & compact landscape)
    // so more of the party, monsters, and RO battlefield remain visible at once.
    let zoom = 1;
    if (w < 768 && w < h) {
      const portraitRatio = h / Math.max(1, w);
      zoom = clamp(1.36 / portraitRatio, 0.62, 0.76);
    } else if (h < 520 && w >= h) {
      zoom = 0.76;
    }
    this.cameraZoom = zoom;

    if (w / Math.max(1, h) > aspect) {
      this.imgW = w * zoom;
      this.imgH = (w / aspect) * zoom;
      this.maxPanX = Math.max(0, (this.imgW - w) * 0.5);
    } else {
      this.imgH = h * zoom;
      this.imgW = this.imgH * aspect;
      this.maxPanX = Math.max(0, (this.imgW - w) * 0.5);
    }

    if (!this.cameraInitialized && this.autoCamera) {
      const front = this.getFrontmostAliveHero();
      if (front) {
        this.cameraFocusHeroName = front.char.name;
        const targets = this.computeAutoCameraTargets(front);
        if (this.maxPanX > 0) {
          this.cameraPanX = targets.panX;
        }
        this.camTrackX = targets.trackX;
        this.camTrackY = targets.trackY;
      }
      this.cameraInitialized = true;
    }

    this.cameraPanX = this.maxPanX > 0 ? clamp(this.cameraPanX, -this.maxPanX, this.maxPanX) : 0;
    this.imgX = (w - this.imgW) * 0.5 + this.cameraPanX;
    this.imgY = (h - this.imgH) * 0.5;

    this.stageRect = getRoStageDrawRect(
      this.imgX,
      this.imgY,
      this.imgW,
      this.imgH,
      this.camTrackX,
      this.camTrackY
    );
  }

  private cellToScreen(cx: number, cy: number): { x: number; y: number; scale: number } {
    const u = (cx + 10) / 20;
    const v = (cy + 10) / 20;
    const topX = FIELD_CORNERS.tl.x + (FIELD_CORNERS.tr.x - FIELD_CORNERS.tl.x) * u;
    const topY = FIELD_CORNERS.tl.y + (FIELD_CORNERS.tr.y - FIELD_CORNERS.tl.y) * u;
    const botX = FIELD_CORNERS.bl.x + (FIELD_CORNERS.br.x - FIELD_CORNERS.bl.x) * u;
    const botY = FIELD_CORNERS.bl.y + (FIELD_CORNERS.br.y - FIELD_CORNERS.bl.y) * u;
    const nx = topX + (botX - topX) * v;
    const ny = topY + (botY - topY) * v;
    const sx = this.stageRect.x + nx * this.stageRect.w;
    const sy = this.stageRect.y + ny * this.stageRect.h;
    const scale = (this.stageRect.w / 1760) * (0.86 + ny * 0.24);
    return { x: sx, y: sy, scale };
  }

  public update(rawDt: number): void {
    const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(rawDt, 0.05)) : 0;
    this.visualTime += dt;
    if (this.phase !== 'FIGHTING') return;

    if (!this.pendingVictory) {
      this.elapsedSec += dt;
    }
    if (this.shakeIntensity > 0) this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 28);
    if (this.flankAlertTimer > 0) this.flankAlertTimer = Math.max(0, this.flankAlertTimer - dt);

    // Auto-camera tracking focused smoothly on the frontmost alive player character
    const frontHero = this.getFrontmostAliveHero();
    this.cameraFocusHeroName = frontHero?.char.name ?? null;
    if (this.autoCamera && frontHero) {
      const targets = this.computeAutoCameraTargets(frontHero);
      const lerp = 1 - Math.exp(-dt * 4.2);
      if (this.maxPanX > 0) {
        this.cameraPanX = clamp(
          this.cameraPanX + (targets.panX - this.cameraPanX) * lerp,
          -this.maxPanX,
          this.maxPanX
        );
      }
      this.camTrackX += (targets.trackX - this.camTrackX) * lerp;
      this.camTrackY += (targets.trackY - this.camTrackY) * lerp;
    }

    // Trigger delayed impact flashes, hurt flinches, visual HP bar drops & impact SFX right on the exact RO strike frame!
    for (let i = this.pendingHitFlashes.length - 1; i >= 0; i--) {
      const pf = this.pendingHitFlashes[i];
      pf.delay -= dt;
      if (pf.delay <= 0) {
        this.pendingHitFlashes.splice(i, 1);
        if (pf.sfx === 'crit') {
          roAudio.playCrit();
        } else if (pf.sfx === 'sword') {
          roAudio.playSwordSlash();
        } else if (pf.sfx === 'slash') {
          roAudio.playSlash(false);
        } else if (pf.sfx === 'double1') {
          roAudio.playDoubleAttackHit(1);
        } else if (pf.sfx === 'double2') {
          roAudio.playDoubleAttackHit(2);
        } else if (pf.sfx === 'arrow') {
          roAudio.playArrow();
        } else if (pf.sfx === 'hitTaken') {
          roAudio.playHitTaken();
        }
        if (pf.isCrit) {
          this.shakeIntensity = Math.max(this.shakeIntensity, 4);
        }
        if (pf.mobUid) {
          const m = this.monsters.find((mob) => mob.uid === pf.mobUid);
          if (m) {
            if (pf.visualDmg > 0) {
              m.pendingVisualDmg = Math.max(0, m.pendingVisualDmg - pf.visualDmg);
            }
            m.hitFlash = 0.16;
            if (m.alive) {
              m.pose = 'hurt';
              m.poseTimer = 0.22;
              m.poseDuration = 0.22;
            }
            if (this.dustPuffs.length < 56) {
              this.dustPuffs.push({
                x: m.x + (Math.random() - 0.5) * 0.2,
                y: m.y,
                vx: -m.facing * (0.6 + Math.random() * 0.5),
                vy: -(0.2 + Math.random() * 0.25),
                elapsed: 0,
                duration: 0.3,
                size: pf.isCrit ? 9.5 : 6.2,
                color: pf.isCrit ? 'rgba(254, 226, 140, 0.58)' : 'rgba(241, 245, 249, 0.42)',
              });
            }
          }
        } else if (pf.heroId) {
          const hero = this.heroes.find((hh) => hh.char.id === pf.heroId);
          if (hero && hero.alive) {
            hero.hitFlash = 0.16;
          }
        }
      }
    }

    // Update floating damage numbers (classic RO parabolic arc + live target sync before pop!)
    for (let i = this.dmgNumbers.length - 1; i >= 0; i--) {
      const f = this.dmgNumbers[i];
      if (f.delay > 0) {
        f.delay -= dt;
        if (f.targetUid) {
          const m = this.monsters.find((mob) => mob.uid === f.targetUid);
          if (m) {
            f.x = m.x + (f.offsetX !== undefined ? f.offsetX : f.style === 'callout' ? 0 : (Math.random() - 0.5) * 0.12);
            f.y = m.y;
          }
        }
        continue;
      }
      f.elapsed += dt;
      f.x += f.vx * dt;
      f.offsetY += f.vy * dt;
      if (f.style !== 'callout' && f.style !== 'loot') {
        f.vy += 195 * dt; // classic RO crisp bounce arc!
      }
      if (f.elapsed >= f.duration) this.dmgNumbers.splice(i, 1);
    }

    for (let i = this.vfx.length - 1; i >= 0; i--) {
      const v = this.vfx[i];
      if (v.targetUid) {
        const m = this.monsters.find((mob) => mob.uid === v.targetUid);
        if (m) {
          v.x = m.x + (v.offsetX ?? 0);
          v.y = m.y + (v.offsetY ?? 0);
        }
      }
      if (v.delay && v.delay > 0) {
        v.delay -= dt;
        continue;
      }
      v.elapsed += dt;
      if (v.elapsed >= v.duration) this.vfx.splice(i, 1);
    }

    for (const gd of this.groundDrops) gd.elapsed += dt;

    // Update footstep & impact dust puffs
    for (let i = this.dustPuffs.length - 1; i >= 0; i--) {
      const p = this.dustPuffs[i];
      p.elapsed += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.elapsed >= p.duration) this.dustPuffs.splice(i, 1);
    }

    // Smoothly decay trailing HP bars & emit subtle footstep dust while walking
    this.dustTick += dt;
    const emitFootsteps = this.dustTick >= 0.22;
    if (emitFootsteps) this.dustTick = 0;

    for (const h of this.heroes) {
      if (h.trailHp > h.hp) {
        h.trailHp = Math.max(h.hp, h.trailHp - Math.max(h.maxHp * 0.45, (h.trailHp - h.hp) * 3.8) * dt);
      } else {
        h.trailHp = h.hp;
      }
      if (emitFootsteps && h.alive && h.pose === 'walk' && this.dustPuffs.length < 48) {
        this.dustPuffs.push({
          x: h.x - h.facing * 0.18 + (Math.random() - 0.5) * 0.16,
          y: h.y + 0.08,
          vx: -h.facing * (0.45 + Math.random() * 0.35),
          vy: -(0.12 + Math.random() * 0.15),
          elapsed: 0,
          duration: 0.36,
          size: 5.5 + Math.random() * 3,
          color: MAPS_DB[this.mapId]?.isDungeon ? 'rgba(186, 198, 214, 0.38)' : 'rgba(225, 212, 178, 0.45)',
        });
      }
    }

    for (const m of this.monsters) {
      const visualHp = Math.min(m.maxHp, m.hp + m.pendingVisualDmg);
      if (m.trailHp > visualHp) {
        m.trailHp = Math.max(visualHp, m.trailHp - Math.max(m.maxHp * 0.55, (m.trailHp - visualHp) * 4.4) * dt);
      } else {
        m.trailHp = visualHp;
      }
      if (emitFootsteps && m.alive && m.pose === 'walk' && this.dustPuffs.length < 48 && Math.random() < 0.55) {
        this.dustPuffs.push({
          x: m.x - m.facing * 0.15 + (Math.random() - 0.5) * 0.2,
          y: m.y + 0.08,
          vx: -m.facing * 0.35,
          vy: -0.1,
          elapsed: 0,
          duration: 0.32,
          size: 4.5 + Math.random() * 2.5,
          color: MAPS_DB[this.mapId]?.isDungeon ? 'rgba(180, 192, 210, 0.3)' : 'rgba(218, 206, 170, 0.36)',
        });
      }
    }

    // Brief celebration pause after last monster dies so final attack swing, hit ring & rising spirit finish cleanly!
    if (this.pendingVictory) {
      for (const h of this.heroes) {
        h.animTime += dt;
        if (h.poseTimer > 0) {
          h.poseTimer = Math.max(0, h.poseTimer - dt);
          if (h.poseTimer <= 0 && h.alive) h.pose = 'idle';
        } else if (h.alive) {
          h.pose = 'idle';
        }
      }
      for (const m of this.monsters) {
        if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);
        if (!m.alive) {
          if (m.deathDelay > 0) {
            m.deathDelay -= dt;
            if (m.deathDelay <= 0) {
              m.deathDelay = 0;
              m.pose = 'dead';
              m.deathElapsed = 0;
              roAudio.playKO();
            }
          } else {
            m.deathElapsed += dt;
          }
        }
      }
      this.victoryDelay -= dt;
      if (this.victoryDelay <= 0) {
        this.phase = 'ENDED';
        this.report = this.buildReport(true, false);
      }
      return;
    }

    // Inferno Stage 2: 10-second countdown to spawn Wave 2 (40 more monsters from outer edges!)
    if (this.wave2AlertTimer > 0) {
      this.wave2AlertTimer = Math.max(0, this.wave2AlertTimer - dt);
    }
    if (this.nextWaveCountdown !== null) {
      this.nextWaveCountdown = Math.max(0, this.nextWaveCountdown - dt);
      if (this.nextWaveCountdown <= 0) {
        this.nextWaveCountdown = null;
        this.currentWave = 2;
        this.wave2AlertTimer = 3.0;
        const wave2MobIds = generateEncounterMobIds(this.mapId, false, this.difficulty);
        const wave2Monsters = this.createBattleMonsters(wave2MobIds, 'w2_mob', true);
        this.monsters.push(...wave2Monsters);
        this.shakeIntensity = Math.max(this.shakeIntensity, 6.5);
        roAudio.playStart();
      }
    }

    for (const h of this.heroes) {
      this.updateHero(h, dt);
    }
    this.updateMonsters(dt);

    // Check win / loss (do not trigger victory while Wave 2 is still pending!)
    const aliveMobs = this.monsters.filter((m) => m.alive);
    const anyHeroAlive = this.heroes.some((h) => h.alive);
    const hasPendingWaves = this.currentWave < this.totalWaves || this.nextWaveCountdown !== null;
    if (aliveMobs.length === 0 && !hasPendingWaves) {
      this.pendingVictory = true;
      this.victoryDelay = 1.05;
    } else if (!anyHeroAlive) {
      this.phase = 'ENDED';
      this.report = this.buildReport(false, false);
    }
  }

  private upsertHeroEffect(
    h: BattleHero,
    effect: Omit<ActiveStatusEffect, 'remaining'> & { remaining?: number }
  ): void {
    const remaining = effect.remaining ?? effect.duration;
    const existing = h.activeEffects.find((e) => e.id === effect.id);
    if (existing) {
      Object.assign(existing, effect, { remaining });
    } else {
      h.activeEffects.push({ ...effect, remaining });
    }
    this.recomputeHeroBuffs(h);
  }

  private recomputeHeroBuffs(h: BattleHero): void {
    let bonusStr = 0;
    let bonusAgi = 0;
    let bonusVit = 0;
    let bonusInt = 0;
    let bonusDex = 0;
    let bonusLuk = 0;
    let angelusPct = 0;
    let endureMdef = 0;
    let fireEndowTimer = 0;
    let elementEndow: RoElement | undefined;
    let aspdBonusPct = 0;
    let atkBonusPct = 0;
    let matkBonusPct = 0;
    let bonusWeaponAtk = 0;
    let auraBladeFlatAtk = 0;
    let edpBonusPct = 0;
    let frenzy = false;
    let doubleCastChancePct = 0;
    let assumptio = false;
    let bonusDef = 0;
    let bonusMdef = 0;
    let bonusMaxHpPct = 0;
    let meltdownDefShred = false;
    let rejectSwordPct = 0;
    let bonusHit = 0;
    let bonusFlee = 0;
    let bonusPerfectDodge = 0;
    let bonusCrit = 0;
    let castTimeCutPct = 0;
    let blockChancePct = 0;
    let reflectPct = 0;
    let kyrieShieldPct = 0;
    let maximizePower = false;
    let weaponPerfection = false;
    let autoSpellLv = 0;
    let steelBody = false;
    let magnificat = false;
    let spiritSpheres = 0;
    let appleIdunPct = 0;
    let serviceSpCutPct = 0;
    let endureTimer = 0;
    let buffTimer = 0;

    for (const ef of h.activeEffects) {
      if (ef.isDebuff || ef.remaining <= 0) continue;
      if (ef.bonusStr) bonusStr += ef.bonusStr;
      if (ef.bonusAgi) bonusAgi += ef.bonusAgi;
      if (ef.bonusVit) bonusVit += ef.bonusVit;
      if (ef.bonusInt) bonusInt += ef.bonusInt;
      if (ef.bonusDex) bonusDex += ef.bonusDex;
      if (ef.bonusLuk) bonusLuk += ef.bonusLuk;
      if (ef.angelusPct) angelusPct = Math.max(angelusPct, ef.angelusPct);
      if (ef.endureMdef) {
        endureMdef = Math.max(endureMdef, ef.endureMdef);
        endureTimer = Math.max(endureTimer, ef.remaining);
      }
      if (ef.fireEndow) {
        fireEndowTimer = Math.max(fireEndowTimer, ef.remaining);
        elementEndow = 'fire';
      }
      if (ef.elementEndow) elementEndow = ef.elementEndow;
      if (ef.aspdBonusPct) aspdBonusPct = Math.max(aspdBonusPct, ef.aspdBonusPct);
      if (ef.atkBonusPct) atkBonusPct += ef.atkBonusPct;
      if (ef.matkBonusPct) matkBonusPct += ef.matkBonusPct;
      if (ef.bonusWeaponAtk) bonusWeaponAtk += ef.bonusWeaponAtk;
      if (ef.auraBladeFlatAtk) auraBladeFlatAtk = Math.max(auraBladeFlatAtk, ef.auraBladeFlatAtk);
      if (ef.edpBonusPct) edpBonusPct = Math.max(edpBonusPct, ef.edpBonusPct);
      if (ef.frenzy) frenzy = true;
      if (ef.doubleCastChancePct) doubleCastChancePct = Math.max(doubleCastChancePct, ef.doubleCastChancePct);
      if (ef.assumptio) assumptio = true;
      if (ef.bonusDef) bonusDef += ef.bonusDef;
      if (ef.bonusMdef) bonusMdef += ef.bonusMdef;
      if (ef.bonusMaxHpPct) bonusMaxHpPct += ef.bonusMaxHpPct;
      if (ef.meltdownDefShred) meltdownDefShred = true;
      if (ef.rejectSwordPct) rejectSwordPct = Math.max(rejectSwordPct, ef.rejectSwordPct);
      if (ef.bonusHit) bonusHit += ef.bonusHit;
      if (ef.bonusFlee) bonusFlee += ef.bonusFlee;
      if (ef.bonusPerfectDodge) bonusPerfectDodge += ef.bonusPerfectDodge;
      if (ef.bonusCrit) bonusCrit += ef.bonusCrit;
      if (ef.castTimeCutPct) castTimeCutPct = Math.max(castTimeCutPct, ef.castTimeCutPct);
      if (ef.blockChancePct) blockChancePct = Math.max(blockChancePct, ef.blockChancePct);
      if (ef.reflectPct) reflectPct = Math.max(reflectPct, ef.reflectPct);
      if (ef.kyrieShieldPct) kyrieShieldPct = Math.max(kyrieShieldPct, ef.kyrieShieldPct);
      if (ef.maximizePower) maximizePower = true;
      if (ef.weaponPerfection) weaponPerfection = true;
      if (ef.autoSpellLv) autoSpellLv = Math.max(autoSpellLv, ef.autoSpellLv);
      if (ef.steelBody) steelBody = true;
      if (ef.magnificat) magnificat = true;
      if (ef.spiritSpheres) spiritSpheres = Math.max(spiritSpheres, ef.spiritSpheres);
      if (ef.appleIdunPct) appleIdunPct = Math.max(appleIdunPct, ef.appleIdunPct);
      if (ef.serviceSpCutPct) serviceSpCutPct = Math.max(serviceSpCutPct, ef.serviceSpCutPct);
      if (ef.persistAcrossBattles) {
        buffTimer = Math.max(buffTimer, ef.remaining);
      }
    }

    h.buffs = {
      bonusStr,
      bonusAgi,
      bonusVit,
      bonusInt,
      bonusDex,
      bonusLuk,
      angelusPct,
      endureMdef,
      fireEndowTimer,
      elementEndow,
      aspdBonusPct,
      atkBonusPct,
      matkBonusPct,
      bonusWeaponAtk,
      auraBladeFlatAtk,
      edpBonusPct,
      frenzy,
      doubleCastChancePct,
      assumptio,
      bonusDef,
      bonusMdef,
      bonusMaxHpPct,
      meltdownDefShred,
      rejectSwordPct,
      bonusHit,
      bonusFlee,
      bonusPerfectDodge,
      bonusCrit,
      castTimeCutPct,
      blockChancePct,
      reflectPct,
      kyrieShieldPct,
      maximizePower,
      weaponPerfection,
      autoSpellLv,
      steelBody,
      magnificat,
      spiritSpheres,
      appleIdunPct,
      serviceSpCutPct,
      buffTimer,
      endureTimer,
    };
    h.derived = computeRpgDerivedStats(h.char, h.buffs);
    if (h.maxHp > 1) {
      h.maxHp = h.derived.maxHp;
      h.maxSp = h.derived.maxSp;
      h.hp = Math.min(h.hp, h.maxHp);
      h.sp = Math.min(h.sp, h.maxSp);
    }
  }

  private hasHeroEffect(h: BattleHero, effectId: string): boolean {
    return h.activeEffects.some((e) => e.id === effectId && e.remaining > 0.5);
  }

  private getEffectiveSkillRange(h: BattleHero, skillId: string): number {
    const sk = SKILLS_DB[skillId];
    if (!sk) return 1.6;
    if (
      skillId === 'ac_double' ||
      skillId === 'ac_shower' ||
      skillId === 'ac_chargearrow' ||
      skillId === 'ba_musicalstrike' ||
      skillId === 'dc_throwarrow' ||
      skillId === 'sn_sharpshooting' ||
      skillId === 'cg_arrowvulcan' ||
      skillId === 'gy_arrowvulcan'
    ) {
      // Vulture's Eye extends bow skill range just like basic bow range!
      return Math.max(sk.range ?? 6.0, h.derived.attackRange + 0.5);
    }
    return sk.range ?? 2.0;
  }

  private getHeroAtkElement(h: BattleHero, fallback: RoElement = 'neutral'): RoElement {
    const weapEl = h.char.equipment.weapon
      ? ITEMS_DB[h.char.equipment.weapon]?.weaponElement
      : undefined;
    const baseEl = fallback !== 'neutral' ? fallback : (weapEl ?? 'neutral');
    return h.buffs.elementEndow ?? (h.buffs.fireEndowTimer > 0 ? 'fire' : baseEl);
  }

  private calcHeroPhys(
    h: BattleHero,
    mob: BattleMonster,
    mult: number,
    el: RoElement,
    bonusHit = 0,
    flatBonus = 0,
    ignoreDef = false,
    canCrit = false,
    forceCrit = false
  ): { damage: number; isCrit: boolean; isMiss: boolean } {
    // Apply Blacksmith Maximize Power (forces min weapon ATK = max weapon ATK)
    const effectiveDerived: RpgDerivedStats = h.buffs.maximizePower
      ? { ...h.derived, weaponAtkMin: h.derived.weaponAtkMax }
      : h.derived;

    // Apply Hunter Beast Bane (+4/lv vs Brute/Insect) and Acolyte Demon Bane (+3/lv vs Undead/Demon)
    const beastLv = h.char.skills.ht_beastbane ?? 0;
    const beastBonus =
      beastLv > 0 && (mob.def.race === 'Brute' || mob.def.race === 'Insect') ? beastLv * 4 : 0;
    const demonBaneLv = h.char.skills.al_demonbane ?? 0;
    const demonBaneBonus =
      demonBaneLv > 0 && (mob.def.race === 'Undead' || mob.def.race === 'Demon') ? demonBaneLv * 3 : 0;

    // Weapon Perfection nullifies weapon size penalties by temporarily pretending target is Medium if penalized
    const effectiveDef: MonsterDef =
      h.buffs.weaponPerfection || ignoreDef
        ? {
            ...mob.def,
            size: h.buffs.weaponPerfection ? 'Medium' : mob.def.size,
            def: ignoreDef ? 0 : mob.def.def,
            stats: ignoreDef ? { ...mob.def.stats, vit: 0 } : mob.def.stats,
          }
        : mob.def;

    const res = calculatePlayerPhysicalDamage(
      effectiveDerived,
      effectiveDef,
      mult,
      el,
      forceCrit ? 999 : bonusHit,
      flatBonus + beastBonus + demonBaneBonus,
      ignoreDef ? 0 : mob.provokeDefCut,
      canCrit || forceCrit
    );

    if (res.isMiss && !forceCrit) return res;

    let dmg = res.damage;
    // Lord Knight Aura Blade adds pure DEF-ignoring damage!
    if (h.buffs.auraBladeFlatAtk > 0) {
      dmg += h.buffs.auraBladeFlatAtk;
    }
    // Sage Dragonology: +4%/lv damage against Dragons
    const dragonLv = h.char.skills.sa_dragonology ?? 0;
    if (dragonLv > 0 && mob.def.race === 'Dragon') {
      dmg = Math.round(dmg * (1 + dragonLv * 0.04));
    }

    return { damage: Math.max(1, dmg), isCrit: forceCrit || res.isCrit, isMiss: false };
  }

  private updateHero(h: BattleHero, dt: number): void {
    h.animTime += dt;
    if (h.hitFlash > 0) h.hitFlash = Math.max(0, h.hitFlash - dt);
    if (h.attackTimer > 0) h.attackTimer = Math.max(0, h.attackTimer - dt);
    if (h.globalDelay > 0) h.globalDelay = Math.max(0, h.globalDelay - dt);
    if (h.noArrowWarnTimer > 0) h.noArrowWarnTimer = Math.max(0, h.noArrowWarnTimer - dt);

    if (h.poseTimer > 0) {
      h.poseTimer -= dt;
      if (h.poseTimer <= 0 && !h.casting) h.pose = 'idle';
    }

    for (const k of Object.keys(h.cooldowns)) {
      if (h.cooldowns[k] > 0) h.cooldowns[k] = Math.max(0, h.cooldowns[k] - dt);
    }

    // Tick structured buffs & debuffs
    let hasPoisonDebuff = false;
    for (let i = h.activeEffects.length - 1; i >= 0; i--) {
      const ef = h.activeEffects[i];
      ef.remaining -= dt;
      if (ef.id === 'debuff_poison' && ef.remaining > 0) {
        hasPoisonDebuff = true;
      }
      if (ef.remaining <= 0) {
        h.activeEffects.splice(i, 1);
      }
    }

    // Hero poison DoT tick (gentle non-lethal Pre-Renewal style)
    if (hasPoisonDebuff && h.alive) {
      h.poisonTick += dt;
      if (h.poisonTick >= 1.6) {
        h.poisonTick = 0;
        const pDmg = Math.max(1, Math.round(h.maxHp * 0.025));
        if (h.hp > 1) {
          h.hp = Math.max(1, h.hp - pDmg);
          h.damageTaken += pDmg;
          this.spawnText(`${pDmg}`, h.x, h.y, 'poison');
        }
      }
    } else {
      h.poisonTick = 0;
    }

    // Recompute all buff bonuses cleanly from independent activeEffects timers
    this.recomputeHeroBuffs(h);

    // Authentic Pre-Renewal Natural & Passive Skill HP/SP Recovery during battle
    if (h.alive && !h.buffs.frenzy) {
      // Natural HP recovery (every 6s; Magnificat 2x is already included in derived.hpRegenAmount)
      if (h.hp < h.maxHp) {
        h.hpRegenTick += dt;
        if (h.hpRegenTick >= 6.0) {
          h.hpRegenTick -= 6.0;
          h.hp = Math.min(h.maxHp, h.hp + h.derived.hpRegenAmount);
        }
      } else {
        h.hpRegenTick = 0;
      }

      // Natural SP recovery (every 8s; INT, cards, Meditatio, Musical Lesson & Magnificat 2x included)
      if (h.sp < h.maxSp) {
        h.spRegenTick += dt;
        if (h.spRegenTick >= 8.0) {
          h.spRegenTick -= 8.0;
          h.sp = Math.min(h.maxSp, h.sp + h.derived.spRegenAmount);
        }
      } else {
        h.spRegenTick = 0;
      }

      // Passive Increase HP Recovery (sm_recovery) & Increase SP Recovery (mg_srecovery) every 10s
      const needsSkillHp = h.derived.hpRegenSkillAmount > 0 && h.hp < h.maxHp;
      const needsSkillSp = h.derived.spRegenSkillAmount > 0 && h.sp < h.maxSp;
      if (needsSkillHp || needsSkillSp) {
        h.skillRegenTick += dt;
        if (h.skillRegenTick >= 10.0) {
          h.skillRegenTick -= 10.0;
          if (needsSkillHp) {
            h.hp = Math.min(h.maxHp, h.hp + h.derived.hpRegenSkillAmount);
          }
          if (needsSkillSp) {
            h.sp = Math.min(h.maxSp, h.sp + h.derived.spRegenSkillAmount);
          }
        }
      } else {
        h.skillRegenTick = 0;
      }

      // Priest Magnificat live SP recovery pulse during battle!
      if (h.buffs.magnificat && h.sp < h.maxSp) {
        h.magSpTick += dt;
        if (h.magSpTick >= 2.2) {
          h.magSpTick = 0;
          const spGain = Math.max(4, Math.floor(h.derived.spRegenAmount * 1.4));
          h.sp = Math.min(h.maxSp, h.sp + spGain);
        }
      } else {
        h.magSpTick = 0;
      }
    } else {
      h.hpRegenTick = 0;
      h.spRegenTick = 0;
      h.skillRegenTick = 0;
      h.magSpTick = 0;
    }

    if (!h.alive) {
      h.pose = 'dead';
      h.activeEffects = [];
      return;
    }

    // Active casting
    if (h.casting) {
      h.pose = 'cast';
      h.casting.elapsed += dt;
      if (h.casting.elapsed >= h.casting.duration) {
        const done = h.casting;
        h.casting = null;
        this.executeHeroSkill(h, done.skillId, done.targetId, done.allyTargetId ?? null);
      }
      return;
    }

    const aliveMobs = this.monsters.filter((m) => m.alive);
    if (aliveMobs.length === 0) return;

    const target = this.selectHeroTarget(h, aliveMobs);
    const d = dist(h.x, h.y, target.x, target.y);

    // 1. Check character's equipped Active Skill Loadout strictly in player-defined order (#1 -> #5)!
    if (h.globalDelay <= 0) {
      const pick = this.pickHeroSkill(h, target, aliveMobs, d);
      if (pick) {
        this.startHeroSkill(h, pick.skillId, target, pick.allyTargetId ?? null);
        return;
      }
    }

    const combatMode = h.char.combatMode ?? 'active';

    // 2. Support Mode: NEVER performs basic attacks; kites & maintains maximum safe distance from monsters!
    if (combatMode === 'support') {
      const moveSpeed = 3.8 * (h.buffs.bonusAgi > 0 ? 1.22 : 1.0);
      const safeX = -8.6;
      const desiredY =
        d < 5.5
          ? clamp(h.y + (h.y >= target.y ? 2.6 : -2.6), -6.8, 6.8)
          : clamp((h.slotIndex - 1.5) * 2.2, -5.5, 5.5);

      let dx = safeX - h.x;
      let dy = desiredY - h.y;
      // If a monster closes in, actively kite away from it toward the opposite corner
      if (d < 4.5) {
        const awayX = h.x - target.x;
        const awayY = h.y - target.y;
        const alen = Math.max(0.01, Math.hypot(awayX, awayY));
        dx = (awayX / alen) * 3.0 + (safeX - h.x) * 0.35;
        dy = (awayY / alen) * 3.2;
      }
      const len = Math.hypot(dx, dy);
      if (len > 0.25) {
        h.x = clamp(h.x + (dx / len) * moveSpeed * dt, -9.1, 9.0);
        h.y = clamp(h.y + (dy / len) * moveSpeed * dt, -7.8, 7.8);
        h.facing = target.x >= h.x ? 1 : -1;
        if (h.poseTimer <= 0) h.pose = 'walk';
      } else {
        h.facing = target.x >= h.x ? 1 : -1;
        if (h.poseTimer <= 0) h.pose = 'idle';
      }
      return;
    }

    // 3. Magic Mode: NEVER performs basic attacks; attacks exclusively with configured skills,
    // advancing ONLY as close as needed to cast a ready skill and kiting away to keep safe distance!
    if (combatMode === 'magic') {
      const moveSpeed = 3.8 * (h.buffs.bonusAgi > 0 ? 1.22 : 1.0);
      const neededRange = this.findReadyOutOfRangeSkillRange(h, target, d);

      if (neededRange !== null && h.globalDelay <= 0.15) {
        // Step just into skill cast range so the next skill fires without walking into melee
        const dx = target.x - h.x;
        const dy = target.y - h.y;
        const len = Math.max(0.01, Math.hypot(dx, dy));
        h.x = clamp(h.x + (dx / len) * moveSpeed * dt, -9.1, 9.1);
        h.y = clamp(h.y + (dy / len) * moveSpeed * dt, -8.2, 8.2);
        h.facing = dx >= 0 ? 1 : -1;
        if (h.poseTimer <= 0) h.pose = 'walk';
        return;
      }

      // Otherwise keep maximum practical distance while skills recover or SP is low
      const safeX = -8.4;
      const desiredY =
        d < 6.0
          ? clamp(h.y + (h.y >= target.y ? 2.8 : -2.8), -7.0, 7.0)
          : clamp((h.slotIndex - 1.5) * 2.2, -5.5, 5.5);

      let dx = safeX - h.x;
      let dy = desiredY - h.y;
      if (d < 5.6) {
        const awayX = h.x - target.x;
        const awayY = h.y - target.y;
        const alen = Math.max(0.01, Math.hypot(awayX, awayY));
        dx = (awayX / alen) * 3.2 + (safeX - h.x) * 0.35;
        dy = (awayY / alen) * 3.2;
      }
      const len = Math.hypot(dx, dy);
      if (len > 0.25) {
        h.x = clamp(h.x + (dx / len) * moveSpeed * dt, -9.1, 9.0);
        h.y = clamp(h.y + (dy / len) * moveSpeed * dt, -7.8, 7.8);
        h.facing = target.x >= h.x ? 1 : -1;
        if (h.poseTimer <= 0) h.pose = 'walk';
      } else {
        h.facing = target.x >= h.x ? 1 : -1;
        if (h.poseTimer <= 0) h.pose = 'idle';
      }
      return;
    }

    // 4. Active Mode: Move toward target directly and attack once in range
    if (d <= h.derived.attackRange) {
      h.facing = target.x >= h.x ? 1 : -1;
      if (h.attackTimer <= 0) {
        this.performHeroBasicAttack(h, target);
      }
    } else {
      const moveSpeed = 3.8 * (h.buffs.bonusAgi > 0 ? 1.22 : 1.0);
      const dx = target.x - h.x;
      const dy = target.y - h.y;
      const len = Math.max(0.01, Math.hypot(dx, dy));
      h.x = clamp(h.x + (dx / len) * moveSpeed * dt, -9.2, 9.2);
      h.y = clamp(h.y + (dy / len) * moveSpeed * dt, -9.2, 9.2);
      h.facing = dx >= 0 ? 1 : -1;
      if (h.poseTimer <= 0) h.pose = 'walk';
    }
  }

  private selectHeroTarget(h: BattleHero, aliveMobs: BattleMonster[]): BattleMonster {
    // Keep attacking current live target until defeated so heroes (especially Swordman tanks) never ping-pong
    if (h.currentTargetId) {
      const existing = aliveMobs.find((m) => m.uid === h.currentTargetId);
      if (existing) return existing;
    }

    const baseJob = getBaseFirstJob(h.char.job);
    let pool = aliveMobs;

    // Swordman-line (Swordman / Knight / Crusader): prioritize monsters currently attacking other party members!
    if (baseJob === 'swordman') {
      const aliveAllyIds = new Set(
        this.heroes
          .filter((ally) => ally.alive && ally.char.id !== h.char.id)
          .map((ally) => ally.char.id)
      );
      if (aliveAllyIds.size > 0) {
        const threateningAllies = aliveMobs.filter(
          (m) => m.targetHeroId !== null && aliveAllyIds.has(m.targetHeroId)
        );
        if (threateningAllies.length > 0) {
          pool = threateningAllies;
        }
      }
    }

    const tactical = h.char.tacticalMode ?? 'normal';
    const sorted = [...pool];

    if (tactical === 'frontline' || (tactical === 'normal' && baseJob === 'archer')) {
      // Most advanced monsters (smallest x = closest to party side on the left)
      sorted.sort((a, b) => a.x - b.x || dist(h.x, h.y, a.x, a.y) - dist(h.x, h.y, b.x, b.y));
    } else if (tactical === 'backline') {
      // Furthest back monsters (largest x = deepest in enemy backline on the right)
      sorted.sort((a, b) => b.x - a.x || dist(h.x, h.y, a.x, a.y) - dist(h.x, h.y, b.x, b.y));
    } else if (tactical === 'highest_atk') {
      // Monsters with highest average ATK
      sorted.sort(
        (a, b) =>
          b.def.atkMin + b.def.atkMax - (a.def.atkMin + a.def.atkMax) ||
          dist(h.x, h.y, a.x, a.y) - dist(h.x, h.y, b.x, b.y)
      );
    } else if (tactical === 'highest_hp') {
      // Monsters with highest current HP (tie-break by MaxHP then distance)
      sorted.sort(
        (a, b) =>
          b.hp - a.hp || b.maxHp - a.maxHp || dist(h.x, h.y, a.x, a.y) - dist(h.x, h.y, b.x, b.y)
      );
    } else {
      // Normal: nearest alive monster
      sorted.sort((a, b) => dist(h.x, h.y, a.x, a.y) - dist(h.x, h.y, b.x, b.y));
    }

    const chosen = sorted[0];
    h.currentTargetId = chosen.uid;
    return chosen;
  }

  private getEffectiveSkillSpCost(h: BattleHero, skillId: string, lv: number): number {
    const sk = SKILLS_DB[skillId];
    const base = sk?.spCost ? sk.spCost(lv) : 0;
    if (base <= 0) return 0;
    const manaRechargeCut = (h.char.skills.hp_manarecharge ?? 0) * 4;
    const pct = h.cardBonuses.spCostPct - h.buffs.serviceSpCutPct - manaRechargeCut;
    return pct !== 0 ? Math.max(1, Math.ceil(base * Math.max(0.2, 1 + pct / 100))) : base;
  }

  private findReadyOutOfRangeSkillRange(
    h: BattleHero,
    target: BattleMonster,
    distToTarget: number
  ): number | null {
    const loadout = h.char.activeSkillLoadout.slice(0, 5);
    for (const skillId of loadout) {
      const lv = getSkillCastLevel(h.char, skillId);
      const sk = SKILLS_DB[skillId];
      if (!sk || sk.type !== 'active' || lv <= 0) continue;
      if (sk.targetType === 'self' || sk.targetType === 'ally') continue;
      if ((h.cooldowns[skillId] ?? 0) > 0) continue;
      const spCost = this.getEffectiveSkillSpCost(h, skillId, lv);
      if (h.sp < spCost) continue;
      if (skillId === 'mc_mammonite' && this.availableZeny - this.zenySpent < lv * 10) continue;
      if (!this.hasCatalystForSkill(skillId)) continue;
      if (
        (skillId === 'ac_double' ||
          skillId === 'ac_shower' ||
          skillId === 'ac_chargearrow' ||
          skillId === 'ba_musicalstrike' ||
          skillId === 'dc_throwarrow' ||
          skillId === 'sn_sharpshooting' ||
          skillId === 'cg_arrowvulcan' ||
          skillId === 'gy_arrowvulcan') &&
        !this.hasArrowForHero(h)
      ) {
        continue;
      }
      if (skillId === 'tf_steal' && target.stolen) continue;
      if (skillId === 'sm_provoke' && (target.provokeDefCut > 0 || target.hp <= 40)) continue;
      if (skillId === 'pr_lexaeterna' && (target.lexAeterna || target.hp <= 50)) continue;
      if (skillId === 'rg_stripweapon' && target.stripAtkCut > 0) continue;
      if (skillId === 'rg_striparmor' && target.provokeDefCut >= 0.35) continue;
      if (skillId === 'ht_anklesnare' && target.stunTimer > 0.2) continue;

      const effRange = this.getEffectiveSkillRange(h, skillId);
      if (distToTarget > effRange) {
        return effRange;
      }
    }
    return null;
  }

  /**
   * Evaluates skills strictly in the order configured by the player (#1..#5 in activeSkillLoadout).
   * The first ready skill whose tactical condition & range are met will always be cast first.
   */
  private pickHeroSkill(
    h: BattleHero,
    target: BattleMonster,
    aliveMobs: BattleMonster[],
    distToTarget: number
  ): { skillId: string; allyTargetId?: string } | null {
    const loadout = h.char.activeSkillLoadout.slice(0, 5);
    const aliveAllies = this.heroes.filter((a) => a.alive);

    const canCast = (id: string): boolean => {
      const lv = getSkillCastLevel(h.char, id);
      const sk = SKILLS_DB[id];
      if (!sk || sk.type !== 'active' || lv <= 0) return false;
      if ((h.cooldowns[id] ?? 0) > 0) return false;
      const spCost = this.getEffectiveSkillSpCost(h, id, lv);
      if (h.sp < spCost) return false;
      if (id === 'mc_mammonite' && this.availableZeny - this.zenySpent < lv * 10) return false;
      if (!this.hasCatalystForSkill(id)) return false;
      if (
        (id === 'ac_double' ||
          id === 'ac_shower' ||
          id === 'ac_chargearrow' ||
          id === 'ba_musicalstrike' ||
          id === 'dc_throwarrow' ||
          id === 'sn_sharpshooting' ||
          id === 'cg_arrowvulcan' ||
          id === 'gy_arrowvulcan') &&
        !this.hasArrowForHero(h)
      ) {
        return false;
      }
      return true;
    };

    const SELF_BUFF_IDS = new Set([
      'ac_concentration',
      'mc_loud',
      'sm_endure',
      'mg_sight',
      'tf_hiding',
      'kn_twohandquicken',
      'cr_autoguard',
      'cr_reflectshield',
      'cr_spearquicken',
      'sa_autospell',
      'ht_detecting',
      'as_enchantpoison',
      'as_cloaking',
      'bs_maximize',
      'mo_callspirits',
      'mo_steelbody',
      'mo_explosion',
      // Transclass Self Buffs
      'lk_aurablade',
      'lk_parrying',
      'lk_concentration',
      'lk_berserk',
      'pa_sacrifice',
      'hw_magicpower',
      'pf_memorize',
      'pf_doublecasting',
      'sn_sight',
      'asc_edp',
      'st_chasewalk',
      'st_rejectsword',
      'st_preserve',
      'ws_meltdown',
      'ws_cartboost',
      'ws_overthrustmax',
      'ch_soulcollect',
    ]);

    const PARTY_BUFF_IDS = new Set([
      'al_angelus',
      'al_pneuma',
      'sa_flamelauncher',
      'sa_frostweapon',
      'sa_lightningloader',
      'sa_volcano',
      'sa_deluge',
      'sa_violentgale',
      'sa_landprotector',
      'ba_whistle',
      'ba_assassincross',
      'ba_poembragi',
      'ba_appleidun',
      'dc_humming',
      'dc_fortunekiss',
      'dc_serviceforyou',
      'bs_adrenaline',
      'bs_weaponperfect',
      'bs_overthrust',
      'bs_repairweapon',
      'am_cp_weapon',
      'am_cp_armor',
      'am_cp_shield',
      'pr_impositio',
      'pr_suffragium',
      'pr_kyrie',
      'pr_magnificat',
      'pr_gloria',
      'pr_aspersio',
      // Transclass Party Buffs
      'pa_gospel',
      'pf_mindbreaker',
      'sn_windwalk',
      'cg_marionette',
      'cg_hermode',
      'gy_marionette',
      'gy_longingfreedom',
      'cr_fullprotection',
      'hp_assumptio',
    ]);

    for (const skillId of loadout) {
      if (!canCast(skillId)) continue;
      const sk = SKILLS_DB[skillId];
      if (!sk) continue;

      if (skillId === 'al_heal' || skillId === 'am_potionpitcher') {
        const injured = [...aliveAllies]
          .filter((a) => a.hp / a.maxHp < 0.78)
          .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (injured) return { skillId, allyTargetId: injured.char.id };
        continue;
      }

      if (skillId === 'cr_slimpitcher' || skillId === 'hp_basilica') {
        const anyHurt = aliveAllies.some((a) => a.hp / a.maxHp < 0.8);
        if (anyHurt || (skillId === 'hp_basilica' && !this.hasHeroEffect(h, 'hp_basilica'))) {
          return { skillId, allyTargetId: h.char.id };
        }
        continue;
      }

      if (skillId === 'pf_hpconversion') {
        if (h.sp / Math.max(1, h.maxSp) < 0.5 && h.hp / h.maxHp > 0.35) {
          return { skillId, allyTargetId: h.char.id };
        }
        continue;
      }

      if (skillId === 'pr_sanctuary') {
        const anyHurt = aliveAllies.some((a) => a.hp / a.maxHp < 0.8);
        const anyUndeadDemon = aliveMobs.some(
          (m) => m.def.race === 'Undead' || m.def.race === 'Demon'
        );
        if (anyHurt || anyUndeadDemon) return { skillId, allyTargetId: h.char.id };
        continue;
      }

      if (skillId === 'nv_firstaid' || skillId === 'tf_detoxify') {
        if (h.hp / h.maxHp < 0.78) return { skillId, allyTargetId: h.char.id };
        continue;
      }

      if (skillId === 'al_blessing') {
        const unbuffed = aliveAllies.find((a) => !this.hasHeroEffect(a, 'al_blessing'));
        if (unbuffed) return { skillId: 'al_blessing', allyTargetId: unbuffed.char.id };
        continue;
      }

      if (skillId === 'al_incagi') {
        const unbuffed = aliveAllies.find((a) => !this.hasHeroEffect(a, 'al_incagi'));
        if (unbuffed) return { skillId: 'al_incagi', allyTargetId: unbuffed.char.id };
        continue;
      }

      if (PARTY_BUFF_IDS.has(skillId) || SELF_BUFF_IDS.has(skillId)) {
        if (!this.hasHeroEffect(h, skillId)) {
          return { skillId, allyTargetId: h.char.id };
        }
        continue;
      }

      if (skillId === 'tf_steal') {
        if (!target.stolen && distToTarget <= this.getEffectiveSkillRange(h, skillId)) {
          return { skillId: 'tf_steal' };
        }
        continue;
      }

      if (skillId === 'sm_provoke') {
        if (
          target.provokeDefCut === 0 &&
          target.hp > 40 &&
          distToTarget <= this.getEffectiveSkillRange(h, skillId)
        ) {
          return { skillId: 'sm_provoke' };
        }
        continue;
      }

      if (skillId === 'pr_lexaeterna') {
        if (
          !target.lexAeterna &&
          target.hp > 50 &&
          distToTarget <= this.getEffectiveSkillRange(h, skillId)
        ) {
          return { skillId: 'pr_lexaeterna' };
        }
        continue;
      }

      if (skillId === 'rg_stripweapon') {
        if (target.stripAtkCut === 0 && distToTarget <= this.getEffectiveSkillRange(h, skillId)) {
          return { skillId };
        }
        continue;
      }

      if (skillId === 'rg_striparmor') {
        if (target.provokeDefCut < 0.35 && distToTarget <= this.getEffectiveSkillRange(h, skillId)) {
          return { skillId };
        }
        continue;
      }

      if (skillId === 'ht_anklesnare') {
        if (target.stunTimer <= 0.2 && distToTarget <= this.getEffectiveSkillRange(h, skillId)) {
          return { skillId };
        }
        continue;
      }

      if (skillId === 'dc_dontforgetme') {
        if (
          aliveMobs.some((m) => m.provokeDefCut === 0) &&
          distToTarget <= this.getEffectiveSkillRange(h, skillId)
        ) {
          return { skillId };
        }
        continue;
      }

      // Offensive skills (single-target or AoE) strictly respect loadout order & range!
      const effRange = this.getEffectiveSkillRange(h, skillId);
      if (distToTarget <= effRange) {
        return { skillId };
      }
    }

    return null;
  }

  private getRequiredCatalystItemId(skillId: string): number | null {
    if (skillId === 'wz_waterball') return 720; // Aquamarine
    if (skillId === 'pr_sanctuary' || skillId === 'pr_magnus') return 717; // Blue Gemstone
    return null;
  }

  private hasCatalystForSkill(skillId: string): boolean {
    const reqId = this.getRequiredCatalystItemId(skillId);
    if (!reqId) return true;
    return (this.catalystStock[reqId] ?? 0) > 0;
  }

  private consumeCatalystForSkill(skillId: string): boolean {
    const reqId = this.getRequiredCatalystItemId(skillId);
    if (!reqId) return true;
    const avail = this.catalystStock[reqId] ?? 0;
    if (avail <= 0) return false;
    this.catalystStock[reqId] = avail - 1;
    this.arrowsConsumed[reqId] = (this.arrowsConsumed[reqId] ?? 0) + 1;
    return true;
  }

  private startHeroSkill(
    h: BattleHero,
    skillId: string,
    target: BattleMonster,
    allyTargetId: string | null
  ): void {
    const sk = SKILLS_DB[skillId];
    const lv = Math.max(1, getSkillCastLevel(h.char, skillId));
    h.facing = target.x >= h.x ? 1 : -1;

    const baseCast = sk.castTime ? sk.castTime(lv) : 0;
    const dexFactor = Math.max(0.25, 1 - (h.char.baseStats.dex + h.derived.jobBonuses.dex) / 150);
    const freeCastCut = (h.char.skills.sa_castcancel ?? 0) * 3;
    const totalCutPct = Math.min(80, freeCastCut + h.buffs.castTimeCutPct);
    const cardCastMult = 1 + (h.cardBonuses.castTimePct ?? 0) / 100;
    const castDuration = baseCast * dexFactor * Math.max(0.2, 1 - totalCutPct / 100) * cardCastMult;

    if (castDuration > 0.08) {
      roAudio.playCastStart();
      h.casting = {
        skillId,
        skillName: sk.name,
        element: sk.element ?? 'neutral',
        targetId: target.uid,
        allyTargetId,
        elapsed: 0,
        duration: castDuration,
      };
      h.pose = 'cast';
    } else {
      this.executeHeroSkill(h, skillId, target.uid, allyTargetId);
    }
  }

  private executeHeroSkill(
    h: BattleHero,
    skillId: string,
    targetUid: string | null,
    allyTargetId: string | null
  ): void {
    const sk = SKILLS_DB[skillId];
    if (!sk || !h.alive) return;
    const lv = Math.max(1, getSkillCastLevel(h.char, skillId));
    const spCost = this.getEffectiveSkillSpCost(h, skillId, lv);
    if (h.sp < spCost) return;
    if (!this.hasCatalystForSkill(skillId)) return;
    if (
      (skillId === 'ac_double' ||
        skillId === 'ac_shower' ||
        skillId === 'ac_chargearrow' ||
        skillId === 'ba_musicalstrike' ||
        skillId === 'dc_throwarrow' ||
        skillId === 'sn_sharpshooting' ||
        skillId === 'cg_arrowvulcan' ||
        skillId === 'gy_arrowvulcan') &&
      !this.hasArrowForHero(h)
    ) {
      return;
    }

    if (!this.consumeCatalystForSkill(skillId)) return;
    h.sp -= spCost;
    h.cooldowns[skillId] = sk.cooldown ?? 1.5;
    h.globalDelay = 0.45;
    const baseFirst = getBaseFirstJob(h.char.job);
    h.pose =
      baseFirst === 'mage' ||
      h.char.job === 'acolyte' ||
      h.char.job === 'high_acolyte' ||
      h.char.job === 'priest' ||
      h.char.job === 'high_priest'
        ? 'cast'
        : 'attack';
    h.poseTimer = 0.36;
    h.poseDuration = 0.36;

    const learnedLv = h.char.skills[skillId] ?? lv;
    this.spawnText(lv < learnedLv ? `${sk.name} Lv.${lv} !!` : `${sk.name} !!`, h.x, h.y, 'callout');

    const allyTarget =
      (allyTargetId ? this.heroes.find((a) => a.char.id === allyTargetId && a.alive) : null) ?? h;

    // Self / Ally Support Skills
    if (skillId === 'nv_firstaid') {
      const heal = 5;
      const beforeHp = h.hp;
      h.hp = Math.min(h.maxHp, h.hp + heal);
      h.healingDone += Math.max(0, Math.round(h.hp - beforeHp));
      roAudio.playHeal();
      this.vfx.push({ type: 'healPillar', x: h.x, y: h.y, color: '#4ade80', elapsed: 0, duration: 0.55 });
      this.spawnText(`+${heal}`, h.x, h.y, 'heal');
      return;
    }
    if (skillId === 'al_heal') {
      const totalInt = h.char.baseStats.int + h.derived.jobBonuses.int;
      const meditatioMult = 1 + (h.char.skills.hp_meditatio ?? 0) * 0.02;
      const heal = Math.round(
        Math.max(12, Math.floor((h.char.baseLevel + totalInt) / 8) * (4 + lv * 8)) * meditatioMult
      );
      const beforeHp = allyTarget.hp;
      allyTarget.hp = Math.min(allyTarget.maxHp, allyTarget.hp + heal);
      h.healingDone += Math.max(0, Math.round(allyTarget.hp - beforeHp));
      roAudio.playHeal();
      this.vfx.push({ type: 'healPillar', x: allyTarget.x, y: allyTarget.y, color: '#4ade80', elapsed: 0, duration: 0.72 });
      this.spawnText(`+${heal}`, allyTarget.x, allyTarget.y, 'heal');
      return;
    }
    if (skillId === 'al_blessing') {
      const dur = 60 + lv * 18; // Classic Pre-Renewal: up to 240s at Lv 10!
      this.upsertHeroEffect(allyTarget, {
        id: 'al_blessing',
        skillId: 'al_blessing',
        name: `Blessing Lv.${lv} (STR/INT/DEX +${lv})`,
        icon: getSkillIconUrl('al_blessing'),
        duration: dur,
        persistAcrossBattles: true,
        bonusStr: lv,
        bonusInt: lv,
        bonusDex: lv,
      });
      roAudio.playBlessing();
      this.vfx.push({ type: 'buffAura', variant: 'blessing', x: allyTarget.x, y: allyTarget.y, color: '#fde047', elapsed: 0, duration: 0.75 });
      return;
    }
    if (skillId === 'al_incagi') {
      const dur = 60 + lv * 18; // Classic Pre-Renewal: up to 240s at Lv 10!
      this.upsertHeroEffect(allyTarget, {
        id: 'al_incagi',
        skillId: 'al_incagi',
        name: `Increase AGI Lv.${lv} (AGI +${2 + lv})`,
        icon: getSkillIconUrl('al_incagi'),
        duration: dur,
        persistAcrossBattles: true,
        bonusAgi: 2 + lv,
      });
      roAudio.playIncAgi();
      this.vfx.push({ type: 'buffAura', variant: 'agi', x: allyTarget.x, y: allyTarget.y, color: '#38bdf8', elapsed: 0, duration: 0.72 });
      return;
    }
    if (skillId === 'al_angelus') {
      const dur = 30 + lv * 30; // Classic Pre-Renewal: up to 330s at Lv 10!
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'al_angelus',
          skillId: 'al_angelus',
          name: `Angelus Lv.${lv} (VIT DEF +${lv * 5}%)`,
          icon: getSkillIconUrl('al_angelus'),
          duration: dur,
          persistAcrossBattles: true,
          angelusPct: lv * 5,
        });
        this.vfx.push({ type: 'buffAura', variant: 'angelus', x: ally.x, y: ally.y, color: '#fef08a', elapsed: 0, duration: 0.8 });
      }
      roAudio.playAngelus();
      return;
    }
    if (skillId === 'ac_concentration') {
      const pct = (2 + lv) / 100;
      const dur = 60 + lv * 18; // Classic Pre-Renewal: up to 240s at Lv 10!
      const bAgi = Math.max(1, Math.round(h.char.baseStats.agi * pct));
      const bDex = Math.max(1, Math.round(h.char.baseStats.dex * pct));
      this.upsertHeroEffect(h, {
        id: 'ac_concentration',
        skillId: 'ac_concentration',
        name: `Improve Concentration Lv.${lv} (AGI +${bAgi}, DEX +${bDex})`,
        icon: getSkillIconUrl('ac_concentration'),
        duration: dur,
        persistAcrossBattles: true,
        bonusAgi: bAgi,
        bonusDex: bDex,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#fbbf24', elapsed: 0, duration: 0.65 });
      return;
    }
    if (skillId === 'mc_loud') {
      const dur = 300; // Classic Pre-Renewal: 5 minutes!
      this.upsertHeroEffect(h, {
        id: 'mc_loud',
        skillId: 'mc_loud',
        name: 'Crazy Uproar (STR +4)',
        icon: getSkillIconUrl('mc_loud'),
        duration: dur,
        persistAcrossBattles: true,
        bonusStr: 4,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'uproar', x: h.x, y: h.y, color: '#fb923c', elapsed: 0, duration: 0.65 });
      return;
    }
    if (skillId === 'sm_endure') {
      const dur = 10 + lv * 3;
      this.upsertHeroEffect(h, {
        id: 'sm_endure',
        skillId: 'sm_endure',
        name: `Endure Lv.${lv} (MDEF +${lv})`,
        icon: getSkillIconUrl('sm_endure'),
        duration: dur,
        persistAcrossBattles: true,
        endureMdef: lv,
      });
      roAudio.playEndure();
      this.vfx.push({ type: 'buffAura', variant: 'endure', x: h.x, y: h.y, color: '#f59e0b', elapsed: 0, duration: 0.68 });
      return;
    }

    if (skillId === 'mg_sight') {
      this.upsertHeroEffect(h, {
        id: 'mg_sight',
        skillId,
        name: 'Sight (+10 HIT, +6% MATK)',
        icon: getSkillIconUrl(skillId),
        duration: 40,
        persistAcrossBattles: true,
        bonusHit: 10,
        matkBonusPct: 6,
      });
      roAudio.playSight();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#fb923c', elapsed: 0, duration: 0.68 });
      return;
    }

    if (skillId === 'tf_hiding') {
      const dur = 25 + lv * 5;
      const fleeB = 10 + lv * 3;
      const pdB = Math.ceil(lv / 2);
      this.upsertHeroEffect(h, {
        id: 'tf_hiding',
        skillId,
        name: `Hiding Lv.${lv} (+${fleeB} FLEE)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        bonusFlee: fleeB,
        bonusPerfectDodge: pdB,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#94a3b8', elapsed: 0, duration: 0.68 });
      return;
    }

    if (skillId === 'tf_detoxify') {
      const healAmt = Math.max(20, Math.round(h.maxHp * 0.12));
      h.hp = Math.min(h.maxHp, h.hp + healAmt);
      roAudio.playHeal();
      this.vfx.push({ type: 'healPillar', x: h.x, y: h.y, color: '#4ade80', elapsed: 0, duration: 0.55 });
      this.spawnText(`+${healAmt}`, h.x, h.y, 'heal');
      return;
    }

    if (skillId === 'al_pneuma') {
      for (const a of this.heroes) {
        if (!a.alive) continue;
        this.upsertHeroEffect(a, {
          id: 'al_pneuma',
          skillId,
          name: 'Pneuma (+10 DEF, +10 FLEE)',
          icon: getSkillIconUrl(skillId),
          duration: 30,
          persistAcrossBattles: true,
          bonusDef: 10,
          bonusFlee: 10,
        });
        this.vfx.push({ type: 'buffAura', variant: 'angelus', x: a.x, y: a.y, color: '#bae6fd', elapsed: 0, duration: 0.7 });
      }
      roAudio.playBuff();
      return;
    }

    // ==================== 2ND-CLASS SELF & PARTY BUFF / HEAL SKILLS ====================
    const bsDurMult = (h.char.skills.bs_hiltbinding ?? 0) > 0 ? 1.1 : 1.0;

    if (skillId === 'cr_spearquicken') {
      const dur = 30 + lv * 27;
      this.upsertHeroEffect(h, {
        id: 'cr_spearquicken',
        skillId,
        name: `Spear Quicken Lv.${lv} (+30% ASPD, +10 CRIT)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        aspdBonusPct: 30,
        bonusCrit: 10,
        bonusFlee: 10,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'uproar', x: h.x, y: h.y, color: '#fef08a', elapsed: 0, duration: 0.72 });
      return;
    }

    if (skillId === 'sa_landprotector') {
      const dur = 120 + lv * 30;
      const mdefB = 10 + lv * 4;
      const hpPct = lv * 2;
      for (const a of this.heroes) {
        if (!a.alive) continue;
        this.upsertHeroEffect(a, {
          id: 'sa_landprotector',
          skillId,
          name: `Land Protector Lv.${lv} (+${mdefB} MDEF)`,
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          bonusMdef: mdefB,
          bonusMaxHpPct: hpPct,
        });
        this.vfx.push({ type: 'buffAura', variant: 'angelus', x: a.x, y: a.y, color: '#67e8f9', elapsed: 0, duration: 0.72 });
      }
      roAudio.playBuff();
      return;
    }

    if (skillId === 'ht_detecting') {
      const dur = 45 + lv * 10;
      this.upsertHeroEffect(h, {
        id: 'ht_detecting',
        skillId,
        name: `Detect Lv.${lv} (+${8 + lv * 4} HIT, +${lv * 3} CRIT)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        bonusHit: 8 + lv * 4,
        bonusCrit: lv * 3,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#fde047', elapsed: 0, duration: 0.68 });
      return;
    }

    if (skillId === 'as_cloaking') {
      this.upsertHeroEffect(h, {
        id: 'as_cloaking',
        skillId,
        name: `Cloaking Lv.${lv} (+${lv * 5} CRIT, +${lv * 4} FLEE)`,
        icon: getSkillIconUrl(skillId),
        duration: 35,
        persistAcrossBattles: true,
        bonusCrit: lv * 5,
        bonusFlee: lv * 4,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#a855f7', elapsed: 0, duration: 0.68 });
      return;
    }

    if (skillId === 'bs_repairweapon') {
      const dur = Math.round(90 * bsDurMult);
      for (const a of this.heroes) {
        if (!a.alive) continue;
        this.upsertHeroEffect(a, {
          id: 'bs_repairweapon',
          skillId,
          name: 'Weapon Repair (+15 ATK Arma)',
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          bonusWeaponAtk: 15,
        });
        this.vfx.push({ type: 'buffAura', variant: 'uproar', x: a.x, y: a.y, color: '#fbbf24', elapsed: 0, duration: 0.68 });
      }
      roAudio.playBuff();
      return;
    }

    if (skillId === 'am_cp_weapon' || skillId === 'am_cp_armor' || skillId === 'am_cp_shield') {
      const dur = 120;
      for (const a of this.heroes) {
        if (!a.alive) continue;
        this.upsertHeroEffect(a, {
          id: skillId,
          skillId,
          name:
            skillId === 'am_cp_weapon'
              ? `CP Weapon Lv.${lv} (+${5 + lv * 3} ATK)`
              : skillId === 'am_cp_armor'
                ? `CP Armor Lv.${lv} (+${lv * 3} DEF)`
                : `CP Shield Lv.${lv} (+${lv * 2}% HP)`,
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          ...(skillId === 'am_cp_weapon' ? { bonusWeaponAtk: 5 + lv * 3 } : {}),
          ...(skillId === 'am_cp_armor' ? { bonusDef: lv * 3, bonusMdef: lv * 2 } : {}),
          ...(skillId === 'am_cp_shield' ? { bonusDef: lv * 2, bonusMaxHpPct: lv * 2 } : {}),
        });
        this.vfx.push({ type: 'buffAura', variant: 'angelus', x: a.x, y: a.y, color: '#4ade80', elapsed: 0, duration: 0.68 });
      }
      roAudio.playBuff();
      return;
    }

    if (skillId === 'pr_aspersio') {
      const dur = 60 + lv * 30;
      for (const a of this.heroes) {
        if (!a.alive) continue;
        this.upsertHeroEffect(a, {
          id: 'pr_aspersio',
          skillId,
          name: `Aspersio Lv.${lv} (Sagrado +${6 + lv * 2}% ATK)`,
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          elementEndow: 'holy',
          atkBonusPct: 6 + lv * 2,
        });
        this.vfx.push({ type: 'buffAura', variant: 'blessing', x: a.x, y: a.y, color: '#fef9c3', elapsed: 0, duration: 0.72 });
      }
      roAudio.playHolyLight();
      return;
    }

    if (skillId === 'mo_explosion') {
      this.upsertHeroEffect(h, {
        id: 'mo_explosion',
        skillId,
        name: `Fury Lv.${lv} (+${10 + lv * 4} CRIT, +${lv * 4}% ATK)`,
        icon: getSkillIconUrl(skillId),
        duration: 60,
        persistAcrossBattles: true,
        bonusCrit: 10 + lv * 4,
        atkBonusPct: lv * 4,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'uproar', x: h.x, y: h.y, color: '#f97316', elapsed: 0, duration: 0.75 });
      return;
    }

    if (skillId === 'kn_twohandquicken') {
      const dur = 30 + lv * 27;
      this.upsertHeroEffect(h, {
        id: 'kn_twohandquicken',
        skillId,
        name: `Twohand Quicken Lv.${lv} (+30% ASPD, +5 CRIT)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        aspdBonusPct: 30,
        bonusCrit: 5,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'uproar', x: h.x, y: h.y, color: '#fbbf24', elapsed: 0, duration: 0.72 });
      return;
    }

    if (skillId === 'cr_autoguard') {
      const blk = Math.min(30, Math.round(5 + lv * 2.5));
      this.upsertHeroEffect(h, {
        id: 'cr_autoguard',
        skillId,
        name: `Auto Guard Lv.${lv} (${blk}% Bloqueio)`,
        icon: getSkillIconUrl(skillId),
        duration: 300,
        persistAcrossBattles: true,
        blockChancePct: blk,
      });
      roAudio.playEndure();
      this.vfx.push({ type: 'buffAura', variant: 'endure', x: h.x, y: h.y, color: '#fef08a', elapsed: 0, duration: 0.72 });
      return;
    }

    if (skillId === 'cr_reflectshield') {
      const refPct = 10 + lv * 3;
      this.upsertHeroEffect(h, {
        id: 'cr_reflectshield',
        skillId,
        name: `Reflect Shield Lv.${lv} (Reflete ${refPct}%)`,
        icon: getSkillIconUrl(skillId),
        duration: 300,
        persistAcrossBattles: true,
        reflectPct: refPct,
      });
      roAudio.playEndure();
      this.vfx.push({ type: 'buffAura', variant: 'angelus', x: h.x, y: h.y, color: '#38bdf8', elapsed: 0, duration: 0.75 });
      return;
    }

    if (skillId === 'sa_autospell') {
      this.upsertHeroEffect(h, {
        id: 'sa_autospell',
        skillId,
        name: `Hindsight Lv.${lv} (Auto-Bolt)`,
        icon: getSkillIconUrl(skillId),
        duration: 240,
        persistAcrossBattles: true,
        autoSpellLv: lv,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#c084fc', elapsed: 0, duration: 0.72 });
      return;
    }

    if (skillId === 'sa_flamelauncher' || skillId === 'sa_frostweapon' || skillId === 'sa_lightningloader') {
      const el: RoElement =
        skillId === 'sa_flamelauncher' ? 'fire' : skillId === 'sa_frostweapon' ? 'water' : 'wind';
      const elLabel = el === 'fire' ? 'Fogo' : el === 'water' ? 'Água' : 'Vento';
      const col = el === 'fire' ? '#f97316' : el === 'water' ? '#38bdf8' : '#fde047';
      const dur = 180 + lv * 180;
      const atkPct = 6 + lv * 2;
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: skillId,
          skillId,
          name: `${sk.name} Lv.${lv} (${elLabel} +${atkPct}% ATK)`,
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          elementEndow: el,
          atkBonusPct: atkPct,
        });
        this.vfx.push({ type: 'buffAura', variant: 'blessing', x: ally.x, y: ally.y, color: col, elapsed: 0, duration: 0.75 });
      }
      roAudio.playBuff();
      return;
    }

    if (skillId === 'sa_volcano' || skillId === 'sa_deluge' || skillId === 'sa_violentgale') {
      const dur = 120 + lv * 30;
      const col =
        skillId === 'sa_volcano' ? '#f97316' : skillId === 'sa_deluge' ? '#38bdf8' : '#a7f3d0';
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: skillId,
          skillId,
          name:
            skillId === 'sa_volcano'
              ? `Volcano Lv.${lv} (+${10 + lv * 4} ATK)`
              : skillId === 'sa_deluge'
                ? `Deluge Lv.${lv} (+${5 + lv * 2}% MaxHP)`
                : `Whirlwind Lv.${lv} (+${3 + lv * 3} FLEE)`,
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          ...(skillId === 'sa_volcano' ? { bonusWeaponAtk: 10 + lv * 4 } : {}),
          ...(skillId === 'sa_deluge' ? { appleIdunPct: 5 + lv * 2 } : {}),
          ...(skillId === 'sa_violentgale' ? { bonusFlee: 3 + lv * 3 } : {}),
        });
        this.vfx.push({ type: 'songWave', x: ally.x, y: ally.y, color: col, elapsed: 0, duration: 0.78 });
      }
      roAudio.playAngelus();
      return;
    }

    if (
      skillId === 'ba_whistle' ||
      skillId === 'ba_assassincross' ||
      skillId === 'ba_poembragi' ||
      skillId === 'ba_appleidun'
    ) {
      const dur = 120;
      const col =
        skillId === 'ba_whistle'
          ? '#7dd3fc'
          : skillId === 'ba_assassincross'
            ? '#fb923c'
            : skillId === 'ba_poembragi'
              ? '#c084fc'
              : '#fde047';
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        if (skillId === 'ba_whistle') {
          this.upsertHeroEffect(ally, {
            id: skillId,
            skillId,
            name: `A Whistle Lv.${lv} (+${lv * 2} FLEE, +${Math.ceil(lv / 2)} PD)`,
            icon: getSkillIconUrl(skillId),
            duration: dur,
            persistAcrossBattles: true,
            bonusFlee: lv * 2,
            bonusPerfectDodge: Math.ceil(lv / 2),
          });
        } else if (skillId === 'ba_assassincross') {
          this.upsertHeroEffect(ally, {
            id: skillId,
            skillId,
            name: `Assassin Cross of Sunset Lv.${lv} (+${5 + lv * 2}% ASPD)`,
            icon: getSkillIconUrl(skillId),
            duration: dur,
            persistAcrossBattles: true,
            aspdBonusPct: 5 + lv * 2,
          });
        } else if (skillId === 'ba_poembragi') {
          this.upsertHeroEffect(ally, {
            id: skillId,
            skillId,
            name: `Poem of Bragi Lv.${lv} (-${lv * 4}% Cast, +${Math.ceil(lv / 2)} INT)`,
            icon: getSkillIconUrl(skillId),
            duration: dur,
            persistAcrossBattles: true,
            castTimeCutPct: lv * 4,
            bonusInt: Math.ceil(lv / 2),
          });
        } else {
          this.upsertHeroEffect(ally, {
            id: skillId,
            skillId,
            name: `Apple of Idun Lv.${lv} (+${5 + lv * 2}% MaxHP)`,
            icon: getSkillIconUrl(skillId),
            duration: dur,
            persistAcrossBattles: true,
            appleIdunPct: 5 + lv * 2,
          });
          const heal = Math.round(ally.maxHp * ((4 + lv) / 100));
          const before = ally.hp;
          ally.hp = Math.min(ally.maxHp, ally.hp + heal);
          h.healingDone += Math.max(0, Math.round(ally.hp - before));
          this.spawnText(`+${heal}`, ally.x, ally.y, 'heal');
        }
        this.vfx.push({ type: 'songWave', x: ally.x, y: ally.y, color: col, elapsed: 0, duration: 0.85 });
      }
      roAudio.playBlessing();
      return;
    }

    if (skillId === 'dc_humming' || skillId === 'dc_fortunekiss' || skillId === 'dc_serviceforyou') {
      const dur = 120;
      const col =
        skillId === 'dc_humming'
          ? '#f472b6'
          : skillId === 'dc_fortunekiss'
            ? '#fde047'
            : '#67e8f9';
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        if (skillId === 'dc_humming') {
          this.upsertHeroEffect(ally, {
            id: skillId,
            skillId,
            name: `Focus Ballet Lv.${lv} (+${lv * 3} HIT, +${Math.ceil(lv / 2)} DEX)`,
            icon: getSkillIconUrl(skillId),
            duration: dur,
            persistAcrossBattles: true,
            bonusHit: lv * 3,
            bonusDex: Math.ceil(lv / 2),
          });
        } else if (skillId === 'dc_fortunekiss') {
          this.upsertHeroEffect(ally, {
            id: skillId,
            skillId,
            name: `Lady Luck Lv.${lv} (+${10 + lv * 2} CRIT, +${Math.ceil(lv / 2)} LUK)`,
            icon: getSkillIconUrl(skillId),
            duration: dur,
            persistAcrossBattles: true,
            bonusCrit: 10 + lv * 2,
            bonusLuk: Math.ceil(lv / 2),
          });
        } else {
          const spCut = Math.round(10 + lv * 2.5);
          this.upsertHeroEffect(ally, {
            id: skillId,
            skillId,
            name: `Gypsy's Kiss Lv.${lv} (-${spCut}% SP Cost)`,
            icon: getSkillIconUrl(skillId),
            duration: dur,
            persistAcrossBattles: true,
            serviceSpCutPct: spCut,
          });
          const spRestore = Math.round(ally.maxSp * ((6 + lv) / 100));
          ally.sp = Math.min(ally.maxSp, ally.sp + spRestore);
        }
        this.vfx.push({ type: 'songWave', x: ally.x, y: ally.y, color: col, elapsed: 0, duration: 0.85 });
      }
      roAudio.playBlessing();
      return;
    }

    if (skillId === 'as_enchantpoison') {
      const dur = 30 + lv * 15;
      this.upsertHeroEffect(h, {
        id: 'as_enchantpoison',
        skillId,
        name: `Enchant Poison Lv.${lv} (Veneno +${5 + lv}% ATK)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        elementEndow: 'poison',
        atkBonusPct: 5 + lv,
      });
      roAudio.playEnvenom();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#c084fc', elapsed: 0, duration: 0.68 });
      return;
    }

    if (skillId === 'bs_adrenaline') {
      const dur = Math.round((30 + lv * 30) * bsDurMult);
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        const pct = ally.char.id === h.char.id ? 30 : 20;
        this.upsertHeroEffect(ally, {
          id: 'bs_adrenaline',
          skillId,
          name: `Adrenaline Rush Lv.${lv} (+${pct}% ASPD)`,
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          aspdBonusPct: pct,
        });
        this.vfx.push({ type: 'buffAura', variant: 'uproar', x: ally.x, y: ally.y, color: '#fb923c', elapsed: 0, duration: 0.7 });
      }
      roAudio.playBuff();
      return;
    }

    if (skillId === 'bs_weaponperfect') {
      const dur = Math.round((10 + lv * 10) * bsDurMult);
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'bs_weaponperfect',
          skillId,
          name: `Weapon Perfection Lv.${lv} (100% P/M/G)`,
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          weaponPerfection: true,
        });
        this.vfx.push({ type: 'buffAura', variant: 'focus', x: ally.x, y: ally.y, color: '#fef08a', elapsed: 0, duration: 0.65 });
      }
      roAudio.playBuff();
      return;
    }

    if (skillId === 'bs_overthrust') {
      const dur = Math.round((20 + lv * 20) * bsDurMult);
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'bs_overthrust',
          skillId,
          name: `Power Thrust Lv.${lv} (+${lv * 5}% ATK)`,
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          atkBonusPct: lv * 5,
        });
        this.vfx.push({ type: 'buffAura', variant: 'uproar', x: ally.x, y: ally.y, color: '#ef4444', elapsed: 0, duration: 0.68 });
      }
      roAudio.playBuff();
      return;
    }

    if (skillId === 'bs_maximize') {
      const dur = Math.round((60 + lv * 24) * bsDurMult);
      this.upsertHeroEffect(h, {
        id: 'bs_maximize',
        skillId,
        name: `Maximize Power Lv.${lv} (ATK Máx. +${lv * 3}%)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        maximizePower: true,
        atkBonusPct: lv * 3,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'endure', x: h.x, y: h.y, color: '#f59e0b', elapsed: 0, duration: 0.72 });
      return;
    }

    if (skillId === 'am_potionpitcher') {
      const researchLv = h.char.skills.am_learningpotion ?? 0;
      const baseHeal = 220 + lv * 165;
      const heal = Math.round(baseHeal * (1 + researchLv * 0.05));
      const before = allyTarget.hp;
      allyTarget.hp = Math.min(allyTarget.maxHp, allyTarget.hp + heal);
      h.healingDone += Math.max(0, Math.round(allyTarget.hp - before));
      roAudio.playHeal();
      this.vfx.push({ type: 'healPillar', x: allyTarget.x, y: allyTarget.y, color: '#4ade80', elapsed: 0, duration: 0.72 });
      this.spawnText(`+${heal}`, allyTarget.x, allyTarget.y, 'heal');
      return;
    }

    if (skillId === 'pr_impositio') {
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'pr_impositio',
          skillId,
          name: `Impositio Manus Lv.${lv} (+${lv * 5} ATK Arma)`,
          icon: getSkillIconUrl(skillId),
          duration: 120,
          persistAcrossBattles: true,
          bonusWeaponAtk: lv * 5,
        });
        this.vfx.push({ type: 'buffAura', variant: 'blessing', x: ally.x, y: ally.y, color: '#fde047', elapsed: 0, duration: 0.7 });
      }
      roAudio.playBlessing();
      return;
    }

    if (skillId === 'pr_suffragium') {
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'pr_suffragium',
          skillId,
          name: `Suffragium Lv.${lv} (-${lv * 15}% Cast Time)`,
          icon: getSkillIconUrl(skillId),
          duration: 60,
          persistAcrossBattles: true,
          castTimeCutPct: lv * 15,
        });
        this.vfx.push({ type: 'buffAura', variant: 'agi', x: ally.x, y: ally.y, color: '#93c5fd', elapsed: 0, duration: 0.68 });
      }
      roAudio.playIncAgi();
      return;
    }

    if (skillId === 'pr_kyrie') {
      const pct = Math.round(10 + lv * 2.5);
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'pr_kyrie',
          skillId,
          name: `Kyrie Eleison Lv.${lv} (-${pct}% Dano)`,
          icon: getSkillIconUrl(skillId),
          duration: 120,
          persistAcrossBattles: true,
          kyrieShieldPct: pct,
        });
        this.vfx.push({ type: 'buffAura', variant: 'angelus', strName: 'kyrie', x: ally.x, y: ally.y, color: '#bae6fd', elapsed: 0, duration: 0.78 });
      }
      roAudio.playAngelus();
      return;
    }

    if (skillId === 'pr_magnificat') {
      const dur = 30 + lv * 15;
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'pr_magnificat',
          skillId,
          name: `Magnificat Lv.${lv} (2× Regen HP/SP)`,
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          magnificat: true,
        });
        this.vfx.push({ type: 'buffAura', variant: 'blessing', strName: 'magnificat', x: ally.x, y: ally.y, color: '#e0f2fe', elapsed: 0, duration: 0.8 });
      }
      roAudio.playAngelus();
      return;
    }

    if (skillId === 'pr_gloria') {
      const dur = 20 + lv * 10;
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'pr_gloria',
          skillId,
          name: `Gloria Lv.${lv} (+30 LUK)`,
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          bonusLuk: 30,
        });
        this.vfx.push({ type: 'buffAura', variant: 'blessing', strName: 'gloria', x: ally.x, y: ally.y, color: '#fef9c3', elapsed: 0, duration: 0.78 });
      }
      roAudio.playBlessing();
      return;
    }

    if (skillId === 'pr_sanctuary') {
      const healAmt = 100 + lv * 75;
      roAudio.playHeal();
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        const before = ally.hp;
        ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
        h.healingDone += Math.max(0, Math.round(ally.hp - before));
        this.vfx.push({ type: 'healPillar', x: ally.x, y: ally.y, color: '#86efac', elapsed: 0, duration: 0.8 });
        this.spawnText(`+${healAmt}`, ally.x, ally.y, 'heal');
      }
      for (const m of this.monsters) {
        if (m.alive && (m.def.race === 'Undead' || m.def.race === 'Demon')) {
          const holyDmg = Math.max(healAmt, calculatePlayerMagicDamage(h.derived, m.def, 1.5, 'holy'));
          this.vfx.push({ type: 'holyLight', x: m.x, y: m.y, color: '#fef08a', elapsed: 0, duration: 0.55 });
          this.applyDamageToMonster(h, m, holyDmg, 'skill', 0.1);
        }
      }
      return;
    }

    if (skillId === 'mo_callspirits') {
      this.upsertHeroEffect(h, {
        id: 'mo_callspirits',
        skillId,
        name: `Spirit Spheres ×${lv} (+${lv * 3} ATK)`,
        icon: getSkillIconUrl(skillId),
        duration: 180,
        persistAcrossBattles: true,
        spiritSpheres: lv,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#38bdf8', elapsed: 0, duration: 0.7 });
      return;
    }

    if (skillId === 'mo_steelbody') {
      const dur = 30 + lv * 30;
      this.upsertHeroEffect(h, {
        id: 'mo_steelbody',
        skillId,
        name: `Mental Strength Lv.${lv} (+60 DEF/MDEF)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        steelBody: true,
      });
      roAudio.playEndure();
      this.vfx.push({ type: 'buffAura', variant: 'endure', x: h.x, y: h.y, color: '#fbbf24', elapsed: 0, duration: 0.85 });
      return;
    }

    const target =
      this.monsters.find((m) => m.uid === targetUid && m.alive) ??
      this.monsters.find((m) => m.alive) ??
      null;
    if (!target) return;

    // Thief Steal!
    if (skillId === 'tf_steal') {
      target.stolen = true;
      roAudio.playSteal();
      this.vfx.push({
        type: 'stealSwirl',
        x: target.x,
        y: target.y,
        color: '#fde047',
        elapsed: 0,
        duration: 0.45,
        seed: Math.random() * Math.PI * 2,
      });
      const dex = h.char.baseStats.dex + h.derived.jobBonuses.dex;
      const chance = Math.min(85, 14 + lv * 6 + Math.max(0, dex - target.def.stats.dex));
      if (Math.random() * 100 < chance) {
        const stealable = target.def.drops.filter((d) => !d.stealProtected);
        if (stealable.length > 0) {
          const picked = stealable[Math.floor(Math.random() * stealable.length)];
          const kept = this.addDrop(picked.itemId, 1, true);
          roAudio.playCoin();
          const iName = ITEMS_DB[picked.itemId]?.name ?? 'Item';
          this.spawnText(
            kept ? `Stole ${iName}!` : `Peso Cheio! (${iName})`,
            target.x,
            target.y,
            kept ? 'loot' : 'miss'
          );
          return;
        }
      }
      this.spawnText('Steal Failed', target.x, target.y, 'miss');
      return;
    }

    if (skillId === 'sm_provoke') {
      target.provokeDefCut = (5 + lv * 5) / 100;
      roAudio.playProvoke();
      this.vfx.push({
        type: 'provoke',
        x: target.x,
        y: target.y,
        color: '#ef4444',
        elapsed: 0,
        duration: 0.65,
      });
      this.spawnText('DEF DOWN', target.x, target.y, 'poison');
      return;
    }

    // Offensive Magic Bolts: Authentic multi-bolt falling spears / icicles / lightning strikes!
    if (skillId === 'mg_firebolt' || skillId === 'mg_coldbolt' || skillId === 'mg_lightningbolt') {
      const el: RoElement =
        skillId === 'mg_firebolt' ? 'fire' : skillId === 'mg_coldbolt' ? 'water' : 'wind';
      const vfxType: BattleVfx['type'] =
        el === 'fire' ? 'fireBolt' : el === 'water' ? 'coldBolt' : 'lightningBolt';
      const color = el === 'fire' ? '#f97316' : el === 'water' ? '#38bdf8' : '#fde047';
      if (el === 'water') roAudio.playIce();
      else if (el === 'fire') roAudio.playFireBolt();
      else roAudio.playThunder();

      const boltVisualCount = Math.max(1, Math.min(8, lv));
      for (let bi = 0; bi < boltVisualCount; bi++) {
        const ox = (Math.random() - 0.5) * 0.65;
        const oy = (Math.random() - 0.5) * 0.3;
        this.vfx.push({
          type: vfxType,
          x: target.x + ox,
          y: target.y + oy,
          targetUid: target.uid,
          offsetX: ox,
          offsetY: oy,
          color,
          elapsed: 0,
          duration: el === 'wind' ? 0.36 : 0.42,
          delay: bi * 0.055,
          seed: bi * 1.93 + Math.random() * 6,
        });
      }

      const perHit = calculatePlayerMagicDamage(h.derived, target.def, 1.0, el);
      const total = perHit * lv;
      // Impact matches bolt touchdown: fire/cold lands at 0.34*0.42=0.143s, lightning strikes at 0.06s
      const boltImpactDelay = el === 'wind' ? 0.06 : 0.14;
      this.applyDamageToMonster(h, target, total, 'skill', boltImpactDelay);

      // Professor Double Casting: chance to cast a second full Elemental Bolt immediately!
      if (
        h.buffs.doubleCastChancePct > 0 &&
        target.alive &&
        Math.random() * 100 < h.buffs.doubleCastChancePct
      ) {
        this.spawnText('Double Cast !!', h.x, h.y, 'callout', 0.18);
        for (let bi = 0; bi < Math.min(5, boltVisualCount); bi++) {
          const ox = (Math.random() - 0.5) * 0.75;
          const oy = (Math.random() - 0.5) * 0.35;
          this.vfx.push({
            type: vfxType,
            x: target.x + ox,
            y: target.y + oy,
            targetUid: target.uid,
            offsetX: ox,
            offsetY: oy,
            color,
            elapsed: 0,
            duration: el === 'wind' ? 0.34 : 0.38,
            delay: 0.24 + bi * 0.05,
            seed: bi * 2.71 + Math.random() * 6,
          });
        }
        const total2 = calculatePlayerMagicDamage(h.derived, target.def, 1.0, el) * lv;
        this.applyDamageToMonster(h, target, total2, 'skill', 0.24 + boltImpactDelay);
      }
      return;
    }

    if (skillId === 'mg_soulstrike') {
      const hits = Math.max(1, Math.ceil(lv / 2));
      roAudio.playSoulStrike();
      for (let si = 0; si < hits; si++) {
        this.vfx.push({
          type: 'soulStrike',
          startX: h.x,
          startY: h.y,
          x: target.x,
          y: target.y,
          targetUid: target.uid,
          color: '#e9d5ff',
          elapsed: 0,
          duration: 0.44,
          delay: si * 0.065,
          seed: (si - (hits - 1) / 2) * 1.15,
        });
      }
      const dmg = calculatePlayerMagicDamage(h.derived, target.def, 1.0, 'ghost') * hits;
      this.applyDamageToMonster(h, target, dmg, 'skill', 0.24);
      return;
    }

    if (skillId === 'al_holylight') {
      roAudio.playHolyLight();
      const dmg = calculatePlayerMagicDamage(h.derived, target.def, 1.25, 'holy');
      this.vfx.push({
        type: 'holyLight',
        x: target.x,
        y: target.y,
        targetUid: target.uid,
        color: '#fef08a',
        elapsed: 0,
        duration: 0.58,
      });
      this.applyDamageToMonster(h, target, dmg, 'skill', 0.12);
      return;
    }

    if (skillId === 'mg_napalmbeat' || skillId === 'mg_fireball') {
      const el: RoElement = skillId === 'mg_fireball' ? 'fire' : 'ghost';
      if (skillId === 'mg_fireball') roAudio.playFireBall();
      else roAudio.playNapalmBeat();
      if (skillId === 'mg_fireball') {
        this.shakeIntensity = Math.max(this.shakeIntensity, 4.5);
        this.vfx.push({
          type: 'fireBall',
          startX: h.x,
          startY: h.y,
          x: target.x,
          y: target.y,
          targetUid: target.uid,
          color: '#f97316',
          radius: 3.3,
          elapsed: 0,
          duration: 0.72,
          seed: Math.random() * Math.PI * 2,
        });
      } else {
        this.vfx.push({
          type: 'napalmBeat',
          x: target.x,
          y: target.y,
          targetUid: target.uid,
          color: '#c084fc',
          radius: 3.1,
          elapsed: 0,
          duration: 0.56,
          seed: Math.random() * Math.PI * 2,
        });
      }
      const mult = (70 + lv * 10) / 100;
      const hitDelay = skillId === 'mg_fireball' ? 0.24 : 0.1;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 3.6) {
          const dmg = calculatePlayerMagicDamage(h.derived, m.def, mult, el);
          this.applyDamageToMonster(h, m, dmg, 'skill', hitDelay);
        }
      }
      return;
    }

    if (skillId === 'mg_frostdiver') {
      roAudio.playIce();
      this.vfx.push({
        type: 'frostDiver',
        x: target.x,
        y: target.y,
        color: '#38bdf8',
        elapsed: 0,
        duration: 0.62,
        radius: 1.5,
      });
      const mult = (100 + lv * 10) / 100;
      const dmg = calculatePlayerMagicDamage(h.derived, target.def, mult, 'water');
      this.applyDamageToMonster(h, target, dmg, 'skill', 0.12);
      if (!target.def.behavior.includes('MVP Boss') && Math.random() * 100 < 35 + lv * 3) {
        target.stunTimer = Math.max(target.stunTimer, 2.4 + lv * 0.18);
        this.spawnText('Congelado!', target.x, target.y, 'callout', 0.14);
      }
      return;
    }

    if (skillId === 'mg_thunderstorm') {
      roAudio.playThunder();
      this.shakeIntensity = Math.max(this.shakeIntensity, 4.2);
      const strikes = Math.min(5, Math.max(2, Math.ceil(lv / 2)));
      for (let i = 0; i < strikes; i++) {
        this.vfx.push({
          type: 'thunderstorm',
          x: target.x + (i === 0 ? 0 : (Math.random() - 0.5) * 2.2),
          y: target.y + (i === 0 ? 0 : (Math.random() - 0.5) * 1.2),
          color: '#fde047',
          elapsed: 0,
          duration: 0.68,
          delay: i * 0.08,
          seed: i * 2.1,
        });
      }
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 3.4) {
          const perHit = calculatePlayerMagicDamage(h.derived, m.def, 0.8, 'wind');
          this.applyDamageToMonster(h, m, perHit * lv, 'skill', 0.16);
        }
      }
      return;
    }

    if (skillId === 'mg_stonecurse') {
      roAudio.playCastStart();
      this.vfx.push({
        type: 'stoneCurse',
        x: target.x,
        y: target.y,
        color: '#b45309',
        radius: 1.4,
        elapsed: 0,
        duration: 0.68,
      });
      const mult = (110 + lv * 15) / 100;
      const dmg = calculatePlayerMagicDamage(h.derived, target.def, mult, 'earth');
      this.applyDamageToMonster(h, target, dmg, 'skill', 0.1);
      if (!target.def.behavior.includes('MVP Boss') && Math.random() * 100 < 25 + lv * 4) {
        target.stunTimer = Math.max(target.stunTimer, 2.8 + lv * 0.2);
        this.spawnText('Petrificado!', target.x, target.y, 'callout', 0.12);
      }
      return;
    }

    // Physical Offensive Skills
    if (skillId === 'sm_bash') {
      roAudio.playBash();
      const hasFatal = (h.char.skills.sm_fatalblow ?? 0) > 0;
      const mult = (100 + lv * 30 + (hasFatal ? 10 : 0)) / 100;
      const el: RoElement = h.buffs.fireEndowTimer > 0 ? 'fire' : 'neutral';
      const res = calculatePlayerPhysicalDamage(h.derived, target.def, mult, el, lv * 5, 0, target.provokeDefCut, false);
      this.vfx.push({
        type: 'bashSlash',
        strName: 'bash',
        x: target.x,
        y: target.y,
        targetUid: target.uid,
        color: el === 'fire' ? '#fb923c' : '#fde047',
        elapsed: 0,
        duration: 0.42,
        seed: h.facing,
      });
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.shakeIntensity = Math.max(this.shakeIntensity, 2.5);
        this.applyDamageToMonster(h, target, res.damage, 'skill', 0);
        const stunChance = (lv >= 6 ? (lv - 5) * 0.05 : 0) + (hasFatal ? 0.15 : 0);
        if (stunChance > 0 && !target.def.behavior.includes('MVP Boss') && Math.random() < stunChance) {
          target.stunTimer = Math.max(target.stunTimer, 2.5);
        }
      }
      return;
    }

    if (skillId === 'ac_chargearrow') {
      const arrowRes = this.tryConsumeArrow(h);
      if (!arrowRes.ok) return;
      const el = this.getHeroAtkElement(h, arrowRes.element);
      roAudio.playArrow();
      this.vfx.push({
        type: 'arrow',
        startX: h.x,
        startY: h.y,
        x: target.x,
        y: target.y,
        targetUid: target.uid,
        color: '#fef08a',
        elapsed: 0,
        duration: 0.2,
      });
      const res = this.calcHeroPhys(h, target, 1.6, el, 20);
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.applyDamageToMonster(h, target, res.damage, 'skill', 0.1);
        target.attackTimer += 0.9;
        if (!target.def.behavior.includes('MVP Boss')) {
          target.stunTimer = Math.max(target.stunTimer, 0.8);
        }
      }
      return;
    }

    if (skillId === 'mg_firewall') {
      roAudio.playFireBall();
      this.vfx.push({ type: 'firePillar', x: target.x, y: target.y, color: '#f97316', radius: 3.4, elapsed: 0, duration: 0.8 });
      const hits = Math.min(6, 2 + Math.floor(lv / 2));
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 3.6) {
          const perHit = calculatePlayerMagicDamage(h.derived, m.def, 0.55, 'fire');
          for (let i = 0; i < hits; i++) {
            this.applyDamageToMonster(h, m, perHit, 'skill', 0.08 + i * 0.1);
          }
          m.attackTimer += 0.65;
        }
      }
      return;
    }

    if (skillId === 'tf_sprinklesand' || skillId === 'tf_throwstone') {
      roAudio.playSlash(false);
      const isSand = skillId === 'tf_sprinklesand';
      const res = this.calcHeroPhys(h, target, isSand ? 1.3 : 1.15, isSand ? 'earth' : 'neutral', 15);
      this.vfx.push({ type: 'hitRing', x: target.x, y: target.y, color: isSand ? '#d97706' : '#cbd5e1', elapsed: 0, duration: 0.36 });
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.applyDamageToMonster(h, target, res.damage, 'skill', 0);
        if (!target.def.behavior.includes('MVP Boss') && Math.random() < (isSand ? 0.25 : 0.15)) {
          target.stunTimer = Math.max(target.stunTimer, 2.0);
        }
      }
      return;
    }

    if (skillId === 'al_decagi') {
      roAudio.playProvoke();
      this.vfx.push({ type: 'provoke', x: target.x, y: target.y, color: '#a855f7', elapsed: 0, duration: 0.55 });
      target.provokeDefCut = Math.max(target.provokeDefCut, (10 + lv) / 100);
      target.attackTimer += 0.8 + lv * 0.12;
      this.spawnText('AGI - / SLOW', target.x, target.y, 'poison');
      return;
    }

    if (skillId === 'sm_magnum') {
      roAudio.playMagnumBreak();
      this.upsertHeroEffect(h, {
        id: 'sm_magnum_fire',
        skillId: 'sm_magnum',
        name: 'Magnum Break (Fogo +20%)',
        icon: getSkillIconUrl('sm_magnum'),
        duration: 10,
        persistAcrossBattles: true,
        fireEndow: true,
      });
      this.shakeIntensity = Math.max(this.shakeIntensity, 6.5);
      this.vfx.push({
        type: 'magnumBreak',
        x: h.x,
        y: h.y,
        color: '#f97316',
        radius: 3.4,
        elapsed: 0,
        duration: 0.72,
        seed: Math.random() * Math.PI * 2,
      });
      const mult = (100 + lv * 20) / 100;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, h.x, h.y) <= 3.6) {
          const res = calculatePlayerPhysicalDamage(h.derived, m.def, mult, 'fire', 10, 0, m.provokeDefCut, false);
          if (!res.isMiss) this.applyDamageToMonster(h, m, res.damage, 'skill', 0.08);
        }
      }
      return;
    }

    if (skillId === 'ac_double') {
      const arrowRes = this.tryConsumeArrow(h);
      if (!arrowRes.ok) return;
      const arrowEl: RoElement = h.buffs.fireEndowTimer > 0 ? 'fire' : arrowRes.element;
      const arrowColor =
        arrowEl === 'fire' ? '#f97316' : arrowEl === 'holy' ? '#fef9c3' : '#fde047';
      roAudio.playDoubleStrafe();
      const mult = (180 + lv * 20) / 100;
      // Classic RO Double Strafe white radial starburst burst around the Archer!
      this.vfx.push({
        type: 'doubleStrafeBurst',
        x: h.x,
        y: h.y,
        color: '#fffef2',
        elapsed: 0,
        duration: 0.36,
        seed: Math.random() * Math.PI * 2,
      });
      // Twin rapid arrows streaking to target
      this.vfx.push({
        type: 'arrow',
        x: target.x,
        y: target.y,
        targetUid: target.uid,
        startX: h.x,
        startY: h.y,
        color: arrowColor,
        elapsed: 0,
        duration: 0.18,
        delay: 0,
        seed: -1,
      });
      this.vfx.push({
        type: 'arrow',
        x: target.x,
        y: target.y,
        targetUid: target.uid,
        startX: h.x,
        startY: h.y,
        color: arrowColor,
        elapsed: 0,
        duration: 0.18,
        delay: 0.08,
        seed: 1,
      });
      const res = calculatePlayerPhysicalDamage(h.derived, target.def, mult, arrowEl, 10, 0, target.provokeDefCut, false);
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.applyDamageToMonster(h, target, Math.max(1, Math.round(res.damage / 2)), 'skill', 0.16);
        this.applyDamageToMonster(h, target, Math.max(1, Math.round(res.damage / 2)), 'skill', 0.24);
      }
      return;
    }

    if (skillId === 'ac_shower') {
      const arrowRes = this.tryConsumeArrow(h);
      if (!arrowRes.ok) return;
      const arrowEl: RoElement = h.buffs.fireEndowTimer > 0 ? 'fire' : arrowRes.element;
      const ringColor =
        arrowEl === 'fire' ? '#f97316' : arrowEl === 'holy' ? '#fef9c3' : '#fef08a';
      roAudio.playArrow();
      this.vfx.push({
        type: 'doubleStrafeBurst',
        x: h.x,
        y: h.y,
        color: '#fffef2',
        elapsed: 0,
        duration: 0.28,
        radius: 0.78,
        seed: Math.random() * Math.PI * 2,
      });
      this.vfx.push({
        type: 'arrowShower',
        x: target.x,
        y: target.y,
        color: ringColor,
        radius: 3.4,
        elapsed: 0,
        duration: 0.62,
        seed: Math.random() * Math.PI * 2,
      });
      const mult = (75 + lv * 5) / 100;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 3.8) {
          const res = calculatePlayerPhysicalDamage(h.derived, m.def, mult, arrowEl, 5, 0, m.provokeDefCut, false);
          if (!res.isMiss) this.applyDamageToMonster(h, m, res.damage, 'skill', 0.16);
        }
      }
      return;
    }

    if (skillId === 'tf_envenom') {
      roAudio.playEnvenom();
      const res = calculatePlayerPhysicalDamage(h.derived, target.def, 1.0, 'poison', 0, lv * 15, target.provokeDefCut, false);
      this.vfx.push({
        type: 'envenomSlash',
        x: target.x,
        y: target.y,
        color: '#c084fc',
        elapsed: 0,
        duration: 0.48,
        seed: Math.random() * Math.PI * 2,
      });
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.applyDamageToMonster(h, target, res.damage, 'skill', 0);
        if (Math.random() < 0.14 + lv * 0.04) {
          target.poisonTimer = 8;
        }
      }
      return;
    }

    if (skillId === 'mc_mammonite') {
      this.zenySpent += lv * 10;
      roAudio.playMammonite();
      const mult = (100 + lv * 50) / 100;
      const res = calculatePlayerPhysicalDamage(h.derived, target.def, mult, 'neutral', 0, 0, target.provokeDefCut, false);
      this.vfx.push({
        type: 'mammonite',
        x: target.x,
        y: target.y,
        color: '#fbbf24',
        elapsed: 0,
        duration: 0.56,
        seed: Math.random() * Math.PI * 2,
      });
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.shakeIntensity = Math.max(this.shakeIntensity, 4.0);
        this.applyDamageToMonster(h, target, res.damage, 'skill', 0);
      }
      return;
    }

    if (skillId === 'mc_cartrevolution') {
      roAudio.playSlash(true);
      this.shakeIntensity = Math.max(this.shakeIntensity, 4.5);
      this.vfx.push({
        type: 'cartRevolution',
        x: target.x,
        y: target.y,
        color: '#fb923c',
        radius: 3.1,
        elapsed: 0,
        duration: 0.54,
        seed: h.facing,
      });
      const pushcartLv = h.char.skills.mc_pushcart ?? 0;
      const changeCartLv = h.char.skills.mc_changecart ?? 0;
      const cartMult = 2.2 + pushcartLv * 0.1 + changeCartLv * 0.2;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 3.3) {
          const res = this.calcHeroPhys(h, m, cartMult, this.getHeroAtkElement(h), 0, 0, false, false);
          if (!res.isMiss) this.applyDamageToMonster(h, m, res.damage, 'skill', 0.06);
        }
      }
      return;
    }

    // ==================== 2ND-CLASS OFFENSIVE & DEBUFF SKILLS ====================
    const atkEl = this.getHeroAtkElement(h, 'neutral');

    // KNIGHT: Pierce, Brandish Spear, Auto Counter, Bowling Bash
    if (skillId === 'kn_pierce') {
      roAudio.playSlash(true);
      const hits = target.def.size === 'Large' ? 3 : target.def.size === 'Medium' ? 2 : 1;
      const mult = (100 + lv * 10) / 100;
      const res = this.calcHeroPhys(h, target, mult, atkEl, lv * 5);
      this.vfx.push({ type: 'bashSlash', strName: 'pierce', x: target.x, y: target.y, targetUid: target.uid, color: '#fde047', elapsed: 0, duration: 0.45, seed: h.facing });
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.shakeIntensity = Math.max(this.shakeIntensity, 3.2);
        for (let i = 0; i < hits; i++) {
          this.applyDamageToMonster(h, target, res.damage, 'skill', i * 0.09);
        }
      }
      return;
    }

    if (skillId === 'kn_brandishspear') {
      roAudio.playMagnumBreak();
      this.shakeIntensity = Math.max(this.shakeIntensity, 5.5);
      this.vfx.push({ type: 'bashSlash', strName: 'brandish', x: target.x, y: target.y, targetUid: target.uid, color: '#fef08a', radius: 3.8, elapsed: 0, duration: 0.56, seed: h.facing });
      const mult = (160 + lv * 42) / 100;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 3.9) {
          const res = this.calcHeroPhys(h, m, mult, atkEl, 15);
          if (!res.isMiss) this.applyDamageToMonster(h, m, res.damage, 'skill', 0.08);
        }
      }
      return;
    }

    if (skillId === 'kn_autocounter') {
      roAudio.playCrit();
      const mult = (120 + lv * 20) / 100;
      const res = this.calcHeroPhys(h, target, mult, atkEl, 999, 0, true, true, true);
      this.vfx.push({ type: 'bashSlash', strName: 'bash', x: target.x, y: target.y, targetUid: target.uid, color: '#ffffff', elapsed: 0, duration: 0.36, seed: -h.facing });
      this.applyDamageToMonster(h, target, res.damage, 'crit', 0);
      return;
    }

    if (skillId === 'kn_bowlingbash') {
      roAudio.playBowlingBash();
      this.shakeIntensity = Math.max(this.shakeIntensity, 6.5);
      this.vfx.push({ type: 'bashSlash', strName: 'bowling', x: target.x, y: target.y, targetUid: target.uid, color: '#fbbf24', radius: 3.5, elapsed: 0, duration: 0.62, seed: Math.random() * 6 });
      const mult = (100 + lv * 40) / 100;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 3.6) {
          const res = this.calcHeroPhys(h, m, mult, atkEl, 15);
          if (!res.isMiss) {
            this.applyDamageToMonster(h, m, res.damage, 'skill', 0.05);
            this.applyDamageToMonster(h, m, res.damage, 'skill', 0.16);
          }
        }
      }
      return;
    }

    // CRUSADER: Smite, Shield Boomerang, Holy Cross, Grand Cross
    if (skillId === 'cr_shieldcharge') {
      roAudio.playSlash(true);
      const mult = (100 + lv * 25) / 100;
      const res = this.calcHeroPhys(h, target, mult, 'neutral', 10);
      this.vfx.push({ type: 'hitRing', x: target.x, y: target.y, color: '#fef08a', radius: 1.4, elapsed: 0, duration: 0.42 });
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.applyDamageToMonster(h, target, res.damage, 'skill', 0);
        if (!target.def.behavior.includes('MVP Boss') && Math.random() * 100 < 15 + lv * 10) {
          target.stunTimer = Math.max(target.stunTimer, 2.4);
          this.spawnText('Stun!', target.x, target.y, 'callout', 0.08);
        }
      }
      return;
    }

    if (skillId === 'cr_shieldboomerang') {
      roAudio.playSlash(true);
      const shieldId = h.char.equipment.shield;
      const shieldDef = shieldId ? ITEMS_DB[shieldId]?.def ?? 0 : 0;
      const shieldRef = h.char.equippedRefines?.shield ?? 0;
      const flatBonus = shieldDef * 6 + shieldRef * 14;
      const mult = (130 + lv * 45) / 100;
      const res = this.calcHeroPhys(h, target, mult, 'neutral', 20, flatBonus);
      this.vfx.push({ type: 'arrow', x: target.x, y: target.y, startX: h.x, startY: h.y, color: '#fde047', elapsed: 0, duration: 0.24 });
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.applyDamageToMonster(h, target, res.damage, 'skill', 0.14);
      }
      return;
    }

    if (skillId === 'cr_holycross') {
      roAudio.playHolyLight();
      const mult = (100 + lv * 35) / 100;
      const res = this.calcHeroPhys(h, target, mult, 'holy', 15);
      this.vfx.push({ type: 'holyLight', x: target.x, y: target.y, color: '#fef08a', elapsed: 0, duration: 0.56 });
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.applyDamageToMonster(h, target, Math.max(1, Math.round(res.damage * 0.5)), 'skill', 0.02);
        this.applyDamageToMonster(h, target, Math.max(1, Math.round(res.damage * 0.5)), 'skill', 0.12);
        if (Math.random() * 100 < lv * 3) target.attackTimer += 0.9;
      }
      return;
    }

    if (skillId === 'cr_grandcross') {
      roAudio.playHolyLight();
      this.shakeIntensity = Math.max(this.shakeIntensity, 7.0);
      this.vfx.push({ type: 'grandCross', x: h.x, y: h.y, color: '#fef08a', radius: 4.5, elapsed: 0, duration: 0.95 });
      const mult = (140 + lv * 45) / 100;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, h.x, h.y) <= 4.8) {
          const phys = this.calcHeroPhys(h, m, mult * 0.65, 'holy', 999);
          const mag = calculatePlayerMagicDamage(h.derived, m.def, mult * 0.75, 'holy');
          const perHit = Math.max(1, Math.round((phys.damage + mag) / 3));
          for (let i = 0; i < 3; i++) {
            this.applyDamageToMonster(h, m, perHit, 'skill', 0.08 + i * 0.14);
          }
        }
      }
      return;
    }

    // WIZARD: Jupitel Thunder, Water Ball, Earth Spike, Heaven's Drive, Fire Pillar, Storm Gust, Meteor Storm, Lord of Vermilion
    if (skillId === 'wz_jupitel') {
      roAudio.playThunder();
      const hits = lv + 2;
      for (let i = 0; i < Math.min(5, Math.ceil(hits / 2)); i++) {
        this.vfx.push({
          type: 'jupitel',
          startX: h.x,
          startY: h.y,
          x: target.x,
          y: target.y,
          color: '#7dd3fc',
          elapsed: 0,
          duration: 0.56,
          delay: i * 0.06,
          seed: (i % 3 - 1) * 0.7,
        });
      }
      const perHit = calculatePlayerMagicDamage(h.derived, target.def, 1.0, 'wind');
      this.applyDamageToMonster(h, target, perHit * hits, 'skill', 0.18);
      return;
    }

    if (skillId === 'wz_waterball') {
      roAudio.playIce();
      const hits = Math.min(9, 1 + lv * 2);
      const mult = (100 + lv * 30) / 100;
      for (let i = 0; i < Math.min(6, Math.max(2, Math.ceil(hits * 0.7))); i++) {
        this.vfx.push({
          type: 'waterBall',
          x: target.x + (Math.random() - 0.5) * 0.85,
          y: target.y + (Math.random() - 0.5) * 0.4,
          color: '#38bdf8',
          elapsed: 0,
          duration: 0.58,
          delay: i * 0.065,
          seed: i * 1.7,
        });
      }
      const perHit = calculatePlayerMagicDamage(h.derived, target.def, mult, 'water');
      this.applyDamageToMonster(h, target, perHit * Math.min(5, Math.ceil(hits * 0.6)), 'skill', 0.16);
      return;
    }

    if (skillId === 'wz_earthspike') {
      roAudio.playMagnumBreak();
      for (let i = 0; i < Math.min(5, lv); i++) {
        this.vfx.push({
          type: 'earthSpike',
          x: target.x + (Math.random() - 0.5) * 0.7,
          y: target.y + (Math.random() - 0.5) * 0.25,
          color: '#d97706',
          radius: 1.15,
          elapsed: 0,
          duration: 0.54,
          delay: i * 0.075,
        });
      }
      const perHit = calculatePlayerMagicDamage(h.derived, target.def, 1.0, 'earth');
      this.applyDamageToMonster(h, target, perHit * lv, 'skill', 0.1);
      return;
    }

    if (skillId === 'wz_heavendrive') {
      roAudio.playMagnumBreak();
      this.shakeIntensity = Math.max(this.shakeIntensity, 5.2);
      this.vfx.push({ type: 'heavenDrive', x: target.x, y: target.y, color: '#d97706', radius: 4.5, elapsed: 0, duration: 0.9 });
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 5.2) {
          const dmg = calculatePlayerMagicDamage(h.derived, m.def, 1.0, 'earth') * lv;
          this.applyDamageToMonster(h, m, dmg, 'skill', 0.12);
        }
      }
      return;
    }

    if (skillId === 'wz_firepillar') {
      roAudio.playFireBall();
      this.shakeIntensity = Math.max(this.shakeIntensity, 5.0);
      this.vfx.push({ type: 'firePillar', x: target.x, y: target.y, color: '#f97316', radius: 3.6, elapsed: 0, duration: 0.82 });
      const hits = lv + 2;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 4.0) {
          const noMdefMob: MonsterDef = { ...m.def, mdef: 0 };
          const dmg = calculatePlayerMagicDamage(h.derived, noMdefMob, 0.75, 'fire') * hits;
          this.applyDamageToMonster(h, m, dmg, 'skill', 0.1);
        }
      }
      return;
    }

    if (skillId === 'wz_stormgust') {
      roAudio.playIce();
      this.shakeIntensity = Math.max(this.shakeIntensity, 6.5);
      this.vfx.push({ type: 'stormGust', x: target.x, y: target.y, color: '#7dd3fc', radius: 5.5, elapsed: 0, duration: 1.15 });
      const mult = (100 + lv * 40) / 100;
      for (const m of this.monsters) {
        if (m.alive) {
          const perHit = calculatePlayerMagicDamage(h.derived, m.def, mult, 'water');
          for (let i = 0; i < 3; i++) {
            this.applyDamageToMonster(h, m, perHit, 'skill', 0.12 + i * 0.18);
          }
          if (!m.def.behavior.includes('MVP Boss') && Math.random() < 0.45) {
            m.stunTimer = Math.max(m.stunTimer, 2.2);
          }
        }
      }
      return;
    }

    if (skillId === 'wz_meteor') {
      roAudio.playFireBall();
      this.shakeIntensity = Math.max(this.shakeIntensity, 7.2);
      const meteors = Math.min(7, 2 + Math.ceil(lv / 2));
      const meteorRadius = 3.3;
      this.vfx.push({ type: 'meteorStorm', x: target.x, y: target.y, color: '#f97316', radius: meteorRadius, elapsed: 0, duration: 1.25 });
      const mult = (100 + lv * 20) / 100;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= meteorRadius) {
          const perHit = calculatePlayerMagicDamage(h.derived, m.def, mult, 'fire');
          const hitsOnMob = Math.max(2, Math.ceil(meteors * 0.65));
          for (let i = 0; i < hitsOnMob; i++) {
            this.applyDamageToMonster(h, m, perHit, 'skill', 0.14 + i * 0.15);
          }
          if (!m.def.behavior.includes('MVP Boss') && Math.random() < 0.3) {
            m.stunTimer = Math.max(m.stunTimer, 2.0);
          }
        }
      }
      return;
    }

    if (skillId === 'wz_vermilion') {
      roAudio.playThunder();
      this.shakeIntensity = Math.max(this.shakeIntensity, 7.5);
      this.vfx.push({ type: 'vermilion', x: target.x, y: target.y, color: '#fde047', radius: 6.0, elapsed: 0, duration: 1.2 });
      const mult = (80 + lv * 25) / 100;
      for (const m of this.monsters) {
        if (m.alive) {
          const perHit = calculatePlayerMagicDamage(h.derived, m.def, mult, 'wind');
          for (let i = 0; i < 4; i++) {
            this.applyDamageToMonster(h, m, perHit, 'skill', 0.1 + i * 0.15);
          }
          if (Math.random() < 0.35) m.attackTimer += 0.85;
        }
      }
      return;
    }

    // SAGE: Spell Breaker
    if (skillId === 'sa_spellbreaker') {
      roAudio.playSoulStrike();
      const mult = (180 + lv * 45) / 100;
      const dmg = calculatePlayerMagicDamage(h.derived, target.def, mult, 'neutral');
      this.vfx.push({ type: 'napalmBeat', x: target.x, y: target.y, color: '#c084fc', radius: 2.0, elapsed: 0, duration: 0.45 });
      this.applyDamageToMonster(h, target, dmg, 'skill', 0.08);
      h.sp = Math.min(h.maxSp, h.sp + 8 + lv * 4);
      return;
    }

    // HUNTER: Blitz Beat, Land Mine, Ankle Snare, Blast Mine, Claymore Trap
    if (skillId === 'ht_blitzbeat') {
      roAudio.playDoubleStrafe();
      const dex = h.char.baseStats.dex + h.derived.jobBonuses.dex;
      const intStat = h.char.baseStats.int + h.derived.jobBonuses.int;
      const crowLv = h.char.skills.ht_steelcrow ?? 0;
      const perHit = Math.max(
        40,
        (Math.floor(dex / 10) + Math.floor(intStat / 2) + crowLv * 3 + 40) * 2
      );
      this.vfx.push({ type: 'doubleStrafeBurst', x: target.x, y: target.y, color: '#fef08a', radius: 1.6, elapsed: 0, duration: 0.45 });
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 3.6) {
          for (let i = 0; i < lv; i++) {
            this.applyDamageToMonster(h, m, perHit, 'skill', 0.08 + i * 0.07);
          }
        }
      }
      return;
    }

    if (skillId === 'ht_landmine' || skillId === 'ht_blastmine' || skillId === 'ht_claymoretrap') {
      const dex = h.char.baseStats.dex + h.derived.jobBonuses.dex;
      const intStat = h.char.baseStats.int + h.derived.jobBonuses.int;
      const trapEl: RoElement =
        skillId === 'ht_landmine' ? 'earth' : skillId === 'ht_blastmine' ? 'wind' : 'fire';
      const baseTrap =
        skillId === 'ht_claymoretrap'
          ? lv * (75 + Math.floor(dex / 2)) * (1 + intStat / 100) * 1.45
          : skillId === 'ht_blastmine'
            ? lv * (55 + Math.floor(dex / 2)) * (1 + intStat / 100) * 1.25
            : lv * (dex + 75) * (1 + intStat / 100);
      roAudio.playFireBall();
      this.shakeIntensity = Math.max(this.shakeIntensity, 4.5);
      this.vfx.push({
        type: 'magnumBreak',
        x: target.x,
        y: target.y,
        color: trapEl === 'fire' ? '#f97316' : trapEl === 'wind' ? '#fde047' : '#d97706',
        radius: skillId === 'ht_landmine' ? 2.2 : 3.8,
        elapsed: 0,
        duration: 0.62,
      });
      const victims =
        skillId === 'ht_landmine'
          ? [target]
          : this.monsters.filter((m) => m.alive && dist(m.x, m.y, target.x, target.y) <= 4.0);
      for (const m of victims) {
        const elMult = getPreRenewalElementMult(trapEl, m.def.element, m.def.elementLevel);
        const dmg = Math.max(1, Math.round(baseTrap * Math.max(0.25, elMult)));
        this.applyDamageToMonster(h, m, dmg, 'skill', 0.1);
        if (skillId === 'ht_landmine' && !m.def.behavior.includes('MVP Boss') && Math.random() < 0.45) {
          m.stunTimer = Math.max(m.stunTimer, 2.2);
        }
      }
      return;
    }

    if (skillId === 'ht_anklesnare') {
      roAudio.playSteal();
      const dur = 1.8 + lv * 0.6;
      const isMvp = target.def.behavior.includes('MVP Boss');
      target.stunTimer = Math.max(target.stunTimer, isMvp ? dur * 0.35 : dur);
      this.vfx.push({ type: 'hitRing', x: target.x, y: target.y, color: '#fbbf24', elapsed: 0, duration: 0.45 });
      this.spawnText('Snared!', target.x, target.y, 'callout');
      return;
    }

    // BARD & DANCER OFFENSIVE / DEBUFF SKILLS
    if (skillId === 'ba_musicalstrike' || skillId === 'dc_throwarrow') {
      const arrowRes = this.tryConsumeArrow(h);
      if (!arrowRes.ok) return;
      const el = this.getHeroAtkElement(h, arrowRes.element);
      roAudio.playArrow();
      const mult = (100 + lv * 40) / 100;
      this.vfx.push({
        type: 'arrow',
        x: target.x,
        y: target.y,
        startX: h.x,
        startY: h.y,
        color: skillId === 'ba_musicalstrike' ? '#fde047' : '#f472b6',
        elapsed: 0,
        duration: 0.2,
      });
      const res = this.calcHeroPhys(h, target, mult, el, 15);
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.applyDamageToMonster(h, target, res.damage, 'skill', 0.12);
      }
      return;
    }

    if (skillId === 'ba_frostjoker' || skillId === 'dc_scream') {
      if (skillId === 'ba_frostjoker') roAudio.playIce();
      else roAudio.playProvoke();
      this.vfx.push({
        type: 'songWave',
        x: h.x,
        y: h.y,
        color: skillId === 'ba_frostjoker' ? '#7dd3fc' : '#f472b6',
        radius: 6.5,
        elapsed: 0,
        duration: 0.85,
      });
      const chance = skillId === 'ba_frostjoker' ? 20 + lv * 10 : 25 + lv * 9;
      for (const m of this.monsters) {
        if (!m.alive || m.def.behavior.includes('MVP Boss')) continue;
        if (Math.random() * 100 < chance) {
          m.stunTimer = Math.max(m.stunTimer, 2.6);
          this.spawnText(skillId === 'ba_frostjoker' ? 'Frozen!' : 'Stun!', m.x, m.y, 'callout');
        }
      }
      return;
    }

    if (skillId === 'dc_dontforgetme') {
      roAudio.playProvoke();
      this.vfx.push({ type: 'songWave', x: h.x, y: h.y, color: '#e879f9', radius: 6.5, elapsed: 0, duration: 0.9 });
      const cut = (10 + lv * 3) / 100;
      for (const m of this.monsters) {
        if (!m.alive) continue;
        m.provokeDefCut = Math.max(m.provokeDefCut, cut);
        m.attackTimer += 0.9 + lv * 0.1;
        this.spawnText('SLOW + DEF-', m.x, m.y, 'poison');
      }
      return;
    }

    // ASSASSIN: Sonic Blow, Grimtooth, Venom Dust, Venom Splasher
    if (skillId === 'as_sonicblow') {
      roAudio.playSlash(true);
      this.shakeIntensity = Math.max(this.shakeIntensity, 5.5);
      const mult = (300 + lv * 50) / 100;
      const res = this.calcHeroPhys(h, target, mult, atkEl, 25);
      this.vfx.push({
        type: 'bashSlash',
        strName: 'sonicblow',
        x: target.x,
        y: target.y,
        targetUid: target.uid,
        color: '#e0f2fe',
        elapsed: 0,
        duration: 0.52,
        seed: h.facing,
      });
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        const hitDmg = Math.max(1, Math.round(res.damage / 4));
        for (let i = 0; i < 4; i++) {
          this.applyDamageToMonster(h, target, hitDmg, 'skill', i * 0.07);
        }
        if (!target.def.behavior.includes('MVP Boss') && Math.random() * 100 < 10 + lv * 2) {
          target.stunTimer = Math.max(target.stunTimer, 2.2);
        }
      }
      return;
    }

    if (skillId === 'as_grimtooth') {
      roAudio.playSlash(true);
      const mult = (120 + lv * 25) / 100;
      this.vfx.push({ type: 'napalmBeat', x: target.x, y: target.y, color: '#94a3b8', radius: 3.6, elapsed: 0, duration: 0.48 });
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 3.8) {
          const res = this.calcHeroPhys(h, m, mult, atkEl, 15);
          if (!res.isMiss) this.applyDamageToMonster(h, m, res.damage, 'skill', 0.08);
        }
      }
      return;
    }

    if (skillId === 'as_venomdust' || skillId === 'as_venomsplasher') {
      roAudio.playEnvenom();
      const isSplasher = skillId === 'as_venomsplasher';
      const mult = isSplasher ? (400 + lv * 60) / 100 : (110 + lv * 15) / 100;
      this.shakeIntensity = Math.max(this.shakeIntensity, isSplasher ? 6.0 : 3.0);
      this.vfx.push({
        type: 'magnumBreak',
        x: target.x,
        y: target.y,
        color: '#a855f7',
        radius: isSplasher ? 4.2 : 3.6,
        elapsed: 0,
        duration: 0.65,
      });
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= (isSplasher ? 4.4 : 3.8)) {
          const res = this.calcHeroPhys(h, m, mult, 'poison', 20);
          if (!res.isMiss) {
            this.applyDamageToMonster(h, m, res.damage, 'skill', 0.1);
            m.poisonTimer = Math.max(m.poisonTimer, 10);
          }
        }
      }
      return;
    }

    // ROGUE: Mug (Steal Coin), Back Stab, Sightless Mind, Divest Weapon/Armor, Snatch
    if (skillId === 'rg_stealcoin') {
      roAudio.playCoin();
      const mult = (110 + lv * 10) / 100;
      const res = this.calcHeroPhys(h, target, mult, atkEl, 15);
      this.vfx.push({ type: 'stealSwirl', x: target.x, y: target.y, color: '#fde047', elapsed: 0, duration: 0.48 });
      if (!res.isMiss) this.applyDamageToMonster(h, target, res.damage, 'skill', 0);
      const stolenZ = Math.max(5, Math.round((0.5 + Math.random() * 0.5) * lv * 25));
      this.bonusCardZeny += stolenZ;
      this.spawnText(`+${stolenZ}z`, target.x, target.y, 'loot', 0.1);
      return;
    }

    if (skillId === 'rg_backstap') {
      roAudio.playCrit();
      this.shakeIntensity = Math.max(this.shakeIntensity, 4.8);
      const mult = (300 + lv * 40) / 100;
      const res = this.calcHeroPhys(h, target, mult, atkEl, 999);
      this.vfx.push({ type: 'bashSlash', x: target.x, y: target.y, color: '#f43f5e', elapsed: 0, duration: 0.38, seed: h.facing });
      this.applyDamageToMonster(h, target, res.damage, 'skill', 0);
      return;
    }

    if (skillId === 'rg_raid') {
      roAudio.playMagnumBreak();
      this.shakeIntensity = Math.max(this.shakeIntensity, 4.5);
      this.vfx.push({ type: 'magnumBreak', x: h.x, y: h.y, color: '#e2e8f0', radius: 3.6, elapsed: 0, duration: 0.58 });
      const mult = (140 + lv * 40) / 100;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, h.x, h.y) <= 3.9) {
          const res = this.calcHeroPhys(h, m, mult, atkEl, 15);
          if (!res.isMiss) {
            this.applyDamageToMonster(h, m, res.damage, 'skill', 0.06);
            if (!m.def.behavior.includes('MVP Boss') && Math.random() * 100 < 10 + lv * 6) {
              m.stunTimer = Math.max(m.stunTimer, 2.2);
            }
          }
        }
      }
      return;
    }

    if (skillId === 'rg_stripweapon' || skillId === 'rg_striparmor') {
      roAudio.playSteal();
      const mult = (135 + lv * 20) / 100;
      const res = this.calcHeroPhys(h, target, mult, atkEl, 20);
      this.vfx.push({ type: 'provoke', x: target.x, y: target.y, color: '#f97316', elapsed: 0, duration: 0.55 });
      if (!res.isMiss) this.applyDamageToMonster(h, target, res.damage, 'skill', 0);
      if (skillId === 'rg_stripweapon') {
        target.stripAtkCut = Math.max(target.stripAtkCut, 0.25);
        this.spawnText('ATK -25%', target.x, target.y, 'poison', 0.1);
      } else {
        target.provokeDefCut = Math.max(target.provokeDefCut, 0.4);
        this.spawnText('DEF -40%', target.x, target.y, 'poison', 0.1);
      }
      return;
    }

    if (skillId === 'rg_intimidate') {
      roAudio.playSlash(true);
      const mult = (160 + lv * 35) / 100;
      const res = this.calcHeroPhys(h, target, mult, atkEl, 30);
      this.vfx.push({ type: 'bashSlash', x: target.x, y: target.y, color: '#38bdf8', elapsed: 0, duration: 0.36, seed: h.facing });
      if (!res.isMiss) this.applyDamageToMonster(h, target, res.damage, 'skill', 0);
      return;
    }

    // BLACKSMITH: Hammer Fall
    if (skillId === 'bs_hammerfall') {
      roAudio.playMagnumBreak();
      this.shakeIntensity = Math.max(this.shakeIntensity, 6.0);
      this.vfx.push({ type: 'magnumBreak', x: target.x, y: target.y, color: '#f59e0b', radius: 3.6, elapsed: 0, duration: 0.65 });
      const mult = (100 + lv * 20) / 100;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 3.8) {
          const res = this.calcHeroPhys(h, m, mult, 'earth', 15);
          if (!res.isMiss) this.applyDamageToMonster(h, m, res.damage, 'skill', 0.08);
          if (!m.def.behavior.includes('MVP Boss') && Math.random() * 100 < 20 + lv * 10) {
            m.stunTimer = Math.max(m.stunTimer, 2.8);
            this.spawnText('Stun!', m.x, m.y, 'callout', 0.12);
          }
        }
      }
      return;
    }

    // ALCHEMIST: Bomb, Acid Terror, Bio Cannibalize, Marine Sphere
    if (skillId === 'am_demonstration' || skillId === 'am_spheresmine') {
      roAudio.playFireBall();
      this.shakeIntensity = Math.max(this.shakeIntensity, 5.5);
      this.vfx.push({
        type: 'fireBall',
        startX: h.x,
        startY: h.y,
        x: target.x,
        y: target.y,
        color: '#f97316',
        radius: 3.8,
        elapsed: 0,
        duration: 0.72,
      });
      const isBomb = skillId === 'am_demonstration';
      const mult = isBomb ? (140 + lv * 40) / 100 : (180 + lv * 45) / 100;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 4.0) {
          const phys = this.calcHeroPhys(h, m, mult, 'fire', 999);
          const mag = isBomb ? 0 : calculatePlayerMagicDamage(h.derived, m.def, mult * 0.6, 'fire');
          if (isBomb) {
            const half = Math.max(1, Math.round(phys.damage * 0.55));
            this.applyDamageToMonster(h, m, half, 'skill', 0.2);
            this.applyDamageToMonster(h, m, half, 'skill', 0.34);
          } else {
            this.applyDamageToMonster(h, m, Math.round((phys.damage + mag) * 0.85), 'skill', 0.22);
          }
        }
      }
      return;
    }

    if (skillId === 'am_acidterror') {
      roAudio.playEnvenom();
      const mult = (150 + lv * 50) / 100;
      const res = this.calcHeroPhys(h, target, mult, 'neutral', 999, 0, true);
      this.vfx.push({ type: 'envenomSlash', x: target.x, y: target.y, color: '#84cc16', elapsed: 0, duration: 0.5 });
      this.applyDamageToMonster(h, target, res.damage, 'skill', 0.08);
      target.poisonTimer = Math.max(target.poisonTimer, 8);
      return;
    }

    if (skillId === 'am_cannibalize') {
      roAudio.playSlash(true);
      const mult = (170 + lv * 45) / 100;
      const phys = this.calcHeroPhys(h, target, mult * 0.6, 'earth', 999);
      const mag = calculatePlayerMagicDamage(h.derived, target.def, mult * 0.65, 'earth');
      this.vfx.push({ type: 'napalmBeat', x: target.x, y: target.y, color: '#4ade80', radius: 2.2, elapsed: 0, duration: 0.52 });
      this.applyDamageToMonster(h, target, phys.damage + mag, 'skill', 0.1);
      return;
    }

    // PRIEST: Lex Aeterna, Turn Undead, Magnus Exorcismus
    if (skillId === 'pr_lexaeterna') {
      roAudio.playHolyLight();
      target.lexAeterna = true;
      this.vfx.push({ type: 'holyLight', x: target.x, y: target.y, color: '#f5d0fe', elapsed: 0, duration: 0.58 });
      this.spawnText('Lex Aeterna!', target.x, target.y, 'callout');
      return;
    }

    if (skillId === 'pr_turnundead') {
      roAudio.playHolyLight();
      this.vfx.push({ type: 'holyLight', x: target.x, y: target.y, color: '#fef9c3', elapsed: 0, duration: 0.65 });
      const isUndead = target.def.race === 'Undead' || target.def.element === 'undead';
      const isMvp = target.def.behavior.includes('MVP Boss');
      const banishChance = 15 + lv * 4;
      if (isUndead && !isMvp && Math.random() * 100 < banishChance) {
        this.applyDamageToMonster(h, target, target.hp, 'crit', 0.12);
        this.spawnText('Banished!', target.x, target.y, 'callout', 0.05);
      } else {
        const mult = (180 + lv * 35) / 100;
        const dmg = calculatePlayerMagicDamage(h.derived, target.def, mult, 'holy');
        this.applyDamageToMonster(h, target, dmg, 'skill', 0.12);
      }
      return;
    }

    if (skillId === 'pr_magnus') {
      roAudio.playHolyLight();
      this.shakeIntensity = Math.max(this.shakeIntensity, 7.0);
      this.vfx.push({ type: 'grandCross', x: target.x, y: target.y, color: '#fef9c3', radius: 5.5, elapsed: 0, duration: 1.2 });
      const waves = Math.min(6, 2 + Math.floor(lv / 2));
      const mult = (100 + lv * 20) / 100;
      for (const m of this.monsters) {
        if (!m.alive) continue;
        const undeadMult = m.def.race === 'Undead' || m.def.race === 'Demon' ? 2.0 : 1.0;
        const perHit = calculatePlayerMagicDamage(h.derived, m.def, mult * undeadMult, 'holy');
        for (let i = 0; i < waves; i++) {
          this.applyDamageToMonster(h, m, perHit, 'skill', 0.12 + i * 0.14);
        }
      }
      return;
    }

    // MONK: Occult Impaction, Throw Spirit Sphere, Guillotine Fist (Asura Strike!)
    if (skillId === 'mo_investigate') {
      roAudio.playCrit();
      const mult = (140 + lv * 45) / 100;
      const defBonus = Math.round((target.def.def + target.def.stats.vit) * (1.2 + lv * 0.35));
      const res = this.calcHeroPhys(h, target, mult, 'neutral', 999, defBonus, true);
      this.vfx.push({ type: 'hitRing', x: target.x, y: target.y, color: '#38bdf8', radius: 1.5, elapsed: 0, duration: 0.42 });
      this.applyDamageToMonster(h, target, res.damage, 'skill', 0);
      return;
    }

    if (skillId === 'mo_fingeroffensive') {
      roAudio.playDoubleStrafe();
      const mult = (125 + lv * 25) / 100;
      const res = this.calcHeroPhys(h, target, mult, atkEl, 25);
      for (let i = 0; i < lv; i++) {
        this.vfx.push({
          type: 'soulStrike',
          startX: h.x,
          startY: h.y,
          x: target.x,
          y: target.y,
          color: '#38bdf8',
          elapsed: 0,
          duration: 0.36,
          delay: i * 0.06,
          seed: (i - (lv - 1) / 2) * 0.85,
        });
        if (!res.isMiss) {
          this.applyDamageToMonster(h, target, res.damage, 'skill', 0.12 + i * 0.06);
        }
      }
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      }
      return;
    }

    if (skillId === 'mo_extremityfist') {
      roAudio.playMagnumBreak();
      roAudio.playCrit();
      this.shakeIntensity = Math.max(this.shakeIntensity, 10.5);
      const spUsed = Math.max(10, Math.floor(h.sp));
      h.sp = 0;
      const baseAtk = h.derived.statusAtk + h.derived.weaponAtkMax;
      const asuraDmg = Math.max(
        350,
        Math.round(baseAtk * (8 + spUsed / 10) + (250 + lv * 150))
      );
      this.vfx.push({ type: 'asuraBlast', x: target.x, y: target.y, color: '#f97316', radius: 4.5, elapsed: 0, duration: 0.95 });
      this.spawnText('ASURA STRIKE !!', h.x, h.y, 'callout');
      this.applyDamageToMonster(h, target, asuraDmg, 'crit', 0.08);
      return;
    }

    // Additional Classic 2nd-Class Offensive & Trap Skills
    if (skillId === 'kn_spearboomerang') {
      roAudio.playSlash(true);
      const mult = (100 + lv * 50) / 100;
      this.vfx.push({ type: 'arrow', startX: h.x, startY: h.y, x: target.x, y: target.y, color: '#e2e8f0', elapsed: 0, duration: 0.24 });
      const res = this.calcHeroPhys(h, target, mult, atkEl, 20);
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.applyDamageToMonster(h, target, res.damage, 'skill', 0.12);
      }
      return;
    }

    if (skillId === 'wz_quagmire') {
      roAudio.playMagnumBreak();
      this.vfx.push({ type: 'heavenDrive', x: target.x, y: target.y, color: '#4d7c0f', radius: 4.5, elapsed: 0, duration: 0.85 });
      const cut = (10 + lv * 4) / 100;
      for (const m of this.monsters) {
        if (!m.alive) continue;
        m.provokeDefCut = Math.max(m.provokeDefCut, cut);
        m.attackTimer += 0.9 + lv * 0.15;
        this.spawnText('Quagmire!', m.x, m.y, 'poison');
      }
      return;
    }

    if (skillId === 'ht_skidtrap') {
      roAudio.playSteal();
      const mult = (110 + lv * 25) / 100;
      const res = this.calcHeroPhys(h, target, mult, 'neutral', 25);
      this.vfx.push({ type: 'hitRing', x: target.x, y: target.y, color: '#fbbf24', elapsed: 0, duration: 0.4 });
      if (!res.isMiss) this.applyDamageToMonster(h, target, res.damage, 'skill', 0.06);
      target.attackTimer += 0.85 + lv * 0.12;
      return;
    }

    if (skillId === 'ht_freezingtrap') {
      roAudio.playIce();
      const dex = h.char.baseStats.dex + h.derived.jobBonuses.dex;
      const intStat = h.char.baseStats.int + h.derived.jobBonuses.int;
      const baseTrap = lv * (55 + Math.floor(dex / 2)) * (1 + intStat / 100);
      this.vfx.push({ type: 'stormGust', x: target.x, y: target.y, color: '#7dd3fc', radius: 3.6, elapsed: 0, duration: 0.72 });
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 3.8) {
          const elMult = getPreRenewalElementMult('water', m.def.element, m.def.elementLevel);
          const dmg = Math.max(1, Math.round(baseTrap * Math.max(0.25, elMult)));
          this.applyDamageToMonster(h, m, dmg, 'skill', 0.08);
          if (!m.def.behavior.includes('MVP Boss') && Math.random() * 100 < 35 + lv * 10) {
            m.stunTimer = Math.max(m.stunTimer, 2.6);
            this.spawnText('Frozen!', m.x, m.y, 'callout');
          }
        }
      }
      return;
    }

    if (skillId === 'ht_shockwave') {
      roAudio.playThunder();
      const dex = h.char.baseStats.dex + h.derived.jobBonuses.dex;
      const intStat = h.char.baseStats.int + h.derived.jobBonuses.int;
      const dmg = Math.max(40, Math.round(lv * (65 + dex * 0.8) * (1 + intStat / 100)));
      this.vfx.push({ type: 'napalmBeat', x: target.x, y: target.y, color: '#38bdf8', radius: 2.2, elapsed: 0, duration: 0.5 });
      this.applyDamageToMonster(h, target, dmg, 'skill', 0.08);
      h.sp = Math.min(h.maxSp, h.sp + 10 + lv * 6);
      this.spawnText(`+${10 + lv * 6} SP`, h.x, h.y, 'heal');
      return;
    }

    if (skillId === 'ht_sandman') {
      roAudio.playSteal();
      this.vfx.push({ type: 'magnumBreak', x: target.x, y: target.y, color: '#d97706', radius: 3.8, elapsed: 0, duration: 0.65 });
      const chance = 40 + lv * 10;
      const dur = 2.0 + lv * 0.4;
      for (const m of this.monsters) {
        if (!m.alive || m.def.behavior.includes('MVP Boss')) continue;
        if (dist(m.x, m.y, target.x, target.y) <= 4.0 && Math.random() * 100 < chance) {
          m.stunTimer = Math.max(m.stunTimer, dur);
          this.spawnText('Sleep!', m.x, m.y, 'callout');
        }
      }
      return;
    }

    if (skillId === 'rg_stripshield') {
      roAudio.playSteal();
      const mult = (130 + lv * 20) / 100;
      const res = this.calcHeroPhys(h, target, mult, atkEl, 20);
      this.vfx.push({ type: 'provoke', x: target.x, y: target.y, color: '#fbbf24', elapsed: 0, duration: 0.5 });
      if (!res.isMiss) this.applyDamageToMonster(h, target, res.damage, 'skill', 0);
      target.provokeDefCut = Math.max(target.provokeDefCut, 0.25);
      this.spawnText('DEF -25%', target.x, target.y, 'poison', 0.1);
      return;
    }

    if (skillId === 'mo_chaincombo') {
      roAudio.playSlash(true);
      const mult = (150 + lv * 50) / 100;
      const res = this.calcHeroPhys(h, target, mult, atkEl, 20);
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        const hitDmg = Math.max(1, Math.round(res.damage / 4));
        for (let i = 0; i < 4; i++) {
          this.vfx.push({ type: 'bashSlash', x: target.x, y: target.y, color: '#38bdf8', elapsed: 0, duration: 0.26, delay: i * 0.06, seed: i % 2 === 0 ? 1 : -1 });
          this.applyDamageToMonster(h, target, hitDmg, 'skill', i * 0.06);
        }
      }
      return;
    }

    if (skillId === 'mo_combofinish') {
      roAudio.playCrit();
      this.shakeIntensity = Math.max(this.shakeIntensity, 5.2);
      const mult = (240 + lv * 60) / 100;
      const res = this.calcHeroPhys(h, target, mult, atkEl, 30);
      this.vfx.push({ type: 'asuraBlast', x: target.x, y: target.y, color: '#fb923c', radius: 2.2, elapsed: 0, duration: 0.5 });
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.applyDamageToMonster(h, target, res.damage, 'skill', 0.05);
        if (!target.def.behavior.includes('MVP Boss') && Math.random() < 0.35) {
          target.stunTimer = Math.max(target.stunTimer, 2.2);
        }
      }
      return;
    }

    // ==================== TRANSCENDENT 2ND-CLASS SKILLS (ALL 13 TRANSCLASSES) ====================
    // --- LORD KNIGHT ---
    if (skillId === 'lk_aurablade') {
      const flat = lv * 20;
      const dur = 40 + lv * 20;
      this.upsertHeroEffect(h, {
        id: 'lk_aurablade',
        skillId,
        name: `Aura Blade Lv.${lv} (+${flat} ATK puro)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        auraBladeFlatAtk: flat,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'blessing', x: h.x, y: h.y, color: '#38bdf8', elapsed: 0, duration: 0.78 });
      return;
    }

    if (skillId === 'lk_parrying') {
      const blk = 20 + lv * 3;
      const dur = 15 + lv * 5;
      this.upsertHeroEffect(h, {
        id: 'lk_parrying',
        skillId,
        name: `Parrying Lv.${lv} (${blk}% Bloqueio)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        blockChancePct: blk,
      });
      roAudio.playEndure();
      this.vfx.push({ type: 'buffAura', variant: 'endure', x: h.x, y: h.y, color: '#e2e8f0', elapsed: 0, duration: 0.72 });
      return;
    }

    if (skillId === 'lk_concentration') {
      const dur = 20 + lv * 5;
      this.upsertHeroEffect(h, {
        id: 'lk_concentration',
        skillId,
        name: `Concentration Lv.${lv} (+${lv * 5}% ATK, +${lv * 10} HIT)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        atkBonusPct: lv * 5,
        bonusHit: lv * 10,
        endureMdef: Math.max(5, lv * 2),
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'uproar', x: h.x, y: h.y, color: '#f97316', elapsed: 0, duration: 0.75 });
      return;
    }

    if (skillId === 'lk_spiralpierce') {
      roAudio.playSlash(true);
      this.shakeIntensity = Math.max(this.shakeIntensity, 6.0);
      const el = this.getHeroAtkElement(h, 'neutral');
      const totalMult = (150 + lv * 50) / 100;
      const res = this.calcHeroPhys(h, target, totalMult, el, 20, 60 + lv * 30, false, false);
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        const perHit = Math.max(1, Math.round(res.damage / 5));
        for (let i = 0; i < 5; i++) {
          this.vfx.push({
            type: 'bashSlash',
            x: target.x + (Math.random() - 0.5) * 0.45,
            y: target.y + (Math.random() - 0.5) * 0.35,
            color: '#facc15',
            elapsed: 0,
            duration: 0.28,
            delay: i * 0.06,
            seed: h.facing,
          });
          this.applyDamageToMonster(h, target, perHit, i === 4 ? 'crit' : 'skill', i * 0.06);
        }
        target.stunTimer = Math.max(target.stunTimer, 1.0);
      }
      return;
    }

    if (skillId === 'lk_berserk') {
      this.upsertHeroEffect(h, {
        id: 'lk_berserk',
        skillId,
        name: 'Frenzy (3× MaxHP, +100% ATK, +30% ASPD)',
        icon: getSkillIconUrl(skillId),
        duration: 30,
        persistAcrossBattles: false,
        frenzy: true,
        atkBonusPct: 100,
        aspdBonusPct: 30,
        endureMdef: 10,
      });
      // Classic Frenzy: immediately restores HP to the new 3× MaxHP!
      h.hp = h.maxHp;
      roAudio.playMagnumBreak();
      this.shakeIntensity = Math.max(this.shakeIntensity, 6.5);
      this.vfx.push({ type: 'magnumBreak', x: h.x, y: h.y, color: '#ef4444', radius: 3.0, elapsed: 0, duration: 0.72 });
      this.spawnText('FRENZY !!', h.x, h.y, 'callout');
      return;
    }

    // --- PALADIN ---
    if (skillId === 'pa_pressure') {
      roAudio.playHolyLight();
      this.shakeIntensity = Math.max(this.shakeIntensity, 5.5);
      this.vfx.push({ type: 'grandCross', x: target.x, y: target.y, color: '#fef08a', radius: 2.8, elapsed: 0, duration: 0.78 });
      const flat = 500 + lv * 300;
      const mag = calculatePlayerMagicDamage(h.derived, target.def, (160 + lv * 35) / 100, 'holy');
      this.applyDamageToMonster(h, target, flat + mag, 'skill', 0.14);
      return;
    }

    if (skillId === 'pa_sacrifice') {
      const dur = 20 + lv * 4;
      this.upsertHeroEffect(h, {
        id: 'pa_sacrifice',
        skillId,
        name: `Sacrifice Lv.${lv} (+${40 + lv * 12}% ATK, +40 HIT)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        atkBonusPct: 40 + lv * 12,
        bonusHit: 40,
      });
      roAudio.playHolyLight();
      this.vfx.push({ type: 'buffAura', variant: 'blessing', x: h.x, y: h.y, color: '#f87171', elapsed: 0, duration: 0.75 });
      return;
    }

    if (skillId === 'pa_gospel') {
      const statB = Math.ceil(lv * 1.2);
      const atkHpPct = 10 + lv * 2;
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'pa_gospel',
          skillId,
          name: `Gospel Lv.${lv} (+${atkHpPct}% ATK/HP, +${statB} Atrib.)`,
          icon: getSkillIconUrl(skillId),
          duration: 40,
          persistAcrossBattles: true,
          atkBonusPct: atkHpPct,
          bonusMaxHpPct: atkHpPct,
          bonusStr: statB,
          bonusAgi: statB,
          bonusVit: statB,
          bonusInt: statB,
          bonusDex: statB,
          bonusLuk: statB,
        });
        this.vfx.push({ type: 'buffAura', variant: 'angelus', x: ally.x, y: ally.y, color: '#fef08a', elapsed: 0, duration: 0.85 });
      }
      roAudio.playAngelus();
      return;
    }

    if (skillId === 'pa_shieldchain') {
      roAudio.playSlash(true);
      this.shakeIntensity = Math.max(this.shakeIntensity, 4.5);
      const totalMult = (130 + lv * 30) / 100;
      const res = this.calcHeroPhys(h, target, totalMult, 'neutral', 20, 40 + lv * 20, false, false);
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        const perHit = Math.max(1, Math.round(res.damage / 5));
        for (let i = 0; i < 5; i++) {
          this.vfx.push({
            type: 'hitRing',
            x: target.x + (Math.random() - 0.5) * 0.4,
            y: target.y + (Math.random() - 0.5) * 0.3,
            color: '#93c5fd',
            elapsed: 0,
            duration: 0.3,
            delay: i * 0.055,
            radius: 1.0,
          });
          this.applyDamageToMonster(h, target, perHit, 'skill', i * 0.055);
        }
      }
      return;
    }

    // --- HIGH WIZARD ---
    if (skillId === 'hw_magicpower') {
      const dur = 25 + lv * 3;
      this.upsertHeroEffect(h, {
        id: 'hw_magicpower',
        skillId,
        name: `Mystical Amp Lv.${lv} (+${lv * 5}% MATK)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        matkBonusPct: lv * 5,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#c084fc', elapsed: 0, duration: 0.78 });
      return;
    }

    if (skillId === 'hw_magiccrasher') {
      roAudio.playSoulStrike();
      this.vfx.push({
        type: 'soulStrike',
        startX: h.x,
        startY: h.y,
        x: target.x,
        y: target.y,
        color: '#f8fafc',
        elapsed: 0,
        duration: 0.35,
      });
      const dmg = calculatePlayerMagicDamage(h.derived, target.def, 1.8, 'neutral');
      this.applyDamageToMonster(h, target, dmg, 'skill', 0.14);
      return;
    }

    if (skillId === 'hw_napalmvulcan') {
      roAudio.playSoulStrike();
      this.shakeIntensity = Math.max(this.shakeIntensity, 4.5);
      this.vfx.push({ type: 'napalmBeat', x: target.x, y: target.y, color: '#c084fc', radius: 3.4, elapsed: 0, duration: 0.65 });
      const mult = (85 + lv * 10) / 100;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 3.6) {
          const perHit = calculatePlayerMagicDamage(h.derived, m.def, mult, 'ghost');
          for (let i = 0; i < lv; i++) {
            this.applyDamageToMonster(h, m, perHit, 'skill', 0.08 + i * 0.07);
          }
        }
      }
      return;
    }

    if (skillId === 'hw_gravitation') {
      roAudio.playThunder();
      this.shakeIntensity = Math.max(this.shakeIntensity, 8.5);
      this.vfx.push({ type: 'vermilion', x: target.x, y: target.y, color: '#a855f7', radius: 4.5, elapsed: 0, duration: 0.95 });
      const flatPulse = 400 + lv * 200;
      const magMult = (80 + lv * 20) / 100;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 4.6) {
          const magPart = calculatePlayerMagicDamage(h.derived, m.def, magMult, 'neutral');
          const pulseDmg = flatPulse + magPart;
          for (let p = 0; p < 4; p++) {
            this.applyDamageToMonster(h, m, pulseDmg, 'skill', 0.1 + p * 0.14);
          }
          m.stunTimer = Math.max(m.stunTimer, 1.5);
        }
      }
      return;
    }

    // --- PROFESSOR ---
    if (skillId === 'pf_hpconversion') {
      const hpCost = Math.min(Math.max(1, h.hp - 1), Math.round(h.maxHp * 0.1));
      const spGain = Math.max(20, Math.round(h.maxSp * ((12 + lv * 8) / 100)));
      h.hp = Math.max(1, h.hp - hpCost);
      h.sp = Math.min(h.maxSp, h.sp + spGain);
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'agi', x: h.x, y: h.y, color: '#38bdf8', elapsed: 0, duration: 0.65 });
      this.spawnText(`+${spGain} SP`, h.x, h.y, 'heal');
      return;
    }

    if (skillId === 'pf_memorize') {
      this.upsertHeroEffect(h, {
        id: 'pf_memorize',
        skillId,
        name: 'Memorize (-50% Cast Time)',
        icon: getSkillIconUrl(skillId),
        duration: 30,
        persistAcrossBattles: true,
        castTimeCutPct: 50,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#818cf8', elapsed: 0, duration: 0.72 });
      return;
    }

    if (skillId === 'pf_doublecasting') {
      const chance = 30 + lv * 10;
      this.upsertHeroEffect(h, {
        id: 'pf_doublecasting',
        skillId,
        name: `Double Casting Lv.${lv} (${chance}% Dobro)`,
        icon: getSkillIconUrl(skillId),
        duration: 90,
        persistAcrossBattles: true,
        doubleCastChancePct: chance,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#f472b6', elapsed: 0, duration: 0.75 });
      return;
    }

    if (skillId === 'pf_mindbreaker') {
      const dur = 25 + lv * 3;
      const matkPct = lv * 14;
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'pf_mindbreaker',
          skillId,
          name: `Mind Breaker Lv.${lv} (+${matkPct}% MATK)`,
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          matkBonusPct: matkPct,
        });
        this.vfx.push({ type: 'buffAura', variant: 'focus', x: ally.x, y: ally.y, color: '#e879f9', elapsed: 0, duration: 0.72 });
      }
      roAudio.playBuff();
      return;
    }

    if (skillId === 'pf_spiderweb') {
      roAudio.playFireBolt();
      this.vfx.push({ type: 'firePillar', x: target.x, y: target.y, color: '#fb923c', radius: 2.2, elapsed: 0, duration: 0.65 });
      target.stunTimer = Math.max(target.stunTimer, 3.5);
      const dmg = calculatePlayerMagicDamage(h.derived, target.def, 3.2, 'fire');
      this.applyDamageToMonster(h, target, dmg, 'skill', 0.12);
      this.spawnText('Preso na Teia!', target.x, target.y, 'callout');
      return;
    }

    // --- SNIPER ---
    if (skillId === 'sn_sight') {
      this.upsertHeroEffect(h, {
        id: 'sn_sight',
        skillId,
        name: `True Sight Lv.${lv} (+5 Atrib., +${lv * 2}% ATK, +${lv} CRIT)`,
        icon: getSkillIconUrl(skillId),
        duration: 35,
        persistAcrossBattles: true,
        bonusStr: 5,
        bonusAgi: 5,
        bonusVit: 5,
        bonusInt: 5,
        bonusDex: 5,
        bonusLuk: 5,
        atkBonusPct: lv * 2,
        bonusHit: lv * 3,
        bonusCrit: lv,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#fde047', elapsed: 0, duration: 0.75 });
      return;
    }

    if (skillId === 'sn_windwalk') {
      const fleeB = 5 + lv;
      const aspdB = Math.min(15, 5 + lv);
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'sn_windwalk',
          skillId,
          name: `Wind Walk Lv.${lv} (+${fleeB} FLEE, +${aspdB}% ASPD)`,
          icon: getSkillIconUrl(skillId),
          duration: 120,
          persistAcrossBattles: true,
          bonusFlee: fleeB,
          aspdBonusPct: aspdB,
        });
        this.vfx.push({ type: 'buffAura', variant: 'agi', x: ally.x, y: ally.y, color: '#6ee7b7', elapsed: 0, duration: 0.75 });
      }
      roAudio.playIncAgi();
      return;
    }

    if (skillId === 'sn_falconassault') {
      roAudio.playDoubleStrafe();
      this.shakeIntensity = Math.max(this.shakeIntensity, 5.0);
      this.vfx.push({
        type: 'arrow',
        x: target.x,
        y: target.y,
        startX: h.x,
        startY: h.y,
        color: '#fef08a',
        elapsed: 0,
        duration: 0.25,
      });
      const dex = h.char.baseStats.dex + h.derived.jobBonuses.dex;
      const intStat = h.char.baseStats.int + h.derived.jobBonuses.int;
      const crowLv = h.char.skills.ht_steelcrow ?? 0;
      const baseFalcon = (Math.floor(dex / 10) + Math.floor(intStat / 2) + crowLv * 3 + 45) * 5;
      const dmg = Math.max(250, Math.round(baseFalcon * ((220 + lv * 75) / 100)));
      this.applyDamageToMonster(h, target, dmg, 'crit', 0.14);
      return;
    }

    if (skillId === 'sn_sharpshooting') {
      const arrowRes = this.tryConsumeArrow(h);
      if (!arrowRes.ok) return;
      const el = this.getHeroAtkElement(h, arrowRes.element);
      roAudio.playDoubleStrafe();
      this.shakeIntensity = Math.max(this.shakeIntensity, 6.0);
      this.vfx.push({ type: 'doubleStrafeBurst', x: h.x, y: h.y, color: '#fef08a', elapsed: 0, duration: 0.4 });
      this.vfx.push({ type: 'arrowShower', x: target.x, y: target.y, color: '#fde047', radius: 3.6, elapsed: 0, duration: 0.45 });
      const mult = (150 + lv * 50) / 100;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, target.x, target.y) <= 3.8) {
          const res = this.calcHeroPhys(h, m, mult, el, 30, 0, false, true, true);
          this.applyDamageToMonster(h, m, res.damage, 'crit', 0.12);
        }
      }
      return;
    }

    // --- CLOWN & GYPSY ---
    if (skillId === 'cg_arrowvulcan' || skillId === 'gy_arrowvulcan') {
      const arrowRes = this.tryConsumeArrow(h);
      if (!arrowRes.ok) return;
      const el = this.getHeroAtkElement(h, arrowRes.element);
      roAudio.playDoubleStrafe();
      this.shakeIntensity = Math.max(this.shakeIntensity, 5.5);
      const totalMult = (200 + lv * 100) / 100;
      const res = this.calcHeroPhys(h, target, totalMult, el, 20, 0, false, false);
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        const perHit = Math.max(1, Math.round(res.damage / 9));
        for (let i = 0; i < 9; i++) {
          if (i % 2 === 0) {
            this.vfx.push({
              type: 'arrow',
              x: target.x + (Math.random() - 0.5) * 0.4,
              y: target.y + (Math.random() - 0.5) * 0.3,
              startX: h.x,
              startY: h.y,
              color: skillId === 'cg_arrowvulcan' ? '#38bdf8' : '#f472b6',
              elapsed: 0,
              duration: 0.18,
              delay: i * 0.04,
            });
          }
          this.applyDamageToMonster(h, target, perHit, i === 8 ? 'crit' : 'skill', i * 0.04);
        }
      }
      return;
    }

    if (skillId === 'cg_marionette' || skillId === 'gy_marionette') {
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: skillId,
          skillId,
          name: 'Marionette Control (+12 STR/AGI/INT/DEX)',
          icon: getSkillIconUrl(skillId),
          duration: 35,
          persistAcrossBattles: true,
          bonusStr: 12,
          bonusAgi: 12,
          bonusInt: 12,
          bonusDex: 12,
        });
        this.vfx.push({ type: 'songWave', x: ally.x, y: ally.y, color: '#f472b6', radius: 2.2, elapsed: 0, duration: 0.72 });
      }
      roAudio.playBuff();
      return;
    }

    if (skillId === 'cg_tarotcard' || skillId === 'gy_tarotcard') {
      roAudio.playSoulStrike();
      this.vfx.push({ type: 'napalmBeat', x: target.x, y: target.y, color: '#a855f7', radius: 2.4, elapsed: 0, duration: 0.52 });
      const mult = (250 + lv * 80) / 100;
      const dmg = calculatePlayerMagicDamage(h.derived, target.def, mult, 'ghost');
      this.applyDamageToMonster(h, target, dmg, 'skill', 0.12);
      if (Math.random() < 0.5) {
        target.stunTimer = Math.max(target.stunTimer, 2.2);
        this.spawnText('Tarot: Stun!', target.x, target.y, 'callout');
      } else {
        target.poisonTimer = Math.max(target.poisonTimer, 7.0);
        this.spawnText('Tarot: Veneno!', target.x, target.y, 'poison');
      }
      return;
    }

    if (skillId === 'cg_hermode') {
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'cg_hermode',
          skillId,
          name: `Wand of Hermode Lv.${lv} (+${10 + lv * 4} MDEF, -${10 + lv * 4}% Cast)`,
          icon: getSkillIconUrl(skillId),
          duration: 35,
          persistAcrossBattles: true,
          bonusMdef: 10 + lv * 4,
          castTimeCutPct: 10 + lv * 4,
          aspdBonusPct: 5 + lv * 2,
        });
        this.vfx.push({ type: 'songWave', x: ally.x, y: ally.y, color: '#60a5fa', radius: 2.4, elapsed: 0, duration: 0.75 });
      }
      roAudio.playBuff();
      return;
    }

    if (skillId === 'gy_longingfreedom') {
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'gy_longingfreedom',
          skillId,
          name: `Longing for Freedom Lv.${lv} (+${lv * 4} CRIT, +${lv * 5} FLEE, +${lv * 3}% ATK)`,
          icon: getSkillIconUrl(skillId),
          duration: 35,
          persistAcrossBattles: true,
          bonusCrit: lv * 4,
          bonusFlee: lv * 5,
          atkBonusPct: lv * 3,
        });
        this.vfx.push({ type: 'songWave', x: ally.x, y: ally.y, color: '#f472b6', radius: 2.4, elapsed: 0, duration: 0.75 });
      }
      roAudio.playBuff();
      return;
    }

    // --- ASSASSIN CROSS ---
    if (skillId === 'asc_edp') {
      const edpPct = 50 + lv * 40;
      const dur = 35 + lv * 5;
      this.upsertHeroEffect(h, {
        id: 'asc_edp',
        skillId,
        name: `Enchant Deadly Poison Lv.${lv} (+${edpPct}% ATK)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        edpBonusPct: edpPct,
        elementEndow: 'poison',
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'uproar', x: h.x, y: h.y, color: '#a855f7', elapsed: 0, duration: 0.8 });
      this.spawnText('EDP ATIVO !!', h.x, h.y, 'callout');
      return;
    }

    if (skillId === 'asc_breaker') {
      roAudio.playSlash(true);
      this.shakeIntensity = Math.max(this.shakeIntensity, 5.0);
      this.vfx.push({
        type: 'soulStrike',
        startX: h.x,
        startY: h.y,
        x: target.x,
        y: target.y,
        color: '#c084fc',
        elapsed: 0,
        duration: 0.34,
      });
      const el = this.getHeroAtkElement(h, 'neutral');
      const phys = this.calcHeroPhys(h, target, (150 + lv * 45) / 100, el, 30, 0, true, false);
      const intStat = h.char.baseStats.int + h.derived.jobBonuses.int;
      const intPart = Math.round(intStat * lv * 5 + 200 + lv * 60);
      this.applyDamageToMonster(h, target, phys.damage + intPart, 'crit', 0.14);
      return;
    }

    if (skillId === 'asc_meteor') {
      roAudio.playMagnumBreak();
      this.shakeIntensity = Math.max(this.shakeIntensity, 6.5);
      this.vfx.push({ type: 'magnumBreak', x: h.x, y: h.y, color: '#a855f7', radius: 3.4, elapsed: 0, duration: 0.65 });
      const el = this.getHeroAtkElement(h, 'neutral');
      const mult = (80 + lv * 40) / 100;
      for (const m of this.monsters) {
        if (m.alive && dist(m.x, m.y, h.x, h.y) <= 3.6) {
          const res = this.calcHeroPhys(h, m, mult, el, 15, 0, false, false);
          if (!res.isMiss) {
            this.applyDamageToMonster(h, m, res.damage, 'skill', 0.08);
            if (Math.random() < 0.35) m.stunTimer = Math.max(m.stunTimer, 1.8);
            if (Math.random() < 0.45) m.poisonTimer = Math.max(m.poisonTimer, 6.0);
          }
        }
      }
      return;
    }

    // --- STALKER ---
    if (skillId === 'st_chasewalk') {
      this.upsertHeroEffect(h, {
        id: 'st_chasewalk',
        skillId,
        name: `Chase Walk Lv.${lv} (+${lv * 3 + 1} STR, +${lv * 5} FLEE, +${lv * 4}% ATK)`,
        icon: getSkillIconUrl(skillId),
        duration: 35,
        persistAcrossBattles: true,
        bonusStr: lv * 3 + 1,
        bonusFlee: lv * 5,
        atkBonusPct: lv * 4,
      });
      roAudio.playIncAgi();
      this.vfx.push({ type: 'buffAura', variant: 'agi', x: h.x, y: h.y, color: '#94a3b8', elapsed: 0, duration: 0.7 });
      return;
    }

    if (skillId === 'st_rejectsword') {
      const chance = 15 + lv * 12;
      this.upsertHeroEffect(h, {
        id: 'st_rejectsword',
        skillId,
        name: `Reject Sword Lv.${lv} (${chance}% Refletir 50%)`,
        icon: getSkillIconUrl(skillId),
        duration: 45,
        persistAcrossBattles: true,
        rejectSwordPct: chance,
      });
      roAudio.playEndure();
      this.vfx.push({ type: 'buffAura', variant: 'endure', x: h.x, y: h.y, color: '#cbd5e1', elapsed: 0, duration: 0.7 });
      return;
    }

    if (skillId === 'st_preserve') {
      this.upsertHeroEffect(h, {
        id: 'st_preserve',
        skillId,
        name: 'Preserve (+15% ATK, +15% ASPD, +15 CRIT)',
        icon: getSkillIconUrl(skillId),
        duration: 60,
        persistAcrossBattles: true,
        atkBonusPct: 15,
        aspdBonusPct: 15,
        bonusCrit: 15,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#38bdf8', elapsed: 0, duration: 0.72 });
      return;
    }

    if (skillId === 'st_fullstrip') {
      roAudio.playSlash(true);
      this.vfx.push({ type: 'bashSlash', x: target.x, y: target.y, color: '#f43f5e', elapsed: 0, duration: 0.36, seed: h.facing });
      target.provokeDefCut = Math.max(target.provokeDefCut, 0.45);
      target.stripAtkCut = Math.max(target.stripAtkCut, 0.3);
      this.spawnText('FULL STRIP!', target.x, target.y, 'poison');
      const el = this.getHeroAtkElement(h, 'neutral');
      const res = this.calcHeroPhys(h, target, (220 + lv * 55) / 100, el, 25, 0, false, false);
      if (!res.isMiss) {
        this.applyDamageToMonster(h, target, res.damage, 'skill', 0.08);
      }
      return;
    }

    // --- WHITESMITH ---
    if (skillId === 'ws_meltdown') {
      const dur = 25 + lv * 3;
      this.upsertHeroEffect(h, {
        id: 'ws_meltdown',
        skillId,
        name: `Meltdown Lv.${lv} (+${lv * 4}% ATK + Quebra DEF)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        atkBonusPct: lv * 4,
        meltdownDefShred: true,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'uproar', x: h.x, y: h.y, color: '#f97316', elapsed: 0, duration: 0.75 });
      return;
    }

    if (skillId === 'ws_cartboost') {
      this.upsertHeroEffect(h, {
        id: 'ws_cartboost',
        skillId,
        name: 'Cart Boost (+15% ASPD, +20 FLEE)',
        icon: getSkillIconUrl(skillId),
        duration: 60,
        persistAcrossBattles: true,
        aspdBonusPct: 15,
        bonusFlee: 20,
      });
      roAudio.playIncAgi();
      this.vfx.push({ type: 'buffAura', variant: 'agi', x: h.x, y: h.y, color: '#fbbf24', elapsed: 0, duration: 0.72 });
      return;
    }

    if (skillId === 'ws_overthrustmax') {
      const dur = 30 + lv * 10;
      this.upsertHeroEffect(h, {
        id: 'ws_overthrustmax',
        skillId,
        name: `Max Power Thrust Lv.${lv} (+${lv * 20}% ATK Arma)`,
        icon: getSkillIconUrl(skillId),
        duration: dur,
        persistAcrossBattles: true,
        atkBonusPct: lv * 20,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'uproar', x: h.x, y: h.y, color: '#ef4444', elapsed: 0, duration: 0.78 });
      return;
    }

    if (skillId === 'ws_carttermination') {
      roAudio.playMagnumBreak();
      this.shakeIntensity = Math.max(this.shakeIntensity, 6.0);
      this.vfx.push({ type: 'cartRevolution', x: target.x, y: target.y, color: '#fbbf24', radius: 2.6, elapsed: 0, duration: 0.5 });
      const el = this.getHeroAtkElement(h, 'neutral');
      const res = this.calcHeroPhys(h, target, (250 + lv * 65) / 100, el, 20, 120, false, false);
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.applyDamageToMonster(h, target, res.damage, 'crit', 0.08);
        if (Math.random() < 0.5) {
          target.stunTimer = Math.max(target.stunTimer, 2.5);
          this.spawnText('Stun!', target.x, target.y, 'callout');
        }
      }
      return;
    }

    // --- CREATOR ---
    if (skillId === 'cr_acidbomb') {
      roAudio.playMagnumBreak();
      this.shakeIntensity = Math.max(this.shakeIntensity, 8.0);
      this.vfx.push({ type: 'fireBall', x: target.x, y: target.y, color: '#84cc16', radius: 3.0, elapsed: 0, duration: 0.65 });
      const intStat = h.char.baseStats.int + h.derived.jobBonuses.int;
      const targetVit = Math.max(10, target.def.stats.vit);
      const hybridBase = Math.round(
        (h.derived.matkMax * 1.4 + intStat * 8) * (1 + targetVit / 60) * ((180 + lv * 55) / 100)
      );
      const dmg = Math.max(300, hybridBase);
      this.applyDamageToMonster(h, target, dmg, 'crit', 0.14);
      target.provokeDefCut = Math.max(target.provokeDefCut, 0.25);
      return;
    }

    if (skillId === 'cr_slimpitcher') {
      const totalInt = h.char.baseStats.int + h.derived.jobBonuses.int;
      const healAmt = 400 + lv * 180 + totalInt * 10;
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        const before = ally.hp;
        ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
        h.healingDone += Math.max(0, Math.round(ally.hp - before));
        this.vfx.push({ type: 'healPillar', x: ally.x, y: ally.y, color: '#4ade80', elapsed: 0, duration: 0.75 });
        this.spawnText(`+${healAmt}`, ally.x, ally.y, 'heal');
      }
      roAudio.playHeal();
      return;
    }

    if (skillId === 'cr_fullprotection') {
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'cr_fullprotection',
          skillId,
          name: `Full Protection Lv.${lv} (+${lv * 4} DEF, +${lv * 3} MDEF, +${lv * 3}% HP)`,
          icon: getSkillIconUrl(skillId),
          duration: 60,
          persistAcrossBattles: true,
          bonusDef: lv * 4,
          bonusMdef: lv * 3,
          bonusMaxHpPct: lv * 3,
        });
        this.vfx.push({ type: 'buffAura', variant: 'angelus', x: ally.x, y: ally.y, color: '#34d399', elapsed: 0, duration: 0.78 });
      }
      roAudio.playAngelus();
      return;
    }

    // --- HIGH PRIEST ---
    if (skillId === 'hp_assumptio') {
      const dur = 20 + lv * 16;
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        this.upsertHeroEffect(ally, {
          id: 'hp_assumptio',
          skillId,
          name: `Assumptio Lv.${lv} (-35% Dano, +25 DEF/MDEF)`,
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          assumptio: true,
        });
        this.vfx.push({ type: 'buffAura', variant: 'angelus', x: ally.x, y: ally.y, color: '#fef08a', elapsed: 0, duration: 0.85 });
      }
      roAudio.playAngelus();
      return;
    }

    if (skillId === 'hp_basilica') {
      const dur = 15 + lv * 4;
      const totalInt = h.char.baseStats.int + h.derived.jobBonuses.int;
      const meditatioMult = 1 + (h.char.skills.hp_meditatio ?? 0) * 0.02;
      const healAmt = Math.round((300 + lv * 140 + totalInt * 8) * meditatioMult);
      for (const ally of this.heroes) {
        if (!ally.alive) continue;
        const before = ally.hp;
        ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
        h.healingDone += Math.max(0, Math.round(ally.hp - before));
        this.upsertHeroEffect(ally, {
          id: 'hp_basilica',
          skillId,
          name: `Basilica Lv.${lv} (+${lv * 5} DEF/MDEF)`,
          icon: getSkillIconUrl(skillId),
          duration: dur,
          persistAcrossBattles: true,
          bonusDef: lv * 5,
          bonusMdef: lv * 5,
        });
        this.vfx.push({ type: 'healPillar', x: ally.x, y: ally.y, color: '#fde047', elapsed: 0, duration: 0.85 });
        this.spawnText(`+${healAmt}`, ally.x, ally.y, 'heal');
      }
      roAudio.playHolyLight();
      return;
    }

    // --- CHAMPION ---
    if (skillId === 'ch_soulcollect') {
      this.upsertHeroEffect(h, {
        id: 'ch_soulcollect',
        skillId,
        name: 'Zen (5 Esferas + 20% ATK)',
        icon: getSkillIconUrl(skillId),
        duration: 60,
        persistAcrossBattles: true,
        spiritSpheres: 5,
        atkBonusPct: 20,
      });
      roAudio.playBuff();
      this.vfx.push({ type: 'buffAura', variant: 'focus', x: h.x, y: h.y, color: '#fbbf24', elapsed: 0, duration: 0.78 });
      return;
    }

    if (skillId === 'ch_palmstrike') {
      roAudio.playMagnumBreak();
      this.shakeIntensity = Math.max(this.shakeIntensity, 5.5);
      this.vfx.push({ type: 'asuraBlast', x: target.x, y: target.y, color: '#fbbf24', radius: 2.6, elapsed: 0, duration: 0.55 });
      const el = this.getHeroAtkElement(h, 'neutral');
      const res = this.calcHeroPhys(h, target, (200 + lv * 100) / 100, el, 25, 0, false, false);
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.applyDamageToMonster(h, target, res.damage, 'crit', 0.08);
        target.stunTimer = Math.max(target.stunTimer, 2.0);
      }
      return;
    }

    if (skillId === 'ch_tigerfist') {
      roAudio.playSlash(true);
      this.shakeIntensity = Math.max(this.shakeIntensity, 4.5);
      this.vfx.push({ type: 'bashSlash', x: target.x, y: target.y, color: '#f97316', elapsed: 0, duration: 0.36, seed: h.facing });
      const el = this.getHeroAtkElement(h, 'neutral');
      const res = this.calcHeroPhys(h, target, (140 + lv * 100) / 100, el, 25, 0, false, false);
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        this.applyDamageToMonster(h, target, res.damage, 'skill', 0.08);
        if (Math.random() < 0.6) {
          target.stunTimer = Math.max(target.stunTimer, 2.5);
          this.spawnText('Stun!', target.x, target.y, 'callout');
        }
      }
      return;
    }

    if (skillId === 'ch_chaincrush') {
      roAudio.playMagnumBreak();
      this.shakeIntensity = Math.max(this.shakeIntensity, 7.5);
      const el = this.getHeroAtkElement(h, 'neutral');
      const totalMult = (400 + lv * 100) / 100;
      const res = this.calcHeroPhys(h, target, totalMult, el, 30, 0, false, false);
      if (res.isMiss) {
        h.misses += 1;
        this.spawnText('Miss', target.x, target.y, 'miss');
      } else {
        const perHit = Math.max(1, Math.round(res.damage / 4));
        for (let i = 0; i < 4; i++) {
          this.vfx.push({
            type: 'asuraBlast',
            x: target.x + (Math.random() - 0.5) * 0.4,
            y: target.y + (Math.random() - 0.5) * 0.3,
            color: '#f97316',
            radius: 2.2,
            elapsed: 0,
            duration: 0.4,
            delay: i * 0.07,
          });
          this.applyDamageToMonster(h, target, perHit, i === 3 ? 'crit' : 'skill', i * 0.07);
        }
      }
      return;
    }
  }

  private hasArrowForHero(h: BattleHero): boolean {
    if (h.derived.weaponType !== 'bow') return true;
    const ammoId = h.char.equipment.ammo;
    if (!ammoId) return false;
    return (this.arrowStock[ammoId] ?? 0) > 0;
  }

  private tryConsumeArrow(h: BattleHero): { ok: boolean; element: RoElement } {
    if (h.derived.weaponType !== 'bow') return { ok: true, element: 'neutral' };
    const ammoId = h.char.equipment.ammo;
    if (!ammoId || (this.arrowStock[ammoId] ?? 0) <= 0) {
      return { ok: false, element: 'neutral' };
    }
    this.arrowStock[ammoId] -= 1;
    this.arrowsConsumed[ammoId] = (this.arrowsConsumed[ammoId] ?? 0) + 1;
    return { ok: true, element: ITEMS_DB[ammoId]?.ammoElement ?? 'neutral' };
  }

  private performHeroBasicAttack(h: BattleHero, target: BattleMonster): void {
    let arrowElement: RoElement = 'neutral';
    if (h.derived.weaponType === 'bow') {
      const arrowRes = this.tryConsumeArrow(h);
      if (!arrowRes.ok) {
        h.attackTimer = 1.4;
        if (h.noArrowWarnTimer <= 0) {
          h.noArrowWarnTimer = 2.8;
          this.spawnText('Sem Flechas!', h.x, h.y, 'warn');
        }
        return;
      }
      arrowElement = arrowRes.element;
    }

    h.attackTimer = h.derived.attackInterval;
    const dur = Math.min(0.38, Math.max(0.22, h.derived.attackInterval * 0.74));
    h.pose = 'attack';
    h.poseTimer = dur;
    h.poseDuration = dur;

    const el: RoElement = this.getHeroAtkElement(h, arrowElement);
    const res = this.calcHeroPhys(h, target, 1.0, el, 0, 0, false, true);

    // Sync exact hit VFX, damage pop, target flinch & SFX to the real Gravity RO .ACT strike frame!
    const strikeFrac = getRoHeroAttackHitFraction(h.char.job, h.char.gender, h.derived.weaponType);
    const meleeStrikeDelay = dur * Math.min(0.78, strikeFrac + 0.015);
    const arrowLaunchDelay = dur * Math.min(0.46, strikeFrac);
    const basicHitDelay = h.derived.weaponType === 'bow' ? arrowLaunchDelay + 0.14 : meleeStrikeDelay;
    const hitSfx: 'crit' | 'sword' | 'slash' | undefined =
      h.derived.weaponType === 'bow'
        ? undefined
        : res.isCrit
          ? 'crit'
          : h.derived.weaponType === 'sword' || h.derived.weaponType === 'axe'
            ? 'sword'
            : 'slash';

    if (h.derived.weaponType === 'bow') {
      const arrowColor =
        el === 'fire' ? '#f97316' : el === 'holy' ? '#fef08a' : '#f8fafc';
      this.vfx.push({
        type: 'arrow',
        x: target.x,
        y: target.y,
        targetUid: target.uid,
        startX: h.x,
        startY: h.y,
        color: arrowColor,
        elapsed: 0,
        duration: 0.15,
        delay: arrowLaunchDelay,
      });
      this.pendingHitFlashes.push({ delay: arrowLaunchDelay, isCrit: false, visualDmg: 0, sfx: 'arrow' });
    }

    if (res.isMiss) {
      h.misses += 1;
      if (hitSfx) {
        this.pendingHitFlashes.push({ delay: basicHitDelay, isCrit: false, visualDmg: 0, sfx: hitSfx });
      }
      this.spawnText('Miss', target.x, target.y, 'miss', basicHitDelay, target.uid);
      return;
    }

    // Monk Raging Trifecta Blow (3-hit martial combo passive!)
    const tripleLv = h.char.skills.mo_tripleattack ?? 0;
    const isTriple = !res.isCrit && tripleLv > 0 && Math.random() * 100 < 29 - tripleLv;

    // Thief Double Attack passive proc with Dagger!
    const daLv = h.char.skills.tf_double ?? 0;
    const isDouble =
      !isTriple &&
      !res.isCrit &&
      h.derived.weaponType === 'dagger' &&
      daLv > 0 &&
      Math.random() * 100 < daLv * 5;

    if (isTriple) {
      const tripleTotal = Math.round(res.damage * ((100 + tripleLv * 20) / 100));
      const per = Math.max(1, Math.round(tripleTotal / 3));
      this.spawnText('Trifecta!', h.x, h.y, 'callout');
      this.applyDamageToMonster(h, target, per, 'skill', basicHitDelay, hitSfx);
      this.applyDamageToMonster(h, target, per, 'skill', basicHitDelay + 0.08);
      this.applyDamageToMonster(h, target, per, 'skill', basicHitDelay + 0.16);
    } else if (isDouble) {
      // Classic RO Thief Double Attack: two distinct staggered yellow hits with separate slash VFX, hit flashes & dagger SFX!
      const hit1Delay = basicHitDelay;
      const hit2Delay = basicHitDelay + 0.14;
      this.vfx.push({
        type: 'bashSlash',
        strName: 'double',
        x: target.x,
        y: target.y,
        targetUid: target.uid,
        color: '#fde047',
        elapsed: 0,
        duration: 0.24,
        delay: hit1Delay,
        seed: h.facing,
      });
      this.vfx.push({
        type: 'bashSlash',
        strName: 'double',
        x: target.x,
        y: target.y,
        targetUid: target.uid,
        color: '#fef08a',
        elapsed: 0,
        duration: 0.24,
        delay: hit2Delay,
        seed: -h.facing,
      });
      this.applyDamageToMonster(h, target, res.damage, 'skill', hit1Delay, 'double1', {
        offsetX: -0.36,
        offsetY: 14,
        vx: -0.45,
      });
      this.applyDamageToMonster(h, target, res.damage, 'skill', hit2Delay, 'double2', {
        offsetX: 0.38,
        offsetY: -22,
        vx: 0.45,
        allowDeadVisual: true,
      });
    } else {
      this.applyDamageToMonster(h, target, res.damage, res.isCrit ? 'crit' : 'normal', basicHitDelay, hitSfx);
    }

    // Assassin Enchant Poison proc
    if (el === 'poison' && target.alive && Math.random() < 0.25) {
      target.poisonTimer = Math.max(target.poisonTimer, 7);
    }

    // Whitesmith Meltdown: shreds monster armor DEF on hit!
    if (h.buffs.meltdownDefShred && target.alive && target.provokeDefCut < 0.35 && Math.random() < 0.22) {
      target.provokeDefCut = Math.max(target.provokeDefCut, 0.35);
      this.spawnText('Armor Break!', target.x, target.y, 'poison');
    }

    // Hunter Falconry Mastery Auto-Blitz passive proc!
    if (
      target.alive &&
      (h.char.skills.ht_falcon ?? 0) > 0 &&
      h.derived.weaponType === 'bow'
    ) {
      const luk = h.char.baseStats.luk + h.derived.jobBonuses.luk;
      const blitzChance = Math.min(45, 5 + luk * 0.35);
      if (Math.random() * 100 < blitzChance) {
        const blitzLv = Math.max(1, Math.min(5, Math.ceil(h.char.jobLevel / 10)));
        const dex = h.char.baseStats.dex + h.derived.jobBonuses.dex;
        const intStat = h.char.baseStats.int + h.derived.jobBonuses.int;
        const crowLv = h.char.skills.ht_steelcrow ?? 0;
        const perHit = Math.max(35, (Math.floor(dex / 10) + Math.floor(intStat / 2) + crowLv * 3 + 40) * 2);
        this.spawnText('Auto Blitz!', target.x, target.y, 'callout', 0.04);
        for (let i = 0; i < blitzLv; i++) {
          this.applyDamageToMonster(h, target, perHit, 'skill', 0.1 + i * 0.06);
        }
      }
    }

    // Rogue Gank (Auto-Snatcher) passive proc!
    const gankLv = h.char.skills.rg_snatcher ?? 0;
    if (target.alive && !target.stolen && gankLv > 0 && Math.random() * 100 < 5 + gankLv * 1.5) {
      target.stolen = true;
      const stealable = target.def.drops.filter((d) => !d.stealProtected);
      if (stealable.length > 0) {
        const picked = stealable[Math.floor(Math.random() * stealable.length)];
        const kept = this.addDrop(picked.itemId, 1, true);
        if (kept) {
          roAudio.playCoin();
          this.spawnText(`Gank: ${ITEMS_DB[picked.itemId]?.name ?? 'Item'}!`, target.x, target.y, 'loot', 0.12);
        }
      }
    }

    // Sage Hindsight Auto-Spell passive proc!
    if (target.alive && h.buffs.autoSpellLv > 0) {
      const autoLv = h.buffs.autoSpellLv;
      if (Math.random() * 100 < 10 + autoLv * 2.5) {
        const els: RoElement[] = ['fire', 'water', 'wind'];
        const chosenEl = els[Math.floor(Math.random() * els.length)];
        const boltLv = Math.max(1, Math.min(5, Math.ceil(autoLv / 2)));
        const vfxType: BattleVfx['type'] =
          chosenEl === 'fire' ? 'fireBolt' : chosenEl === 'water' ? 'coldBolt' : 'lightningBolt';
        for (let i = 0; i < Math.min(4, boltLv); i++) {
          this.vfx.push({
            type: vfxType,
            x: target.x + (Math.random() - 0.5) * 0.5,
            y: target.y,
            color: chosenEl === 'fire' ? '#f97316' : chosenEl === 'water' ? '#38bdf8' : '#fde047',
            elapsed: 0,
            duration: 0.36,
            delay: i * 0.05,
            seed: i * 1.9,
          });
        }
        const boltDmg = calculatePlayerMagicDamage(h.derived, target.def, 1.0, chosenEl) * boltLv;
        this.applyDamageToMonster(h, target, boltDmg, 'skill', 0.14);
      }
    }
  }

  private applyDamageToMonster(
    attacker: BattleHero | null,
    mob: BattleMonster,
    dmg: number,
    style: 'normal' | 'skill' | 'crit' | 'poison',
    delay: number,
    sfx?: 'crit' | 'sword' | 'slash' | 'double1' | 'double2',
    visualOpts?: { offsetX?: number; offsetY?: number; vx?: number; allowDeadVisual?: boolean }
  ): void {
    const isOverkillVisualOnly = !mob.alive;
    if (isOverkillVisualOnly && !visualOpts?.allowDeadVisual) return;

    // Apply offensive Card multipliers (Race × Element × Size × Crit Damage) + Priest Lex Aeterna 2x!
    let finalDmg = dmg;
    if (attacker && style !== 'poison') {
      const cb = attacker.cardBonuses;
      const racePct = cb.dmgVsRace[mob.def.race] ?? 0;
      const elemPct = cb.dmgVsElement[mob.def.element] ?? 0;
      const sizePct = cb.dmgVsSize[mob.def.size] ?? 0;
      const critPct = style === 'crit' ? cb.critDmgPct : 0;
      if (racePct !== 0 || elemPct !== 0 || sizePct !== 0 || critPct !== 0) {
        finalDmg = Math.max(
          1,
          Math.round(
            finalDmg *
              (1 + racePct / 100) *
              (1 + elemPct / 100) *
              (1 + sizePct / 100) *
              (1 + critPct / 100)
          )
        );
      }
      if (!isOverkillVisualOnly && mob.lexAeterna) {
        mob.lexAeterna = false;
        finalDmg = Math.round(finalDmg * 2);
        this.spawnText('Lex Aeterna 2×!', mob.x, mob.y, 'callout', delay);
      }
    }

    const actual = isOverkillVisualOnly ? 0 : Math.min(mob.hp, Math.max(1, finalDmg));
    if (!isOverkillVisualOnly) {
      mob.hp -= actual;
    }
    if (delay > 0.02) {
      if (actual > 0) mob.pendingVisualDmg += actual;
      this.pendingHitFlashes.push({
        mobUid: mob.uid,
        delay,
        isCrit: style === 'crit',
        visualDmg: actual,
        sfx,
      });
    } else {
      if (sfx === 'crit') roAudio.playCrit();
      else if (sfx === 'sword') roAudio.playSwordSlash();
      else if (sfx === 'slash') roAudio.playSlash(false);
      else if (sfx === 'double1') roAudio.playDoubleAttackHit(1);
      else if (sfx === 'double2') roAudio.playDoubleAttackHit(2);
      mob.hitFlash = 0.16;
      if (!isOverkillVisualOnly) {
        mob.pose = 'hurt';
        mob.poseTimer = 0.22;
        mob.poseDuration = 0.22;
      }
      if (this.dustPuffs.length < 56) {
        this.dustPuffs.push({
          x: mob.x + (Math.random() - 0.5) * 0.2,
          y: mob.y,
          vx: -mob.facing * (0.6 + Math.random() * 0.5),
          vy: -(0.2 + Math.random() * 0.25),
          elapsed: 0,
          duration: 0.3,
          size: style === 'crit' ? 9.5 : 6.2,
          color: style === 'crit' ? 'rgba(254, 226, 140, 0.58)' : 'rgba(241, 245, 249, 0.42)',
        });
      }
    }

    if (attacker) {
      attacker.damageDealt += actual;
      attacker.hitsLanded += 1;
      if (style === 'crit') {
        attacker.critsLanded += 1;
      }

      // Hunter Fly Card: % chance to drain damage as HP
      const cb = attacker.cardBonuses;
      if (
        style !== 'poison' &&
        attacker.alive &&
        cb.drainHpChance > 0 &&
        cb.drainHpPct > 0 &&
        Math.random() < cb.drainHpChance
      ) {
        const healAmt = Math.max(1, Math.round(actual * cb.drainHpPct));
        const restored = Math.min(attacker.maxHp - attacker.hp, healAmt);
        if (restored > 0) {
          attacker.hp += restored;
          attacker.healingDone += restored;
          this.spawnText(`+${restored}`, attacker.x, attacker.y, 'heal', delay);
        }
      }

      // Weapon/Accessory on-hit Status Cards (Stun, Blind, Sleep, Silence, Poison, Curse)
      const isMvpMob = mob.def.behavior.includes('MVP Boss');
      if (style !== 'poison' && mob.hp > 0 && !isMvpMob && cb.onHitStatuses.length > 0) {
        for (const st of cb.onHitStatuses) {
          if (Math.random() < st.chance) {
            if (st.status === 'stun') {
              mob.stunTimer = Math.max(mob.stunTimer, 2.2);
              this.spawnText('Stun!', mob.x, mob.y, 'callout', delay);
            } else if (st.status === 'sleep') {
              mob.stunTimer = Math.max(mob.stunTimer, 2.6);
              this.spawnText('Sleep!', mob.x, mob.y, 'callout', delay);
            } else if (st.status === 'poison') {
              mob.poisonTimer = Math.max(mob.poisonTimer, 6.0);
              this.spawnText('Poison!', mob.x, mob.y, 'poison', delay);
            } else if (st.status === 'blind') {
              mob.attackTimer += 0.65;
              this.spawnText('Blind!', mob.x, mob.y, 'callout', delay);
            } else if (st.status === 'silence') {
              mob.attackTimer += 0.5;
              this.spawnText('Silence!', mob.x, mob.y, 'callout', delay);
            } else if (st.status === 'curse') {
              mob.provokeDefCut = Math.max(mob.provokeDefCut, 15);
              this.spawnText('Curse!', mob.x, mob.y, 'callout', delay);
            }
          }
        }
      }
    }
    if (style === 'crit' && delay <= 0.02) {
      this.shakeIntensity = Math.max(this.shakeIntensity, 4);
    }

    this.spawnText(`${finalDmg}`, mob.x, mob.y, style, delay, mob.uid, visualOpts);

    // Classic RO expanding white impact aura ring + glowing light orbs!
    if (style !== 'poison') {
      this.vfx.push({
        type: 'hitRing',
        x: mob.x,
        y: mob.y,
        targetUid: mob.uid,
        color: style === 'crit' ? '#fef08a' : '#fffef0',
        elapsed: 0,
        duration: style === 'crit' ? 0.42 : 0.36,
        delay,
        seed: Math.random() * Math.PI * 2,
        radius: style === 'crit' ? 1.25 : 1.0,
      });
    }

    if (mob.hp <= 0 && mob.alive) {
      mob.alive = false;
      mob.deathElapsed = 0;
      if (delay > 0.02) {
        mob.deathDelay = Math.max(mob.deathDelay, delay);
      } else {
        mob.pose = 'dead';
        roAudio.playKO();
      }
      // High Wizard Soul Drain: restores SP whenever defeating a monster!
      if (attacker && attacker.alive) {
        const soulDrainLv = attacker.char.skills.hw_souldrain ?? 0;
        if (soulDrainLv > 0 && attacker.sp < attacker.maxSp) {
          const spGain = Math.max(6, Math.round(mob.def.level * (0.95 + soulDrainLv * 0.15)));
          attacker.sp = Math.min(attacker.maxSp, attacker.sp + spGain);
          this.spawnText(`+${spGain} SP`, attacker.x, attacker.y, 'heal', 0.12);
        }
      }
      // Cramp Card: bonus Zeny chance on monster kill
      const zenyHero =
        attacker && attacker.cardBonuses.bonusZenyOnKillChance > 0
          ? attacker
          : this.heroes.find((h) => h.alive && h.cardBonuses.bonusZenyOnKillChance > 0);
      if (
        zenyHero &&
        zenyHero.cardBonuses.bonusZenyOnKillAmount > 0 &&
        Math.random() < zenyHero.cardBonuses.bonusZenyOnKillChance
      ) {
        const bonusZ = zenyHero.cardBonuses.bonusZenyOnKillAmount;
        this.bonusCardZeny += bonusZ;
        this.spawnText(`+${bonusZ}z`, mob.x, mob.y, 'loot');
      }
      this.rollMonsterDrops(mob);
    }
  }

  private rollMonsterDrops(mob: BattleMonster): void {
    if (this.suppressDrops) return;
    let showedFullMsg = false;
    const partyDropBonusPct = Math.min(
      50,
      this.heroes.reduce((acc, h) => acc + h.cardBonuses.bonusDropChancePct, 0)
    );
    const hasIdentify = this.heroes.some((h) => (h.char.skills.mc_identify ?? 0) > 0);

    for (const drop of mob.def.drops) {
      const isEquipDrop = ITEMS_DB[drop.itemId]?.category === 'equip';
      const dropMult = 1 + partyDropBonusPct / 100 + (hasIdentify && isEquipDrop ? 0.05 : 0);
      const effectiveRate = Math.min(100, drop.baseRate * this.dropRate * dropMult);
      if (Math.random() * 100 < effectiveRate) {
        const kept = this.addDrop(drop.itemId, 1, false);
        const item = ITEMS_DB[drop.itemId];
        if (!kept) {
          if (!showedFullMsg) {
            showedFullMsg = true;
            this.spawnText('Inventário Cheio!', mob.x, mob.y, 'miss');
          }
          continue;
        }
        if (item && typeof Image !== 'undefined') {
          const img = new Image();
          img.referrerPolicy = 'no-referrer';
          img.src = item.icon;
          this.groundDrops.push({
            itemId: drop.itemId,
            name: item.name,
            x: mob.x + (Math.random() - 0.5) * 1.4,
            y: mob.y + (Math.random() - 0.5) * 1.0,
            elapsed: 0,
            img,
          });
        }
      }
    }
  }

  private addDrop(itemId: number, qty: number, stolen: boolean): boolean {
    if (this.suppressDrops) return false;
    const unitWeight = ITEMS_DB[itemId]?.weight ?? 0;
    const totalWeight = unitWeight * qty;
    const lostDueToWeight = totalWeight > this.remainingWeight;
    if (!lostDueToWeight) {
      this.remainingWeight = Math.max(0, this.remainingWeight - totalWeight);
    }

    const existing = this.dropsCollected.find(
      (d) =>
        d.itemId === itemId &&
        Boolean(d.stolen) === stolen &&
        Boolean(d.lostDueToWeight) === lostDueToWeight
    );
    if (existing) existing.quantity += qty;
    else this.dropsCollected.push({ itemId, quantity: qty, stolen, lostDueToWeight });
    return !lostDueToWeight;
  }

  private updateMonsters(dt: number): void {
    const aliveHeroes = this.heroes.filter((h) => h.alive);

    // Precompute how many alive monsters are actively engaging each hero (RO mobbing penalty when >= 3!)
    const attackerCounts = new Map<string, number>();
    for (const mob of this.monsters) {
      if (!mob.alive || !mob.targetHeroId) continue;
      const th = aliveHeroes.find((hero) => hero.char.id === mob.targetHeroId);
      if (!th) continue;
      if (dist(mob.x, mob.y, th.x, th.y) <= mob.def.attackRange + 2.4) {
        attackerCounts.set(th.char.id, (attackerCounts.get(th.char.id) ?? 0) + 1);
      }
    }
    for (const hero of this.heroes) {
      hero.attackersCount = hero.alive ? attackerCounts.get(hero.char.id) ?? 0 : 0;
    }

    for (const m of this.monsters) {
      m.animTime += dt;
      if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);
      if (m.poseTimer > 0) {
        m.poseTimer -= dt;
        if (m.poseTimer <= 0 && m.alive) m.pose = 'idle';
      }
      if (!m.alive) {
        if (m.deathDelay > 0) {
          m.deathDelay -= dt;
          if (m.deathDelay <= 0) {
            m.deathDelay = 0;
            m.pose = 'dead';
            m.deathElapsed = 0;
            roAudio.playKO();
          }
        } else {
          m.deathElapsed += dt;
        }
        m.targetHeroId = null;
        continue;
      }

      if (m.poisonTimer > 0) {
        m.poisonTimer -= dt;
        m.poisonTick += dt;
        if (m.poisonTick >= 1.2) {
          m.poisonTick = 0;
          this.applyDamageToMonster(null, m, Math.max(2, Math.round(m.maxHp * 0.04)), 'poison', 0);
        }
      }

      if (m.stunTimer > 0) {
        m.stunTimer -= dt;
        continue;
      }

      // True non-attackers (Pupa, Eggs, 1-Dmg Plants) never move or hit back.
      // Immobile ranged/aggressive mobs (Hydra, Flora, Mandragora) stay rooted but DO attack heroes in range!
      const isNonAttacker =
        m.def.behavior.includes('Non-Attacker') ||
        m.def.behavior.includes('Plant (1 Dmg)') ||
        m.def.atkMax <= 1;
      if (isNonAttacker) {
        m.targetHeroId = null;
        continue;
      }

      if (m.attackTimer > 0) m.attackTimer = Math.max(0, m.attackTimer - dt);
      if (aliveHeroes.length === 0) {
        m.targetHeroId = null;
        continue;
      }

      // Target nearest alive hero
      let h = aliveHeroes[0];
      let bestD = dist(m.x, m.y, h.x, h.y);
      for (let i = 1; i < aliveHeroes.length; i++) {
        const cand = aliveHeroes[i];
        const cd = dist(m.x, m.y, cand.x, cand.y);
        if (cd < bestD) {
          bestD = cd;
          h = cand;
        }
      }

      m.targetHeroId = h.char.id;
      m.facing = h.x >= m.x ? 1 : -1;

      if (bestD <= m.def.attackRange + 0.35) {
        if (m.attackTimer <= 0) {
          m.attackTimer = m.def.attackDelayMs / 1000;
          m.pose = 'attack';
          m.poseTimer = 0.28;
          m.poseDuration = 0.28;

          let mult = 1.0;
          let usedSkillName: string | null = null;
          let usedSkillElement: RoElement | null = null;
          if (m.def.skills) {
            for (const ms of m.def.skills) {
              if (Math.random() < ms.chance) {
                mult = ms.mult;
                usedSkillName = ms.name;
                usedSkillElement = ms.element;
                break;
              }
            }
          }

          // Golden Thief Bug Card: 100% immunity against enemy magic/elemental skills
          if (usedSkillName && h.cardBonuses.nullifyMagic) {
            this.spawnText(`${usedSkillName} !!`, m.x, m.y, 'callout');
            this.spawnText('Magic Nullified!', h.x, h.y, 'miss');
          } else {
            const activeAttackers = Math.max(1, h.attackersCount);
            const res = calculateMonsterAttackDamage(m.def, h.derived, mult, activeAttackers);
            if (usedSkillName) {
              this.spawnText(`${usedSkillName} !!`, m.x, m.y, 'callout');
              this.vfx.push({
                type: 'waterSplash',
                x: h.x,
                y: h.y,
                color:
                  usedSkillElement === 'poison'
                    ? '#c084fc'
                    : usedSkillElement === 'fire'
                      ? '#f97316'
                      : '#38bdf8',
                elapsed: 0,
                duration: 0.38,
              });
            } else if (m.def.immobile && bestD > 2.0) {
              // Visual lash impact for immobile ranged attackers (e.g., Hydra tentacles / Flora / Mandragora)
              this.vfx.push({
                type: 'waterSplash',
                x: h.x,
                y: h.y,
                color: m.def.element === 'water' ? '#38bdf8' : '#86efac',
                elapsed: 0,
                duration: 0.26,
              });
            }

            if (res.isMiss) {
              this.spawnText('Miss', h.x, h.y, 'miss');
            } else if (
              h.buffs.blockChancePct > 0 &&
              Math.random() * 100 < h.buffs.blockChancePct
            ) {
              roAudio.playEquip();
              this.spawnText('Guard!', h.x, h.y, 'callout');
              this.vfx.push({
                type: 'hitRing',
                x: h.x,
                y: h.y,
                color: '#fef08a',
                elapsed: 0,
                duration: 0.34,
                radius: 1.0,
              });
            } else {
              // Apply Defensive Card + 2nd-Class Passive & Buff Modifiers
              const cb = h.cardBonuses;
              const atkEl: RoElement = usedSkillElement ?? 'neutral';
              let incomingDmg = res.damage;

              if (m.stripAtkCut > 0) {
                incomingDmg = Math.max(1, Math.round(incomingDmg * (1 - m.stripAtkCut)));
              }
              if (cb.armorElement) {
                const elemMult = getPreRenewalElementMult(atkEl, cb.armorElement, 1);
                incomingDmg = Math.round(incomingDmg * elemMult);
              }
              const elRes = cb.resistElement[atkEl] ?? 0;
              if (elRes !== 0) {
                incomingDmg = Math.round(incomingDmg * Math.max(0.05, 1 - elRes / 100));
              }
              const raceRes = cb.resistRace[m.def.race] ?? 0;
              if (raceRes !== 0) {
                incomingDmg = Math.round(incomingDmg * Math.max(0.1, 1 - raceRes / 100));
              }
              const sizeRes = cb.resistSize[m.def.size] ?? 0;
              if (sizeRes !== 0) {
                incomingDmg = Math.round(incomingDmg * Math.max(0.1, 1 - sizeRes / 100));
              }
              if (cb.resistRangedPct > 0 && m.def.attackRange > 2.2) {
                incomingDmg = Math.round(incomingDmg * Math.max(0.1, 1 - cb.resistRangedPct / 100));
              }
              // Crusader Faith: Holy Resistance (+5%/lv)
              const faithLv = h.char.skills.cr_trust ?? 0;
              if (faithLv > 0 && atkEl === 'holy') {
                incomingDmg = Math.round(incomingDmg * Math.max(0.1, 1 - faithLv * 0.05));
              }
              // Sage Dragonology: Dragon Resistance (+4%/lv)
              const dragonLv = h.char.skills.sa_dragonology ?? 0;
              if (dragonLv > 0 && m.def.race === 'Dragon') {
                incomingDmg = Math.round(incomingDmg * Math.max(0.2, 1 - dragonLv * 0.04));
              }
              // Blacksmith Skin Tempering: Neutral (-2%/lv) & Fire (-5%/lv) resist
              const skinLv = h.char.skills.bs_skin ?? 0;
              if (skinLv > 0) {
                if (atkEl === 'neutral') incomingDmg = Math.round(incomingDmg * (1 - skinLv * 0.02));
                else if (atkEl === 'fire') incomingDmg = Math.round(incomingDmg * (1 - skinLv * 0.05));
              }
              // Priest Kyrie Eleison barrier reduction
              if (h.buffs.kyrieShieldPct > 0) {
                incomingDmg = Math.max(1, Math.round(incomingDmg * (1 - h.buffs.kyrieShieldPct / 100)));
              }
              // High Priest Assumptio (-35% incoming damage!)
              if (h.buffs.assumptio) {
                incomingDmg = Math.max(1, Math.round(incomingDmg * 0.65));
              }
              // Stalker Reject Sword: chance to halve incoming melee damage and reflect 50% back!
              if (
                h.buffs.rejectSwordPct > 0 &&
                m.def.attackRange <= 2.2 &&
                !usedSkillName &&
                Math.random() * 100 < h.buffs.rejectSwordPct
              ) {
                const halved = Math.max(1, Math.round(incomingDmg * 0.5));
                incomingDmg = halved;
                this.spawnText('Reject Sword!', h.x, h.y, 'callout');
                if (m.alive) {
                  h.damageDealt += Math.min(m.hp, halved);
                  this.applyDamageToMonster(null, m, halved, 'skill', 0.04);
                }
              }

              if (incomingDmg <= 0) {
                this.spawnText('0', h.x, h.y, 'miss');
              } else {
                h.hp = Math.max(0, h.hp - incomingDmg);
                h.damageTaken += incomingDmg;
                const mobImpactDelay = 0.13;
                this.pendingHitFlashes.push({
                  heroId: h.char.id,
                  delay: mobImpactDelay,
                  isCrit: false,
                  visualDmg: 0,
                  sfx: 'hitTaken',
                });
                if (usedSkillElement === 'poison' && Math.random() < 0.35 && h.hp > 0) {
                  this.upsertHeroEffect(h, {
                    id: 'debuff_poison',
                    skillId: 'tf_envenom',
                    name: 'Envenenado (Dano Contínuo)',
                    icon: getSkillIconUrl('tf_envenom'),
                    isDebuff: true,
                    duration: 8,
                  });
                }
                // Classic Pre-Renewal RO: taking damage interrupts spell casting unless equipped with Phen Card
                // or casting an inherently uninterruptible skill (Grand Cross, Asura Strike).
                const isUninterruptibleSkill =
                  h.casting?.skillId === 'cr_grandcross' || h.casting?.skillId === 'mo_asura';
                if (h.casting && !h.cardBonuses.uninterruptibleCast && !isUninterruptibleSkill && h.hp > 0) {
                  h.casting = null;
                  h.pose = 'hurt';
                  h.poseTimer = 0.25;
                  h.poseDuration = 0.25;
                  h.globalDelay = Math.max(h.globalDelay, 0.35);
                  this.spawnText('Cast Interrompido!', h.x, h.y, 'callout', mobImpactDelay);
                } else if (h.buffs.endureTimer <= 0 && !h.casting) {
                  if (h.poseTimer <= 0 || h.pose === 'hurt') {
                    h.pose = 'hurt';
                    h.poseTimer = 0.22;
                    h.poseDuration = 0.22;
                  }
                  const swarmPen = getMobSwarmPenalties(activeAttackers);
                  if (swarmPen.hitLockSec > 0 && h.hp > 0) {
                    h.globalDelay = Math.max(h.globalDelay, swarmPen.hitLockSec);
                  }
                }
                this.spawnText(`${incomingDmg}`, h.x, h.y, 'enemyHit', mobImpactDelay);
                this.vfx.push({
                  type: 'hitRing',
                  x: h.x,
                  y: h.y,
                  color: '#fffef0',
                  elapsed: 0,
                  duration: 0.34,
                  delay: mobImpactDelay,
                  seed: Math.random() * Math.PI * 2,
                  radius: 0.9,
                });

                // Reflect Melee Damage (Crusader Reflect Shield + Orc Lord / High Orc Cards!)
                const totalReflectPct = cb.reflectMeleePct + h.buffs.reflectPct;
                if (totalReflectPct > 0 && m.def.attackRange <= 2.2 && !usedSkillName && m.alive) {
                  const reflected = Math.max(1, Math.round(incomingDmg * (totalReflectPct / 100)));
                  h.damageDealt += Math.min(m.hp, reflected);
                  this.applyDamageToMonster(null, m, reflected, 'skill', 0.05);
                }

                if (h.hp <= 0) {
                  h.alive = false;
                  h.pose = 'dead';
                  h.sp = 0;
                  h.activeEffects = [];
                  roAudio.playKO();
                }
              }
            }
          }
        }
      } else if (!m.def.immobile) {
        const speed = clamp(900 / Math.max(120, m.def.walkSpeed), 1.2, 4.4);
        const dx = h.x - m.x;
        const dy = h.y - m.y;
        const len = Math.max(0.01, Math.hypot(dx, dy));
        const isInf = isInfernoDifficulty(this.difficulty);
        const boundX = isInf ? 16.0 : Math.max(9.2, Math.abs(m.x));
        const boundYMin = isInf ? -16.5 : Math.min(-9.2, m.y);
        const boundYMax = isInf ? 15.5 : Math.max(9.2, m.y);
        m.x = clamp(m.x + (dx / len) * speed * dt, -boundX, boundX);
        m.y = clamp(m.y + (dy / len) * speed * dt, boundYMin, boundYMax);
        if (m.poseTimer <= 0) m.pose = 'walk';
      } else {
        // Immobile attackers (Hydra, Flora, Mandragora) stay rooted until a hero enters their attackRange
        m.targetHeroId = null;
        if (m.poseTimer <= 0) m.pose = 'idle';
      }
    }
  }

  private spawnText(
    text: string,
    x: number,
    y: number,
    style: RoDamageNumber['style'],
    delay = 0,
    targetUid?: string,
    opts?: { offsetX?: number; offsetY?: number; vx?: number }
  ): void {
    const baseOffsetY =
      (style === 'callout' ? -136 : style === 'loot' ? -124 : -98 - delay * 120) +
      (opts?.offsetY ?? 0);
    const offsetX =
      opts?.offsetX !== undefined
        ? opts.offsetX
        : style === 'callout'
          ? 0
          : (Math.random() - 0.5) * 0.45;
    this.dmgNumbers.push({
      text,
      x: x + offsetX,
      y,
      offsetX: opts?.offsetX,
      vx:
        opts?.vx !== undefined
          ? opts.vx
          : style === 'callout' || style === 'loot'
            ? 0
            : (Math.random() - 0.5) * 1.15,
      vy:
        style === 'callout' || style === 'loot'
          ? -24
          : style === 'skill' || style === 'crit'
            ? -122
            : -98,
      offsetY: baseOffsetY,
      elapsed: 0,
      duration: style === 'callout' ? 1.0 : style === 'loot' ? 1.25 : 0.88,
      delay,
      targetUid,
      style,
    });
  }

  private buildReport(victory: boolean, fled: boolean): BattleReport {
    const killedMap = new Map<number, { mobId: number; name: string; count: number }>();
    const defeatedMobs: MonsterDef[] = [];
    let totalKilled = 0;
    const avgPartyBaseLv =
      this.heroes.reduce((acc, h) => acc + h.char.baseLevel, 0) / Math.max(1, this.heroes.length);
    const difficultyExplorationMult: Record<MapDifficulty, number> = {
      easy: 1.0,
      medium: 1.25,
      hard: 1.5,
      insane: 1.85,
      inferno1: 2.25,
      inferno2: 2.6,
    };
    const diffExplMult = difficultyExplorationMult[this.difficulty] ?? 1.0;
    let rawScaledExploration = 0;

    for (const m of this.monsters) {
      if (!m.alive) {
        totalKilled += 1;
        defeatedMobs.push(m.def);
        // Exploration Points scale with (mobLevel - partyLevel) and map difficulty:
        // Stronger mobs and higher difficulties grant more Exploration Points!
        const lvDiff = m.def.level - avgPartyBaseLv;
        const lvMult =
          lvDiff >= 0
            ? Math.min(3.0, 1 + lvDiff * 0.1)
            : lvDiff >= -15
              ? 1.0
              : Math.max(0.5, 1 + (lvDiff + 15) * 0.03);
        rawScaledExploration += 16 * lvMult * diffExplMult;
        const prev = killedMap.get(m.def.id);
        if (prev) prev.count += 1;
        else killedMap.set(m.def.id, { mobId: m.def.id, name: m.def.name, count: 1 });
      }
    }

    // Classic RO Even-Share Party Bonus: +20% total EXP per extra member in party!
    const partyCount = Math.max(1, this.heroes.length);
    const partyBonusMult = 1 + 0.2 * (partyCount - 1);

    const maxVendingLv = Math.max(0, ...this.heroes.map((h) => h.char.skills.mc_vending ?? 0));
    const rawZeny =
      Math.round(totalKilled * (8 + Math.random() * 6) * (1 + maxVendingLv * 0.05)) +
      this.bonusCardZeny;
    const netZeny = Math.max(-this.availableZeny, rawZeny - this.zenySpent);

    // EXP Rules:
    // 1. In Challenge/Inferno mode, EXP is ONLY granted on Victory (0 EXP on defeat OR flee!).
    // 2. In ALL modes, if the entire party is defeated (wipe), nobody receives any EXP!
    // 3. Per-character Level-Difference EXP Penalty:
    //    -25..+15 levels diff => 100%, then -5% per 5 extra levels (min 40% below / 50% above).
    const isFullDefeat = !victory && !fled && this.heroes.every((h) => !h.alive);
    const isInfernoMode = isInfernoDifficulty(this.difficulty);
    const grantExp = this.arenaBossMode
      ? victory && !this.suppressDrops
      : isInfernoMode
        ? victory
        : !isFullDefeat;

    const endNowMs = Date.now();
    const memberReports: PartyMemberBattleReport[] = this.heroes.map((h) => {
      // Compute this hero's level-adjusted EXP across all defeated monsters
      let rawBaseForHero = 0;
      let rawJobForHero = 0;
      let penalizedBaseForHero = 0;
      let penalizedJobForHero = 0;
      for (const mobDef of defeatedMobs) {
        const pen = getExpLevelPenaltyInfo(h.char.baseLevel, mobDef.level);
        const mobBase = Math.round(mobDef.baseExp * this.expRate);
        const mobJob = Math.round(mobDef.jobExp * this.expRate);
        rawBaseForHero += mobBase;
        rawJobForHero += mobJob;
        penalizedBaseForHero += Math.round(mobBase * pen.mult);
        penalizedJobForHero += Math.round(mobJob * pen.mult);
      }

      const memberExpPenaltyPct =
        rawBaseForHero > 0
          ? Math.round((penalizedBaseForHero / rawBaseForHero) * 100)
          : rawJobForHero > 0
            ? Math.round((penalizedJobForHero / rawJobForHero) * 100)
            : 100;

      const memberShareBaseExp =
        penalizedBaseForHero > 0
          ? Math.max(1, Math.round((penalizedBaseForHero * partyBonusMult) / partyCount))
          : 0;
      const memberShareJobExp =
        penalizedJobForHero > 0
          ? Math.max(1, Math.round((penalizedJobForHero * partyBonusMult) / partyCount))
          : 0;

      const endingSkillBuffs: PersistentSkillBuff[] = h.alive
        ? h.activeEffects
            .filter((ef) => ef.persistAcrossBattles && !ef.isDebuff && ef.remaining > 1.0)
            .map((ef) => ({
              id: ef.id,
              skillId: ef.skillId,
              name: ef.name,
              icon: ef.icon,
              expiresAt: endNowMs + Math.round(ef.remaining * 1000),
              duration: ef.duration,
              bonusStr: ef.bonusStr,
              bonusAgi: ef.bonusAgi,
              bonusVit: ef.bonusVit,
              bonusInt: ef.bonusInt,
              bonusDex: ef.bonusDex,
              bonusLuk: ef.bonusLuk,
              angelusPct: ef.angelusPct,
              endureMdef: ef.endureMdef,
              fireEndow: ef.fireEndow,
              elementEndow: ef.elementEndow,
              aspdBonusPct: ef.aspdBonusPct,
              atkBonusPct: ef.atkBonusPct,
              matkBonusPct: ef.matkBonusPct,
              bonusWeaponAtk: ef.bonusWeaponAtk,
              auraBladeFlatAtk: ef.auraBladeFlatAtk,
              edpBonusPct: ef.edpBonusPct,
              frenzy: ef.frenzy,
              doubleCastChancePct: ef.doubleCastChancePct,
              assumptio: ef.assumptio,
              bonusDef: ef.bonusDef,
              bonusMdef: ef.bonusMdef,
              bonusMaxHpPct: ef.bonusMaxHpPct,
              meltdownDefShred: ef.meltdownDefShred,
              rejectSwordPct: ef.rejectSwordPct,
              bonusHit: ef.bonusHit,
              bonusFlee: ef.bonusFlee,
              bonusPerfectDodge: ef.bonusPerfectDodge,
              bonusCrit: ef.bonusCrit,
              castTimeCutPct: ef.castTimeCutPct,
              blockChancePct: ef.blockChancePct,
              reflectPct: ef.reflectPct,
              kyrieShieldPct: ef.kyrieShieldPct,
              maximizePower: ef.maximizePower,
              weaponPerfection: ef.weaponPerfection,
              autoSpellLv: ef.autoSpellLv,
              steelBody: ef.steelBody,
              magnificat: ef.magnificat,
              spiritSpheres: ef.spiritSpheres,
              appleIdunPct: ef.appleIdunPct,
              serviceSpCutPct: ef.serviceSpCutPct,
            }))
        : [];
      return {
        charId: h.char.id,
        name: h.char.name,
        job: h.char.job,
        gender: h.char.gender,
        hairStyle: h.char.hairStyle,
        hairColor: h.char.hairColor,
        damageDealt: h.damageDealt,
        damageTaken: h.damageTaken,
        healingDone: h.healingDone,
        hitsLanded: h.hitsLanded,
        critsLanded: h.critsLanded,
        misses: h.misses,
        alive: h.alive,
        endingHp: h.alive ? Math.max(1, Math.round(h.hp)) : 0,
        maxHp: h.maxHp,
        endingSp: h.alive ? Math.max(0, Math.round(h.sp)) : 0,
        maxSp: h.maxSp,
        baseExpGained: !grantExp
          ? 0
          : h.alive || victory
            ? memberShareBaseExp
            : Math.floor(memberShareBaseExp * 0.5),
        jobExpGained: !grantExp
          ? 0
          : h.alive || victory
            ? memberShareJobExp
            : Math.floor(memberShareJobExp * 0.5),
        expPenaltyPct: memberExpPenaltyPct,
        baseLevelsGained: 0,
        jobLevelsGained: 0,
        statPointsGained: 0,
        endingSkillBuffs,
      };
    });

    const lead = memberReports[0];
    const mapProgressGained = this.arenaBossMode ? 0 : victory ? totalKilled : 0;
    const explorationGained = this.arenaBossMode
      ? 0
      : victory && totalKilled > 0
        ? Math.max(1, Math.round(rawScaledExploration))
        : 0;
    const finalDrops =
      this.suppressDrops || (this.arenaBossMode && !victory) ? [] : this.dropsCollected;
    const finalZeny = this.arenaBossMode ? 0 : netZeny;
    return {
      victory,
      fled,
      difficulty: this.difficulty,
      durationSec: this.elapsedSec,
      damageDealt: memberReports.reduce((acc, m) => acc + m.damageDealt, 0),
      damageTaken: memberReports.reduce((acc, m) => acc + m.damageTaken, 0),
      healingDone: memberReports.reduce((acc, m) => acc + m.healingDone, 0),
      hitsLanded: memberReports.reduce((acc, m) => acc + m.hitsLanded, 0),
      critsLanded: memberReports.reduce((acc, m) => acc + m.critsLanded, 0),
      misses: memberReports.reduce((acc, m) => acc + m.misses, 0),
      monstersDefeated: Array.from(killedMap.values()),
      baseExpGained: lead ? lead.baseExpGained : 0,
      jobExpGained: lead ? lead.jobExpGained : 0,
      baseLevelsGained: 0,
      jobLevelsGained: 0,
      explorationGained,
      mapProgressGained,
      zenyGained: finalZeny,
      drops: finalDrops,
      endingHp: lead ? lead.endingHp : 0,
      endingSp: lead ? lead.endingSp : 0,
      memberReports,
      arrowsConsumed: this.arenaBossMode ? {} : { ...this.arrowsConsumed },
    };
  }

  public getHudState(): PveHudState {
    return {
      phase: this.phase,
      elapsedSec: this.elapsedSec,
      heroes: this.heroes.map((h) => {
        const ammoId = h.char.equipment.ammo;
        const isBowUser = getBaseFirstJob(h.char.job) === 'archer' || h.derived.weaponType === 'bow';
        return {
          charId: h.char.id,
          name: h.char.name,
          job: h.char.job,
          gender: h.char.gender,
          hairStyle: h.char.hairStyle,
          hairColor: h.char.hairColor,
          weaponType: h.derived.weaponType,
          hasShield: Boolean(h.char.equipment.shield),
          combatMode: h.char.combatMode ?? 'active',
          ammoItemId: isBowUser ? ammoId : undefined,
          ammoRemaining: isBowUser && ammoId ? Math.max(0, this.arrowStock[ammoId] ?? 0) : isBowUser ? 0 : undefined,
          baseLevel: h.char.baseLevel,
          baseExp: h.char.baseExp,
          baseReq: getRequiredBaseExp(h.char.baseLevel, isTranscendentJob(h.char.job)),
          jobLevel: h.char.jobLevel,
          jobExp: h.char.jobExp,
          jobReq: getRequiredJobExp(h.char.job, h.char.jobLevel),
          hp: Math.max(0, Math.round(h.hp)),
          maxHp: h.maxHp,
          sp: Math.max(0, Math.round(h.sp)),
          maxSp: h.maxSp,
          alive: h.alive,
          damageDealt: h.damageDealt,
          attackersCount: h.attackersCount,
          activeEffects: h.activeEffects.map((e) => ({ ...e })),
        };
      }),
      enemiesAlive: this.monsters.filter((m) => m.alive).length,
      enemiesTotal: this.monsters.length,
      enemies: this.monsters.map((m) => ({
        uid: m.uid,
        mobId: m.def.id,
        name: m.def.name,
        hp: Math.max(0, Math.round(m.hp)),
        maxHp: m.maxHp,
        alive: m.alive,
        level: m.def.level,
        isEliteOrMvp: isEliteOrMvpMonster(m.def),
        isMvp: m.def.behavior.includes('MVP Boss'),
      })),
      waveInfo:
        this.totalWaves > 1
          ? {
              currentWave: this.currentWave,
              totalWaves: this.totalWaves,
              nextWaveCountdown: this.nextWaveCountdown,
              wave2JustSpawned: this.wave2AlertTimer > 0,
            }
          : undefined,
      flankAlert:
        this.flankedCount > 0
          ? {
              count: this.flankedCount,
              visible: this.flankAlertTimer > 0,
            }
          : undefined,
      report: this.report,
    };
  }

  public render(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    this.updateViewport(w, h);
    ctx.save();

    if (this.shakeIntensity > 0.2) {
      ctx.translate(
        (Math.random() - 0.5) * this.shakeIntensity * 1.4,
        (Math.random() - 0.5) * this.shakeIntensity * 1.4
      );
    }

    // 1. Official 3D Ragnarok Online Map Stage (.GND + .RSW + .RSM WebGL2 + biome lightmap / atmosphere)
    // Pass total stageRect displacement (includes both combat camTrack AND mobile sideways cameraPanX!)
    const isDungeonMap = Boolean(MAPS_DB[this.mapId]?.isDungeon);
    const stageOffsetX = this.stageRect.x + this.stageRect.w * 0.5 - w * 0.5;
    const stageOffsetY = this.stageRect.y + this.stageRect.h * 0.5 - h * 0.5;
    drawRoBattleStageBackground(
      ctx,
      this.bgImg,
      this.bgLoaded,
      this.mapId,
      isDungeonMap,
      w,
      h,
      this.stageRect,
      this.visualTime,
      stageOffsetX,
      stageOffsetY,
      this.cameraZoom
    );

    // 1.5 Authentic RO Isometric Ground Cell Highlights (casting hero aura tiles + targeted monster cursor)
    const targetMobIds = new Set<string>();
    for (const hero of this.heroes) {
      if (!hero.alive) continue;
      if (hero.casting) {
        const hp = this.cellToScreen(hero.x, hero.y);
        const pulse = 0.24 + Math.sin(this.visualTime * 8) * 0.08;
        drawRoIsometricCellHighlight(ctx, hp.x, hp.y, hp.scale, 'rgba(125, 211, 252, 0.85)', pulse);
        if (hero.casting.targetId) targetMobIds.add(hero.casting.targetId);
      }
    }
    for (const mob of this.monsters) {
      if (!mob.alive) continue;
      if (targetMobIds.has(mob.uid)) {
        const mp = this.cellToScreen(mob.x, mob.y);
        const pulse = 0.22 + Math.sin(this.visualTime * 7 + 1) * 0.08;
        drawRoIsometricCellHighlight(ctx, mp.x, mp.y, mp.scale, 'rgba(248, 113, 113, 0.85)', pulse);
        drawRoOfficialLockOn(ctx, mp.x, mp.y + 1 * mp.scale, 34 * mp.scale, '#f87171', this.visualTime, 0.72);
      }
    }

    // 1.75 Grounded Footstep & Impact Dust Puffs
    for (const puff of this.dustPuffs) {
      const pos = this.cellToScreen(puff.x, puff.y);
      const pt = puff.elapsed / puff.duration;
      const r = puff.size * (0.65 + pt * 0.9) * pos.scale;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - pt);
      ctx.fillStyle = puff.color;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 1 * pos.scale, r, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Dropped Item Icons sitting on the grass with pop bounce & rare/card loot pillar glints!
    for (const gd of this.groundDrops) {
      const pos = this.cellToScreen(gd.x, gd.y);
      const bounce = gd.elapsed < 0.35 ? -Math.sin((gd.elapsed / 0.35) * Math.PI) * 26 * pos.scale : 0;
      const itemDef = ITEMS_DB[gd.itemId];
      const isCard = itemDef?.category === 'card';
      const isEquip = itemDef?.category === 'equip';

      ctx.save();
      // Classic RO rare/card vertical loot beam shimmer!
      if (isCard || isEquip) {
        const pulse = 0.65 + Math.sin(this.visualTime * 5.2 + gd.x) * 0.35;
        const beamH = (isCard ? 78 : 48) * pos.scale;
        const beamW = (isCard ? 18 : 11) * pos.scale;
        const beamGrad = ctx.createLinearGradient(pos.x, pos.y + 2, pos.x, pos.y - beamH);
        beamGrad.addColorStop(0, isCard ? 'rgba(216, 180, 254, 0.72)' : 'rgba(253, 224, 71, 0.55)');
        beamGrad.addColorStop(0.55, isCard ? 'rgba(168, 85, 247, 0.24)' : 'rgba(251, 191, 36, 0.18)');
        beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = pulse;
        ctx.fillStyle = beamGrad;
        ctx.fillRect(pos.x - beamW / 2, pos.y - beamH, beamW, beamH + 2);
        ctx.restore();
      }

      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 3 * pos.scale, 10 * pos.scale, 4 * pos.scale, 0, 0, Math.PI * 2);
      ctx.fill();
      if (gd.img.complete && gd.img.naturalWidth > 0) {
        const s = 26 * pos.scale;
        const idleFloat = (isCard || isEquip) && gd.elapsed >= 0.35 ? Math.sin(this.visualTime * 4 + gd.x) * 2 * pos.scale : 0;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(gd.img, Math.round(pos.x - s / 2), Math.round(pos.y - s + bounce + idleFloat), Math.round(s), Math.round(s));
      }
      ctx.restore();
    }

    // 3. Y-sorted entities (All Party Heroes + Monsters)
    const entities: { y: number; draw: () => void }[] = [];

    for (const hero of this.heroes) {
      const hp = this.cellToScreen(hero.x, hero.y);
      const activeEndow: RoElement | undefined =
        hero.buffs.elementEndow ?? (hero.buffs.fireEndowTimer > 0 ? 'fire' : undefined);
      const highSpeedAfterimage =
        hero.buffs.frenzy || hero.buffs.aspdBonusPct >= 20 || hero.derived.aspd >= 175 ? 0.34 : 0.2;
      entities.push({
        y: hp.y,
        draw: () =>
          drawRpgHeroSprite(ctx, {
            job: hero.char.job,
            gender: hero.char.gender,
            hairStyle: hero.char.hairStyle,
            hairColor: hero.char.hairColor,
            weaponType: hero.derived.weaponType,
            hasShield: Boolean(hero.char.equipment.shield),
            headTopId: hero.char.equipment.headTop,
            headMidId: hero.char.equipment.headMid,
            headLowId: hero.char.equipment.headLow,
            pose: hero.pose,
            animTime: hero.animTime,
            poseTimer: hero.poseTimer,
            poseDuration: hero.poseDuration,
            facing: hero.facing,
            hitFlash: hero.hitFlash,
            sx: hp.x,
            sy: hp.y,
            scale: hp.scale,
            hp: hero.hp,
            maxHp: hero.maxHp,
            trailHp: hero.trailHp,
            sp: hero.sp,
            maxSp: hero.maxSp,
            name: hero.char.name,
            casting: hero.casting,
            elementEndow: activeEndow,
            afterimageAlpha: highSpeedAfterimage,
            baseLevel: hero.char.baseLevel,
            hasSight: hero.activeEffects.some((e) => e.id === 'mg_sight' && e.remaining > 0),
            buffGlow:
              hero.buffs.fireEndowTimer > 0
                ? 'rgba(249, 115, 22, 0.8)'
                : hero.buffs.buffTimer > 0
                  ? 'rgba(253, 224, 71, 0.78)'
                  : null,
          }),
      });
    }

    for (const m of this.monsters) {
      const mp = this.cellToScreen(m.x, m.y);
      const eliteOrMvp = isEliteOrMvpMonster(m.def);
      const isMvp = m.def.behavior.includes('MVP Boss');
      const visualMobHp = Math.min(m.maxHp, m.hp + m.pendingVisualDmg);
      const visualMobAlive = m.alive || m.deathDelay > 0;
      entities.push({
        y: mp.y,
        draw: () =>
          drawRpgMonsterSprite(ctx, {
            mobId: m.def.id,
            name: m.def.name,
            hp: visualMobHp,
            maxHp: m.maxHp,
            trailHp: m.trailHp,
            alive: visualMobAlive,
            deathElapsed: m.deathElapsed,
            pose: m.pose,
            poseTimer: m.poseTimer,
            poseDuration: m.poseDuration,
            animTime: m.animTime,
            hitFlash: m.hitFlash,
            facing: m.facing,
            sx: mp.x,
            sy: mp.y,
            scale: mp.scale,
            poisoned: m.poisonTimer > 0,
            stunned: m.stunTimer > 0,
            isEliteOrMvp: eliteOrMvp,
            isMvp,
          }),
      });
    }

    entities.sort((a, b) => a.y - b.y);
    entities.forEach((e) => e.draw());

    // 4. Authentic RO .STR & Sprite-Sheet Skill / Hit Impact VFX
    let activeSpellFlash: RoSpellFlash | null = null;
    for (const v of this.vfx) {
      if (v.delay && v.delay > 0) continue;
      const t = v.elapsed / v.duration;
      const alpha = Math.max(0, 1 - t);
      const pos = this.cellToScreen(v.x, v.y);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (v.type === 'hitRing') {
        drawRoMeleeHitStr(ctx, pos.x, pos.y, t, pos.scale, v.radius ?? 1.0, v.seed ?? 0.4);
      } else if (v.type === 'doubleStrafeBurst') {
        drawRoDoubleStrafeStr(ctx, pos.x, pos.y, t, pos.scale, v.radius ?? 1.0, v.seed ?? 0.3);
      } else if (v.type === 'fireBolt') {
        drawRoFireBoltStr(ctx, pos.x, pos.y, t, pos.scale, v.seed ?? 0);
      } else if (v.type === 'coldBolt') {
        drawRoColdBoltStr(ctx, pos.x, pos.y, t, pos.scale, v.seed ?? 0);
      } else if (v.type === 'lightningBolt') {
        drawRoLightningBoltStr(ctx, pos.x, pos.y, t, pos.scale);
      } else if (v.type === 'soulStrike' && v.startX !== undefined && v.startY !== undefined) {
        const st = this.cellToScreen(v.startX, v.startY);
        const arc = (v.seed ?? 0) * 34 * pos.scale;
        const flyT = Math.min(1, t / 0.62);
        const curX = st.x + (pos.x - st.x) * flyT;
        const curY =
          st.y -
          22 * st.scale +
          (pos.y - 14 * pos.scale - (st.y - 22 * st.scale)) * flyT +
          Math.sin(flyT * Math.PI) * arc;
        drawRoStrSpark(ctx, curX, curY - 10 * pos.scale, 18 * pos.scale, t * 7, '#e9d5ff', (1 - t) * 0.72);
        const drawn = drawRoVfxSprite(ctx, 'soulStrike', curX, curY, t, pos.scale, 0.95, 0.98);
        if (!drawn) {
          drawRoStrRing(ctx, curX, curY - 12 * pos.scale, 14 * pos.scale, 14 * pos.scale, t * 4, '#c084fc', 0.85);
        }
      } else if (v.type === 'napalmBeat') {
        drawRoStrRing(ctx, pos.x, pos.y + 2 * pos.scale, (18 + t * 38) * pos.scale, (8 + t * 17) * pos.scale, t * 3, '#c084fc', (1 - t) * 0.78);
        const drawn = drawRoVfxSprite(ctx, 'napalmBeat', pos.x, pos.y + 4 * pos.scale, t, pos.scale, 1.24, 0.98);
        if (!drawn) {
          drawRoStrSpark(ctx, pos.x, pos.y - 20 * pos.scale, 36 * pos.scale, t * 3, '#e9d5ff', (1 - t) * 0.88);
        }
      } else if (v.type === 'fireBall' && v.startX !== undefined && v.startY !== undefined) {
        const st = this.cellToScreen(v.startX, v.startY);
        drawRoFireBallStr(ctx, st.x, st.y, pos.x, pos.y, t, st.scale, pos.scale);
      } else if (v.type === 'frostDiver') {
        const queued = queueRoBinaryStrEffect({
          strName: 'freeze',
          x: pos.x,
          y: pos.y + 4 * pos.scale,
          progress: t,
          scale: pos.scale * 0.86,
          alpha: 0.98,
        });
        drawRoStrRing(ctx, pos.x, pos.y + 2 * pos.scale, (16 + t * 30) * pos.scale, (7 + t * 13) * pos.scale, -t * 2, '#38bdf8', (1 - t) * 0.65);
        if (!queued) {
          drawRoVfxSprite(ctx, 'frostDiver', pos.x, pos.y + 4 * pos.scale, t, pos.scale, 1.2, 0.98);
        }
      } else if (v.type === 'thunderstorm') {
        const queued = queueRoBinaryStrEffect({
          strName: 'thunderstorm',
          x: pos.x,
          y: pos.y + 6 * pos.scale,
          progress: t,
          scale: pos.scale * 0.85,
          alpha: 0.98,
        });
        drawRoStrRing(ctx, pos.x, pos.y + 4 * pos.scale, (26 + t * 46) * pos.scale, (11 + t * 20) * pos.scale, t * 3, '#fde047', (1 - t) * 0.62);
        if (!queued) {
          drawRoVfxSprite(ctx, 'thunderstorm', pos.x, pos.y + 8 * pos.scale, t, pos.scale, 1.2, 0.98);
        }
      } else if (v.type === 'stoneCurse') {
        const queued = queueRoBinaryStrEffect({
          strName: 'stonecurse',
          x: pos.x,
          y: pos.y + 4 * pos.scale,
          progress: t,
          scale: pos.scale * 0.85,
          alpha: 0.96,
        });
        if (!queued) {
          drawRoVfxSprite(ctx, 'stoneCurse', pos.x, pos.y + 6 * pos.scale, t, pos.scale, 1.05, 0.95);
        }
      } else if (v.type === 'jupitel' && v.startX !== undefined && v.startY !== undefined) {
        const st = this.cellToScreen(v.startX, v.startY);
        const flyT = Math.min(1, t / 0.58);
        const curX = st.x + (pos.x - st.x) * flyT;
        const curY =
          st.y -
          20 * st.scale +
          (pos.y - 12 * pos.scale - (st.y - 20 * st.scale)) * flyT +
          (v.seed ?? 0) * 14 * pos.scale * Math.sin(flyT * Math.PI);
        drawRoStrSpark(ctx, curX, curY - 4 * pos.scale, 26 * pos.scale, t * 14, '#7dd3fc', (1 - t) * 0.85);
        drawRoVfxSprite(ctx, 'jupitel', curX, curY + 14 * pos.scale, t, pos.scale, 0.98, 0.98);
      } else if (v.type === 'waterBall') {
        drawRoStrRing(ctx, pos.x, pos.y + 2 * pos.scale, (14 + t * 26) * pos.scale, (6 + t * 12) * pos.scale, t * 4, '#38bdf8', (1 - t) * 0.72);
        drawRoVfxSprite(ctx, 'waterBall', pos.x, pos.y + 6 * pos.scale, t, pos.scale, 1.0, 0.98);
      } else if (v.type === 'earthSpike') {
        drawRoVfxSprite(ctx, 'earthSpike', pos.x, pos.y + 6 * pos.scale, t, pos.scale, 1.12, 0.98);
      } else if (v.type === 'heavenDrive') {
        drawRoStrRing(ctx, pos.x, pos.y + 4 * pos.scale, (36 + t * 48) * pos.scale, (16 + t * 21) * pos.scale, t * 1.4, '#d97706', (1 - t) * 0.65);
        drawRoVfxSprite(ctx, 'heavenDrive', pos.x, pos.y + 8 * pos.scale, t, pos.scale, 1.18, 0.98);
      } else if (v.type === 'firePillar') {
        const queued = queueRoBinaryStrEffect({
          strName: 'firepillarbomb',
          x: pos.x,
          y: pos.y + 6 * pos.scale,
          progress: t,
          scale: pos.scale * 0.85,
          alpha: 0.98,
        });
        drawRoStrRing(ctx, pos.x, pos.y + 4 * pos.scale, (22 + t * 32) * pos.scale, (9 + t * 14) * pos.scale, t * 2, '#f97316', (1 - t) * 0.7);
        if (!queued) {
          drawRoVfxSprite(ctx, 'firePillar', pos.x, pos.y + 8 * pos.scale, t, pos.scale, 1.2, 0.98);
        }
      } else if (v.type === 'magnumBreak') {
        drawRoMagnumBreakStr(ctx, pos.x, pos.y, t, pos.scale, v.radius ?? 3.4, v.seed ?? 0.4);
        if (t < 0.32) {
          activeSpellFlash = { color: '#fb923c', alpha: (1 - t / 0.32) * 0.16 };
        }
      } else if (v.type === 'bashSlash') {
        drawRoBashSlashStr(ctx, pos.x, pos.y, t, pos.scale, v.seed ?? 1, v.color, v.strName ?? 'bash');
      } else if (v.type === 'provoke') {
        const queued = queueRoBinaryStrEffect({
          strName: 'provoke',
          x: pos.x,
          y: pos.y + 4 * pos.scale,
          progress: t,
          scale: pos.scale * 0.85,
          alpha: 0.96,
        });
        drawRoStrRing(ctx, pos.x, pos.y + 2 * pos.scale, (18 + 36 * t) * pos.scale, (8 + 16 * t) * pos.scale, t * 2, '#ef4444', (1 - t) * 0.72);
        if (!queued) {
          const cx = pos.x;
          const cy = pos.y - 44 * pos.scale - t * 14 * pos.scale;
          ctx.globalAlpha = Math.max(0, 1 - t) * 0.95;
          ctx.strokeStyle = '#f87171';
          ctx.lineWidth = 3 * pos.scale;
          const m = 8 * pos.scale;
          for (let q = 0; q < 4; q++) {
            const ang = q * Math.PI * 0.5 + Math.PI * 0.25;
            ctx.beginPath();
            ctx.arc(
              cx + Math.cos(ang) * m * 1.15,
              cy + Math.sin(ang) * m * 1.15,
              m * 0.6,
              ang + Math.PI * 0.65,
              ang + Math.PI * 1.35
            );
            ctx.stroke();
          }
        }
      } else if (v.type === 'arrow' && v.startX !== undefined && v.startY !== undefined) {
        const st = this.cellToScreen(v.startX, v.startY);
        const sideOffset = (v.seed ?? 0) * 5 * pos.scale;
        const cx = st.x + (pos.x - st.x) * t;
        const cy = st.y - 34 * st.scale + (pos.y - 26 * pos.scale - (st.y - 34 * st.scale)) * t + sideOffset;
        const ang = Math.atan2(pos.y - st.y, pos.x - st.x);
        ctx.globalAlpha = Math.min(1, (1 - t) * 2.2);
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        const trailGrad = ctx.createLinearGradient(-48 * pos.scale, 0, 10 * pos.scale, 0);
        trailGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        trailGrad.addColorStop(1, v.color);
        ctx.strokeStyle = trailGrad;
        ctx.lineWidth = 3.8 * pos.scale;
        ctx.beginPath();
        ctx.moveTo(-48 * pos.scale, 0);
        ctx.lineTo(12 * pos.scale, 0);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2 * pos.scale;
        ctx.beginPath();
        ctx.moveTo(-18 * pos.scale, 0);
        ctx.lineTo(15 * pos.scale, 0);
        ctx.stroke();
        ctx.fillStyle = v.color;
        ctx.beginPath();
        ctx.moveTo(19 * pos.scale, 0);
        ctx.lineTo(10 * pos.scale, -3.6 * pos.scale);
        ctx.lineTo(10 * pos.scale, 3.6 * pos.scale);
        ctx.closePath();
        ctx.fill();
      } else if (v.type === 'arrowShower') {
        const r = (v.radius ?? 3.4) * 32 * pos.scale;
        const seed = v.seed ?? 0.5;
        drawRoStrRing(ctx, pos.x, pos.y + 2 * pos.scale, r * (0.45 + t * 0.6), r * 0.44 * (0.45 + t * 0.6), t * 2, v.color || '#fef08a', (1 - t) * 0.72);
        for (let ai = 0; ai < 12; ai++) {
          const localT = clamp((t - (ai % 4) * 0.08) / 0.52, 0, 1);
          if (localT <= 0) continue;
          const a = seed + ai * 2.399;
          const rad = r * (0.15 + ((ai * 37) % 100) / 118);
          const gx = pos.x + Math.cos(a) * rad;
          const gy = pos.y + Math.sin(a) * rad * 0.46;
          const ax = gx - (1 - localT) * 42 * pos.scale;
          const ay = gy - (1 - localT) * 165 * pos.scale;
          ctx.globalAlpha = localT < 0.82 ? 0.94 : Math.max(0, (1 - localT) / 0.18);
          ctx.strokeStyle = v.color;
          ctx.lineWidth = 2.4 * pos.scale;
          ctx.beginPath();
          ctx.moveTo(ax - 8 * pos.scale, ay - 30 * pos.scale);
          ctx.lineTo(ax, ay);
          ctx.stroke();
          if (localT > 0.72) {
            drawRoStrSpark(ctx, gx, gy, 11 * pos.scale, ai, '#fffbeb', (1 - localT) / 0.28 * 0.8);
          }
        }
      } else if (v.type === 'holyLight') {
        drawRoHolyLightStr(ctx, pos.x, pos.y, t, pos.scale);
      } else if (v.type === 'envenomSlash') {
        drawRoEnvenomSlashStr(ctx, pos.x, pos.y, t, pos.scale, v.seed ?? 0, v.strName ?? 'venomdust');
      } else if (v.type === 'stealSwirl') {
        const cx = pos.x;
        const cy = pos.y - 28 * pos.scale;
        drawRoStrRing(ctx, cx, cy, (14 + 22 * t) * pos.scale, (14 + 22 * t) * pos.scale, t * 6, '#fde047', (1 - t) * 0.85);
        drawRoStrSpark(ctx, cx, cy, 22 * pos.scale, t * 5, '#fffbeb', (1 - t) * 0.9);
      } else if (v.type === 'mammonite') {
        drawRoMammoniteStr(ctx, pos.x, pos.y, t, pos.scale, v.seed ?? 0.5);
      } else if (v.type === 'cartRevolution') {
        const queued = queueRoBinaryStrEffect({
          strName: 'cartrevolution',
          x: pos.x,
          y: pos.y + 4 * pos.scale,
          progress: t,
          scale: pos.scale * 0.88,
          alpha: 0.98,
        });
        const r = (v.radius ?? 3.1) * 32 * pos.scale * (0.28 + t * 0.82);
        drawRoStrRing(ctx, pos.x, pos.y - 4 * pos.scale, r, r * 0.44, t * 2.5, '#fb923c', (1 - t) * (queued ? 0.62 : 0.92));
        if (!queued) {
          drawRoStrRing(ctx, pos.x, pos.y - 10 * pos.scale, r * 0.75, r * 0.34, -t * 3, '#fef3c7', (1 - t) * 0.78);
        }
      } else if (v.type === 'healPillar') {
        drawRoHealStr(ctx, pos.x, pos.y, t, pos.scale);
      } else if (v.type === 'buffAura') {
        drawRoBuffAuraStr(ctx, pos.x, pos.y, t, pos.scale, v.variant ?? 'blessing', v.strName);
      } else if (v.type === 'waterSplash') {
        drawRoStrRing(ctx, pos.x, pos.y - 22 * pos.scale, (12 + 28 * t) * pos.scale, (10 + 24 * t) * pos.scale, t * 3, v.color || '#38bdf8', (1 - t) * 0.88);
        drawRoStrSpark(ctx, pos.x, pos.y - 24 * pos.scale, 18 * pos.scale, t * 4, '#bae6fd', (1 - t) * 0.8);
      } else if (v.type === 'stormGust') {
        drawRoStormGustStr(ctx, pos.x, pos.y, t, pos.scale, v.radius ?? 5.5);
        if (t < 0.45) {
          activeSpellFlash = { color: '#7dd3fc', alpha: Math.sin((t / 0.45) * Math.PI) * 0.14 };
        }
      } else if (v.type === 'meteorStorm') {
        drawRoMeteorStormStr(ctx, pos.x, pos.y, t, pos.scale, v.radius ?? 3.3);
        if (t < 0.55) {
          activeSpellFlash = { color: '#f97316', alpha: (1 - t / 0.55) * 0.17 };
        }
      } else if (v.type === 'vermilion') {
        drawRoVermilionStr(ctx, pos.x, pos.y, t, pos.scale);
        if (t < 0.4) {
          activeSpellFlash = { color: '#fef08a', alpha: (1 - t / 0.4) * 0.18 };
        }
      } else if (v.type === 'grandCross') {
        drawRoGrandCrossStr(ctx, pos.x, pos.y, t, pos.scale, v.radius ?? 4.8, v.color || '#fef08a');
        if (t < 0.36) {
          activeSpellFlash = { color: '#fef08a', alpha: (1 - t / 0.36) * 0.18 };
        }
      } else if (v.type === 'songWave') {
        const maxR = (v.radius ?? 2.4) * 30 * pos.scale;
        drawRoStrRing(ctx, pos.x, pos.y - 8 * pos.scale, maxR * t, maxR * 0.42 * t, t * 2, v.color || '#fde047', (1 - t) * 0.88);
        drawRoStrRing(ctx, pos.x, pos.y - 8 * pos.scale, maxR * clamp(t + 0.2, 0, 1), maxR * 0.42 * clamp(t + 0.2, 0, 1), -t * 2, '#fffbeb', (1 - t) * 0.65);
      } else if (v.type === 'asuraBlast') {
        drawRoAsuraBlastStr(ctx, pos.x, pos.y, t, pos.scale);
        if (t < 0.36) {
          activeSpellFlash = { color: '#ef4444', alpha: (1 - t / 0.36) * 0.22 };
        }
      }
      ctx.restore();
    }

    // 4.25 Composite all queued official Gravity RO binary .STR WebGL2 skill effects!
    flushRoBinaryStrEffects(ctx, w, h);

    // 4.5 Biome-Matched Foreground Atmosphere Particles & Screen-Space Spell Flash
    drawRoBattleStageAtmosphere(
      ctx,
      this.mapId,
      isDungeonMap,
      w,
      h,
      this.visualTime,
      activeSpellFlash
    );

    // 5. Authentic Classic RO Pixel-Art Bitmap Floating Damage Numbers & Skill Callouts
    for (const f of this.dmgNumbers) {
      if (f.delay > 0) continue;
      const pos = this.cellToScreen(f.x, f.y);
      const t = f.elapsed / f.duration;
      const alpha = t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28;
      const sx = pos.x;
      const sy = pos.y + f.offsetY * pos.scale;

      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // Classic RO punchy scale pop-in: bursts large then settles cleanly
      const pop = f.elapsed < 0.08 ? 1.38 - (f.elapsed / 0.08) * 0.38 : 1.0;

      if (f.style === 'crit') {
        drawRoCritStarburst(ctx, sx, sy, 21, pos.scale * pop);
        drawRoBitmapNumber(ctx, f.text, sx, sy, Math.max(1.45, 1.88 * pos.scale * pop), 'yellow');
      } else if (f.style === 'callout') {
        ctx.font = `700 ${Math.round(12.5 * pos.scale)}px "Plus Jakarta Sans", sans-serif`;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.96)';
        ctx.strokeText(f.text, sx, sy);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(f.text, sx, sy);
      } else if (f.style === 'loot') {
        ctx.font = `700 ${Math.round(12 * pos.scale)}px "Plus Jakarta Sans", sans-serif`;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#14532d';
        ctx.strokeText(f.text, sx, sy);
        ctx.fillStyle = '#fef08a';
        ctx.fillText(f.text, sx, sy);
      } else if (f.style === 'warn') {
        ctx.font = `800 ${Math.round(12 * pos.scale * pop)}px "Plus Jakarta Sans", sans-serif`;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(69, 10, 10, 0.96)';
        ctx.strokeText(f.text, sx, sy);
        ctx.fillStyle = '#fca5a5';
        ctx.fillText(f.text, sx, sy);
      } else {
        const palette =
          f.style === 'skill'
            ? 'yellow'
            : f.style === 'heal'
              ? 'green'
              : f.style === 'poison'
                ? 'purple'
                : f.style === 'enemyHit'
                  ? 'red'
                  : 'white';

        const basePxScale = f.style === 'skill' ? 1.92 : f.style === 'normal' ? 1.75 : 1.58;
        const drewBitmap = drawRoBitmapNumber(
          ctx,
          f.text,
          sx,
          sy,
          Math.max(1.25, basePxScale * pos.scale * pop),
          palette
        );

        if (!drewBitmap) {
          ctx.font = `800 ${Math.round(11.5 * pos.scale * pop)}px "Plus Jakarta Sans", sans-serif`;
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = '#09090b';
          ctx.strokeText(f.text, sx, sy);
          ctx.fillStyle = f.style === 'poison' ? '#c084fc' : '#f1f5f9';
          ctx.fillText(f.text, sx, sy);
        }
      }
      ctx.restore();
    }

    ctx.restore();
  }
}
