import { roAudio } from '../game/audio';
import { ArenaTierDef } from './arena';
import { AggregatedCardBonuses, aggregateCharacterCardBonuses } from './cards';
import { ITEMS_DB, SKILLS_DB, getBaseFirstJob, isTranscendentJob } from './database';
import { computeRpgDerivedStats, getSkillCastLevel } from './formulas';
import { drawRoBitmapNumber, drawRoCritStarburst } from './roDamageFont';
import {
  RoSpellFlash,
  drawRoBattleStageAtmosphere,
  drawRoBattleStageBackground,
  getRoStageDrawRect,
} from './roMapStage';
import { preloadRoHeroBinaryAssets } from './roFormats/roCharacterRenderer';
import {
  flushRoBinaryStrEffects,
  preloadCommonRoStrEffects,
  queueRoBinaryStrEffect,
} from './roFormats/roStrRenderer';
import {
  drawRoBashSlashStr,
  drawRoBuffAuraStr,
  drawRoColdBoltStr,
  drawRoDoubleStrafeStr,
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
  drawRoVermilionStr,
  preloadRoStrTextures,
} from './roStrEffects';
import { RpgSpritePose, drawRpgHeroSprite, preloadRpgAssets } from './rpgSprites';
import {
  Gender,
  HairColorId,
  PlayerCharacter,
  RoElement,
  RpgDerivedStats,
  RpgJobClass,
} from './types';

export type ArenaTeamSide = 'player' | 'cpu';

export interface ArenaUnitReport {
  id: string;
  team: ArenaTeamSide;
  name: string;
  job: RpgJobClass;
  gender: Gender;
  hairStyle: number;
  hairColor: HairColorId;
  baseLevel: number;
  damageDealt: number;
  damageTaken: number;
  healingDone: number;
  kills: number;
  alive: boolean;
  endingHp: number;
  maxHp: number;
}

export interface ArenaBattleReport {
  victory: boolean;
  tier: number;
  tierTitle: string;
  tierLevel: number;
  durationSec: number;
  playerUnits: ArenaUnitReport[];
  cpuUnits: ArenaUnitReport[];
}

export interface ArenaHudUnit {
  id: string;
  team: ArenaTeamSide;
  name: string;
  job: RpgJobClass;
  gender: Gender;
  hairStyle: number;
  hairColor: HairColorId;
  baseLevel: number;
  jobLevel: number;
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  alive: boolean;
  castingName: string | null;
  damageDealt: number;
  healingDone: number;
  kills: number;
  stats: {
    str: number;
    agi: number;
    vit: number;
    int: number;
    dex: number;
    luk: number;
  };
  derived: {
    atk: number;
    matk: number;
    def: number;
    mdef: number;
    aspd: number;
    flee: number;
    crit: number;
  };
  weaponName: string;
  activeBuffs: string[];
}

export interface ArenaHudState {
  phase: 'FIGHTING' | 'VICTORY' | 'DEFEAT';
  elapsedSec: number;
  speed: 1 | 2 | 3;
  paused: boolean;
  suddenDeath: boolean;
  playerTeamHp: number;
  playerTeamMaxHp: number;
  cpuTeamHp: number;
  cpuTeamMaxHp: number;
  playerAlive: number;
  playerTotal: number;
  cpuAlive: number;
  cpuTotal: number;
  playerUnits: ArenaHudUnit[];
  cpuUnits: ArenaHudUnit[];
  selectedUnitId: string | null;
  recentLogs: string[];
}

interface ArenaUnit {
  id: string;
  team: ArenaTeamSide;
  slotIndex: number;
  char: PlayerCharacter;
  derived: RpgDerivedStats;
  cards: AggregatedCardBonuses;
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
  cooldowns: Record<string, number>;
  damageDealt: number;
  damageTaken: number;
  healingDone: number;
  kills: number;
  casting: {
    skillId: string;
    skillName: string;
    element: RoElement;
    targetId: string | null;
    elapsed: number;
    duration: number;
  } | null;
  buffs: {
    atkPct: number;
    matkPct: number;
    aspdPct: number;
    defPct: number;
    assumptioTimer: number;
    kyrieHp: number;
    blessingTimer: number;
    incAgiTimer: number;
    glow: string | null;
  };
  hpRegenTick: number;
  spRegenTick: number;
  skillRegenTick: number;
}

interface FloatingNumber {
  x: number;
  y: number;
  vy: number;
  text: string;
  palette: 'white' | 'yellow' | 'green' | 'purple' | 'red';
  crit?: boolean;
  label?: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface VisualEffect {
  kind:
    | 'slash'
    | 'bash'
    | 'magnum'
    | 'double_strafe'
    | 'firebolt'
    | 'coldbolt'
    | 'lightningbolt'
    | 'fireball'
    | 'stormgust'
    | 'meteor'
    | 'vermilion'
    | 'heal'
    | 'holylight'
    | 'grandcross'
    | 'mammonite'
    | 'buff';
  x: number;
  y: number;
  tx: number;
  ty: number;
  elapsed: number;
  duration: number;
  color: string;
}

interface DelayedHit {
  delay: number;
  attackerId: string;
  targetId: string;
  damage: number;
  palette: 'white' | 'yellow' | 'purple';
  crit?: boolean;
  sfx?: 'double2' | 'arrow' | 'slash' | 'magic';
}

const PVP_DAMAGE_MULT = 0.68;

const BUFF_SKILLS = new Set([
  'al_blessing',
  'al_incagi',
  'al_angelus',
  'pr_kyrie',
  'pr_impositio',
  'pr_gloria',
  'pr_magnificat',
  'hp_assumptio',
  'sm_endure',
  'ac_concentration',
  'mc_loud',
  'kn_twohandquicken',
  'cr_autoguard',
  'bs_adrenaline',
  'bs_overthrust',
  'lk_aurablade',
  'lk_concentration',
  'hw_magicpower',
  'sn_sight',
  'sn_windwalk',
]);

const HEAL_SKILLS = new Set(['al_heal', 'pr_sanctuary', 'nv_firstaid']);

const AOE_SKILLS = new Set([
  'sm_magnum',
  'ac_shower',
  'mg_fireball',
  'mg_thunderstorm',
  'kn_bowlingbash',
  'wz_stormgust',
  'wz_meteor',
  'wz_vermilion',
  'wz_heavendrive',
  'cr_grandcross',
  'rg_raid',
  'as_grimtooth',
  'am_demonstration',
  'sn_sharpshooting',
  'hw_napalmvulcan',
  'asc_meteor',
]);

const MAGIC_SKILLS = new Set([
  'mg_firebolt',
  'mg_coldbolt',
  'mg_lightningbolt',
  'mg_soulstrike',
  'mg_napalmbeat',
  'mg_fireball',
  'mg_frostdiver',
  'mg_thunderstorm',
  'al_holylight',
  'wz_jupitel',
  'wz_earthspike',
  'wz_heavendrive',
  'wz_stormgust',
  'wz_meteor',
  'wz_vermilion',
  'cr_grandcross',
  'hw_napalmvulcan',
  'hw_gravitation',
]);

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function getEffectiveRange(unit: ArenaUnit): number {
  const first = getBaseFirstJob(unit.char.job);
  if (first === 'archer') return 260;
  if (first === 'mage') return 245;
  if (first === 'acolyte' && unit.char.tacticalMode === 'backline') return 215;
  return Math.max(54, Math.min(90, unit.derived.attackRange));
}

function isFrontliner(char: PlayerCharacter): boolean {
  const first = getBaseFirstJob(char.job);
  return first === 'swordman' || first === 'merchant' || first === 'thief' || char.job === 'monk' || char.job === 'champion';
}

const ARENA_FIELD_CORNERS = {
  tl: { x: 0.12, y: 0.44 },
  tr: { x: 0.88, y: 0.44 },
  br: { x: 0.90, y: 0.87 },
  bl: { x: 0.10, y: 0.87 },
};

export class ArenaBattleEngine {
  public readonly tierDef: ArenaTierDef;
  public phase: 'FIGHTING' | 'VICTORY' | 'DEFEAT' = 'FIGHTING';
  public speed: 1 | 2 | 3 = 1;
  public paused = false;
  public selectedUnitId: string | null = null;

