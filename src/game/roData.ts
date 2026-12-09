import {
  BaseStats,
  BuildBlueprint,
  DerivedStats,
  ElementType,
  JobClass,
  SkillDefinition,
} from './types';

/**
 * Exact Classic Ragnarok Online (Pre-Renewal) status point cost calculator.
 * Raising a stat from N to N+1 costs floor((N - 1) / 10) + 2 points.
 * Base Lv 99 Non-Transcendent total points: 1,273 (48 start + 1,225 gained).
 * Base Lv 99 Transcendent total points: 1,325 (100 start + 1,225 gained).
 */
export function calcStatUpgradeCost(statValue: number): number {
  let total = 0;
  for (let n = 1; n < statValue; n++) {
    total += Math.floor((n - 1) / 10) + 2;
  }
  return total;
}

export function calcTotalStatPointsUsed(stats: BaseStats): number {
  return (
    calcStatUpgradeCost(stats.str) +
    calcStatUpgradeCost(stats.agi) +
    calcStatUpgradeCost(stats.vit) +
    calcStatUpgradeCost(stats.int) +
    calcStatUpgradeCost(stats.dex) +
    calcStatUpgradeCost(stats.luk)
  );
}

export function getStatPointBudget(isTranscendent: boolean): number {
  return isTranscendent ? 1325 : 1273;
}

// Authentic Pre-Renewal Base HP/SP job coefficients at Lv 99 (tuned to match classic Lv99 PvP pools)
const JOB_HP_BASE: Record<JobClass, { base99: number; transMult: number; spBase99: number }> = {
  sniper: { base99: 4320, transMult: 1.25, spBase99: 440 },
  paladin: { base99: 6350, transMult: 1.25, spBase99: 520 },
  wizard: { base99: 3550, transMult: 1.0, spBase99: 940 },
  priest: { base99: 4450, transMult: 1.0, spBase99: 860 },
  assassin: { base99: 5250, transMult: 1.0, spBase99: 390 },
  knight: { base99: 6900, transMult: 1.0, spBase99: 350 },
};

const JOB_BASE_ASPD_DELAY: Record<JobClass, number> = {
  sniper: 1.05,
  paladin: 1.28,
  wizard: 1.55,
  priest: 1.48,
  assassin: 0.92,
  knight: 1.18,
};

