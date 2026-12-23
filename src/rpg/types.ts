export type RpgJobClass =
  | 'novice'
  | 'swordman'
  | 'archer'
  | 'mage'
  | 'thief'
  | 'merchant'
  | 'acolyte'
  | 'knight'
  | 'crusader'
  | 'wizard'
  | 'sage'
  | 'hunter'
  | 'bard'
  | 'dancer'
  | 'assassin'
  | 'rogue'
  | 'blacksmith'
  | 'alchemist'
  | 'priest'
  | 'monk'
  // Transcendent Novice & High 1st Classes
  | 'high_novice'
  | 'high_swordman'
  | 'high_archer'
  | 'high_mage'
  | 'high_thief'
  | 'high_merchant'
  | 'high_acolyte'
  // Transcendent 2nd Classes (All 13 Pre-Renewal Transclasses)
  | 'lord_knight'
  | 'paladin'
  | 'high_wizard'
  | 'professor'
  | 'sniper'
  | 'clown'
  | 'gypsy'
  | 'assassin_cross'
  | 'stalker'
  | 'whitesmith'
  | 'creator'
  | 'high_priest'
  | 'champion';

export type JobTier = 'novice' | 'first' | 'second';

export type CombatMode = 'active' | 'support' | 'magic';

export type TacticalMode = 'normal' | 'frontline' | 'backline' | 'highest_atk' | 'highest_hp';

export type Gender = 'male' | 'female';

export type HairColorId =
  | 'blonde'
  | 'black'
  | 'crimson'
  | 'blue'
  | 'emerald'
  | 'violet'
  | 'brown'
  | 'silver';

export type RoElement =
  | 'neutral'
  | 'water'
  | 'earth'
  | 'fire'
  | 'wind'
  | 'poison'
  | 'holy'
  | 'shadow'
  | 'ghost'
  | 'undead';

export type MonsterSize = 'Small' | 'Medium' | 'Large';
export type MonsterRace =
  | 'Plant'
  | 'Insect'
  | 'Brute'
  | 'Formless'
  | 'Undead'
  | 'Fish'
  | 'Demon'
  | 'Demi-Human'
  | 'Angel'
  | 'Dragon';

export type WeaponType = 'unarmed' | 'dagger' | 'sword' | 'mace' | 'bow' | 'rod' | 'axe';

export type EquipSlot =
  | 'headTop'
  | 'headMid'
  | 'headLow'
  | 'weapon'
  | 'ammo'
  | 'shield'
  | 'armor'
  | 'garment'
  | 'footgear'
  | 'acc1'
  | 'acc2';

export type ItemCategory = 'usable' | 'equip' | 'etc' | 'card';

export interface BaseStats {
  str: number;
  agi: number;
  vit: number;
  int: number;
  dex: number;
  luk: number;
}

export interface ItemDef {
  id: number;
  name: string;
  category: ItemCategory;
  icon: string;
  weight: number;
  buyPrice?: number;
  sellPrice: number;
  description: string;
  // Usable effects
  healHpMin?: number;
  healHpMax?: number;
  healSpMin?: number;
  healSpMax?: number;
  aspdBonusPct?: number; // % reduction to (200 - ASPD) delay: 10 (Concentration), 15 (Awakening), 20 (Berserk)
  buffDurationSec?: number; // duration in seconds (classic RO: 1800 = 30 min)
  // Equip stats
  equipSlot?: EquipSlot;
  weaponType?: WeaponType;
  twoHanded?: boolean;
  weaponLevel?: 1 | 2 | 3 | 4;
  weaponElement?: RoElement;
  ammoElement?: RoElement;
  atk?: number;
  matkBonusPct?: number;
  def?: number;
  mdef?: number;
  slots?: number;
  reqLevel?: number;
  allowedJobs?: RpgJobClass[];
  bonusStats?: Partial<BaseStats>;
  bonusAtk?: number;
  bonusHp?: number;
  bonusSp?: number;
  bonusHpPct?: number;
  bonusSpPct?: number;
  bonusFlee?: number;
  bonusHit?: number;
  bonusCrit?: number;
  bonusPerfectDodge?: number;
}

export interface InventoryEntry {
  itemId: number;
  quantity: number;
  refine?: number;
  cards?: number[];
}

export interface MonsterDropDef {
  itemId: number;
  baseRate: number; // % at 1x rate (e.g., 70 = 70%, 0.01 = 0.01%)
  stealProtected?: boolean;
}

export interface MonsterDef {
  id: number;
  name: string;
  level: number;
  hp: number;
  baseExp: number;
  jobExp: number;
  atkMin: number;
  atkMax: number;
  def: number;
  mdef: number;
  stats: BaseStats;
  size: MonsterSize;
  race: MonsterRace;
  element: RoElement;
  elementLevel: 1 | 2 | 3 | 4;
  attackRange: number;
  walkSpeed: number; // classic RO ms/cell (smaller = faster; 1000 = immobile)
  attackDelayMs: number;
  immobile?: boolean;
  behavior: string[];
  sheetUrl: string;
  sheetFrames: number;
  cellW: number;
  cellH: number;
  skills?: { name: string; element: RoElement; mult: number; chance: number }[];
  drops: MonsterDropDef[];
}