  private units: ArenaUnit[] = [];
  private floats: FloatingNumber[] = [];
  private vfx: VisualEffect[] = [];
  private delayedHits: DelayedHit[] = [];
  private recentLogs: string[] = [];
  private elapsedSec = 0;
  private visualTime = 0;
  private spellFlash: RoSpellFlash | null = null;
  private hitstopTimer = 0;
  private finishDelay = 0;
  private reportBuilt: ArenaBattleReport | null = null;

  // Cached standard-game viewport & isometric stage metrics (matching pveEngine.ts)
  private viewW = 1280;
  private viewH = 720;
  private imgW = 1280;
  private imgH = 720;
  private imgX = 0;
  private imgY = 0;
  private cameraZoom = 1;
  private camTrackX = 0;
  private stageRect = { x: 0, y: 0, w: 1280, h: 720 };

  constructor(playerParty: PlayerCharacter[], tierDef: ArenaTierDef) {
    this.tierDef = tierDef;

    preloadRpgAssets();
    preloadRoStrTextures();
    preloadCommonRoStrEffects();

    const activePlayers = playerParty.slice(0, 4);
    const leftSlots = [
      { x: 255, y: 315 },
      { x: 215, y: 395 },
      { x: 175, y: 270 },
      { x: 165, y: 455 },
    ];
    const rightSlots = [
      { x: 705, y: 315 },
      { x: 745, y: 395 },
      { x: 785, y: 270 },
      { x: 795, y: 455 },
    ];

    // Sort frontliners slightly forward within each team
    const sortedPlayers = [...activePlayers].sort((a, b) => Number(isFrontliner(b)) - Number(isFrontliner(a)));
    const sortedCpu = [...tierDef.team].sort((a, b) => Number(isFrontliner(b)) - Number(isFrontliner(a)));

    sortedPlayers.forEach((char, idx) => {
      const slot = leftSlots[idx % leftSlots.length];
      this.units.push(this.createUnit(char, 'player', idx, slot.x, slot.y, 1));
    });

    sortedCpu.forEach((char, idx) => {
      const slot = rightSlots[idx % rightSlots.length];
      this.units.push(this.createUnit(char, 'cpu', idx, slot.x, slot.y, -1));
    });

    for (const u of this.units) {
      preloadRoHeroBinaryAssets(
        u.char.job,
        u.char.gender,
        u.char.hairStyle,
        u.char.hairColor,
        u.derived.weaponType,
        Boolean(u.char.equipment.shield)
      );
    }

    this.pushLog(`Arena Nível ${tierDef.tier} — ${tierDef.title} (Lv ${tierDef.level}) iniciou!`);
  }

  private createUnit(
    char: PlayerCharacter,
    team: ArenaTeamSide,
    slotIndex: number,
    x: number,
    y: number,
    facing: 1 | -1
  ): ArenaUnit {
    const derived = computeRpgDerivedStats(char);
    const cards = aggregateCharacterCardBonuses(char);
    // In PvP Arena, everyone enters fresh at 100% HP/SP (fair tournament rules!)
    const maxHp = Math.max(80, Math.round(derived.maxHp * 1.25));
    const maxSp = Math.max(40, Math.round(derived.maxSp * 1.25));
    return {
      id: `${team}_${char.id}_${slotIndex}`,
      team,
      slotIndex,
      char,
      derived,
      cards,
      x,
      y,
      facing,
      hp: maxHp,
      maxHp,
      trailHp: maxHp,
      sp: maxSp,
      maxSp,
      alive: true,
      pose: 'idle',
      poseTimer: 0,
      poseDuration: 0.35,
      animTime: slotIndex * 0.4,
      attackTimer: 0.25 + slotIndex * 0.12,
      globalDelay: 0.2,
      hitFlash: 0,
      cooldowns: {},
      damageDealt: 0,
      damageTaken: 0,
      healingDone: 0,
      kills: 0,
      casting: null,
      buffs: {
        atkPct: 0,
        matkPct: 0,
        aspdPct: 0,
        defPct: 0,
        assumptioTimer: 0,
        kyrieHp: 0,
        blessingTimer: 0,
        incAgiTimer: 0,
        glow: null,
      },
      hpRegenTick: 0,
      spRegenTick: 0,
      skillRegenTick: 0,
    };
  }

  private pushLog(msg: string): void {
    this.recentLogs.unshift(msg);
    if (this.recentLogs.length > 6) this.recentLogs.length = 6;
  }

  public setSpeed(next: 1 | 2 | 3): void {
    this.speed = next;
  }

  public togglePause(): void {
    this.paused = !this.paused;
  }

  public getFinalReport(): ArenaBattleReport | null {
    return this.reportBuilt;
  }

  public selectUnitAtScreen(clientX: number, clientY: number, rect: DOMRect): string | null {
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    let best: ArenaUnit | null = null;
    let bestDist = 46;
    for (const u of this.units) {
      const pos = this.worldToScreen(u.x, u.y);
      const d = Math.hypot(px - pos.x, py - (pos.y - 34 * pos.scale));
      if (d < bestDist) {
        bestDist = d;
        best = u;
      }
    }
    this.selectedUnitId = best ? (best.id === this.selectedUnitId ? null : best.id) : null;
    return this.selectedUnitId;
  }

