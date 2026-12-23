import { MAPS_DB, MONSTERS_DB } from './database';
import { computeRpgDerivedStats } from './formulas';
import {
  BaseStats,
  EquipSlot,
  Gender,
  HairColorId,
  MapDifficulty,
  MonsterDef,
  PlayerCharacter,
  RpgJobClass,
  TacticalMode,
} from './types';

export type ArenaMode = 'pvp' | 'miniboss' | 'mvp';
export type ArenaBossCategory = 'miniboss' | 'mvp';

export const ARENA_BOSS_DROP_RATE = 20;

export interface ArenaBossEntry {
  mobId: number;
  mob: MonsterDef;
  category: ArenaBossCategory;
  mapIds: string[];
  arenaMapId: string;
}

export interface ArenaRewardBundle {
  zeny: number;
  achievementPoints: number;
  items: { itemId: number; quantity: number }[];
}

export interface ArenaTierDef {
  tier: number;
  level: number;
  title: string;
  subtitle: string;
  arenaMapId: string;
  rankLabel: string;
  accentClass: string;
  strategyNote: string;
  rewards: ArenaRewardBundle;
  team: PlayerCharacter[];
}

interface CpuHeroBlueprint {
  id: string;
  name: string;
  job: RpgJobClass;
  gender: Gender;
  hairStyle: number;
  hairColor: HairColorId;
  baseLevel: number;
  jobLevel: number;
  baseStats: BaseStats;
  equipment: Partial<Record<EquipSlot, number>>;
  equippedRefines?: Partial<Record<EquipSlot, number>>;
  skills: Record<string, number>;
  activeSkillLoadout: string[];
  tacticalMode?: TacticalMode;
}

function buildCpuHero(bp: CpuHeroBlueprint): PlayerCharacter {
  const char: PlayerCharacter = {
    id: bp.id,
    name: bp.name,
    gender: bp.gender,
    hairStyle: bp.hairStyle,
    hairColor: bp.hairColor,
    job: bp.job,
    baseLevel: bp.baseLevel,
    baseExp: 0,
    jobLevel: bp.jobLevel,
    jobExp: 0,
    statPoints: 0,
    skillPoints: 0,
    skillPointsByTier: { novice: 0, first: 0, second: 0 },
    baseStats: { ...bp.baseStats },
    hp: 100,
    sp: 50,
    equipment: { ...bp.equipment },
    equippedRefines: { ...(bp.equippedRefines ?? {}) },
    equippedCards: {},
    skills: { ...bp.skills },
    skillUseLevels: {},
    activeSkillLoadout: [...bp.activeSkillLoadout],
    combatMode: 'active',
    tacticalMode: bp.tacticalMode ?? 'normal',
    activeSkillBuffs: [],
    sitting: false,
    deadUntil: null,
    battlesWon: 0,
    monstersDefeated: 0,
  };
  const derived = computeRpgDerivedStats(char);
  char.hp = derived.maxHp;
  char.sp = derived.maxSp;
  return char;
}

