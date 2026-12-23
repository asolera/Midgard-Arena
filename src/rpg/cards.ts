import { BaseStats, EquipSlot, MonsterRace, MonsterSize, PlayerCharacter, RoElement } from './types';
import { EP11_CARDS } from './ep11Expansion';
import { EP11_EXTRA_CARDS } from './ep11ItemsAndMobs';

export type CardCompoundSlot =
  | 'weapon'
  | 'shield'
  | 'armor'
  | 'garment'
  | 'footgear'
  | 'headgear'
  | 'accessory';

export type CardOnHitStatus = 'stun' | 'blind' | 'sleep' | 'silence' | 'poison' | 'curse';

export interface CardEffectDef {
  id: number;
  compoundSlot: CardCompoundSlot;
  summary: string;
  bonusStats?: Partial<BaseStats>;
  bonusAtk?: number;
  bonusDef?: number;
  bonusMdef?: number;
  bonusMaxHp?: number;
  bonusMaxHpPct?: number;
  bonusMaxSp?: number;
  bonusMaxSpPct?: number;
  bonusHit?: number;
  bonusFlee?: number;
  bonusPerfectDodge?: number;
  bonusCrit?: number;
  critDmgPct?: number;
  spRegenPct?: number;
  spCostPct?: number;
  armorElement?: RoElement;
  dmgVsRace?: Partial<Record<MonsterRace, number>>;
  dmgVsElement?: Partial<Record<RoElement, number>>;
  dmgVsSize?: Partial<Record<MonsterSize, number>>;
  resistRace?: Partial<Record<MonsterRace, number>>;
  resistElement?: Partial<Record<RoElement, number>>;
  resistSize?: Partial<Record<MonsterSize, number>>;
  resistRangedPct?: number;
  nullifyMagic?: boolean;
  reflectMeleePct?: number;
  drainHpChance?: number;
  drainHpPct?: number;
  onHitStatus?: { status: CardOnHitStatus; chance: number };
  bonusZenyOnKillChance?: number;
  bonusZenyOnKillAmount?: number;
  bonusDropChancePct?: number;
  uninterruptibleCast?: boolean;
  castTimePct?: number;
}

export interface AggregatedCardBonuses {
  bonusStats: BaseStats;
  bonusAtk: number;
  bonusDef: number;
  bonusMdef: number;
  bonusMaxHp: number;
  bonusMaxHpPct: number;
  bonusMaxSp: number;
  bonusMaxSpPct: number;
  bonusHit: number;
  bonusFlee: number;
  bonusPerfectDodge: number;
  bonusCrit: number;
  critDmgPct: number;
  spRegenPct: number;
  spCostPct: number;
  armorElement: RoElement | null;
  dmgVsRace: Partial<Record<MonsterRace, number>>;
  dmgVsElement: Partial<Record<RoElement, number>>;
  dmgVsSize: Partial<Record<MonsterSize, number>>;
  resistRace: Partial<Record<MonsterRace, number>>;
  resistElement: Partial<Record<RoElement, number>>;
  resistSize: Partial<Record<MonsterSize, number>>;
  resistRangedPct: number;
  nullifyMagic: boolean;
  reflectMeleePct: number;
  drainHpChance: number;
  drainHpPct: number;
  onHitStatuses: { status: CardOnHitStatus; chance: number }[];
  bonusZenyOnKillChance: number;
  bonusZenyOnKillAmount: number;
  bonusDropChancePct: number;
  uninterruptibleCast: boolean;
  castTimePct: number;
}

export const CARD_COMPOUND_LABELS: Record<CardCompoundSlot, string> = {
  weapon: 'Arma (Weapon)',
  shield: 'Escudo (Shield)',
  armor: 'Armadura (Armor)',
  garment: 'Capa (Garment)',
  footgear: 'Calçado (Shoes)',
  headgear: 'Headgear (Chapéu)',
  accessory: 'Acessório (Accessory)',
};

export function doesCardFitEquipSlot(cardId: number, equipSlot: EquipSlot | undefined): boolean {
  if (!equipSlot) return false;
  const def = CARD_EFFECTS_DB[cardId];
  if (!def) return false;
  switch (def.compoundSlot) {
    case 'weapon':
      return equipSlot === 'weapon';
    case 'shield':
      return equipSlot === 'shield';
    case 'armor':
      return equipSlot === 'armor';
    case 'garment':
      return equipSlot === 'garment';
    case 'footgear':
      return equipSlot === 'footgear';
    case 'headgear':
      return equipSlot === 'headTop' || equipSlot === 'headMid';
    case 'accessory':
      return equipSlot === 'acc1' || equipSlot === 'acc2';
    default:
      return false;
  }
}