  public getHudState(): ArenaHudState {
    const pUnits = this.units.filter((u) => u.team === 'player');
    const cUnits = this.units.filter((u) => u.team === 'cpu');
    const toHud = (u: ArenaUnit): ArenaHudUnit => {
      const activeBuffs: string[] = [];
      if (u.buffs.blessingTimer > 0) activeBuffs.push('Bênção');
      if (u.buffs.incAgiTimer > 0) activeBuffs.push('Aum. Agilidade');
      if (u.buffs.assumptioTimer > 0) activeBuffs.push('Assumptio');
      if (u.buffs.kyrieHp > 0) activeBuffs.push('Kyrie Eleison');
      const weaponId = u.char.equipment.weapon;
      const weaponName = weaponId ? (ITEMS_DB[weaponId]?.name ?? 'Desarmado') : 'Desarmado';
      return {
        id: u.id,
        team: u.team,
        name: u.char.name,
        job: u.char.job,
        gender: u.char.gender,
        hairStyle: u.char.hairStyle,
        hairColor: u.char.hairColor,
        baseLevel: u.char.baseLevel,
        jobLevel: u.char.jobLevel,
        hp: Math.max(0, Math.round(u.hp)),
        maxHp: u.maxHp,
        sp: Math.max(0, Math.round(u.sp)),
        maxSp: u.maxSp,
        alive: u.alive,
        castingName: u.casting?.skillName ?? null,
        damageDealt: Math.round(u.damageDealt),
        healingDone: Math.round(u.healingDone),
        kills: u.kills,
        stats: {
          str: u.char.baseStats.str + (u.derived.jobBonuses.str ?? 0),
          agi: u.char.baseStats.agi + (u.derived.jobBonuses.agi ?? 0),
          vit: u.char.baseStats.vit + (u.derived.jobBonuses.vit ?? 0),
          int: u.char.baseStats.int + (u.derived.jobBonuses.int ?? 0),
          dex: u.char.baseStats.dex + (u.derived.jobBonuses.dex ?? 0),
          luk: u.char.baseStats.luk + (u.derived.jobBonuses.luk ?? 0),
        },
        derived: {
          atk: Math.round(u.derived.statusAtk + u.derived.weaponAtkMax),
          matk: Math.round(u.derived.matkMax),
          def: Math.round(u.derived.hardDef + u.derived.softDef),
          mdef: Math.round(u.derived.hardMdef + u.derived.softMdef),
          aspd: Math.round(u.derived.aspd),
          flee: Math.round(u.derived.flee),
          crit: Math.round(u.derived.crit),
        },
        weaponName,
        activeBuffs,
      };
    };

    const playerTeamHp = pUnits.reduce((sum, u) => sum + Math.max(0, Math.round(u.hp)), 0);
    const playerTeamMaxHp = pUnits.reduce((sum, u) => sum + u.maxHp, 0);
    const cpuTeamHp = cUnits.reduce((sum, u) => sum + Math.max(0, Math.round(u.hp)), 0);
    const cpuTeamMaxHp = cUnits.reduce((sum, u) => sum + u.maxHp, 0);

    return {
      phase: this.phase,
      elapsedSec: this.elapsedSec,
      speed: this.speed,
      paused: this.paused,
      suddenDeath: this.elapsedSec >= 75,
      playerTeamHp,
      playerTeamMaxHp,
      cpuTeamHp,
      cpuTeamMaxHp,
      playerAlive: pUnits.filter((u) => u.alive).length,
      playerTotal: pUnits.length,
      cpuAlive: cUnits.filter((u) => u.alive).length,
      cpuTotal: cUnits.length,
      playerUnits: pUnits.map(toHud),
      cpuUnits: cUnits.map(toHud),
      selectedUnitId: this.selectedUnitId,
      recentLogs: [...this.recentLogs],
    };
  }

  public step(rawDt: number): ArenaBattleReport | null {
    const dt = Math.min(0.05, Math.max(0, rawDt));
    this.visualTime += dt;

    if (this.paused) return null;

    const scaledDt = dt * this.speed;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      this.updateVisualsOnly(scaledDt * 0.35);
      return null;
    }

    if (this.phase !== 'FIGHTING') {
      this.updateVisualsOnly(scaledDt);
      if (this.finishDelay > 0) {
        this.finishDelay = Math.max(0, this.finishDelay - dt);
        if (this.finishDelay === 0 && !this.reportBuilt) {
          this.reportBuilt = this.buildReport();
          return this.reportBuilt;
        }
      }
      return null;
    }

    this.elapsedSec += scaledDt;
    this.updateVisualsOnly(scaledDt);
    this.updateDelayedHits(scaledDt);

    // Update each unit
    for (const u of this.units) {
      u.animTime += scaledDt;
      u.trailHp += (u.hp - u.trailHp) * Math.min(1, scaledDt * 6);
      if (u.hitFlash > 0) u.hitFlash = Math.max(0, u.hitFlash - scaledDt * 4.5);

      if (!u.alive) {
        u.pose = 'dead';
        continue;
      }

      // Passive SP regen so long Arena fights stay dynamic
      u.sp = Math.min(u.maxSp, u.sp + Math.max(2.2, u.maxSp * 0.022) * scaledDt);

      // Authentic Pre-Renewal Natural & Passive Skill HP/SP Recovery during Arena battle
      if (u.hp < u.maxHp) {
        u.hpRegenTick += scaledDt;
        if (u.hpRegenTick >= 6.0) {
          u.hpRegenTick -= 6.0;
          u.hp = Math.min(u.maxHp, u.hp + u.derived.hpRegenAmount);
        }
      } else {
        u.hpRegenTick = 0;
      }

      if (u.sp < u.maxSp) {
        u.spRegenTick += scaledDt;
        if (u.spRegenTick >= 8.0) {
          u.spRegenTick -= 8.0;
          u.sp = Math.min(u.maxSp, u.sp + u.derived.spRegenAmount);
        }
      } else {
        u.spRegenTick = 0;
      }

      const needsSkillHp = u.derived.hpRegenSkillAmount > 0 && u.hp < u.maxHp;
      const needsSkillSp = u.derived.spRegenSkillAmount > 0 && u.sp < u.maxSp;
      if (needsSkillHp || needsSkillSp) {
        u.skillRegenTick += scaledDt;
        if (u.skillRegenTick >= 10.0) {
          u.skillRegenTick -= 10.0;
          if (needsSkillHp) {
            u.hp = Math.min(u.maxHp, u.hp + u.derived.hpRegenSkillAmount);
          }
          if (needsSkillSp) {
            u.sp = Math.min(u.maxSp, u.sp + u.derived.spRegenSkillAmount);
          }
        }
      } else {
        u.skillRegenTick = 0;
      }

      // Tick cooldowns & buffs
      for (const k of Object.keys(u.cooldowns)) {
        u.cooldowns[k] = Math.max(0, u.cooldowns[k] - scaledDt);
      }
      if (u.buffs.assumptioTimer > 0) u.buffs.assumptioTimer = Math.max(0, u.buffs.assumptioTimer - scaledDt);
      if (u.buffs.blessingTimer > 0) u.buffs.blessingTimer = Math.max(0, u.buffs.blessingTimer - scaledDt);
      if (u.buffs.incAgiTimer > 0) u.buffs.incAgiTimer = Math.max(0, u.buffs.incAgiTimer - scaledDt);

      if (u.poseTimer > 0) {
        u.poseTimer = Math.max(0, u.poseTimer - scaledDt);
        if (u.poseTimer === 0 && !u.casting) u.pose = 'idle';
      }
      if (u.globalDelay > 0) u.globalDelay = Math.max(0, u.globalDelay - scaledDt);
      if (u.attackTimer > 0) u.attackTimer = Math.max(0, u.attackTimer - scaledDt);

      // Casting progress
      if (u.casting) {
        u.pose = 'cast';
        u.casting.elapsed += scaledDt;
        if (u.casting.elapsed >= u.casting.duration) {
          const doneCast = u.casting;
          u.casting = null;
          this.executeSkill(u, doneCast.skillId, doneCast.targetId);
        }
        continue;
      }

      this.runUnitAi(u, scaledDt);
    }