export const ARENA_TIERS: ArenaTierDef[] = [
  // ==================== TIER 1 — LV 10 ====================
  {
    tier: 1,
    level: 10,
    title: 'Recrutas de Prontera',
    subtitle: 'Formação Clássica de Iniciantes',
    arenaMapId: 'prt_fild08',
    rankLabel: 'Novato',
    accentClass: 'border-emerald-400/55 text-emerald-200 bg-emerald-950/50',
    strategyNote:
      'Grupo equilibrado de 1ª classe: Espadachim na linha de frente, Arqueiro e Mago causando dano à distância e Noviço curando aliados.',
    rewards: {
      zeny: 5_000,
      achievementPoints: 15,
      items: [{ itemId: 501, quantity: 15 }],
    },
    team: [
      buildCpuHero({
        id: 'arena_t1_1',
        name: 'Aldric',
        job: 'swordman',
        gender: 'male',
        hairStyle: 1,
        hairColor: 'brown',
        baseLevel: 10,
        jobLevel: 10,
        baseStats: { str: 15, agi: 9, vit: 12, int: 1, dex: 10, luk: 1 },
        equipment: { weapon: 1101, shield: 2101, armor: 2303, garment: 2501, footgear: 2401 },
        skills: { sm_sword: 3, sm_bash: 4, sm_recovery: 2 },
        activeSkillLoadout: ['sm_bash'],
      }),
      buildCpuHero({
        id: 'arena_t1_2',
        name: 'Lina',
        job: 'archer',
        gender: 'female',
        hairStyle: 4,
        hairColor: 'emerald',
        baseLevel: 10,
        jobLevel: 10,
        baseStats: { str: 1, agi: 12, vit: 6, int: 4, dex: 18, luk: 1 },
        equipment: { weapon: 1701, ammo: 1750, armor: 2301, footgear: 2401 },
        skills: { ac_owl: 3, ac_vulture: 2, ac_double: 4 },
        activeSkillLoadout: ['ac_double'],
      }),
      buildCpuHero({
        id: 'arena_t1_3',
        name: 'Kael',
        job: 'mage',
        gender: 'male',
        hairStyle: 6,
        hairColor: 'blue',
        baseLevel: 10,
        jobLevel: 10,
        baseStats: { str: 1, agi: 4, vit: 6, int: 18, dex: 13, luk: 1 },
        equipment: { weapon: 1601, armor: 2301, footgear: 2401 },
        skills: { mg_firebolt: 4, mg_coldbolt: 3, mg_srecovery: 2 },
        activeSkillLoadout: ['mg_firebolt', 'mg_coldbolt'],
      }),
      buildCpuHero({
        id: 'arena_t1_4',
        name: 'Mira',
        job: 'acolyte',
        gender: 'female',
        hairStyle: 2,
        hairColor: 'blonde',
        baseLevel: 10,
        jobLevel: 10,
        baseStats: { str: 5, agi: 4, vit: 10, int: 16, dex: 10, luk: 1 },
        equipment: { weapon: 1501, armor: 2301, headTop: 2208, footgear: 2401 },
        skills: { al_heal: 4, al_blessing: 3, al_dp: 2 },
        activeSkillLoadout: ['al_heal', 'al_blessing'],
        tacticalMode: 'backline',
      }),
    ],
  },

  // ==================== TIER 2 — LV 20 ====================
  {
    tier: 2,
    level: 20,
    title: 'Bando de Sograt',
    subtitle: 'Emboscada Ágil do Deserto',
    arenaMapId: 'moc_fild01',
    rankLabel: 'Aprendiz',
    accentClass: 'border-amber-400/55 text-amber-200 bg-amber-950/50',
    strategyNote:
      'Dupla de Gatunos rápidos com alta esquiva e Ataque Duplo apoiados por um Mercador de Mammonita e um Arqueiro com Chuva de Flechas.',
    rewards: {
      zeny: 12_000,
      achievementPoints: 20,
      items: [{ itemId: 502, quantity: 15 }],
    },
    team: [
      buildCpuHero({
        id: 'arena_t2_1',
        name: 'Zarek',
        job: 'thief',
        gender: 'male',
        hairStyle: 8,
        hairColor: 'black',
        baseLevel: 20,
        jobLevel: 18,
        baseStats: { str: 18, agi: 24, vit: 10, int: 1, dex: 16, luk: 1 },
        equipment: { weapon: 1210, armor: 2305, garment: 2501, footgear: 2403, headTop: 2211 },
        skills: { tf_double: 7, tf_miss: 6, tf_envenom: 4 },
        activeSkillLoadout: ['tf_envenom'],
      }),
      buildCpuHero({
        id: 'arena_t2_2',
        name: 'Nadia',
        job: 'thief',
        gender: 'female',
        hairStyle: 7,
        hairColor: 'crimson',
        baseLevel: 20,
        jobLevel: 18,
        baseStats: { str: 16, agi: 26, vit: 10, int: 1, dex: 16, luk: 1 },
        equipment: { weapon: 1207, armor: 2305, garment: 2501, footgear: 2403 },
        skills: { tf_double: 7, tf_miss: 6, tf_envenom: 4 },
        activeSkillLoadout: ['tf_envenom'],
      }),
      buildCpuHero({
        id: 'arena_t2_3',
        name: 'Garrick',
        job: 'merchant',
        gender: 'male',
        hairStyle: 5,
        hairColor: 'brown',
        baseLevel: 20,
        jobLevel: 18,
        baseStats: { str: 24, agi: 10, vit: 18, int: 4, dex: 14, luk: 1 },
        equipment: { weapon: 1301, shield: 2101, armor: 2307, footgear: 2403, headTop: 2220 },
        skills: { mc_mammonite: 5, mc_loud: 1, mc_inccarry: 5 },
        activeSkillLoadout: ['mc_loud', 'mc_mammonite'],
      }),
      buildCpuHero({
        id: 'arena_t2_4',
        name: 'Sora',
        job: 'archer',
        gender: 'female',
        hairStyle: 3,
        hairColor: 'blonde',
        baseLevel: 20,
        jobLevel: 18,
        baseStats: { str: 1, agi: 18, vit: 9, int: 5, dex: 28, luk: 1 },
        equipment: { weapon: 1704, ammo: 1770, armor: 2303, garment: 2501, footgear: 2403 },
        skills: { ac_owl: 5, ac_vulture: 5, ac_double: 5, ac_shower: 3 },
        activeSkillLoadout: ['ac_double', 'ac_shower'],
      }),
    ],
  },

  // ==================== TIER 3 — LV 30 ====================
  {
    tier: 3,
    level: 30,
    title: 'Círculo de Geffen',
    subtitle: 'Dupla Arcana & Escudo Sagrado',
    arenaMapId: 'gef_fild02',
    rankLabel: 'Bronze',
    accentClass: 'border-sky-400/55 text-sky-200 bg-sky-950/50',
    strategyNote:
      'Dois Magos elementais (Gelo e Raio) protegidos por um Espadachim de Impacto Explosivo e um Noviço com Bênção e Agilidade.',
    rewards: {
      zeny: 25_000,
      achievementPoints: 25,
      items: [{ itemId: 603, quantity: 1 }],
    },
    team: [
      buildCpuHero({
        id: 'arena_t3_1',
        name: 'Bram',
        job: 'swordman',
        gender: 'male',
        hairStyle: 2,
        hairColor: 'silver',
        baseLevel: 30,
        jobLevel: 26,
        baseStats: { str: 28, agi: 16, vit: 28, int: 4, dex: 20, luk: 1 },
        equipment: { weapon: 1107, shield: 2103, armor: 2309, garment: 2503, footgear: 2403, headTop: 2226 },
        skills: { sm_sword: 6, sm_bash: 7, sm_magnum: 5, sm_endure: 4, sm_recovery: 4 },
        activeSkillLoadout: ['sm_endure', 'sm_bash', 'sm_magnum'],
      }),
      buildCpuHero({
        id: 'arena_t3_2',
        name: 'Elara',
        job: 'mage',
        gender: 'female',
        hairStyle: 9,
        hairColor: 'blue',
        baseLevel: 30,
        jobLevel: 26,
        baseStats: { str: 1, agi: 6, vit: 14, int: 38, dex: 25, luk: 1 },
        equipment: { weapon: 1604, armor: 2321, garment: 2503, footgear: 2403, headTop: 2220 },
        skills: { mg_coldbolt: 7, mg_frostdiver: 5, mg_soulstrike: 5, mg_srecovery: 5 },
        activeSkillLoadout: ['mg_coldbolt', 'mg_frostdiver'],
      }),
      buildCpuHero({
        id: 'arena_t3_3',
        name: 'Orin',
        job: 'mage',
        gender: 'male',
        hairStyle: 10,
        hairColor: 'violet',
        baseLevel: 30,
        jobLevel: 26,
        baseStats: { str: 1, agi: 6, vit: 14, int: 38, dex: 25, luk: 1 },
        equipment: { weapon: 1607, armor: 2321, garment: 2503, footgear: 2403, headTop: 2232 },
        skills: { mg_lightningbolt: 7, mg_thunderstorm: 5, mg_fireball: 5, mg_srecovery: 5 },
        activeSkillLoadout: ['mg_lightningbolt', 'mg_thunderstorm'],
      }),
      buildCpuHero({
        id: 'arena_t3_4',
        name: 'Seraphina',
        job: 'acolyte',
        gender: 'female',
        hairStyle: 11,
        hairColor: 'blonde',
        baseLevel: 30,
        jobLevel: 26,
        baseStats: { str: 6, agi: 8, vit: 22, int: 34, dex: 20, luk: 1 },
        equipment: { weapon: 1504, shield: 2101, armor: 2321, garment: 2503, footgear: 2403, headTop: 2209 },
        skills: { al_heal: 7, al_blessing: 6, al_incagi: 5, al_angelus: 4, al_holylight: 1 },
        activeSkillLoadout: ['al_blessing', 'al_incagi', 'al_heal'],
        tacticalMode: 'backline',
      }),
    ],
  },

  // ==================== TIER 4 — LV 40 ====================
  {
    tier: 4,
    level: 40,
    title: 'Guardas de Payon',
    subtitle: 'Barragem de Flechas & Força Bruta',
    arenaMapId: 'pay_fild04',
    rankLabel: 'Bronze+',
    accentClass: 'border-teal-400/55 text-teal-200 bg-teal-950/50',
    strategyNote:
      'Dois Arqueiros de alta precisão com Concentração e Flechas de Aço, enquanto Espadachim e Mercador pressionam a linha frontal.',
    rewards: {
      zeny: 45_000,
      achievementPoints: 30,
      items: [
        { itemId: 603, quantity: 1 },
        { itemId: 504, quantity: 10 },
      ],
    },
    team: [
      buildCpuHero({
        id: 'arena_t4_1',
        name: 'Taro',
        job: 'swordman',
        gender: 'male',
        hairStyle: 3,
        hairColor: 'black',
        baseLevel: 40,
        jobLevel: 35,
        baseStats: { str: 40, agi: 22, vit: 36, int: 4, dex: 24, luk: 1 },
        equipment: { weapon: 1151, armor: 2312, garment: 2503, footgear: 2405, headTop: 2226 },
        equippedRefines: { weapon: 1, armor: 1 },
        skills: { sm_twohand: 8, sm_bash: 10, sm_magnum: 6, sm_endure: 5, sm_recovery: 5 },
        activeSkillLoadout: ['sm_endure', 'sm_bash', 'sm_magnum'],
      }),
      buildCpuHero({
        id: 'arena_t4_2',
        name: 'Borin',
        job: 'merchant',
        gender: 'male',
        hairStyle: 12,
        hairColor: 'brown',
        baseLevel: 40,
        jobLevel: 35,
        baseStats: { str: 42, agi: 18, vit: 34, int: 6, dex: 24, luk: 1 },
        equipment: { weapon: 1355, shield: 2103, armor: 2312, garment: 2503, footgear: 2405, headTop: 2228 },
        equippedRefines: { weapon: 1 },
        skills: { mc_mammonite: 8, mc_loud: 1, mc_cartrevolution: 1, mc_inccarry: 10 },
        activeSkillLoadout: ['mc_loud', 'mc_mammonite'],
      }),
      buildCpuHero({
        id: 'arena_t4_3',
        name: 'Yumi',
        job: 'archer',
        gender: 'female',
        hairStyle: 5,
        hairColor: 'crimson',
        baseLevel: 40,
        jobLevel: 35,
        baseStats: { str: 1, agi: 34, vit: 14, int: 8, dex: 48, luk: 1 },
        equipment: { weapon: 1710, ammo: 1753, armor: 2310, garment: 2503, footgear: 2403, headTop: 2280 },
        equippedRefines: { weapon: 1 },
        skills: { ac_owl: 10, ac_vulture: 10, ac_concentration: 7, ac_double: 10 },
        activeSkillLoadout: ['ac_concentration', 'ac_double'],
      }),
      buildCpuHero({
        id: 'arena_t4_4',
        name: 'Ren',
        job: 'archer',
        gender: 'male',
        hairStyle: 7,
        hairColor: 'emerald',
        baseLevel: 40,
        jobLevel: 35,
        baseStats: { str: 1, agi: 32, vit: 16, int: 8, dex: 48, luk: 1 },
        equipment: { weapon: 1713, ammo: 1753, armor: 2310, garment: 2503, footgear: 2403, headTop: 2280 },
        equippedRefines: { weapon: 1 },
        skills: { ac_owl: 10, ac_vulture: 10, ac_concentration: 6, ac_double: 8, ac_shower: 6 },
        activeSkillLoadout: ['ac_concentration', 'ac_shower', 'ac_double'],
      }),
    ],
  },

  // ==================== TIER 5 — LV 50 ====================
  {
    tier: 5,
    level: 50,
    title: 'Companhia de Izlude',
    subtitle: 'Primeira Equipe de 2ª Classe',
    arenaMapId: 'izlude',
    rankLabel: 'Prata',
    accentClass: 'border-slate-300/65 text-slate-100 bg-slate-900/65',
    strategyNote:
      'Quarteto clássico de 2ª classe: Cavaleiro com Rapidez/Impacto de Tyr, Caçador com Falcão, Mercenário de Lâminas Destruidoras e Sacerdote completo.',
    rewards: {
      zeny: 80_000,
      achievementPoints: 40,
      items: [
        { itemId: 603, quantity: 2 },
        { itemId: 985, quantity: 2 },
      ],
    },
    team: [
      buildCpuHero({
        id: 'arena_t5_1',
        name: 'Sir Cedric',
        job: 'knight',
        gender: 'male',
        hairStyle: 1,
        hairColor: 'blonde',
        baseLevel: 50,
        jobLevel: 25,
        baseStats: { str: 52, agi: 34, vit: 42, int: 4, dex: 30, luk: 1 },
        equipment: { weapon: 1154, armor: 2314, garment: 2505, footgear: 2405, headTop: 2228, acc1: 2601 },
        equippedRefines: { weapon: 2, armor: 2 },
        skills: { sm_twohand: 10, sm_bash: 10, kn_twohandquicken: 6, kn_bowlingbash: 5 },
        activeSkillLoadout: ['kn_twohandquicken', 'kn_bowlingbash', 'sm_bash'],
      }),
      buildCpuHero({
        id: 'arena_t5_2',
        name: 'Kira',
        job: 'assassin',
        gender: 'female',
        hairStyle: 13,
        hairColor: 'violet',
        baseLevel: 50,
        jobLevel: 25,
        baseStats: { str: 46, agi: 52, vit: 20, int: 4, dex: 32, luk: 12 },
        equipment: { weapon: 1253, armor: 2335, garment: 2503, footgear: 2405, headTop: 2211, acc1: 2606 },
        equippedRefines: { weapon: 2, armor: 1 },
        skills: { tf_double: 10, tf_miss: 10, as_katar: 7, as_sonicblow: 6, as_enchantpoison: 3 },
        activeSkillLoadout: ['as_sonicblow', 'tf_envenom'],
      }),
      buildCpuHero({
        id: 'arena_t5_3',
        name: 'Rowan',
        job: 'hunter',
        gender: 'male',
        hairStyle: 4,
        hairColor: 'brown',
        baseLevel: 50,
        jobLevel: 25,
        baseStats: { str: 1, agi: 48, vit: 18, int: 14, dex: 58, luk: 12 },
        equipment: { weapon: 1714, ammo: 1753, armor: 2330, garment: 2503, footgear: 2403, headTop: 2285 },
        equippedRefines: { weapon: 2 },
        skills: { ac_owl: 10, ac_vulture: 10, ac_concentration: 10, ac_double: 10, ht_falcon: 1, ht_blitzbeat: 5 },
        activeSkillLoadout: ['ac_concentration', 'ac_double', 'ht_blitzbeat'],
      }),
      buildCpuHero({
        id: 'arena_t5_4',
        name: 'Elena',
        job: 'priest',
        gender: 'female',
        hairStyle: 2,
        hairColor: 'silver',
        baseLevel: 50,
        jobLevel: 25,
        baseStats: { str: 4, agi: 10, vit: 36, int: 56, dex: 34, luk: 1 },
        equipment: { weapon: 1551, shield: 2103, armor: 2321, garment: 2503, footgear: 2403, headTop: 2232, acc1: 2602 },
        equippedRefines: { armor: 2, shield: 1 },
        skills: { al_heal: 10, al_blessing: 10, al_incagi: 8, pr_kyrie: 5, pr_magnificat: 3 },
        activeSkillLoadout: ['al_blessing', 'al_incagi', 'pr_kyrie', 'al_heal'],
        tacticalMode: 'backline',
      }),
    ],
  },

  // ==================== TIER 6 — LV 60 ====================
  {
    tier: 6,
    level: 60,
    title: 'Ordem Templária',
    subtitle: 'Bastião Sagrado & Nevasca Arcana',
    arenaMapId: 'prontera',
    rankLabel: 'Prata+',
    accentClass: 'border-indigo-400/60 text-indigo-200 bg-indigo-950/55',
    strategyNote:
      'Templário tanque com Bloqueio e Crux Divinum segura a linha enquanto Bruxo conjura Nevasca e Trovão de Júpiter, apoiados por Ferreiro e Bardo.',
    rewards: {
      zeny: 130_000,
      achievementPoints: 50,
      items: [
        { itemId: 617, quantity: 1 },
        { itemId: 984, quantity: 2 },
      ],
    },
    team: [
      buildCpuHero({
        id: 'arena_t6_1',
        name: 'Roland',
        job: 'crusader',
        gender: 'male',
        hairStyle: 6,
        hairColor: 'blonde',
        baseLevel: 60,
        jobLevel: 34,
        baseStats: { str: 56, agi: 24, vit: 60, int: 20, dex: 34, luk: 1 },
        equipment: { weapon: 1408, shield: 2105, armor: 2316, garment: 2505, footgear: 2405, headTop: 2228, acc1: 2601 },
        equippedRefines: { weapon: 2, armor: 3, shield: 3 },
        skills: { cr_trust: 8, cr_autoguard: 6, cr_holycross: 8, cr_shieldboomerang: 4, sm_endure: 5 },
        activeSkillLoadout: ['cr_autoguard', 'cr_holycross', 'cr_shieldboomerang'],
      }),
      buildCpuHero({
        id: 'arena_t6_2',
        name: 'Vespera',
        job: 'wizard',
        gender: 'female',
        hairStyle: 14,
        hairColor: 'blue',
        baseLevel: 60,
        jobLevel: 34,
        baseStats: { str: 1, agi: 8, vit: 28, int: 72, dex: 52, luk: 1 },
        equipment: { weapon: 1610, armor: 2332, garment: 2503, footgear: 2404, headTop: 2234, acc1: 2602 },
        equippedRefines: { weapon: 2, armor: 2 },
        skills: { mg_coldbolt: 10, mg_lightningbolt: 10, wz_jupitel: 7, wz_stormgust: 5, wz_earthspike: 5 },
        activeSkillLoadout: ['wz_stormgust', 'wz_jupitel', 'mg_coldbolt'],
      }),
      buildCpuHero({
        id: 'arena_t6_3',
        name: 'Thorgar',
        job: 'blacksmith',
        gender: 'male',
        hairStyle: 5,
        hairColor: 'crimson',
        baseLevel: 60,
        jobLevel: 34,
        baseStats: { str: 66, agi: 44, vit: 40, int: 4, dex: 34, luk: 1 },
        equipment: { weapon: 1358, armor: 2314, garment: 2505, footgear: 2405, headTop: 2299, acc1: 2601 },
        equippedRefines: { weapon: 3, armor: 2 },
        skills: { mc_mammonite: 10, mc_loud: 1, bs_adrenaline: 5, bs_overthrust: 5, bs_hammerfall: 4 },
        activeSkillLoadout: ['bs_adrenaline', 'bs_overthrust', 'mc_mammonite'],
      }),
      buildCpuHero({
        id: 'arena_t6_4',
        name: 'Lucian',
        job: 'bard',
        gender: 'male',
        hairStyle: 11,
        hairColor: 'emerald',
        baseLevel: 60,
        jobLevel: 34,
        baseStats: { str: 1, agi: 40, vit: 30, int: 38, dex: 62, luk: 1 },
        equipment: { weapon: 1905, ammo: 1753, armor: 2330, garment: 2503, footgear: 2403, headTop: 2248, acc1: 2606 },
        equippedRefines: { weapon: 2, armor: 2 },
        skills: { ac_double: 10, ac_concentration: 10, ba_musicallesson: 8, ba_musicalstrike: 5, ba_poembragi: 5 },
        activeSkillLoadout: ['ac_concentration', 'ba_musicalstrike', 'ac_double'],
      }),
    ],
  },

  // ==================== TIER 7 — LV 70 ====================
  {
    tier: 7,
    level: 70,
    title: 'Punhos & Sombras',
    subtitle: 'Pressão Corpo-a-Corpo & Controle',
    arenaMapId: 'morocc',
    rankLabel: 'Ouro',
    accentClass: 'border-yellow-400/65 text-yellow-200 bg-yellow-950/50',
    strategyNote:
      'Monge com Disparo de Esferas e Combo Triplo junto de um Arruaceiro de Apunhalar, um Sábio elemental e um Sacerdote com Impositio e Glória.',
    rewards: {
      zeny: 200_000,
      achievementPoints: 65,
      items: [
        { itemId: 617, quantity: 1 },
        { itemId: 603, quantity: 1 },
      ],
    },
    team: [
      buildCpuHero({
        id: 'arena_t7_1',
        name: 'Kenshin',
        job: 'monk',
        gender: 'male',
        hairStyle: 8,
        hairColor: 'black',
        baseLevel: 70,
        jobLevel: 40,
        baseStats: { str: 70, agi: 48, vit: 38, int: 24, dex: 44, luk: 1 },
        equipment: { weapon: 1807, shield: 2104, armor: 2314, garment: 2505, footgear: 2405, headTop: 2258, acc1: 2601 },
        equippedRefines: { weapon: 3, armor: 3 },
        skills: { al_blessing: 10, al_incagi: 10, mo_ironhand: 8, mo_tripleattack: 8, mo_fingeroffensive: 5, mo_investigate: 4 },
        activeSkillLoadout: ['mo_fingeroffensive', 'mo_investigate', 'al_heal'],
      }),
      buildCpuHero({
        id: 'arena_t7_2',
        name: 'Vex',
        job: 'rogue',
        gender: 'female',
        hairStyle: 15,
        hairColor: 'crimson',
        baseLevel: 70,
        jobLevel: 40,
        baseStats: { str: 58, agi: 68, vit: 30, int: 6, dex: 46, luk: 10 },
        equipment: { weapon: 1220, shield: 2104, armor: 2335, garment: 2505, footgear: 2405, headTop: 2213, acc1: 2606 },
        equippedRefines: { weapon: 3, armor: 2 },
        skills: { tf_double: 10, tf_miss: 10, rg_swordmastery: 8, rg_backstap: 7, rg_raid: 5 },
        activeSkillLoadout: ['rg_backstap', 'rg_raid', 'tf_envenom'],
      }),
      buildCpuHero({
        id: 'arena_t7_3',
        name: 'Alaric',
        job: 'sage',
        gender: 'male',
        hairStyle: 10,
        hairColor: 'violet',
        baseLevel: 70,
        jobLevel: 40,
        baseStats: { str: 1, agi: 14, vit: 36, int: 80, dex: 62, luk: 1 },
        equipment: { weapon: 1551, shield: 2104, armor: 2332, garment: 2503, footgear: 2404, headTop: 2232, acc1: 2602 },
        equippedRefines: { weapon: 3, armor: 2 },
        skills: { mg_firebolt: 10, mg_coldbolt: 10, mg_lightningbolt: 10, wz_earthspike: 5, wz_heavendrive: 5, sa_advancedbook: 8 },
        activeSkillLoadout: ['wz_heavendrive', 'mg_firebolt', 'mg_lightningbolt'],
      }),
      buildCpuHero({
        id: 'arena_t7_4',
        name: 'Aurelia',
        job: 'priest',
        gender: 'female',
        hairStyle: 4,
        hairColor: 'blonde',
        baseLevel: 70,
        jobLevel: 40,
        baseStats: { str: 4, agi: 12, vit: 52, int: 74, dex: 48, luk: 1 },
        equipment: { weapon: 1551, shield: 2104, armor: 2321, garment: 2503, footgear: 2404, headTop: 2254, acc1: 2602, acc2: 2606 },
        equippedRefines: { armor: 3, shield: 3 },
        skills: { al_heal: 10, al_blessing: 10, al_incagi: 10, pr_kyrie: 8, pr_impositio: 5, pr_gloria: 3 },
        activeSkillLoadout: ['al_blessing', 'pr_impositio', 'pr_kyrie', 'al_heal'],
        tacticalMode: 'backline',
      }),
    ],
  },

  // ==================== TIER 8 — LV 80 ====================
  {
    tier: 8,
    level: 80,
    title: 'Vanguarda Elemental',
    subtitle: 'Chuva de Meteoros & Fogo Grego',
    arenaMapId: 'geffen',
    rankLabel: 'Ouro+',
    accentClass: 'border-orange-400/70 text-orange-200 bg-orange-950/55',
    strategyNote:
      'Alto dano em área com Chuva de Meteoros, Ira de Thor, Terror Ácido de Alquimista e Impacto de Tyr — elimine os conjuradores rapidamente!',
    rewards: {
      zeny: 300_000,
      achievementPoints: 80,
      items: [{ itemId: 617, quantity: 2 }],
    },
    team: [
      buildCpuHero({
        id: 'arena_t8_1',
        name: 'Gawain',
        job: 'knight',
        gender: 'male',
        hairStyle: 2,
        hairColor: 'crimson',
        baseLevel: 80,
        jobLevel: 46,
        baseStats: { str: 78, agi: 50, vit: 64, int: 6, dex: 44, luk: 1 },
        equipment: { weapon: 1157, armor: 2316, garment: 2505, footgear: 2405, headTop: 2256, acc1: 2601, acc2: 2601 },
        equippedRefines: { weapon: 4, armor: 4, garment: 3 },
        skills: { sm_twohand: 10, sm_bash: 10, kn_twohandquicken: 10, kn_bowlingbash: 10, kn_pierce: 8 },
        activeSkillLoadout: ['kn_twohandquicken', 'kn_bowlingbash', 'sm_bash'],
      }),
      buildCpuHero({
        id: 'arena_t8_2',
        name: 'Ignis',
        job: 'wizard',
        gender: 'male',
        hairStyle: 9,
        hairColor: 'crimson',
        baseLevel: 80,
        jobLevel: 46,
        baseStats: { str: 1, agi: 10, vit: 38, int: 92, dex: 72, luk: 1 },
        equipment: { weapon: 1616, armor: 2332, garment: 2503, footgear: 2404, headTop: 2235, headMid: 2286, acc1: 2602, acc2: 2602 },
        equippedRefines: { weapon: 4, armor: 3 },
        skills: { wz_meteor: 8, wz_vermilion: 7, wz_jupitel: 10, mg_firebolt: 10, mg_srecovery: 10 },
        activeSkillLoadout: ['wz_meteor', 'wz_vermilion', 'wz_jupitel'],
      }),
      buildCpuHero({
        id: 'arena_t8_3',
        name: 'Paracelsus',
        job: 'alchemist',
        gender: 'male',
        hairStyle: 6,
        hairColor: 'blonde',
        baseLevel: 80,
        jobLevel: 46,
        baseStats: { str: 64, agi: 26, vit: 58, int: 60, dex: 52, luk: 1 },
        equipment: { weapon: 1304, shield: 2106, armor: 2315, garment: 2505, footgear: 2405, headTop: 2281, acc1: 2606 },
        equippedRefines: { weapon: 3, armor: 3, shield: 3 },
        skills: { am_axemastery: 8, am_acidterror: 5, am_demonstration: 5, mc_mammonite: 10, mc_loud: 1 },
        activeSkillLoadout: ['am_acidterror', 'am_demonstration', 'mc_mammonite'],
      }),
      buildCpuHero({
        id: 'arena_t8_4',
        name: 'Carmen',
        job: 'dancer',
        gender: 'female',
        hairStyle: 16,
        hairColor: 'crimson',
        baseLevel: 80,
        jobLevel: 46,
        baseStats: { str: 1, agi: 66, vit: 36, int: 36, dex: 82, luk: 12 },
        equipment: { weapon: 1718, ammo: 1752, armor: 2330, garment: 2505, footgear: 2404, headTop: 2207, headLow: 2269, acc1: 2606 },
        equippedRefines: { weapon: 4, armor: 3 },
        skills: { ac_owl: 10, ac_vulture: 10, ac_concentration: 10, ac_double: 10, dc_dancinglesson: 10, dc_throwarrow: 5 },
        activeSkillLoadout: ['ac_concentration', 'dc_throwarrow', 'ac_double'],
      }),
    ],
  },

  // ==================== TIER 9 — LV 90 ====================
  {
    tier: 9,
    level: 90,
    title: 'Elite de Rune-Midgard',
    subtitle: 'Veteranos de Guerra de Clãs',
    arenaMapId: 'payon',
    rankLabel: 'Platina',
    accentClass: 'border-rose-400/75 text-rose-200 bg-rose-950/55',
    strategyNote:
      'Formação de elite de 2ª classe no nível 90: Templário de Crux Magnum, Caçador com Flechas de Oridecon, Mercenário elemental e Sacerdote Santuário.',
    rewards: {
      zeny: 450_000,
      achievementPoints: 100,
      items: [
        { itemId: 617, quantity: 2 },
        { itemId: 607, quantity: 3 },
      ],
    },
    team: [
      buildCpuHero({
        id: 'arena_t9_1',
        name: 'Alistair',
        job: 'crusader',
        gender: 'male',
        hairStyle: 1,
        hairColor: 'silver',
        baseLevel: 90,
        jobLevel: 50,
        baseStats: { str: 68, agi: 26, vit: 84, int: 56, dex: 52, luk: 1 },
        equipment: { weapon: 1517, shield: 2111, armor: 2317, garment: 2505, footgear: 2405, headTop: 5094, acc1: 2621, acc2: 2601 },
        equippedRefines: { weapon: 4, armor: 4, shield: 4, garment: 4 },
        skills: { cr_trust: 10, cr_autoguard: 10, cr_holycross: 10, cr_grandcross: 10, sm_endure: 10 },
        activeSkillLoadout: ['cr_autoguard', 'cr_grandcross', 'cr_holycross'],
      }),
      buildCpuHero({
        id: 'arena_t9_2',
        name: 'Shade',
        job: 'assassin',
        gender: 'male',
        hairStyle: 17,
        hairColor: 'black',
        baseLevel: 90,
        jobLevel: 50,
        baseStats: { str: 80, agi: 84, vit: 36, int: 4, dex: 48, luk: 20 },
        equipment: { weapon: 1258, armor: 2335, garment: 2505, footgear: 2405, headTop: 2255, headMid: 2202, acc1: 2621, acc2: 2606 },
        equippedRefines: { weapon: 4, armor: 4, garment: 4 },
        skills: { tf_double: 10, tf_miss: 10, as_katar: 10, as_sonicblow: 10, as_grimtooth: 5 },
        activeSkillLoadout: ['as_sonicblow', 'as_grimtooth'],
      }),
      buildCpuHero({
        id: 'arena_t9_3',
        name: 'Sylph',
        job: 'hunter',
        gender: 'female',
        hairStyle: 5,
        hairColor: 'emerald',
        baseLevel: 90,
        jobLevel: 50,
        baseStats: { str: 1, agi: 82, vit: 34, int: 24, dex: 94, luk: 22 },
        equipment: { weapon: 1718, ammo: 1765, armor: 2330, garment: 2505, footgear: 2404, headTop: 2285, headMid: 2286, acc1: 2607, acc2: 2606 },
        equippedRefines: { weapon: 4, armor: 4, garment: 3 },
        skills: { ac_owl: 10, ac_vulture: 10, ac_concentration: 10, ac_double: 10, ht_falcon: 1, ht_steelcrow: 10, ht_blitzbeat: 5 },
        activeSkillLoadout: ['ac_concentration', 'ac_double', 'ht_blitzbeat'],
      }),
      buildCpuHero({
        id: 'arena_t9_4',
        name: 'Celeste',
        job: 'priest',
        gender: 'female',
        hairStyle: 11,
        hairColor: 'blonde',
        baseLevel: 90,
        jobLevel: 50,
        baseStats: { str: 4, agi: 16, vit: 74, int: 92, dex: 64, luk: 1 },
        equipment: { weapon: 1551, shield: 2106, armor: 2321, garment: 2521, footgear: 2404, headTop: 5002, headLow: 2269, acc1: 2602, acc2: 2607 },
        equippedRefines: { armor: 4, shield: 4, garment: 4 },
        skills: { al_heal: 10, al_blessing: 10, al_incagi: 10, pr_kyrie: 10, pr_sanctuary: 7, pr_magnificat: 5 },
        activeSkillLoadout: ['al_blessing', 'pr_kyrie', 'pr_sanctuary', 'al_heal'],
        tacticalMode: 'backline',
      }),
    ],
  },

  // ==================== TIER 10 — LV 99 TRANSCENDENT ====================
  {
    tier: 10,
    level: 99,
    title: 'Campeões de Valhalla',
    subtitle: 'Quarteto Lendário Transcendente Lv 99',
    arenaMapId: 'prontera',
    rankLabel: 'Lendário',
    accentClass: 'border-fuchsia-400/80 text-fuchsia-200 bg-fuchsia-950/60',
    strategyNote:
      'O desafio supremo da Arena: Lorde, Arquimago, Atirador de Elite e Sumo-Sacerdote no nível máximo 99 com habilidades transcendentes completas.',
    rewards: {
      zeny: 750_000,
      achievementPoints: 150,
      items: [
        { itemId: 616, quantity: 1 },
        { itemId: 617, quantity: 2 },
      ],
    },
    team: [
      buildCpuHero({
        id: 'arena_t10_1',
        name: 'Siegfried',
        job: 'lord_knight',
        gender: 'male',
        hairStyle: 1,
        hairColor: 'blonde',
        baseLevel: 99,
        jobLevel: 70,
        baseStats: { str: 88, agi: 58, vit: 82, int: 10, dex: 56, luk: 1 },
        equipment: { weapon: 1160, shield: 2111, armor: 2317, garment: 2505, footgear: 2405, headTop: 5171, headMid: 2202, acc1: 2621, acc2: 2601 },
        equippedRefines: { weapon: 5, armor: 5, shield: 5, garment: 5, footgear: 5 },
        skills: {
          sm_sword: 10,
          sm_bash: 10,
          kn_bowlingbash: 10,
          lk_aurablade: 5,
          lk_concentration: 5,
          lk_spiralpierce: 5,
        },
        activeSkillLoadout: ['lk_aurablade', 'lk_concentration', 'lk_spiralpierce', 'kn_bowlingbash'],
      }),
      buildCpuHero({
        id: 'arena_t10_2',
        name: 'Morgana',
        job: 'high_wizard',
        gender: 'female',
        hairStyle: 14,
        hairColor: 'violet',
        baseLevel: 99,
        jobLevel: 70,
        baseStats: { str: 1, agi: 12, vit: 52, int: 99, dex: 94, luk: 1 },
        equipment: { weapon: 1616, armor: 2332, garment: 2521, footgear: 2404, headTop: 5002, headMid: 2286, acc1: 2602, acc2: 2607 },
        equippedRefines: { weapon: 5, armor: 5, garment: 5, footgear: 4 },
        skills: {
          wz_stormgust: 10,
          wz_meteor: 10,
          wz_jupitel: 10,
          hw_magicpower: 10,
          hw_napalmvulcan: 5,
        },
        activeSkillLoadout: ['hw_magicpower', 'wz_stormgust', 'wz_meteor', 'wz_jupitel'],
      }),
      buildCpuHero({
        id: 'arena_t10_3',
        name: 'Artemis',
        job: 'sniper',
        gender: 'female',
        hairStyle: 3,
        hairColor: 'silver',
        baseLevel: 99,
        jobLevel: 70,
        baseStats: { str: 1, agi: 86, vit: 42, int: 24, dex: 99, luk: 28 },
        equipment: { weapon: 1718, ammo: 1765, armor: 2330, garment: 2505, footgear: 2404, headTop: 2285, headMid: 2286, acc1: 2607, acc2: 2607 },
        equippedRefines: { weapon: 5, armor: 5, garment: 4, footgear: 4 },
        skills: {
          ac_owl: 10,
          ac_vulture: 10,
          ac_concentration: 10,
          ac_double: 10,
          sn_sight: 10,
          sn_windwalk: 10,
          sn_sharpshooting: 5,
          sn_falconassault: 5,
        },
        activeSkillLoadout: ['sn_sight', 'sn_sharpshooting', 'sn_falconassault', 'ac_double'],
      }),
      buildCpuHero({
        id: 'arena_t10_4',
        name: 'Valeria',
        job: 'high_priest',
        gender: 'female',
        hairStyle: 2,
        hairColor: 'blonde',
        baseLevel: 99,
        jobLevel: 70,
        baseStats: { str: 4, agi: 18, vit: 86, int: 96, dex: 76, luk: 1 },
        equipment: { weapon: 1551, shield: 2111, armor: 2321, garment: 2521, footgear: 2404, headTop: 5022, headLow: 2269, acc1: 2602, acc2: 2607 },
        equippedRefines: { armor: 5, shield: 5, garment: 5, footgear: 4 },
        skills: {
          al_heal: 10,
          al_blessing: 10,
          al_incagi: 10,
          pr_kyrie: 10,
          pr_sanctuary: 7,
          hp_assumptio: 5,
          hp_meditatio: 10,
        },
        activeSkillLoadout: ['hp_assumptio', 'al_blessing', 'pr_sanctuary', 'al_heal'],
        tacticalMode: 'backline',
      }),
    ],
  },
];