export function normalizeCardList(cards?: number[]): number[] {
  if (!Array.isArray(cards) || cards.length === 0) return [];
  return cards.filter((id) => typeof id === 'number' && Number.isFinite(id) && id > 0);
}

export function cardsEqual(a?: number[], b?: number[]): boolean {
  const la = normalizeCardList(a);
  const lb = normalizeCardList(b);
  if (la.length !== lb.length) return false;
  for (let i = 0; i < la.length; i++) {
    if (la[i] !== lb[i]) return false;
  }
  return true;
}

export function getItemStackKey(itemId: number, refine?: number, cards?: number[]): string {
  const ref = refine && refine > 0 ? Math.floor(refine) : 0;
  const normCards = normalizeCardList(cards);
  return `${itemId}_${ref}_${normCards.join('-')}`;
}

export const CARD_EFFECTS_DB: Record<number, CardEffectDef> = {
  // ===== PRONTERA & EARLY FIELDS =====
  4001: { id: 4001, compoundSlot: 'armor', summary: 'LUK +2, Esquiva Perfeita +1.', bonusStats: { luk: 2 }, bonusPerfectDodge: 1 },
  4002: { id: 4002, compoundSlot: 'weapon', summary: 'VIT +1, MaxHP +100.', bonusStats: { vit: 1 }, bonusMaxHp: 100 },
  4003: { id: 4003, compoundSlot: 'armor', summary: 'MaxHP +700.', bonusMaxHp: 700 },
  4004: { id: 4004, compoundSlot: 'weapon', summary: 'DEX +1, HIT +3.', bonusStats: { dex: 1 }, bonusHit: 3 },
  4005: { id: 4005, compoundSlot: 'weapon', summary: 'ATK +5, 5% chance de Cegar inimigos.', bonusAtk: 5, onHitStatus: { status: 'blind', chance: 0.05 } },
  4006: { id: 4006, compoundSlot: 'weapon', summary: 'LUK +1, CRIT +1, Esquiva Perfeita +1.', bonusStats: { luk: 1 }, bonusCrit: 1, bonusPerfectDodge: 1 },
  4007: { id: 4007, compoundSlot: 'weapon', summary: '+20% dano contra monstros Amorfo (Formless).', dmgVsRace: { Formless: 20 } },
  4008: { id: 4008, compoundSlot: 'armor', summary: 'STR +1, ATK +10.', bonusStats: { str: 1 }, bonusAtk: 10 },
  4009: { id: 4009, compoundSlot: 'armor', summary: 'VIT +1, MaxHP +100.', bonusStats: { vit: 1 }, bonusMaxHp: 100 },
  4010: { id: 4010, compoundSlot: 'garment', summary: 'FLEE +10.', bonusFlee: 10 },
  4011: { id: 4011, compoundSlot: 'armor', summary: 'AGI +1.', bonusStats: { agi: 1 } },
  4012: { id: 4012, compoundSlot: 'shield', summary: 'MaxHP +400.', bonusMaxHp: 400 },
  4013: { id: 4013, compoundSlot: 'shield', summary: 'MaxHP +5%.', bonusMaxHpPct: 5 },
  4014: { id: 4014, compoundSlot: 'armor', summary: 'MaxHP +400, MaxSP +50.', bonusMaxHp: 400, bonusMaxSp: 50 },
  4016: { id: 4016, compoundSlot: 'weapon', summary: '5% chance de Atordoar (Stun) inimigos ao atacar.', onHitStatus: { status: 'stun', chance: 0.05 } },
  4021: { id: 4021, compoundSlot: 'armor', summary: 'DEX +1, ATK +5.', bonusStats: { dex: 1 }, bonusAtk: 5 },
  4022: { id: 4022, compoundSlot: 'accessory', summary: 'VIT +2.', bonusStats: { vit: 2 } },
  4023: { id: 4023, compoundSlot: 'armor', summary: 'INT +1.', bonusStats: { int: 1 } },
  4024: { id: 4024, compoundSlot: 'accessory', summary: 'STR +2.', bonusStats: { str: 2 } },
  4026: { id: 4026, compoundSlot: 'weapon', summary: 'AGI +1, FLEE +1.', bonusStats: { agi: 1 }, bonusFlee: 1 },
  4028: { id: 4028, compoundSlot: 'weapon', summary: 'ATK +5, 5% chance de infligir Sono (Sleep).', bonusAtk: 5, onHitStatus: { status: 'sleep', chance: 0.05 } },
  4029: { id: 4029, compoundSlot: 'weapon', summary: 'ATK +15, CRIT +1.', bonusAtk: 15, bonusCrit: 1 },
  4030: { id: 4030, compoundSlot: 'weapon', summary: '+20% dano contra monstros de propriedade Vento.', dmgVsElement: { wind: 20 } },
  4031: { id: 4031, compoundSlot: 'armor', summary: 'MaxHP +10%.', bonusMaxHpPct: 10 },
  4032: { id: 4032, compoundSlot: 'shield', summary: 'DEF +2.', bonusDef: 2 },
  4033: { id: 4033, compoundSlot: 'accessory', summary: 'Resistência a Veneno +15%, VIT +1.', bonusStats: { vit: 1 }, resistElement: { poison: 15 } },
  4034: { id: 4034, compoundSlot: 'accessory', summary: 'DEX +2.', bonusStats: { dex: 2 } },
  4036: { id: 4036, compoundSlot: 'weapon', summary: 'ATK +20.', bonusAtk: 20 },
  4037: { id: 4037, compoundSlot: 'weapon', summary: 'ATK +5, 5% chance de Envenenar inimigos.', bonusAtk: 5, onHitStatus: { status: 'poison', chance: 0.05 } },
  4039: { id: 4039, compoundSlot: 'headgear', summary: 'DEF +1, +20% resistência a Silêncio.', bonusDef: 1, bonusMdef: 1 },
  4040: { id: 4040, compoundSlot: 'accessory', summary: 'AGI +1, FLEE +3 (Clássica Creamy).', bonusStats: { agi: 1 }, bonusFlee: 3 },
  4041: { id: 4041, compoundSlot: 'headgear', summary: 'DEF +1, +20% resistência a Sono.', bonusDef: 1, bonusMdef: 1 },
  4042: { id: 4042, compoundSlot: 'armor', summary: 'DEF +2, -10% dano de propriedade Vento.', bonusDef: 2, resistElement: { wind: 10 } },
  4044: { id: 4044, compoundSlot: 'accessory', summary: 'FLEE +5, Esquiva Perfeita +2 (Clássica Smokie).', bonusFlee: 5, bonusPerfectDodge: 2 },
  4045: { id: 4045, compoundSlot: 'shield', summary: '-35% dano recebido de ataques à distância.', resistRangedPct: 35 },
  4047: { id: 4047, compoundSlot: 'armor', summary: 'Mini-Boss: Encanta Armadura com propriedade Fantasma (Ghost).', armorElement: 'ghost' },
  4048: { id: 4048, compoundSlot: 'accessory', summary: '5% chance de Envenenar ao atacar, ATK +5.', bonusAtk: 5, onHitStatus: { status: 'poison', chance: 0.05 } },
  4050: { id: 4050, compoundSlot: 'footgear', summary: 'AGI +2.', bonusStats: { agi: 2 } },
  4052: { id: 4052, compoundSlot: 'headgear', summary: 'INT +2.', bonusStats: { int: 2 } },
  4054: { id: 4054, compoundSlot: 'armor', summary: 'Mini-Boss: Encanta Armadura com propriedade Sagrado (Holy).', armorElement: 'holy' },
  4056: { id: 4056, compoundSlot: 'garment', summary: '-30% dano de propriedade Vento, FLEE +5.', resistElement: { wind: 30 }, bonusFlee: 5 },
  4057: { id: 4057, compoundSlot: 'weapon', summary: '+20% dano contra monstros Peixe (Fish).', dmgVsRace: { Fish: 20 } },
  4060: { id: 4060, compoundSlot: 'weapon', summary: '+20% dano contra monstros Bruto (Brute).', dmgVsRace: { Brute: 20 } },
  4062: { id: 4062, compoundSlot: 'weapon', summary: '+20% dano contra monstros de propriedade Veneno.', dmgVsElement: { poison: 20 } },
  4064: { id: 4064, compoundSlot: 'shield', summary: 'DEF +1, MDEF +2 (+20% resist. Petrificação).', bonusDef: 1, bonusMdef: 2 },
  4066: { id: 4066, compoundSlot: 'shield', summary: '-30% dano recebido de monstros Bruto (Brute).', resistRace: { Brute: 30 } },
  4068: { id: 4068, compoundSlot: 'weapon', summary: '+20% dano contra monstros Planta (Plant).', dmgVsRace: { Plant: 20 } },
  4069: { id: 4069, compoundSlot: 'weapon', summary: '+20% dano contra monstros de propriedade Água.', dmgVsElement: { water: 20 } },
  4070: { id: 4070, compoundSlot: 'footgear', summary: 'Regeneração de SP +15%.', spRegenPct: 15 },
  4071: { id: 4071, compoundSlot: 'garment', summary: '-30% dano de propriedade Morto-Vivo, FLEE +5.', resistElement: { undead: 30 }, bonusFlee: 5 },
  4072: { id: 4072, compoundSlot: 'weapon', summary: 'ATK +5, Arma indestrutível em combate.', bonusAtk: 5 },
  4074: { id: 4074, compoundSlot: 'shield', summary: '-30% dano recebido de monstros Inseto (Insect).', resistRace: { Insect: 30 } },
  4075: { id: 4075, compoundSlot: 'weapon', summary: 'ATK +5, 5% chance de Silenciar inimigos.', bonusAtk: 5, onHitStatus: { status: 'silence', chance: 0.05 } },
  4076: { id: 4076, compoundSlot: 'weapon', summary: 'ATK +5, 5% chance de Amaldiçoar inimigos.', bonusAtk: 5, onHitStatus: { status: 'curse', chance: 0.05 } },
  4051: { id: 4051, compoundSlot: 'accessory', summary: 'Esquiva Perfeita +5, AGI +1.', bonusPerfectDodge: 5, bonusStats: { agi: 1 } },
  4077: { id: 4077, compoundSlot: 'accessory', summary: 'A conjuração de magias não é interrompida ao receber dano. Tempo de conjuração +25%.', uninterruptibleCast: true, castTimePct: 25 },
  4078: { id: 4078, compoundSlot: 'armor', summary: 'VIT +3.', bonusStats: { vit: 3 } },
  4079: { id: 4079, compoundSlot: 'accessory', summary: 'STR +3.', bonusStats: { str: 3 } },
  4081: { id: 4081, compoundSlot: 'garment', summary: '-30% dano de propriedade Terra, FLEE +5.', resistElement: { earth: 30 }, bonusFlee: 5 },
  4082: { id: 4082, compoundSlot: 'weapon', summary: '+15% dano contra monstros Pequenos (Small), ATK +5.', dmgVsSize: { Small: 15 }, bonusAtk: 5 },
  4085: { id: 4085, compoundSlot: 'weapon', summary: '+20% dano contra monstros de propriedade Sagrado.', dmgVsElement: { holy: 20 } },
  4088: { id: 4088, compoundSlot: 'garment', summary: 'FLEE +5, AGI +1.', bonusFlee: 5, bonusStats: { agi: 1 } },
  4091: { id: 4091, compoundSlot: 'accessory', summary: 'STR +1, CRIT +4.', bonusStats: { str: 1 }, bonusCrit: 4 },
  4096: { id: 4096, compoundSlot: 'weapon', summary: 'ATK +10, 4% chance de Envenenar inimigos.', bonusAtk: 10, onHitStatus: { status: 'poison', chance: 0.04 } },
  4098: { id: 4098, compoundSlot: 'armor', summary: 'DEF +1, Encanta Armadura com propriedade Vento.', bonusDef: 1, armorElement: 'wind' },
  4101: { id: 4101, compoundSlot: 'armor', summary: 'DEF +1, Encanta Armadura com propriedade Terra.', bonusDef: 1, armorElement: 'earth' },
  4114: { id: 4114, compoundSlot: 'armor', summary: 'DEF +1, Encanta Armadura com propriedade Veneno.', bonusDef: 1, armorElement: 'poison' },
  4115: { id: 4115, compoundSlot: 'weapon', summary: '3% chance de absorver 15% do dano causado como HP.', drainHpChance: 0.03, drainHpPct: 0.15 },
  4117: { id: 4117, compoundSlot: 'weapon', summary: '+20% dano contra monstros Dragão (Dragon).', dmgVsRace: { Dragon: 20 } },
  4120: { id: 4120, compoundSlot: 'shield', summary: '-30% dano recebido de monstros Dragão (Dragon).', resistRace: { Dragon: 30 } },
  4121: { id: 4121, compoundSlot: 'weapon', summary: 'MVP: HIT +100.', bonusHit: 100 },
  4123: { id: 4123, compoundSlot: 'footgear', summary: 'MVP: Endure permanente (MDEF +10), MaxHP -25%.', bonusMdef: 10, bonusMaxHpPct: -25 },
  4128: { id: 4128, compoundSlot: 'shield', summary: 'MVP: Imunidade total a magias inimigas (Custo de SP +100%).', nullifyMagic: true, spCostPct: 100 },
  4135: { id: 4135, compoundSlot: 'armor', summary: 'MVP: Reflete 30% do dano físico corpo-a-corpo recebido.', reflectMeleePct: 30 },
  4143: { id: 4143, compoundSlot: 'headgear', summary: 'MVP: VIT +3, Imunidade a Atordoamento.', bonusStats: { vit: 3 }, bonusDef: 2 },
  4155: { id: 4155, compoundSlot: 'weapon', summary: '+30% dano contra monstros Humanoides (Goblins/Orcs).', dmgVsRace: { 'Demi-Human': 30 } },
  4157: { id: 4157, compoundSlot: 'weapon', summary: 'Dano Crítico +10%, CRIT +7.', critDmgPct: 10, bonusCrit: 7 },
  4159: { id: 4159, compoundSlot: 'garment', summary: 'AGI +2 (FLEE +20 se refino +9 ou mais).', bonusStats: { agi: 2 } },
  4174: { id: 4174, compoundSlot: 'garment', summary: 'Mini-Boss: -50% dano Neutro (+50% dano de outros elementos).', resistElement: { neutral: 50, fire: -50, water: -50, wind: -50, earth: -50, poison: -50, holy: -50, shadow: -50, ghost: -50, undead: -50 } },
  4178: { id: 4178, compoundSlot: 'garment', summary: 'AGI +1, FLEE +10.', bonusStats: { agi: 1 }, bonusFlee: 10 },
  4179: { id: 4179, compoundSlot: 'garment', summary: 'Mini-Boss: AGI +1 (FLEE +18 com Chonchon).', bonusStats: { agi: 1 }, bonusFlee: 5 },
  4183: { id: 4183, compoundSlot: 'garment', summary: 'Mini-Boss: STR +1 (FLEE +18 com Lunatic).', bonusStats: { str: 1 }, bonusFlee: 5 },
  4184: { id: 4184, compoundSlot: 'weapon', summary: '+30% dano contra monstros de propriedade Fogo.', dmgVsElement: { fire: 30 } },
  4192: { id: 4192, compoundSlot: 'weapon', summary: 'Dano Crítico +10%, CRIT +7.', critDmgPct: 10, bonusCrit: 7 },
  4196: { id: 4196, compoundSlot: 'accessory', summary: 'Chance extra de drop de itens (+5% drops).', bonusDropChancePct: 5 },
  4207: { id: 4207, compoundSlot: 'garment', summary: 'Mini-Boss: VIT +1, MaxHP +300.', bonusStats: { vit: 1 }, bonusMaxHp: 300 },
  4210: { id: 4210, compoundSlot: 'garment', summary: 'Mini-Boss: LUK +1 (FLEE +18 com Poring Card).', bonusStats: { luk: 1 } },
  4211: { id: 4211, compoundSlot: 'garment', summary: 'Mini-Boss: MDEF +3 (FLEE +18 com Rocker Card).', bonusMdef: 3 },
  4223: { id: 4223, compoundSlot: 'headgear', summary: 'DEF +1, +20% resistência a Atordoamento.', bonusDef: 1 },
  4236: { id: 4236, compoundSlot: 'garment', summary: 'Esquiva Perfeita +5, FLEE +10.', bonusPerfectDodge: 5, bonusFlee: 10 },
  4255: { id: 4255, compoundSlot: 'weapon', summary: '+30% dano contra monstros Humanoides (Orcs).', dmgVsRace: { 'Demi-Human': 30 } },
  4256: { id: 4256, compoundSlot: 'accessory', summary: 'DEX +1, +5% dano à distância.', bonusStats: { dex: 1 }, bonusAtk: 5 },
  4257: { id: 4257, compoundSlot: 'footgear', summary: 'AGI +1 (Esquiva Perfeita +5 para Gatuno).', bonusStats: { agi: 1 } },
  4283: { id: 4283, compoundSlot: 'accessory', summary: 'ATK +8, CRIT +2.', bonusAtk: 8, bonusCrit: 2 },
  4291: { id: 4291, compoundSlot: 'weapon', summary: '+30% dano contra monstros Humanoides (Kobolds).', dmgVsRace: { 'Demi-Human': 30 } },
  4292: { id: 4292, compoundSlot: 'weapon', summary: 'Dano Crítico +10%, CRIT +7.', critDmgPct: 10, bonusCrit: 7 },
  4296: { id: 4296, compoundSlot: 'headgear', summary: 'Chance de ganhar Zeny extra ao derrotar monstros.', bonusZenyOnKillChance: 0.25, bonusZenyOnKillAmount: 35 },
  4306: { id: 4306, compoundSlot: 'garment', summary: 'Mini-Boss: FLEE +1 (FLEE +18 com Roda Frog Card).', bonusFlee: 1 },
  4322: { id: 4322, compoundSlot: 'shield', summary: 'DEF +1, Reflete 5% do dano físico corpo-a-corpo recebido.', bonusDef: 1, reflectMeleePct: 5 },
  4375: { id: 4375, compoundSlot: 'garment', summary: '-10% dano Neutro, FLEE +10.', resistElement: { neutral: 10 }, bonusFlee: 10 },
  // ===== PRONTERA / MJOLNIR / BYALAN EXPANSION CARDS (PRE-RENEWAL) =====
  4019: { id: 4019, compoundSlot: 'weapon', summary: 'STR +1, ATK +3.', bonusStats: { str: 1 }, bonusAtk: 3 },
  4027: { id: 4027, compoundSlot: 'accessory', summary: 'AGI +2.', bonusStats: { agi: 2 } },
  4035: { id: 4035, compoundSlot: 'weapon', summary: '+20% dano contra monstros Humanoides (Demi-Human).', dmgVsRace: { 'Demi-Human': 20 } },
  4046: { id: 4046, compoundSlot: 'weapon', summary: 'ATK +5, 5% chance de Congelar/Atordoar inimigos.', bonusAtk: 5, onHitStatus: { status: 'stun', chance: 0.05 } },
  4059: { id: 4059, compoundSlot: 'weapon', summary: '+20% dano contra monstros Inseto (Insect).', dmgVsRace: { Insect: 20 } },
  4065: { id: 4065, compoundSlot: 'weapon', summary: '+20% dano contra monstros de propriedade Fogo.', dmgVsElement: { fire: 20 } },
  4067: { id: 4067, compoundSlot: 'armor', summary: 'DEF +1, Armadura indestrutível em combate.', bonusDef: 1 },
  4083: { id: 4083, compoundSlot: 'accessory', summary: 'ATK +8, +5% dano de propriedade Fogo (Clássica Marine Sphere).', bonusAtk: 8, dmgVsElement: { earth: 5 } },
  4084: { id: 4084, compoundSlot: 'garment', summary: '-30% dano de propriedade Água, FLEE +5.', resistElement: { water: 30 }, bonusFlee: 5 },
  4087: { id: 4087, compoundSlot: 'accessory', summary: 'MDEF +3, INT +1 (Clássica Obeaune).', bonusMdef: 3, bonusStats: { int: 1 } },
  4099: { id: 4099, compoundSlot: 'armor', summary: 'DEF +1, Encanta Armadura com propriedade Água.', bonusDef: 1, armorElement: 'water' },
  4105: { id: 4105, compoundSlot: 'armor', summary: 'Imunidade a Congelamento, -5% dano de propriedade Água.', resistElement: { water: 5 }, bonusMdef: 2 },
  4108: { id: 4108, compoundSlot: 'weapon', summary: '+20% dano contra monstros Demônio (Demon).', dmgVsRace: { Demon: 20 } },
  4110: { id: 4110, compoundSlot: 'weapon', summary: '+7% dano contra Humanoide, Bruto, Planta e Inseto.', dmgVsRace: { 'Demi-Human': 7, Brute: 7, Plant: 7, Insect: 7 } },
  4132: { id: 4132, compoundSlot: 'headgear', summary: 'MVP: INT +3, MDEF +5, dispensa Gemstones (Custo SP +25%).', bonusStats: { int: 3 }, bonusMdef: 5, spCostPct: 25 },
  4150: { id: 4150, compoundSlot: 'weapon', summary: 'Dano Crítico +10%, CRIT +7 (contra Bruto).', critDmgPct: 10, bonusCrit: 7 },
  4176: { id: 4176, compoundSlot: 'footgear', summary: 'Regeneração de SP +10%, MaxHP +5%.', spRegenPct: 10, bonusMaxHpPct: 5 },
  4186: { id: 4186, compoundSlot: 'weapon', summary: 'Dano Crítico +10%, CRIT +7 (contra Amorfo).', critDmgPct: 10, bonusCrit: 7 },
  4187: { id: 4187, compoundSlot: 'weapon', summary: 'Dano Crítico +10%, CRIT +7 (contra Demônio).', critDmgPct: 10, bonusCrit: 7 },
  ...EP11_CARDS,
  ...EP11_EXTRA_CARDS,
};

