// Comprehensive Pre-Renewal Episode 1–11.3 Database Expansion
// Adds missing classic & Episode 11.3 equipment, accessories (Gloves, Brooches, Necklaces, Rosaries, etc.),
// weapons (including Rudra Bow, Muramasa, Infiltrator, Ice Pick, Gungnir, Staff of Destruction, etc.),
// cards (including Thara Frog Card), monsters (including Thara Frog in Byalan F2 & Mao East Cave + Ep 11 MVPs),
// authentic drop tables, and map spawn patches.

import type { CardEffectDef } from './cards';
import type { ItemDef, MapSpawnWeight, MonsterDef, MonsterDropDef, RpgJobClass } from './types';

const I = (file: string) => `./src/assets/items/${file}`;

const ALL_TRANSCENDENT_AND_SECOND: RpgJobClass[] = [
  'knight', 'crusader', 'wizard', 'sage', 'hunter', 'bard', 'dancer',
  'assassin', 'rogue', 'blacksmith', 'alchemist', 'priest', 'monk',
  'lord_knight', 'paladin', 'high_wizard', 'professor', 'sniper', 'clown', 'gypsy',
  'assassin_cross', 'stalker', 'whitesmith', 'creator', 'high_priest', 'champion',
];

const SWORD_CLASSES: RpgJobClass[] = ['swordman', 'merchant', 'thief'];
const SWORDMAN_ONLY: RpgJobClass[] = ['swordman'];
const KNIGHT_ONLY: RpgJobClass[] = ['knight', 'crusader', 'lord_knight', 'paladin'];
const KNIGHT_2H: RpgJobClass[] = ['knight', 'lord_knight'];
const ARCHER_ALL: RpgJobClass[] = ['archer'];
const HUNTER_ONLY: RpgJobClass[] = ['hunter', 'sniper'];
const THIEF_ALL: RpgJobClass[] = ['thief'];
const ASSASSIN_ONLY: RpgJobClass[] = ['assassin', 'assassin_cross'];
const ROGUE_ONLY: RpgJobClass[] = ['rogue', 'stalker'];
const MAGE_ALL: RpgJobClass[] = ['mage'];
const MAGE_ACOLYTE: RpgJobClass[] = ['mage', 'acolyte'];
const WIZ_SAGE: RpgJobClass[] = ['wizard', 'sage', 'high_wizard', 'professor'];
const SAGE_PRIEST: RpgJobClass[] = ['sage', 'priest', 'professor', 'high_priest'];
const ACOLYTE_ALL: RpgJobClass[] = ['acolyte'];
const PRIEST_MONK: RpgJobClass[] = ['priest', 'monk', 'high_priest', 'champion'];
const MONK_ONLY: RpgJobClass[] = ['monk', 'champion'];
const BARD_ONLY: RpgJobClass[] = ['bard', 'clown'];
const DANCER_ONLY: RpgJobClass[] = ['dancer', 'gypsy'];
const MERCHANT_SWORD: RpgJobClass[] = ['swordman', 'merchant'];
const BS_ALCH: RpgJobClass[] = ['blacksmith', 'alchemist', 'whitesmith', 'creator'];
const DAGGER_CLASSES: RpgJobClass[] = ['novice', 'swordman', 'mage', 'archer', 'merchant', 'thief'];