    // Soft separation between living units so sprites don't stack on identical pixels
    const living = this.units.filter((u) => u.alive);
    for (let i = 0; i < living.length; i++) {
      for (let j = i + 1; j < living.length; j++) {
        const a = living[i];
        const b = living[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minSep = a.team === b.team ? 38 : 34;
        if (dist > 0.1 && dist < minSep) {
          const push = ((minSep - dist) * 0.5) * Math.min(1, scaledDt * 6);
          const nx = dx / dist;
          const ny = dy / dist;
          a.x = clamp(a.x - nx * push, 90, 870);
          a.y = clamp(a.y - ny * push, 235, 495);
          b.x = clamp(b.x + nx * push, 90, 870);
          b.y = clamp(b.y + ny * push, 235, 495);
        }
      }
    }

    // Check win / loss
    const pAlive = this.units.some((u) => u.team === 'player' && u.alive);
    const cAlive = this.units.some((u) => u.team === 'cpu' && u.alive);
    if (!pAlive || !cAlive) {
      this.phase = pAlive ? 'VICTORY' : 'DEFEAT';
      this.finishDelay = 1.1;
      if (pAlive) {
        roAudio.playLevelUp();
        this.pushLog('Vitória na Arena PvP!');
      } else {
        roAudio.playHitTaken();
        this.pushLog('Derrota na Arena PvP — ajuste sua equipe e tente novamente!');
      }
    }

    return null;
  }

  private updateVisualsOnly(dt: number): void {
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.life += dt;
      f.y += f.vy * dt;
      f.vy *= Math.pow(0.25, dt);
      if (f.life >= f.maxLife) this.floats.splice(i, 1);
    }
    for (let i = this.vfx.length - 1; i >= 0; i--) {
      const v = this.vfx[i];
      v.elapsed += dt;
      if (v.elapsed >= v.duration) this.vfx.splice(i, 1);
    }
    if (this.spellFlash) {
      this.spellFlash.alpha = Math.max(0, this.spellFlash.alpha - dt * 1.4);
      if (this.spellFlash.alpha <= 0.01) this.spellFlash = null;
    }
  }

  private updateDelayedHits(dt: number): void {
    for (let i = this.delayedHits.length - 1; i >= 0; i--) {
      const h = this.delayedHits[i];
      h.delay -= dt;
      if (h.delay <= 0) {
        this.delayedHits.splice(i, 1);
        const atk = this.units.find((u) => u.id === h.attackerId);
        const tgt = this.units.find((u) => u.id === h.targetId);
        if (!atk || !tgt || !tgt.alive) continue;
        if (h.sfx === 'double2') roAudio.playDoubleAttackHit(2);
        else if (h.sfx === 'arrow') roAudio.playArrow();
        else if (h.sfx === 'slash') roAudio.playSlash(false);
        this.applyDamage(atk, tgt, h.damage, h.palette, h.crit);
      }
    }
  }

  private runUnitAi(u: ArenaUnit, dt: number): void {
    const allies = this.units.filter((o) => o.team === u.team && o.alive);
    const enemies = this.units.filter((o) => o.team !== u.team && o.alive);
    if (enemies.length === 0) return;

    // 1) Support / Heal check first
    if (u.globalDelay <= 0) {
      const woundedAlly = allies
        .filter((a) => a.hp / a.maxHp < 0.72)
        .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (woundedAlly) {
        const healSkill = this.pickReadySkill(u, (id) => HEAL_SKILLS.has(id));
        if (healSkill) {
          this.startOrExecuteSkill(u, healSkill, woundedAlly.id);
          return;
        }
      }

      // 2) Pre-buff / team buff check
      const readyBuff = this.pickReadySkill(u, (id) => BUFF_SKILLS.has(id));
      if (readyBuff) {
        const alreadyBuffed =
          (readyBuff === 'al_blessing' && u.buffs.blessingTimer > 5) ||
          (readyBuff === 'al_incagi' && u.buffs.incAgiTimer > 5) ||
          (readyBuff === 'hp_assumptio' && u.buffs.assumptioTimer > 5) ||
          (readyBuff === 'pr_kyrie' && u.buffs.kyrieHp > 0);
        if (!alreadyBuffed) {
          this.startOrExecuteSkill(u, readyBuff, u.id);
          return;
        }
      }
    }

    // Pick target: prioritize lowest HP enemy within reach, or nearest enemy
    const target = enemies.reduce((best, cur) => {
      const dCur = Math.hypot(cur.x - u.x, cur.y - u.y) - (1 - cur.hp / cur.maxHp) * 90;
      const dBest = Math.hypot(best.x - u.x, best.y - u.y) - (1 - best.hp / best.maxHp) * 90;
      return dCur < dBest ? cur : best;
    }, enemies[0]);

    u.facing = target.x >= u.x ? 1 : -1;
    const dx = target.x - u.x;
    const dy = target.y - u.y;
    const dist = Math.hypot(dx, dy);
    const range = getEffectiveRange(u);

    // Move towards target if out of range
    if (dist > range) {
      const moveSpeed = (108 + (u.buffs.incAgiTimer > 0 ? 22 : 0)) * dt;
      const nx = dx / Math.max(1, dist);
      const ny = dy / Math.max(1, dist);
      u.x = clamp(u.x + nx * moveSpeed, 90, 870);
      u.y = clamp(u.y + ny * moveSpeed, 235, 495);
      if (u.poseTimer <= 0) u.pose = 'walk';
      return;
    }

    // 3) Offensive Skill check
    if (u.globalDelay <= 0) {
      const offSkill = this.pickReadySkill(
        u,
        (id) => !BUFF_SKILLS.has(id) && !HEAL_SKILLS.has(id)
      );
      if (offSkill) {
        this.startOrExecuteSkill(u, offSkill, target.id);
        return;
      }
    }

    // 4) Basic Auto-Attack
    if (u.attackTimer <= 0) {
      this.performBasicAttack(u, target);
    }
  }

  private pickReadySkill(u: ArenaUnit, pred: (skillId: string) => boolean): string | null {
    const loadout = u.char.activeSkillLoadout ?? [];
    for (const skillId of loadout) {
      if (!pred(skillId)) continue;
      const def = SKILLS_DB[skillId];
      if (!def || def.type !== 'active') continue;
      const lv = getSkillCastLevel(u.char, skillId);
      if (lv <= 0) continue;
      if ((u.cooldowns[skillId] ?? 0) > 0) continue;
      const spCost = def.spCost ? def.spCost(lv) : 10;
      if (u.sp < spCost) continue;
      return skillId;
    }
    return null;
  }

  private startOrExecuteSkill(u: ArenaUnit, skillId: string, targetId: string): void {
    const def = SKILLS_DB[skillId];
    if (!def) return;
    const lv = Math.max(1, getSkillCastLevel(u.char, skillId));
    const spCost = def.spCost ? def.spCost(lv) : 10;
    u.sp = Math.max(0, u.sp - spCost);

    const rawCast = def.castTime ? def.castTime(lv) : 0;
    const dexReduction = Math.max(0.28, 1 - (u.char.baseStats.dex + u.derived.jobBonuses.dex) / 150);
    const castDuration = rawCast > 0 ? Math.max(0.35, Math.min(2.2, rawCast * dexReduction)) : 0;

    if (castDuration > 0.12) {
      u.casting = {
        skillId,
        skillName: def.name,
        element: def.element ?? 'neutral',
        targetId,
        elapsed: 0,
        duration: castDuration,
      };
      u.pose = 'cast';
      roAudio.playCastStart();
      return;
    }

    this.executeSkill(u, skillId, targetId);
  }