export function getCardEffect(cardId: number): CardEffectDef | undefined {
  return CARD_EFFECTS_DB[cardId];
}

export function getCardCompoundLabel(cardId: number): string {
  const eff = CARD_EFFECTS_DB[cardId];
  return eff ? CARD_COMPOUND_LABELS[eff.compoundSlot] : 'Equipamento';
}

export function createEmptyCardBonuses(): AggregatedCardBonuses {
  return {
    bonusStats: { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0 },
    bonusAtk: 0,
    bonusDef: 0,
    bonusMdef: 0,
    bonusMaxHp: 0,
    bonusMaxHpPct: 0,
    bonusMaxSp: 0,
    bonusMaxSpPct: 0,
    bonusHit: 0,
    bonusFlee: 0,
    bonusPerfectDodge: 0,
    bonusCrit: 0,
    critDmgPct: 0,
    spRegenPct: 0,
    spCostPct: 0,
    armorElement: null,
    dmgVsRace: {},
    dmgVsElement: {},
    dmgVsSize: {},
    resistRace: {},
    resistElement: {},
    resistSize: {},
    resistRangedPct: 0,
    nullifyMagic: false,
    reflectMeleePct: 0,
    drainHpChance: 0,
    drainHpPct: 0,
    onHitStatuses: [],
    bonusZenyOnKillChance: 0,
    bonusZenyOnKillAmount: 0,
    bonusDropChancePct: 0,
    uninterruptibleCast: false,
    castTimePct: 0,
  };
}

