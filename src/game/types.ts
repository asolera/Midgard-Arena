export type TeamId = 1 | 2;

export type JobClass =
  | 'sniper'
  | 'paladin'
  | 'wizard'
  | 'priest'
  | 'assassin'
  | 'knight';

export type GamePhase = 'TITLE' | 'PLAYING' | 'PAUSED' | 'VICTORY';

export type ElementType =
  | 'neutral'
  | 'water'
  | 'wind'
  | 'fire'
  | 'holy'
  | 'poison'
  | 'ghost';

export type SpritePose = 'idle' | 'walk' | 'attack' | 'cast' | 'hurt' | 'dead';

export interface BaseStats {
  str: number;
  agi: number;
  vit: number;
  int: number;
  dex: number;
  luk: number;
}

export interface DerivedStats {
  maxHp: number;
  maxSp: number;
  atkMin: number;
  atkMax: number;
  matkMin: number;
  matkMax: number;
  hardDef: number;
  softDef: number;
  hardMdef: number;
  softMdef: number;
  hit: number;
  flee: number;
  crit: number; // % chance
  aspd: number; // classic RO 150-190 scale
  attackInterval: number; // seconds per basic attack
  moveSpeed: number; // arena cells / sec
  castTimeMultiplier: number; // 1 - dex/150 (clamped)
  attackRange: number; // in arena cells (arena is 20x20)
}

export interface SkillDefinition {
  id: string;
  name: string;
  roName: string; // authentic RO skill callout
  spCost: number;
  castTime: number; // base seconds before DEX reduction
  cooldown: number; // seconds
  afterCastDelay: number; // seconds
  range: number; // arena cells
  element: ElementType;
  description: string;
}

export interface BuildBlueprint {
  id: string;
  job: JobClass;
  name: string;
  title: string;
  team: TeamId;
  baseLevel: 99;
  jobLevel: 50 | 70;
  isTranscendent: boolean;
  baseStats: BaseStats;
  jobBonuses: BaseStats;
  weaponName: string;
  weaponAtk: number;
  weaponMatkBonus: number;
  armorHardDef: number;
  armorHardMdef: number;
  attackRange: number;
  spawnPos: { x: number; y: number };
  roleTag: string;
  skills: string[];
}

export type StatusEffectType =
  | 'freeze'
  | 'stun'
  | 'poison'
  | 'lexAeterna'
  | 'kyrie'
  | 'blessing'
  | 'increaseAgi'
  | 'trueSight'
  | 'windWalk'
  | 'twoHandQuicken'
  | 'endure'
  | 'autoGuard'
  | 'cloaking'
  | 'energyCoat'
  | 'ankleSnare'
  | 'provoke';

export interface ActiveStatus {
  type: StatusEffectType;
  remaining: number;
  duration: number;
  value?: number; // e.g., Kyrie barrier HP or hits
  hitsLeft?: number;
  tickTimer?: number;
  sourceId?: string;
}

export interface CastState {
  skillId: string;
  skillName: string;
  targetId: string | null;
  targetPos: { x: number; y: number };
  elapsed: number;
  duration: number;
}

export interface UnitState {
  id: string;
  blueprint: BuildBlueprint;
  team: TeamId;
  job: JobClass;
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1; // 1 = right, -1 = left
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  baseDerived: DerivedStats;
  derived: DerivedStats;
  alive: boolean;
  pose: SpritePose;
  poseTimer: number;
  poseDuration: number;
  animTime: number;
  attackTimer: number;
  globalDelay: number;
  aiThinkTimer: number;
  cooldowns: Record<string, number>;
  statuses: Partial<Record<StatusEffectType, ActiveStatus>>;
  casting: CastState | null;
  devotionMasterId: string | null; // if protected by Paladin Devotion
  devotionTargets: string[]; // Paladin tracks linked allies
  hitFlash: number;
  spRegenTimer: number;
  targetId: string | null;
  moveGoal: { x: number; y: number } | null;
  // Combat metrics for Victory summary
  damageDealt: number;
  damageTaken: number;
  healingDone: number;
  kills: number;
  skillsCast: number;
  // Sniper falcon visual coordinates
  falconPos?: { x: number; y: number; diving: boolean; diveTarget?: { x: number; y: number }; diveTimer: number };
}

export type GroundZoneType =
  | 'stormGust'
  | 'lordOfVermilion'
  | 'sanctuary'
  | 'pneuma'
  | 'safetyWall'
  | 'ankleSnare'
  | 'grandCross';

export interface GroundZone {
  id: string;
  type: GroundZoneType;
  ownerId: string;
  team: TeamId;
  x: number;
  y: number;
  radius: number; // arena cells
  remaining: number;
  duration: number;
  tickTimer: number;
  tickInterval: number;
  hitsRemaining?: number; // Safety Wall hit count
  triggered?: boolean; // Ankle Snare triggered
  hitCounts: Record<string, number>; // Storm Gust 3-hit freeze tracker
}

export type ProjectileType =
  | 'arrow'
  | 'doubleStrafe'
  | 'sharpshooting'
  | 'jupitelThunder'
  | 'shieldBoomerang'
  | 'falcon'
  | 'grimtooth';

export interface Projectile {
  id: string;
  type: ProjectileType;
  ownerId: string;
  team: TeamId;
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetId: string | null;
  targetX: number;
  targetY: number;
  speed: number;
  elapsed: number;
  maxLife: number;
  damageMultiplier: number;
  element: ElementType;
  hits: number;
  piercing?: boolean;
  hitIds?: Set<string>;
  forceCrit?: boolean;
  knockback?: number;
  stunChance?: number;
}

export type FloatingTextStyle =
  | 'normal'
  | 'skill'
  | 'crit'
  | 'heal'
  | 'miss'
  | 'poison'
  | 'lex'
  | 'callout'
  | 'guard';

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  offsetY: number;
  vy: number;
  vx: number;
  elapsed: number;
  duration: number;
  style: FloatingTextStyle;
  scale: number;
  delay: number;
}

export interface Particle {
  x: number;
  y: number;
  z: number; // height above floor in pixels
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  alpha: number;
  elapsed: number;
  duration: number;
  shape: 'circle' | 'spark' | 'ice' | 'slash' | 'cross' | 'ring' | 'lightning';
  angle?: number;
}

export interface SlashEffect {
  x: number;
  y: number;
  type: 'sonicBlow' | 'bowlingBash' | 'magnumBreak' | 'bash' | 'lexAeterna' | 'healPillar' | 'buffAura';
  elapsed: number;
  duration: number;
  color: string;
  radius: number;
  facing: 1 | -1;
}

export interface UnitHudSummary {
  id: string;
  name: string;
  job: JobClass;
  team: TeamId;
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  alive: boolean;
  roleTag: string;
  baseLevel: 99;
  jobLevel: 50 | 70;
  isTranscendent: boolean;
  baseStats: BaseStats;
  jobBonuses: BaseStats;
  statPointsUsed: number;
  statPointsBudget: number;
  derived: DerivedStats;
  weaponName: string;
  activeStatuses: StatusEffectType[];
  castingName: string | null;
  damageDealt: number;
  damageTaken: number;
  healingDone: number;
  kills: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  elapsedTime: number;
  team1Hp: number;
  team1MaxHp: number;
  team2Hp: number;
  team2MaxHp: number;
  team1Alive: number;
  team2Alive: number;
  winner: TeamId | null;
  units: UnitHudSummary[];
  selectedUnitId: string | null;
  recentEvents: { id: number; text: string; team: TeamId }[];
}