export const EP11_EQUIP_ITEMS: Record<number, ItemDef> = {
  // =========================================================================
  // ACCESSORIES (Classic + Episode 1–11.3 Pre-Renewal)
  // =========================================================================
  2603: {
    id: 2603, name: 'Necklace', category: 'equip', icon: I('item_2603.png'),
    weight: 10, buyPrice: 30000, sellPrice: 15000, equipSlot: 'acc1', reqLevel: 20,
    bonusStats: { vit: 2 },
    description: 'Colar clássico de prata que aumenta a vitalidade do usuário (VIT +2).',
  },
  2604: {
    id: 2604, name: 'Glove', category: 'equip', icon: I('item_2604.png'),
    weight: 10, buyPrice: 30000, sellPrice: 15000, equipSlot: 'acc1', reqLevel: 20,
    bonusStats: { dex: 2 },
    description: 'Luva clássica de precisão muito procurada por Arqueiros e Magos (DEX +2).',
  },
  2605: {
    id: 2605, name: 'Brooch', category: 'equip', icon: I('item_2605.png'),
    weight: 10, buyPrice: 30000, sellPrice: 15000, equipSlot: 'acc1', reqLevel: 20,
    bonusStats: { agi: 2 },
    description: 'Broche ornamentado que aumenta a agilidade em combate (AGI +2).',
  },
  2608: {
    id: 2608, name: 'Rosary', category: 'equip', icon: I('item_2608.png'),
    weight: 10, buyPrice: 15000, sellPrice: 7500, equipSlot: 'acc1', reqLevel: 20,
    mdef: 5, bonusStats: { luk: 2 },
    description: 'Rosário abençoado da Catedral de Prontera. Concede MDEF +5 e LUK +2.',
  },
  2609: {
    id: 2609, name: 'Skull Ring', category: 'equip', icon: I('item_2621.gif'),
    weight: 10, sellPrice: 10000, equipSlot: 'acc1', reqLevel: 20,
    mdef: 2, bonusStats: { int: 1 },
    description: 'Anel sombrio entalhado com uma pequena caveira (INT +1, MDEF +2).',
  },
  2615: {
    id: 2615, name: 'Safety Ring', category: 'equip', icon: I('item_2615.png'),
    weight: 10, sellPrice: 37500, equipSlot: 'acc1', reqLevel: 40,
    def: 3, mdef: 3,
    description: 'Anel defensivo de alta proteção contra ataques físicos e mágicos (DEF +3, MDEF +3).',
  },
  2616: {
    id: 2616, name: 'Critical Ring', category: 'equip', icon: I('item_2616.png'),
    weight: 10, sellPrice: 37500, equipSlot: 'acc1', reqLevel: 40,
    bonusCrit: 5,
    description: 'Anel rubi cobiçado por Mercenários e Cavaleiros críticos (CRIT +5).',
  },
  2617: {
    id: 2617, name: 'Celebration Ring', category: 'equip', icon: I('item_2621.gif'),
    weight: 10, sellPrice: 12000, equipSlot: 'acc1', reqLevel: 20,
    bonusStats: { luk: 2, agi: 1 },
    description: 'Anel comemorativo dourado que traz sorte e leveza (LUK +2, AGI +1).',
  },
  2618: {
    id: 2618, name: "Matyr's Leash", category: 'equip', icon: I('item_2627.png'),
    weight: 10, sellPrice: 12000, equipSlot: 'acc1', reqLevel: 30,
    def: 1, bonusStats: { agi: 1 }, bonusFlee: 3,
    description: 'Coleira encantada de Matyr que concede velocidade e esquiva (AGI +1, DEF +1, FLEE +3).',
  },
  2620: {
    id: 2620, name: 'Ring of Rogue', category: 'equip', icon: I('item_2621.gif'),
    weight: 10, sellPrice: 25000, equipSlot: 'acc1', reqLevel: 50,
    bonusHit: 10, bonusFlee: 10,
    description: 'Anel do Ladino experiente. Eleva drasticamente precisão e esquiva (HIT +10, FLEE +10).',
  },
  2622: {
    id: 2622, name: 'Earring [1]', category: 'equip', icon: I('item_2602.gif'),
    weight: 10, sellPrice: 15000, equipSlot: 'acc1', slots: 1, reqLevel: 90,
    bonusStats: { int: 1 },
    description: 'Brinco com slot de carta para personagens experientes (INT +1, 1 Slot).',
  },
  2623: {
    id: 2623, name: 'Necklace [1]', category: 'equip', icon: I('item_2603.png'),
    weight: 10, sellPrice: 15000, equipSlot: 'acc1', slots: 1, reqLevel: 90,
    bonusStats: { vit: 1 },
    description: 'Colar com slot de carta muito usado em builds de tanque (VIT +1, 1 Slot).',
  },
  2624: {
    id: 2624, name: 'Glove [1]', category: 'equip', icon: I('item_2604.png'),
    weight: 10, sellPrice: 15000, equipSlot: 'acc1', slots: 1, reqLevel: 90,
    bonusStats: { dex: 1 },
    description: 'Luva com slot de carta — acessório ícone do Pre-Renewal para cartas Zerom (DEX +1, 1 Slot).',
  },
  2625: {
    id: 2625, name: 'Brooch [1]', category: 'equip', icon: I('item_2605.png'),
    weight: 10, sellPrice: 15000, equipSlot: 'acc1', slots: 1, reqLevel: 90,
    bonusStats: { agi: 1 },
    description: 'Broche com slot de carta ideal para builds de AGI/ASPD (AGI +1, 1 Slot).',
  },
  2626: {
    id: 2626, name: 'Rosary [1]', category: 'equip', icon: I('item_2608.png'),
    weight: 10, sellPrice: 15000, equipSlot: 'acc1', slots: 1, reqLevel: 90,
    mdef: 3, bonusStats: { luk: 1 },
    description: 'Rosário sagrado com slot de carta (MDEF +3, LUK +1, 1 Slot).',
  },
  2627: {
    id: 2627, name: 'Belt [1]', category: 'equip', icon: I('item_2627.png'),
    weight: 120, buyPrice: 20000, sellPrice: 10000, equipSlot: 'acc1', slots: 1, reqLevel: 1,
    description: 'Cinto resistente com slot de carta utilizável desde o nível 1 por todas as classes.',
  },
  2659: {
    id: 2659, name: 'Vesper Core 01', category: 'equip', icon: I('item_2608.png'),
    weight: 10, sellPrice: 40000, equipSlot: 'acc1', reqLevel: 85,
    mdef: 3, bonusStats: { int: 2 }, bonusSpPct: 5,
    description: 'Núcleo arcano das Ruínas de Juperos (INT +2, MDEF +3, MaxSP +5%).',
  },
  2660: {
    id: 2660, name: 'Vesper Core 02', category: 'equip', icon: I('item_2616.png'),
    weight: 10, sellPrice: 40000, equipSlot: 'acc1', reqLevel: 85,
    mdef: 3, bonusStats: { str: 3 }, bonusAtk: 10,
    description: 'Núcleo de força das Ruínas de Juperos (STR +3, ATK +10, MDEF +3).',
  },
  2661: {
    id: 2661, name: 'Vesper Core 03', category: 'equip', icon: I('item_2605.png'),
    weight: 10, sellPrice: 40000, equipSlot: 'acc1', reqLevel: 85,
    mdef: 3, bonusStats: { agi: 3 }, bonusFlee: 5,
    description: 'Núcleo de agilidade das Ruínas de Juperos (AGI +3, FLEE +5, MDEF +3).',
  },
  2662: {
    id: 2662, name: 'Vesper Core 04', category: 'equip', icon: I('item_2604.png'),
    weight: 10, sellPrice: 40000, equipSlot: 'acc1', reqLevel: 85,
    mdef: 3, bonusStats: { dex: 3 }, bonusHit: 10,
    description: 'Núcleo de precisão das Ruínas de Juperos (DEX +3, HIT +10, MDEF +3).',
  },
  2671: {
    id: 2671, name: 'Bow Thimble [1]', category: 'equip', icon: I('item_2604.png'),
    weight: 10, sellPrice: 25000, equipSlot: 'acc1', slots: 1, reqLevel: 65,
    allowedJobs: ARCHER_ALL, bonusStats: { dex: 1 }, bonusAtk: 8,
    description: 'Dedal de arqueiro que aprimora disparos com arco (DEX +1, ATK +8, 1 Slot).',
  },
  2677: {
    id: 2677, name: 'Spiritual Ring', category: 'equip', icon: I('item_2608.png'),
    weight: 10, sellPrice: 20000, equipSlot: 'acc1', reqLevel: 60,
    bonusStats: { int: 2, dex: 1 }, matkBonusPct: 2,
    description: 'Anel espiritual que amplifica conjuração e dano mágico (INT +2, DEX +1, MATK +2%).',
  },
  2678: {
    id: 2678, name: 'Ring of Flame Lord', category: 'equip', icon: I('item_2678.png'),
    weight: 10, sellPrice: 50000, equipSlot: 'acc1', reqLevel: 80,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND, bonusStats: { str: 2, vit: 1 }, bonusAtk: 15,
    description: 'Anel lendário do Senhor das Chamas Ifrit (Ep 11.2 Vulcão de Thor). STR +2, VIT +1, ATK +15.',
  },
  2679: {
    id: 2679, name: 'Ring of Resonance', category: 'equip', icon: I('item_2679.png'),
    weight: 10, sellPrice: 50000, equipSlot: 'acc1', reqLevel: 80,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND, mdef: 2, bonusStats: { agi: 2, vit: 1 }, bonusFlee: 5,
    description: 'Anel da Ressonância de Ifrit (Ep 11.2). AGI +2, VIT +1, MDEF +2, FLEE +5.',
  },
  2701: {
    id: 2701, name: "Orleans's Glove [1]", category: 'equip', icon: I('item_2701.png'),
    weight: 10, sellPrice: 40000, equipSlot: 'acc1', slots: 1, reqLevel: 90,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND, bonusStats: { dex: 2 }, matkBonusPct: 3,
    description: 'Luva de Orleans (Ep 11.3 Ilha Esquecida). Acessório topo de linha para conjuradores (DEX +2, MATK +3%, 1 Slot).',
  },
  2702: {
    id: 2702, name: 'Horn of the Buffalo [1]', category: 'equip', icon: I('item_2728.gif'),
    weight: 10, sellPrice: 35000, equipSlot: 'acc1', slots: 1, reqLevel: 75,
    bonusStats: { agi: 2 }, bonusFlee: 5,
    description: 'Chifre de Búfalo da Ilha Esquecida (Ep 11.3). AGI +2, FLEE +5, 1 Slot.',
  },
  2703: {
    id: 2703, name: 'Expert Ring [1]', category: 'equip', icon: I('item_2729.gif'),
    weight: 15, sellPrice: 40000, equipSlot: 'acc1', slots: 1, reqLevel: 75,
    bonusStats: { int: 1, dex: 1 }, bonusSpPct: 5,
    description: 'Anel do Especialista (Ep 11.3). Reduz fadiga mágica e amplia SP (INT +1, DEX +1, MaxSP +5%, 1 Slot).',
  },
  2728: {
    id: 2728, name: 'Cursed Hand [1]', category: 'equip', icon: I('item_2728.gif'),
    weight: 10, sellPrice: 40000, equipSlot: 'acc1', slots: 1, reqLevel: 80,
    bonusHit: 10, bonusCrit: 3,
    description: 'Mão Maldita (Ep 11.3 Ilha Esquecida). Concede HIT +10, CRIT +3 e 1 Slot.',
  },

  // =========================================================================
  // BOWS (Classic + Episode 11 Pre-Renewal — including Rudra Bow!)
  // =========================================================================
  1715: {
    id: 1715, name: 'Arbalest [2]', category: 'equip', icon: I('item_1713.gif'),
    weight: 100, sellPrice: 24000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 3, atk: 90, slots: 2, reqLevel: 33, allowedJobs: ARCHER_ALL,
    bonusStats: { dex: 2 },
    description: 'Besta de precisão com 2 slots muito usada por Caçadores e Atiradores de Elite (DEX +2, ATK 90).',
  },
  1716: {
    id: 1716, name: 'Gakkung Bow [2]', category: 'equip', icon: I('item_1714.gif'),
    weight: 110, sellPrice: 21000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 3, atk: 100, slots: 2, reqLevel: 33, allowedJobs: ARCHER_ALL,
    description: 'Arco composto oriental com 2 slots de carta e ótimo ataque base (ATK 100).',
  },
  1719: {
    id: 1719, name: "Roguemaster's Bow", category: 'equip', icon: I('item_1714.gif'),
    weight: 50, sellPrice: 28000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 4, atk: 75, slots: 0, reqLevel: 40, allowedJobs: ROGUE_ONLY,
    bonusStats: { dex: 2, agi: 1 },
    description: 'Arco leve Nível 4 exclusivo para Arruaceiros e Desordeiros (ATK 75, DEX +2, AGI +1).',
  },
  1720: {
    id: 1720, name: 'Rudra Bow', category: 'equip', icon: I('item_1720.png'),
    weight: 120, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 4, weaponElement: 'holy', atk: 150, slots: 0, reqLevel: 48, allowedJobs: ARCHER_ALL,
    bonusStats: { int: 5 },
    description: 'Arco de Rudra Nível 4 de propriedade Sagrada (Holy). Clássico Pre-Renewal de altíssimo ATK (150) e INT +5.',
  },
  1722: {
    id: 1722, name: 'Balista [1]', category: 'equip', icon: I('item_1718.gif'),
    weight: 350, sellPrice: 36000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 4, atk: 145, slots: 1, reqLevel: 77, allowedJobs: ['hunter', 'bard', 'dancer', 'sniper', 'clown', 'gypsy'],
    description: 'Balista pesada Nível 4 com 1 slot e poder destrutivo impressionante (ATK 145).',
  },
  1724: {
    id: 1724, name: 'Dragon Wing', category: 'equip', icon: I('item_1720.png'),
    weight: 120, sellPrice: 35000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 4, atk: 100, slots: 0, reqLevel: 60, allowedJobs: ARCHER_ALL,
    bonusStats: { dex: 1 },
    description: 'Arco dracônico Nível 4 forjado para caçar dragões em Lago do Abismo (ATK 100, DEX +1).',
  },
  1725: {
    id: 1725, name: 'Minstrel Bow [1]', category: 'equip', icon: I('item_1718.gif'),
    weight: 170, sellPrice: 30000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 4, atk: 120, slots: 1, reqLevel: 70, allowedJobs: BARD_ONLY,
    bonusStats: { int: 2 },
    description: 'Arco do Menestrel Nível 4 exclusivo para Bardos e Menestréis (ATK 120, INT +2, 1 Slot).',
  },
  1726: {
    id: 1726, name: 'Luna Bow [2]', category: 'equip', icon: I('item_1713.gif'),
    weight: 200, sellPrice: 25000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 3, atk: 100, def: 2, slots: 2, reqLevel: 30, allowedJobs: HUNTER_ONLY,
    description: 'Arco lunar de 2 slots que também fortalece a defesa (ATK 100, DEF +2, 2 Slots).',
  },
  1727: {
    id: 1727, name: 'Burning Bow [1]', category: 'equip', icon: I('item_1714.gif'),
    weight: 140, sellPrice: 24000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 3, weaponElement: 'fire', atk: 95, slots: 1, reqLevel: 55, allowedJobs: ARCHER_ALL,
    description: 'Arco elemental de Fogo (Ep 11) com 1 slot. Excelente em mapas de Gelo e Terra (ATK 95).',
  },
  1730: {
    id: 1730, name: 'Freezing Bow [1]', category: 'equip', icon: I('item_1714.gif'),
    weight: 140, sellPrice: 24000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 3, weaponElement: 'water', atk: 100, slots: 1, reqLevel: 55, allowedJobs: ARCHER_ALL,
    description: 'Arco elemental de Água (Ep 11 Caverna de Gelo) com 1 slot (ATK 100).',
  },
  1731: {
    id: 1731, name: 'Earthen Bow [1]', category: 'equip', icon: I('item_1714.gif'),
    weight: 140, sellPrice: 24000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 3, weaponElement: 'earth', atk: 105, slots: 1, reqLevel: 55, allowedJobs: ARCHER_ALL,
    description: 'Arco elemental de Terra (Ep 11) com 1 slot e alto ataque base (ATK 105).',
  },
  1732: {
    id: 1732, name: 'Gale Bow [1]', category: 'equip', icon: I('item_1714.gif'),
    weight: 140, sellPrice: 24000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 3, weaponElement: 'wind', atk: 95, slots: 1, reqLevel: 55, allowedJobs: ARCHER_ALL,
    description: 'Arco elemental de Vento (Ep 11) com 1 slot, letal contra monstros de Água (ATK 95).',
  },
  1733: {
    id: 1733, name: "Orc Archer's Bow", category: 'equip', icon: I('item_1718.gif'),
    weight: 160, sellPrice: 28000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 3, atk: 120, slots: 0, reqLevel: 65, allowedJobs: ARCHER_ALL,
    bonusAtk: 15,
    description: 'Arco pesado do Arqueiro Orc. Concede enorme dano com Flechas de Aço (ATK 120, +15 ATK bônus).',
  },
  1734: {
    id: 1734, name: 'Falken Blitz [2]', category: 'equip', icon: I('item_1734.gif'),
    weight: 100, sellPrice: 26000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true,
    weaponLevel: 3, atk: 100, slots: 2, reqLevel: 50, allowedJobs: HUNTER_ONLY,
    bonusStats: { int: 2 },
    description: 'Arco veloz do Falcoeiro (Ep 11) com 2 slots de carta (ATK 100, INT +2).',
  },

  // =========================================================================
  // SWORDS (1H & 2H — Classic + Episode 11 Pre-Renewal)
  // =========================================================================
  1123: {
    id: 1123, name: 'Haedonggum [2]', category: 'equip', icon: I('item_1123.png'),
    weight: 90, sellPrice: 25000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 3, atk: 120, slots: 2, reqLevel: 27, allowedJobs: SWORD_CLASSES,
    bonusStats: { int: 3 },
    description: 'Espada oriental de uma mão Nível 3 com 2 slots e INT +3 (ATK 120).',
  },
  1126: {
    id: 1126, name: 'Saber [3]', category: 'equip', icon: I('item_1120.gif'),
    weight: 100, sellPrice: 24500, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 3, atk: 115, slots: 3, reqLevel: 27, allowedJobs: SWORD_CLASSES,
    description: 'Sabre de 3 slots clássico para builds de cartas raciais e elementais (ATK 115).',
  },
  1129: {
    id: 1129, name: 'Flamberge', category: 'equip', icon: I('item_1133.gif'),
    weight: 150, sellPrice: 30000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 3, atk: 150, slots: 0, reqLevel: 27, allowedJobs: KNIGHT_ONLY,
    description: 'Espada flamejante de lâmina ondulada com altíssimo ATK de uma mão (ATK 150).',
  },
  1130: {
    id: 1130, name: 'Nagan', category: 'equip', icon: I('item_1120.gif'),
    weight: 50, sellPrice: 35000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 4, atk: 120, slots: 0, reqLevel: 40, allowedJobs: SWORD_CLASSES,
    bonusAtk: 10,
    description: 'Espada Nível 4 leve e letal contra inimigos humanoides (ATK 120, +10 ATK).',
  },
  1131: {
    id: 1131, name: 'Ice Falchion', category: 'equip', icon: I('item_1104.gif'),
    weight: 60, sellPrice: 35000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 4, weaponElement: 'water', atk: 100, slots: 0, reqLevel: 40, allowedJobs: SWORD_CLASSES,
    description: 'Espada congelada Nível 4 de propriedade Água (Water). Excelente contra monstros de Fogo (ATK 100).',
  },
  1132: {
    id: 1132, name: 'Edge', category: 'equip', icon: I('item_1120.gif'),
    weight: 70, sellPrice: 40000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 4, atk: 115, slots: 0, reqLevel: 40, allowedJobs: SWORD_CLASSES,
    bonusCrit: 5,
    description: 'Lâmina afiadíssima Nível 4 com alto potencial crítico (ATK 115, CRIT +5).',
  },
  1135: {
    id: 1135, name: 'Cutlus', category: 'equip', icon: I('item_1120.gif'),
    weight: 90, sellPrice: 40000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 4, atk: 150, def: 1, slots: 0, reqLevel: 40, allowedJobs: SWORD_CLASSES,
    bonusStats: { str: 2 },
    description: 'Espada de pirata Nível 4 com alto ataque e bônus de força (ATK 150, STR +2, DEF +1).',
  },
  1136: {
    id: 1136, name: 'Solar Sword', category: 'equip', icon: I('item_1133.gif'),
    weight: 120, sellPrice: 40000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 4, weaponElement: 'fire', atk: 85, slots: 0, reqLevel: 40, allowedJobs: SWORD_CLASSES,
    bonusHp: 150,
    description: 'Espada Solar Nível 4 de propriedade Fogo que fortalece a vitalidade em combate (ATK 85, MaxHP +150).',
  },
  1137: {
    id: 1137, name: 'Excalibur', category: 'equip', icon: I('item_1148.gif'),
    weight: 120, sellPrice: 50000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 4, weaponElement: 'holy', atk: 150, slots: 0, reqLevel: 40, allowedJobs: SWORD_CLASSES,
    bonusStats: { int: 5, luk: 10, dex: -1 },
    description: 'Espada lendária Sagrada Nível 4 (Holy, ATK 150, INT +5, LUK +10, DEX -1).',
  },
  1138: {
    id: 1138, name: 'Mysteltainn', category: 'equip', icon: I('item_1148.gif'),
    weight: 100, sellPrice: 48000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 4, weaponElement: 'shadow', atk: 170, slots: 0, reqLevel: 40, allowedJobs: SWORD_CLASSES,
    bonusStats: { dex: 3 },
    description: 'Espada amaldiçoada Nível 4 de propriedade Sombria (Shadow, ATK 170, DEX +3).',
  },
  1139: {
    id: 1139, name: 'Talefing', category: 'equip', icon: I('item_1148.gif'),
    weight: 100, sellPrice: 50000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 4, weaponElement: 'shadow', atk: 200, slots: 0, reqLevel: 40, allowedJobs: SWORD_CLASSES,
    description: 'Espada negra Nível 4 de ATK colossal para uma mão (Shadow, ATK 200).',
  },
  1140: {
    id: 1140, name: 'Byeollungum', category: 'equip', icon: I('item_1123.png'),
    weight: 90, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 4, atk: 150, slots: 0, reqLevel: 40, allowedJobs: SWORD_CLASSES,
    bonusStats: { str: 2, agi: 2, vit: 2, int: 2, dex: 2, luk: 2 },
    description: 'Espada imperial Nível 4 que concede +2 em todos os atributos (ATK 150).',
  },
  1146: {
    id: 1146, name: 'Elemental Sword [3]', category: 'equip', icon: I('item_1123.png'),
    weight: 120, sellPrice: 35000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 3, atk: 105, slots: 3, reqLevel: 70, allowedJobs: SWORD_CLASSES,
    bonusStats: { str: 2, int: 4, dex: 1 }, matkBonusPct: 5,
    description: 'Espada Elemental (Ep 11) com 3 slots, favorita de Paladinos e Desordeiros mágicos (ATK 105, INT +4).',
  },
  1155: {
    id: 1155, name: 'Bastard Sword [3]', category: 'equip', icon: I('item_1154.gif'),
    weight: 160, sellPrice: 11250, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 2, atk: 115, slots: 3, reqLevel: 24, allowedJobs: SWORDMAN_ONLY,
    description: 'Espada Bastarda de duas mãos com 3 slots de carta (ATK 115).',
  },
  1158: {
    id: 1158, name: 'Two-Handed Sword [2]', category: 'equip', icon: I('item_1157.gif'),
    weight: 220, sellPrice: 30000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 3, atk: 160, slots: 2, reqLevel: 33, allowedJobs: SWORDMAN_ONLY,
    description: 'Espada de Duas Mãos clássica com 2 slots de carta (ATK 160).',
  },
  1164: {
    id: 1164, name: 'Muramasa', category: 'equip', icon: I('item_1164.png'),
    weight: 100, sellPrice: 50000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, atk: 155, slots: 0, reqLevel: 48, allowedJobs: KNIGHT_2H,
    bonusCrit: 30,
    description: 'Katana demoníaca Nível 4 lendária de Cavaleiros Críticos! Concede CRIT +30 e ATK 155.',
  },
  1165: {
    id: 1165, name: 'Masamune', category: 'equip', icon: I('item_1116.gif'),
    weight: 100, sellPrice: 50000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, atk: 200, slots: 0, reqLevel: 48, allowedJobs: KNIGHT_2H,
    bonusFlee: 30,
    description: 'Katana lendária Nível 4 com enorme poder de corte e FLEE +30 (ATK 200).',
  },
  1166: {
    id: 1166, name: 'Dragon Slayer', category: 'equip', icon: I('item_1163.png'),
    weight: 130, sellPrice: 40000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, atk: 150, slots: 0, reqLevel: 48, allowedJobs: KNIGHT_2H,
    bonusAtk: 15,
    description: 'Montante Nível 4 forjada para abater dragões no Lago do Abismo (ATK 150, +15 ATK).',
  },
  1167: {
    id: 1167, name: 'Schweizersabel', category: 'equip', icon: I('item_1160.gif'),
    weight: 160, sellPrice: 42000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, weaponElement: 'wind', atk: 160, def: 1, slots: 0, reqLevel: 48, allowedJobs: KNIGHT_2H,
    description: 'Sabre de duas mãos Nível 4 de elemento Vento (Wind, ATK 160, DEF +1).',
  },
  1168: {
    id: 1168, name: 'Zweihander', category: 'equip', icon: I('item_1163.png'),
    weight: 220, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, atk: 200, slots: 0, reqLevel: 48, allowedJobs: KNIGHT_2H,
    description: 'Montante indestrutível Nível 4 com impressionantes 200 de ATK.',
  },
  1171: {
    id: 1171, name: 'Zweihander [2]', category: 'equip', icon: I('item_1163.png'),
    weight: 220, sellPrice: 52000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, atk: 200, slots: 2, reqLevel: 48, allowedJobs: KNIGHT_2H,
    description: 'Versão com 2 slots da lendária Zweihander (ATK 200, 2 Slots).',
  },
  1179: {
    id: 1179, name: 'Executioner [1]', category: 'equip', icon: I('item_1182.gif'),
    weight: 220, sellPrice: 50000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, weaponElement: 'shadow', atk: 155, slots: 1, reqLevel: 48, allowedJobs: KNIGHT_2H,
    bonusAtk: 20,
    description: 'Espada do Carrasco Nível 4 (Shadow) com 1 slot, devastadora contra humanoides (ATK 155, +20 ATK).',
  },
  1181: {
    id: 1181, name: 'Tae Goo Lyeon [2]', category: 'equip', icon: I('item_1164.png'),
    weight: 200, sellPrice: 60000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, atk: 250, slots: 2, reqLevel: 90, allowedJobs: ['lord_knight', 'paladin'],
    description: 'Espada lendária do MVP Atroce (Ep 11.1 Rachel). ATK 250 e 2 Slots para Transclasses Espadachins!',
  },
  1182: {
    id: 1182, name: 'Bloody Eater [2]', category: 'equip', icon: I('item_1182.gif'),
    weight: 120, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, atk: 200, slots: 2, reqLevel: 50, allowedJobs: KNIGHT_2H,
    bonusCrit: 5,
    description: 'Lâmina escarlate Nível 4 com 2 slots de carta (ATK 200, CRIT +5).',
  },

  // =========================================================================
  // DAGGERS (Classic + Episode 11 Pre-Renewal)
  // =========================================================================
  1224: {
    id: 1224, name: 'Swordbreaker', category: 'equip', icon: I('item_1222.gif'),
    weight: 100, sellPrice: 30000, equipSlot: 'weapon', weaponType: 'dagger',
    weaponLevel: 4, atk: 70, slots: 0, reqLevel: 36, allowedJobs: DAGGER_CLASSES,
    description: 'Adaga denteada Nível 4 projetada para quebrar armas inimigas (ATK 70).',
  },
  1225: {
    id: 1225, name: 'Mailbreaker', category: 'equip', icon: I('item_1222.gif'),
    weight: 100, sellPrice: 30000, equipSlot: 'weapon', weaponType: 'dagger',
    weaponLevel: 4, atk: 70, slots: 0, reqLevel: 36, allowedJobs: DAGGER_CLASSES,
    description: 'Adaga perfurante Nível 4 especializada em romper armaduras (ATK 70).',
  },
  1228: {
    id: 1228, name: 'Combat Knife', category: 'equip', icon: I('item_1222.gif'),
    weight: 40, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'dagger',
    weaponLevel: 4, atk: 80, def: 2, slots: 0, reqLevel: 36, allowedJobs: SWORD_CLASSES,
    bonusAtk: 15,
    description: 'Faca de Combate Nível 4 clássica de PvP/WoE. Ignora defesa humanoide e concede DEF +2 (ATK 80).',
  },
  1230: {
    id: 1230, name: 'Ice Pick', category: 'equip', icon: I('item_1230.png'),
    weight: 60, sellPrice: 50000, equipSlot: 'weapon', weaponType: 'dagger',
    weaponLevel: 4, atk: 70, slots: 0, reqLevel: 36, allowedJobs: SWORD_CLASSES,
    bonusAtk: 35,
    description: 'Rondel Nível 4 (Ice Pick) do MVP RSX-0806! Quanto maior a DEF inimiga, mais letal (ATK 70, +35 ATK perfurante).',
  },
  13017: {
    id: 13017, name: 'Ice Pick [1]', category: 'equip', icon: I('item_1230.png'),
    weight: 60, sellPrice: 60000, equipSlot: 'weapon', weaponType: 'dagger',
    weaponLevel: 4, atk: 80, slots: 1, reqLevel: 36, allowedJobs: SWORD_CLASSES,
    bonusAtk: 40,
    description: 'Versão com slot da lendária Rondel (Ice Pick [1]). ATK 80 + 40 ATK perfurante e 1 Slot.',
  },
  1231: {
    id: 1231, name: 'Bazerald', category: 'equip', icon: I('item_1223.gif'),
    weight: 50, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'dagger',
    weaponLevel: 4, weaponElement: 'fire', atk: 70, matkBonusPct: 10, slots: 0, reqLevel: 36, allowedJobs: DAGGER_CLASSES,
    bonusStats: { int: 5 },
    description: 'Adaga mágica Nível 4 de Fogo muito usada por Bruxos e Sábios (INT +5, MATK +10%, ATK 70).',
  },
  1232: {
    id: 1232, name: 'Assassin Dagger', category: 'equip', icon: I('item_1220.gif'),
    weight: 60, sellPrice: 48000, equipSlot: 'weapon', weaponType: 'dagger',
    weaponLevel: 4, weaponElement: 'shadow', atk: 140, slots: 0, reqLevel: 36, allowedJobs: ASSASSIN_ONLY,
    bonusHpPct: 20, bonusSpPct: 15,
    description: 'Adaga sombria Nível 4 exclusiva de Mercenários e Algozes (ATK 140, MaxHP +20%, MaxSP +15%).',
  },
  1234: {
    id: 1234, name: 'Moonlight Dagger', category: 'equip', icon: I('item_1230.png'),
    weight: 70, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'dagger',
    weaponLevel: 4, atk: 50, slots: 0, reqLevel: 36, allowedJobs: SWORD_CLASSES,
    bonusSpPct: 10,
    description: 'Adaga da Flor do Luar Nível 4. Amplia o SP máximo em +10% (ATK 50).',
  },
  1237: {
    id: 1237, name: 'Grimtooth', category: 'equip', icon: I('item_1220.gif'),
    weight: 80, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'dagger',
    weaponLevel: 4, atk: 180, slots: 0, reqLevel: 36, allowedJobs: THIEF_ALL,
    bonusFlee: 10, bonusPerfectDodge: 5,
    description: 'Presa Sombria Nível 4 com altíssimo ataque e esquiva (ATK 180, FLEE +10, Esquiva Perfeita +5).',
  },
  1242: {
    id: 1242, name: 'Counter Dagger', category: 'equip', icon: I('item_1219.gif'),
    weight: 55, sellPrice: 35000, equipSlot: 'weapon', weaponType: 'dagger',
    weaponLevel: 4, atk: 140, slots: 0, reqLevel: 55, allowedJobs: ['sage', 'professor'],
    bonusCrit: 90,
    description: 'Adaga de Contra-Ataque Nível 4 para Sábios de batalha (ATK 140, CRIT +90!).',
  },
  13027: {
    id: 13027, name: 'Scalpel [3]', category: 'equip', icon: I('item_1216.gif'),
    weight: 50, sellPrice: 32000, equipSlot: 'weapon', weaponType: 'dagger',
    weaponLevel: 4, atk: 120, slots: 3, reqLevel: 55, allowedJobs: SWORD_CLASSES,
    description: 'Bisturi cirúrgico Nível 4 de Somatologia/Nameless com 3 slots de carta (ATK 120).',
  },
  13030: {
    id: 13030, name: 'Desert Twilight [2]', category: 'equip', icon: I('item_1236.gif'),
    weight: 60, sellPrice: 38000, equipSlot: 'weapon', weaponType: 'dagger',
    weaponLevel: 3, atk: 130, slots: 2, reqLevel: 70, allowedJobs: ASSASSIN_ONLY,
    description: 'Crepúsculo do Deserto (Ep 11 Veins) com 2 slots para Algozes (ATK 130).',
  },
  13032: {
    id: 13032, name: 'Sandstorm [4]', category: 'equip', icon: I('item_1208.gif'),
    weight: 60, sellPrice: 36000, equipSlot: 'weapon', weaponType: 'dagger',
    weaponLevel: 2, atk: 50, slots: 4, reqLevel: 70, allowedJobs: ASSASSIN_ONLY,
    description: 'Tempestade de Areia (Ep 11 Veins) com 4 slots de carta para combos de Algoz (ATK 50).',
  },

  // =========================================================================
  // KATARS (Classic + Episode 11 Pre-Renewal)
  // =========================================================================
  1255: {
    id: 1255, name: 'Jamadhar [1]', category: 'equip', icon: I('item_1253.gif'),
    weight: 150, sellPrice: 18600, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true,
    weaponLevel: 3, atk: 165, slots: 1, reqLevel: 33, allowedJobs: ASSASSIN_ONLY,
    description: 'Jamadhar com 1 slot e alto ataque físico para Mercenários (ATK 165).',
  },
  1259: {
    id: 1259, name: 'Katar of Piercing Wind', category: 'equip', icon: I('item_1256.png'),
    weight: 120, sellPrice: 22500, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true,
    weaponLevel: 3, weaponElement: 'wind', atk: 105, slots: 0, reqLevel: 55, allowedJobs: ASSASSIN_ONLY,
    description: 'Katar elemental de Vento (Wind, ATK 105). Devastadora em Byalan e Ilha da Tartaruga.',
  },
  1261: {
    id: 1261, name: 'Infiltrator', category: 'equip', icon: I('item_1261.png'),
    weight: 150, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true,
    weaponLevel: 4, atk: 140, def: 3, slots: 0, reqLevel: 75, allowedJobs: ASSASSIN_ONLY,
    bonusAtk: 25, bonusFlee: 5, bonusPerfectDodge: 2,
    description: 'Infiltrador Nível 4 — katar icônica anti-Humanoide (ATK 140, +25 ATK, DEF +3, FLEE +5, Esq. Perfeita +2).',
  },
  1262: {
    id: 1262, name: "Loki's Nail", category: 'equip', icon: I('item_1261.png'),
    weight: 120, sellPrice: 38000, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true,
    weaponLevel: 3, atk: 115, slots: 0, reqLevel: 55, allowedJobs: ASSASSIN_ONLY,
    bonusCrit: 5,
    description: 'Unha de Loki Nível 3 com alto potencial crítico e chance de sangramento (ATK 115, CRIT +5).',
  },
  1263: {
    id: 1263, name: 'Unholy Touch', category: 'equip', icon: I('item_1261.png'),
    weight: 125, sellPrice: 42000, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true,
    weaponLevel: 4, weaponElement: 'shadow', atk: 151, slots: 0, reqLevel: 70, allowedJobs: ASSASSIN_ONLY,
    description: 'Toque Profano Nível 4 de propriedade Sombria (Shadow, ATK 151).',
  },
  1264: {
    id: 1264, name: 'Specialty Jur [4]', category: 'equip', icon: I('item_1251.png'),
    weight: 80, sellPrice: 35000, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true,
    weaponLevel: 1, atk: 90, slots: 4, reqLevel: 50, allowedJobs: ['assassin_cross'],
    description: 'Jur Especial com 4 slots de carta exclusiva de Algozes (ATK 90, 4 Slots).',
  },
  1265: {
    id: 1265, name: 'Bloody Roar', category: 'equip', icon: I('item_1258.gif'),
    weight: 100, sellPrice: 48000, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true,
    weaponLevel: 4, atk: 120, slots: 0, reqLevel: 75, allowedJobs: ASSASSIN_ONLY,
    bonusAtk: 30,
    description: 'Rugido Sangrento Nível 4 que ignora defesa inimiga (ATK 120, +30 ATK).',
  },
  1266: {
    id: 1266, name: 'Infiltrator [1]', category: 'equip', icon: I('item_1261.png'),
    weight: 150, sellPrice: 58000, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true,
    weaponLevel: 4, atk: 140, def: 3, slots: 1, reqLevel: 75, allowedJobs: ASSASSIN_ONLY,
    bonusAtk: 25, bonusFlee: 5, bonusPerfectDodge: 2,
    description: 'Versão com slot do lendário Infiltrador (ATK 140, +25 ATK, DEF +3, FLEE +5, 1 Slot).',
  },
  1269: {
    id: 1269, name: 'Inverse Scale', category: 'equip', icon: I('item_1256.png'),
    weight: 150, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true,
    weaponLevel: 4, weaponElement: 'holy', atk: 140, slots: 0, reqLevel: 55, allowedJobs: ASSASSIN_ONLY,
    description: 'Escama Invertida Nível 4 de propriedade Sagrada (Holy, ATK 140).',
  },
  1271: {
    id: 1271, name: 'Blood Tears [2]', category: 'equip', icon: I('item_1258.gif'),
    weight: 170, sellPrice: 42000, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true,
    weaponLevel: 4, atk: 120, slots: 2, reqLevel: 55, allowedJobs: ASSASSIN_ONLY,
    description: 'Lágrimas de Sangue (Ep 11) Nível 4 com 2 slots de carta (ATK 120).',
  },

  // =========================================================================
  // AXES (Classic + Episode 11 Pre-Renewal)
  // =========================================================================
  1306: {
    id: 1306, name: 'War Axe [1]', category: 'equip', icon: I('item_1304.gif'),
    weight: 420, sellPrice: 36000, equipSlot: 'weapon', weaponType: 'axe',
    weaponLevel: 3, atk: 140, slots: 1, reqLevel: 76, allowedJobs: BS_ALCH,
    bonusStats: { dex: 2, luk: 2 },
    description: 'Machado de Guerra de uma mão com 1 slot para Ferreiros e Alquimistas (ATK 140, DEX +2, LUK +2).',
  },
  1307: {
    id: 1307, name: 'Windhawk', category: 'equip', icon: I('item_1304.gif'),
    weight: 150, sellPrice: 34000, equipSlot: 'weapon', weaponType: 'axe',
    weaponLevel: 3, weaponElement: 'wind', atk: 115, slots: 0, reqLevel: 40, allowedJobs: MERCHANT_SWORD,
    description: 'Machado de uma mão Nível 3 de elemento Vento (Wind, ATK 115).',
  },
  1364: {
    id: 1364, name: 'Great Axe', category: 'equip', icon: I('item_1360.png'),
    weight: 180, sellPrice: 42000, equipSlot: 'weapon', weaponType: 'axe', twoHanded: true,
    weaponLevel: 4, atk: 187, slots: 0, reqLevel: 44, allowedJobs: MERCHANT_SWORD,
    description: 'Grande Machado Nível 4 de duas mãos com enorme impacto (ATK 187).',
  },
  1365: {
    id: 1365, name: 'Sabbath', category: 'equip', icon: I('item_1363.gif'),
    weight: 230, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'axe', twoHanded: true,
    weaponLevel: 4, weaponElement: 'shadow', atk: 120, slots: 0, reqLevel: 44, allowedJobs: MERCHANT_SWORD,
    bonusCrit: 20,
    description: 'Machado Sombrio Nível 4 com altíssima taxa crítica contra Mortos-Vivos (Shadow, ATK 120, CRIT +20).',
  },
  1366: {
    id: 1366, name: 'Light Epsilon', category: 'equip', icon: I('item_1360.png'),
    weight: 230, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'axe', twoHanded: true,
    weaponLevel: 4, weaponElement: 'holy', atk: 180, slots: 0, reqLevel: 44, allowedJobs: MERCHANT_SWORD,
    description: 'Machado Sagrado Nível 4 de duas mãos abençoado com Luz (Holy, ATK 180).',
  },
  1368: {
    id: 1368, name: 'Tomahawk', category: 'equip', icon: I('item_1358.gif'),
    weight: 250, sellPrice: 42000, equipSlot: 'weapon', weaponType: 'axe', twoHanded: true,
    weaponLevel: 4, weaponElement: 'wind', atk: 165, slots: 0, reqLevel: 44, allowedJobs: MERCHANT_SWORD,
    description: 'Tomahawk Nível 4 elemental de Vento (Wind, ATK 165).',
  },
  1369: {
    id: 1369, name: 'Guillotine', category: 'equip', icon: I('item_1363.gif'),
    weight: 300, sellPrice: 52000, equipSlot: 'weapon', weaponType: 'axe', twoHanded: true,
    weaponLevel: 4, atk: 215, slots: 0, reqLevel: 44, allowedJobs: ['blacksmith', 'whitesmith'],
    description: 'Guilhotina Nível 4 devastadora exclusiva de Ferreiros e Mestres-Ferreiros (ATK 215).',
  },
  1376: {
    id: 1376, name: 'Heart Breaker [1]', category: 'equip', icon: I('item_1363.gif'),
    weight: 200, sellPrice: 48000, equipSlot: 'weapon', weaponType: 'axe', twoHanded: true,
    weaponLevel: 4, atk: 175, slots: 1, reqLevel: 70, allowedJobs: MERCHANT_SWORD,
    bonusCrit: 20,
    description: 'Machado Nível 4 com 1 slot e CRIT +20 para builds críticas de Mestre-Ferreiro (ATK 175).',
  },
  1377: {
    id: 1377, name: 'Hurricane Fury [1]', category: 'equip', icon: I('item_1371.gif'),
    weight: 350, sellPrice: 65000, equipSlot: 'weapon', weaponType: 'axe', twoHanded: true,
    weaponLevel: 4, atk: 332, slots: 1, reqLevel: 80, allowedJobs: ['lord_knight', 'paladin', 'whitesmith', 'creator'],
    description: 'Fúria do Furacão (Ep 11.2/11.3). O machado de duas mãos mais poderoso do Pre-Renewal (ATK 332, 1 Slot)!',
  },

  // =========================================================================
  // SPEARS (Classic + Episode 11 Pre-Renewal)
  // =========================================================================
  1413: {
    id: 1413, name: 'Gungnir', category: 'equip', icon: I('item_1413.png'),
    weight: 50, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 4, weaponElement: 'wind', atk: 120, slots: 0, reqLevel: 40, allowedJobs: SWORDMAN_ONLY,
    bonusHit: 30,
    description: 'Lança mítica Nível 4 de propriedade Vento com precisão lendária (Wind, ATK 120, HIT +30).',
  },
  1417: {
    id: 1417, name: 'Pole Axe [1]', category: 'equip', icon: I('item_1455.gif'),
    weight: 380, sellPrice: 42000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 3, atk: 160, slots: 1, reqLevel: 71, allowedJobs: KNIGHT_ONLY,
    bonusStats: { str: 1, int: 2, dex: 1 },
    description: 'Lança-machado de uma mão com 1 slot e alto poder ofensivo (ATK 160, STR +1, INT +2, DEX +1).',
  },
  1418: {
    id: 1418, name: 'Gungnir [2]', category: 'equip', icon: I('item_1413.png'),
    weight: 50, sellPrice: 55000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 4, weaponElement: 'wind', atk: 120, slots: 2, reqLevel: 40, allowedJobs: SWORDMAN_ONLY,
    bonusHit: 30,
    description: 'Versão com 2 slots da lendária lança Gungnir (Wind, ATK 120, HIT +30, 2 Slots).',
  },
  1420: {
    id: 1420, name: 'Long Horn [1]', category: 'equip', icon: I('item_1413.png'),
    weight: 100, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 4, weaponElement: 'holy', atk: 150, slots: 1, reqLevel: 65, allowedJobs: KNIGHT_ONLY,
    description: 'Lança Sagrada de uma mão Nível 4 com 1 slot (Holy, ATK 150) — favorita de Paladinos.',
  },
  1422: {
    id: 1422, name: 'Hunting Spear [1]', category: 'equip', icon: I('item_1410.png'),
    weight: 420, sellPrice: 48000, equipSlot: 'weapon', weaponType: 'sword',
    weaponLevel: 4, atk: 180, slots: 1, reqLevel: 60, allowedJobs: KNIGHT_ONLY,
    description: 'Lança de Caça (Ep 11) Nível 4 de uma mão com ATK massivo para Spiral Pierce (ATK 180, 1 Slot).',
  },
  1463: {
    id: 1463, name: 'Halberd [2]', category: 'equip', icon: I('item_1455.gif'),
    weight: 250, sellPrice: 27000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 3, atk: 165, slots: 2, reqLevel: 33, allowedJobs: SWORDMAN_ONLY,
    description: 'Alabarda de duas mãos Nível 3 com 2 slots de carta (ATK 165).',
  },
  1466: {
    id: 1466, name: 'Crescent Scythe', category: 'equip', icon: I('item_1460.png'),
    weight: 250, sellPrice: 48000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, atk: 180, slots: 0, reqLevel: 48, allowedJobs: KNIGHT_ONLY,
    bonusCrit: 30, bonusHit: 10,
    description: 'Foice da Lua Crescente Nível 4 do MVP Baphomet! ATK 180, CRIT +30, HIT +10.',
  },
  1468: {
    id: 1468, name: 'Zephyrus', category: 'equip', icon: I('item_1413.png'),
    weight: 200, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, weaponElement: 'wind', atk: 170, slots: 0, reqLevel: 48, allowedJobs: KNIGHT_ONLY,
    description: 'Lança elemental de Vento Nível 4 (Wind, ATK 170).',
  },
  1469: {
    id: 1469, name: "Longinus's Spear", category: 'equip', icon: I('item_1410.png'),
    weight: 250, sellPrice: 48000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, weaponElement: 'shadow', atk: 180, slots: 0, reqLevel: 48, allowedJobs: KNIGHT_ONLY,
    description: 'Lança Sombria de Longinus Nível 4 (Shadow, ATK 180).',
  },
  1470: {
    id: 1470, name: 'Brionac', category: 'equip', icon: I('item_1413.png'),
    weight: 300, sellPrice: 48000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, weaponElement: 'holy', atk: 190, slots: 0, reqLevel: 48, allowedJobs: KNIGHT_ONLY,
    description: 'Lança Sagrada Brionac Nível 4 de duas mãos (Holy, ATK 190).',
  },
  1471: {
    id: 1471, name: 'Hellfire', category: 'equip', icon: I('item_1410.png'),
    weight: 350, sellPrice: 52000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, weaponElement: 'fire', atk: 200, slots: 0, reqLevel: 48, allowedJobs: KNIGHT_ONLY,
    bonusStats: { str: 3 },
    description: 'Lança Infernal Nível 4 de Fogo (Fire, ATK 200, STR +3).',
  },
  1474: {
    id: 1474, name: 'Gae Bolg', category: 'equip', icon: I('item_1460.png'),
    weight: 200, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, atk: 160, slots: 0, reqLevel: 48, allowedJobs: KNIGHT_ONLY,
    bonusAtk: 15,
    description: 'Lança mitológica Gae Bolg Nível 4 (ATK 160, +15 ATK contra Chefes/Dragões).',
  },
  1477: {
    id: 1477, name: 'Spectral Spear', category: 'equip', icon: I('item_1460.png'),
    weight: 200, sellPrice: 48000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, weaponElement: 'shadow', atk: 170, slots: 0, reqLevel: 75, allowedJobs: KNIGHT_ONLY,
    description: 'Lança Espectral Nível 4 (Shadow, ATK 170) muito forte contra Demônios e Mortos-Vivos.',
  },
  1478: {
    id: 1478, name: 'Ahlspiess', category: 'equip', icon: I('item_1410.png'),
    weight: 100, sellPrice: 46000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true,
    weaponLevel: 4, atk: 120, slots: 0, reqLevel: 65, allowedJobs: KNIGHT_ONLY,
    bonusAtk: 35,
    description: 'Lança perfurante Nível 4 que ignora a DEF física dos oponentes (ATK 120, +35 ATK perfurante).',
  },

  // =========================================================================
  // MACES, BOOKS & STAVES (Classic + Episode 11 Pre-Renewal)
  // =========================================================================
  1519: {
    id: 1519, name: 'Chain [3]', category: 'equip', icon: I('item_1511.gif'),
    weight: 80, sellPrice: 11500, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 2, atk: 84, slots: 3, reqLevel: 14, allowedJobs: ['acolyte', 'swordman', 'merchant'],
    description: 'Corrente metálica com 3 slots de carta — arma clássica de Monges de Asura (ATK 84).',
  },
  1522: {
    id: 1522, name: 'Stunner', category: 'equip', icon: I('item_1508.gif'),
    weight: 200, sellPrice: 30000, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 3, atk: 140, slots: 0, reqLevel: 27, allowedJobs: ACOLYTE_ALL,
    description: 'Maça pesada Nível 3 capaz de atordoar inimigos com impacto brutal (ATK 140).',
  },
  1532: {
    id: 1532, name: 'Stunner [2]', category: 'equip', icon: I('item_1508.gif'),
    weight: 200, sellPrice: 36000, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 3, atk: 140, slots: 2, reqLevel: 27, allowedJobs: ACOLYTE_ALL,
    description: 'Stunner com 2 slots de carta — arma de destaque para Sacerdotes de batalha e Mestres (ATK 140).',
  },
  1523: {
    id: 1523, name: 'Spike', category: 'equip', icon: I('item_1510.gif'),
    weight: 70, sellPrice: 35000, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 4, atk: 85, slots: 0, reqLevel: 40, allowedJobs: ACOLYTE_ALL,
    bonusCrit: 40,
    description: 'Maça com espinhos Nível 4 de altíssima taxa crítica (ATK 85, CRIT +40).',
  },
  1538: {
    id: 1538, name: 'Spike [2]', category: 'equip', icon: I('item_1510.gif'),
    weight: 70, sellPrice: 44000, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 4, atk: 85, slots: 2, reqLevel: 40, allowedJobs: ACOLYTE_ALL,
    bonusCrit: 40,
    description: 'Versão com 2 slots da maça crítica Spike (ATK 85, CRIT +40, 2 Slots).',
  },
  1524: {
    id: 1524, name: 'Golden Mace [1]', category: 'equip', icon: I('item_1517.gif'),
    weight: 80, sellPrice: 38000, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 4, atk: 110, slots: 1, reqLevel: 40, allowedJobs: ACOLYTE_ALL,
    description: 'Maça Dourada indestrutível Nível 4 com 1 slot (ATK 110).',
  },
  1525: {
    id: 1525, name: 'Long Mace', category: 'equip', icon: I('item_1517.gif'),
    weight: 80, sellPrice: 38000, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 4, atk: 135, slots: 0, reqLevel: 40, allowedJobs: ACOLYTE_ALL,
    description: 'Maça Longa Nível 4 com alcance estendido e proteção contra projéteis (ATK 135).',
  },
  1528: {
    id: 1528, name: 'Grand Cross', category: 'equip', icon: I('item_1541.gif'),
    weight: 150, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 4, weaponElement: 'holy', atk: 140, slots: 0, reqLevel: 40, allowedJobs: PRIEST_MONK,
    description: 'Cruz Sagrada Nível 4 que purifica Mortos-Vivos e Demônios (Holy, ATK 140).',
  },
  1541: {
    id: 1541, name: 'Nemesis', category: 'equip', icon: I('item_1541.gif'),
    weight: 90, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 4, weaponElement: 'holy', atk: 120, slots: 0, reqLevel: 60, allowedJobs: PRIEST_MONK,
    bonusAtk: 15,
    description: 'Maça Sagrada Nemesis (Ep 11) de propriedade Holy, letal contra Sombrios e Demônios (ATK 120, +15 ATK).',
  },
  1553: {
    id: 1553, name: 'Book of Billows', category: 'equip', icon: I('item_1550.png'),
    weight: 75, sellPrice: 24000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 3, weaponElement: 'water', atk: 90, matkBonusPct: 12, slots: 0, reqLevel: 27, allowedJobs: SAGE_PRIEST,
    description: 'Tomo elemental de Água para Sábios e Sacerdotes (Water, ATK 90, MATK +12%).',
  },
  1554: {
    id: 1554, name: 'Book of Mother Earth', category: 'equip', icon: I('item_1550.png'),
    weight: 75, sellPrice: 24000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 3, weaponElement: 'earth', atk: 90, matkBonusPct: 12, slots: 0, reqLevel: 27, allowedJobs: SAGE_PRIEST,
    description: 'Tomo elemental de Terra para Sábios e Sacerdotes (Earth, ATK 90, MATK +12%).',
  },
  1555: {
    id: 1555, name: 'Book of Blazing Sun', category: 'equip', icon: I('item_1551.png'),
    weight: 75, sellPrice: 24000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 3, weaponElement: 'fire', atk: 90, matkBonusPct: 12, slots: 0, reqLevel: 27, allowedJobs: SAGE_PRIEST,
    description: 'Tomo elemental de Fogo para Sábios e Sacerdotes (Fire, ATK 90, MATK +12%).',
  },
  1556: {
    id: 1556, name: 'Book of Gust of Wind', category: 'equip', icon: I('item_1551.png'),
    weight: 75, sellPrice: 24000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 3, weaponElement: 'wind', atk: 90, matkBonusPct: 12, slots: 0, reqLevel: 27, allowedJobs: SAGE_PRIEST,
    description: 'Tomo elemental de Vento para Sábios e Sacerdotes (Wind, ATK 90, MATK +12%).',
  },
  1560: {
    id: 1560, name: "Sage's Diary [2]", category: 'equip', icon: I('item_1551.png'),
    weight: 110, sellPrice: 40000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 3, atk: 100, matkBonusPct: 15, slots: 2, reqLevel: 60, allowedJobs: SAGE_PRIEST,
    description: 'Diário do Sábio com 2 slots, arma clássica de Professores (ATK 100, MATK +15%, 2 Slots).',
  },
  1564: {
    id: 1564, name: 'Encyclopedia [2]', category: 'equip', icon: I('item_1551.png'),
    weight: 200, sellPrice: 42000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 3, atk: 110, matkBonusPct: 15, slots: 2, reqLevel: 70, allowedJobs: SAGE_PRIEST,
    bonusStats: { int: 3, dex: 2 }, bonusCrit: 20,
    description: 'Enciclopédia (Ep 11) com 2 slots, INT +3, DEX +2, CRIT +20 e MATK +15%.',
  },
  1565: {
    id: 1565, name: 'Death Note [2]', category: 'equip', icon: I('item_1550.png'),
    weight: 100, sellPrice: 48000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 4, atk: 137, matkBonusPct: 15, slots: 2, reqLevel: 85, allowedJobs: ['sage', 'professor'],
    bonusStats: { str: 3, int: 3, luk: -20 },
    description: 'Livro sombrio Nível 4 da Ilha Esquecida (Ep 11.3). ATK 137, STR +3, INT +3, MATK +15%, 2 Slots.',
  },
  1614: {
    id: 1614, name: 'Wand of Occult', category: 'equip', icon: I('item_1610.gif'),
    weight: 50, sellPrice: 28000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 3, atk: 40, matkBonusPct: 15, slots: 0, reqLevel: 24, allowedJobs: MAGE_ACOLYTE,
    bonusStats: { int: 3 },
    description: 'Cajado oculto Nível 3 que eleva INT +3 e MATK +15%.',
  },
  1615: {
    id: 1615, name: 'Bone Wand', category: 'equip', icon: I('item_1611.png'),
    weight: 70, sellPrice: 26000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 3, weaponElement: 'shadow', atk: 40, matkBonusPct: 15, slots: 0, reqLevel: 24, allowedJobs: MAGE_ACOLYTE,
    bonusStats: { int: 4 },
    description: 'Cajado de Osso Nível 3 muito usado por Bruxos (INT +4, MATK +15%).',
  },
  1618: {
    id: 1618, name: "Survivor's Rod (DEX) [1]", category: 'equip', icon: I('item_1613.gif'),
    weight: 100, sellPrice: 36000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 3, atk: 50, matkBonusPct: 15, slots: 1, reqLevel: 24, allowedJobs: MAGE_ALL,
    bonusStats: { dex: 3 }, bonusHp: 400,
    description: 'Cajado do Sobrevivente (DEX) com 1 slot! Concede DEX +3, MaxHP +400 e MATK +15%.',
  },
  1619: {
    id: 1619, name: "Survivor's Rod (INT) [1]", category: 'equip', icon: I('item_1613.gif'),
    weight: 100, sellPrice: 36000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 3, atk: 50, matkBonusPct: 15, slots: 1, reqLevel: 24, allowedJobs: MAGE_ALL,
    bonusStats: { int: 3 }, bonusHp: 400,
    description: 'Cajado do Sobrevivente (INT) com 1 slot! Concede INT +3, MaxHP +400 e MATK +15%.',
  },
  1624: {
    id: 1624, name: "Lich's Bone Wand [2]", category: 'equip', icon: I('item_1611.png'),
    weight: 80, sellPrice: 44000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 3, weaponElement: 'shadow', atk: 60, matkBonusPct: 20, slots: 2, reqLevel: 70, allowedJobs: WIZ_SAGE,
    bonusStats: { int: 1, dex: 1 },
    description: 'Cajado de Lich (Ep 11) com 2 slots e altíssimo poder mágico (MATK +20%, INT +1, DEX +1).',
  },
  1625: {
    id: 1625, name: 'Healing Staff', category: 'equip', icon: I('item_1616.png'),
    weight: 40, sellPrice: 32000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 3, weaponElement: 'holy', atk: 10, matkBonusPct: 15, slots: 0, reqLevel: 55, allowedJobs: ACOLYTE_ALL,
    bonusStats: { int: 2 },
    description: 'Cajado da Cura Sagrada (Holy, INT +2, MATK +15%). Essencial para Sumo-Sacerdotes.',
  },
  1626: {
    id: 1626, name: 'Staff of Piercing', category: 'equip', icon: I('item_1622.gif'),
    weight: 50, sellPrice: 42000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 3, atk: 80, matkBonusPct: 18, slots: 0, reqLevel: 70, allowedJobs: WIZ_SAGE,
    bonusStats: { int: 4 },
    description: 'Cajado Perfurador (Ep 11) que transpassa MDEF inimiga (INT +4, MATK +18%).',
  },
  1631: {
    id: 1631, name: 'Holy Stick [1]', category: 'equip', icon: I('item_1616.png'),
    weight: 50, sellPrice: 42000, equipSlot: 'weapon', weaponType: 'rod',
    weaponLevel: 4, weaponElement: 'holy', atk: 50, matkBonusPct: 15, slots: 1, reqLevel: 70, allowedJobs: ['priest', 'high_priest'],
    bonusStats: { int: 2 },
    description: 'Bastão Sagrado Nível 4 (Ep 11.3) para Sacerdotes de Magnus Exorcismus (Holy, INT +2, MATK +15%, 1 Slot).',
  },
  1472: {
    id: 1472, name: 'Soul Staff', category: 'equip', icon: I('item_1616.png'),
    weight: 140, sellPrice: 45000, equipSlot: 'weapon', weaponType: 'rod', twoHanded: true,
    weaponLevel: 3, atk: 25, matkBonusPct: 15, slots: 0, reqLevel: 73, allowedJobs: WIZ_SAGE,
    bonusStats: { int: 5, agi: 2 },
    description: 'Cajado das Almas de duas mãos (INT +5, AGI +2, MATK +15%).',
  },
  1473: {
    id: 1473, name: 'Wizardry Staff', category: 'equip', icon: I('item_2000.png'),
    weight: 240, sellPrice: 55000, equipSlot: 'weapon', weaponType: 'rod', twoHanded: true,
    weaponLevel: 4, atk: 120, matkBonusPct: 20, slots: 0, reqLevel: 90, allowedJobs: ['high_wizard', 'professor'],
    bonusStats: { int: 6, dex: 2 },
    description: 'Cajado da Bruxaria Nível 4 para Arquimagos e Professores (INT +6, DEX +2, MATK +20%).',
  },
  2000: {
    id: 2000, name: 'Staff of Destruction [1]', category: 'equip', icon: I('item_2000.png'),
    weight: 250, sellPrice: 70000, equipSlot: 'weapon', weaponType: 'rod', twoHanded: true,
    weaponLevel: 4, atk: 130, matkBonusPct: 25, slots: 1, reqLevel: 80, allowedJobs: ['high_wizard'],
    bonusStats: { int: 3, agi: 10 },
    description: 'Cajado da Destruição (Ep 11.3 Beelzebub/Necromancer). O cajado supremo de Arquimago (MATK +25%, INT +3, AGI +10, 1 Slot)!',
  },
  2001: {
    id: 2001, name: 'Divine Cross', category: 'equip', icon: I('item_1616.png'),
    weight: 150, sellPrice: 50000, equipSlot: 'weapon', weaponType: 'rod', twoHanded: true,
    weaponLevel: 4, weaponElement: 'holy', atk: 120, matkBonusPct: 15, slots: 0, reqLevel: 70, allowedJobs: ['priest', 'high_priest'],
    bonusStats: { dex: 4 },
    description: 'Cruz Divina Nível 4 de duas mãos (Holy, DEX +4, MATK +15%).',
  },

  // =========================================================================
  // KNUCKLES, INSTRUMENTS & WHIPS
  // =========================================================================
  1805: {
    id: 1805, name: 'Studded Knuckles [3]', category: 'equip', icon: I('item_1803.png'),
    weight: 45, sellPrice: 12500, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 2, atk: 60, slots: 3, reqLevel: 12, allowedJobs: MONK_ONLY,
    description: 'Soco Inglês com Cravos de 3 slots para Monges (ATK 60).',
  },
  1809: {
    id: 1809, name: 'Claw [2]', category: 'equip', icon: I('item_1807.png'),
    weight: 50, sellPrice: 20000, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 3, atk: 86, slots: 2, reqLevel: 24, allowedJobs: MONK_ONLY,
    description: 'Garras afiadas Nível 3 com 2 slots para Monges e Mestres (ATK 86).',
  },
  1811: {
    id: 1811, name: 'Finger [2]', category: 'equip', icon: I('item_1807.png'),
    weight: 50, sellPrice: 24000, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 3, atk: 97, slots: 2, reqLevel: 24, allowedJobs: MONK_ONLY,
    description: 'Garra metálica Nível 3 com 2 slots e ótimo ataque base (ATK 97).',
  },
  1813: {
    id: 1813, name: 'Kaiser Knuckle', category: 'equip', icon: I('item_1818.gif'),
    weight: 45, sellPrice: 36000, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 4, weaponElement: 'wind', atk: 110, slots: 0, reqLevel: 36, allowedJobs: MONK_ONLY,
    description: 'Punho do Imperador Nível 4 de elemento Vento (Wind, ATK 110).',
  },
  1814: {
    id: 1814, name: 'Berserk', category: 'equip', icon: I('item_1818.gif'),
    weight: 50, sellPrice: 40000, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 4, atk: 120, slots: 0, reqLevel: 36, allowedJobs: MONK_ONLY,
    bonusStats: { agi: 2 },
    description: 'Punho Furioso Nível 4 para combos ultrarrápidos de Mestre (ATK 120, AGI +2).',
  },
  1818: {
    id: 1818, name: 'Magma Fist [3]', category: 'equip', icon: I('item_1818.gif'),
    weight: 65, sellPrice: 35000, equipSlot: 'weapon', weaponType: 'mace',
    weaponLevel: 3, weaponElement: 'fire', atk: 80, slots: 3, reqLevel: 75, allowedJobs: MONK_ONLY,
    description: 'Punho de Magma (Ep 11 Vulcão de Thor) com 3 slots de carta (Fire, ATK 80).',
  },
  1903: {
    id: 1903, name: 'Mandolin [3]', category: 'equip', icon: I('item_1901.png'),
    weight: 40, sellPrice: 12000, equipSlot: 'weapon', weaponType: 'bow',
    weaponLevel: 2, atk: 90, slots: 3, reqLevel: 14, allowedJobs: BARD_ONLY,
    description: 'Bandolim de 3 slots clássico para Bardos (ATK 90).',
  },
  1907: {
    id: 1907, name: 'Guitar [1]', category: 'equip', icon: I('item_1905.png'),
    weight: 90, sellPrice: 24000, equipSlot: 'weapon', weaponType: 'bow',
    weaponLevel: 3, atk: 142, slots: 1, reqLevel: 27, allowedJobs: BARD_ONLY,
    description: 'Violão de concerto Nível 3 com alto poder ofensivo (ATK 142, 1 Slot).',
  },
  1909: {
    id: 1909, name: 'Harp [2]', category: 'equip', icon: I('item_1905.png'),
    weight: 90, sellPrice: 28000, equipSlot: 'weapon', weaponType: 'bow',
    weaponLevel: 3, atk: 114, slots: 2, reqLevel: 27, allowedJobs: BARD_ONLY,
    bonusStats: { int: 2 },
    description: 'Harpa melodiosa com 2 slots e INT +2 (ATK 114).',
  },
  1913: {
    id: 1913, name: 'Electric Guitar', category: 'equip', icon: I('item_1905.png'),
    weight: 180, sellPrice: 40000, equipSlot: 'weapon', weaponType: 'bow',
    weaponLevel: 4, weaponElement: 'wind', atk: 110, slots: 0, reqLevel: 70, allowedJobs: BARD_ONLY,
    bonusStats: { int: 2, agi: 1 },
    description: 'Guitarra Elétrica Nível 4 de propriedade Vento (Wind, ATK 110, INT +2, AGI +1).',
  },
  1956: {
    id: 1956, name: 'Rante Whip [1]', category: 'equip', icon: I('item_1954.png'),
    weight: 90, sellPrice: 24000, equipSlot: 'weapon', weaponType: 'bow',
    weaponLevel: 3, atk: 135, slots: 1, reqLevel: 27, allowedJobs: DANCER_ONLY,
    description: 'Chicote trançado Nível 3 com 1 slot para Odaliscas e Ciganas (ATK 135).',
  },
  1963: {
    id: 1963, name: 'Rapture Rose', category: 'equip', icon: I('item_1954.png'),
    weight: 30, sellPrice: 36000, equipSlot: 'weapon', weaponType: 'bow',
    weaponLevel: 4, weaponElement: 'poison', atk: 115, slots: 0, reqLevel: 36, allowedJobs: DANCER_ONLY,
    description: 'Rosa do Êxtase Nível 4 com espinhos venenosos (Poison, ATK 115).',
  },
  1970: {
    id: 1970, name: "Queen's Whip [2]", category: 'equip', icon: I('item_1954.png'),
    weight: 110, sellPrice: 44000, equipSlot: 'weapon', weaponType: 'bow',
    weaponLevel: 4, atk: 150, slots: 2, reqLevel: 65, allowedJobs: DANCER_ONLY,
    bonusStats: { int: 2, luk: 1 },
    description: 'Chicote da Rainha Nível 4 com 2 slots de carta (ATK 150, INT +2, LUK +1).',
  },

  // =========================================================================
  // SHIELDS (Classic + Episode 11 Pre-Renewal)
  // =========================================================================
  2108: {
    id: 2108, name: 'Mirror Shield [1]', category: 'equip', icon: I('item_2107.gif'),
    weight: 100, sellPrice: 30000, equipSlot: 'shield', def: 4, mdef: 5, slots: 1, reqLevel: 1,
    description: 'Escudo Espelhado com slot de carta e excelente resistência mágica (DEF 4, MDEF 5, 1 Slot).',
  },
  2109: {
    id: 2109, name: 'Memory Book', category: 'equip', icon: I('item_1550.png'),
    weight: 100, sellPrice: 20000, equipSlot: 'shield', def: 3, mdef: 2, reqLevel: 1,
    allowedJobs: ['sage', 'professor'], bonusStats: { int: 1 },
    description: 'Livro de Memórias equipado como escudo por Sábios e Professores (DEF 3, MDEF 2, INT +1).',
  },
  2114: {
    id: 2114, name: 'Stone Buckler [1]', category: 'equip', icon: I('item_2104.gif'),
    weight: 150, sellPrice: 30000, equipSlot: 'shield', def: 3, slots: 1, reqLevel: 65,
    description: 'Broquel de Pedra (Ep 10.4) com 1 slot e alta resistência contra monstros Grandes (DEF 3).',
  },
  2115: {
    id: 2115, name: "Valkyrja's Shield [1]", category: 'equip', icon: I('item_2115.png'),
    weight: 50, sellPrice: 55000, equipSlot: 'shield', def: 3, mdef: 5, slots: 1, reqLevel: 65,
    description: 'Escudo das Valquírias (Ep 10.4 Templo de Odin). O escudo mais icônico do Pre-Renewal: DEF 3, MDEF 5, 1 Slot!',
  },
  2122: {
    id: 2122, name: 'Platinum Shield', category: 'equip', icon: I('item_2107.gif'),
    weight: 120, sellPrice: 40000, equipSlot: 'shield', def: 5, mdef: 5, reqLevel: 68,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND,
    description: 'Escudo de Platina (Ep 11) com forte defesa física e mágica (DEF 5, MDEF 5).',
  },
  2123: {
    id: 2123, name: "Orleans's Server [1]", category: 'equip', icon: I('item_2104.gif'),
    weight: 100, sellPrice: 45000, equipSlot: 'shield', def: 5, mdef: 2, slots: 1, reqLevel: 55,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND,
    description: 'Travessa de Orleans (Ep 11.3 Ilha Esquecida) com 1 slot (DEF 5, MDEF 2).',
  },
  2124: {
    id: 2124, name: 'Thorny Buckler [1]', category: 'equip', icon: I('item_2106.gif'),
    weight: 100, sellPrice: 45000, equipSlot: 'shield', def: 5, mdef: 2, slots: 1, reqLevel: 55,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND,
    description: 'Escudo Espinhoso (Ep 11.3) com 1 slot. Combo clássico com Chifre de Búfalo (DEF 5, MDEF 2).',
  },
  2125: {
    id: 2125, name: 'Strong Shield [1]', category: 'equip', icon: I('item_2106.gif'),
    weight: 250, sellPrice: 45000, equipSlot: 'shield', def: 4, slots: 1, reqLevel: 75,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND,
    description: 'Escudo Firme (Ep 11.3) com 1 slot que impede empurrão em combate (DEF 4).',
  },
  2129: {
    id: 2129, name: 'Exorcism Bible', category: 'equip', icon: I('item_2129.gif'),
    weight: 60, sellPrice: 38000, equipSlot: 'shield', def: 3, mdef: 2, reqLevel: 60,
    allowedJobs: ['priest', 'high_priest'], bonusStats: { int: 1 }, matkBonusPct: 5,
    description: 'Bíblia de Exorcismo (Ep 11.3) para Sacerdotes de Magnus Exorcismus (DEF 3, MDEF 2, INT +1, MATK +5%).',
  },
  2130: {
    id: 2130, name: 'Cross Shield [1]', category: 'equip', icon: I('item_2130.gif'),
    weight: 200, sellPrice: 48000, equipSlot: 'shield', def: 7, slots: 1, reqLevel: 80,
    allowedJobs: ['crusader', 'paladin'], bonusStats: { str: 1 },
    description: 'Escudo Cruzado (Ep 11.3) exclusivo de Templários e Paladinos (DEF 7, STR +1, 1 Slot).',
  },

  // =========================================================================
  // ARMORS (Classic + Episode 11 Pre-Renewal)
  // =========================================================================
  2308: {
    id: 2308, name: 'Mantle [1]', category: 'equip', icon: I('item_2307.gif'),
    weight: 60, sellPrice: 5000, equipSlot: 'armor', def: 4, slots: 1, reqLevel: 1,
    description: 'Capote leve com 1 slot de carta para diversas classes (DEF 4).',
  },
  2313: {
    id: 2313, name: 'Padded Armor [1]', category: 'equip', icon: I('item_2312.gif'),
    weight: 160, sellPrice: 16000, equipSlot: 'armor', def: 7, slots: 1, reqLevel: 1,
    description: 'Armadura acolchoada reforçada com 1 slot de carta (DEF 7).',
  },
  2318: {
    id: 2318, name: "Lord's Clothes [1]", category: 'equip', icon: I('item_2374.gif'),
    weight: 250, sellPrice: 38000, equipSlot: 'armor', def: 8, mdef: 5, slots: 1, reqLevel: 1,
    allowedJobs: KNIGHT_ONLY, bonusStats: { int: 1 },
    description: 'Traje nobre de Cavaleiro com 1 slot e defesa mágica (DEF 8, MDEF 5, INT +1).',
  },
  2319: {
    id: 2319, name: 'Glittering Jacket [1]', category: 'equip', icon: I('item_2374.gif'),
    weight: 250, sellPrice: 36000, equipSlot: 'armor', def: 7, mdef: 5, slots: 1, reqLevel: 60,
    description: 'Paletó Evoluído com 1 slot e excelente DEF/MDEF para todas as classes (DEF 7, MDEF 5).',
  },
  2320: {
    id: 2320, name: 'Formal Suit [1]', category: 'equip', icon: I('item_2309.gif'),
    weight: 30, sellPrice: 28000, equipSlot: 'armor', def: 5, slots: 1, reqLevel: 1,
    description: 'Paletó leve com 1 slot equipável por todas as classes (DEF 5, peso 30).',
  },
  2322: {
    id: 2322, name: 'Silk Robe [1]', category: 'equip', icon: I('item_2321.gif'),
    weight: 40, sellPrice: 16000, equipSlot: 'armor', def: 3, mdef: 10, slots: 1, reqLevel: 1,
    description: 'Manto de Seda com 1 slot e altíssima MDEF (DEF 3, MDEF 10).',
  },
  2326: {
    id: 2326, name: "Saint's Robe [1]", category: 'equip', icon: I('item_2332.gif'),
    weight: 60, sellPrice: 24000, equipSlot: 'armor', def: 6, mdef: 5, slots: 1, reqLevel: 1,
    allowedJobs: ACOLYTE_ALL,
    description: 'Manto Sagrado com 1 slot clássico para Noviços, Sacerdotes e Monges (DEF 6, MDEF 5).',
  },
  2327: {
    id: 2327, name: 'Holy Robe', category: 'equip', icon: I('item_2332.gif'),
    weight: 170, sellPrice: 36000, equipSlot: 'armor', def: 7, mdef: 5, reqLevel: 60,
    allowedJobs: ['priest', 'high_priest'],
    description: 'Batina Sagrada que protege contra ataques Sombrios e Demônios (DEF 7, MDEF 5).',
  },
  2331: {
    id: 2331, name: 'Tights [1]', category: 'equip', icon: I('item_2330.gif'),
    weight: 50, sellPrice: 35500, equipSlot: 'armor', def: 6, slots: 1, reqLevel: 45,
    allowedJobs: ARCHER_ALL, bonusStats: { dex: 1 },
    description: 'Malha de Arqueiro com 1 slot e DEX +1 — armadura clássica de Caçadores (DEF 6).',
  },
  2333: {
    id: 2333, name: 'Silver Robe [1]', category: 'equip', icon: I('item_2332.gif'),
    weight: 70, sellPrice: 12000, equipSlot: 'armor', def: 4, slots: 1, reqLevel: 1,
    allowedJobs: MAGE_ACOLYTE,
    description: 'Manto Prateado com 1 slot para Magos e Noviços (DEF 4).',
  },
  2336: {
    id: 2336, name: 'Thief Clothes [1]', category: 'equip', icon: I('item_2335.gif'),
    weight: 10, sellPrice: 37000, equipSlot: 'armor', def: 6, slots: 1, reqLevel: 1,
    allowedJobs: THIEF_ALL, bonusStats: { agi: 1 },
    description: 'Traje de Gatuno com 1 slot e AGI +1 — ultraleve (DEF 6, peso 10).',
  },
  2337: {
    id: 2337, name: 'Ninja Suit', category: 'equip', icon: I('item_2335.gif'),
    weight: 150, sellPrice: 34000, equipSlot: 'armor', def: 7, reqLevel: 50,
    allowedJobs: ASSASSIN_ONLY, bonusStats: { agi: 1 }, bonusFlee: 5,
    description: 'Traje Ninja para Mercenários e Algozes (DEF 7, AGI +1, FLEE +5).',
  },
  2339: {
    id: 2339, name: 'Pantie', category: 'equip', icon: I('item_2301.gif'),
    weight: 10, sellPrice: 12000, equipSlot: 'armor', def: 4, reqLevel: 1,
    bonusStats: { agi: 1 },
    description: 'Camiseta/Pantie clássica leve. Muito popular em conjunto com Undershirt (DEF 4, AGI +1).',
  },
  2371: {
    id: 2371, name: 'Pantie [1]', category: 'equip', icon: I('item_2302.gif'),
    weight: 10, sellPrice: 30000, equipSlot: 'armor', def: 4, slots: 1, reqLevel: 1,
    bonusStats: { agi: 2 },
    description: 'Versão com slot da clássica Pantie (DEF 4, AGI +2, 1 Slot).',
  },
  2342: {
    id: 2342, name: 'Legion Plate Armor [1]', category: 'equip', icon: I('item_2317.gif'),
    weight: 450, sellPrice: 40000, equipSlot: 'armor', def: 11, slots: 1, reqLevel: 70,
    allowedJobs: KNIGHT_ONLY,
    description: 'Armadura da Legião com 1 slot e a maior DEF base clássica (DEF 11).',
  },
  2345: {
    id: 2345, name: "Lucius's Fierce Armor of Volcano [1]", category: 'equip', icon: I('item_2375.gif'),
    weight: 220, sellPrice: 38000, equipSlot: 'armor', def: 4, slots: 1, reqLevel: 45,
    description: 'Armadura elemental de Fogo com 1 slot (DEF 4).',
  },
  2347: {
    id: 2347, name: "Saphien's Armor of Ocean [1]", category: 'equip', icon: I('item_2374.gif'),
    weight: 220, sellPrice: 38000, equipSlot: 'armor', def: 4, slots: 1, reqLevel: 45,
    description: 'Armadura elemental de Água com 1 slot (DEF 4).',
  },
  2349: {
    id: 2349, name: "Aebecee's Raging Typhoon Armor [1]", category: 'equip', icon: I('item_2374.gif'),
    weight: 220, sellPrice: 38000, equipSlot: 'armor', def: 4, slots: 1, reqLevel: 45,
    description: 'Armadura elemental de Vento com 1 slot (DEF 4).',
  },
  2351: {
    id: 2351, name: 'Claytos Cracking Earth Armor [1]', category: 'equip', icon: I('item_2375.gif'),
    weight: 220, sellPrice: 38000, equipSlot: 'armor', def: 4, slots: 1, reqLevel: 45,
    description: 'Armadura elemental de Terra com 1 slot (DEF 4).',
  },
  2353: {
    id: 2353, name: "Odin's Blessing [1]", category: 'equip', icon: I('item_2375.gif'),
    weight: 250, sellPrice: 42000, equipSlot: 'armor', def: 6, slots: 1, reqLevel: 65,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND,
    description: 'Bênção de Odin (Ep 10.4 Templo de Odin) com 1 slot (DEF 6).',
  },
  2354: {
    id: 2354, name: "Goibne's Armor", category: 'equip', icon: I('item_2316.gif'),
    weight: 350, sellPrice: 34000, equipSlot: 'armor', def: 7, reqLevel: 54,
    bonusStats: { vit: 2 }, bonusHpPct: 10,
    description: 'Armadura de Goibne que eleva VIT +2 e MaxHP +10% (DEF 7).',
  },
  2357: {
    id: 2357, name: 'Valkyrian Armor [1]', category: 'equip', icon: I('item_2357.png'),
    weight: 280, sellPrice: 70000, equipSlot: 'armor', def: 6, slots: 1, reqLevel: 1,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND,
    bonusStats: { str: 1, agi: 1, vit: 1, int: 1, dex: 1, luk: 1 },
    description: 'Armadura das Valquírias (Ep 10.4 Valkyrie Randgris). Indestrutível, +1 em TODOS os atributos e 1 Slot (DEF 6)!',
  },
  2364: {
    id: 2364, name: 'Meteor Plate [1]', category: 'equip', icon: I('item_2375.gif'),
    weight: 300, sellPrice: 48000, equipSlot: 'armor', def: 10, slots: 1, reqLevel: 55,
    allowedJobs: ['knight', 'crusader', 'blacksmith', 'alchemist', 'lord_knight', 'paladin', 'whitesmith', 'creator'],
    description: 'Armadura de Meteoro (Ep 11.2 Vulcão de Thor) com 1 slot e alta resistência a Atordoar/Congelar (DEF 10).',
  },
  2365: {
    id: 2365, name: 'Robe of Cast [1]', category: 'equip', icon: I('item_2374.gif'),
    weight: 110, sellPrice: 48000, equipSlot: 'armor', def: 5, mdef: 4, slots: 1, reqLevel: 75,
    allowedJobs: WIZ_SAGE, matkBonusPct: 3,
    description: 'Manto da Conjuração (Ep 11.2) com 1 slot para Bruxos e Professores (DEF 5, MDEF 4, MATK +3%).',
  },
  2367: {
    id: 2367, name: 'Sniping Suit [1]', category: 'equip', icon: I('item_2330.gif'),
    weight: 75, sellPrice: 52000, equipSlot: 'armor', def: 5, mdef: 5, slots: 1, reqLevel: 50,
    allowedJobs: ['sniper'], bonusCrit: 6,
    description: 'Traje do Atirador (Ep 11.2/11.3) exclusivo de Atiradores de Elite (DEF 5, MDEF 5, CRIT +6, 1 Slot).',
  },
  2372: {
    id: 2372, name: 'Mage Coat [1]', category: 'equip', icon: I('item_2321.gif'),
    weight: 60, sellPrice: 36000, equipSlot: 'armor', def: 5, mdef: 5, slots: 1, reqLevel: 50,
    allowedJobs: MAGE_ALL, bonusStats: { int: 1 },
    description: 'Casaco de Mago com 1 slot, INT +1 e MDEF +5 (DEF 5).',
  },

  // =========================================================================
  // GARMENTS (Classic + Episode 11 Pre-Renewal)
  // =========================================================================
  2502: {
    id: 2502, name: 'Hood [1]', category: 'equip', icon: I('item_2501.gif'),
    weight: 20, sellPrice: 5000, equipSlot: 'garment', def: 1, slots: 1, reqLevel: 1,
    description: 'Capuz leve com 1 slot equipável desde o nível 1 (DEF 1).',
  },
  2504: {
    id: 2504, name: 'Muffler [1]', category: 'equip', icon: I('item_2503.gif'),
    weight: 40, sellPrice: 12000, equipSlot: 'garment', def: 2, slots: 1, reqLevel: 1,
    description: 'Cachecol clássico com 1 slot de carta (Raydric/Whisper) para todas as classes (DEF 2).',
  },
  2506: {
    id: 2506, name: 'Manteau [1]', category: 'equip', icon: I('item_2505.gif'),
    weight: 60, sellPrice: 28000, equipSlot: 'garment', def: 4, slots: 1, reqLevel: 1,
    description: 'Sobrepeliz clássico com 1 slot e alta DEF (DEF 4).',
  },
  2507: {
    id: 2507, name: 'Ancient Cape', category: 'equip', icon: I('item_2505.gif'),
    weight: 60, sellPrice: 26000, equipSlot: 'garment', def: 3, reqLevel: 65,
    bonusStats: { agi: 1 }, bonusFlee: 5,
    description: 'Capa Antiga que concede AGI +1 e FLEE +5 (DEF 3).',
  },
  2509: {
    id: 2509, name: "Survivor's Manteau", category: 'equip', icon: I('item_2508.gif'),
    weight: 55, sellPrice: 36000, equipSlot: 'garment', def: 0, reqLevel: 75,
    bonusStats: { vit: 10 },
    description: 'Manto do Sobrevivente que concede impressionantes VIT +10!',
  },
  2514: {
    id: 2514, name: 'Pauldron [1]', category: 'equip', icon: I('item_2505.gif'),
    weight: 80, sellPrice: 38000, equipSlot: 'garment', def: 5, slots: 1, reqLevel: 80,
    allowedJobs: ['lord_knight', 'paladin', 'whitesmith', 'creator'],
    description: 'Ombreiras pesadas com 1 slot para Transclasses de linha de frente (DEF 5).',
  },
  2516: {
    id: 2516, name: 'Falcon Muffler', category: 'equip', icon: I('item_2503.gif'),
    weight: 40, sellPrice: 32000, equipSlot: 'garment', def: 3, reqLevel: 65,
    bonusFlee: 15, bonusPerfectDodge: 5,
    description: 'Cachecol do Falcão com FLEE +15 e Esquiva Perfeita +5 (DEF 3).',
  },
  2517: {
    id: 2517, name: "Vali's Manteau", category: 'equip', icon: I('item_2505.gif'),
    weight: 60, sellPrice: 34000, equipSlot: 'garment', def: 4, reqLevel: 65,
    bonusHp: 150,
    description: 'Manto de Vali (Ep 10.4) que reduz dano Neutro e eleva HP (DEF 4, MaxHP +150).',
  },
  2518: {
    id: 2518, name: "Morpheus's Shawl", category: 'equip', icon: I('item_2508.gif'),
    weight: 60, sellPrice: 30000, equipSlot: 'garment', def: 3, mdef: 3, reqLevel: 33,
    bonusSpPct: 10,
    description: 'Xale de Morfeu que amplia MaxSP em +10% e MDEF +3 (DEF 3).',
  },
  2519: {
    id: 2519, name: "Morrigane's Manteau", category: 'equip', icon: I('item_2505.gif'),
    weight: 60, sellPrice: 34000, equipSlot: 'garment', def: 3, reqLevel: 61,
    bonusStats: { luk: 2 }, bonusPerfectDodge: 8,
    description: 'Manto de Morrigane com LUK +2 e Esquiva Perfeita +8 (DEF 3).',
  },
  2520: {
    id: 2520, name: "Goibne's Spaulders", category: 'equip', icon: I('item_2505.gif'),
    weight: 70, sellPrice: 32000, equipSlot: 'garment', def: 3, mdef: 2, reqLevel: 54,
    bonusStats: { vit: 1 },
    description: 'Ombreiras de Goibne com VIT +1 e MDEF +2 (DEF 3).',
  },
  2522: {
    id: 2522, name: 'Undershirt [1]', category: 'equip', icon: I('item_2501.gif'),
    weight: 15, sellPrice: 32000, equipSlot: 'garment', def: 2, slots: 1, reqLevel: 1,
    bonusStats: { agi: 2 }, bonusFlee: 8,
    description: 'Camiseta com 1 slot! Favorita de classes AGI por conceder AGI +2 e FLEE +8 (DEF 2).',
  },
  2523: {
    id: 2523, name: 'Undershirt', category: 'equip', icon: I('item_2501.gif'),
    weight: 15, sellPrice: 14000, equipSlot: 'garment', def: 2, reqLevel: 1,
    bonusStats: { agi: 1 }, bonusFlee: 5,
    description: 'Camiseta clássica de esquiva (DEF 2, AGI +1, FLEE +5).',
  },
  2524: {
    id: 2524, name: "Valkyrie's Manteau [1]", category: 'equip', icon: I('item_2524.png'),
    weight: 50, sellPrice: 65000, equipSlot: 'garment', def: 3, slots: 1, reqLevel: 1,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND, bonusPerfectDodge: 5,
    description: 'Manto das Valquírias (Ep 10.4 Valkyrie Randgris). Indestrutível, Esquiva Perfeita +5 e 1 Slot (DEF 3).',
  },
  2528: {
    id: 2528, name: 'Wool Scarf [1]', category: 'equip', icon: I('item_2528.png'),
    weight: 50, sellPrice: 44000, equipSlot: 'garment', def: 3, mdef: 4, slots: 1, reqLevel: 55,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND, bonusHpPct: 5,
    description: 'Cachecol de Lã (Ep 11.3 Banshee). Combo clássico com Sapatos da Maré (DEF 3, MDEF 4, MaxHP +5%, 1 Slot).',
  },
  2536: {
    id: 2536, name: 'Skin of Ventoss [1]', category: 'equip', icon: I('item_2536.gif'),
    weight: 25, sellPrice: 46000, equipSlot: 'garment', def: 2, mdef: 2, slots: 1, reqLevel: 60,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND, bonusHp: 200, bonusFlee: 10,
    description: 'Pele de Ventus (Ep 11.2/11.3) ultraleve com MaxHP +200, FLEE +10, MDEF +2 e 1 Slot (DEF 2).',
  },

  // =========================================================================
  // FOOTGEAR (Classic + Episode 11 Pre-Renewal)
  // =========================================================================
  2402: {
    id: 2402, name: 'Sandals [1]', category: 'equip', icon: I('item_2401.gif'),
    weight: 20, sellPrice: 4500, equipSlot: 'footgear', def: 1, slots: 1, reqLevel: 1,
    description: 'Sandálias leves com 1 slot de carta para qualquer classe (DEF 1).',
  },
  2406: {
    id: 2406, name: 'Boots [1]', category: 'equip', icon: I('item_2405.gif'),
    weight: 60, sellPrice: 24000, equipSlot: 'footgear', def: 4, slots: 1, reqLevel: 1,
    description: 'Botas reforçadas com 1 slot — calçado clássico para cartas Matyr/Verit/Ferus (DEF 4).',
  },
  2407: {
    id: 2407, name: 'Crystal Pumps', category: 'equip', icon: I('item_2403.gif'),
    weight: 10, sellPrice: 22000, equipSlot: 'footgear', def: 0, mdef: 10, reqLevel: 1,
    bonusStats: { luk: 5 },
    description: 'Sapatinhos de Cristal com altíssima MDEF +10 e LUK +5.',
  },
  2408: {
    id: 2408, name: 'Shackles', category: 'equip', icon: I('item_2405.gif'),
    weight: 300, sellPrice: 18000, equipSlot: 'footgear', def: 3, reqLevel: 1,
    bonusAtk: 15,
    description: 'Grilhões pesados de Glast Heim que aumentam o poder físico (DEF 3, ATK +15).',
  },
  2412: {
    id: 2412, name: 'Greaves [1]', category: 'equip', icon: I('item_2405.gif'),
    weight: 75, sellPrice: 36000, equipSlot: 'footgear', def: 5, slots: 1, reqLevel: 65,
    allowedJobs: ['knight', 'crusader', 'blacksmith', 'alchemist', 'lord_knight', 'paladin', 'whitesmith', 'creator'],
    description: 'Grevas pesadas com 1 slot e alta defesa (DEF 5).',
  },
  2413: {
    id: 2413, name: "Fricco's Shoes", category: 'equip', icon: I('item_2404.gif'),
    weight: 50, sellPrice: 30000, equipSlot: 'footgear', def: 3, reqLevel: 65,
    bonusStats: { agi: 2 },
    description: 'Sapatos de Fricco (Ep 10.4) que aumentam agilidade (DEF 3, AGI +2).',
  },
  2414: {
    id: 2414, name: 'Bunny Slipper', category: 'equip', icon: I('item_2401.gif'),
    weight: 30, sellPrice: 22000, equipSlot: 'footgear', def: 3, mdef: 3, reqLevel: 30,
    bonusStats: { luk: 3 },
    description: 'Pantufas de Coelho fofas que concedem LUK +3 e MDEF +3 (DEF 3).',
  },
  2421: {
    id: 2421, name: "Valkyrie's Shoes [1]", category: 'equip', icon: I('item_2421.png'),
    weight: 50, sellPrice: 65000, equipSlot: 'footgear', def: 4, slots: 1, reqLevel: 1,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND, bonusHpPct: 5,
    description: 'Sapatos das Valquírias (Ep 10.4 Valkyrie Randgris). Indestrutível, MaxHP +5% e 1 Slot (DEF 4).',
  },
  2422: {
    id: 2422, name: 'High Fashion Sandals [1]', category: 'equip', icon: I('item_2401.gif'),
    weight: 50, sellPrice: 36000, equipSlot: 'footgear', def: 2, mdef: 10, slots: 1, reqLevel: 40,
    description: 'Sandálias Elegantes com 1 slot e MDEF +10 (DEF 2).',
  },
  2423: {
    id: 2423, name: 'Variant Shoes', category: 'equip', icon: I('item_2423.png'),
    weight: 50, sellPrice: 70000, equipSlot: 'footgear', def: 3, reqLevel: 85,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND, bonusHpPct: 20, bonusSpPct: 20,
    description: 'Sapatos Divergentes (Ep 11.3 Beelzebub). O calçado mais desejado do Pre-Renewal: MaxHP +20%, MaxSP +20%, DEF 3!',
  },
  2424: {
    id: 2424, name: 'Tidal Shoes [1]', category: 'equip', icon: I('item_2424.png'),
    weight: 30, sellPrice: 44000, equipSlot: 'footgear', def: 3, slots: 1, reqLevel: 55,
    allowedJobs: ALL_TRANSCENDENT_AND_SECOND, bonusHpPct: 5,
    description: 'Sapatos da Maré (Ep 11.3 Zumbi Dilacerado). Combo clássico com Cachecol de Lã (DEF 3, MaxHP +5%, 1 Slot).',
  },
  2425: {
    id: 2425, name: 'Black Leather Boots [1]', category: 'equip', icon: I('item_2433.gif'),
    weight: 50, sellPrice: 42000, equipSlot: 'footgear', def: 4, slots: 1, reqLevel: 55,
    bonusStats: { agi: 1 },
    description: 'Botas de Couro Preto (Ep 11) com 1 slot e AGI +1 (DEF 4).',
  },

  // =========================================================================
  // HEADGEARS (Classic + Episode 11 Pre-Renewal)
  // =========================================================================
  2227: {
    id: 2227, name: 'Cap [1]', category: 'equip', icon: I('item_2226.gif'),
    weight: 40, sellPrice: 12000, equipSlot: 'headTop', def: 4, slots: 1, reqLevel: 1,
    description: 'Barrete clássico com 1 slot de carta (DEF 4).',
  },
  2229: {
    id: 2229, name: 'Helm [1]', category: 'equip', icon: I('item_2228.gif'),
    weight: 60, sellPrice: 22000, equipSlot: 'headTop', def: 6, slots: 1, reqLevel: 1,
    allowedJobs: SWORDMAN_ONLY,
    description: 'Elmo pesado de aço com 1 slot para Espadachins (DEF 6).',
  },
  2233: {
    id: 2233, name: 'Circlet [1]', category: 'equip', icon: I('item_2232.gif'),
    weight: 30, sellPrice: 15000, equipSlot: 'headTop', def: 3, mdef: 3, slots: 1, reqLevel: 1,
    description: 'Tiara clássica com 1 slot de carta e MDEF +3 (DEF 3).',
  },
  5017: {
    id: 5017, name: 'Bone Helm [1]', category: 'equip', icon: I('item_2228.gif'),
    weight: 80, sellPrice: 36000, equipSlot: 'headTop', def: 7, slots: 1, reqLevel: 70,
    allowedJobs: ['knight', 'crusader', 'blacksmith', 'lord_knight', 'paladin', 'whitesmith'],
    description: 'Elmo de Osso com 1 slot e a maior DEF física clássica de cabeça (DEF 7).',
  },
  5069: {
    id: 5069, name: 'Ghost Bandana', category: 'equip', icon: I('item_2211.gif'),
    weight: 10, sellPrice: 22000, equipSlot: 'headTop', def: 0, reqLevel: 1,
    bonusStats: { agi: 2 },
    description: 'Bandana Fantasma clássica que concede AGI +2.',
  },
  5068: {
    id: 5068, name: 'Evil Wing Ears', category: 'equip', icon: I('item_2255.gif'),
    weight: 10, sellPrice: 36000, equipSlot: 'headMid', def: 1, reqLevel: 70,
    bonusStats: { str: 1 },
    description: 'Orelhas de Asas Malignas (Meio) — clássico Pre-Renewal de STR +1 e DEF 1.',
  },
  5074: {
    id: 5074, name: 'Angel Wing Ears', category: 'equip', icon: I('item_2254.gif'),
    weight: 10, sellPrice: 36000, equipSlot: 'headMid', def: 1, reqLevel: 70,
    bonusStats: { str: 1 },
    description: 'Orelhas de Asas Angelicais (Meio) — clássico Pre-Renewal de STR +1 e DEF 1.',
  },
  5120: {
    id: 5120, name: "Magni's Cap", category: 'equip', icon: I('item_2228.gif'),
    weight: 100, sellPrice: 32000, equipSlot: 'headTop', def: 5, reqLevel: 65,
    bonusStats: { str: 2 },
    description: 'Elmo de Magni (Ep 10.4) que concede STR +2 e DEF 5.',
  },
  5123: {
    id: 5123, name: "Ulle's Cap [1]", category: 'equip', icon: I('item_2226.gif'),
    weight: 50, sellPrice: 44000, equipSlot: 'headTop', def: 3, slots: 1, reqLevel: 65,
    bonusStats: { dex: 2, agi: 1 },
    description: 'Chapéu de Ulle (Ep 10.4 Templo de Odin) com 1 slot! DEX +2, AGI +1, DEF 3.',
  },
  5126: {
    id: 5126, name: "Morpheus's Hood", category: 'equip', icon: I('item_2220.gif'),
    weight: 20, sellPrice: 28000, equipSlot: 'headTop', def: 3, reqLevel: 33,
    bonusStats: { int: 2 },
    description: 'Capuz de Morfeu com INT +2 e DEF 3.',
  },
  5127: {
    id: 5127, name: "Morrigane's Helm", category: 'equip', icon: I('item_2228.gif'),
    weight: 50, sellPrice: 32000, equipSlot: 'headTop', def: 4, reqLevel: 61,
    bonusStats: { luk: 2 }, bonusAtk: 3,
    description: 'Elmo de Morrigane que concede LUK +2, ATK +3 e DEF 4.',
  },
  5128: {
    id: 5128, name: "Goibne's Helm", category: 'equip', icon: I('item_2228.gif'),
    weight: 50, sellPrice: 32000, equipSlot: 'headTop', def: 5, mdef: 3, reqLevel: 54,
    bonusStats: { vit: 3 },
    description: 'Elmo de Goibne com VIT +3, MDEF +3 e DEF 5.',
  },
  5137: {
    id: 5137, name: 'Alice Doll [1]', category: 'equip', icon: I('item_2213.png'),
    weight: 50, sellPrice: 42000, equipSlot: 'headTop', def: 0, slots: 1, reqLevel: 30,
    bonusStats: { str: 1 }, bonusAtk: 10,
    description: 'Boneca de Alice com 1 slot! Muito cobiçada por conceder STR +1 e +10 ATK contra Humanoides.',
  },
  5170: {
    id: 5170, name: 'Feather Beret', category: 'equip', icon: I('item_2226.gif'),
    weight: 60, sellPrice: 44000, equipSlot: 'headTop', def: 1, mdef: 1, reqLevel: 1,
    bonusHpPct: 5,
    description: 'Boina Alada (Ep 11.1 Rachel). Ícone Pre-Renewal de defesa contra Humanoides (DEF 1, MDEF 1, MaxHP +5%).',
  },
};