export interface MapSpawnWeight {
  mobId: number;
  weight: number;
}

export interface MapDef {
  id: string;
  name: string;
  subtitle: string;
  isTown?: boolean;
  isDungeon?: boolean;
  parentMapId?: string;
  bgUrl: string;
  minimapUrl: string;
  explorationGoal: number;
  adjacentMaps: { id: string; name: string; explorationCost: number }[];
  spawns: MapSpawnWeight[];
  countWeights: { count: 1 | 2 | 3 | 4; weight: number }[];
  worldMapPos: { xPct: number; yPct: number };
  worldMapRect: { xPct: number; yPct: number; wPct: number; hPct: number };
}

export const MAX_ACCOUNT_CHARACTERS = 15;

export type PronteraNpcId =
  | 'kafra'
  | 'tool_dealer'
  | 'weapon_dealer'
  | 'armor_dealer'
  | 'refiner'
  | 'achievement_master';

export interface SkillNodeDef {
  id: string;
  job: RpgJobClass;
  name: string;
  type: 'passive' | 'active';
  maxLevel: number;
  prereqs?: { skillId: string; level: number }[];
  spCost?: (lv: number) => number;
  castTime?: (lv: number) => number;
  cooldown?: number;
  range?: number;
  element?: RoElement;
  targetType?: 'enemy' | 'self' | 'ally' | 'aoeEnemy';
  description: string;
  effectSummary: (lv: number) => string;
}

export interface RpgDerivedStats {
  maxHp: number;
  maxSp: number;
  statusAtk: number;
  weaponAtkMin: number;
  weaponAtkMax: number;
  matkMin: number;
  matkMax: number;
  hardDef: number;
  softDef: number;
  hardMdef: number;
  softMdef: number;
  hit: number;
  flee: number;
  perfectDodge: number;
  crit: number;
  aspd: number;
  attackInterval: number;
  attackRange: number;
  weaponType: WeaponType;
  jobBonuses: BaseStats;
  hpRegenAmount: number;
  spRegenAmount: number;
  hpRegenSkillAmount: number;
  spRegenSkillAmount: number;
  maxWeight: number;
}

export interface AspdPotionBuff {
  itemId: number;
  name: string;
  bonusPct: number;
  expiresAt: number; // timestamp ms
}