export function aggregateCharacterCardBonuses(char: PlayerCharacter): AggregatedCardBonuses {
  const agg = createEmptyCardBonuses();
  const equippedCards = char.equippedCards;
  if (!equippedCards) return agg;

  const allCardIds: number[] = [];

  for (const slot of Object.keys(equippedCards) as EquipSlot[]) {
    if (!char.equipment[slot]) continue;
    const cards = normalizeCardList(equippedCards[slot]);
    const slotRefine = char.equippedRefines?.[slot] ?? 0;

    for (const cardId of cards) {
      allCardIds.push(cardId);
      const eff = CARD_EFFECTS_DB[cardId];
      if (!eff) continue;

      if (eff.bonusStats) {
        agg.bonusStats.str += eff.bonusStats.str ?? 0;
        agg.bonusStats.agi += eff.bonusStats.agi ?? 0;
        agg.bonusStats.vit += eff.bonusStats.vit ?? 0;
        agg.bonusStats.int += eff.bonusStats.int ?? 0;
        agg.bonusStats.dex += eff.bonusStats.dex ?? 0;
        agg.bonusStats.luk += eff.bonusStats.luk ?? 0;
      }
      if (eff.bonusAtk) agg.bonusAtk += eff.bonusAtk;
      if (eff.bonusDef) agg.bonusDef += eff.bonusDef;
      if (eff.bonusMdef) agg.bonusMdef += eff.bonusMdef;
      if (eff.bonusMaxHp) agg.bonusMaxHp += eff.bonusMaxHp;
      if (eff.bonusMaxHpPct) agg.bonusMaxHpPct += eff.bonusMaxHpPct;
      if (eff.bonusMaxSp) agg.bonusMaxSp += eff.bonusMaxSp;
      if (eff.bonusMaxSpPct) agg.bonusMaxSpPct += eff.bonusMaxSpPct;
      if (eff.bonusHit) agg.bonusHit += eff.bonusHit;
      if (eff.bonusFlee) agg.bonusFlee += eff.bonusFlee;
      if (eff.bonusPerfectDodge) agg.bonusPerfectDodge += eff.bonusPerfectDodge;
      if (eff.bonusCrit) agg.bonusCrit += eff.bonusCrit;
      if (eff.critDmgPct) agg.critDmgPct += eff.critDmgPct;
      if (eff.spRegenPct) agg.spRegenPct += eff.spRegenPct;
      if (eff.spCostPct) agg.spCostPct += eff.spCostPct;
      if (eff.armorElement && slot === 'armor') agg.armorElement = eff.armorElement;
      if (eff.resistRangedPct) agg.resistRangedPct += eff.resistRangedPct;
      if (eff.nullifyMagic) agg.nullifyMagic = true;
      if (eff.reflectMeleePct) agg.reflectMeleePct += eff.reflectMeleePct;
      if (eff.drainHpChance && eff.drainHpPct) {
        agg.drainHpChance += eff.drainHpChance;
        agg.drainHpPct = Math.max(agg.drainHpPct, eff.drainHpPct);
      }
      if (eff.onHitStatus) {
        agg.onHitStatuses.push(eff.onHitStatus);
      }
      if (eff.bonusZenyOnKillChance && eff.bonusZenyOnKillAmount) {
        agg.bonusZenyOnKillChance = Math.min(0.8, agg.bonusZenyOnKillChance + eff.bonusZenyOnKillChance);
        agg.bonusZenyOnKillAmount += eff.bonusZenyOnKillAmount;
      }
      if (eff.bonusDropChancePct) agg.bonusDropChancePct += eff.bonusDropChancePct;
      if (eff.uninterruptibleCast) agg.uninterruptibleCast = true;
      if (eff.castTimePct) agg.castTimePct += eff.castTimePct;

      // Special classic RO refine/job card bonuses
      if (cardId === 4159 && slotRefine >= 9) {
        agg.bonusFlee += 20; // Nine Tail Card +9 Garment bonus
      }
      if (cardId === 4257 && char.job === 'thief') {
        agg.bonusPerfectDodge += 5; // Wild Rose Card Thief bonus
      }

      if (eff.dmgVsRace) {
        for (const [k, v] of Object.entries(eff.dmgVsRace) as [MonsterRace, number][]) {
          agg.dmgVsRace[k] = (agg.dmgVsRace[k] ?? 0) + v;
        }
      }
      if (eff.dmgVsElement) {
        for (const [k, v] of Object.entries(eff.dmgVsElement) as [RoElement, number][]) {
          agg.dmgVsElement[k] = (agg.dmgVsElement[k] ?? 0) + v;
        }
      }
      if (eff.dmgVsSize) {
        for (const [k, v] of Object.entries(eff.dmgVsSize) as [MonsterSize, number][]) {
          agg.dmgVsSize[k] = (agg.dmgVsSize[k] ?? 0) + v;
        }
      }
      if (eff.resistRace) {
        for (const [k, v] of Object.entries(eff.resistRace) as [MonsterRace, number][]) {
          agg.resistRace[k] = (agg.resistRace[k] ?? 0) + v;
        }
      }
      if (eff.resistElement) {
        for (const [k, v] of Object.entries(eff.resistElement) as [RoElement, number][]) {
          agg.resistElement[k] = (agg.resistElement[k] ?? 0) + v;
        }
      }
      if (eff.resistSize) {
        for (const [k, v] of Object.entries(eff.resistSize) as [MonsterSize, number][]) {
          agg.resistSize[k] = (agg.resistSize[k] ?? 0) + v;
        }
      }
    }
  }

  // Classic RO Mini-Boss Card Combos!
  const cardSet = new Set(allCardIds);
  if (cardSet.has(4211) && cardSet.has(4021)) agg.bonusFlee += 18; // Vocal + Rocker
  if (cardSet.has(4210) && cardSet.has(4001)) agg.bonusFlee += 18; // Mastering + Poring
  if (cardSet.has(4306) && cardSet.has(4014)) agg.bonusFlee += 18; // Toad + Roda Frog
  if (cardSet.has(4183) && cardSet.has(4006)) agg.bonusFlee += 18; // Vagabond Wolf + Lunatic

  return agg;
}