// =========================================================================
// EXTRA PRE-RENEWAL EPISODE 1–11.3 CARDS (ZERO ID COLLISIONS!)
// =========================================================================
export const EP11_EXTRA_CARDS: Record<number, CardEffectDef> = {
  4230: { id: 4230, compoundSlot: 'shield', summary: '-30% dano recebido de monstros Humanoide (Demi-Human).', resistRace: { 'Demi-Human': 30 } },
  4231: { id: 4231, compoundSlot: 'accessory', summary: 'DEX +3.', bonusStats: { dex: 3 } },
  4232: { id: 4232, compoundSlot: 'accessory', summary: 'MaxSP +5%, INT +1, Regeneração de SP +5%.', bonusMaxSpPct: 5, bonusStats: { int: 1 }, spRegenPct: 5 },
  4233: { id: 4233, compoundSlot: 'shield', summary: '-30% dano recebido de monstros Demônio (Demon).', resistRace: { Demon: 30 } },
  4234: { id: 4234, compoundSlot: 'shield', summary: '-35% dano de monstros Grandes/Chefes, DEF +1.', resistSize: { Large: 35 }, bonusDef: 1 },
  4235: { id: 4235, compoundSlot: 'headgear', summary: 'STR +1, HIT +5 (Imunidade a Cegueira).', bonusStats: { str: 1 }, bonusHit: 5 },
  4237: { id: 4237, compoundSlot: 'shield', summary: 'DEF +2, MDEF +5.', bonusDef: 2, bonusMdef: 5 },
  4238: { id: 4238, compoundSlot: 'armor', summary: 'MVP: -20% dano Água, DEF +3, chance de Congelar atacantes.', resistElement: { water: 20 }, bonusDef: 3 },
  4239: { id: 4239, compoundSlot: 'footgear', summary: 'MVP: Todos atributos +1, MaxHP +10%, DEF +3.', bonusStats: { str: 1, agi: 1, vit: 1, int: 1, dex: 1, luk: 1 }, bonusMaxHpPct: 10, bonusDef: 3 },
  4240: { id: 4240, compoundSlot: 'armor', summary: 'MVP: MaxHP +100%, DEF -25, MDEF -25.', bonusMaxHpPct: 100, bonusDef: -25, bonusMdef: -25 },
  4241: { id: 4241, compoundSlot: 'armor', summary: 'MVP: VIT +3, DEF +3, Armadura indestrutível.', bonusStats: { vit: 3 }, bonusDef: 3 },
  4242: { id: 4242, compoundSlot: 'headgear', summary: 'MVP: DEX +2, +15% dano mágico contra Chefes/Grandes.', bonusStats: { dex: 2 }, dmgVsSize: { Large: 15 } },
  4243: { id: 4243, compoundSlot: 'armor', summary: 'MVP: +30% dano de Fogo, MDEF +5.', dmgVsElement: { fire: 30 }, bonusMdef: 5 },
  4244: { id: 4244, compoundSlot: 'armor', summary: 'MVP: +35% dano contra Sagrado, Sombrio, Anjo e Demônio.', dmgVsElement: { holy: 35, shadow: 35 }, dmgVsRace: { Angel: 35, Demon: 35 } },
  4245: { id: 4245, compoundSlot: 'weapon', summary: 'MVP: ATK +25, CRIT +5, +10% dano vs Grandes.', bonusAtk: 25, bonusCrit: 5, dmgVsSize: { Large: 10 } },
  4246: { id: 4246, compoundSlot: 'accessory', summary: 'MVP: ATK +20, CRIT +10, HIT +10.', bonusAtk: 20, bonusCrit: 10, bonusHit: 10 },
  4247: { id: 4247, compoundSlot: 'accessory', summary: 'MVP: Tempo de Conjuração -30%.', castTimePct: -30 },
  4248: { id: 4248, compoundSlot: 'weapon', summary: 'MVP: ATK +25, +15% dano físico geral (Ignora DEF).', bonusAtk: 25, dmgVsSize: { Small: 15, Medium: 15, Large: 15 } },
  4249: { id: 4249, compoundSlot: 'headgear', summary: 'MVP: INT +3, MDEF +5 (Imune a Maldição/Cegueira).', bonusStats: { int: 3 }, bonusMdef: 5 },
  4250: { id: 4250, compoundSlot: 'headgear', summary: 'MVP: INT +2, MaxSP +10%, Regeneração de SP +10%.', bonusStats: { int: 2 }, bonusMaxSpPct: 10, spRegenPct: 10 },
  4251: { id: 4251, compoundSlot: 'armor', summary: 'MVP: +25% dano contra Dragão, ATK +15, MDEF +10.', dmgVsRace: { Dragon: 25 }, bonusAtk: 15, bonusMdef: 10 },
  4252: { id: 4252, compoundSlot: 'headgear', summary: 'Mini-Boss: MaxHP +300, Regeneração de SP +25%.', bonusMaxHp: 300, spRegenPct: 25 },
  4253: { id: 4253, compoundSlot: 'armor', summary: 'INT +2, MaxSP +50.', bonusStats: { int: 2 }, bonusMaxSp: 50 },
  4254: { id: 4254, compoundSlot: 'garment', summary: 'AGI +3, CRIT +1.', bonusStats: { agi: 3 }, bonusCrit: 1 },
  4258: { id: 4258, compoundSlot: 'weapon', summary: 'ATK +20, +10% dano de Fogo.', bonusAtk: 20, dmgVsElement: { fire: 10 } },
};