export interface PersistentSkillBuff {
  id: string;
  skillId: string;
  name: string;
  icon: string;
  expiresAt: number; // timestamp ms
  duration: number; // total duration sec for ring/progress display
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

export interface PlayerCharacter {
  id: string;
  name: string;
  gender: Gender;
  hairStyle: number; // 0..5 index into hairstyle sheet
  hairColor: HairColorId;
  job: RpgJobClass;
  rebirthFromJob?: RpgJobClass; // Original 2nd Class before Valkyrie Rebirth (locks High 1st & Trans 2nd lineage)
  baseLevel: number;
  baseExp: number;
  jobLevel: number;
  jobExp: number;
  statPoints: number;
  skillPoints: number;
  skillPointsByTier?: Record<JobTier, number>;
  baseStats: BaseStats;
  hp: number;
  sp: number;
  equipment: Partial<Record<EquipSlot, number>>;
  equippedRefines?: Partial<Record<EquipSlot, number>>;
  equippedCards?: Partial<Record<EquipSlot, number[]>>;
  skills: Record<string, number>;
  skillUseLevels?: Record<string, number>;
  activeSkillLoadout: string[]; // up to 5 active skills in execution priority order
  combatMode?: CombatMode; // 'active' (default), 'magic' (skills only + kiting), or 'support' (no basic attacks, stays at max distance)
  tacticalMode?: TacticalMode; // 'normal' (default), 'frontline', 'backline', 'highest_atk', 'highest_hp'
  aspdPotionBuff?: AspdPotionBuff | null;
  activeSkillBuffs?: PersistentSkillBuff[];
  sitting: boolean;
  deadUntil: number | null; // timestamp ms when 30-sec death cooldown ends
  battlesWon: number;
  monstersDefeated: number;
}

export interface BestiaryEntry {
  mobId: number;
  encountered: boolean;
  defeatedCount: number;
  discoveredDrops: number[]; // item IDs already dropped/revealed
}

export type MapDifficulty = 'easy' | 'medium' | 'hard' | 'insane' | 'inferno1' | 'inferno2';

export interface MapMasteryRewardItem {
  itemId: number;
  quantity: number;
}

export interface MapMasteryReward {
  zeny: number;
  items: MapMasteryRewardItem[];
}

export interface MapMasteryEarned {
  mapId: string;
  difficulty: MapDifficulty;
  unlockedNextDifficulty: MapDifficulty | null;
  reward: MapMasteryReward;
  pendingClaim?: boolean;
}

export interface AccountState {
  characters: PlayerCharacter[];
  partyIds: string[]; // up to unlockedPartySlots active characters that enter battle together
  unlockedPartySlots: number; // starts at 1, unlockable up to 4 via Exploration Points
  selectedCharId: string | null;
  currentMapId: string;
  lastVisitedMapId?: string | null;
  unlockedMaps: string[]; // maps the player has unlocked and can travel to
  savedMapId: string; // Kafra Save Point city/map
  firstBattleCompleted: boolean;
  explorationPoints: number; // spendable Exploration Points balance
  mapExploration: Record<string, number>;
  mapDifficultyProgress: Record<string, Record<MapDifficulty, number>>;
  mapProgressUnit?: 'kills';
  mapCompletedDifficulties: Record<string, MapDifficulty[]>;
  mapClaimedMasteryRewards: Record<string, MapDifficulty[]>;
  selectedMapDifficulty: Record<string, MapDifficulty>;
  inventory: InventoryEntry[];
  storage: InventoryEntry[]; // Kafra Storage (300 slots, zero inventory weight)
  zeny: number;
  bestiary: Record<number, BestiaryEntry>;
  worldHotbar?: (number | null)[];
  favoriteMaps?: string[];
  favoriteItems?: number[];
  // Achievements & Collector Progression
  achievementPoints?: number;
  claimedAchievements?: string[];
  playedJobs?: RpgJobClass[];
  totalRebirths?: number;
  maxZenyHeld?: number;
  totalZenyEarned?: number;
  boxesOpened?: number;
  discoveredCardIds?: number[];
  maxRefineAchieved?: number;
  reachedNormal99?: boolean;
  reachedTrans99?: boolean;
  // Arena (PvP, Miniboss & MVP) Progression
  arenaClearedTiers?: number[];
  arenaTotalWins?: number;
  arenaTotalMatches?: number;
  arenaDefeatedBossIds?: number[];
  arenaMinibossWins?: number;
  arenaMvpWins?: number;
}

export interface BattleDroppedItem {
  itemId: number;
  quantity: number;
  stolen?: boolean;
  lostDueToWeight?: boolean;
}

export interface MemberExpProgress {
  baseLevelBefore: number;
  baseExpBefore: number;
  baseLevelAfter: number;
  baseExpAfter: number;
  baseReqAfter: number;
  jobLevelBefore: number;
  jobExpBefore: number;
  jobLevelAfter: number;
  jobExpAfter: number;
  jobReqAfter: number;
}

export interface PartyMemberBattleReport {
  charId: string;
  name: string;
  job: RpgJobClass;
  gender: Gender;
  hairStyle: number;
  hairColor: HairColorId;
  damageDealt: number;
  damageTaken: number;
  healingDone: number;
  hitsLanded: number;
  critsLanded: number;
  misses: number;
  alive: boolean;
  endingHp: number;
  maxHp: number;
  endingSp: number;
  maxSp: number;
  baseExpGained: number;
  jobExpGained: number;
  expPenaltyPct?: number;
  baseLevelsGained: number;
  jobLevelsGained: number;
  statPointsGained: number;
  baseExpLost?: number;
  jobExpLost?: number;
  deathPenaltyExemptNovice?: boolean;
  expProgress?: MemberExpProgress;
  endingSkillBuffs?: PersistentSkillBuff[];
}

export interface BattleReport {
  victory: boolean;
  fled?: boolean;
  respawnedToMapId?: string;
  difficulty?: MapDifficulty;
  arenaBoss?: {
    mobId: number;
    mobName: string;
    category: 'miniboss' | 'mvp';
    firstClearReward: boolean;
    alreadyClaimed: boolean;
    dropRate: number;
  };
  masteryRewardEarned?: MapMasteryEarned;
  mapProgressSnapshot?: {
    mapId: string;
    difficulty: MapDifficulty;
    before: number;
    after: number;
    goal: number;
    gained: number;
    completedNow: boolean;
    alreadyCompleted: boolean;
  };
  durationSec: number;
  damageDealt: number;
  damageTaken: number;
  healingDone: number;
  hitsLanded: number;
  critsLanded: number;
  misses: number;
  monstersDefeated: { mobId: number; name: string; count: number }[];
  baseExpGained: number;
  jobExpGained: number;
  baseLevelsGained: number;
  jobLevelsGained: number;
  explorationGained: number;
  mapProgressGained: number;
  zenyGained: number;
  drops: BattleDroppedItem[];
  arrowsConsumed?: Record<number, number>;
  endingHp: number;
  endingSp: number;
  expProgress?: MemberExpProgress;
  memberReports: PartyMemberBattleReport[];
}