  private executeSkill(u: ArenaUnit, skillId: string, targetId: string | null): void {
    const def = SKILLS_DB[skillId];
    if (!def) return;
    const lv = Math.max(1, getSkillCastLevel(u.char, skillId));
    const baseCd = def.cooldown ?? (AOE_SKILLS.has(skillId) ? 5.5 : 3.2);
    u.cooldowns[skillId] = Math.max(2.2, baseCd);
    u.globalDelay = 0.65;
    u.pose = 'attack';
    u.poseDuration = 0.4;
    u.poseTimer = 0.4;

    const allies = this.units.filter((o) => o.team === u.team && o.alive);
    const enemies = this.units.filter((o) => o.team !== u.team && o.alive);
    const primaryTarget =
      this.units.find((o) => o.id === targetId && o.alive) ?? enemies[0] ?? u;

    // ---- HEAL SKILLS ----
    if (HEAL_SKILLS.has(skillId)) {
      roAudio.playHeal();
      const baseInt = u.char.baseStats.int + u.derived.jobBonuses.int;
      const healBase = Math.round(((u.char.baseLevel + baseInt) / 8) * (4 + lv * 8) * (skillId === 'nv_firstaid' ? 0.35 : 1.15));
      if (skillId === 'pr_sanctuary') {
        for (const a of allies) {
          const amt = Math.min(a.maxHp - a.hp, Math.round(healBase * 0.75));
          a.hp = Math.min(a.maxHp, a.hp + Math.round(healBase * 0.75));
          u.healingDone += amt;
          this.spawnFloat(a.x, a.y - 54, String(Math.round(healBase * 0.75)), 'green');
          this.spawnVfx('heal', a.x, a.y, a.x, a.y, '#4ade80', 0.65);
        }
      } else {
        const tgt = primaryTarget.team === u.team ? primaryTarget : u;
        const amt = Math.min(tgt.maxHp - tgt.hp, healBase);
        tgt.hp = Math.min(tgt.maxHp, tgt.hp + healBase);
        u.healingDone += amt;
        this.spawnFloat(tgt.x, tgt.y - 56, String(healBase), 'green', false, def.name);
        this.spawnVfx('heal', tgt.x, tgt.y, tgt.x, tgt.y, '#4ade80', 0.65);
      }
      return;
    }

    // ---- BUFF SKILLS ----
    if (BUFF_SKILLS.has(skillId)) {
      roAudio.playBlessing();
      const teamWide =
        skillId === 'al_blessing' ||
        skillId === 'al_incagi' ||
        skillId === 'al_angelus' ||
        skillId === 'pr_gloria' ||
        skillId === 'pr_magnificat' ||
        skillId === 'bs_adrenaline' ||
        skillId === 'bs_overthrust' ||
        skillId === 'sn_windwalk' ||
        skillId === 'hp_assumptio';
      const recipients = teamWide ? allies : [u];
      for (const r of recipients) {
        if (skillId === 'al_blessing') {
          r.buffs.blessingTimer = 30;
          r.buffs.atkPct = Math.max(r.buffs.atkPct, 12);
          r.buffs.matkPct = Math.max(r.buffs.matkPct, 14);
          r.buffs.glow = '#fef08a';
        } else if (skillId === 'al_incagi' || skillId === 'sn_windwalk' || skillId === 'kn_twohandquicken' || skillId === 'bs_adrenaline') {
          r.buffs.incAgiTimer = 28;
          r.buffs.aspdPct = Math.max(r.buffs.aspdPct, 18);
          r.buffs.glow = '#38bdf8';
        } else if (skillId === 'pr_kyrie') {
          r.buffs.kyrieHp = Math.round(r.maxHp * 0.24);
          r.buffs.glow = '#a78bfa';
        } else if (skillId === 'hp_assumptio') {
          r.buffs.assumptioTimer = 25;
          r.buffs.glow = '#f472b6';
        } else if (skillId === 'hw_magicpower') {
          r.buffs.matkPct = Math.max(r.buffs.matkPct, 35);
          r.buffs.glow = '#c084fc';
        } else {
          r.buffs.atkPct = Math.max(r.buffs.atkPct, 18);
          r.buffs.defPct = Math.max(r.buffs.defPct, 15);
          r.buffs.glow = '#fbbf24';
        }
        this.spawnVfx('buff', r.x, r.y, r.x, r.y, r.buffs.glow ?? '#fde047', 0.6);
      }
      this.spawnFloat(u.x, u.y - 62, def.name, 'yellow');
      return;
    }

    // ---- OFFENSIVE SKILLS ----
    const targets = AOE_SKILLS.has(skillId)
      ? enemies.filter((e) => Math.hypot(e.x - primaryTarget.x, e.y - primaryTarget.y) <= 185 || enemies.length <= 2)
      : [primaryTarget];
    if (targets.length === 0 && enemies.length > 0) targets.push(enemies[0]);

    const isMagic = MAGIC_SKILLS.has(skillId);
    const isRangedPhys =
      skillId === 'ac_double' ||
      skillId === 'ac_shower' ||
      skillId === 'ht_blitzbeat' ||
      skillId === 'ba_musicalstrike' ||
      skillId === 'dc_throwarrow' ||
      skillId === 'sn_sharpshooting' ||
      skillId === 'sn_falconassault';

    // Skill multiplier (Pre-Renewal scaled cleanly for 4v4 PvP)
    let mult = 1.6 + lv * 0.22;
    if (skillId === 'as_sonicblow' || skillId === 'lk_spiralpierce' || skillId === 'cr_grandcross') mult = 2.6 + lv * 0.25;
    if (skillId === 'wz_stormgust' || skillId === 'wz_meteor' || skillId === 'wz_vermilion') mult = 2.4 + lv * 0.24;
    if (skillId === 'sn_sharpshooting' || skillId === 'sn_falconassault' || skillId === 'mo_fingeroffensive') mult = 2.3 + lv * 0.22;
    if (AOE_SKILLS.has(skillId)) mult *= 0.85;

    // Audio + VFX mapping
    if (isMagic) {
      if (skillId === 'wz_stormgust' || skillId === 'mg_coldbolt' || skillId === 'mg_frostdiver') {
        roAudio.playFireBolt();
        this.spellFlash = { color: '#38bdf8', alpha: 0.22 };
        this.spawnVfx(
          skillId === 'wz_stormgust' ? 'stormgust' : 'coldbolt',
          u.x,
          u.y,
          primaryTarget.x,
          primaryTarget.y,
          '#38bdf8',
          0.8
        );
      } else if (skillId === 'wz_meteor' || skillId === 'mg_fireball' || skillId === 'mg_firebolt') {
        roAudio.playFireBall();
        this.spellFlash = { color: '#f97316', alpha: 0.24 };
        this.spawnVfx(
          skillId === 'wz_meteor' ? 'meteor' : skillId === 'mg_fireball' ? 'fireball' : 'firebolt',
          u.x,
          u.y,
          primaryTarget.x,
          primaryTarget.y,
          '#fb923c',
          0.8
        );
      } else if (skillId === 'wz_vermilion' || skillId === 'wz_jupitel' || skillId === 'mg_lightningbolt' || skillId === 'mg_thunderstorm') {
        roAudio.playFireBolt();
        this.spellFlash = { color: '#fde047', alpha: 0.22 };
        this.spawnVfx(
          skillId === 'wz_vermilion' ? 'vermilion' : 'lightningbolt',
          u.x,
          u.y,
          primaryTarget.x,
          primaryTarget.y,
          '#fde047',
          0.8
        );
      } else if (skillId === 'cr_grandcross' || skillId === 'al_holylight') {
        roAudio.playHeal();
        this.spellFlash = { color: '#fef08a', alpha: 0.25 };
        this.spawnVfx(
          skillId === 'cr_grandcross' ? 'grandcross' : 'holylight',
          u.x,
          u.y,
          primaryTarget.x,
          primaryTarget.y,
          '#fef08a',
          0.8
        );
      } else {
        roAudio.playSoulStrike();
        this.spawnVfx('firebolt', u.x, u.y, primaryTarget.x, primaryTarget.y, '#c084fc', 0.65);
      }
    } else if (isRangedPhys) {
      roAudio.playDoubleStrafe();
      this.spawnVfx('double_strafe', u.x, u.y, primaryTarget.x, primaryTarget.y, '#fde68a', 0.45);
    } else if (skillId === 'sm_magnum') {
      roAudio.playMagnumBreak();
      this.spawnVfx('magnum', u.x, u.y, u.x, u.y, '#f97316', 0.65);
    } else if (skillId === 'kn_bowlingbash') {
      roAudio.playBowlingBash();
      this.spawnVfx('bash', u.x, u.y, primaryTarget.x, primaryTarget.y, '#fbbf24', 0.55);
    } else if (skillId === 'mc_mammonite') {
      roAudio.playBash();
      this.spawnVfx('mammonite', u.x, u.y, primaryTarget.x, primaryTarget.y, '#facc15', 0.55);
    } else {
      roAudio.playBash();
      this.spawnVfx('bash', u.x, u.y, primaryTarget.x, primaryTarget.y, '#f8fafc', 0.45);
    }

    this.spawnFloat(u.x, u.y - 68, `${def.name}!`, 'yellow');

    for (const tgt of targets) {
      const dmg = this.computePvpDamage(u, tgt, isMagic, mult, false);
      if (skillId === 'ac_double' || skillId === 'as_sonicblow') {
        const hit1 = Math.max(1, Math.round(dmg * 0.5));
        const hit2 = Math.max(1, dmg - hit1);
        this.applyDamage(u, tgt, hit1, 'yellow', false);
        this.delayedHits.push({
          delay: 0.14,
          attackerId: u.id,
          targetId: tgt.id,
          damage: hit2,
          palette: 'yellow',
          sfx: skillId === 'ac_double' ? 'arrow' : 'slash',
        });
      } else {
        this.applyDamage(u, tgt, dmg, isMagic ? 'purple' : 'yellow', false);
      }
    }
  }