const cardItem = (id: number, name: string, slotLabel: string): ItemDef => ({
  id,
  name,
  category: 'card',
  icon: I('item_4001.gif'),
  weight: 1,
  buyPrice: 20,
  sellPrice: 10,
  description: `Carta de monstro (${name}). ${EP11_EXTRA_CARDS[id].summary} Compound on: ${slotLabel}.`,
});

export const EP11_EXTRA_CARD_ITEMS: Record<number, ItemDef> = {
  4230: cardItem(4230, 'Thara Frog Card', 'Shield'),
  4231: cardItem(4231, 'Zerom Card', 'Accessory'),
  4232: cardItem(4232, 'Vitata Card', 'Accessory'),
  4233: cardItem(4233, 'Khalitzburg Card', 'Shield'),
  4234: cardItem(4234, 'Alice Card', 'Shield'),
  4235: cardItem(4235, 'Deviruchi Card', 'Headgear'),
  4237: cardItem(4237, 'Sting Card', 'Shield'),
  4238: cardItem(4238, 'Garm Card', 'Armor'),
  4239: cardItem(4239, 'Amon Ra Card', 'Footgear'),
  4240: cardItem(4240, 'Tao Gunka Card', 'Armor'),
  4241: cardItem(4241, 'RSX-0806 Card', 'Armor'),
  4242: cardItem(4242, 'Vesper Card', 'Headgear'),
  4243: cardItem(4243, 'Ktullanux Card', 'Armor'),
  4244: cardItem(4244, 'Gloom Under Night Card', 'Armor'),
  4245: cardItem(4245, 'Atroce Card', 'Weapon'),
  4246: cardItem(4246, 'Ifrit Card', 'Accessory'),
  4247: cardItem(4247, 'Beelzebub Card', 'Accessory'),
  4248: cardItem(4248, 'Incantation Samurai Card', 'Weapon'),
  4249: cardItem(4249, 'Evil Snake Lord Card', 'Headgear'),
  4250: cardItem(4250, 'Bacsojin Card', 'Headgear'),
  4251: cardItem(4251, 'Detardeurus Card', 'Armor'),
  4252: cardItem(4252, 'Archangeling Card', 'Headgear'),
  4253: cardItem(4253, 'Geographer Card', 'Armor'),
  4254: cardItem(4254, 'Baphomet Jr. Card', 'Garment'),
  4258: cardItem(4258, 'Bloody Knight Card', 'Weapon'),
};