export function computeDerivedStats(
  bp: BuildBlueprint,
  bonusStats?: Partial<BaseStats>,
  modifiers?: {
    aspdMult?: number;
    moveSpeedMult?: number;
    atkMult?: number;
    fleeBonus?: number;
    critBonus?: number;
    defMult?: number;
  }
): DerivedStats {
  const str = bp.baseStats.str + bp.jobBonuses.str + (bonusStats?.str ?? 0);
  const agi = bp.baseStats.agi + bp.jobBonuses.agi + (bonusStats?.agi ?? 0);
  const vit = bp.baseStats.vit + bp.jobBonuses.vit + (bonusStats?.vit ?? 0);
  const intStat = bp.baseStats.int + bp.jobBonuses.int + (bonusStats?.int ?? 0);
  const dex = bp.baseStats.dex + bp.jobBonuses.dex + (bonusStats?.dex ?? 0);
  const luk = bp.baseStats.luk + bp.jobBonuses.luk + (bonusStats?.luk ?? 0);

  const coeff = JOB_HP_BASE[bp.job];
  // Classic RO HP formula: BaseHP * (1 + VIT * 0.01) * TransMult (+ Faith Lv10 +2000 for Paladin, + Pecopeco/HP gear)
  const faithBonus = bp.job === 'paladin' ? 2000 : 0;
  const gearHpMult = bp.job === 'paladin' || bp.job === 'knight' ? 1.12 : 1.08; // Matyr / Verit / Green Ferus card equivalent
  const maxHp = Math.round(
    (coeff.base99 * (1 + vit * 0.01) * coeff.transMult + faithBonus) * gearHpMult
  );
  const maxSp = Math.round(coeff.spBase99 * (1 + intStat * 0.01) * coeff.transMult);

  // Classic RO ATK (Bow uses DEX primary; Melee uses STR primary)
  const isRanged = bp.job === 'sniper';
  const primaryStat = isRanged ? dex : str;
  const secondaryStat = isRanged ? str : dex;
  const statBonusSq = Math.floor(primaryStat / 10) ** 2;
  const statusAtk = primaryStat + statBonusSq + Math.floor(secondaryStat / 5) + Math.floor(luk / 5);
  const atkMult = modifiers?.atkMult ?? 1;
  const atkMin = Math.round((statusAtk + bp.weaponAtk * 0.85) * atkMult);
  const atkMax = Math.round((statusAtk + bp.weaponAtk * 1.18) * atkMult);

  // Classic RO MATK: INT + (INT/7)^2 min, INT + (INT/5)^2 max
  const matkMin = Math.round((intStat + Math.floor(intStat / 7) ** 2) * (1 + bp.weaponMatkBonus));
  const matkMax = Math.round((intStat + Math.floor(intStat / 5) ** 2) * (1 + bp.weaponMatkBonus));

  // Classic RO DEF/MDEF
  const defMult = modifiers?.defMult ?? 1;
  const hardDef = Math.max(5, Math.round(bp.armorHardDef * defMult));
  const softDef = Math.max(5, Math.round(vit * 0.8 * defMult));
  const hardMdef = bp.armorHardMdef;
  const softMdef = Math.round(intStat + vit * 0.5);

  // Classic RO HIT / FLEE / CRIT (Katar doubles Crit rate!)
  const hit = 99 + dex + (bp.job === 'sniper' ? 20 : 10);
  const flee =
    99 +
    agi +
    (bp.job === 'assassin' ? 30 : 0) + // Improve Dodge Lv10
    (bp.job === 'sniper' ? 10 : 0) +
    (modifiers?.fleeBonus ?? 0);

  const rawCrit = 1 + luk * 0.3 + (modifiers?.critBonus ?? 0);
  const crit = Math.min(88, Math.round(bp.job === 'assassin' ? rawCrit * 2.1 + 14 : rawCrit));

  // Classic RO ASPD (150 - 190 scale)
  const baseDelay = JOB_BASE_ASPD_DELAY[bp.job];
  const agiDexReduction = (agi * 0.0044 + dex * 0.0012);
  const rawInterval = Math.max(0.28, baseDelay * (1 - Math.min(0.62, agiDexReduction)));
  const attackInterval = Math.max(0.24, rawInterval / (modifiers?.aspdMult ?? 1));
  const aspd = Math.min(190, Math.round(200 - attackInterval * 25));

  // Classic RO Cast Time reduction: 1 - DEX / 150 (min 0.14 for authentic fast-cast feel)
  const castTimeMultiplier = Math.max(0.14, 1 - dex / 150);

  // Move speed in arena cells/sec
  const baseMove = bp.job === 'assassin' ? 3.55 : bp.job === 'knight' ? 3.35 : 3.0;
  const moveSpeed = baseMove * (modifiers?.moveSpeedMult ?? 1);

  return {
    maxHp,
    maxSp,
    atkMin,
    atkMax,
    matkMin,
    matkMax,
    hardDef,
    softDef,
    hardMdef,
    softMdef,
    hit,
    flee,
    crit,
    aspd,
    attackInterval,
    moveSpeed,
    castTimeMultiplier,
    attackRange: bp.attackRange,
  };
}

/**
 * Classic RO Elemental Table (simplified for PvP skills: Frozen targets count as Water Lv1 -> Wind deals 175%!)
 */
export function getElementalMultiplier(
  attackElement: ElementType,
  defenderFrozen: boolean
): number {
  if (defenderFrozen) {
    if (attackElement === 'wind') return 1.75; // Iconic Storm Gust -> Jupitel Thunder / LoV combo!
    if (attackElement === 'water') return 0.25;
    if (attackElement === 'fire') return 0.5;
  }
  return 1.0;
}