  private performBasicAttack(u: ArenaUnit, tgt: ArenaUnit): void {
    const aspdMult = 1 + u.buffs.aspdPct / 100;
    u.attackTimer = Math.max(0.28, u.derived.attackInterval / aspdMult);
    u.pose = 'attack';
    u.poseDuration = Math.min(0.42, u.attackTimer * 0.85);
    u.poseTimer = u.poseDuration;
    u.facing = tgt.x >= u.x ? 1 : -1;

    // Hit / Flee check
    const hitRate = clamp(80 + (u.derived.hit - tgt.derived.flee) * 0.65, 25, 97);
    const critChance = clamp(u.derived.crit - Math.floor((tgt.char.baseStats.luk + tgt.derived.jobBonuses.luk) * 0.2), 1, 65);
    const isCrit = Math.random() * 100 < critChance;

    if (!isCrit && Math.random() * 100 > hitRate) {
      this.spawnFloat(tgt.x, tgt.y - 46, 'Miss', 'white');
      return;
    }

    // Thief Double Attack check (two distinct hits like authentic RO!)
    const doubleAttackLv = u.char.skills.tf_double ?? 0;
    const isDaggerOrKatar = u.derived.weaponType === 'dagger';
    const triggerDouble = !isCrit && isDaggerOrKatar && doubleAttackLv > 0 && Math.random() * 100 < doubleAttackLv * 5;

    const baseDmg = this.computePvpDamage(u, tgt, false, 1.0, isCrit);

    if (u.derived.weaponType === 'bow') {
      roAudio.playArrow();
      this.spawnVfx('double_strafe', u.x, u.y, tgt.x, tgt.y, '#fef08a', 0.32);
    } else if (triggerDouble) {
      roAudio.playDoubleAttackHit(1);
      this.spawnVfx('slash', u.x, u.y, tgt.x, tgt.y, '#fde047', 0.3);
    } else {
      if (isCrit) roAudio.playCrit();
      else roAudio.playSwordSlash();
      this.spawnVfx('slash', u.x, u.y, tgt.x, tgt.y, isCrit ? '#fb923c' : '#e2e8f0', 0.3);
    }

    if (triggerDouble) {
      this.applyDamage(u, tgt, baseDmg, 'yellow', false);
      this.delayedHits.push({
        delay: 0.13,
        attackerId: u.id,
        targetId: tgt.id,
        damage: baseDmg,
        palette: 'yellow',
        sfx: 'double2',
      });
    } else {
      this.applyDamage(u, tgt, baseDmg, isCrit ? 'yellow' : 'white', isCrit);
    }
  }

  private computePvpDamage(
    attacker: ArenaUnit,
    defender: ArenaUnit,
    isMagic: boolean,
    skillMult: number,
    isCrit: boolean
  ): number {
    const suddenDeathMult = this.elapsedSec >= 75 ? 1 + (this.elapsedSec - 75) * 0.04 : 1;
    let raw = 10;

    if (isMagic) {
      const matk =
        attacker.derived.matkMin +
        Math.random() * Math.max(1, attacker.derived.matkMax - attacker.derived.matkMin);
      const boosted = matk * (1 + attacker.buffs.matkPct / 100) * skillMult;
      const mdefPct = clamp(defender.derived.hardMdef * 0.65, 0, 55);
      raw = boosted * (1 - mdefPct / 100) - defender.derived.softMdef * 0.45;
    } else {
      const wep =
        attacker.derived.weaponAtkMin +
        Math.random() * Math.max(1, attacker.derived.weaponAtkMax - attacker.derived.weaponAtkMin);
      const baseAtk =
        (attacker.derived.statusAtk * 1.4 + wep * (isCrit ? 1.4 : 1.0)) *
        (1 + attacker.buffs.atkPct / 100) *
        skillMult;
      if (isCrit) {
        raw = baseAtk * 1.15;
      } else {
        const defPct = clamp((defender.derived.hardDef + defender.buffs.defPct * 0.35) * 0.65, 0, 62);
        raw = baseAtk * (1 - defPct / 100) - defender.derived.softDef * 0.45;
      }
    }

    if (defender.buffs.assumptioTimer > 0) {
      raw *= 0.72;
    }

    return Math.max(
      Math.max(4, Math.floor(attacker.char.baseLevel * 0.4)),
      Math.round(raw * PVP_DAMAGE_MULT * suddenDeathMult)
    );
  }

  private applyDamage(
    attacker: ArenaUnit,
    defender: ArenaUnit,
    damage: number,
    palette: 'white' | 'yellow' | 'purple',
    crit = false
  ): void {
    if (!defender.alive) return;

    // Kyrie Eleison barrier absorbs damage first!
    let remaining = damage;
    if (defender.buffs.kyrieHp > 0) {
      const absorbed = Math.min(defender.buffs.kyrieHp, remaining);
      defender.buffs.kyrieHp -= absorbed;
      remaining -= absorbed;
      if (remaining <= 0) {
        roAudio.playGuard();
        this.spawnFloat(defender.x, defender.y - 48, 'Guard', 'white');
        return;
      }
    }

    defender.hp = Math.max(0, defender.hp - remaining);
    defender.hitFlash = 1;
    defender.damageTaken += remaining;
    attacker.damageDealt += remaining;

    if (crit) {
      this.hitstopTimer = 0.025;
    }

    this.spawnFloat(
      defender.x + (Math.random() - 0.5) * 20,
      defender.y - 48,
      String(remaining),
      defender.team === 'player' && palette === 'white' ? 'red' : palette,
      crit
    );

    if (defender.hp <= 0) {
      defender.alive = false;
      defender.casting = null;
      defender.pose = 'dead';
      attacker.kills += 1;
      roAudio.playHitTaken();
      this.pushLog(`${attacker.char.name} derrotou ${defender.char.name}!`);
    }
  }