export function getArenaTierDef(tier: number): ArenaTierDef | undefined {
  return ARENA_TIERS.find((t) => t.tier === tier);
}

export function isArenaTierUnlocked(
  tier: number,
  clearedTiers: number[] | undefined,
  adminMode = false
): boolean {
  if (tier <= 1) return true;
  if (adminMode) return true;
  const set = new Set(clearedTiers ?? []);
  return set.has(tier - 1);
}

export function getNextRecommendedArenaTier(clearedTiers: number[] | undefined): number {
  const set = new Set(clearedTiers ?? []);
  for (const def of ARENA_TIERS) {
    if (!set.has(def.tier)) return def.tier;
  }
  return ARENA_TIERS[ARENA_TIERS.length - 1].tier;
}

let cachedArenaBossCatalog: ArenaBossEntry[] | null = null;

export function getArenaBossCatalog(): ArenaBossEntry[] {
  if (cachedArenaBossCatalog) return cachedArenaBossCatalog;

  const mapIdsByMob = new Map<number, string[]>();
  for (const map of Object.values(MAPS_DB)) {
    if (map.isTown) continue;
    for (const sp of map.spawns) {
      const mob = MONSTERS_DB[sp.mobId];
      if (!mob) continue;
      const isMvp = mob.behavior.includes('MVP Boss');
      const isMiniboss = !isMvp && mob.behavior.includes('Mini-Boss');
      if (!isMvp && !isMiniboss) continue;
      const list = mapIdsByMob.get(mob.id) ?? [];
      if (!list.includes(map.id)) list.push(map.id);
      mapIdsByMob.set(mob.id, list);
    }
  }

  const entries: ArenaBossEntry[] = [];
  for (const [mobId, mapIds] of mapIdsByMob.entries()) {
    const mob = MONSTERS_DB[mobId];
    if (!mob || mapIds.length === 0) continue;
    const category: ArenaBossCategory = mob.behavior.includes('MVP Boss') ? 'mvp' : 'miniboss';
    entries.push({
      mobId,
      mob,
      category,
      mapIds,
      arenaMapId: mapIds[0],
    });
  }

  entries.sort((a, b) => a.mob.level - b.mob.level || a.mob.name.localeCompare(b.mob.name));
  cachedArenaBossCatalog = entries;
  return entries;
}

export function getArenaBossesByCategory(category: ArenaBossCategory): ArenaBossEntry[] {
  return getArenaBossCatalog().filter((e) => e.category === category);
}

export function getArenaBossEntry(mobId: number): ArenaBossEntry | undefined {
  return getArenaBossCatalog().find((e) => e.mobId === mobId);
}

export function isArenaBossUnlocked(
  entry: ArenaBossEntry,
  mapCompletedDifficulties: Record<string, MapDifficulty[]> | undefined,
  adminMode = false
): boolean {
  if (adminMode) return true;
  if (!mapCompletedDifficulties) return false;
  return entry.mapIds.some((mapId) => (mapCompletedDifficulties[mapId] ?? []).includes('insane'));
}