// =========================================================================
// MISSING CLASSIC & EPISODE 11.3 PRE-RENEWAL MONSTERS (INCL. THARA FROG!)
// =========================================================================
export const EP11_EXTRA_MONSTERS: Record<number, MonsterDef> = {
  1034: {
    id: 1034, name: 'Thara Frog', level: 22, hp: 1434, baseExp: 244, jobExp: 152,
    atkMin: 85, atkMax: 107, def: 0, mdef: 10,
    stats: { str: 1, agi: 22, vit: 22, int: 20, dex: 29, luk: 15 },
    size: 'Medium', race: 'Fish', element: 'water', elementLevel: 2,
    attackRange: 1.4, walkSpeed: 240, attackDelayMs: 1750, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1034.png', sheetFrames: 4, cellW: 46, cellH: 55,
    skills: [{ name: 'Water Attack', element: 'water', mult: 1.35, chance: 0.18 }],
    drops: [
      { itemId: 908, baseRate: 55 },
      { itemId: 938, baseRate: 22 },
      { itemId: 910, baseRate: 8 },
      { itemId: 508, baseRate: 6 },
      { itemId: 2333, baseRate: 0.25 },
      { itemId: 4230, baseRate: 0.02, stealProtected: true },
    ],
  },
  1176: {
    id: 1176, name: 'Vitata', level: 21, hp: 1320, baseExp: 192, jobExp: 135,
    atkMin: 72, atkMax: 92, def: 10, mdef: 15,
    stats: { str: 18, agi: 21, vit: 21, int: 25, dex: 24, luk: 15 },
    size: 'Small', race: 'Insect', element: 'earth', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 230, attackDelayMs: 1750, behavior: ['Passive', 'Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1176.png', sheetFrames: 6, cellW: 51, cellH: 37,
    skills: [{ name: 'Earth Attack', element: 'earth', mult: 1.3, chance: 0.16 }],
    drops: [
      { itemId: 518, baseRate: 18 },
      { itemId: 526, baseRate: 2.5 },
      { itemId: 911, baseRate: 35 },
      { itemId: 2326, baseRate: 0.2 },
      { itemId: 4232, baseRate: 0.02, stealProtected: true },
    ],
  },
  1178: {
    id: 1178, name: 'Zerom', level: 32, hp: 2890, baseExp: 518, jobExp: 320,
    atkMin: 165, atkMax: 210, def: 10, mdef: 5,
    stats: { str: 28, agi: 24, vit: 30, int: 20, dex: 35, luk: 16 },
    size: 'Medium', race: 'Demi-Human', element: 'fire', elementLevel: 2,
    attackRange: 1.4, walkSpeed: 240, attackDelayMs: 1800, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1178.png', sheetFrames: 6, cellW: 50, cellH: 87,
    skills: [{ name: 'Fire Strike', element: 'fire', mult: 1.4, chance: 0.2 }],
    drops: [
      { itemId: 911, baseRate: 40 },
      { itemId: 2604, baseRate: 0.45 },
      { itemId: 2624, baseRate: 0.08 },
      { itemId: 1715, baseRate: 0.25 },
      { itemId: 4231, baseRate: 0.02, stealProtected: true },
    ],
  },
  1109: {
    id: 1109, name: 'Deviruchi', level: 48, hp: 6200, baseExp: 1720, jobExp: 1180,
    atkMin: 340, atkMax: 420, def: 15, mdef: 25,
    stats: { str: 42, agi: 48, vit: 38, int: 40, dex: 52, luk: 35 },
    size: 'Small', race: 'Demon', element: 'shadow', elementLevel: 2,
    attackRange: 1.5, walkSpeed: 190, attackDelayMs: 1550, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1109.png', sheetFrames: 8, cellW: 86, cellH: 57,
    skills: [{ name: 'Dark Strike', element: 'shadow', mult: 1.45, chance: 0.22 }],
    drops: [
      { itemId: 756, baseRate: 3.5 },
      { itemId: 2609, baseRate: 0.6 },
      { itemId: 5068, baseRate: 0.15 },
      { itemId: 1255, baseRate: 0.25 },
      { itemId: 4235, baseRate: 0.02, stealProtected: true },
    ],
  },
  1207: {
    id: 1207, name: 'Sting', level: 66, hp: 10948, baseExp: 5192, jobExp: 2772,
    atkMin: 560, atkMax: 810, def: 48, mdef: 20,
    stats: { str: 58, agi: 42, vit: 62, int: 30, dex: 64, luk: 25 },
    size: 'Medium', race: 'Formless', element: 'earth', elementLevel: 3,
    attackRange: 1.5, walkSpeed: 235, attackDelayMs: 1650, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1207.png', sheetFrames: 12, cellW: 56, cellH: 89,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.55, chance: 0.24 }],
    drops: [
      { itemId: 756, baseRate: 4.5 },
      { itemId: 984, baseRate: 0.9 },
      { itemId: 2624, baseRate: 0.12 },
      { itemId: 4237, baseRate: 0.02, stealProtected: true },
    ],
  },
  1101: {
    id: 1101, name: 'Baphomet Jr.', level: 53, hp: 7850, baseExp: 2450, jobExp: 1620,
    atkMin: 440, atkMax: 560, def: 18, mdef: 20,
    stats: { str: 48, agi: 55, vit: 42, int: 35, dex: 56, luk: 30 },
    size: 'Small', race: 'Demon', element: 'shadow', elementLevel: 3,
    attackRange: 1.5, walkSpeed: 180, attackDelayMs: 1500, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1101.png', sheetFrames: 8, cellW: 99, cellH: 120,
    skills: [{ name: 'Shadow Slash', element: 'shadow', mult: 1.5, chance: 0.22 }],
    drops: [
      { itemId: 756, baseRate: 4 },
      { itemId: 5120, baseRate: 0.2 },
      { itemId: 1365, baseRate: 0.12 },
      { itemId: 2616, baseRate: 0.2 },
      { itemId: 4254, baseRate: 0.02, stealProtected: true },
    ],
  },
  1132: {
    id: 1132, name: 'Khalitzburg', level: 63, hp: 19200, baseExp: 4860, jobExp: 2740,
    atkMin: 790, atkMax: 1020, def: 38, mdef: 20,
    stats: { str: 65, agi: 42, vit: 64, int: 35, dex: 62, luk: 25 },
    size: 'Large', race: 'Undead', element: 'undead', elementLevel: 1,
    attackRange: 1.8, walkSpeed: 210, attackDelayMs: 1650, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1132.png', sheetFrames: 6, cellW: 39, cellH: 108,
    skills: [{ name: 'Grimtooth Slash', element: 'undead', mult: 1.65, chance: 0.25 }],
    drops: [
      { itemId: 985, baseRate: 2.2 },
      { itemId: 2412, baseRate: 0.25 },
      { itemId: 1158, baseRate: 0.35 },
      { itemId: 2108, baseRate: 0.25 },
      { itemId: 4233, baseRate: 0.02, stealProtected: true },
    ],
  },
  1268: {
    id: 1268, name: 'Bloody Knight', level: 76, hp: 46500, baseExp: 14500, jobExp: 8800,
    atkMin: 1450, atkMax: 2100, def: 45, mdef: 35,
    stats: { str: 85, agi: 52, vit: 75, int: 55, dex: 82, luk: 30 },
    size: 'Large', race: 'Formless', element: 'shadow', elementLevel: 4,
    attackRange: 2.0, walkSpeed: 195, attackDelayMs: 1550, behavior: ['Aggressive', 'Mini-Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1268.png', sheetFrames: 10, cellW: 184, cellH: 287,
    skills: [{ name: 'Meteor Storm', element: 'fire', mult: 1.9, chance: 0.28 }],
    drops: [
      { itemId: 984, baseRate: 12 },
      { itemId: 985, baseRate: 12 },
      { itemId: 1182, baseRate: 0.6 },
      { itemId: 1168, baseRate: 0.8 },
      { itemId: 2342, baseRate: 0.7 },
      { itemId: 2114, baseRate: 0.8 },
      { itemId: 4258, baseRate: 0.05, stealProtected: true },
    ],
  },
  1275: {
    id: 1275, name: 'Alice', level: 55, hp: 10200, baseExp: 3150, jobExp: 1980,
    atkMin: 460, atkMax: 580, def: 15, mdef: 40,
    stats: { str: 42, agi: 50, vit: 48, int: 58, dex: 56, luk: 45 },
    size: 'Medium', race: 'Demi-Human', element: 'neutral', elementLevel: 3,
    attackRange: 1.5, walkSpeed: 205, attackDelayMs: 1650, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1275.png', sheetFrames: 8, cellW: 100, cellH: 126,
    skills: [{ name: 'Sonic Broom', element: 'neutral', mult: 1.5, chance: 0.2 }],
    drops: [
      { itemId: 504, baseRate: 18 },
      { itemId: 5137, baseRate: 0.35 },
      { itemId: 2422, baseRate: 0.3 },
      { itemId: 2320, baseRate: 0.5 },
      { itemId: 4234, baseRate: 0.02, stealProtected: true },
    ],
  },
  1368: {
    id: 1368, name: 'Geographer', level: 54, hp: 11800, baseExp: 4480, jobExp: 2950,
    atkMin: 520, atkMax: 680, def: 20, mdef: 25,
    stats: { str: 48, agi: 15, vit: 58, int: 45, dex: 60, luk: 20 },
    size: 'Medium', race: 'Plant', element: 'earth', elementLevel: 3,
    attackRange: 3.4, walkSpeed: 1000, attackDelayMs: 1700, immobile: true, behavior: ['Passive', 'Immobile'],
    sheetUrl: './src/assets/mobs/sheet_mob_1368.png', sheetFrames: 6, cellW: 76, cellH: 115,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.5, chance: 0.22 }],
    drops: [
      { itemId: 905, baseRate: 45 },
      { itemId: 509, baseRate: 14 },
      { itemId: 2603, baseRate: 0.4 },
      { itemId: 2518, baseRate: 0.25 },
      { itemId: 4253, baseRate: 0.02, stealProtected: true },
    ],
  },
  1388: {
    id: 1388, name: 'Archangeling', level: 74, hp: 58000, baseExp: 21500, jobExp: 14800,
    atkMin: 1120, atkMax: 1560, def: 28, mdef: 55,
    stats: { str: 68, agi: 65, vit: 72, int: 85, dex: 76, luk: 60 },
    size: 'Medium', race: 'Angel', element: 'holy', elementLevel: 4,
    attackRange: 2.2, walkSpeed: 185, attackDelayMs: 1550, behavior: ['Aggressive', 'Mini-Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1388.png', sheetFrames: 27, cellW: 68, cellH: 47,
    skills: [{ name: 'Holy Cross', element: 'holy', mult: 1.85, chance: 0.28 }],
    drops: [
      { itemId: 607, baseRate: 25 },
      { itemId: 2608, baseRate: 3.5 },
      { itemId: 2626, baseRate: 0.9 },
      { itemId: 5074, baseRate: 0.8 },
      { itemId: 1625, baseRate: 1.0 },
      { itemId: 4252, baseRate: 0.05, stealProtected: true },
    ],
  },
  // Biolabs F3 remaining 4 iconic Transcendent Mob/Mini-Boss classes
  1635: {
    id: 1635, name: 'Eremes Guile', level: 92, hp: 54000, baseExp: 31000, jobExp: 23500,
    atkMin: 1850, atkMax: 2550, def: 32, mdef: 28,
    stats: { str: 95, agi: 110, vit: 65, int: 45, dex: 95, luk: 55 },
    size: 'Medium', race: 'Demi-Human', element: 'poison', elementLevel: 4,
    attackRange: 1.6, walkSpeed: 150, attackDelayMs: 1250, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1635.png', sheetFrames: 6, cellW: 80, cellH: 110,
    skills: [{ name: 'Sonic Blow', element: 'poison', mult: 2.0, chance: 0.28 }],
    drops: [
      { itemId: 984, baseRate: 8 },
      { itemId: 1261, baseRate: 0.45 },
      { itemId: 1266, baseRate: 0.15 },
      { itemId: 1264, baseRate: 0.4 },
      { itemId: 1232, baseRate: 0.3 },
      { itemId: 1230, baseRate: 0.2 },
    ],
  },
  1636: {
    id: 1636, name: 'Howard Alt-Eisen', level: 93, hp: 66000, baseExp: 32500, jobExp: 24000,
    atkMin: 2150, atkMax: 2950, def: 48, mdef: 24,
    stats: { str: 105, agi: 68, vit: 90, int: 40, dex: 88, luk: 45 },
    size: 'Medium', race: 'Demi-Human', element: 'earth', elementLevel: 4,
    attackRange: 1.6, walkSpeed: 170, attackDelayMs: 1450, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1636.png', sheetFrames: 6, cellW: 80, cellH: 110,
    skills: [{ name: 'Hammer Fall', element: 'earth', mult: 1.95, chance: 0.26 }],
    drops: [
      { itemId: 984, baseRate: 9 },
      { itemId: 1369, baseRate: 0.35 },
      { itemId: 1376, baseRate: 0.3 },
      { itemId: 1306, baseRate: 0.4 },
      { itemId: 2514, baseRate: 0.35 },
    ],
  },
  1637: {
    id: 1637, name: 'Margaretha Sorin', level: 91, hp: 48000, baseExp: 29800, jobExp: 23000,
    atkMin: 1420, atkMax: 1980, def: 30, mdef: 65,
    stats: { str: 55, agi: 70, vit: 75, int: 105, dex: 95, luk: 60 },
    size: 'Medium', race: 'Demi-Human', element: 'holy', elementLevel: 4,
    attackRange: 2.5, walkSpeed: 180, attackDelayMs: 1500, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1637.png', sheetFrames: 6, cellW: 80, cellH: 110,
    skills: [{ name: 'Holy Light', element: 'holy', mult: 1.9, chance: 0.3 }],
    drops: [
      { itemId: 985, baseRate: 8 },
      { itemId: 1631, baseRate: 0.35 },
      { itemId: 1541, baseRate: 0.35 },
      { itemId: 2327, baseRate: 0.4 },
      { itemId: 2626, baseRate: 0.3 },
    ],
  },
  1638: {
    id: 1638, name: 'Kathryne Keyron', level: 94, hp: 46000, baseExp: 33000, jobExp: 25500,
    atkMin: 1650, atkMax: 2350, def: 22, mdef: 72,
    stats: { str: 40, agi: 72, vit: 60, int: 120, dex: 108, luk: 40 },
    size: 'Medium', race: 'Demi-Human', element: 'ghost', elementLevel: 3,
    attackRange: 4.5, walkSpeed: 185, attackDelayMs: 1500, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1638.png', sheetFrames: 6, cellW: 80, cellH: 110,
    skills: [{ name: 'Storm Gust', element: 'water', mult: 2.1, chance: 0.32 }],
    drops: [
      { itemId: 985, baseRate: 8 },
      { itemId: 1473, baseRate: 0.25 },
      { itemId: 1626, baseRate: 0.35 },
      { itemId: 2365, baseRate: 0.3 },
      { itemId: 2622, baseRate: 0.3 },
    ],
  },

  // =========================================================================
  // ICONIC CLASSIC & EPISODE 11.3 PRE-RENEWAL MVPs!
  // =========================================================================
  1252: {
    id: 1252, name: 'Garm', level: 70, hp: 168000, baseExp: 48000, jobExp: 31000,
    atkMin: 1550, atkMax: 2350, def: 35, mdef: 45,
    stats: { str: 85, agi: 70, vit: 78, int: 70, dex: 82, luk: 45 },
    size: 'Large', race: 'Brute', element: 'water', elementLevel: 4,
    attackRange: 2.0, walkSpeed: 175, attackDelayMs: 1550, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1252.png', sheetFrames: 15, cellW: 79, cellH: 66,
    skills: [{ name: 'Storm Gust', element: 'water', mult: 2.1, chance: 0.3 }],
    drops: [
      { itemId: 607, baseRate: 45 },
      { itemId: 617, baseRate: 30 },
      { itemId: 1720, baseRate: 3.5 },
      { itemId: 1131, baseRate: 5 },
      { itemId: 2347, baseRate: 4 },
      { itemId: 4238, baseRate: 0.05, stealProtected: true },
    ],
  },
  1511: {
    id: 1511, name: 'Amon Ra', level: 88, hp: 295000, baseExp: 92000, jobExp: 58000,
    atkMin: 2100, atkMax: 3150, def: 45, mdef: 65,
    stats: { str: 95, agi: 35, vit: 110, int: 105, dex: 90, luk: 60 },
    size: 'Large', race: 'Demi-Human', element: 'earth', elementLevel: 3,
    attackRange: 3.5, walkSpeed: 1000, attackDelayMs: 1650, immobile: true, behavior: ['Aggressive', 'MVP Boss', 'Immobile'],
    sheetUrl: './src/assets/mobs/sheet_mob_1511.png', sheetFrames: 9, cellW: 39, cellH: 144,
    skills: [{ name: 'Meteor Storm', element: 'fire', mult: 2.2, chance: 0.32 }],
    drops: [
      { itemId: 607, baseRate: 50 },
      { itemId: 616, baseRate: 18 },
      { itemId: 1528, baseRate: 4.5 },
      { itemId: 2351, baseRate: 5 },
      { itemId: 1471, baseRate: 3.5 },
      { itemId: 4239, baseRate: 0.05, stealProtected: true },
    ],
  },
  1583: {
    id: 1583, name: 'Tao Gunka', level: 70, hp: 225000, baseExp: 54000, jobExp: 34000,
    atkMin: 1600, atkMax: 2450, def: 30, mdef: 40,
    stats: { str: 90, agi: 45, vit: 120, int: 55, dex: 75, luk: 40 },
    size: 'Large', race: 'Demon', element: 'neutral', elementLevel: 3,
    attackRange: 2.0, walkSpeed: 210, attackDelayMs: 1700, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1583.png', sheetFrames: 8, cellW: 115, cellH: 125,
    skills: [{ name: 'Earthquake Crush', element: 'earth', mult: 2.0, chance: 0.28 }],
    drops: [
      { itemId: 607, baseRate: 45 },
      { itemId: 985, baseRate: 35 },
      { itemId: 2615, baseRate: 5 },
      { itemId: 2509, baseRate: 4 },
      { itemId: 1618, baseRate: 4 },
      { itemId: 4240, baseRate: 0.05, stealProtected: true },
    ],
  },
  1492: {
    id: 1492, name: 'Incantation Samurai', level: 92, hp: 340000, baseExp: 115000, jobExp: 74000,
    atkMin: 2600, atkMax: 3750, def: 52, mdef: 45,
    stats: { str: 115, agi: 92, vit: 95, int: 75, dex: 105, luk: 60 },
    size: 'Large', race: 'Demi-Human', element: 'shadow', elementLevel: 3,
    attackRange: 2.0, walkSpeed: 160, attackDelayMs: 1400, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1492.png', sheetFrames: 8, cellW: 117, cellH: 142,
    skills: [{ name: 'Judgement Slash', element: 'shadow', mult: 2.25, chance: 0.3 }],
    drops: [
      { itemId: 607, baseRate: 50 },
      { itemId: 1164, baseRate: 5 },
      { itemId: 1165, baseRate: 3.5 },
      { itemId: 1138, baseRate: 4 },
      { itemId: 4248, baseRate: 0.05, stealProtected: true },
    ],
  },
  1418: {
    id: 1418, name: 'Evil Snake Lord', level: 82, hp: 245000, baseExp: 72000, jobExp: 46000,
    atkMin: 1850, atkMax: 2700, def: 38, mdef: 55,
    stats: { str: 88, agi: 75, vit: 88, int: 95, dex: 90, luk: 55 },
    size: 'Large', race: 'Brute', element: 'ghost', elementLevel: 3,
    attackRange: 2.5, walkSpeed: 175, attackDelayMs: 1550, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1418.png', sheetFrames: 12, cellW: 99, cellH: 150,
    skills: [{ name: 'Soul Strike Barrage', element: 'ghost', mult: 2.0, chance: 0.28 }],
    drops: [
      { itemId: 607, baseRate: 45 },
      { itemId: 1140, baseRate: 4.5 },
      { itemId: 1619, baseRate: 4.5 },
      { itemId: 2319, baseRate: 5 },
      { itemId: 4249, baseRate: 0.05, stealProtected: true },
    ],
  },
  1630: {
    id: 1630, name: 'Bacsojin', level: 80, hp: 235000, baseExp: 68000, jobExp: 44000,
    atkMin: 1700, atkMax: 2450, def: 32, mdef: 65,
    stats: { str: 78, agi: 78, vit: 85, int: 105, dex: 88, luk: 65 },
    size: 'Large', race: 'Demi-Human', element: 'wind', elementLevel: 3,
    attackRange: 2.5, walkSpeed: 175, attackDelayMs: 1550, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1630.png', sheetFrames: 5, cellW: 110, cellH: 107,
    skills: [{ name: 'Lord of Vermilion', element: 'wind', mult: 2.0, chance: 0.28 }],
    drops: [
      { itemId: 607, baseRate: 45 },
      { itemId: 1625, baseRate: 5 },
      { itemId: 2422, baseRate: 5 },
      { itemId: 2322, baseRate: 6 },
      { itemId: 4250, baseRate: 0.05, stealProtected: true },
    ],
  },
  1623: {
    id: 1623, name: 'RSX-0806', level: 85, hp: 310000, baseExp: 98000, jobExp: 64000,
    atkMin: 2350, atkMax: 3400, def: 58, mdef: 35,
    stats: { str: 110, agi: 55, vit: 115, int: 60, dex: 95, luk: 40 },
    size: 'Large', race: 'Formless', element: 'neutral', elementLevel: 3,
    attackRange: 2.0, walkSpeed: 195, attackDelayMs: 1600, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1623.png', sheetFrames: 18, cellW: 82, cellH: 115,
    skills: [{ name: 'Earthquake Smash', element: 'earth', mult: 2.15, chance: 0.28 }],
    drops: [
      { itemId: 984, baseRate: 45 },
      { itemId: 1230, baseRate: 5 },
      { itemId: 13017, baseRate: 1.5 },
      { itemId: 1720, baseRate: 3.5 },
      { itemId: 1364, baseRate: 5 },
      { itemId: 4241, baseRate: 0.05, stealProtected: true },
    ],
  },
  1685: {
    id: 1685, name: 'Vesper', level: 96, hp: 410000, baseExp: 145000, jobExp: 92000,
    atkMin: 2650, atkMax: 3850, def: 54, mdef: 60,
    stats: { str: 105, agi: 82, vit: 105, int: 110, dex: 108, luk: 55 },
    size: 'Large', race: 'Brute', element: 'holy', elementLevel: 2,
    attackRange: 2.5, walkSpeed: 165, attackDelayMs: 1450, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1685.png', sheetFrames: 9, cellW: 100, cellH: 100,
    skills: [{ name: 'Meteor Storm', element: 'fire', mult: 2.25, chance: 0.3 }],
    drops: [
      { itemId: 607, baseRate: 55 },
      { itemId: 2659, baseRate: 4 },
      { itemId: 2660, baseRate: 4 },
      { itemId: 2661, baseRate: 4 },
      { itemId: 2662, baseRate: 4 },
      { itemId: 4242, baseRate: 0.05, stealProtected: true },
    ],
  },
  1719: {
    id: 1719, name: 'Detardeurus', level: 95, hp: 430000, baseExp: 152000, jobExp: 96000,
    atkMin: 2800, atkMax: 4100, def: 55, mdef: 62,
    stats: { str: 118, agi: 75, vit: 112, int: 100, dex: 102, luk: 50 },
    size: 'Large', race: 'Dragon', element: 'shadow', elementLevel: 3,
    attackRange: 2.2, walkSpeed: 165, attackDelayMs: 1450, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1719.png', sheetFrames: 8, cellW: 139, cellH: 122,
    skills: [{ name: 'Dragon Fire Breath', element: 'fire', mult: 2.25, chance: 0.3 }],
    drops: [
      { itemId: 607, baseRate: 55 },
      { itemId: 1166, baseRate: 5 },
      { itemId: 1724, baseRate: 5 },
      { itemId: 1474, baseRate: 4.5 },
      { itemId: 1146, baseRate: 4 },
      { itemId: 4251, baseRate: 0.05, stealProtected: true },
    ],
  },
  1779: {
    id: 1779, name: 'Ktullanux', level: 96, hp: 445000, baseExp: 158000, jobExp: 102000,
    atkMin: 2850, atkMax: 4200, def: 50, mdef: 65,
    stats: { str: 115, agi: 72, vit: 115, int: 112, dex: 104, luk: 55 },
    size: 'Large', race: 'Brute', element: 'water', elementLevel: 4,
    attackRange: 2.5, walkSpeed: 170, attackDelayMs: 1450, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1779.png', sheetFrames: 12, cellW: 181, cellH: 162,
    skills: [{ name: 'Frost Storm Gust', element: 'water', mult: 2.3, chance: 0.32 }],
    drops: [
      { itemId: 607, baseRate: 55 },
      { itemId: 1730, baseRate: 6 },
      { itemId: 2347, baseRate: 6 },
      { itemId: 2536, baseRate: 4.5 },
      { itemId: 1470, baseRate: 4 },
      { itemId: 4243, baseRate: 0.05, stealProtected: true },
    ],
  },
  1768: {
    id: 1768, name: 'Gloom Under Night', level: 97, hp: 465000, baseExp: 168000, jobExp: 110000,
    atkMin: 3000, atkMax: 4400, def: 48, mdef: 70,
    stats: { str: 120, agi: 80, vit: 115, int: 115, dex: 108, luk: 55 },
    size: 'Large', race: 'Formless', element: 'ghost', elementLevel: 3,
    attackRange: 2.4, walkSpeed: 165, attackDelayMs: 1450, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1768.png', sheetFrames: 12, cellW: 224, cellH: 260,
    skills: [{ name: 'Shadow Nova', element: 'ghost', mult: 2.35, chance: 0.32 }],
    drops: [
      { itemId: 607, baseRate: 55 },
      { itemId: 1377, baseRate: 3 },
      { itemId: 2365, baseRate: 5 },
      { itemId: 1624, baseRate: 4.5 },
      { itemId: 2122, baseRate: 5 },
      { itemId: 4244, baseRate: 0.05, stealProtected: true },
    ],
  },
  1785: {
    id: 1785, name: 'Atroce', level: 94, hp: 390000, baseExp: 138000, jobExp: 88000,
    atkMin: 2750, atkMax: 4050, def: 45, mdef: 45,
    stats: { str: 122, agi: 92, vit: 100, int: 65, dex: 108, luk: 50 },
    size: 'Large', race: 'Brute', element: 'shadow', elementLevel: 3,
    attackRange: 2.0, walkSpeed: 155, attackDelayMs: 1350, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1785.png', sheetFrames: 15, cellW: 79, cellH: 66,
    skills: [{ name: 'Pulse Strike', element: 'shadow', mult: 2.25, chance: 0.3 }],
    drops: [
      { itemId: 607, baseRate: 55 },
      { itemId: 1181, baseRate: 4.5 },
      { itemId: 1722, baseRate: 4.5 },
      { itemId: 5170, baseRate: 5 },
      { itemId: 2425, baseRate: 6 },
      { itemId: 4245, baseRate: 0.05, stealProtected: true },
    ],
  },
  1832: {
    id: 1832, name: 'Ifrit', level: 99, hp: 620000, baseExp: 240000, jobExp: 165000,
    atkMin: 3600, atkMax: 5200, def: 58, mdef: 68,
    stats: { str: 135, agi: 88, vit: 128, int: 125, dex: 122, luk: 65 },
    size: 'Large', race: 'Formless', element: 'fire', elementLevel: 4,
    attackRange: 2.5, walkSpeed: 160, attackDelayMs: 1400, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1832.png', sheetFrames: 6, cellW: 170, cellH: 150,
    skills: [{ name: 'Inferno Earthquake', element: 'fire', mult: 2.5, chance: 0.35 }],
    drops: [
      { itemId: 607, baseRate: 65 },
      { itemId: 2678, baseRate: 6 },
      { itemId: 2679, baseRate: 6 },
      { itemId: 2364, baseRate: 6 },
      { itemId: 1818, baseRate: 5 },
      { itemId: 1471, baseRate: 5 },
      { itemId: 4246, baseRate: 0.05, stealProtected: true },
    ],
  },
  1873: {
    id: 1873, name: 'Beelzebub', level: 99, hp: 640000, baseExp: 255000, jobExp: 175000,
    atkMin: 3500, atkMax: 5100, def: 52, mdef: 75,
    stats: { str: 125, agi: 96, vit: 125, int: 135, dex: 125, luk: 75 },
    size: 'Large', race: 'Demon', element: 'ghost', elementLevel: 4,
    attackRange: 2.6, walkSpeed: 155, attackDelayMs: 1350, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1873.png', sheetFrames: 6, cellW: 130, cellH: 167,
    skills: [{ name: 'Hell Judgement', element: 'shadow', mult: 2.5, chance: 0.35 }],
    drops: [
      { itemId: 607, baseRate: 65 },
      { itemId: 2423, baseRate: 5.5 },
      { itemId: 2000, baseRate: 4.5 },
      { itemId: 2701, baseRate: 4.5 },
      { itemId: 2728, baseRate: 5 },
      { itemId: 1565, baseRate: 5 },
      { itemId: 4247, baseRate: 0.05, stealProtected: true },
    ],
  },
};

// =========================================================================
// AUTHENTIC PRE-RENEWAL MONSTER DROP PATCHES (ensuring EVERY Ep 11 item drops!)
// =========================================================================
export const EP11_MONSTER_DROP_PATCHES: Record<number, MonsterDropDef[]> = {
  // Classic Gloves, Brooches, Necklaces, Rosaries, Earrings, Belts, Safety/Critical Rings
  1099: [{ itemId: 2406, baseRate: 0.35 }, { itemId: 2604, baseRate: 0.3 }], // Argiope -> Boots [1], Glove
  1035: [{ itemId: 2604, baseRate: 0.4 }, { itemId: 1255, baseRate: 0.25 }], // Hunter Fly -> Glove, Jamadhar [1]
  1199: [{ itemId: 2604, baseRate: 0.45 }, { itemId: 2504, baseRate: 0.3 }], // Punk -> Glove, Muffler [1]
  1276: [{ itemId: 2604, baseRate: 0.45 }, { itemId: 1716, baseRate: 0.25 }, { itemId: 2671, baseRate: 0.2 }], // Raydric Archer -> Glove, Gakkung [2], Bow Thimble [1]
  1219: [{ itemId: 2624, baseRate: 0.15 }, { itemId: 2342, baseRate: 0.2 }, { itemId: 1463, baseRate: 0.3 }], // Abysmal Knight -> Glove [1], Legion Plate [1], Halberd [2]
  1639: [{ itemId: 2624, baseRate: 0.35 }, { itemId: 2367, baseRate: 0.35 }, { itemId: 1722, baseRate: 0.25 }, { itemId: 1734, baseRate: 0.35 }], // Cecil Damon -> Glove [1], Sniping Suit [1], Balista [1], Falken Blitz [2]
  1634: [{ itemId: 1171, baseRate: 0.3 }, { itemId: 1422, baseRate: 0.35 }, { itemId: 2130, baseRate: 0.3 }, { itemId: 2623, baseRate: 0.35 }], // Seyren Windsor -> Zweihander [2], Hunting Spear [1], Cross Shield [1], Necklace [1]
  1180: [{ itemId: 2605, baseRate: 0.45 }, { itemId: 2504, baseRate: 0.35 }], // Nine Tail -> Brooch, Muffler [1]
  1208: [{ itemId: 2625, baseRate: 0.18 }, { itemId: 1164, baseRate: 0.12 }, { itemId: 2337, baseRate: 0.25 }], // Wanderer -> Brooch [1], Muramasa, Ninja Suit
  1321: [{ itemId: 2605, baseRate: 0.4 }, { itemId: 1732, baseRate: 0.25 }, { itemId: 1259, baseRate: 0.3 }], // Dragon Tail -> Brooch, Gale Bow [1], Katar of Piercing Wind
  1782: [{ itemId: 2625, baseRate: 0.2 }, { itemId: 2536, baseRate: 0.25 }, { itemId: 5170, baseRate: 0.2 }], // Roween -> Brooch [1], Skin of Ventoss [1], Feather Beret
  1163: [{ itemId: 2603, baseRate: 0.35 }, { itemId: 1158, baseRate: 0.3 }, { itemId: 2108, baseRate: 0.25 }, { itemId: 2506, baseRate: 0.3 }], // Raydric -> Necklace, Two-Handed Sword [2], Mirror Shield [1], Manteau [1]
  1193: [{ itemId: 2603, baseRate: 0.4 }, { itemId: 2227, baseRate: 0.35 }, { itemId: 2406, baseRate: 0.35 }], // Alarm -> Necklace, Cap [1], Boots [1]
  1777: [{ itemId: 2623, baseRate: 0.25 }, { itemId: 1730, baseRate: 0.3 }, { itemId: 1478, baseRate: 0.2 }], // Ice Titan -> Necklace [1], Freezing Bow [1], Ahlspiess
  1714: [{ itemId: 2623, baseRate: 0.22 }, { itemId: 1166, baseRate: 0.22 }, { itemId: 1724, baseRate: 0.22 }], // Ferus -> Necklace [1], Dragon Slayer, Dragon Wing
  1191: [{ itemId: 2608, baseRate: 0.5 }, { itemId: 2617, baseRate: 0.45 }, { itemId: 2407, baseRate: 0.35 }, { itemId: 2320, baseRate: 0.4 }], // Mimic -> Rosary, Celebration Ring, Crystal Pumps, Formal Suit [1]
  1117: [{ itemId: 2626, baseRate: 0.2 }, { itemId: 2326, baseRate: 0.35 }, { itemId: 1615, baseRate: 0.4 }, { itemId: 2129, baseRate: 0.2 }], // Evil Druid -> Rosary [1], Saint's Robe [1], Bone Wand, Exorcism Bible
  1098: [{ itemId: 2626, baseRate: 0.25 }, { itemId: 1528, baseRate: 0.25 }, { itemId: 2327, baseRate: 0.3 }, { itemId: 5074, baseRate: 0.15 }], // Anubis -> Rosary [1], Grand Cross, Holy Robe, Angel Wing Ears
  1140: [{ itemId: 2622, baseRate: 0.18 }, { itemId: 2322, baseRate: 0.4 }, { itemId: 1614, baseRate: 0.35 }], // Marduk -> Earring [1], Silk Robe [1], Wand of Occult
  1416: [{ itemId: 2622, baseRate: 0.22 }, { itemId: 2677, baseRate: 0.3 }, { itemId: 1560, baseRate: 0.25 }], // Evil Nymph -> Earring [1], Spiritual Ring, Sage's Diary [2]
  1772: [{ itemId: 2622, baseRate: 0.25 }, { itemId: 2372, baseRate: 0.35 }, { itemId: 1626, baseRate: 0.25 }], // Isilla -> Earring [1], Mage Coat [1], Staff of Piercing
  1771: [{ itemId: 2624, baseRate: 0.22 }, { itemId: 2425, baseRate: 0.3 }, { itemId: 1126, baseRate: 0.35 }], // Vanberk -> Glove [1], Black Leather Boots [1], Saber [3]
  1773: [{ itemId: 2122, baseRate: 0.25 }, { itemId: 1564, baseRate: 0.28 }, { itemId: 2703, baseRate: 0.22 }], // Hodremlin -> Platinum Shield, Encyclopedia [2], Expert Ring [1]
  // Classic starter/mid gear drops
  1023: [{ itemId: 2627, baseRate: 0.5 }, { itemId: 2313, baseRate: 0.4 }], // Orc Warrior -> Belt [1], Padded Armor [1]
  1028: [{ itemId: 2627, baseRate: 0.45 }, { itemId: 1155, baseRate: 0.35 }, { itemId: 1519, baseRate: 0.35 }], // Soldier Skeleton -> Belt [1], Bastard Sword [3], Chain [3]
  1016: [{ itemId: 1715, baseRate: 0.35 }, { itemId: 1716, baseRate: 0.3 }, { itemId: 2331, baseRate: 0.3 }], // Archer Skeleton -> Arbalest [2], Gakkung [2], Tights [1]
  1189: [{ itemId: 1733, baseRate: 0.35 }, { itemId: 2331, baseRate: 0.35 }], // Orc Archer -> Orc Archer's Bow, Tights [1]
  1146: [{ itemId: 2618, baseRate: 0.6 }, { itemId: 2402, baseRate: 0.5 }], // Matyr -> Matyr's Leash, Sandals [1]
  1041: [{ itemId: 2604, baseRate: 0.35 }, { itemId: 2308, baseRate: 0.5 }], // Mummy -> Glove, Mantle [1]
  1029: [{ itemId: 2233, baseRate: 0.45 }, { itemId: 2414, baseRate: 0.35 }, { itemId: 1956, baseRate: 0.4 }], // Isis -> Circlet [1], Bunny Slipper, Rante Whip [1]
  1032: [{ itemId: 2406, baseRate: 0.4 }, { itemId: 2502, baseRate: 0.5 }], // Verit -> Boots [1], Hood [1]
  1170: [{ itemId: 2504, baseRate: 0.45 }, { itemId: 2402, baseRate: 0.5 }], // Sohee -> Muffler [1], Sandals [1]
  1143: [{ itemId: 1519, baseRate: 0.45 }, { itemId: 1903, baseRate: 0.45 }, { itemId: 2322, baseRate: 0.35 }], // Marionette -> Chain [3], Mandolin [3], Silk Robe [1]
  1061: [{ itemId: 1262, baseRate: 0.25 }, { itemId: 5069, baseRate: 0.35 }], // Nightmare -> Loki's Nail, Ghost Bandana
  1179: [{ itemId: 2502, baseRate: 0.45 }, { itemId: 2523, baseRate: 0.45 }, { itemId: 5069, baseRate: 0.4 }], // Whisper -> Hood [1], Undershirt, Ghost Bandana
  1057: [{ itemId: 2339, baseRate: 0.5 }, { itemId: 2523, baseRate: 0.45 }], // Yoyo -> Pantie, Undershirt
  1214: [{ itemId: 2371, baseRate: 0.25 }, { itemId: 2522, baseRate: 0.25 }], // Choco -> Pantie [1], Undershirt [1]
  1149: [{ itemId: 1522, baseRate: 0.4 }, { itemId: 1532, baseRate: 0.15 }, { itemId: 2229, baseRate: 0.4 }], // Minorous -> Stunner, Stunner [2], Helm [1]
  1154: [{ itemId: 2345, baseRate: 0.35 }, { itemId: 1129, baseRate: 0.3 }, { itemId: 1555, baseRate: 0.35 }], // Pasana -> Lucius Fire Armor [1], Flamberge, Book of Blazing Sun
  1045: [{ itemId: 1553, baseRate: 0.35 }, { itemId: 2347, baseRate: 0.25 }], // Marc -> Book of Billows, Saphien Water Armor [1]
  1165: [{ itemId: 1554, baseRate: 0.35 }, { itemId: 2351, baseRate: 0.25 }], // Sandman -> Book of Mother Earth, Claytos Earth Armor [1]
  1629: [{ itemId: 1556, baseRate: 0.35 }, { itemId: 2349, baseRate: 0.28 }, { itemId: 1307, baseRate: 0.3 }], // Hill Wind -> Book of Gust of Wind, Aebecee Wind Armor [1], Windhawk
  1196: [{ itemId: 2408, baseRate: 0.45 }, { itemId: 2336, baseRate: 0.3 }], // Skeleton Prisoner -> Shackles, Thief Clothes [1]
  1197: [{ itemId: 2408, baseRate: 0.45 }, { itemId: 5017, baseRate: 0.2 }], // Zombie Prisoner -> Shackles, Bone Helm [1]
  1195: [{ itemId: 1560, baseRate: 0.25 }, { itemId: 2109, baseRate: 0.45 }, { itemId: 5126, baseRate: 0.35 }], // Rideword -> Sage's Diary [2], Memory Book, Morpheus's Hood
  1206: [{ itemId: 2605, baseRate: 0.4 }, { itemId: 2506, baseRate: 0.35 }, { itemId: 2620, baseRate: 0.25 }], // Anolian -> Brooch, Manteau [1], Ring of Rogue
  1315: [{ itemId: 1123, baseRate: 0.35 }, { itemId: 1269, baseRate: 0.25 }, { itemId: 2616, baseRate: 0.3 }], // Assaulter -> Haedonggum [2], Inverse Scale, Critical Ring
  1319: [{ itemId: 1131, baseRate: 0.25 }, { itemId: 1809, baseRate: 0.4 }, { itemId: 1811, baseRate: 0.35 }], // Freezer -> Ice Falchion, Claw [2], Finger [2]
  1318: [{ itemId: 1813, baseRate: 0.28 }, { itemId: 1814, baseRate: 0.25 }, { itemId: 1805, baseRate: 0.45 }], // Heater -> Kaiser Knuckle, Berserk, Studded Knuckles [3]
  1317: [{ itemId: 2516, baseRate: 0.3 }, { itemId: 2413, baseRate: 0.3 }], // Fur Seal -> Falcon Muffler, Fricco's Shoes
  1376: [{ itemId: 2516, baseRate: 0.35 }, { itemId: 1909, baseRate: 0.35 }, { itemId: 1963, baseRate: 0.3 }], // Harpy -> Falcon Muffler, Harp [2], Rapture Rose
  1369: [{ itemId: 2354, baseRate: 0.35 }, { itemId: 5128, baseRate: 0.35 }, { itemId: 2520, baseRate: 0.35 }], // Grand Peco -> Goibne's Armor/Helm/Spaulders
  1379: [{ itemId: 2519, baseRate: 0.3 }, { itemId: 5127, baseRate: 0.3 }, { itemId: 1265, baseRate: 0.2 }], // Nightmare Terror -> Morrigane's Manteau/Helm, Bloody Roar
  1366: [{ itemId: 1364, baseRate: 0.3 }, { itemId: 1525, baseRate: 0.3 }, { itemId: 1727, baseRate: 0.3 }], // Lava Golem -> Great Axe, Long Mace, Burning Bow [1]
  1504: [{ itemId: 1468, baseRate: 0.25 }, { itemId: 1179, baseRate: 0.2 }, { itemId: 2507, baseRate: 0.35 }], // Dullahan -> Zephyrus, Executioner [1], Ancient Cape
  1505: [{ itemId: 1970, baseRate: 0.25 }, { itemId: 1913, baseRate: 0.25 }, { itemId: 2422, baseRate: 0.3 }], // Loli Ruri -> Queen's Whip [2], Electric Guitar, High Fashion Sandals [1]
  1401: [{ itemId: 1237, baseRate: 0.25 }, { itemId: 2337, baseRate: 0.35 }, { itemId: 1130, baseRate: 0.25 }], // Shinobi -> Grimtooth, Ninja Suit, Nagan
  1403: [{ itemId: 1126, baseRate: 0.35 }, { itemId: 1417, baseRate: 0.25 }], // Antique Firelock -> Saber [3], Pole Axe [1]
  1404: [{ itemId: 1907, baseRate: 0.35 }, { itemId: 1725, baseRate: 0.22 }], // Miyabi Doll -> Guitar [1], Minstrel Bow [1]
  1613: [{ itemId: 2627, baseRate: 0.5 }, { itemId: 1224, baseRate: 0.2 }, { itemId: 1225, baseRate: 0.2 }], // Metaling -> Belt [1], Swordbreaker, Mailbreaker
  1616: [{ itemId: 1731, baseRate: 0.3 }, { itemId: 1368, baseRate: 0.22 }], // Pitman -> Earthen Bow [1], Tomahawk
  1682: [{ itemId: 13027, baseRate: 0.35 }, { itemId: 1242, baseRate: 0.25 }], // Remover -> Scalpel [3], Counter Dagger
  1781: [{ itemId: 1719, baseRate: 0.3 }, { itemId: 1726, baseRate: 0.35 }], // Drosera -> Roguemaster's Bow, Luna Bow [2]
  1780: [{ itemId: 13030, baseRate: 0.25 }, { itemId: 13032, baseRate: 0.3 }], // Muscipular -> Desert Twilight [2], Sandstorm [4]
  // Odin Temple, Thor Volcano, Nameless Island (Ep 10.4–11.3!)
  1752: [{ itemId: 2353, baseRate: 0.45 }, { itemId: 2517, baseRate: 0.4 }, { itemId: 5123, baseRate: 0.35 }, { itemId: 1271, baseRate: 0.3 }], // Skogul -> Odin's Blessing [1], Vali's Manteau, Ulle's Cap [1], Blood Tears [2]
  1753: [{ itemId: 2353, baseRate: 0.45 }, { itemId: 2115, baseRate: 0.22 }, { itemId: 5123, baseRate: 0.35 }, { itemId: 1472, baseRate: 0.25 }], // Frus -> Odin's Blessing [1], Valkyrja's Shield [1], Ulle's Cap [1], Soul Staff
  1751: [{ itemId: 2357, baseRate: 8 }, { itemId: 2115, baseRate: 10 }, { itemId: 2524, baseRate: 8 }, { itemId: 2421, baseRate: 8 }, { itemId: 1720, baseRate: 5 }, { itemId: 1420, baseRate: 6 }], // Valkyrie Randgris -> Full Valkyrie Set + Rudra Bow + Long Horn [1]
  1831: [{ itemId: 2364, baseRate: 0.35 }, { itemId: 1471, baseRate: 0.2 }, { itemId: 1818, baseRate: 0.3 }], // Salamander -> Meteor Plate [1], Hellfire, Magma Fist [3]
  1833: [{ itemId: 2365, baseRate: 0.35 }, { itemId: 1727, baseRate: 0.4 }, { itemId: 1136, baseRate: 0.3 }], // Kasa -> Robe of Cast [1], Burning Bow [1], Solar Sword
  1837: [{ itemId: 2367, baseRate: 0.3 }, { itemId: 1231, baseRate: 0.3 }], // Imp -> Sniping Suit [1], Bazerald
  1865: [{ itemId: 2424, baseRate: 0.5 }, { itemId: 2124, baseRate: 0.35 }, { itemId: 2702, baseRate: 0.35 }], // Ragged Zombie -> Tidal Shoes [1], Thorny Buckler [1], Horn of the Buffalo [1]
  1867: [{ itemId: 2528, baseRate: 0.5 }, { itemId: 2701, baseRate: 0.25 }, { itemId: 2123, baseRate: 0.35 }], // Banshee -> Wool Scarf [1], Orleans's Glove [1], Orleans's Server [1]
  1870: [{ itemId: 2000, baseRate: 0.18 }, { itemId: 1565, baseRate: 0.35 }, { itemId: 2728, baseRate: 0.3 }, { itemId: 1624, baseRate: 0.35 }], // Necromancer -> Staff of Destruction [1], Death Note [2], Cursed Hand [1], Lich's Bone Wand [2]
  1871: [{ itemId: 2000, baseRate: 4.5 }, { itemId: 2001, baseRate: 6 }, { itemId: 2125, baseRate: 6 }, { itemId: 1631, baseRate: 6 }, { itemId: 2703, baseRate: 6 }], // Fallen Bishop Hibram -> Staff of Destruction [1], Divine Cross, Strong Shield [1], Holy Stick [1], Expert Ring [1]
  // Classic MVPs dropping Rudra Bow, Excalibur, Combat Knife, Gungnir, Spike, Crescent Scythe, etc.
  1059: [{ itemId: 1720, baseRate: 4.5 }, { itemId: 1413, baseRate: 5 }, { itemId: 1418, baseRate: 1.5 }], // Mistress -> Rudra Bow, Gungnir, Gungnir [2]
  1159: [{ itemId: 1720, baseRate: 4 }, { itemId: 1231, baseRate: 5 }, { itemId: 1523, baseRate: 5 }, { itemId: 1538, baseRate: 1.8 }], // Phreeoni -> Rudra Bow, Bazerald, Spike, Spike [2]
  1150: [{ itemId: 1234, baseRate: 6 }, { itemId: 1720, baseRate: 3.5 }, { itemId: 1469, baseRate: 4 }], // Moonlight Flower -> Moonlight Dagger, Rudra Bow, Longinus's Spear
  1038: [{ itemId: 1228, baseRate: 5 }, { itemId: 1524, baseRate: 5 }, { itemId: 2318, baseRate: 5 }], // Osiris -> Combat Knife, Golden Mace [1], Lord's Clothes [1]
  1039: [{ itemId: 1466, baseRate: 6 }, { itemId: 1261, baseRate: 4.5 }, { itemId: 1139, baseRate: 4 }], // Baphomet -> Crescent Scythe, Infiltrator, Talefing
  1046: [{ itemId: 1164, baseRate: 5 }, { itemId: 1167, baseRate: 5 }, { itemId: 1168, baseRate: 5 }, { itemId: 1132, baseRate: 5 }], // Doppelganger -> Muramasa, Schweizersabel, Zweihander, Edge
  1112: [{ itemId: 1135, baseRate: 6 }, { itemId: 1413, baseRate: 4.5 }, { itemId: 2615, baseRate: 5 }], // Drake -> Cutlus, Gungnir, Safety Ring
  1157: [{ itemId: 1137, baseRate: 5 }, { itemId: 1366, baseRate: 5 }, { itemId: 1263, baseRate: 4.5 }], // Pharaoh -> Excalibur, Light Epsilon, Unholy Touch
  1272: [{ itemId: 1261, baseRate: 4.5 }, { itemId: 1477, baseRate: 5 }, { itemId: 1138, baseRate: 5 }], // Dark Lord -> Infiltrator, Spectral Spear, Mysteltainn
  1312: [{ itemId: 1720, baseRate: 4 }, { itemId: 1140, baseRate: 5 }, { itemId: 1237, baseRate: 5 }], // Turtle General -> Rudra Bow, Byeollungum, Grimtooth
  1373: [{ itemId: 1179, baseRate: 5 }, { itemId: 1477, baseRate: 5 }, { itemId: 2115, baseRate: 3 }], // Lord of Death -> Executioner [1], Spectral Spear, Valkyrja's Shield [1]
};

// =========================================================================
// MAP SPAWN PATCHES (Restores Thara Frog to Byalan F2 + Mao East Cave, adds Ep 11 mobs/MVPs!)
// =========================================================================
export const EP11_MAP_SPAWN_PATCHES: Record<string, MapSpawnWeight[]> = {
  // Byalan Dungeon F2 — RESTORE THARA FROG! (authentic Pre-Renewal spawn!)
  iz_dun01: [{ mobId: 1034, weight: 45 }],
  // Comodo Mao East Cave — RESTORE THARA FROG! (classic Thara Frog farming cave!)
  beach_dun3: [{ mobId: 1034, weight: 48 }],
  // Classic dungeons & fields
  anthell01: [{ mobId: 1176, weight: 28 }],
  anthell02: [{ mobId: 1176, weight: 24 }],
  in_sphinx2: [{ mobId: 1178, weight: 32 }],
  in_sphinx3: [{ mobId: 1178, weight: 24 }],
  gef_dun02: [{ mobId: 1109, weight: 26 }],
  prt_maze03: [{ mobId: 1101, weight: 28 }],
  gl_knt01: [{ mobId: 1132, weight: 22 }],
  gl_knt02: [{ mobId: 1132, weight: 24 }, { mobId: 1268, weight: 4 }],
  gl_cas01: [{ mobId: 1275, weight: 22 }],
  gl_cas02: [{ mobId: 1275, weight: 20 }],
  gl_prison: [{ mobId: 1207, weight: 20 }],
  gl_dun02: [{ mobId: 1207, weight: 28 }],
  ein_fild04: [{ mobId: 1368, weight: 34 }],
  ein_fild05: [{ mobId: 1368, weight: 28 }],
  yuno_fild04: [{ mobId: 1388, weight: 4 }],
  // Biolabs F3 full 6-class Transcendent squad
  lhz_dun03: [
    { mobId: 1635, weight: 18 },
    { mobId: 1636, weight: 18 },
    { mobId: 1637, weight: 18 },
    { mobId: 1638, weight: 18 },
  ],
  // Episode 1–11.3 MVPs on their authentic Pre-Renewal maps!
  xmas_fild01: [{ mobId: 1252, weight: 2 }],
  moc_pryd06: [{ mobId: 1511, weight: 2 }],
  beach_dun: [{ mobId: 1583, weight: 2 }],
  ama_dun03: [{ mobId: 1492, weight: 2 }],
  gon_dun03: [{ mobId: 1418, weight: 2 }],
  lou_dun03: [{ mobId: 1630, weight: 2 }],
  ein_dun02: [{ mobId: 1623, weight: 2 }],
  juperos_02: [{ mobId: 1685, weight: 2 }],
  abyss_03: [{ mobId: 1719, weight: 2 }],
  ice_dun03: [{ mobId: 1779, weight: 2 }],
  ra_san02: [{ mobId: 1768, weight: 2 }],
  ve_fild01: [{ mobId: 1785, weight: 2 }],
  ra_fild03: [{ mobId: 1785, weight: 2 }],
  thor_v03: [{ mobId: 1832, weight: 2 }],
  abbey03: [{ mobId: 1873, weight: 2 }],
};

// Innate weapon elements for pre-existing elemental weapons in base ITEMS_DB
export const BASE_WEAPON_ELEMENT_PATCHES: Record<number, ItemDef['weaponElement']> = {
  1133: 'fire',  // Fireblend
  1256: 'water', // Katar of Frozen Icicle
  1257: 'earth', // Katar of Quaking
  1258: 'fire',  // Katar of Raging Blaze
};