  private spawnFloat(
    x: number,
    y: number,
    text: string,
    palette: FloatingNumber['palette'],
    crit = false,
    label?: string
  ): void {
    this.floats.push({
      x,
      y,
      vy: crit ? -64 : -48,
      text,
      palette,
      crit,
      label,
      life: 0,
      maxLife: crit ? 1.05 : 0.85,
      scale: crit ? 1.35 : 1.0,
    });
  }

  private spawnVfx(
    kind: VisualEffect['kind'],
    x: number,
    y: number,
    tx: number,
    ty: number,
    color: string,
    duration: number
  ): void {
    this.vfx.push({ kind, x, y, tx, ty, elapsed: 0, duration, color });
  }

  private buildReport(): ArenaBattleReport {
    const toRep = (u: ArenaUnit): ArenaUnitReport => ({
      id: u.id,
      team: u.team,
      name: u.char.name,
      job: u.char.job,
      gender: u.char.gender,
      hairStyle: u.char.hairStyle,
      hairColor: u.char.hairColor,
      baseLevel: u.char.baseLevel,
      damageDealt: Math.round(u.damageDealt),
      damageTaken: Math.round(u.damageTaken),
      healingDone: Math.round(u.healingDone),
      kills: u.kills,
      alive: u.alive,
      endingHp: Math.max(0, Math.round(u.hp)),
      maxHp: u.maxHp,
    });
    return {
      victory: this.phase === 'VICTORY',
      tier: this.tierDef.tier,
      tierTitle: this.tierDef.title,
      tierLevel: this.tierDef.level,
      durationSec: Math.round(this.elapsedSec * 10) / 10,
      playerUnits: this.units.filter((u) => u.team === 'player').map(toRep),
      cpuUnits: this.units.filter((u) => u.team === 'cpu').map(toRep),
    };
  }

  private updateViewport(w: number, h: number): void {
    this.viewW = Math.max(1, w);
    this.viewH = Math.max(1, h);
    const aspect = 16 / 9;

    // Exact same camera zoom standard as pveEngine.ts (pulled back cleanly on both desktop & mobile!)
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
    } else {
      this.imgH = h * zoom;
      this.imgW = this.imgH * aspect;
    }

    // Gentle camera pan towards the center of living fighters (keeps 4v4 clash framed on all screens)
    const living = this.units.filter((u) => u.alive);
    const avgX =
      living.length > 0 ? living.reduce((s, u) => s + u.x, 0) / living.length : 480;
    const maxPanX = Math.max(0, (this.imgW - w) * 0.5);
    const targetTrackX = clamp((480 - avgX) * 0.16, -42, 42);
    this.camTrackX += (targetTrackX - this.camTrackX) * 0.08;
    const panX = maxPanX > 0 ? clamp(((480 - avgX) / 400) * maxPanX, -maxPanX, maxPanX) : 0;

    this.imgX = (w - this.imgW) * 0.5 + panX;
    this.imgY = (h - this.imgH) * 0.5;