export const SKILLS: Record<string, SkillDefinition> = {
  // === SNIPER ===
  doubleStrafe: {
    id: 'doubleStrafe',
    name: 'Rajada de Flechas',
    roName: 'Double Strafe !!',
    spCost: 12,
    castTime: 0,
    cooldown: 1.5,
    afterCastDelay: 0.35,
    range: 8.6,
    element: 'neutral',
    description: 'Dispara 2 flechas instantâneas causando 380% de ATQ.',
  },
  sharpshooting: {
    id: 'sharpshooting',
    name: 'Tiro Preciso',
    roName: 'Focused Arrow Strike !!',
    spCost: 30,
    castTime: 1.6,
    cooldown: 6.0,
    afterCastDelay: 0.55,
    range: 9.2,
    element: 'neutral',
    description: 'Flecha perfurante em linha com bônus de crítico e 450% ATQ.',
  },
  trueSight: {
    id: 'trueSight',
    name: 'Visão Real',
    roName: 'True Sight !!',
    spCost: 40,
    castTime: 0,
    cooldown: 24,
    afterCastDelay: 0.4,
    range: 0,
    element: 'neutral',
    description: '+5 em todos atributos, +20% ATQ e +10% Crítico.',
  },
  windWalk: {
    id: 'windWalk',
    name: 'Caminho do Vento',
    roName: 'Wind Walk !!',
    spCost: 46,
    castTime: 0,
    cooldown: 26,
    afterCastDelay: 0.4,
    range: 0,
    element: 'wind',
    description: 'Aumenta Velocidade de Movimento e Esquiva do time.',
  },
  ankleSnare: {
    id: 'ankleSnare',
    name: 'Armadilha Extenuante',
    roName: 'Ankle Snare !!',
    spCost: 12,
    castTime: 0,
    cooldown: 8.5,
    afterCastDelay: 0.35,
    range: 3.5,
    element: 'neutral',
    description: 'Armadilha no chão que prende inimigos corpo-a-corpo por 3.8s.',
  },

  // === PALADIN ===
  devotion: {
    id: 'devotion',
    name: 'Redenção',
    roName: 'Devotion !!',
    spCost: 25,
    castTime: 1.2,
    cooldown: 14,
    afterCastDelay: 0.45,
    range: 7.5,
    element: 'holy',
    description: 'Absorve todo o dano recebido pelos aliados vinculados.',
  },
  autoGuard: {
    id: 'autoGuard',
    name: 'Bloqueio',
    roName: 'Auto Guard !!',
    spCost: 24,
    castTime: 0,
    cooldown: 22,
    afterCastDelay: 0.35,
    range: 0,
    element: 'neutral',
    description: '30% de chance de bloquear completamente ataques físicos.',
  },
  shieldBoomerang: {
    id: 'shieldBoomerang',
    name: 'Choque Rápido',
    roName: 'Rapid Smiting !!',
    spCost: 30,
    castTime: 0.9,
    cooldown: 3.4,
    afterCastDelay: 0.45,
    range: 6.4,
    element: 'neutral',
    description: 'Arremessa o escudo sagrado com alto dano e chance de atordoar.',
  },
  grandCross: {
    id: 'grandCross',
    name: 'Crux Magnum',
    roName: 'Grand Cross !!',
    spCost: 65,
    castTime: 2.3,
    cooldown: 11.5,
    afterCastDelay: 0.8,
    range: 3.6,
    element: 'holy',
    description: 'Invoca uma cruz sagrada radiante no chão causando dano Sagrado em área.',
  },

  // === WIZARD ===
  stormGust: {
    id: 'stormGust',
    name: 'Nevasca',
    roName: 'Storm Gust !!',
    spCost: 78,
    castTime: 4.8,
    cooldown: 8.0,
    afterCastDelay: 0.9,
    range: 8.0,
    element: 'water',
    description: 'Tempestade de gelo em área que empurra e congela inimigos.',
  },
  jupitelThunder: {
    id: 'jupitelThunder',
    name: 'Trovão de Júpiter',
    roName: 'Jupitel Thunder !!',
    spCost: 47,
    castTime: 2.3,
    cooldown: 2.8,
    afterCastDelay: 0.5,
    range: 8.2,
    element: 'wind',
    description: 'Rajada elétrica que empurra e causa 175% de dano em alvos congelados.',
  },
  lordOfVermilion: {
    id: 'lordOfVermilion',
    name: 'Ira de Thor',
    roName: 'Lord of Vermilion !!',
    spCost: 85,
    castTime: 5.2,
    cooldown: 11.0,
    afterCastDelay: 0.9,
    range: 8.0,
    element: 'wind',
    description: 'Chuva massiva de relâmpagos em grande área.',
  },
  safetyWall: {
    id: 'safetyWall',
    name: 'Escudo Mágico',
    roName: 'Safety Wall !!',
    spCost: 40,
    castTime: 1.0,
    cooldown: 9.5,
    afterCastDelay: 0.4,
    range: 3.0,
    element: 'ghost',
    description: 'Cria um pilar místico que bloqueia ataques corpo-a-corpo.',
  },
  energyCoat: {
    id: 'energyCoat',
    name: 'Proteção Arcana',
    roName: 'Energy Coat !!',
    spCost: 30,
    castTime: 0,
    cooldown: 35,
    afterCastDelay: 0.3,
    range: 0,
    element: 'neutral',
    description: 'Reduz dano físico recebido consumindo SP.',
  },

  // === PRIEST ===
  heal: {
    id: 'heal',
    name: 'Curar',
    roName: 'Heal !!',
    spCost: 40,
    castTime: 0,
    cooldown: 1.35,
    afterCastDelay: 0.45,
    range: 7.8,
    element: 'holy',
    description: 'Restaura grande quantidade de HP de um aliado.',
  },
  kyrieEleison: {
    id: 'kyrieEleison',
    name: 'Kyrie Eleison',
    roName: 'Kyrie Eleison !!',
    spCost: 35,
    castTime: 0.9,
    cooldown: 6.5,
    afterCastDelay: 0.45,
    range: 7.6,
    element: 'holy',
    description: 'Barreira sagrada que absorve golpes físicos e dano.',
  },
  blessing: {
    id: 'blessing',
    name: 'Bênção',
    roName: 'Blessing !!',
    spCost: 64,
    castTime: 0,
    cooldown: 18,
    afterCastDelay: 0.35,
    range: 7.8,
    element: 'holy',
    description: '+10 FOR, INT e DES no aliado (remove efeitos negativos).',
  },
  increaseAgi: {
    id: 'increaseAgi',
    name: 'Aumentar Agilidade',
    roName: 'Increase AGI !!',
    spCost: 45,
    castTime: 0.6,
    cooldown: 18,
    afterCastDelay: 0.35,
    range: 7.8,
    element: 'holy',
    description: '+12 AGI e +25% Velocidade de Movimento.',
  },
  lexAeterna: {
    id: 'lexAeterna',
    name: 'Lex Aeterna',
    roName: 'Lex Aeterna !!',
    spCost: 10,
    castTime: 0,
    cooldown: 4.8,
    afterCastDelay: 0.85,
    range: 7.6,
    element: 'holy',
    description: 'Marca o inimigo para receber o DOBRO de dano no próximo golpe!',
  },
  pneuma: {
    id: 'pneuma',
    name: 'Escudo Sagrado',
    roName: 'Pneuma !!',
    spCost: 10,
    castTime: 0,
    cooldown: 9.0,
    afterCastDelay: 0.4,
    range: 7.5,
    element: 'holy',
    description: 'Nuvem sagrada que bloqueia 100% dos ataques físicos à distância.',
  },
  sanctuary: {
    id: 'sanctuary',
    name: 'Santuário',
    roName: 'Sanctuary !!',
    spCost: 42,
    castTime: 2.2,
    cooldown: 11.5,
    afterCastDelay: 0.5,
    range: 6.5,
    element: 'holy',
    description: 'Área sagrada no chão que cura todos os aliados continuamente.',
  },

  // === ASSASSIN ===
  cloaking: {
    id: 'cloaking',
    name: 'Furtividade',
    roName: 'Cloaking !!',
    spCost: 15,
    castTime: 0,
    cooldown: 9.5,
    afterCastDelay: 0.25,
    range: 0,
    element: 'neutral',
    description: 'Fica furtivo e avança em alta velocidade até a retaguarda inimiga.',
  },
  sonicBlow: {
    id: 'sonicBlow',
    name: 'Lâminas Destruidoras',
    roName: 'Sonic Blow !!',
    spCost: 34,
    castTime: 0,
    cooldown: 3.4,
    afterCastDelay: 0.7,
    range: 2.3,
    element: 'neutral',
    description: '8 golpes ultrarrápidos com Katar (800% ATQ) com chance de atordoar.',
  },
  grimtooth: {
    id: 'grimtooth',
    name: 'Tocaia',
    roName: 'Grimtooth !!',
    spCost: 8,
    castTime: 0,
    cooldown: 3.8,
    afterCastDelay: 0.35,
    range: 5.2,
    element: 'neutral',
    description: 'Espinhos sombrios pelo chão atingindo alvos à média distância.',
  },
  enchantPoison: {
    id: 'enchantPoison',
    name: 'Envenenar Arma',
    roName: 'Enchant Poison !!',
    spCost: 20,
    castTime: 0,
    cooldown: 22,
    afterCastDelay: 0.25,
    range: 0,
    element: 'poison',
    description: 'Encanta as Katars com veneno, causando dano contínuo.',
  },

  // === KNIGHT ===
  twoHandQuicken: {
    id: 'twoHandQuicken',
    name: 'Rapidez com Duas Mãos',
    roName: 'Two-Hand Quicken !!',
    spCost: 50,
    castTime: 0,
    cooldown: 28,
    afterCastDelay: 0.3,
    range: 0,
    element: 'neutral',
    description: 'Aumenta drasticamente a velocidade de ataque com espada de duas mãos.',
  },
  endure: {
    id: 'endure',
    name: 'Vigor',
    roName: 'Endure !!',
    spCost: 10,
    castTime: 0,
    cooldown: 14,
    afterCastDelay: 0.25,
    range: 0,
    element: 'neutral',
    description: 'Ignora travamento por golpes e aumenta MDEF.',
  },
  bowlingBash: {
    id: 'bowlingBash',
    name: 'Impacto de Tyr',
    roName: 'Bowling Bash !!',
    spCost: 22,
    castTime: 0.45,
    cooldown: 3.2,
    afterCastDelay: 0.55,
    range: 2.5,
    element: 'neutral',
    description: 'Golpe duplo em área (500% x2) com forte empurrão.',
  },
  bash: {
    id: 'bash',
    name: 'Golpe Fulminante',
    roName: 'Bash !!',
    spCost: 15,
    castTime: 0,
    cooldown: 2.4,
    afterCastDelay: 0.4,
    range: 2.2,
    element: 'neutral',
    description: 'Golpe pesado (400% ATQ) com alta chance de Atordoar (Ataque Fatal).',
  },
  provoke: {
    id: 'provoke',
    name: 'Provocar',
    roName: 'Provoke !!',
    spCost: 13,
    castTime: 0,
    cooldown: 8.5,
    afterCastDelay: 0.3,
    range: 6.5,
    element: 'neutral',
    description: 'Reduz a DEF do inimigo em 40% e interrompe foco.',
  },
  magnumBreak: {
    id: 'magnumBreak',
    name: 'Impacto Explosivo',
    roName: 'Magnum Break !!',
    spCost: 30,
    castTime: 0,
    cooldown: 7.5,
    afterCastDelay: 0.55,
    range: 2.8,
    element: 'fire',
    description: 'Explosão de fogo em volta que afasta inimigos e adiciona dano Fogo.',
  },
};