    this.stageRect = getRoStageDrawRect(
      this.imgX,
      this.imgY,
      this.imgW,
      this.imgH,
      this.camTrackX,
      0
    );
  }

  private worldToScreen(wx: number, wy: number): { x: number; y: number; scale: number } {
    const u = clamp((wx - 70) / 820, 0, 1);
    const v = clamp((wy - 225) / 280, 0, 1);
    const topX = ARENA_FIELD_CORNERS.tl.x + (ARENA_FIELD_CORNERS.tr.x - ARENA_FIELD_CORNERS.tl.x) * u;
    const topY = ARENA_FIELD_CORNERS.tl.y + (ARENA_FIELD_CORNERS.tr.y - ARENA_FIELD_CORNERS.tl.y) * u;
    const botX = ARENA_FIELD_CORNERS.bl.x + (ARENA_FIELD_CORNERS.br.x - ARENA_FIELD_CORNERS.bl.x) * u;
    const botY = ARENA_FIELD_CORNERS.bl.y + (ARENA_FIELD_CORNERS.br.y - ARENA_FIELD_CORNERS.bl.y) * u;
    const nx = topX + (botX - topX) * v;
    const ny = topY + (botY - topY) * v;
    const sx = this.stageRect.x + nx * this.stageRect.w;
    const sy = this.stageRect.y + ny * this.stageRect.h;
    // Exact standard game hero scale from pveEngine.ts!
    const scale = (this.stageRect.w / 1760) * (0.86 + ny * 0.24);
    return { x: sx, y: sy, scale };
  }

  public render(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    this.updateViewport(w, h);
    ctx.clearRect(0, 0, w, h);

    // 1. Render Authentic 3D RO Battle Stage using standard game camera zoom
    const camOffsetX = this.stageRect.x + this.stageRect.w * 0.5 - w * 0.5;
    drawRoBattleStageBackground(
      ctx,
      null,
      false,
      this.tierDef.arenaMapId,
      false,
      w,
      h,
      this.stageRect,
      this.visualTime,
      camOffsetX,
      0,
      this.cameraZoom
    );
    drawRoBattleStageAtmosphere(
      ctx,
      this.tierDef.arenaMapId,
      false,
      w,
      h,
      this.visualTime,
      this.spellFlash
    );

    // Subtle warm vignette around far edges (matching PvP PoC so top HUD reads effortlessly)
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.52, w * 0.3, w * 0.5, h * 0.52, w * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(12,8,6,0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Subtle Arena boundary floor ellipse
    const centerPos = this.worldToScreen(480, 365);
    const edgeXPos = this.worldToScreen(860, 365);
    const edgeYPos = this.worldToScreen(480, 495);
    ctx.save();
    ctx.strokeStyle = 'rgba(240, 199, 116, 0.20)';
    ctx.lineWidth = Math.max(1.2, 1.8 * centerPos.scale);
    ctx.setLineDash([7 * centerPos.scale, 6 * centerPos.scale]);
    ctx.beginPath();
    ctx.ellipse(
      centerPos.x,
      centerPos.y,
      Math.max(60, Math.abs(edgeXPos.x - centerPos.x)),
      Math.max(30, Math.abs(edgeYPos.y - centerPos.y)),
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();

    // 2. Depth-sorted unit rendering (by screen Y)
    const sortedUnits = [...this.units].sort((a, b) => {
      return this.worldToScreen(a.x, a.y).y - this.worldToScreen(b.x, b.y).y;
    });

    for (const u of sortedUnits) {
      const pos = this.worldToScreen(u.x, u.y);
      const sx = pos.x;
      const sy = pos.y;
      const spriteScale = pos.scale;
      const isSelected = u.id === this.selectedUnitId;

      // Team ring under feet: Royal Blue (Player / Time 1) vs Crimson Red (CPU / Time 2), matching PvP PoC!
      ctx.save();
      if (isSelected) {
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2 * spriteScale, 28 * spriteScale, 11 * spriteScale, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.95)';
        ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
        ctx.lineWidth = Math.max(1.8, 2.4 * spriteScale);
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(sx, sy + 2 * spriteScale, 21 * spriteScale, 8.5 * spriteScale, 0, 0, Math.PI * 2);
      ctx.strokeStyle =
        u.team === 'player'
          ? u.alive
            ? 'rgba(96, 165, 250, 0.88)'
            : 'rgba(96, 165, 250, 0.25)'
          : u.alive
            ? 'rgba(248, 113, 113, 0.88)'
            : 'rgba(248, 113, 113, 0.25)';
      ctx.lineWidth = Math.max(1.4, 2.0 * spriteScale);
      ctx.stroke();

      // Kyrie bubble indicator
      if (u.alive && u.buffs.kyrieHp > 0) {
        ctx.beginPath();
        ctx.arc(sx, sy - 26 * spriteScale, 24 * spriteScale, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(196, 181, 253, 0.65)';
        ctx.fillStyle = 'rgba(167, 139, 250, 0.12)';
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      drawRpgHeroSprite(ctx, {
        job: u.char.job,
        gender: u.char.gender,
        hairStyle: u.char.hairStyle,
        hairColor: u.char.hairColor,
        weaponType: u.derived.weaponType,
        hasShield: Boolean(u.char.equipment.shield),
        headTopId: u.char.equipment.headTop,
        headMidId: u.char.equipment.headMid,
        headLowId: u.char.equipment.headLow,
        pose: u.pose,
        animTime: u.animTime,
        poseTimer: u.poseTimer,
        poseDuration: u.poseDuration,
        facing: u.facing,
        hitFlash: u.hitFlash,
        sx,
        sy,
        scale: spriteScale,
        hp: u.hp,
        maxHp: u.maxHp,
        trailHp: u.trailHp,
        sp: u.sp,
        maxSp: u.maxSp,
        name: u.char.name,
        casting: u.casting
          ? {
              elapsed: u.casting.elapsed,
              duration: u.casting.duration,
              skillName: u.casting.skillName,
              element: u.casting.element,
            }
          : null,
        buffGlow: u.buffs.glow,
        baseLevel: isTranscendentJob(u.char.job) && u.char.baseLevel >= 99 ? 99 : u.char.baseLevel,
      });
    }

    // 3. Skill VFX (authentic binary STR when loaded + procedural RO STR fallback, scaled to standard game scale)
    for (const v of this.vfx) {
      const t = clamp(v.elapsed / Math.max(0.01, v.duration), 0, 1);
      const src = this.worldToScreen(v.x, v.y);
      const dst = this.worldToScreen(v.tx, v.ty);
      const sx = src.x;
      const sy = src.y;
      const tx = dst.x;
      const ty = dst.y;
      const sc = dst.scale;

      const strKeyMap: Partial<Record<VisualEffect['kind'], string>> = {
        firebolt: 'firebolt',
        coldbolt: 'coldbolt',
        lightningbolt: 'lightning',
        fireball: 'fireball',
        stormgust: 'stormgust',
        meteor: 'meteor',
        vermilion: 'lord',
        heal: 'heal',
        grandcross: 'cross',
        magnum: 'magnum',
      };
      const strKey = strKeyMap[v.kind];
      const queued = strKey
        ? queueRoBinaryStrEffect({
            strName: strKey,
            x: tx,
            y: ty - 24 * sc,
            scale: sc * 0.95,
            progress: t,
          })
        : false;
      if (queued) continue;

      switch (v.kind) {
        case 'slash':
          drawRoMeleeHitStr(ctx, tx, ty - 22 * sc, t, sc, 1);
          break;
        case 'bash':
          drawRoBashSlashStr(ctx, tx, ty - 24 * sc, t, sc, tx >= sx ? 1 : -1, v.color);
          break;
        case 'magnum':
          drawRoMagnumBreakStr(ctx, sx, sy - 10 * sc, t, sc);
          break;
        case 'double_strafe':
          drawRoDoubleStrafeStr(ctx, sx, sy - 24 * sc, tx, ty - 24 * sc, t, sc);
          break;
        case 'firebolt':
          drawRoFireBoltStr(ctx, tx, ty - 20 * sc, t, sc);
          break;
        case 'coldbolt':
          drawRoColdBoltStr(ctx, tx, ty - 20 * sc, t, sc);
          break;
        case 'lightningbolt':
          drawRoLightningBoltStr(ctx, tx, ty - 20 * sc, t, sc);
          break;
        case 'fireball':
          drawRoFireBallStr(ctx, sx, sy - 24 * sc, tx, ty - 20 * sc, t, sc, sc);
          break;
        case 'stormgust':
          drawRoStormGustStr(ctx, tx, ty - 14 * sc, t, sc);
          break;
        case 'meteor':
          drawRoMeteorStormStr(ctx, tx, ty - 14 * sc, t, sc);
          break;
        case 'vermilion':
          drawRoVermilionStr(ctx, tx, ty - 16 * sc, t, sc);
          break;
        case 'heal':
          drawRoHealStr(ctx, tx, ty - 18 * sc, t, sc);
          break;
        case 'holylight':
          drawRoHolyLightStr(ctx, tx, ty - 22 * sc, t, sc);
          break;
        case 'grandcross':
          drawRoGrandCrossStr(ctx, sx, sy - 12 * sc, t, sc);
          break;
        case 'mammonite':
          drawRoMammoniteStr(ctx, tx, ty - 24 * sc, t, sc);
          break;
        case 'buff':
          drawRoBuffAuraStr(ctx, tx, ty - 18 * sc, t, sc, v.color);
          break;
      }
    }

    flushRoBinaryStrEffects(ctx, w, h);

    // 4. Classic RO Bitmap Damage Numbers & Skill Callouts (matching pveEngine.ts sizing)
    for (const f of this.floats) {
      const alpha = clamp(1 - Math.max(0, f.life / f.maxLife - 0.55) / 0.45, 0, 1);
      const pos = this.worldToScreen(f.x, f.y);
      const sx = pos.x;
      const sy = pos.y;
      const pop = f.life < 0.08 ? 1.38 - (f.life / 0.08) * 0.38 : 1.0;
      ctx.save();
      ctx.globalAlpha = alpha;
      if (f.crit) {
        drawRoCritStarburst(ctx, sx, sy, 21, pos.scale * pop);
      }
      const drewDigits = drawRoBitmapNumber(
        ctx,
        f.text,
        sx,
        sy,
        Math.max(1.2, (f.crit ? 1.88 : 1.72) * pos.scale * pop),
        f.palette
      );
      if (!drewDigits) {
        ctx.font = `900 ${Math.round(13 * pos.scale * f.scale)}px "Cinzel", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#090705';
        ctx.strokeText(f.text, sx, sy);
        ctx.fillStyle =
          f.palette === 'yellow' ? '#fef08a' : f.palette === 'green' ? '#86efac' : '#f8fafc';
        ctx.fillText(f.text, sx, sy);
      }
      ctx.restore();
    }
  }
}

// Keep ITEMS_DB reference tree-shake-safe if inspected later
export function getArenaItemLabel(itemId: number): string {
  return ITEMS_DB[itemId]?.name ?? `Item #${itemId}`;
}