/**
 * All 6 Lv 99 Classic Ragnarok Online Builds.
 * Every single build strictly respects the Pre-Renewal Lv 99 Status Point cap:
 * - Non-Transcendent (Wizard, Priest, Assassin, Knight): <= 1,273 pts
 * - Transcendent (Sniper, Paladin): <= 1,325 pts
 */
export const TEAM_BUILDS: BuildBlueprint[] = [
  // ================= TEAM 1 (BLUE) =================
  {
    id: 't1-sniper',
    job: 'sniper',
    name: 'Sniper',
    title: 'Atirador de Elite',
    team: 1,
    baseLevel: 99,
    jobLevel: 70,
    isTranscendent: true,
    // DEX 99 (628) + AGI 88 (510) + VIT 40 (135) + INT 20 (47) + STR 1 (0) + LUK 1 (0) = 1320 / 1325
    baseStats: { str: 1, agi: 88, vit: 40, int: 20, dex: 99, luk: 1 },
    jobBonuses: { str: 4, agi: 11, vit: 3, int: 5, dex: 14, luk: 8 },
    weaponName: '+7 Arco Composto [4]',
    weaponAtk: 138,
    weaponMatkBonus: 0,
    armorHardDef: 32,
    armorHardMdef: 8,
    attackRange: 8.2,
    spawnPos: { x: -6.8, y: -4.2 },
    roleTag: 'DPS Distância',
    skills: ['trueSight', 'windWalk', 'doubleStrafe', 'sharpshooting', 'ankleSnare'],
  },
  {
    id: 't1-paladin',
    job: 'paladin',
    name: 'Paladin',
    title: 'Paladino Redentor',
    team: 1,
    baseLevel: 99,
    jobLevel: 70,
    isTranscendent: true,
    // VIT 99 (628) + STR 68 (334) + DEX 68 (334) + INT 14 (29) + AGI 1 + LUK 1 = 1325 / 1325
    baseStats: { str: 68, agi: 1, vit: 99, int: 14, dex: 68, luk: 1 },
    jobBonuses: { str: 9, agi: 8, vit: 10, int: 7, dex: 8, luk: 3 },
    weaponName: 'Escudo da Valquíria + Lança',
    weaponAtk: 145,
    weaponMatkBonus: 0,
    armorHardDef: 64,
    armorHardMdef: 15,
    attackRange: 2.3,
    spawnPos: { x: -3.2, y: -0.3 },
    roleTag: 'Tank / Redenção',
    skills: ['autoGuard', 'devotion', 'shieldBoomerang', 'grandCross'],
  },
  {
    id: 't1-wizard',
    job: 'wizard',
    name: 'Wizard',
    title: 'Bruxo Elemental',
    team: 1,
    baseLevel: 99,
    jobLevel: 50,
    isTranscendent: false,
    // INT 99 (628) + DEX 98 (617) + VIT 13 (26) + STR 1 + AGI 1 + LUK 1 = 1271 / 1273
    baseStats: { str: 1, agi: 1, vit: 13, int: 99, dex: 98, luk: 1 },
    jobBonuses: { str: 1, agi: 8, vit: 1, int: 12, dex: 6, luk: 2 },
    weaponName: 'Cajado da Destruição',
    weaponAtk: 70,
    weaponMatkBonus: 0.25,
    armorHardDef: 24,
    armorHardMdef: 18,
    attackRange: 7.4,
    spawnPos: { x: -6.9, y: 4.1 },
    roleTag: 'Magia em Área',
    skills: ['energyCoat', 'safetyWall', 'stormGust', 'jupitelThunder', 'lordOfVermilion'],
  },

  // ================= TEAM 2 (RED) =================
  {
    id: 't2-knight',
    job: 'knight',
    name: 'Knight',
    title: 'Cavaleiro Espadachim',
    team: 2,
    baseLevel: 99,
    jobLevel: 50,
    isTranscendent: false,
    // STR 90 (530) + VIT 80 (430) + DEX 54 (221) + AGI 28 (78) + INT 7 (12) + LUK 1 = 1271 / 1273
    baseStats: { str: 90, agi: 28, vit: 80, int: 7, dex: 54, luk: 1 },
    jobBonuses: { str: 8, agi: 2, vit: 10, int: 0, dex: 6, luk: 4 },
    weaponName: '+7 Claymore Elemental',
    weaponAtk: 192,
    weaponMatkBonus: 0,
    armorHardDef: 56,
    armorHardMdef: 8,
    attackRange: 2.35,
    spawnPos: { x: 3.2, y: 0.4 },
    roleTag: 'Linha de Frente',
    skills: ['twoHandQuicken', 'endure', 'bowlingBash', 'bash', 'provoke', 'magnumBreak'],
  },
  {
    id: 't2-assassin',
    job: 'assassin',
    name: 'Assassin',
    title: 'Mercenário Katar',
    team: 2,
    baseLevel: 99,
    jobLevel: 50,
    isTranscendent: false,
    // AGI 92 (551) + STR 81 (440) + LUK 51 (200) + DEX 26 (70) + VIT 7 (12) + INT 1 = 1273 / 1273
    baseStats: { str: 81, agi: 92, vit: 7, int: 1, dex: 26, luk: 51 },
    jobBonuses: { str: 6, agi: 10, vit: 2, int: 4, dex: 8, luk: 0 },
    weaponName: '+7 Jur Especial [3]',
    weaponAtk: 148,
    weaponMatkBonus: 0,
    armorHardDef: 30,
    armorHardMdef: 6,
    attackRange: 2.0,
    spawnPos: { x: 5.7, y: -4.4 },
    roleTag: 'Assassino Crítico',
    skills: ['enchantPoison', 'cloaking', 'sonicBlow', 'grimtooth'],
  },
  {
    id: 't2-priest',
    job: 'priest',
    name: 'Priest',
    title: 'Sacerdote Suporte',
    team: 2,
    baseLevel: 99,
    jobLevel: 50,
    isTranscendent: false,
    // VIT 91 (540) + INT 86 (490) + DEX 56 (235) + STR 5 (8) + AGI 1 + LUK 1 = 1273 / 1273
    baseStats: { str: 5, agi: 1, vit: 91, int: 86, dex: 56, luk: 1 },
    jobBonuses: { str: 5, agi: 4, vit: 5, int: 5, dex: 4, luk: 7 },
    weaponName: 'Cajado da Cura',
    weaponAtk: 62,
    weaponMatkBonus: 0.15,
    armorHardDef: 38,
    armorHardMdef: 16,
    attackRange: 6.2,
    spawnPos: { x: 7.2, y: 3.8 },
    roleTag: 'Suporte / Cura',
    skills: ['heal', 'kyrieEleison', 'blessing', 'increaseAgi', 'lexAeterna', 'pneuma', 'sanctuary'],
  },
];
