import { SECOND_CLASS_SKILLS_DB } from './secondClassSkills';
import { TRANS_CLASS_SKILLS_DB } from './transClassSkills';
import {
  EP11_ADJACENCY_PATCHES,
  EP11_CARD_ITEMS,
  EP11_KAFRA_TELEPORTS,
  EP11_MAPS,
  EP11_MONSTERS,
  buildEp11TownNpcs,
} from './ep11Expansion';
import {
  BASE_WEAPON_ELEMENT_PATCHES,
  EP11_EQUIP_ITEMS,
  EP11_EXTRA_CARD_ITEMS,
  EP11_EXTRA_MONSTERS,
  EP11_MAP_SPAWN_PATCHES,
  EP11_MONSTER_DROP_PATCHES,
} from './ep11ItemsAndMobs';
import {
  BaseStats,
  Gender,
  HairColorId,
  ItemDef,
  JobTier,
  MapDef,
  MapDifficulty,
  MapMasteryReward,
  MapSpawnWeight,
  MonsterDef,
  RoElement,
  RpgJobClass,
  SkillNodeDef,
} from './types';

export const EXP_RATE_MULTIPLIER = 10; // 10x Base/Job EXP rate
export const DROP_RATE_MULTIPLIER = 5; // 5x Drop rate
export const MAX_ACTIVE_BATTLE_SKILLS = 5;
export const MAX_PARTY_SLOTS = 4;
export const PARTY_SLOT_UNLOCK_COSTS: Record<number, number> = {
  2: 15,
  3: 40,
  4: 75,
};
export const DEATH_COOLDOWN_MS = 30 * 1000; // 30 seconds
export const REBIRTH_ZENY_COST = 1_285_000; // Classic Pre-Renewal RO Book of Ymir Rebirth fee (free in Admin Mode)

export const WORLD_MAP_URL = './src/assets/images/ro_worldmap_clean_base.jpg';
export const PRT_FILD08_BG_URL = './src/assets/images/ro_prt_fild08_authentic_1796510902599.jpg';
export const BG_PRONTERA_URL = './src/assets/images/ro_bg_prontera.jpg';
export const BG_IZLUDE_URL = './src/assets/images/ro_bg_izlude.jpg';
export const BG_PRT_FILD01_URL = './src/assets/images/ro_bg_prt_fild01.jpg';
export const BG_PRT_FILD05_URL = './src/assets/images/ro_bg_prt_fild05.jpg';
export const BG_PRT_FILD07_URL = './src/assets/images/ro_bg_prt_fild07.jpg';
export const BG_PRT_FILD09_URL = './src/assets/images/ro_bg_prt_fild05.jpg';
export const BG_MOC_FILD01_URL = './src/assets/images/ro_bg_sograt_desert.jpg';
export const BG_MJOLNIR_10_URL = './src/assets/images/ro_bg_mt_mjolnir.jpg';
export const BG_GEF_FILD_URL = './src/assets/images/ro_bg_prt_fild01.jpg';
export const BG_GEF_FILD07_URL = './src/assets/images/ro_bg_gef_pond.jpg';
export const BG_GEF_POND_URL = './src/assets/images/ro_bg_gef_pond.jpg';
export const BG_GEF_WOODS_URL = './src/assets/images/ro_bg_gef_woods.jpg';
export const BG_GEF_LAKE_URL = './src/assets/images/ro_bg_gef_lake.jpg';
export const BG_GEF_KOBOLD_URL = './src/assets/images/ro_bg_gef_woods.jpg';
export const BG_GEF_GOBLIN_URL = './src/assets/images/ro_bg_prt_fild07.jpg';
export const BG_GEF_ORC_VILLAGE_URL = './src/assets/images/ro_bg_gef_woods.jpg';
export const BG_GEF_ORC_ENTRANCE_URL = './src/assets/images/ro_bg_prt_fild05.jpg';
export const BG_ORCSDUN01_URL = './src/assets/images/ro_bg_orcsdun01.jpg';
export const BG_ORCSDUN02_URL = './src/assets/images/ro_bg_orcsdun02.jpg';
export const BG_PAY_FILD_URL = './src/assets/images/ro_bg_pay_fild.jpg';
export const BG_PRT_SEWB1_URL = './src/assets/images/ro_bg_prt_sewb2_iso.jpg';
export const BG_PRT_SEWB2_URL = './src/assets/images/ro_bg_prt_sewb2_iso.jpg';
export const BG_PRT_SEWB3_URL = './src/assets/images/ro_bg_prt_sewb3_iso.jpg';
export const BG_PRT_SEWB4_URL = './src/assets/images/ro_bg_prt_sewb3_iso.jpg';
export const BG_IZLU2DUN_URL = './src/assets/images/ro_bg_izlu2dun.jpg';
export const BG_IZ_DUN00_URL = './src/assets/images/ro_bg_iz_dun04.jpg';
export const BG_IZ_DUN01_URL = './src/assets/images/ro_bg_iz_dun04.jpg';
export const BG_IZ_DUN02_URL = './src/assets/images/ro_bg_iz_dun04.jpg';
export const BG_IZ_DUN03_URL = './src/assets/images/ro_bg_iz_dun04.jpg';
export const BG_IZ_DUN04_URL = './src/assets/images/ro_bg_iz_dun04.jpg';
export const PRT_FILD00_MINIMAP_URL = './src/assets/maps/minimap_prt_fild00.png';
export const PRT_FILD08_MINIMAP_URL = './src/assets/maps/minimap_prt_fild08.png';
export const PRT_FILD05_MINIMAP_URL = './src/assets/maps/minimap_prt_fild05.png';
export const PRT_FILD07_MINIMAP_URL = './src/assets/maps/minimap_prt_fild07.png';
export const PRT_FILD01_MINIMAP_URL = './src/assets/maps/minimap_prt_fild01.png';
export const PRT_FILD02_MINIMAP_URL = './src/assets/maps/minimap_prt_fild02.png';
export const PRT_FILD03_MINIMAP_URL = './src/assets/maps/minimap_prt_fild03.png';
export const PRT_FILD04_MINIMAP_URL = './src/assets/maps/minimap_prt_fild04.png';
export const PRT_FILD06_MINIMAP_URL = './src/assets/maps/minimap_prt_fild06.png';
export const PRT_FILD09_MINIMAP_URL = './src/assets/maps/minimap_prt_fild09.png';
export const PRT_FILD10_MINIMAP_URL = './src/assets/maps/minimap_prt_fild10.png';
export const PRT_FILD11_MINIMAP_URL = './src/assets/maps/minimap_prt_fild11.png';
export const MJOLNIR_01_MINIMAP_URL = './src/assets/maps/minimap_mjolnir_01.png';
export const MJOLNIR_02_MINIMAP_URL = './src/assets/maps/minimap_mjolnir_02.png';
export const MJOLNIR_03_MINIMAP_URL = './src/assets/maps/minimap_mjolnir_03.png';
export const MJOLNIR_04_MINIMAP_URL = './src/assets/maps/minimap_mjolnir_04.png';
export const MJOLNIR_05_MINIMAP_URL = './src/assets/maps/minimap_mjolnir_05.png';
export const MJOLNIR_06_MINIMAP_URL = './src/assets/maps/minimap_mjolnir_06.png';
export const MJOLNIR_07_MINIMAP_URL = './src/assets/maps/minimap_mjolnir_07.png';
export const MJOLNIR_08_MINIMAP_URL = './src/assets/maps/minimap_mjolnir_08.png';
export const MJOLNIR_09_MINIMAP_URL = './src/assets/maps/minimap_mjolnir_09.png';
export const MJOLNIR_10_MINIMAP_URL = './src/assets/maps/minimap_mjolnir_10.png';
export const MJOLNIR_11_MINIMAP_URL = './src/assets/maps/minimap_mjolnir_11.png';
export const MJOLNIR_12_MINIMAP_URL = './src/assets/maps/minimap_mjolnir_12.png';
export const IZLU2DUN_MINIMAP_URL = './src/assets/maps/minimap_izlu2dun.png';
export const IZ_DUN00_MINIMAP_URL = './src/assets/maps/minimap_iz_dun00.png';
export const IZ_DUN01_MINIMAP_URL = './src/assets/maps/minimap_iz_dun01.png';
export const IZ_DUN02_MINIMAP_URL = './src/assets/maps/minimap_iz_dun02.png';
export const IZ_DUN03_MINIMAP_URL = './src/assets/maps/minimap_iz_dun03.png';
export const IZ_DUN04_MINIMAP_URL = './src/assets/maps/minimap_iz_dun04.png';
export const GEF_FILD02_MINIMAP_URL = './src/assets/maps/minimap_gef_fild02.png';
export const PRT_SEWB1_MINIMAP_URL = './src/assets/maps/minimap_prt_sewb1.png';
export const PRT_SEWB2_MINIMAP_URL = './src/assets/maps/minimap_prt_sewb2.png';
export const PRT_SEWB3_MINIMAP_URL = './src/assets/maps/minimap_prt_sewb3.png';
export const PRT_SEWB4_MINIMAP_URL = './src/assets/maps/minimap_prt_sewb4.png';
export const MOC_FILD01_MINIMAP_URL = './src/assets/maps/minimap_moc_fild01.png';
export const MOC_FILD02_MINIMAP_URL = './src/assets/maps/minimap_moc_fild02.png';
export const MOC_FILD04_MINIMAP_URL = './src/assets/maps/minimap_moc_fild04.png';
export const MOC_FILD05_MINIMAP_URL = './src/assets/maps/minimap_moc_fild05.png';
export const MOC_FILD06_MINIMAP_URL = './src/assets/maps/minimap_moc_fild06.png';
export const MOC_FILD07_MINIMAP_URL = './src/assets/maps/minimap_moc_fild07.png';
export const MOC_FILD08_MINIMAP_URL = './src/assets/maps/minimap_moc_fild08.png';
export const MOC_FILD09_MINIMAP_URL = './src/assets/maps/minimap_moc_fild09.png';
export const MOC_FILD10_MINIMAP_URL = './src/assets/maps/minimap_moc_fild10.png';
export const PAY_FILD04_MINIMAP_URL = './src/assets/maps/minimap_pay_fild04.png';
export const PRONTERA_MINIMAP_URL = './src/assets/maps/minimap_prontera.png';
export const IZLUDE_MINIMAP_URL = './src/assets/maps/minimap_izlude.png';
export const BG_GEFFEN_URL = './src/assets/images/ro_bg_geffen.jpg';
export const BG_MOROCC_URL = './src/assets/images/ro_bg_morocc.jpg';
export const BG_PAYON_URL = './src/assets/images/ro_bg_payon.jpg';
export const GEFFEN_MINIMAP_URL = './src/assets/maps/minimap_geffen.png';
export const MOROCC_MINIMAP_URL = './src/assets/maps/minimap_morocc.png';
export const PAYON_MINIMAP_URL = './src/assets/maps/minimap_payon.png';
export const GEF_FILD00_MINIMAP_URL = './src/assets/maps/minimap_gef_fild00.png';
export const GEF_FILD01_MINIMAP_URL = './src/assets/maps/minimap_gef_fild01.png';
export const GEF_FILD03_MINIMAP_URL = './src/assets/maps/minimap_gef_fild03.png';
export const GEF_FILD04_MINIMAP_URL = './src/assets/maps/minimap_gef_fild04.png';
export const GEF_FILD05_MINIMAP_URL = './src/assets/maps/minimap_gef_fild05.png';
export const GEF_FILD06_MINIMAP_URL = './src/assets/maps/minimap_gef_fild06.png';
export const GEF_FILD07_MINIMAP_URL = './src/assets/maps/minimap_gef_fild07.png';
export const GEF_FILD08_MINIMAP_URL = './src/assets/maps/minimap_gef_fild08.png';
export const GEF_FILD09_MINIMAP_URL = './src/assets/maps/minimap_gef_fild09.png';
export const GEF_FILD10_MINIMAP_URL = './src/assets/maps/minimap_gef_fild10.png';
export const GEF_FILD11_MINIMAP_URL = './src/assets/maps/minimap_gef_fild11.png';
export const GEF_FILD12_MINIMAP_URL = './src/assets/maps/minimap_gef_fild12.png';
export const GEF_FILD13_MINIMAP_URL = './src/assets/maps/minimap_gef_fild13.png';
export const GEF_FILD14_MINIMAP_URL = './src/assets/maps/minimap_gef_fild14.png';
export const ORCSDUN01_MINIMAP_URL = './src/assets/maps/minimap_orcsdun01.png';
export const ORCSDUN02_MINIMAP_URL = './src/assets/maps/minimap_orcsdun02.png';
export const MOC_FILD03_MINIMAP_URL = './src/assets/maps/minimap_moc_fild03.png';
export const MOC_FILD11_MINIMAP_URL = './src/assets/maps/minimap_moc_fild11.png';
export const MOC_FILD12_MINIMAP_URL = './src/assets/maps/minimap_moc_fild12.png';
export const MOC_FILD13_MINIMAP_URL = './src/assets/maps/minimap_moc_fild13.png';
export const MOC_FILD14_MINIMAP_URL = './src/assets/maps/minimap_moc_fild14.png';
export const MOC_FILD15_MINIMAP_URL = './src/assets/maps/minimap_moc_fild15.png';
export const MOC_FILD16_MINIMAP_URL = './src/assets/maps/minimap_moc_fild16.png';
export const MOC_FILD17_MINIMAP_URL = './src/assets/maps/minimap_moc_fild17.png';
export const MOC_FILD18_MINIMAP_URL = './src/assets/maps/minimap_moc_fild18.png';
export const MOC_FILD19_MINIMAP_URL = './src/assets/maps/minimap_moc_fild19.png';
export const PAY_FILD01_MINIMAP_URL = './src/assets/maps/minimap_pay_fild01.png';
export const PAY_FILD02_MINIMAP_URL = './src/assets/maps/minimap_pay_fild02.png';
export const PAY_FILD03_MINIMAP_URL = './src/assets/maps/minimap_pay_fild03.png';
export const PAY_FILD05_MINIMAP_URL = './src/assets/maps/minimap_pay_fild05.png';
export const PAY_FILD06_MINIMAP_URL = './src/assets/maps/minimap_pay_fild06.png';
export const PAY_FILD07_MINIMAP_URL = './src/assets/maps/minimap_pay_fild07.png';
export const PAY_FILD08_MINIMAP_URL = './src/assets/maps/minimap_pay_fild08.png';
export const PAY_FILD09_MINIMAP_URL = './src/assets/maps/minimap_pay_fild09.png';
export const PAY_FILD10_MINIMAP_URL = './src/assets/maps/minimap_pay_fild10.png';
export const PAY_FILD11_MINIMAP_URL = './src/assets/maps/minimap_pay_fild11.png';
export const STARTER_ARCHER_ARROWS = { itemId: 1750, quantity: 300 };
export const ASPD_POTION_IDS = [645, 656, 657] as const;

// Exact grid tile rectangles on the 1200x896 Rune-Midgarts World Map (51x51 px grid anchored on prt_fild08 at 587,562)
// Next ring of upcoming frontier maps surrounding the current playable Midgard region
export const WORLD_MAP_LOCKED_TILES: Record<
  string,
  {
    id: string;
    name: string;
    isTown?: boolean;
    rect: { xPct: number; yPct: number; wPct: number; hPct: number };
  }
> = {};
export const KAFRA_STORAGE_FEE = 40; // Authentic Pre-Renewal Prontera/Izlude Kafra storage fee
export const KAFRA_INSTANT_RECOVERY_FEE = 5000; // Instant penalty removal + full HP/SP restore
export const MAX_KAFRA_STORAGE_SLOTS = 300;

export interface KafraTeleportDest {
  mapId: string;
  name: string;
  subtitle: string;
  zenyCost: number;
}

export interface TownNpcDef {
  id: 'kafra' | 'tool_dealer' | 'weapon_dealer' | 'armor_dealer' | 'refiner' | 'achievement_master';
  name: string;
  role: string;
  greeting: string;
  spriteUrl: string;
  shopItemIds?: number[];
}

// Official Pre-Renewal Ragnarok Online Prontera Kafra Teleport destinations & fees
export const PRONTERA_KAFRA_TELEPORTS: KafraTeleportDest[] = [
  { mapId: 'izlude', name: 'Izlude', subtitle: 'The Satellite City', zenyCost: 600 },
  { mapId: 'geffen', name: 'Geffen', subtitle: 'City of Magic', zenyCost: 1200 },
  { mapId: 'payon', name: 'Payon', subtitle: 'Mountain Archer Village', zenyCost: 1200 },
  { mapId: 'morocc', name: 'Morroc', subtitle: 'Desert Frontier Town', zenyCost: 1200 },
  { mapId: 'gef_fild10', name: 'Orc Dungeon', subtitle: 'Orc Village Outskirts', zenyCost: 1200 },
  { mapId: 'alberta', name: 'Alberta', subtitle: 'Port City of Merchants', zenyCost: 1800 },
];

// Official Pre-Renewal Ragnarok Online Izlude Kafra Teleport destinations & fees
export const IZLUDE_KAFRA_TELEPORTS: KafraTeleportDest[] = [
  { mapId: 'prontera', name: 'Prontera', subtitle: 'Capital of Rune-Midgarts', zenyCost: 600 },
  { mapId: 'geffen', name: 'Geffen', subtitle: 'City of Magic', zenyCost: 1200 },
  { mapId: 'payon', name: 'Payon', subtitle: 'Mountain Archer Village', zenyCost: 1200 },
  { mapId: 'morocc', name: 'Morroc', subtitle: 'Desert Frontier Town', zenyCost: 1200 },
  { mapId: 'aldebaran', name: 'Al De Baran', subtitle: 'Canal City of Alchemists', zenyCost: 1800 },
  { mapId: 'jawaii', name: 'Jawaii', subtitle: 'Honeymoon Island', zenyCost: 1800 },
  { mapId: 'yuno', name: 'Juno (Aeroplano)', subtitle: 'Capital of Schwaltzvalt', zenyCost: 1800 },
];

// Official Pre-Renewal Ragnarok Online Geffen Kafra Teleport destinations & fees
export const GEFFEN_KAFRA_TELEPORTS: KafraTeleportDest[] = [
  { mapId: 'prontera', name: 'Prontera', subtitle: 'Capital of Rune-Midgarts', zenyCost: 1200 },
  { mapId: 'gef_fild10', name: 'Orc Dungeon', subtitle: 'Orc Village Outskirts', zenyCost: 1200 },
  { mapId: 'morocc', name: 'Morroc', subtitle: 'Desert Frontier Town', zenyCost: 1800 },
  { mapId: 'payon', name: 'Payon', subtitle: 'Mountain Archer Village', zenyCost: 1800 },
  { mapId: 'aldebaran', name: 'Al De Baran', subtitle: 'Canal City of Alchemists', zenyCost: 1200 },
];

// Official Pre-Renewal Ragnarok Online Morroc Kafra Teleport destinations & fees
export const MORROC_KAFRA_TELEPORTS: KafraTeleportDest[] = [
  { mapId: 'prontera', name: 'Prontera', subtitle: 'Capital of Rune-Midgarts', zenyCost: 1200 },
  { mapId: 'payon', name: 'Payon', subtitle: 'Mountain Archer Village', zenyCost: 1200 },
  { mapId: 'geffen', name: 'Geffen', subtitle: 'City of Magic', zenyCost: 1800 },
  { mapId: 'alberta', name: 'Alberta', subtitle: 'Port City of Merchants', zenyCost: 1800 },
  { mapId: 'comodo', name: 'Comodo', subtitle: 'Tropical Beach Cavern Town', zenyCost: 1800 },
];

// Official Pre-Renewal Ragnarok Online Payon Kafra Teleport destinations & fees
export const PAYON_KAFRA_TELEPORTS: KafraTeleportDest[] = [
  { mapId: 'prontera', name: 'Prontera', subtitle: 'Capital of Rune-Midgarts', zenyCost: 1200 },
  { mapId: 'morocc', name: 'Morroc', subtitle: 'Desert Frontier Town', zenyCost: 1200 },
  { mapId: 'geffen', name: 'Geffen', subtitle: 'City of Magic', zenyCost: 1800 },
  { mapId: 'alberta', name: 'Alberta', subtitle: 'Port City of Merchants', zenyCost: 1200 },
  { mapId: 'pay_arche', name: 'Payon Archer Village', subtitle: 'Entrada da Caverna de Payon', zenyCost: 600 },
];

export function getTownKafraTeleports(mapId: string): KafraTeleportDest[] {
  if (mapId === 'izlude') return IZLUDE_KAFRA_TELEPORTS;
  if (mapId === 'geffen') return GEFFEN_KAFRA_TELEPORTS;
  if (mapId === 'morocc') return MORROC_KAFRA_TELEPORTS;
  if (mapId === 'payon') return PAYON_KAFRA_TELEPORTS;
  if (EP11_KAFRA_TELEPORTS[mapId]) return EP11_KAFRA_TELEPORTS[mapId];
  return PRONTERA_KAFRA_TELEPORTS;
}

export const PRONTERA_NPCS: TownNpcDef[] = [
  {
    id: 'kafra',
    name: 'Kafra Employee',
    role: 'Save Point • Armazém (40z) • Teleporte',
    greeting:
      'Bem-vindo à Corporação Kafra! Os serviços da Kafra estão sempre ao seu lado. Como posso ajudar hoje?',
    spriteUrl: './src/assets/npcs/npc_kafra.png',
  },
  {
    id: 'tool_dealer',
    name: 'Tool Dealer',
    role: 'Poções, Ervas, Asas e Compra/Venda',
    greeting:
      'Procurando suprimentos para sua aventura em Midgard? Tenho poções frescas e asas de teleporte!',
    spriteUrl: './src/assets/npcs/npc_tool_dealer.png',
    shopItemIds: [501, 502, 503, 504, 506, 505, 717, 645, 656, 601, 602],
  },
  {
    id: 'weapon_dealer',
    name: 'Weapon Dealer',
    role: 'Espadas, Lanças, Maças, Arcos, Flechas, Cajados e Soqueiras',
    greeting:
      'Aço forjado em Prontera! Escolha espadas, lanças, maças da catedral, cajados, arcos ou reabasteça suas flechas.',
    spriteUrl: './src/assets/npcs/npc_weapon_dealer.png',
    shopItemIds: [1750, 1770, 1751, 1752, 1201, 1204, 1207, 1101, 1104, 1107, 1407, 1451, 1455, 1460, 1410, 1701, 1704, 1601, 1604, 1301, 1351, 1501, 1504, 1508, 1511, 1517, 1520, 1801, 1803, 1807],
  },
  {
    id: 'armor_dealer',
    name: 'Armor Dealer',
    role: 'Armaduras, Escudos, Capas, Botas e Chapéus',
    greeting:
      'Uma boa defesa salva sua equipe nos campos de Prontera! Confira nossas armaduras e escudos.',
    spriteUrl: './src/assets/npcs/npc_armor_dealer.png',
    shopItemIds: [2101, 2103, 2301, 2303, 2305, 2307, 2314, 2501, 2503, 2401, 2403, 2211, 2208, 2212, 2218, 2226, 2601, 2606, 2608, 2627],
  },
  {
    id: 'refiner',
    name: 'Hollgrehenn (Ferreiro)',
    role: 'Refino de Equipamentos (+1~+10) • Minérios & Purificação',
    greeting:
      'Eu sou o ferreiro Hollgrehenn! Traga suas armas, armaduras e minérios — posso refiná-los até +10, vender Phracon/Emveretarcon e purificar Oridecon e Elunium!',
    spriteUrl: './src/assets/npcs/npc_refiner.png',
  },
];

// Authentic Pre-Renewal Izlude Town NPCs (Swordsman Satellite City — exclusive 2H Swords, mid-tier heavy armor & ASPD potions!)
export const IZLUDE_NPCS: TownNpcDef[] = [
  {
    id: 'kafra',
    name: 'Kafra Employee',
    role: 'Save Point • Armazém (40z) • Teleporte',
    greeting:
      'Bem-vindo a Izlude, a cidade satélite de Prontera! Os serviços da Corporação Kafra estão sempre à sua disposição.',
    spriteUrl: './src/assets/npcs/npc_kafra.png',
  },
  {
    id: 'tool_dealer',
    name: 'Tool Dealer',
    role: 'Poções, Concentração, Despertar, Fúria Selvagem e Asas',
    greeting:
      'Bem-vindo à loja de utilidades de Izlude! Vendo Poção da Concentração, do Despertar, Fúria Selvagem (Berserk), Lupa e Flechas.',
    spriteUrl: './src/assets/npcs/npc_tool_dealer.png',
    shopItemIds: [501, 502, 503, 504, 506, 505, 645, 656, 657, 601, 602, 611, 1750],
  },
  {
    id: 'weapon_dealer',
    name: 'Weapon Dealer',
    role: 'Espadas de 1 e 2 Mãos, Lanças, Machados e Adagas',
    greeting:
      'Izlude é o lar da Guilda dos Espadachins! Confira nossas Espadas de Duas Mãos exclusivas como Slayer, Bastard Sword, Broad Sword, Claymore e Lanças.',
    spriteUrl: './src/assets/npcs/npc_weapon_dealer.png',
    shopItemIds: [1750, 1751, 1201, 1204, 1207, 1101, 1104, 1107, 1116, 1120, 1151, 1154, 1157, 1160, 1163, 1407, 1451, 1455, 1460, 1410, 1301, 1351, 1355, 1358, 1360, 1701, 1601],
  },
  {
    id: 'armor_dealer',
    name: 'Armor Dealer',
    role: 'Armaduras Pesadas, Escudos, Elmos e Botas',
    greeting:
      'Forjamos armaduras mais resistentes para guerreiros experientes: Padded Armor, Shield, Manteau, Boots e Helm!',
    spriteUrl: './src/assets/npcs/npc_armor_dealer.png',
    shopItemIds: [2303, 2305, 2328, 2307, 2309, 2312, 2314, 2316, 2103, 2105, 2403, 2405, 2503, 2505, 2212, 2218, 2226, 2228, 2601, 2627],
  },
  {
    id: 'refiner',
    name: 'Antonio (Ferreiro)',
    role: 'Refino de Equipamentos (+1~+10) • Minérios & Purificação',
    greeting:
      'Forja satélite de Izlude! Posso aprimorar suas armas e armaduras até +10 e purificar seus minérios brutos.',
    spriteUrl: './src/assets/npcs/npc_refiner.png',
  },
];

// Authentic Pre-Renewal Geffen Town NPCs (City of Magic — full Staff/Wand line, Blue Gemstone, Mirror Shield, Circlet, Silk & Silver Robe!)
export const GEFFEN_NPCS: TownNpcDef[] = [
  {
    id: 'kafra',
    name: 'Kafra Employee',
    role: 'Save Point • Armazém (40z) • Teleporte',
    greeting:
      'Bem-vindo a Geffen, a Cidade da Magia! A Corporação Kafra está pronta para atender magos e aventureiros.',
    spriteUrl: './src/assets/npcs/npc_kafra.png',
  },
  {
    id: 'tool_dealer',
    name: 'Tool Dealer',
    role: 'Poções, Blue Gemstone, Lupa, Asas e Poções de ASPD',
    greeting:
      'Suprimentos mágicos de Geffen! Tenho Blue Gemstones, poções de cura, Concentração, Despertar e Asas de Mosca e Borboleta.',
    spriteUrl: './src/assets/npcs/npc_tool_dealer.png',
    shopItemIds: [501, 502, 503, 504, 506, 505, 717, 720, 645, 656, 601, 602, 611, 1750, 1751],
  },
  {
    id: 'weapon_dealer',
    name: 'Weapon Dealer',
    role: 'Cajados Arcanos, Livros, Adagas e Machados da Forja',
    greeting:
      'Os melhores cajados de Rune-Midgarts! De Rod e Wand até Staff, Arc Wand e Staff of Wing, além de livros, adagas e machados da guilda dos Ferreiros.',
    spriteUrl: './src/assets/npcs/npc_weapon_dealer.png',
    shopItemIds: [1601, 1604, 1607, 1610, 1611, 1616, 1550, 1551, 1201, 1204, 1207, 1210, 1213, 1216, 1301, 1351, 1355, 1358, 1101, 1701, 1750, 1751],
  },
  {
    id: 'armor_dealer',
    name: 'Armor Dealer',
    role: 'Silk Robe, Silver Robe, Mirror Shield, Circlet e Clip',
    greeting:
      'Vestes encantadas para conjuradores! Silk Robe, Silver Robe, Circlet, Clip e o lendário Mirror Shield contra ataques mágicos.',
    spriteUrl: './src/assets/npcs/npc_armor_dealer.png',
    shopItemIds: [2101, 2107, 2232, 2301, 2303, 2305, 2310, 2321, 2332, 2401, 2501, 2606, 2627, 2628],
  },
  {
    id: 'refiner',
    name: 'Christopher (Ferreiro)',
    role: 'Refino de Equipamentos (+1~+10) • Minérios & Purificação',
    greeting:
      'Oficina de Forja de Geffen! Aprimore cajados, armaduras e escudos ou purifique Oridecon e Elunium aqui.',
    spriteUrl: './src/assets/npcs/npc_refiner.png',
  },
];

// Authentic Pre-Renewal Morroc Town NPCs (Desert Frontier — full Dagger line up to Gladius & Damascus, Thief Clothes & desert gear!)
export const MORROC_NPCS: TownNpcDef[] = [
  {
    id: 'kafra',
    name: 'Kafra Employee',
    role: 'Save Point • Armazém (40z) • Teleporte',
    greeting:
      'Bem-vindo ao oásis de Morroc! Guarde seus tesouros do deserto no Armazém Kafra ou viaje com segurança.',
    spriteUrl: './src/assets/npcs/npc_kafra.png',
  },
  {
    id: 'tool_dealer',
    name: 'Tool Dealer',
    role: 'Poções, Carne Seca, Concentração, Despertar e Asas',
    greeting:
      'O calor do Deserto de Sograt não perdoa! Reabasteça poções, carnes frescas, asas e flechas antes de enfrentar as dunas.',
    spriteUrl: './src/assets/npcs/npc_tool_dealer.png',
    shopItemIds: [501, 502, 503, 504, 506, 505, 517, 717, 720, 645, 656, 601, 602, 611, 1750, 1770, 1751],
  },
  {
    id: 'weapon_dealer',
    name: 'Weapon Dealer',
    role: 'Linha Completa de Adagas, Katars, Tsurugi, Machados e Flechas',
    greeting:
      'Forjaria do Deserto de Morroc! Temos a linha completa de adagas (Stiletto, Gladius, Damascus), Katars de Mercenário, Tsurugi e machados.',
    spriteUrl: './src/assets/npcs/npc_weapon_dealer.png',
    shopItemIds: [1201, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1251, 1253, 1120, 1355, 1358, 1360, 1701, 1704, 1707, 1601, 1750, 1770, 1751],
  },
  {
    id: 'armor_dealer',
    name: 'Armor Dealer',
    role: 'Thief Clothes, Coat, Buckler, Boots, Muffler e Flu Mask',
    greeting:
      'Equipamentos leves e resistentes para o deserto! Confira nossas Thief Clothes, Buckler, Boots e Flu Mask.',
    spriteUrl: './src/assets/npcs/npc_armor_dealer.png',
    shopItemIds: [2101, 2103, 2218, 2301, 2303, 2305, 2307, 2309, 2321, 2328, 2332, 2335, 2401, 2403, 2405, 2501, 2503, 2606, 2627, 2628],
  },
  {
    id: 'refiner',
    name: 'Aragham (Ferreiro)',
    role: 'Refino de Equipamentos (+1~+10) • Minérios & Purificação',
    greeting:
      'Sou Aragham, o mestre ferreiro de Morroc! Traga seus equipamentos do deserto — forjo sob o calor das dunas até +10.',
    spriteUrl: './src/assets/npcs/npc_refiner.png',
  },
];

// Authentic Pre-Renewal Payon Town NPCs (Mountain Archer Village — complete Bow line up to Gakkung & Hunter Bow, Tights & Manteau!)
export const PAYON_NPCS: TownNpcDef[] = [
  {
    id: 'kafra',
    name: 'Kafra Employee',
    role: 'Save Point • Armazém (40z) • Teleporte',
    greeting:
      'Bem-vindo à serena Vila de Payon! Os serviços da Corporação Kafra acompanham sua jornada pelas florestas.',
    spriteUrl: './src/assets/npcs/npc_kafra.png',
  },
  {
    id: 'tool_dealer',
    name: 'Tool Dealer',
    role: 'Poções, Flechas, Concentração, Despertar e Asas',
    greeting:
      'Suprimentos tradicionais da montanha de Payon! Leve poções, asas e flechas de sobra para a floresta.',
    spriteUrl: './src/assets/npcs/npc_tool_dealer.png',
    shopItemIds: [501, 502, 503, 504, 506, 505, 645, 656, 601, 602, 611, 1750, 1770, 1751],
  },
  {
    id: 'weapon_dealer',
    name: 'Weapon Dealer',
    role: 'Linha Completa de Arcos, Instrumentos, Chicotes e Flechas',
    greeting:
      'Payon é a pátria dos Arqueiros! Encontre Composite Bow, Crossbow, Arbalest, Gakkung Bow, Hunter Bow e flechas de aço forjados à mão.',
    spriteUrl: './src/assets/npcs/npc_weapon_dealer.png',
    shopItemIds: [1750, 1770, 1751, 1752, 1753, 1701, 1704, 1707, 1710, 1713, 1714, 1718, 1901, 1905, 1950, 1954, 1101, 1104, 1107, 1201, 1204, 1207, 1301, 1504, 1601],
  },
  {
    id: 'armor_dealer',
    name: 'Armor Dealer',
    role: 'Tights, Manteau, Boots, Ribbon, Bandana e Eye Patch',
    greeting:
      'Trajes leves e ágeis da Floresta de Payon! Tights (+1 DEX), Manteau, Boots, Ribbon, Bandana e Eye Patch.',
    spriteUrl: './src/assets/npcs/npc_armor_dealer.png',
    shopItemIds: [2208, 2211, 2212, 2301, 2303, 2305, 2307, 2309, 2310, 2321, 2328, 2330, 2332, 2401, 2403, 2405, 2501, 2503, 2505, 2606, 2627, 2628],
  },
  {
    id: 'refiner',
    name: 'Antonio (Ferreiro)',
    role: 'Refino de Equipamentos (+1~+10) • Minérios & Purificação',
    greeting:
      'Bem-vindo à forjaria de Payon! Deixe comigo o refinamento de seus arcos, espadas e vestimentas.',
    spriteUrl: './src/assets/npcs/npc_refiner.png',
  },
];

export const ACHIEVEMENT_MASTER_NPC: TownNpcDef = {
  id: 'achievement_master',
  name: 'Mestre das Conquistas',
  role: 'Loja de Pontos de Conquista • Headgears, Caixas & Álbum de Cartas',
  greeting:
    'Saudações, colecionador de Midgard! Troque seus Pontos de Conquista por Headgears lendários, Old Blue Box, Old Violet Box e o cobiçado Old Card Album!',
  spriteUrl: './src/assets/npcs/npc_kafra.png',
};

export function getTownNpcs(mapId: string): TownNpcDef[] {
  let base: TownNpcDef[];
  if (mapId === 'izlude') base = IZLUDE_NPCS;
  else if (mapId === 'geffen') base = GEFFEN_NPCS;
  else if (mapId === 'morocc') base = MORROC_NPCS;
  else if (mapId === 'payon') base = PAYON_NPCS;
  else if (mapId === 'prontera') base = PRONTERA_NPCS;
  else {
    const ep11Town = EP11_MAPS[mapId];
    base = ep11Town?.isTown ? buildEp11TownNpcs(mapId, ep11Town.name) : PRONTERA_NPCS;
  }
  return [...base, ACHIEVEMENT_MASTER_NPC];
}

export interface ItemNpcSeller {
  mapId: string;
  mapName: string;
  minimapUrl: string;
  npcId: TownNpcDef['id'];
  npcName: string;
  buyPrice: number;
}

let cachedItemNpcSellers: Map<number, ItemNpcSeller[]> | null = null;

/**
 * Returns every town NPC that actually sells the given itemId in its shop
 * (including Blacksmith ore shop items: Phracon & Emveretarcon).
 */
export function getItemNpcSellers(itemId: number): ItemNpcSeller[] {
  if (!cachedItemNpcSellers) {
    const index = new Map<number, ItemNpcSeller[]>();
    const townOrder = ['prontera', 'izlude', 'geffen', 'morocc', 'payon'];
    const townMaps = Object.values(MAPS_DB)
      .filter((m) => m.isTown)
      .sort((a, b) => {
        const ia = townOrder.indexOf(a.id);
        const ib = townOrder.indexOf(b.id);
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        return a.name.localeCompare(b.name);
      });

    for (const town of townMaps) {
      const npcs = getTownNpcs(town.id);
      for (const npc of npcs) {
        const soldIds =
          npc.id === 'refiner'
            ? [...(npc.shopItemIds ?? []), 1010, 1011]
            : (npc.shopItemIds ?? []);
        const seenInNpc = new Set<number>();
        for (const id of soldIds) {
          if (seenInNpc.has(id)) continue;
          seenInNpc.add(id);
          const def = ITEMS_DB[id];
          if (!def) continue;
          const buyPrice = def.buyPrice ?? def.sellPrice * 2;
          let list = index.get(id);
          if (!list) {
            list = [];
            index.set(id, list);
          }
          // Deduplicate per city (keep first matching NPC in that city)
          if (!list.some((s) => s.mapId === town.id)) {
            list.push({
              mapId: town.id,
              mapName: town.name,
              minimapUrl: town.minimapUrl,
              npcId: npc.id,
              npcName: npc.name,
              buyPrice,
            });
          }
        }
      }
    }
    cachedItemNpcSellers = index;
  }
  return cachedItemNpcSellers.get(itemId) ?? [];
}

// Authentic Pre-Renewal rAthena Base EXP required to reach next level (index 0 = Lv 1 -> 2, up to Lv 98 -> 99)
export const BASE_EXP_TABLE: number[] = [
  9, 16, 25, 36, 77, 112, 153, 200, 253, 320,
  385, 490, 585, 700, 830, 970, 1120, 1260, 1420, 1620,
  1860, 1990, 2240, 2504, 2950, 3426, 3934, 4474, 6889, 7995,
  9174, 10425, 11748, 13967, 15775, 17678, 19677, 21773, 30543, 34212,
  38065, 42102, 46323, 53026, 58419, 64041, 69892, 75973, 102468, 115254,
  128692, 142784, 157528, 178184, 196300, 215198, 234879, 255341, 330188, 365914,
  403224, 442116, 482590, 536948, 585191, 635278, 687211, 740988, 925400, 1473746,
  1594058, 1718928, 1848355, 1982340, 2230113, 2386162, 2547417, 2713878, 3206160, 3681024,
  4022472, 4377024, 4744680, 5125440, 5767272, 6204000, 6655464, 7121664, 7602600, 9738720,
  11649960, 13643520, 18339300, 23836800, 35658000, 48687000, 58135000, 99999998,
];

// Authentic Pre-Renewal rAthena Novice Job EXP (index 0 = Job Lv 1 -> 2, max Job Lv 10)
export const NOVICE_JOB_EXP_TABLE: number[] = [
  10, 18, 28, 40, 91, 151, 205, 268, 340,
];

// Authentic Pre-Renewal rAthena 1st Class Job EXP (index 0 = Job Lv 1 -> 2, max Job Lv 50)
export const FIRST_JOB_EXP_TABLE: number[] = [
  30, 43, 58, 76, 116, 180, 220, 272, 336, 520,
  604, 699, 802, 948, 1125, 1668, 1937, 2226, 3040, 3988,
  5564, 6272, 7021, 9114, 11473, 15290, 16891, 18570, 23229, 28359,
  36478, 39716, 43088, 52417, 62495, 78160, 84175, 90404, 107611, 125915,
  153941, 191781, 204351, 248352, 286212, 386371, 409795, 482092, 509596,
];

// Authentic Pre-Renewal rAthena 2nd Class Job EXP (index 0 = Job Lv 1 -> 2, max Job Lv 50)
export const SECOND_JOB_EXP_TABLE: number[] = [
  132, 228, 355, 515, 710, 955, 1265, 1650, 2130, 2800,
  3620, 4640, 5910, 7490, 9460, 11900, 14930, 18690, 23340, 29100,
  36210, 45010, 55880, 69310, 85900, 106370, 131630, 162790, 201220, 248610,
  307020, 379030, 467810, 577250, 712160, 878460, 1083440, 1336100, 1647500, 2031250,
  2504100, 3086800, 3804800, 4689500, 5779500, 7122500, 8777000, 10815000, 13325000,
];

// Authentic Pre-Renewal rAthena Transcendent Base EXP (index 0 = Lv 1 -> 2, up to Lv 98 -> 99)
export const TRANS_BASE_EXP_TABLE: number[] = BASE_EXP_TABLE.map((val, idx) => {
  // Official Pre-Renewal scaling: ~1.1x early -> ~1.5x mid -> ~2.0x-3.4x near 99
  if (idx < 30) return Math.round(val * 1.1);
  if (idx < 60) return Math.round(val * 1.35);
  if (idx < 80) return Math.round(val * 1.75);
  if (idx < 90) return Math.round(val * 2.2);
  if (idx < 96) return Math.round(val * 2.65);
  return Math.round(val * 3.2);
});

// Authentic Pre-Renewal High 1st Class Job EXP (Job Lv 1 -> 50)
export const TRANS_FIRST_JOB_EXP_TABLE: number[] = FIRST_JOB_EXP_TABLE.map((val) =>
  Math.round(val * 1.45)
);

// Authentic Pre-Renewal Transcendent 2nd Class Job EXP (Job Lv 1 -> 70, 69 entries)
export const TRANS_SECOND_JOB_EXP_TABLE: number[] = [
  165, 290, 460, 680, 960, 1310, 1750, 2300, 2980, 3920,
  5080, 6540, 8360, 10640, 13480, 17020, 21420, 26880, 33660, 42060,
  52460, 65320, 81220, 100880, 125160, 155160, 192200, 237920, 294340, 363920,
  449740, 555560, 686020, 846820, 1044960, 1289100, 1589800, 1960100, 2415900, 2977000,
  3667500, 4517200, 5562500, 6848200, 8429200, 10373000, 12762000, 15698000, 19305000, 23735000,
  27295000, 31389000, 36097000, 41511000, 47738000, 54898000, 63133000, 72603000, 83493000, 96017000,
  110420000, 126983000, 146030000, 167935000, 193125000, 222094000, 255408000, 293719000, 340000000,
];

export const HAIR_COLORS: { id: HairColorId; label: string; rgb: [number, number, number]; hex: string }[] = [
  { id: 'blonde', label: 'Golden Blonde', rgb: [235, 161, 113], hex: '#eba171' },
  { id: 'black', label: 'Raven Black', rgb: [54, 52, 62], hex: '#36343e' },
  { id: 'crimson', label: 'Crimson Rose', rgb: [233, 126, 122], hex: '#e97e7a' },
  { id: 'blue', label: 'Ocean Blue', rgb: [148, 146, 180], hex: '#9492b4' },
  { id: 'emerald', label: 'Forest Green', rgb: [128, 163, 135], hex: '#80a387' },
  { id: 'violet', label: 'Mystic Violet', rgb: [163, 135, 153], hex: '#a38799' },
  { id: 'brown', label: 'Chestnut Brown', rgb: [186, 138, 117], hex: '#ba8a75' },
  { id: 'silver', label: 'Silver White', rgb: [216, 200, 194], hex: '#d8c8c2' },
];

export const HAIR_STYLE_NAMES = [
  'Classic Spiky',
  'Short Layered',
  'Wild Gale',
  'Prontera Bob',
  'Flowing Fringe',
  'Slicked Back',
];

export interface JobClassMeta {
  id: RpgJobClass;
  name: string;
  role: string;
  description: string;
  maxJobLevel: number;
  hpFactor: number; // Classic Pre-Renewal HP job coefficient
  hpStep: number;
  spFactor: number;
  weightBonus: number; // Official Pre-Renewal job weight bonus added to base 2000
  baseAspd: Record<string, number>;
  starterWeaponId?: number;
  maxJobBonuses: BaseStats; // At Job Lv 50 (or 10 for Novice)
}

export const JOB_META: Record<RpgJobClass, JobClassMeta> = {
  novice: {
    id: 'novice',
    name: 'Novice',
    role: 'Beginner Adventurer',
    description: 'A new adventurer setting out across Rune-Midgarts. Reach Job Lv 10 to unlock your 1st Class.',
    maxJobLevel: 10,
    hpFactor: 0,
    hpStep: 5,
    spFactor: 1,
    weightBonus: 0,
    baseAspd: { unarmed: 156, dagger: 150, sword: 145, mace: 145, rod: 145, axe: 140, bow: 140 },
    maxJobBonuses: { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0 },
  },
  swordman: {
    id: 'swordman',
    name: 'Swordsman',
    role: 'Melee Tank & Bruiser',
    description: 'High HP, natural HP regeneration, and devastating close-range Sword strikes like Bash and Magnum Break.',
    maxJobLevel: 50,
    hpFactor: 0.7,
    hpStep: 5,
    spFactor: 2,
    weightBonus: 800,
    baseAspd: { unarmed: 160, dagger: 156, sword: 154, mace: 150, axe: 145, rod: 140, bow: 140 },
    starterWeaponId: 1101, // Sword [3]
    maxJobBonuses: { str: 7, agi: 2, vit: 4, int: 0, dex: 3, luk: 2 },
  },
  archer: {
    id: 'archer',
    name: 'Archer',
    role: 'Ranged Precision DPS',
    description: 'Long-range Bow specialist with supreme DEX, HIT, Double Strafe burst, and Arrow Shower AoE.',
    maxJobLevel: 50,
    hpFactor: 0.5,
    hpStep: 5,
    spFactor: 2,
    weightBonus: 600,
    baseAspd: { unarmed: 156, dagger: 152, bow: 154, sword: 145, mace: 145, axe: 140, rod: 140 },
    starterWeaponId: 1701, // Bow [3]
    maxJobBonuses: { str: 3, agi: 3, vit: 1, int: 2, dex: 7, luk: 2 },
  },
  mage: {
    id: 'mage',
    name: 'Mage',
    role: 'Elemental Spellcaster',
    description: 'Masters Fire, Cold, and Lightning Bolts to exploit monster elemental weaknesses for massive magic damage.',
    maxJobLevel: 50,
    hpFactor: 0.3,
    hpStep: 5,
    spFactor: 6,
    weightBonus: 200,
    baseAspd: { unarmed: 154, dagger: 150, rod: 152, sword: 140, mace: 140, axe: 140, bow: 140 },
    starterWeaponId: 1601, // Rod [3]
    maxJobBonuses: { str: 0, agi: 4, vit: 0, int: 8, dex: 3, luk: 3 },
  },
  thief: {
    id: 'thief',
    name: 'Thief',
    role: 'High-Flee Double Striker',
    description: 'Blistering AGI, Double Attack dagger procs, Poison Envenom, and Steal to snatch extra monster drops.',
    maxJobLevel: 50,
    hpFactor: 0.5,
    hpStep: 5,
    spFactor: 2,
    weightBonus: 400,
    baseAspd: { unarmed: 160, dagger: 162, sword: 154, bow: 150, mace: 145, axe: 140, rod: 140 },
    starterWeaponId: 1207, // Main Gauche [3]
    maxJobBonuses: { str: 4, agi: 4, vit: 2, int: 1, dex: 4, luk: 3 },
  },
  merchant: {
    id: 'merchant',
    name: 'Merchant',
    role: 'Zeny Bruiser & Crafter',
    description: 'Sturdy adventurer wielding Axes & Maces, empowering strikes with Crazy Uproar and explosive Mammonite.',
    maxJobLevel: 50,
    hpFactor: 0.4,
    hpStep: 5,
    spFactor: 3,
    weightBonus: 800,
    baseAspd: { unarmed: 158, dagger: 152, axe: 152, mace: 152, sword: 148, rod: 140, bow: 140 },
    starterWeaponId: 1301, // Axe [3]
    maxJobBonuses: { str: 5, agi: 1, vit: 4, int: 1, dex: 5, luk: 2 },
  },
  acolyte: {
    id: 'acolyte',
    name: 'Acolyte',
    role: 'Holy Healer & Buffer',
    description: 'Commands Heal, Blessing, Increase AGI, and Holy Light — unstoppable sustain and party backbone.',
    maxJobLevel: 50,
    hpFactor: 0.4,
    hpStep: 5,
    spFactor: 5,
    weightBonus: 400,
    baseAspd: { unarmed: 156, mace: 152, rod: 150, dagger: 148, sword: 140, axe: 140, bow: 140 },
    starterWeaponId: 1504, // Mace [3]
    maxJobBonuses: { str: 3, agi: 2, vit: 3, int: 3, dex: 3, luk: 4 },
  },
  // ==================== 2ND CLASSES (ALL 13 PRE-RENEWAL JOBS) ====================
  knight: {
    id: 'knight',
    name: 'Knight',
    role: 'Vanguard Bruiser & AoE',
    description: 'Elite Prontera cavalier mastering Twohand Quicken, Bowling Bash, Pierce, and Brandish Spear.',
    maxJobLevel: 50,
    hpFactor: 1.5,
    hpStep: 5,
    spFactor: 3,
    weightBonus: 800,
    baseAspd: { unarmed: 162, sword: 158, dagger: 156, axe: 150, mace: 150, rod: 140, bow: 140 },
    starterWeaponId: 1163, // Claymore [2]
    maxJobBonuses: { str: 8, agi: 2, vit: 10, int: 0, dex: 6, luk: 4 },
  },
  crusader: {
    id: 'crusader',
    name: 'Crusader',
    role: 'Holy Tank & Shield Paladin',
    description: 'Sacred defender wielding Auto Guard, Reflect Shield, Holy Cross, and devastating Grand Cross.',
    maxJobLevel: 50,
    hpFactor: 1.1,
    hpStep: 7,
    spFactor: 4.7,
    weightBonus: 800,
    baseAspd: { unarmed: 160, sword: 156, mace: 154, dagger: 154, axe: 148, rod: 140, bow: 140 },
    starterWeaponId: 1407, // Pike [4]
    maxJobBonuses: { str: 7, agi: 2, vit: 7, int: 6, dex: 3, luk: 5 },
  },
  wizard: {
    id: 'wizard',
    name: 'Wizard',
    role: 'Elemental AoE Nuker',
    description: 'Archmage of Geffen unleashing Storm Gust, Meteor Storm, Lord of Vermilion, and Jupitel Thunder.',
    maxJobLevel: 50,
    hpFactor: 0.55,
    hpStep: 5,
    spFactor: 9,
    weightBonus: 400,
    baseAspd: { unarmed: 154, rod: 154, dagger: 152, sword: 140, mace: 140, axe: 140, bow: 140 },
    starterWeaponId: 1611, // Arc Wand [2]
    maxJobBonuses: { str: 1, agi: 8, vit: 1, int: 12, dex: 6, luk: 2 },
  },
  sage: {
    id: 'sage',
    name: 'Sage',
    role: 'Battle Scholar & Enchanter',
    description: 'Arcane tactician granting party elemental Endows, Volcano/Deluge/Whirlwind, and Hindsight Auto-Spell.',
    maxJobLevel: 50,
    hpFactor: 0.75,
    hpStep: 5,
    spFactor: 7,
    weightBonus: 400,
    baseAspd: { unarmed: 156, rod: 158, dagger: 156, sword: 142, mace: 142, axe: 140, bow: 140 },
    starterWeaponId: 1550, // Book [3]
    maxJobBonuses: { str: 5, agi: 5, vit: 3, int: 9, dex: 5, luk: 3 },
  },
  hunter: {
    id: 'hunter',
    name: 'Hunter',
    role: 'Falcon & Trap Marksman',
    description: 'Master archer combining lethal Bow crits, Auto-Blitz Falcon strikes, and explosive Land/Claymore Traps.',
    maxJobLevel: 50,
    hpFactor: 0.85,
    hpStep: 5,
    spFactor: 4,
    weightBonus: 700,
    baseAspd: { unarmed: 158, bow: 158, dagger: 154, sword: 145, mace: 145, axe: 140, rod: 140 },
    starterWeaponId: 1718, // Hunter Bow
    maxJobBonuses: { str: 4, agi: 6, vit: 2, int: 4, dex: 10, luk: 4 },
  },
  bard: {
    id: 'bard',
    name: 'Bard',
    role: 'Battle Minstrel & Party Buffer',
    description: 'Charismatic musician empowering the party with Poem of Bragi, Assassin Cross of Sunset, and Apple of Idun.',
    maxJobLevel: 50,
    hpFactor: 0.75,
    hpStep: 5,
    spFactor: 6,
    weightBonus: 600,
    baseAspd: { unarmed: 156, bow: 156, dagger: 152, sword: 144, mace: 144, axe: 140, rod: 140 },
    starterWeaponId: 1905, // Lute [3]
    maxJobBonuses: { str: 2, agi: 7, vit: 2, int: 5, dex: 9, luk: 4 },
  },
  dancer: {
    id: 'dancer',
    name: 'Dancer',
    role: 'Graceful Performer & Party Buffer',
    description: 'Captivating performer boosting party CRIT, HIT, and SP efficiency with Lady Luck, Focus Ballet, and Dazzler.',
    maxJobLevel: 50,
    hpFactor: 0.75,
    hpStep: 5,
    spFactor: 6,
    weightBonus: 600,
    baseAspd: { unarmed: 156, bow: 156, dagger: 154, sword: 144, mace: 144, axe: 140, rod: 140 },
    starterWeaponId: 1954, // Whip [3]
    maxJobBonuses: { str: 2, agi: 7, vit: 3, int: 5, dex: 5, luk: 8 },
  },
  assassin: {
    id: 'assassin',
    name: 'Assassin',
    role: 'Katar Crit & Poison Striker',
    description: 'Lethal shadow blade unleashing 8-hit Sonic Blow, doubled Katar CRIT, Grimtooth, and Venom Splasher.',
    maxJobLevel: 50,
    hpFactor: 1.1,
    hpStep: 5,
    spFactor: 4,
    weightBonus: 400,
    baseAspd: { unarmed: 164, dagger: 166, sword: 158, bow: 150, mace: 145, axe: 140, rod: 140 },
    starterWeaponId: 1251, // Jur [3]
    maxJobBonuses: { str: 6, agi: 10, vit: 2, int: 4, dex: 8, luk: 0 },
  },
  rogue: {
    id: 'rogue',
    name: 'Rogue',
    role: 'Ambush Striker & Stripper',
    description: 'Cunning trickster combining Auto-Steal Gank, Mug, Back Stab burst, Sightless Mind, and Armor Divest.',
    maxJobLevel: 50,
    hpFactor: 0.85,
    hpStep: 5,
    spFactor: 5,
    weightBonus: 500,
    baseAspd: { unarmed: 162, dagger: 164, bow: 156, sword: 156, mace: 145, axe: 140, rod: 140 },
    starterWeaponId: 1220, // Gladius [3]
    maxJobBonuses: { str: 6, agi: 7, vit: 6, int: 4, dex: 7, luk: 0 },
  },
  blacksmith: {
    id: 'blacksmith',
    name: 'Blacksmith',
    role: 'Forgemaster Buffer & Heavy DPS',
    description: 'Powerhouse artisan granting Adrenaline Rush, Power Thrust, Weapon Perfection, Maximize Power, and Hammer Fall.',
    maxJobLevel: 50,
    hpFactor: 0.9,
    hpStep: 5,
    spFactor: 4,
    weightBonus: 1000,
    baseAspd: { unarmed: 160, axe: 158, mace: 156, sword: 152, dagger: 154, rod: 140, bow: 140 },
    starterWeaponId: 1360, // Two-Handed Axe [2]
    maxJobBonuses: { str: 6, agi: 2, vit: 6, int: 2, dex: 12, luk: 2 },
  },
  alchemist: {
    id: 'alchemist',
    name: 'Alchemist',
    role: 'Potion Healer & Acid Bomber',
    description: 'Brilliant chemist dealing DEF-ignoring Acid Terror, Fire Bombs, Bio Cannibalize, and Aid Potion healing.',
    maxJobLevel: 50,
    hpFactor: 0.9,
    hpStep: 5,
    spFactor: 5,
    weightBonus: 1000,
    baseAspd: { unarmed: 158, axe: 154, mace: 154, sword: 154, dagger: 154, rod: 144, bow: 140 },
    starterWeaponId: 1123, // Haedonggum [2]
    maxJobBonuses: { str: 5, agi: 6, vit: 3, int: 7, dex: 8, luk: 0 },
  },
  priest: {
    id: 'priest',
    name: 'Priest',
    role: 'Supreme Support & Exorcist',
    description: 'Master healer wielding Sanctuary, Kyrie Eleison, Magnificat, Gloria, Lex Aeterna (2× dmg!), and Magnus Exorcismus.',
    maxJobLevel: 50,
    hpFactor: 0.75,
    hpStep: 5,
    spFactor: 8,
    weightBonus: 600,
    baseAspd: { unarmed: 156, mace: 154, rod: 154, dagger: 148, sword: 140, axe: 140, bow: 140 },
    starterWeaponId: 1520, // Sword Mace [1]
    maxJobBonuses: { str: 5, agi: 4, vit: 5, int: 5, dex: 4, luk: 7 },
  },
  monk: {
    id: 'monk',
    name: 'Monk',
    role: 'Martial Combo & Asura Nuker',
    description: 'Ascetic martial artist unleashing Raging Trifecta combos, Spirit Spheres, Occult Impaction, and Guillotine Fist!',
    maxJobLevel: 50,
    hpFactor: 0.9,
    hpStep: 6.5,
    spFactor: 4.7,
    weightBonus: 600,
    baseAspd: { unarmed: 166, mace: 162, rod: 152, dagger: 150, sword: 142, axe: 140, bow: 140 },
    starterWeaponId: 1803, // Knuckle Duster [3]
    maxJobBonuses: { str: 8, agi: 7, vit: 6, int: 2, dex: 4, luk: 3 },
  },
  // ==================== TRANSCENDENT NOVICE & HIGH 1ST CLASSES ====================
  high_novice: {
    id: 'high_novice',
    name: 'High Novice',
    role: 'Renascido de Valhalla',
    description: 'Aprendiz Transcendente abençoado pela Valquíria (+25% HP/SP e 100 pontos iniciais). Alcance Job Lv 10 para avançar à sua 1ª Classe T.',
    maxJobLevel: 10,
    hpFactor: 0,
    hpStep: 5,
    spFactor: 1,
    weightBonus: 0,
    baseAspd: { unarmed: 158, dagger: 152, sword: 147, mace: 147, rod: 147, axe: 142, bow: 142 },
    maxJobBonuses: { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0 },
  },
  high_swordman: {
    id: 'high_swordman',
    name: 'High Swordsman',
    role: 'Espadachim T. (+25% HP/SP)',
    description: 'Espadachim Transcendente no caminho de Lord Knight ou Paladin, com +25% HP/SP permanentes.',
    maxJobLevel: 50,
    hpFactor: 0.7,
    hpStep: 5,
    spFactor: 2,
    weightBonus: 800,
    baseAspd: { unarmed: 161, dagger: 157, sword: 155, mace: 151, axe: 146, rod: 140, bow: 140 },
    starterWeaponId: 1101,
    maxJobBonuses: { str: 7, agi: 2, vit: 4, int: 0, dex: 3, luk: 2 },
  },
  high_archer: {
    id: 'high_archer',
    name: 'High Archer',
    role: 'Arqueiro T. (+25% HP/SP)',
    description: 'Arqueiro Transcendente no caminho de Sniper, Clown ou Gypsy, com +25% HP/SP permanentes.',
    maxJobLevel: 50,
    hpFactor: 0.5,
    hpStep: 5,
    spFactor: 2,
    weightBonus: 600,
    baseAspd: { unarmed: 157, dagger: 153, bow: 155, sword: 145, mace: 145, axe: 140, rod: 140 },
    starterWeaponId: 1701,
    maxJobBonuses: { str: 3, agi: 3, vit: 1, int: 2, dex: 7, luk: 2 },
  },
  high_mage: {
    id: 'high_mage',
    name: 'High Mage',
    role: 'Mago T. (+25% HP/SP)',
    description: 'Mago Transcendente no caminho de High Wizard ou Professor, com +25% HP/SP permanentes.',
    maxJobLevel: 50,
    hpFactor: 0.3,
    hpStep: 5,
    spFactor: 6,
    weightBonus: 200,
    baseAspd: { unarmed: 155, dagger: 151, rod: 153, sword: 140, mace: 140, axe: 140, bow: 140 },
    starterWeaponId: 1601,
    maxJobBonuses: { str: 0, agi: 4, vit: 0, int: 8, dex: 3, luk: 3 },
  },
  high_thief: {
    id: 'high_thief',
    name: 'High Thief',
    role: 'Gatuno T. (+25% HP/SP)',
    description: 'Gatuno Transcendente no caminho de Assassin Cross ou Stalker, com +25% HP/SP permanentes.',
    maxJobLevel: 50,
    hpFactor: 0.5,
    hpStep: 5,
    spFactor: 2,
    weightBonus: 400,
    baseAspd: { unarmed: 161, dagger: 163, sword: 155, bow: 151, mace: 145, axe: 140, rod: 140 },
    starterWeaponId: 1207,
    maxJobBonuses: { str: 4, agi: 4, vit: 2, int: 1, dex: 4, luk: 3 },
  },
  high_merchant: {
    id: 'high_merchant',
    name: 'High Merchant',
    role: 'Mercador T. (+25% HP/SP)',
    description: 'Mercador Transcendente no caminho de Whitesmith ou Creator, com +25% HP/SP permanentes.',
    maxJobLevel: 50,
    hpFactor: 0.4,
    hpStep: 5,
    spFactor: 3,
    weightBonus: 800,
    baseAspd: { unarmed: 159, dagger: 153, axe: 153, mace: 153, sword: 149, rod: 140, bow: 140 },
    starterWeaponId: 1301,
    maxJobBonuses: { str: 5, agi: 1, vit: 4, int: 1, dex: 5, luk: 2 },
  },
  high_acolyte: {
    id: 'high_acolyte',
    name: 'High Acolyte',
    role: 'Noviço T. (+25% HP/SP)',
    description: 'Noviço Transcendente no caminho de High Priest ou Champion, com +25% HP/SP permanentes.',
    maxJobLevel: 50,
    hpFactor: 0.4,
    hpStep: 5,
    spFactor: 5,
    weightBonus: 400,
    baseAspd: { unarmed: 157, mace: 153, rod: 151, dagger: 149, sword: 140, axe: 140, bow: 140 },
    starterWeaponId: 1504,
    maxJobBonuses: { str: 3, agi: 2, vit: 3, int: 3, dex: 3, luk: 4 },
  },
  // ==================== ALL 13 TRANSCENDENT 2ND CLASSES (MAX JOB LV 70, +25% HP/SP) ====================
  lord_knight: {
    id: 'lord_knight',
    name: 'Lord Knight',
    role: 'Lorde • Vanguarda Suprema',
    description: 'Lenda de Prontera com Job Lv 70, +25% HP/SP, Aura Blade, Parrying, Concentration, Spiral Pierce e Frenzy!',
    maxJobLevel: 70,
    hpFactor: 1.5,
    hpStep: 5,
    spFactor: 3,
    weightBonus: 1000,
    baseAspd: { unarmed: 164, sword: 160, dagger: 158, axe: 152, mace: 152, rod: 140, bow: 140 },
    starterWeaponId: 1163,
    maxJobBonuses: { str: 15, agi: 8, vit: 8, int: 2, dex: 9, luk: 3 },
  },
  paladin: {
    id: 'paladin',
    name: 'Paladin',
    role: 'Paladino • Bastião Divino',
    description: 'Guardião sagrado transcendente com Gospel para o grupo, Gloria Domini, Sacrifice e Shield Chain!',
    maxJobLevel: 70,
    hpFactor: 1.1,
    hpStep: 7,
    spFactor: 4.7,
    weightBonus: 1000,
    baseAspd: { unarmed: 162, sword: 158, mace: 156, dagger: 155, axe: 150, rod: 140, bow: 140 },
    starterWeaponId: 1407,
    maxJobBonuses: { str: 9, agi: 8, vit: 10, int: 7, dex: 8, luk: 3 },
  },
  high_wizard: {
    id: 'high_wizard',
    name: 'High Wizard',
    role: 'Arquimago • Devastação Arcana',
    description: 'Mestre supremo da magia com Mystical Amplification (+50% MATK), Soul Drain, Napalm Vulcan e Gravitational Field!',
    maxJobLevel: 70,
    hpFactor: 0.55,
    hpStep: 5,
    spFactor: 9,
    weightBonus: 500,
    baseAspd: { unarmed: 155, rod: 156, dagger: 154, sword: 140, mace: 140, axe: 140, bow: 140 },
    starterWeaponId: 1611,
    maxJobBonuses: { str: 3, agi: 8, vit: 5, int: 17, dex: 9, luk: 3 },
  },
  professor: {
    id: 'professor',
    name: 'Professor',
    role: 'Professor • Estrategista Arcano',
    description: 'Sábio transcendente dominando Double Casting, Memorize (-50% Cast), Indulge, Mind Breaker e Spider Web!',
    maxJobLevel: 70,
    hpFactor: 0.75,
    hpStep: 5,
    spFactor: 7,
    weightBonus: 500,
    baseAspd: { unarmed: 158, rod: 160, dagger: 158, sword: 144, mace: 144, axe: 140, bow: 140 },
    starterWeaponId: 1550,
    maxJobBonuses: { str: 7, agi: 9, vit: 5, int: 13, dex: 9, luk: 2 },
  },
  sniper: {
    id: 'sniper',
    name: 'Sniper',
    role: 'Atirador de Elite • Precisão Letal',
    description: 'Mestre arqueiro transcendente com True Sight, Wind Walk, Falcon Assault e Focused Arrow Strike!',
    maxJobLevel: 70,
    hpFactor: 0.85,
    hpStep: 5,
    spFactor: 4,
    weightBonus: 800,
    baseAspd: { unarmed: 160, bow: 161, dagger: 156, sword: 146, mace: 146, axe: 140, rod: 140 },
    starterWeaponId: 1718,
    maxJobBonuses: { str: 6, agi: 11, vit: 3, int: 5, dex: 14, luk: 8 },
  },
  clown: {
    id: 'clown',
    name: 'Clown',
    role: 'Menestrel • Sinfonia Transcendente',
    description: 'Artista lendário combinando Arrow Vulcan de 9 golpes, Marionette Control, Tarot Card of Fate e Wand of Hermode!',
    maxJobLevel: 70,
    hpFactor: 0.75,
    hpStep: 5,
    spFactor: 6,
    weightBonus: 700,
    baseAspd: { unarmed: 158, bow: 159, dagger: 154, sword: 146, mace: 146, axe: 140, rod: 140 },
    starterWeaponId: 1905,
    maxJobBonuses: { str: 8, agi: 12, vit: 3, int: 5, dex: 14, luk: 5 },
  },
  gypsy: {
    id: 'gypsy',
    name: 'Gypsy',
    role: 'Cigana • Dança Transcendente',
    description: 'Dançarina transcendente unindo Arrow Vulcan de 9 golpes, Marionette Control, Tarot Card e Longing for Freedom!',
    maxJobLevel: 70,
    hpFactor: 0.75,
    hpStep: 5,
    spFactor: 6,
    weightBonus: 700,
    baseAspd: { unarmed: 158, bow: 159, dagger: 156, sword: 146, mace: 146, axe: 140, rod: 140 },
    starterWeaponId: 1954,
    maxJobBonuses: { str: 8, agi: 14, vit: 3, int: 5, dex: 12, luk: 5 },
  },
  assassin_cross: {
    id: 'assassin_cross',
    name: 'Assassin Cross',
    role: 'Algoz • Lâmina Mortal (EDP)',
    description: 'Assassino supremo armado com Enchant Deadly Poison, Advanced Katar Mastery, Soul Destroyer e Meteor Assault!',
    maxJobLevel: 70,
    hpFactor: 1.1,
    hpStep: 5,
    spFactor: 4,
    weightBonus: 500,
    baseAspd: { unarmed: 166, dagger: 169, sword: 160, bow: 152, mace: 146, axe: 140, rod: 140 },
    starterWeaponId: 1251,
    maxJobBonuses: { str: 9, agi: 15, vit: 3, int: 0, dex: 10, luk: 8 },
  },
  stalker: {
    id: 'stalker',
    name: 'Stalker',
    role: 'Desordeiro • Mestre das Sombras',
    description: 'Sombra implacável com Chase Walk, Reject Sword, Preserve e Full Divest que destrói a defesa inimiga!',
    maxJobLevel: 70,
    hpFactor: 0.85,
    hpStep: 5,
    spFactor: 5,
    weightBonus: 600,
    baseAspd: { unarmed: 164, dagger: 166, bow: 159, sword: 158, mace: 146, axe: 140, rod: 140 },
    starterWeaponId: 1220,
    maxJobBonuses: { str: 7, agi: 12, vit: 5, int: 5, dex: 10, luk: 6 },
  },
  whitesmith: {
    id: 'whitesmith',
    name: 'Whitesmith',
    role: 'Mestre-Ferreiro • Fúria da Bigorna',
    description: 'Titã da forja com Maximum Power Thrust (+100% ATK arma), Meltdown, Cart Boost e Cart Termination!',
    maxJobLevel: 70,
    hpFactor: 0.9,
    hpStep: 5,
    spFactor: 4,
    weightBonus: 1200,
    baseAspd: { unarmed: 162, axe: 161, mace: 159, sword: 154, dagger: 156, rod: 140, bow: 140 },
    starterWeaponId: 1360,
    maxJobBonuses: { str: 10, agi: 7, vit: 6, int: 6, dex: 12, luk: 6 },
  },
  creator: {
    id: 'creator',
    name: 'Creator',
    role: 'Criador • Alquimia Suprema',
    description: 'Gênio alquimista armado com Acid Demonstration (matador de chefes!), Slim Potion Pitcher em grupo e Full Protection!',
    maxJobLevel: 70,
    hpFactor: 0.9,
    hpStep: 5,
    spFactor: 5,
    weightBonus: 1200,
    baseAspd: { unarmed: 160, axe: 156, mace: 156, sword: 156, dagger: 156, rod: 148, bow: 140 },
    starterWeaponId: 1123,
    maxJobBonuses: { str: 6, agi: 9, vit: 5, int: 13, dex: 12, luk: 2 },
  },
  high_priest: {
    id: 'high_priest',
    name: 'High Priest',
    role: 'Sumo Sacerdote • Luz Divina',
    description: 'Suporte lendário com Assumptio (-35% dano no grupo), Meditatio, Mana Recharge e Basilica!',
    maxJobLevel: 70,
    hpFactor: 0.75,
    hpStep: 5,
    spFactor: 8,
    weightBonus: 700,
    baseAspd: { unarmed: 158, mace: 156, rod: 156, dagger: 150, sword: 140, axe: 140, bow: 140 },
    starterWeaponId: 1520,
    maxJobBonuses: { str: 7, agi: 8, vit: 7, int: 13, dex: 8, luk: 2 },
  },
  champion: {
    id: 'champion',
    name: 'Champion',
    role: 'Mestre • Punho de Valhalla',
    description: 'Artista marcial transcendente com Zen (5 esferas instantâneas), Raging Palm Strike, Tiger Knuckle e Chain Crush!',
    maxJobLevel: 70,
    hpFactor: 0.9,
    hpStep: 6.5,
    spFactor: 4.7,
    weightBonus: 700,
    baseAspd: { unarmed: 168, mace: 164, rod: 154, dagger: 152, sword: 144, axe: 140, bow: 140 },
    starterWeaponId: 1803,
    maxJobBonuses: { str: 9, agi: 8, vit: 7, int: 7, dex: 10, luk: 4 },
  },
};

export const FIRST_JOB_CLASSES: RpgJobClass[] = [
  'swordman',
  'archer',
  'mage',
  'thief',
  'merchant',
  'acolyte',
];

export const HIGH_FIRST_JOB_CLASSES: RpgJobClass[] = [
  'high_swordman',
  'high_archer',
  'high_mage',
  'high_thief',
  'high_merchant',
  'high_acolyte',
];

export const SECOND_JOB_CLASSES: RpgJobClass[] = [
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
];

export const TRANS_SECOND_JOB_CLASSES: RpgJobClass[] = [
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

export const HIGH_FIRST_OF_FIRST: Partial<Record<RpgJobClass, RpgJobClass>> = {
  swordman: 'high_swordman',
  archer: 'high_archer',
  mage: 'high_mage',
  thief: 'high_thief',
  merchant: 'high_merchant',
  acolyte: 'high_acolyte',
};

export const FIRST_OF_HIGH_FIRST: Partial<Record<RpgJobClass, RpgJobClass>> = {
  high_swordman: 'swordman',
  high_archer: 'archer',
  high_mage: 'mage',
  high_thief: 'thief',
  high_merchant: 'merchant',
  high_acolyte: 'acolyte',
};

export const TRANS_SECOND_OF_SECOND: Partial<Record<RpgJobClass, RpgJobClass>> = {
  knight: 'lord_knight',
  crusader: 'paladin',
  wizard: 'high_wizard',
  sage: 'professor',
  hunter: 'sniper',
  bard: 'clown',
  dancer: 'gypsy',
  assassin: 'assassin_cross',
  rogue: 'stalker',
  blacksmith: 'whitesmith',
  alchemist: 'creator',
  priest: 'high_priest',
  monk: 'champion',
};

export const SECOND_OF_TRANS_SECOND: Partial<Record<RpgJobClass, RpgJobClass>> = {
  lord_knight: 'knight',
  paladin: 'crusader',
  high_wizard: 'wizard',
  professor: 'sage',
  sniper: 'hunter',
  clown: 'bard',
  gypsy: 'dancer',
  assassin_cross: 'assassin',
  stalker: 'rogue',
  whitesmith: 'blacksmith',
  creator: 'alchemist',
  high_priest: 'priest',
  champion: 'monk',
};

export const FIRST_JOB_OF_SECOND: Partial<Record<RpgJobClass, RpgJobClass>> = {
  knight: 'swordman',
  crusader: 'swordman',
  wizard: 'mage',
  sage: 'mage',
  hunter: 'archer',
  bard: 'archer',
  dancer: 'archer',
  assassin: 'thief',
  rogue: 'thief',
  blacksmith: 'merchant',
  alchemist: 'merchant',
  priest: 'acolyte',
  monk: 'acolyte',
};

export function isTranscendentJob(job: RpgJobClass): boolean {
  return (
    job === 'high_novice' ||
    Boolean(FIRST_OF_HIGH_FIRST[job]) ||
    Boolean(SECOND_OF_TRANS_SECOND[job])
  );
}

export function isTranscendentSecondJob(job: RpgJobClass): boolean {
  return Boolean(SECOND_OF_TRANS_SECOND[job]);
}

export function isNormalSecondJob(job: RpgJobClass): boolean {
  return Boolean(FIRST_JOB_OF_SECOND[job]);
}

export function getBaseSecondJob(job: RpgJobClass): RpgJobClass | null {
  if (SECOND_OF_TRANS_SECOND[job]) return SECOND_OF_TRANS_SECOND[job]!;
  if (FIRST_JOB_OF_SECOND[job]) return job;
  return null;
}

export function getBaseFirstJob(job: RpgJobClass): RpgJobClass {
  if (job === 'high_novice') return 'novice';
  if (FIRST_OF_HIGH_FIRST[job]) return FIRST_OF_HIGH_FIRST[job]!;
  const baseSecond = SECOND_OF_TRANS_SECOND[job];
  if (baseSecond) return FIRST_JOB_OF_SECOND[baseSecond] ?? job;
  return FIRST_JOB_OF_SECOND[job] ?? job;
}

export function getTransSecondFromSecond(secondJob: RpgJobClass): RpgJobClass | null {
  return TRANS_SECOND_OF_SECOND[secondJob] ?? null;
}

export function getHighFirstFromFirst(firstJob: RpgJobClass): RpgJobClass | null {
  return HIGH_FIRST_OF_FIRST[firstJob] ?? null;
}

export function getSecondJobOptions(
  firstJob: RpgJobClass,
  gender: Gender,
  rebirthFromJob?: RpgJobClass
): RpgJobClass[] {
  // High 1st Class advances to the exact Transcendent 2nd Class matching rebirthFromJob (official RO rule!)
  if (FIRST_OF_HIGH_FIRST[firstJob]) {
    if (rebirthFromJob && TRANS_SECOND_OF_SECOND[rebirthFromJob]) {
      return [TRANS_SECOND_OF_SECOND[rebirthFromJob]!];
    }
    const baseFirst = FIRST_OF_HIGH_FIRST[firstJob]!;
    return getSecondJobOptions(baseFirst, gender)
      .map((j) => TRANS_SECOND_OF_SECOND[j])
      .filter((j): j is RpgJobClass => Boolean(j));
  }
  switch (firstJob) {
    case 'swordman':
      return ['knight', 'crusader'];
    case 'mage':
      return ['wizard', 'sage'];
    case 'archer':
      return gender === 'male' ? ['hunter', 'bard'] : ['hunter', 'dancer'];
    case 'thief':
      return ['assassin', 'rogue'];
    case 'merchant':
      return ['blacksmith', 'alchemist'];
    case 'acolyte':
      return ['priest', 'monk'];
    default:
      return [];
  }
}

export function getFirstJobOptions(job: RpgJobClass, rebirthFromJob?: RpgJobClass): RpgJobClass[] {
  if (job === 'high_novice') {
    if (rebirthFromJob) {
      const baseFirst = getBaseFirstJob(rebirthFromJob);
      const highFirst = HIGH_FIRST_OF_FIRST[baseFirst];
      if (highFirst) return [highFirst];
    }
    return HIGH_FIRST_JOB_CLASSES;
  }
  return FIRST_JOB_CLASSES;
}

// Authentic Pre-Renewal Elemental Damage Table (%) — Attack Element -> Defender Element (Level 1..4)
const ELEMENT_TABLE_LV1: Record<RoElement, Partial<Record<RoElement, number>>> = {
  neutral: { ghost: 25 },
  water: { water: 25, earth: 100, fire: 150, wind: 90 },
  earth: { water: 100, earth: 100, fire: 90, wind: 150, poison: 125 },
  fire: { water: 50, earth: 150, fire: 25, wind: 100, undead: 125 },
  wind: { water: 175, earth: 50, fire: 100, wind: 25 },
  poison: { earth: 125, fire: 125, wind: 125, poison: 0, holy: 75, shadow: 50, undead: 50 },
  holy: { holy: 0, shadow: 125, undead: 150 },
  shadow: { holy: 125, shadow: 0, undead: 0 },
  ghost: { neutral: 25, ghost: 125 },
  undead: { fire: 100, holy: 100, undead: 0 },
};

export function getPreRenewalElementMult(
  atkEl: RoElement,
  defEl: RoElement,
  defLevel: 1 | 2 | 3 | 4
): number {
  const base = ELEMENT_TABLE_LV1[atkEl]?.[defEl] ?? 100;
  if (defLevel === 1 || base === 100) return base / 100;
  // Scale advantage/resistance slightly with element level (e.g. Water 1 Wind = 175%)
  if (base > 100) return Math.min(200, base + (defLevel - 1) * 15) / 100;
  return Math.max(0, base - (defLevel - 1) * 15) / 100;
}

export function getWeaponSizePenalty(weapon: string, size: 'Small' | 'Medium' | 'Large'): number {
  const table: Record<string, [number, number, number]> = {
    unarmed: [1.0, 1.0, 1.0],
    dagger: [1.0, 0.75, 0.5],
    sword: [0.75, 1.0, 0.75],
    mace: [0.75, 1.0, 1.0],
    bow: [1.0, 1.0, 0.75],
    rod: [1.0, 1.0, 1.0],
    axe: [0.5, 0.75, 1.0],
  };
  const row = table[weapon] ?? [1.0, 1.0, 1.0];
  return size === 'Small' ? row[0] : size === 'Medium' ? row[1] : row[2];
}

// ==================== AUTHENTIC PRE-RENEWAL ITEM DATABASE ====================

const PNG_ITEM_ICON_IDS = new Set([
  518, 523, 526, 607, 608, 616, 718, 719, 721, 722, 723, 939, 950, 951, 956, 960,
  961, 962, 963, 964, 965, 966, 967, 991, 992, 994, 995, 996, 997, 1016, 1023,
  1024, 1027, 1050, 1051, 1052, 1053, 1054, 1123, 1163, 1220, 1226, 1251, 1253,
  1256, 1355, 1360, 1407, 1410, 1460, 1517, 1520, 1550, 1551, 1611, 1616, 1718,
  1801, 1803, 1807, 1901, 1905, 1950, 1954, 2202, 2213, 2214, 2234, 2236, 2256,
  2258, 2264, 2280, 2281, 2285, 2286, 5002, 5013, 5022, 5035, 5058, 5094, 5171,
]);
const icon = (id: number) =>
  PNG_ITEM_ICON_IDS.has(id)
    ? `./src/assets/items/item_${id}.png`
    : `./src/assets/items/item_${id}.gif`;

export const ITEMS_DB: Record<number, ItemDef> = {
  // Weapons
  1201: {
    id: 1201,
    name: 'Knife [3]',
    category: 'equip',
    icon: icon(1201),
    weight: 40,
    buyPrice: 50,
    sellPrice: 25,
    equipSlot: 'weapon',
    weaponType: 'dagger',
    weaponLevel: 1,
    atk: 17,
    slots: 3,
    reqLevel: 1,
    allowedJobs: ['novice', 'swordman', 'mage', 'archer', 'merchant', 'thief'],
    description: 'A simple, lightweight iron knife issued to beginning adventurers.',
  },
  1202: {
    id: 1202,
    name: 'Knife [4]',
    category: 'equip',
    icon: icon(1202),
    weight: 40,
    sellPrice: 25,
    equipSlot: 'weapon',
    weaponType: 'dagger',
    weaponLevel: 1,
    atk: 17,
    slots: 4,
    reqLevel: 1,
    allowedJobs: ['novice', 'swordman', 'mage', 'archer', 'merchant', 'thief'],
    description: 'A rare 4-slotted Knife dropped by Porings.',
  },
  1204: {
    id: 1204,
    name: 'Cutter [3]',
    category: 'equip',
    icon: icon(1204),
    weight: 50,
    buyPrice: 1250,
    sellPrice: 625,
    equipSlot: 'weapon',
    weaponType: 'dagger',
    weaponLevel: 1,
    atk: 30,
    slots: 3,
    reqLevel: 1,
    allowedJobs: ['novice', 'swordman', 'mage', 'archer', 'merchant', 'thief'],
    description: 'A razor-sharp iron dagger sold in Prontera Weapon Shop.',
  },
  1207: {
    id: 1207,
    name: 'Main Gauche [3]',
    category: 'equip',
    icon: icon(1207),
    weight: 60,
    buyPrice: 2400,
    sellPrice: 1200,
    equipSlot: 'weapon',
    weaponType: 'dagger',
    weaponLevel: 1,
    atk: 43,
    slots: 3,
    reqLevel: 1,
    allowedJobs: ['novice', 'swordman', 'mage', 'archer', 'merchant', 'thief'],
    description: 'A crisp parrying dagger favored by agile Thieves.',
  },
  1101: {
    id: 1101,
    name: 'Sword [3]',
    category: 'equip',
    icon: icon(1101),
    weight: 50,
    buyPrice: 100,
    sellPrice: 50,
    equipSlot: 'weapon',
    weaponType: 'sword',
    weaponLevel: 1,
    atk: 25,
    slots: 3,
    reqLevel: 2,
    allowedJobs: ['novice', 'swordman', 'merchant', 'thief'],
    description: 'A balanced one-handed iron sword.',
  },
  1104: {
    id: 1104,
    name: 'Falchion [3]',
    category: 'equip',
    icon: icon(1104),
    weight: 60,
    buyPrice: 1500,
    sellPrice: 750,
    equipSlot: 'weapon',
    weaponType: 'sword',
    weaponLevel: 1,
    atk: 39,
    slots: 3,
    reqLevel: 2,
    allowedJobs: ['novice', 'swordman', 'merchant', 'thief'],
    description: 'A broad single-edged sword forged for Prontera knights-in-training.',
  },
  1107: {
    id: 1107,
    name: 'Blade [3]',
    category: 'equip',
    icon: icon(1107),
    weight: 70,
    buyPrice: 2900,
    sellPrice: 1450,
    equipSlot: 'weapon',
    weaponType: 'sword',
    weaponLevel: 1,
    atk: 53,
    slots: 3,
    reqLevel: 2,
    allowedJobs: ['novice', 'swordman', 'merchant', 'thief'],
    description: 'A finely tempered steel blade with high melee attack.',
  },
  1701: {
    id: 1701,
    name: 'Bow [3]',
    category: 'equip',
    icon: icon(1701),
    weight: 50,
    buyPrice: 1000,
    sellPrice: 500,
    equipSlot: 'weapon',
    weaponType: 'bow',
    twoHanded: true,
    weaponLevel: 1,
    atk: 15,
    slots: 3,
    reqLevel: 4,
    allowedJobs: ['archer', 'thief'],
    description: 'A sturdy wooden hunting bow with long reach.',
  },
  1704: {
    id: 1704,
    name: 'Composite Bow [3]',
    category: 'equip',
    icon: icon(1704),
    weight: 60,
    buyPrice: 2500,
    sellPrice: 1250,
    equipSlot: 'weapon',
    weaponType: 'bow',
    twoHanded: true,
    weaponLevel: 1,
    atk: 29,
    slots: 3,
    reqLevel: 4,
    allowedJobs: ['archer', 'thief'],
    description: 'A laminated composite bow offering superior tension and power.',
  },
  1601: {
    id: 1601,
    name: 'Rod [3]',
    category: 'equip',
    icon: icon(1601),
    weight: 40,
    buyPrice: 50,
    sellPrice: 25,
    equipSlot: 'weapon',
    weaponType: 'rod',
    weaponLevel: 1,
    atk: 15,
    matkBonusPct: 15,
    slots: 3,
    reqLevel: 1,
    allowedJobs: ['novice', 'mage', 'acolyte'],
    description: 'An apprentice staff that amplifies MATK by +15%.',
  },
  1604: {
    id: 1604,
    name: 'Wand [2]',
    category: 'equip',
    icon: icon(1604),
    weight: 40,
    buyPrice: 2500,
    sellPrice: 1250,
    equipSlot: 'weapon',
    weaponType: 'rod',
    weaponLevel: 2,
    atk: 25,
    matkBonusPct: 15,
    bonusStats: { int: 1 },
    slots: 2,
    reqLevel: 12,
    allowedJobs: ['mage', 'acolyte'],
    description: 'An enchanted caster wand. MATK +15%, INT +1.',
  },
  1301: {
    id: 1301,
    name: 'Axe [3]',
    category: 'equip',
    icon: icon(1301),
    weight: 80,
    buyPrice: 500,
    sellPrice: 250,
    equipSlot: 'weapon',
    weaponType: 'axe',
    weaponLevel: 1,
    atk: 38,
    slots: 3,
    reqLevel: 3,
    allowedJobs: ['novice', 'swordman', 'merchant'],
    description: 'A heavy iron-headed felling axe.',
  },
  1501: {
    id: 1501,
    name: 'Club [3]',
    category: 'equip',
    icon: icon(1501),
    weight: 70,
    buyPrice: 120,
    sellPrice: 60,
    equipSlot: 'weapon',
    weaponType: 'mace',
    weaponLevel: 1,
    atk: 23,
    slots: 3,
    reqLevel: 2,
    allowedJobs: ['novice', 'swordman', 'merchant', 'acolyte'],
    description: 'A solid oak club dropped by Fabres.',
  },
  1502: {
    id: 1502,
    name: 'Club [4]',
    category: 'equip',
    icon: icon(1502),
    weight: 70,
    sellPrice: 60,
    equipSlot: 'weapon',
    weaponType: 'mace',
    weaponLevel: 1,
    atk: 23,
    slots: 4,
    reqLevel: 2,
    allowedJobs: ['novice', 'swordman', 'merchant', 'acolyte'],
    description: 'A rare 4-slotted oak club.',
  },
  1504: {
    id: 1504,
    name: 'Mace [3]',
    category: 'equip',
    icon: icon(1504),
    weight: 80,
    buyPrice: 1600,
    sellPrice: 800,
    equipSlot: 'weapon',
    weaponType: 'mace',
    weaponLevel: 1,
    atk: 37,
    slots: 3,
    reqLevel: 2,
    allowedJobs: ['novice', 'swordman', 'merchant', 'acolyte'],
    description: 'A blessed iron mace favored by Prontera Acolytes.',
  },
  1516: {
    id: 1516,
    name: 'Black Ladle',
    category: 'equip',
    icon: icon(1516),
    weight: 70,
    sellPrice: 500,
    equipSlot: 'weapon',
    weaponType: 'mace',
    weaponLevel: 2,
    atk: 55,
    slots: 0,
    reqLevel: 12,
    allowedJobs: ['novice', 'swordman', 'merchant', 'acolyte'],
    description: 'A surprisingly heavy blackened iron ladle dropped by Thief Bug Eggs.',
  },
  // Armor, Shields & Headgear
  2301: {
    id: 2301,
    name: 'Cotton Shirt',
    category: 'equip',
    icon: icon(2301),
    weight: 10,
    buyPrice: 10,
    sellPrice: 5,
    equipSlot: 'armor',
    def: 1,
    slots: 0,
    reqLevel: 1,
    description: 'A light woven cotton shirt worn by Novices.',
  },
  2302: {
    id: 2302,
    name: 'Cotton Shirt [1]',
    category: 'equip',
    icon: icon(2302),
    weight: 10,
    sellPrice: 5,
    equipSlot: 'armor',
    def: 1,
    slots: 1,
    reqLevel: 1,
    description: 'A slotted cotton shirt ready for a Pupa Card.',
  },
  2101: {
    id: 2101,
    name: 'Guard',
    category: 'equip',
    icon: icon(2101),
    weight: 30,
    buyPrice: 500,
    sellPrice: 250,
    equipSlot: 'shield',
    def: 3,
    slots: 0,
    reqLevel: 1,
    description: 'A light leather buckler usable by all classes.',
  },
  2102: {
    id: 2102,
    name: 'Guard [1]',
    category: 'equip',
    icon: icon(2102),
    weight: 30,
    sellPrice: 250,
    equipSlot: 'shield',
    def: 3,
    slots: 1,
    reqLevel: 1,
    description: 'A rare slotted Guard dropped by Pupas. DEF +3.',
  },
  2103: {
    id: 2103,
    name: 'Buckler',
    category: 'equip',
    icon: icon(2103),
    weight: 60,
    buyPrice: 14000,
    sellPrice: 7000,
    equipSlot: 'shield',
    def: 4,
    slots: 0,
    reqLevel: 1,
    allowedJobs: ['swordman', 'archer', 'merchant', 'thief', 'acolyte'],
    description: 'A reinforced round shield providing reliable physical defense. DEF +4.',
  },
  2303: {
    id: 2303,
    name: 'Jacket',
    category: 'equip',
    icon: icon(2303),
    weight: 20,
    buyPrice: 200,
    sellPrice: 100,
    equipSlot: 'armor',
    def: 2,
    slots: 0,
    reqLevel: 1,
    description: 'A sturdy leather-trimmed traveler jacket. DEF +2.',
  },
  2304: {
    id: 2304,
    name: 'Jacket [1]',
    category: 'equip',
    icon: icon(2304),
    weight: 20,
    sellPrice: 100,
    equipSlot: 'armor',
    def: 2,
    slots: 1,
    reqLevel: 1,
    description: 'A slotted leather-trimmed jacket dropped by Thief Bugs. DEF +2.',
  },
  2305: {
    id: 2305,
    name: "Adventurer's Suit",
    category: 'equip',
    icon: icon(2305),
    weight: 30,
    buyPrice: 1000,
    sellPrice: 500,
    equipSlot: 'armor',
    def: 3,
    slots: 0,
    reqLevel: 1,
    description: 'Standard Rune-Midgarts field armor tailored for all classes. DEF +3.',
  },
  2307: {
    id: 2307,
    name: 'Mantle',
    category: 'equip',
    icon: icon(2307),
    weight: 60,
    buyPrice: 10000,
    sellPrice: 5000,
    equipSlot: 'armor',
    def: 4,
    slots: 0,
    reqLevel: 1,
    allowedJobs: ['swordman', 'archer', 'merchant', 'thief', 'acolyte'],
    description: 'A thick protective cloak-coat crafted by Prontera armorers. DEF +4.',
  },
  2501: {
    id: 2501,
    name: 'Hood',
    category: 'equip',
    icon: icon(2501),
    weight: 20,
    buyPrice: 1000,
    sellPrice: 500,
    equipSlot: 'garment',
    def: 1,
    slots: 0,
    reqLevel: 1,
    description: 'A lightweight cloth hood worn over the shoulders. DEF +1.',
  },
  2503: {
    id: 2503,
    name: 'Muffler',
    category: 'equip',
    icon: icon(2503),
    weight: 40,
    buyPrice: 5000,
    sellPrice: 2500,
    equipSlot: 'garment',
    def: 2,
    slots: 0,
    reqLevel: 1,
    allowedJobs: ['swordman', 'mage', 'archer', 'merchant', 'thief', 'acolyte'],
    description: 'A thick woven muffler offering solid garment defense. DEF +2.',
  },
  2401: {
    id: 2401,
    name: 'Sandals',
    category: 'equip',
    icon: icon(2401),
    weight: 20,
    buyPrice: 400,
    sellPrice: 200,
    equipSlot: 'footgear',
    def: 1,
    slots: 0,
    reqLevel: 1,
    description: 'Simple leather travel sandals for novice adventurers. DEF +1.',
  },
  2403: {
    id: 2403,
    name: 'Shoes',
    category: 'equip',
    icon: icon(2403),
    weight: 40,
    buyPrice: 3500,
    sellPrice: 1750,
    equipSlot: 'footgear',
    def: 2,
    slots: 0,
    reqLevel: 1,
    allowedJobs: ['swordman', 'mage', 'archer', 'merchant', 'thief', 'acolyte'],
    description: 'Durable leather shoes built for long journeys across Midgard. DEF +2.',
  },
  2226: {
    id: 2226,
    name: 'Cap',
    category: 'equip',
    icon: icon(2226),
    weight: 40,
    buyPrice: 12000,
    sellPrice: 6000,
    equipSlot: 'headTop',
    def: 4,
    slots: 0,
    reqLevel: 1,
    allowedJobs: ['swordman', 'archer', 'merchant', 'thief', 'acolyte'],
    description: 'A classic reinforced leather cap offering high headgear defense. DEF +4.',
  },
  2262: {
    id: 2262,
    name: 'Clown Nose',
    category: 'equip',
    icon: icon(2262),
    weight: 10,
    sellPrice: 10,
    equipSlot: 'headLow',
    def: 0,
    reqLevel: 1,
    bonusStats: { luk: 1 },
    description: 'A bright red nose dropped by Lunatics. Lower Headgear. LUK +1.',
  },
  2270: {
    id: 2270,
    name: 'Romantic Leaf',
    category: 'equip',
    icon: icon(2270),
    weight: 10,
    sellPrice: 10,
    equipSlot: 'headLow',
    def: 0,
    reqLevel: 1,
    bonusStats: { luk: 1, agi: 1 },
    description: 'A rare delicate leaf held in the mouth, dropped by wild Plants. Lower Headgear. AGI +1, LUK +1.',
  },
  // Consumables (authentic Pre-Renewal healing ranges & Prontera Tool Dealer stock)
  501: {
    id: 501,
    name: 'Red Potion',
    category: 'usable',
    icon: icon(501),
    weight: 7,
    buyPrice: 50,
    sellPrice: 25,
    healHpMin: 45,
    healHpMax: 65,
    description: 'A potion made from ground Red Herbs. Restores 45~65 HP.',
  },
  502: {
    id: 502,
    name: 'Orange Potion',
    category: 'usable',
    icon: icon(502),
    weight: 10,
    buyPrice: 200,
    sellPrice: 100,
    healHpMin: 105,
    healHpMax: 145,
    description: 'A concentrated potion restoring 105~145 HP.',
  },
  503: {
    id: 503,
    name: 'Yellow Potion',
    category: 'usable',
    icon: icon(503),
    weight: 13,
    buyPrice: 550,
    sellPrice: 275,
    healHpMin: 175,
    healHpMax: 235,
    description: 'A potent golden potion restoring 175~235 HP.',
  },
  504: {
    id: 504,
    name: 'White Potion',
    category: 'usable',
    icon: icon(504),
    weight: 15,
    buyPrice: 1200,
    sellPrice: 600,
    healHpMin: 325,
    healHpMax: 405,
    description: 'A high-grade curative elixir restoring 325~405 HP.',
  },
  505: {
    id: 505,
    name: 'Blue Potion',
    category: 'usable',
    icon: icon(505),
    weight: 15,
    buyPrice: 5000,
    sellPrice: 2500,
    healSpMin: 40,
    healSpMax: 60,
    description: 'A rare sapphire potion that restores 40~60 SP.',
  },
  506: {
    id: 506,
    name: 'Green Potion',
    category: 'usable',
    icon: icon(506),
    weight: 7,
    buyPrice: 40,
    sellPrice: 20,
    healHpMin: 15,
    healHpMax: 25,
    description: 'Antidote potion that cures Poison and restores 15~25 HP.',
  },
  601: {
    id: 601,
    name: 'Fly Wing',
    category: 'usable',
    icon: icon(601),
    weight: 5,
    buyPrice: 60,
    sellPrice: 30,
    healHpMin: 10,
    healHpMax: 15,
    description: 'A mystical wing used by adventurers to warp across fields.',
  },
  602: {
    id: 602,
    name: 'Butterfly Wing',
    category: 'usable',
    icon: icon(602),
    weight: 5,
    buyPrice: 300,
    sellPrice: 150,
    description: 'Instantly teleports your party back to your Kafra Save Point!',
  },
  507: {
    id: 507,
    name: 'Red Herb',
    category: 'usable',
    icon: icon(507),
    weight: 3,
    sellPrice: 9,
    healHpMin: 18,
    healHpMax: 28,
    description: 'A medicinal crimson herb. Restores 18~28 HP.',
  },
  511: {
    id: 511,
    name: 'Green Herb',
    category: 'usable',
    icon: icon(511),
    weight: 3,
    sellPrice: 5,
    healHpMin: 8,
    healHpMax: 15,
    description: 'An aromatic herb that cures Poison and restores 8~15 HP.',
  },
  512: {
    id: 512,
    name: 'Apple',
    category: 'usable',
    icon: icon(512),
    weight: 2,
    sellPrice: 7,
    healHpMin: 16,
    healHpMax: 22,
    description: 'A crisp Rune-Midgarts apple. Restores 16~22 HP.',
  },
  515: {
    id: 515,
    name: 'Carrot',
    category: 'usable',
    icon: icon(515),
    weight: 2,
    sellPrice: 7,
    healHpMin: 18,
    healHpMax: 24,
    description: 'A fresh orange carrot loved by Lunatics. Restores 18~24 HP.',
  },
  619: {
    id: 619,
    name: 'Unripe Apple',
    category: 'usable',
    icon: icon(619),
    weight: 5,
    sellPrice: 100,
    healHpMin: 10,
    healHpMax: 15,
    healSpMin: 5,
    healSpMax: 10,
    description: 'A tart green apple used to tame Porings. Restores small HP/SP.',
  },
  622: {
    id: 622,
    name: 'Rainbow Carrot',
    category: 'usable',
    icon: icon(622),
    weight: 5,
    sellPrice: 150,
    healHpMin: 20,
    healHpMax: 30,
    healSpMin: 10,
    healSpMax: 18,
    description: 'A shimmering carrot used to tame Lunatics. Restores HP & SP.',
  },
  510: {
    id: 510,
    name: 'Blue Herb',
    category: 'usable',
    icon: icon(510),
    weight: 7,
    sellPrice: 30,
    healSpMin: 15,
    healSpMax: 30,
    description: 'A prized blue medicinal herb from Blue Plants. Restores 15~30 SP.',
  },
  514: {
    id: 514,
    name: 'Grape',
    category: 'usable',
    icon: icon(514),
    weight: 2,
    sellPrice: 100,
    healSpMin: 10,
    healSpMax: 15,
    description: 'Sweet Rune-Midgarts grapes that replenish 10~15 SP.',
  },
  521: {
    id: 521,
    name: 'Aloe Leaflet',
    category: 'usable',
    icon: icon(521),
    weight: 2,
    sellPrice: 75,
    healHpMin: 325,
    healHpMax: 405,
    description: 'A soothing aloe leaf that restores 325~405 HP.',
  },
  522: {
    id: 522,
    name: 'Mastela Fruit',
    category: 'usable',
    icon: icon(522),
    weight: 3,
    sellPrice: 4250,
    healHpMin: 400,
    healHpMax: 600,
    description: 'A legendary golden fruit that restores 400~600 HP.',
  },
  704: {
    id: 704,
    name: 'Aloe',
    category: 'usable',
    icon: icon(704),
    weight: 10,
    sellPrice: 250,
    healHpMin: 30,
    healHpMax: 50,
    description: 'Wild medicinal aloe plant. Restores 30~50 HP.',
  },
  1402: {
    id: 1402,
    name: 'Javelin [4]',
    category: 'equip',
    icon: icon(1402),
    weight: 70,
    sellPrice: 75,
    equipSlot: 'weapon',
    weaponType: 'sword',
    weaponLevel: 1,
    atk: 28,
    slots: 4,
    reqLevel: 4,
    allowedJobs: ['swordman'],
    description: 'A light throwing spear dropped by Rockers. 4 card slots.',
  },
  1602: {
    id: 1602,
    name: 'Rod [4]',
    category: 'equip',
    icon: icon(1602),
    weight: 40,
    sellPrice: 25,
    equipSlot: 'weapon',
    weaponType: 'rod',
    weaponLevel: 1,
    atk: 15,
    matkBonusPct: 15,
    slots: 4,
    reqLevel: 1,
    allowedJobs: ['novice', 'mage', 'acolyte'],
    description: 'A rare 4-slotted Rod dropped by Drops. MATK +15%.',
  },
  2269: {
    id: 2269,
    name: 'Romantic Flower',
    category: 'equip',
    icon: icon(2269),
    weight: 10,
    sellPrice: 10,
    equipSlot: 'headLow',
    def: 0,
    reqLevel: 1,
    bonusStats: { luk: 1, int: 1 },
    description: 'A charming crimson blossom held in the mouth, dropped by Yellow Plants. Lower Headgear. INT +1, LUK +1.',
  },
  2298: {
    id: 2298,
    name: 'Green Feeler',
    category: 'equip',
    icon: icon(2298),
    weight: 10,
    sellPrice: 10,
    equipSlot: 'headTop',
    def: 2,
    reqLevel: 1,
    bonusStats: { agi: 1 },
    description: 'Playful grasshopper antennae dropped by Rockers. DEF +2, AGI +1.',
  },
  2306: {
    id: 2306,
    name: "Adventurer's Suit [1]",
    category: 'equip',
    icon: icon(2306),
    weight: 30,
    sellPrice: 500,
    equipSlot: 'armor',
    def: 3,
    slots: 1,
    reqLevel: 1,
    description: 'A rare slotted Adventurer Suit dropped by Baby Desert Wolves. DEF +3.',
  },
  508: {
    id: 508,
    name: 'Yellow Herb',
    category: 'usable',
    icon: icon(508),
    weight: 5,
    sellPrice: 20,
    healHpMin: 38,
    healHpMax: 58,
    description: 'A bitter golden herb harvested from Yellow Plants. Restores 38~58 HP.',
  },
  517: {
    id: 517,
    name: 'Meat',
    category: 'usable',
    icon: icon(517),
    weight: 15,
    buyPrice: 50,
    sellPrice: 25,
    healHpMin: 70,
    healHpMax: 100,
    description: 'Hearty roasted meat. Restores 70~100 HP.',
  },
  519: {
    id: 519,
    name: 'Milk',
    category: 'usable',
    icon: icon(519),
    weight: 3,
    sellPrice: 12,
    healHpMin: 27,
    healHpMax: 37,
    description: 'Fresh milk from Rune-Midgarts farms. Restores 27~37 HP.',
  },
  520: {
    id: 520,
    name: 'Hinalle Leaflet',
    category: 'usable',
    icon: icon(520),
    weight: 1,
    sellPrice: 75,
    healHpMin: 175,
    healHpMax: 235,
    description: 'A medicinal Hinalle leaf that restores 175~235 HP.',
  },
  582: {
    id: 582,
    name: 'Orange',
    category: 'usable',
    icon: icon(582),
    weight: 2,
    sellPrice: 15,
    healHpMin: 25,
    healHpMax: 40,
    description: 'A sweet Sograt oasis orange. Restores 25~40 HP.',
  },
  620: {
    id: 620,
    name: 'Orange Juice',
    category: 'usable',
    icon: icon(620),
    weight: 4,
    sellPrice: 100,
    healHpMin: 25,
    healHpMax: 35,
    healSpMin: 10,
    healSpMax: 15,
    description: 'Sweet pressed juice used to tame Drops. Restores HP & SP.',
  },
  645: {
    id: 645,
    name: 'Concentration Potion',
    category: 'usable',
    icon: icon(645),
    weight: 10,
    buyPrice: 800,
    sellPrice: 400,
    aspdBonusPct: 10,
    buffDurationSec: 1800,
    description: 'Poção da Concentração: aumenta temporariamente a Velocidade de Ataque (ASPD +10%) por 30 minutos.',
  },
  703: {
    id: 703,
    name: 'Hinalle',
    category: 'usable',
    icon: icon(703),
    weight: 10,
    sellPrice: 250,
    healHpMin: 35,
    healHpMax: 55,
    description: 'A fragrant Hinalle flower with restorative properties.',
  },
  // Etc / Loot
  705: { id: 705, name: 'Clover', category: 'etc', icon: icon(705), weight: 1, sellPrice: 5, description: 'A three-leafed wild clover from Prontera Fields.' },
  711: { id: 711, name: 'Shoot', category: 'etc', icon: icon(711), weight: 1, sellPrice: 8, description: 'A freshly sprouted wild plant shoot.' },
  712: { id: 712, name: 'Flower', category: 'etc', icon: icon(712), weight: 1, sellPrice: 1, description: 'A fragrant wildflower picked from Prontera fields.' },
  713: { id: 713, name: 'Empty Bottle', category: 'etc', icon: icon(713), weight: 2, sellPrice: 3, description: 'An empty glass bottle often swallowed by Porings.' },
  715: { id: 715, name: 'Yellow Gemstone', category: 'etc', icon: icon(715), weight: 3, sellPrice: 300, description: 'A radiant amber gemstone used in arcane spells.' },
  716: { id: 716, name: 'Red Gemstone', category: 'etc', icon: icon(716), weight: 3, sellPrice: 300, description: 'A crimson catalyst crystal valued by mages and priests.' },
  720: { id: 720, name: 'Aquamarine', category: 'etc', icon: icon(720), weight: 10, buyPrice: 6000, sellPrice: 3000, description: 'Gema azul-água brilhante. Catalisador consumido (1×) a cada conjuração de Water Ball do Bruxo.' },
  752: { id: 752, name: 'Rocker Doll', category: 'etc', icon: icon(752), weight: 10, sellPrice: 2000, description: 'A cute stuffed grasshopper doll with a tiny violin.' },
  905: { id: 905, name: 'Stem', category: 'etc', icon: icon(905), weight: 1, sellPrice: 18, description: 'A sturdy fibrous stem harvested from wild plants.' },
  906: { id: 906, name: 'Pointed Scale', category: 'etc', icon: icon(906), weight: 1, sellPrice: 15, description: 'A tough pointed plant scale.' },
  909: { id: 909, name: 'Jellopy', category: 'etc', icon: icon(909), weight: 1, sellPrice: 3, description: 'A tiny crystal formed by Poring gel.' },
  910: { id: 910, name: 'Garlet', category: 'etc', icon: icon(910), weight: 1, sellPrice: 20, description: 'A translucent crystal dropped by Poporings.' },
  914: { id: 914, name: 'Fluff', category: 'etc', icon: icon(914), weight: 1, sellPrice: 4, description: 'Soft, downy fluff shed by Fabres.' },
  915: { id: 915, name: 'Chrysalis', category: 'etc', icon: icon(915), weight: 1, sellPrice: 4, description: 'Tough silk casing from a Pupa or Thief Bug Egg.' },
  916: { id: 916, name: 'Feather of Birds', category: 'etc', icon: icon(916), weight: 1, sellPrice: 5, description: 'A bright plumage feather shed by Pickies.' },
  919: { id: 919, name: 'Animal Skin', category: 'etc', icon: icon(919), weight: 1, sellPrice: 18, description: 'Soft desert wolf pelt.' },
  921: { id: 921, name: 'Mushroom Spore', category: 'etc', icon: icon(921), weight: 1, sellPrice: 18, description: 'Fine spores harvested from wild mushrooms.' },
  935: { id: 935, name: 'Shell', category: 'etc', icon: icon(935), weight: 1, sellPrice: 7, description: 'A sturdy insect shell fragment.' },
  938: { id: 938, name: 'Sticky Mucus', category: 'etc', icon: icon(938), weight: 1, sellPrice: 35, description: 'Thick viscous slime.' },
  940: { id: 940, name: "Grasshopper's Leg", category: 'etc', icon: icon(940), weight: 1, sellPrice: 18, description: 'A springy leg dropped by Rockers.' },
  949: { id: 949, name: 'Feather', category: 'etc', icon: icon(949), weight: 1, sellPrice: 10, description: 'A soft fluffy feather.' },
  955: { id: 955, name: 'Worm Peeling', category: 'etc', icon: icon(955), weight: 1, sellPrice: 26, description: 'Shed chitin skin from a Prontera Thief Bug.' },
  970: { id: 970, name: 'Alcohol', category: 'etc', icon: icon(970), weight: 3, sellPrice: 200, description: 'Distilled alchemical spirit.' },
  971: { id: 971, name: 'Detrimindexta', category: 'etc', icon: icon(971), weight: 3, sellPrice: 300, description: 'Rare reagent dropped by Black Mushrooms.' },
  991: { id: 991, name: 'Crystal Blue', category: 'etc', icon: icon(991), weight: 5, sellPrice: 500, description: 'Elemental water crystal.' },
  1002: { id: 1002, name: 'Iron Ore', category: 'etc', icon: icon(1002), weight: 15, sellPrice: 25, description: 'Unrefined iron ore.' },
  1010: { id: 1010, name: 'Phracon', category: 'etc', icon: icon(1010), weight: 20, buyPrice: 200, sellPrice: 100, description: 'Minério utilizado para refinar armas de Nível 1.' },
  7033: { id: 7033, name: 'Poison Spore', category: 'etc', icon: icon(7033), weight: 1, sellPrice: 52, description: 'Toxic purple spores from Black Mushrooms.' },
  // Cards
  4001: { id: 4001, name: 'Poring Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'LUK +2, Perfect Dodge +1. Compound on: Armor.' },
  4002: { id: 4002, name: 'Fabre Card', category: 'card', icon: icon(4002), weight: 1, sellPrice: 10, description: 'VIT +1, MaxHP +100. Compound on: Weapon.' },
  4003: { id: 4003, name: 'Pupa Card', category: 'card', icon: icon(4003), weight: 1, sellPrice: 10, description: 'MaxHP +700. Compound on: Armor.' },
  4004: { id: 4004, name: 'Drops Card', category: 'card', icon: icon(4004), weight: 1, sellPrice: 10, description: 'DEX +1, HIT +3. Compound on: Weapon.' },
  4006: { id: 4006, name: 'Lunatic Card', category: 'card', icon: icon(4006), weight: 1, sellPrice: 10, description: 'LUK +1, CRIT +1, Perfect Dodge +1. Compound on: Weapon.' },
  4007: { id: 4007, name: 'Peco Peco Egg Card', category: 'card', icon: icon(4007), weight: 1, sellPrice: 10, description: '+20% damage against Formless monsters. Compound on: Weapon.' },
  4008: { id: 4008, name: 'Picky Card', category: 'card', icon: icon(4008), weight: 1, sellPrice: 10, description: 'STR +1, ATK +10. Compound on: Armor.' },
  4011: { id: 4011, name: 'Thief Bug Card', category: 'card', icon: icon(4011), weight: 1, sellPrice: 10, description: 'AGI +1. Compound on: Armor.' },
  4012: { id: 4012, name: 'Thief Bug Egg Card', category: 'card', icon: icon(4012), weight: 1, sellPrice: 10, description: 'MaxHP +400. Compound on: Shield.' },
  4013: { id: 4013, name: 'Andre Egg Card', category: 'card', icon: icon(4013), weight: 1, sellPrice: 10, description: 'MaxHP +5%. Compound on: Shield.' },
  4021: { id: 4021, name: 'Rocker Card', category: 'card', icon: icon(4021), weight: 1, sellPrice: 10, description: 'DEX +1, ATK +5. Compound on: Armor.' },
  4023: { id: 4023, name: 'Baby Desert Wolf Card', category: 'card', icon: icon(4023), weight: 1, sellPrice: 10, description: 'INT +1. Compound on: Armor.' },
  4033: { id: 4033, name: 'Poporing Card', category: 'card', icon: icon(4033), weight: 1, sellPrice: 10, description: 'Enables Detoxify Lv 1. Compound on: Accessory.' },
  4211: { id: 4211, name: 'Vocal Card', category: 'card', icon: icon(4211), weight: 1, sellPrice: 10, description: 'MDEF +3, FLEE +18 when paired with Rocker Card. Compound on: Garment.' },
  // Arrows (Authentic Pre-Renewal Ammunition — required for Bows!)
  1750: {
    id: 1750,
    name: 'Arrow',
    category: 'equip',
    icon: icon(1750),
    weight: 0.1,
    buyPrice: 1,
    sellPrice: 0,
    equipSlot: 'ammo',
    ammoElement: 'neutral',
    atk: 25,
    allowedJobs: ['archer'],
    description: 'Flecha padrão de madeira. Indispensável para atacar com Arcos (Neutro, ATK 25).',
  },
  1770: {
    id: 1770,
    name: 'Iron Arrow',
    category: 'equip',
    icon: icon(1770),
    weight: 0.1,
    buyPrice: 2,
    sellPrice: 1,
    equipSlot: 'ammo',
    ammoElement: 'neutral',
    atk: 30,
    allowedJobs: ['archer'],
    description: 'Flecha com ponta de ferro reforçado para maior dano (Neutro, ATK 30).',
  },
  1751: {
    id: 1751,
    name: 'Silver Arrow',
    category: 'equip',
    icon: icon(1751),
    weight: 0.2,
    buyPrice: 3,
    sellPrice: 1,
    equipSlot: 'ammo',
    ammoElement: 'holy',
    atk: 30,
    allowedJobs: ['archer'],
    description: 'Flecha banhada em prata sagrada. Causa dano extra em monstros Sombrios e Mortos-Vivos (Sagrado, ATK 30).',
  },
  1752: {
    id: 1752,
    name: 'Fire Arrow',
    category: 'equip',
    icon: icon(1752),
    weight: 0.2,
    buyPrice: 3,
    sellPrice: 1,
    equipSlot: 'ammo',
    ammoElement: 'fire',
    atk: 30,
    allowedJobs: ['archer'],
    description: 'Flecha flamejante. Excelente contra monstros de Terra e Plantas (Fogo, ATK 30).',
  },
  // Additional Consumables, Drops, Equipment & Cards for prt_fild01, prt_fild09, mjolnir_10 & prt_sewb1
  509: { id: 509, name: 'White Herb', category: 'usable', icon: icon(509), weight: 7, sellPrice: 60, healHpMin: 75, healHpMax: 115, description: 'Rare medicinal white herb that restores a generous amount of HP.' },
  518: { id: 518, name: 'Honey', category: 'usable', icon: icon(518), weight: 10, sellPrice: 250, healHpMin: 70, healHpMax: 100, healSpMin: 20, healSpMax: 40, description: 'Sweet golden honey that restores both HP and SP.' },
  528: { id: 528, name: "Monster's Feed", category: 'usable', icon: icon(528), weight: 15, sellPrice: 30, healHpMin: 72, healHpMax: 108, description: 'Rough pet food that restores HP in a pinch.' },
  607: { id: 607, name: 'Yggdrasil Berry', category: 'usable', icon: icon(607), weight: 30, sellPrice: 2500, healHpMin: 9999, healHpMax: 9999, healSpMin: 9999, healSpMax: 9999, description: 'Legendary fruit of Yggdrasil. Completely restores HP and SP.' },
  608: { id: 608, name: 'Yggdrasil Seed', category: 'usable', icon: icon(608), weight: 30, sellPrice: 1250, healHpMin: 500, healHpMax: 700, healSpMin: 150, healSpMax: 250, description: 'Sacred seed of Yggdrasil that restores massive HP and SP.' },
  714: { id: 714, name: 'Emperium', category: 'etc', icon: icon(714), weight: 100, sellPrice: 1, description: 'Mythical golden ore required to establish a Guild.' },
  756: { id: 756, name: 'Rough Oridecon', category: 'etc', icon: icon(756), weight: 20, sellPrice: 275, description: 'Unrefined Oridecon ore used to forge high-level weapon upgrade stones.' },
  757: { id: 757, name: 'Rough Elunium', category: 'etc', icon: icon(757), weight: 20, sellPrice: 325, description: 'Unrefined Elunium ore used to forge armor upgrade stones.' },
  911: { id: 911, name: 'Scell', category: 'etc', icon: icon(911), weight: 1, sellPrice: 80, description: 'Hard glossy crystalline shell dropped by insects.' },
  912: { id: 912, name: 'Zargon', category: 'etc', icon: icon(912), weight: 1, sellPrice: 240, description: 'Smooth translucent gemstone prized by collectors.' },
  913: { id: 913, name: 'Tooth of Bat', category: 'etc', icon: icon(913), weight: 1, sellPrice: 17, description: 'Sharp fang from a subterranean Familiar.' },
  917: { id: 917, name: 'Talon', category: 'etc', icon: icon(917), weight: 1, sellPrice: 10, description: 'Curved claw from a desert Condor.' },
  943: { id: 943, name: 'Solid Shell', category: 'etc', icon: icon(943), weight: 1, sellPrice: 224, description: 'Thick chitin carapace prized by blacksmiths.' },
  993: { id: 993, name: 'Green Live', category: 'etc', icon: icon(993), weight: 5, sellPrice: 500, description: 'Earth-imbued elemental mineral.' },
  1016: { id: 1016, name: 'Rat Tail', category: 'etc', icon: icon(1016), weight: 1, sellPrice: 26, description: 'Long slender tail from a sewer Tarou.' },
  1025: { id: 1025, name: 'Cobweb', category: 'etc', icon: icon(1025), weight: 1, sellPrice: 92, description: 'Sticky silk thread spun by giant spiders.' },
  1031: { id: 1031, name: 'Mantis Scythe', category: 'etc', icon: icon(1031), weight: 1, sellPrice: 98, description: 'Razor-sharp forelimb of a wild Mantis.' },
  1032: { id: 1032, name: 'Maneater Blossom', category: 'etc', icon: icon(1032), weight: 1, sellPrice: 98, description: 'Carnivorous flower bud from a Flora.' },
  1035: { id: 1035, name: 'Dragon Canine', category: 'etc', icon: icon(1035), weight: 1, sellPrice: 242, description: 'Razor-sharp fang of a Petite dragon.' },
  1037: { id: 1037, name: 'Dragon Tail', category: 'etc', icon: icon(1037), weight: 1, sellPrice: 365, description: 'Scaly draconic tail with high merchant value.' },
  1042: { id: 1042, name: 'Bug Leg', category: 'etc', icon: icon(1042), weight: 1, sellPrice: 120, description: 'Chitinous insect leg from an Argos.' },
  1105: { id: 1105, name: 'Falchion [4]', category: 'equip', icon: icon(1105), weight: 60, sellPrice: 750, equipSlot: 'weapon', weaponType: 'sword', weaponLevel: 1, atk: 39, slots: 4, reqLevel: 2, allowedJobs: ['swordman', 'merchant', 'thief'], description: 'A 4-slot curved Falchion sword.' },
  1302: { id: 1302, name: 'Axe [4]', category: 'equip', icon: icon(1302), weight: 80, sellPrice: 250, equipSlot: 'weapon', weaponType: 'axe', weaponLevel: 1, atk: 38, slots: 4, reqLevel: 3, allowedJobs: ['swordman', 'merchant'], description: 'A 4-slot iron hand axe.' },
  1510: { id: 1510, name: 'Flail [2]', category: 'equip', icon: icon(1510), weight: 90, sellPrice: 8000, equipSlot: 'weapon', weaponType: 'mace', weaponLevel: 2, atk: 69, slots: 2, reqLevel: 14, allowedJobs: ['acolyte', 'swordman', 'merchant'], description: 'Spiked iron flail prized by battle Acolytes.' },
  1702: { id: 1702, name: 'Bow [4]', category: 'equip', icon: icon(1702), weight: 50, sellPrice: 500, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true, weaponLevel: 1, atk: 15, slots: 4, reqLevel: 4, allowedJobs: ['archer'], description: 'A 4-slot wooden bow favored by rookie Archers.' },
  2209: { id: 2209, name: 'Ribbon [1]', category: 'equip', icon: icon(2209), weight: 10, sellPrice: 400, equipSlot: 'headTop', def: 1, mdef: 3, slots: 1, description: 'A charming slotted ribbon that grants +3 MDEF.' },
  4005: { id: 4005, name: 'Familiar Card', category: 'card', icon: icon(4005), weight: 1, sellPrice: 10, description: 'ATK +5, 5% chance to Blind enemies. Compound on: Weapon.' },
  4010: { id: 4010, name: 'Condor Card', category: 'card', icon: icon(4010), weight: 1, sellPrice: 10, description: 'FLEE +10. Compound on: Garment.' },
  4016: { id: 4016, name: 'Savage Babe Card', category: 'card', icon: icon(4016), weight: 1, sellPrice: 10, description: '5% chance to Stun enemies on attack. Compound on: Weapon.' },
  4024: { id: 4024, name: 'Tarou Card', category: 'card', icon: icon(4024), weight: 1, sellPrice: 10, description: 'STR +2. Compound on: Accessory.' },
  4057: { id: 4057, name: 'Flora Card', category: 'card', icon: icon(4057), weight: 1, sellPrice: 10, description: '+20% damage against Fish monsters. Compound on: Weapon.' },
  4064: { id: 4064, name: 'Argos Card', category: 'card', icon: icon(4064), weight: 1, sellPrice: 10, description: 'DEF +1, +20% resistance to Stone Curse. Compound on: Shield.' },
  4079: { id: 4079, name: 'Mantis Card', category: 'card', icon: icon(4079), weight: 1, sellPrice: 10, description: 'STR +3. Compound on: Accessory.' },
  4117: { id: 4117, name: 'Petite Card', category: 'card', icon: icon(4117), weight: 1, sellPrice: 10, description: '+20% damage against Dragon monsters. Compound on: Weapon.' },
  // === Izlude Exclusive Shop Weapons, Armors & Tools (Authentic Pre-Renewal) ===
  1116: {
    id: 1116,
    name: 'Katana [3]',
    category: 'equip',
    icon: icon(1116),
    weight: 100,
    buyPrice: 2000,
    sellPrice: 1000,
    equipSlot: 'weapon',
    weaponType: 'sword',
    twoHanded: true,
    weaponLevel: 1,
    atk: 60,
    slots: 3,
    reqLevel: 4,
    allowedJobs: ['swordman'],
    description: 'Espada longa oriental de duas mãos vendida em Izlude. ATK 60.',
  },
  1151: {
    id: 1151,
    name: 'Slayer [2]',
    category: 'equip',
    icon: icon(1151),
    weight: 130,
    buyPrice: 15000,
    sellPrice: 7500,
    equipSlot: 'weapon',
    weaponType: 'sword',
    twoHanded: true,
    weaponLevel: 2,
    atk: 90,
    slots: 2,
    reqLevel: 18,
    allowedJobs: ['swordman'],
    description: 'Espada de duas mãos exclusiva de Izlude. Alta potência física para Espadachins (ATK 90).',
  },
  1154: {
    id: 1154,
    name: 'Bastard Sword [2]',
    category: 'equip',
    icon: icon(1154),
    weight: 160,
    buyPrice: 22500,
    sellPrice: 11250,
    equipSlot: 'weapon',
    weaponType: 'sword',
    twoHanded: true,
    weaponLevel: 2,
    atk: 115,
    slots: 2,
    reqLevel: 24,
    allowedJobs: ['swordman'],
    description: 'Espada bastarda pesada vendida apenas em Izlude. Excelente equilíbrio de ATK 115.',
  },
  1157: {
    id: 1157,
    name: 'Two-Handed Sword [1]',
    category: 'equip',
    icon: icon(1157),
    weight: 220,
    buyPrice: 60000,
    sellPrice: 30000,
    equipSlot: 'weapon',
    weaponType: 'sword',
    twoHanded: true,
    weaponLevel: 3,
    atk: 160,
    slots: 1,
    reqLevel: 33,
    allowedJobs: ['swordman'],
    description: 'Clássica montante de aço de Nível 3 forjada em Izlude. ATK 160.',
  },
  1160: {
    id: 1160,
    name: 'Broad Sword [1]',
    category: 'equip',
    icon: icon(1160),
    weight: 200,
    buyPrice: 65000,
    sellPrice: 32500,
    equipSlot: 'weapon',
    weaponType: 'sword',
    twoHanded: true,
    weaponLevel: 3,
    atk: 140,
    def: 5,
    slots: 1,
    reqLevel: 33,
    allowedJobs: ['swordman'],
    description: 'Espada larga de duas mãos exclusiva de Izlude. Concede ATK 140 e DEF +5.',
  },
  2328: {
    id: 2328,
    name: 'Wooden Mail',
    category: 'equip',
    icon: icon(2328),
    weight: 100,
    buyPrice: 5500,
    sellPrice: 2750,
    equipSlot: 'armor',
    def: 4,
    slots: 0,
    reqLevel: 1,
    allowedJobs: ['swordman', 'merchant'],
    description: 'Armadura de placas de madeira endurecida vendida em Izlude. DEF +4.',
  },
  2309: {
    id: 2309,
    name: 'Coat',
    category: 'equip',
    icon: icon(2309),
    weight: 120,
    buyPrice: 22000,
    sellPrice: 11000,
    equipSlot: 'armor',
    def: 5,
    slots: 0,
    reqLevel: 1,
    allowedJobs: ['swordman', 'archer', 'merchant', 'thief', 'acolyte'],
    description: 'Casaco de combate reforçado vendido em Izlude. DEF +5.',
  },
  2312: {
    id: 2312,
    name: 'Padded Armor',
    category: 'equip',
    icon: icon(2312),
    weight: 280,
    buyPrice: 48000,
    sellPrice: 24000,
    equipSlot: 'armor',
    def: 7,
    slots: 0,
    reqLevel: 1,
    allowedJobs: ['swordman', 'merchant', 'thief'],
    description: 'Armadura acolchoada pesada com placas de ferro vendida em Izlude. DEF +7.',
  },
  2105: {
    id: 2105,
    name: 'Shield',
    category: 'equip',
    icon: icon(2105),
    weight: 130,
    buyPrice: 56000,
    sellPrice: 28000,
    equipSlot: 'shield',
    def: 6,
    slots: 0,
    reqLevel: 1,
    allowedJobs: ['swordman'],
    description: 'Escudo pesado de metal exclusivo da loja de Izlude. DEF +6.',
  },
  2405: {
    id: 2405,
    name: 'Boots',
    category: 'equip',
    icon: icon(2405),
    weight: 60,
    buyPrice: 18000,
    sellPrice: 9000,
    equipSlot: 'footgear',
    def: 4,
    slots: 0,
    reqLevel: 1,
    allowedJobs: ['swordman', 'archer', 'merchant', 'thief'],
    description: 'Botas de couro reforçadas vendidas em Izlude. DEF +4.',
  },
  2505: {
    id: 2505,
    name: 'Manteau',
    category: 'equip',
    icon: icon(2505),
    weight: 60,
    buyPrice: 32000,
    sellPrice: 16000,
    equipSlot: 'garment',
    def: 4,
    slots: 0,
    reqLevel: 1,
    allowedJobs: ['swordman', 'archer', 'merchant', 'thief'],
    description: 'Capa pesada de batalha vendida em Izlude. DEF +4.',
  },
  2228: {
    id: 2228,
    name: 'Helm',
    category: 'equip',
    icon: icon(2228),
    weight: 60,
    buyPrice: 44000,
    sellPrice: 22000,
    equipSlot: 'headTop',
    def: 6,
    slots: 0,
    reqLevel: 1,
    allowedJobs: ['swordman'],
    description: 'Elmo fechado de ferro forjado para Espadachins em Izlude. DEF +6.',
  },
  656: {
    id: 656,
    name: 'Awakening Potion',
    category: 'usable',
    icon: icon(656),
    weight: 15,
    buyPrice: 1500,
    sellPrice: 750,
    aspdBonusPct: 15,
    buffDurationSec: 1800,
    description: 'Poção do Despertar: aumenta temporariamente a Velocidade de Ataque (ASPD +15%) por 30 minutos.',
  },
  657: {
    id: 657,
    name: 'Berserk Potion',
    category: 'usable',
    icon: icon(657),
    weight: 20,
    buyPrice: 3000,
    sellPrice: 1500,
    aspdBonusPct: 20,
    buffDurationSec: 1800,
    description: 'Poção da Fúria Selvagem: aumenta drasticamente a Velocidade de Ataque (ASPD +20%) por 30 minutos.',
  },
  611: {
    id: 611,
    name: 'Magnifier',
    category: 'usable',
    icon: icon(611),
    weight: 5,
    buyPrice: 40,
    sellPrice: 20,
    description: 'Lupa de avaliação utilizada por aventureiros para identificar itens.',
  },
  // === Prontera Culvert B2-B4 Drops, Equipment & Cards ===
  513: { id: 513, name: 'Banana', category: 'usable', icon: icon(513), weight: 2, sellPrice: 7, healHpMin: 17, healHpMax: 21, description: 'Banana doce que restaura 17~21 HP.' },
  908: { id: 908, name: 'Spawn', category: 'etc', icon: icon(908), weight: 1, sellPrice: 74, description: 'Ovas gelatinosas encontradas nos canais úmidos do esgoto.' },
  969: { id: 969, name: 'Gold', category: 'etc', icon: icon(969), weight: 20, sellPrice: 100000, description: 'Barra de ouro puro raríssima — tesouro do Golden Thief Bug!' },
  972: { id: 972, name: 'Karvodailnirol', category: 'etc', icon: icon(972), weight: 3, sellPrice: 300, description: 'Reagente alquímico raro extraído de Poison Spores.' },
  984: { id: 984, name: 'Oridecon', category: 'etc', icon: icon(984), weight: 20, sellPrice: 550, description: 'Minério refinado lendário usado para aprimorar armas de alto nível.' },
  985: { id: 985, name: 'Elunium', category: 'etc', icon: icon(985), weight: 20, sellPrice: 650, description: 'Minério refinado lendário usado para aprimorar armaduras.' },
  1108: { id: 1108, name: 'Blade [4]', category: 'equip', icon: icon(1108), weight: 70, sellPrice: 1450, equipSlot: 'weapon', weaponType: 'sword', weaponLevel: 1, atk: 53, slots: 4, reqLevel: 2, allowedJobs: ['novice', 'swordman', 'merchant', 'thief'], description: 'Lâmina rara de 4 slots dropada por Thief Bug Female. ATK 53.' },
  1117: { id: 1117, name: 'Katana [4]', category: 'equip', icon: icon(1117), weight: 100, sellPrice: 1000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true, weaponLevel: 1, atk: 60, slots: 4, reqLevel: 4, allowedJobs: ['swordman'], description: 'Katana rara de 4 slots dropada por Thief Bug Male. ATK 60.' },
  1208: { id: 1208, name: 'Main Gauche [4]', category: 'equip', icon: icon(1208), weight: 60, sellPrice: 1200, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 1, atk: 43, slots: 4, reqLevel: 1, allowedJobs: ['novice', 'swordman', 'mage', 'archer', 'merchant', 'thief'], description: 'Adaga clássica de 4 slots dropada por Cramp. ATK 43.' },
  2104: { id: 2104, name: 'Buckler [1]', category: 'equip', icon: icon(2104), weight: 60, sellPrice: 7000, equipSlot: 'shield', def: 4, slots: 1, reqLevel: 1, allowedJobs: ['swordman', 'archer', 'merchant', 'thief', 'acolyte'], description: 'Escudo Buckler com 1 slot dropado pelo Golden Thief Bug. DEF +4.' },
  2220: { id: 2220, name: 'Hat', category: 'equip', icon: icon(2220), weight: 20, sellPrice: 500, equipSlot: 'headTop', def: 2, slots: 0, reqLevel: 1, description: 'Chapéu clássico de aventureiro dropado por Spores. DEF +2.' },
  2221: { id: 2221, name: 'Hat [1]', category: 'equip', icon: icon(2221), weight: 20, sellPrice: 500, equipSlot: 'headTop', def: 2, slots: 1, reqLevel: 1, description: 'Chapéu raro com 1 slot dropado por Poison Spores. DEF +2.' },
  2235: { id: 2235, name: 'Crown', category: 'equip', icon: icon(2235), weight: 40, sellPrice: 50000, equipSlot: 'headTop', def: 4, bonusStats: { int: 2 }, slots: 0, reqLevel: 45, description: 'Coroa real reluzente dropada pelo MVP Golden Thief Bug. DEF +4, INT +2.' },
  2314: { id: 2314, name: 'Chain Mail', category: 'equip', icon: icon(2315), weight: 330, buyPrice: 65000, sellPrice: 32500, equipSlot: 'armor', def: 8, slots: 0, reqLevel: 1, allowedJobs: ['swordman', 'merchant'], description: 'Cota de malha pesada forjada em aço para guerreiros (versão sem slot vendida em NPC). DEF +8.' },
  2315: { id: 2315, name: 'Chain Mail [1]', category: 'equip', icon: icon(2315), weight: 330, sellPrice: 32500, equipSlot: 'armor', def: 8, slots: 1, reqLevel: 1, allowedJobs: ['swordman', 'merchant'], description: 'Cota de malha pesada com 1 slot dropada pelo Golden Thief Bug. DEF +8.' },
  2321: { id: 2321, name: 'Silk Robe', category: 'equip', icon: icon(2321), weight: 40, buyPrice: 8000, sellPrice: 4000, equipSlot: 'armor', def: 3, mdef: 10, slots: 0, reqLevel: 1, allowedJobs: ['mage', 'acolyte', 'merchant', 'archer', 'thief', 'swordman'], description: 'Manto de seda encantado vendido em lojas e dropado por Plankton. DEF +3, MDEF +10.' },
  2404: { id: 2404, name: 'Shoes [1]', category: 'equip', icon: icon(2404), weight: 40, sellPrice: 1750, equipSlot: 'footgear', def: 2, slots: 1, reqLevel: 1, allowedJobs: ['swordman', 'mage', 'archer', 'merchant', 'thief', 'acolyte'], description: 'Sapatos com 1 slot dropados por Thief Bug Male. DEF +2.' },
  4022: { id: 4022, name: 'Spore Card', category: 'card', icon: icon(4022), weight: 1, sellPrice: 10, description: 'VIT +2. Compound on: Accessory.' },
  4026: { id: 4026, name: 'Thief Bug Female Card', category: 'card', icon: icon(4026), weight: 1, sellPrice: 10, description: 'AGI +1, FLEE +1. Compound on: Weapon.' },
  4028: { id: 4028, name: 'Plankton Card', category: 'card', icon: icon(4024), weight: 1, sellPrice: 10, description: 'ATK +5, 5% chance to inflict Sleep. Compound on: Weapon.' },
  4048: { id: 4048, name: 'Poison Spore Card', category: 'card', icon: icon(4048), weight: 1, sellPrice: 10, description: 'Enables Envenom Lv 3. Compound on: Accessory.' },
  4050: { id: 4050, name: 'Thief Bug Male Card', category: 'card', icon: icon(4050), weight: 1, sellPrice: 10, description: 'AGI +2. Compound on: Footgear.' },
  4069: { id: 4069, name: 'Drainliar Card', category: 'card', icon: icon(4069), weight: 1, sellPrice: 10, description: '+20% damage against Water property monsters. Compound on: Weapon.' },
  4128: { id: 4128, name: 'Golden Thief Bug Card', category: 'card', icon: icon(4128), weight: 1, sellPrice: 10, description: 'MVP Card: Nullifies all Magic spells targeting the wearer (SP cost +100%). Compound on: Shield.' },
  4296: { id: 4296, name: 'Cramp Card', category: 'card', icon: icon(4296), weight: 1, sellPrice: 10, description: 'Small chance to gain Zeny when defeating monsters. Compound on: Headgear.' },
  // === Expanded Midgard Adjacent Maps Drops, Equipment & Cards ===
  603: { id: 603, name: 'Old Blue Box', category: 'usable', icon: icon(603), weight: 20, sellPrice: 5000, description: 'Caixa azul antiga e misteriosa. Abra no Inventário para receber 1 item aleatório (tabela Pre-Renewal oficial).' },
  604: { id: 604, name: 'Dead Branch', category: 'etc', icon: icon(604), weight: 5, sellPrice: 2500, description: 'Galho seco impregnado de energia sombria de monstros.' },
  616: { id: 616, name: 'Old Card Album', category: 'usable', icon: icon(616), weight: 5, sellPrice: 25000, description: 'Álbum ancestral selado contendo 1 carta aleatória de monstros de Rune-Midgard (com chance de cartas raras, Mini-Boss e MVP!). Abra no Inventário.' },
  617: { id: 617, name: 'Old Violet Box', category: 'usable', icon: icon(617), weight: 20, sellPrice: 12000, description: 'Caixa violeta raríssima repleta de equipamentos, chapéus e tesouros antigos. Abra no Inventário!' },
  // === Exclusive & Classic Collector Headgears (Achievement Shop & Collector Treasures) ===
  2202: { id: 2202, name: 'Sunglasses [1]', category: 'equip', icon: icon(2202), weight: 10, sellPrice: 5000, equipSlot: 'headMid', def: 0, slots: 1, reqLevel: 1, description: 'Óculos escuros estilosos com 1 slot para carta no espaço Meio da cabeça. Muito cobiçado por veteranos.' },
  2234: { id: 2234, name: 'Tiara', category: 'equip', icon: icon(2234), weight: 40, sellPrice: 50000, equipSlot: 'headTop', def: 4, bonusStats: { int: 2 }, slots: 0, reqLevel: 45, description: 'Tiara real cravejada de safiras. DEF +4, INT +2.' },
  2256: { id: 2256, name: 'Majestic Goat', category: 'equip', icon: icon(2256), weight: 80, sellPrice: 45000, equipSlot: 'headTop', def: 5, bonusStats: { str: 1 }, slots: 0, reqLevel: 30, description: 'Chifres imponentes inspirados no temível Baphomet. DEF +5, STR +1.' },
  2258: { id: 2258, name: 'Spiky Band', category: 'equip', icon: icon(2258), weight: 100, sellPrice: 35000, equipSlot: 'headTop', def: 6, bonusStats: { str: 1 }, slots: 0, reqLevel: 30, description: 'Faixa reforçada com espinhos de aço de altíssima defesa física. DEF +6, STR +1.' },
  2281: { id: 2281, name: 'Phantom of the Opera', category: 'equip', icon: icon(2281), weight: 20, sellPrice: 18000, equipSlot: 'headMid', def: 2, mdef: 2, slots: 0, reqLevel: 15, description: 'Máscara teatral misteriosa para o espaço Meio da cabeça. DEF +2, MDEF +2.' },
  2286: { id: 2286, name: 'Elven Ears', category: 'equip', icon: icon(2286), weight: 10, sellPrice: 25000, equipSlot: 'headMid', def: 0, mdef: 2, bonusStats: { agi: 1, dex: 1 }, slots: 0, reqLevel: 20, description: 'Orelhas élficas delicadas usadas no espaço Meio da cabeça. MDEF +2, AGI +1, DEX +1.' },
  5002: { id: 5002, name: 'Jewel Crown', category: 'equip', icon: icon(5002), weight: 60, sellPrice: 65000, equipSlot: 'headTop', def: 4, mdef: 3, bonusStats: { int: 2, luk: 1 }, slots: 0, reqLevel: 50, description: 'Coroa imperial adornada com joias raras de Rune-Midgard. DEF +4, MDEF +3, INT +2, LUK +1.' },
  5013: { id: 5013, name: "Lord Kaho's Horn", category: 'equip', icon: icon(5013), weight: 10, sellPrice: 120000, equipSlot: 'headTop', def: 5, mdef: 10, bonusStats: { str: 5, int: 5, vit: 10, agi: 10, luk: 20 }, slots: 0, reqLevel: 70, description: 'Relíquia mítica dos Grandes Colecionadores de Midgard! DEF +5, MDEF +10, STR +5, INT +5, VIT +10, AGI +10, LUK +20.' },
  5022: { id: 5022, name: 'Helm of Sun [1]', category: 'equip', icon: icon(5022), weight: 240, sellPrice: 90000, equipSlot: 'headTop', def: 4, bonusStats: { str: 3, int: 2 }, slots: 1, reqLevel: 60, description: 'Elmo dourado solar reservado a campeões de Midgard (1 Slot). DEF +4, STR +3, INT +2.' },
  5094: { id: 5094, name: 'Orc Hero Helm', category: 'equip', icon: icon(5094), weight: 90, sellPrice: 75000, equipSlot: 'headTop', def: 5, bonusStats: { str: 2, vit: 1 }, slots: 0, reqLevel: 55, description: 'Elmo de batalha do lendário Orc Hero. DEF +5, STR +2, VIT +1.' },
  5171: { id: 5171, name: 'Valkyrie Helm [1]', category: 'equip', icon: icon(5171), weight: 100, sellPrice: 100000, equipSlot: 'headTop', def: 5, mdef: 5, bonusStats: { str: 1, agi: 1, vit: 1, int: 1, dex: 1, luk: 1 }, slots: 1, reqLevel: 65, description: 'Elmo alado forjado em Valhalla (1 Slot). DEF +5, MDEF +5, Todos os Atributos +1.' },
  710: { id: 710, name: 'Illusion Flower', category: 'etc', icon: icon(710), weight: 1, sellPrice: 500, description: 'Flor rara de brilho ilusório colhida em campos encantados.' },
  717: { id: 717, name: 'Blue Gemstone', category: 'etc', icon: icon(717), weight: 3, buyPrice: 600, sellPrice: 300, description: 'Gema azul catalisadora usada em magias arcanas e sagradas (Sanctuary, Magnus Exorcismus, Resurrection).' },
  904: { id: 904, name: 'Scorpion Tail', category: 'etc', icon: icon(904), weight: 1, sellPrice: 62, description: 'Cauda venenosa de Escorpião do Deserto de Sograt.' },
  920: { id: 920, name: 'Wolf Claw', category: 'etc', icon: icon(920), weight: 1, sellPrice: 29, description: 'Garra afiada de lobo selvagem das colinas de Mjolnir.' },
  924: { id: 924, name: 'Powder of Butterfly', category: 'etc', icon: icon(924), weight: 1, sellPrice: 45, description: 'Pó brilhante das asas de uma Creamy.' },
  925: { id: 925, name: 'Bill of Birds', category: 'etc', icon: icon(925), weight: 1, sellPrice: 32, description: 'Bico resistente de Peco Peco das planícies de Sograt.' },
  928: { id: 928, name: 'Insect Feeler', category: 'etc', icon: icon(928), weight: 1, sellPrice: 57, description: 'Antena sensível de inseto gigante de Mjolnir.' },
  931: { id: 931, name: 'Orcish Voucher', category: 'etc', icon: icon(931), weight: 1, sellPrice: 70, description: 'Insígnia guerreira portada por Orcs de Geffen Field.' },
  942: { id: 942, name: 'Yoyo Tail', category: 'etc', icon: icon(942), weight: 1, sellPrice: 57, description: 'Cauda enrolada de Yoyo, macaco travesso da floresta.' },
  945: { id: 945, name: 'Raccoon Leaf', category: 'etc', icon: icon(945), weight: 1, sellPrice: 52, description: 'Folha mágica usada por Smokies para se camuflar.' },
  947: { id: 947, name: 'Horn', category: 'etc', icon: icon(947), weight: 1, sellPrice: 55, description: 'Chifre quitinoso de besouro Horn de Mt. Mjolnir.' },
  968: { id: 968, name: 'Heroic Emblem', category: 'etc', icon: icon(968), weight: 1, sellPrice: 8000, description: 'Emblema lendário do MVP Orc Hero!' },
  990: { id: 990, name: 'Red Blood', category: 'etc', icon: icon(990), weight: 5, sellPrice: 500, description: 'Pedra elemental do Fogo encontrada em criaturas flamejantes.' },
  992: { id: 992, name: 'Wind of Verdure', category: 'etc', icon: icon(992), weight: 5, sellPrice: 500, description: 'Pedra elemental do Vento carregada de energia.' },
  994: { id: 994, name: 'Flame Heart', category: 'etc', icon: icon(994), weight: 30, sellPrice: 1500, description: 'Coração flamejante puro — pedra elemental rara de Fogo.' },
  995: { id: 995, name: 'Mystic Frozen', category: 'etc', icon: icon(995), weight: 30, sellPrice: 1500, description: 'Cristal gélido puro — pedra elemental rara de Água.' },
  996: { id: 996, name: 'Rough Wind', category: 'etc', icon: icon(996), weight: 30, sellPrice: 1500, description: 'Pedra elemental pura de Vento usada em forjas.' },
  1026: { id: 1026, name: 'Acorn', category: 'etc', icon: icon(1026), weight: 1, sellPrice: 49, description: 'Bolota crocante coletada por esquilos Coco.' },
  1028: { id: 1028, name: 'Mane', category: 'etc', icon: icon(1028), weight: 1, sellPrice: 97, description: 'Crina espessa de javali Savage.' },
  1220: { id: 1220, name: 'Gladius [3]', category: 'equip', icon: icon(1220), weight: 70, sellPrice: 21500, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 3, atk: 105, slots: 3, reqLevel: 24, allowedJobs: ['swordman', 'mage', 'archer', 'merchant', 'thief'], description: 'Adaga romana de Nível 3 de altíssimo dano. ATK 105.' },
  1304: { id: 1304, name: 'Orcish Axe', category: 'equip', icon: icon(1304), weight: 150, sellPrice: 18000, equipSlot: 'weapon', weaponType: 'axe', weaponLevel: 3, atk: 75, slots: 0, reqLevel: 3, allowedJobs: ['swordman', 'merchant'], description: 'Machado brutal forjado pelos Orcs de Geffen Field. ATK 75.' },
  1607: { id: 1607, name: 'Staff [2]', category: 'equip', icon: icon(1607), weight: 40, buyPrice: 9500, sellPrice: 4750, equipSlot: 'weapon', weaponType: 'rod', weaponLevel: 2, atk: 40, matkBonusPct: 15, bonusStats: { int: 2 }, slots: 2, reqLevel: 12, allowedJobs: ['mage', 'acolyte'], description: 'Cajado arcano refinado. MATK +15%, INT +2.' },
  1714: { id: 1714, name: 'Gakkung Bow [1]', category: 'equip', icon: icon(1714), weight: 110, buyPrice: 42000, sellPrice: 21000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true, weaponLevel: 3, atk: 100, slots: 1, reqLevel: 33, allowedJobs: ['archer'], description: 'Arco composto coreano de Nível 3 cobiçado por Arqueiros. ATK 100.' },
  2254: { id: 2254, name: 'Angel Wing', category: 'equip', icon: icon(2254), weight: 10, sellPrice: 25000, equipSlot: 'headTop', def: 2, mdef: 3, bonusStats: { agi: 1, luk: 1 }, slots: 0, reqLevel: 1, description: 'Asas angelicais raríssimas dropadas pela Angeling! DEF +2, MDEF +3, AGI +1, LUK +1.' },
  2255: { id: 2255, name: 'Evil Wing', category: 'equip', icon: icon(2255), weight: 35, sellPrice: 25000, equipSlot: 'headTop', def: 3, bonusStats: { str: 1 }, slots: 0, reqLevel: 1, description: 'Asas demoníacas raríssimas dropadas pelo Deviling! DEF +3, STR +1.' },
  2299: { id: 2299, name: 'Orc Helm', category: 'equip', icon: icon(2299), weight: 50, sellPrice: 22000, equipSlot: 'headTop', def: 5, slots: 0, reqLevel: 1, description: 'Elmo guerreiro tradicional dos Orcs. DEF +5.' },
  4009: { id: 4009, name: 'Super Picky Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'VIT +1, MaxHP +100. Compound on: Armor.' },
  4029: { id: 4029, name: 'Wolf Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'ATK +15, CRIT +1. Compound on: Weapon.' },
  4030: { id: 4030, name: 'Mandragora Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: '+20% damage against Wind property monsters. Compound on: Weapon.' },
  4031: { id: 4031, name: 'Peco Peco Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'MaxHP +10%. Compound on: Armor.' },
  4036: { id: 4036, name: 'Andre Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'ATK +20. Compound on: Weapon.' },
  4039: { id: 4039, name: 'Stainer Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'DEF +1, +20% resistance to Silence. Compound on: Headgear.' },
  4040: { id: 4040, name: 'Creamy Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Enables Teleport Lv 1. Compound on: Accessory.' },
  4041: { id: 4041, name: 'Coco Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'DEF +1, +20% resistance to Sleep. Compound on: Headgear.' },
  4044: { id: 4044, name: 'Smokie Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Enables Hiding Lv 1. Compound on: Accessory.' },
  4045: { id: 4045, name: 'Horn Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: '-35% damage taken from ranged attacks. Compound on: Shield.' },
  4047: { id: 4047, name: 'Ghostring Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Mini-Boss Card: Endows Armor with Ghost property. Compound on: Armor.' },
  4054: { id: 4054, name: 'Angeling Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Mini-Boss Card: Endows Armor with Holy property. Compound on: Armor.' },
  4066: { id: 4066, name: 'Orc Warrior Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: '-30% damage taken from Brute monsters. Compound on: Shield.' },
  4068: { id: 4068, name: 'Scorpion Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: '+20% damage against Plant monsters. Compound on: Weapon.' },
  4075: { id: 4075, name: 'Metaller Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'ATK +5, 5% chance to inflict Silence. Compound on: Weapon.' },
  4051: { id: 4051, name: 'Yoyo Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Perfect Dodge +5, AGI +1. Compound on: Accessory.' },
  4077: { id: 4077, name: 'Phen Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Impede que a conjuração de magias seja interrompida ao receber dano. Tempo de conjuração +25%. Compound on: Accessory.' },
  4078: { id: 4078, name: 'Savage Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'VIT +3. Compound on: Armor.' },
  4114: { id: 4114, name: 'Argiope Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'DEF +1, Endows Armor with Poison property. Compound on: Armor.' },
  4143: { id: 4143, name: 'Orc Hero Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'MVP Card: VIT +3, Immunity to Stun. Compound on: Headgear.' },
  4174: { id: 4174, name: 'Deviling Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Mini-Boss Card: -50% Neutral damage taken. Compound on: Garment.' },
  4196: { id: 4196, name: 'Marin Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Chance to drop Jellopy or Large Jellopy. Compound on: Accessory.' },
  4207: { id: 4207, name: 'Eclipse Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Mini-Boss Card: VIT +1, MaxHP +300. Compound on: Garment.' },
  4210: { id: 4210, name: 'Mastering Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Mini-Boss Card: LUK +1. Compound on: Garment.' },
  4236: { id: 4236, name: 'Choco Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Perfect Dodge +5, FLEE +10. Compound on: Garment.' },
  // --- Morroc, Geffen & Payon Expansion Items ---
  516: { id: 516, name: 'Potato', category: 'usable', icon: icon(516), weight: 2, buyPrice: 15, sellPrice: 7, healHpMin: 15, healHpMax: 25, description: 'Item consumível de cura. Recupera 15~25 HP.' },
  525: { id: 525, name: 'Panacea', category: 'usable', icon: icon(525), weight: 10, buyPrice: 500, sellPrice: 250, healHpMin: 60, healHpMax: 90, description: 'Item consumível de cura. Recupera 60~90 HP.' },
  526: { id: 526, name: 'Royal Jelly', category: 'usable', icon: icon(526), weight: 15, buyPrice: 7000, sellPrice: 3500, healHpMin: 325, healHpMax: 405, healSpMin: 40, healSpMax: 60, description: 'Item consumível de cura. Recupera 325~405 HP.' },
  533: { id: 533, name: 'Grape Juice', category: 'usable', icon: icon(533), weight: 4, buyPrice: 250, sellPrice: 125, healHpMin: 35, healHpMax: 55, description: 'Alimento ou erva restauradora de HP.' },
  578: { id: 578, name: 'Strawberry', category: 'usable', icon: icon(578), weight: 2, buyPrice: 200, sellPrice: 100, healHpMin: 45, healHpMax: 65, description: 'Item consumível de cura. Recupera 45~65 HP.' },
  606: { id: 606, name: 'Aloevera', category: 'usable', icon: icon(606), weight: 10, buyPrice: 1500, sellPrice: 750, description: 'Item consumível clássico de Ragnarok Online (Aloevera).' },
  624: { id: 624, name: 'Rotten Fish', category: 'usable', icon: icon(624), weight: 5, buyPrice: 2500, sellPrice: 1250, description: 'Item consumível clássico de Ragnarok Online (Rotten Fish).' },
  625: { id: 625, name: 'Rusty Iron', category: 'usable', icon: icon(625), weight: 5, buyPrice: 100, sellPrice: 50, description: 'Item consumível clássico de Ragnarok Online (Rusty Iron).' },
  626: { id: 626, name: 'Monster Juice', category: 'usable', icon: icon(626), weight: 5, buyPrice: 1500, sellPrice: 750, description: 'Item consumível clássico de Ragnarok Online (Monster Juice).' },
  632: { id: 632, name: 'Fatty Chubby Earthworm', category: 'usable', icon: icon(632), weight: 5, buyPrice: 5000, sellPrice: 2500, description: 'Item consumível clássico de Ragnarok Online (Fatty Chubby Earthworm).' },
  643: { id: 643, name: 'Pet Incubator', category: 'usable', icon: icon(643), weight: 3, buyPrice: 3000, sellPrice: 1500, description: 'Item consumível clássico de Ragnarok Online (Pet Incubator).' },
  662: { id: 662, name: 'Authoritative Badge', category: 'usable', icon: icon(662), weight: 3, buyPrice: 1450, sellPrice: 725, description: 'Item consumível clássico de Ragnarok Online (Authoritative Badge).' },
  686: { id: 686, name: 'Level 3 Earth Spike', category: 'usable', icon: icon(686), weight: 1, buyPrice: 1000, sellPrice: 500, description: 'Item consumível clássico de Ragnarok Online (Level 3 Earth Spike).' },
  690: { id: 690, name: 'Level 3 Fire Bolt', category: 'usable', icon: icon(690), weight: 1, buyPrice: 1000, sellPrice: 500, description: 'Item consumível clássico de Ragnarok Online (Level 3 Fire Bolt).' },
  719: { id: 719, name: 'Amethyst', category: 'etc', icon: icon(719), weight: 10, sellPrice: 3000, description: 'Item de drop clássico de Midgard (Amethyst).' },
  721: { id: 721, name: 'Emerald', category: 'etc', icon: icon(721), weight: 10, sellPrice: 3000, description: 'Item de drop clássico de Midgard (Emerald).' },
  725: { id: 725, name: 'Sardonyx', category: 'etc', icon: icon(725), weight: 10, sellPrice: 3000, description: 'Item de drop clássico de Midgard (Sardonyx).' },
  728: { id: 728, name: 'Topaz', category: 'etc', icon: icon(728), weight: 10, sellPrice: 3000, description: 'Item de drop clássico de Midgard (Topaz).' },
  729: { id: 729, name: 'Zircon', category: 'etc', icon: icon(729), weight: 10, sellPrice: 3000, description: 'Item de drop clássico de Midgard (Zircon).' },
  730: { id: 730, name: '1carat Diamond', category: 'etc', icon: icon(730), weight: 10, sellPrice: 5000, description: 'Item de drop clássico de Midgard (1carat Diamond).' },
  737: { id: 737, name: 'Black Ladle', category: 'etc', icon: icon(737), weight: 5, sellPrice: 200, description: 'Item de drop clássico de Midgard (Black Ladle).' },
  740: { id: 740, name: 'Puppet', category: 'etc', icon: icon(740), weight: 10, sellPrice: 500, description: 'Item de drop clássico de Midgard (Puppet).' },
  742: { id: 742, name: 'Chonchon Doll', category: 'etc', icon: icon(742), weight: 10, sellPrice: 1500, description: 'Item de drop clássico de Midgard (Chonchon Doll).' },
  746: { id: 746, name: 'Glass Bead', category: 'etc', icon: icon(746), weight: 5, sellPrice: 700, description: 'Item de drop clássico de Midgard (Glass Bead).' },
  748: { id: 748, name: 'Witherless Rose', category: 'etc', icon: icon(748), weight: 1, sellPrice: 27500, description: 'Item de drop clássico de Midgard (Witherless Rose).' },
  902: { id: 902, name: 'Tree Root', category: 'etc', icon: icon(902), weight: 1, sellPrice: 6, description: 'Item de drop clássico de Midgard (Tree Root).' },
  903: { id: 903, name: 'Reptile Tongue', category: 'etc', icon: icon(903), weight: 1, sellPrice: 70, description: 'Item de drop clássico de Midgard (Reptile Tongue).' },
  907: { id: 907, name: 'Resin', category: 'etc', icon: icon(907), weight: 1, sellPrice: 60, description: 'Item de drop clássico de Midgard (Resin).' },
  918: { id: 918, name: 'Sticky Webfoot', category: 'etc', icon: icon(918), weight: 1, sellPrice: 10, description: 'Item de drop clássico de Midgard (Sticky Webfoot).' },
  926: { id: 926, name: 'Snake Scale', category: 'etc', icon: icon(926), weight: 1, sellPrice: 41, description: 'Item de drop clássico de Midgard (Snake Scale).' },
  936: { id: 936, name: 'Scale Shell', category: 'etc', icon: icon(936), weight: 1, sellPrice: 233, description: 'Item de drop clássico de Midgard (Scale Shell).' },
  937: { id: 937, name: 'Venom Canine', category: 'etc', icon: icon(937), weight: 1, sellPrice: 74, description: 'Item de drop clássico de Midgard (Venom Canine).' },
  946: { id: 946, name: 'Snail\'s Shell', category: 'etc', icon: icon(946), weight: 1, sellPrice: 32, description: 'Item de drop clássico de Midgard (Snail\'s Shell).' },
  948: { id: 948, name: 'Bear\'s Footskin', category: 'etc', icon: icon(948), weight: 1, sellPrice: 87, description: 'Item de drop clássico de Midgard (Bear\'s Footskin).' },
  952: { id: 952, name: 'Cactus Needle', category: 'etc', icon: icon(952), weight: 1, sellPrice: 41, description: 'Item de drop clássico de Midgard (Cactus Needle).' },
  953: { id: 953, name: 'Stone Heart', category: 'etc', icon: icon(953), weight: 1, sellPrice: 92, description: 'Item de drop clássico de Midgard (Stone Heart).' },
  954: { id: 954, name: 'Shining Scale', category: 'etc', icon: icon(954), weight: 1, sellPrice: 233, description: 'Item de drop clássico de Midgard (Shining Scale).' },
  997: { id: 997, name: 'Great Nature', category: 'etc', icon: icon(997), weight: 30, sellPrice: 1500, description: 'Item de drop clássico de Midgard (Great Nature).' },
  998: { id: 998, name: 'Iron', category: 'etc', icon: icon(998), weight: 5, sellPrice: 50, description: 'Item de drop clássico de Midgard (Iron).' },
  999: { id: 999, name: 'Steel', category: 'etc', icon: icon(999), weight: 10, sellPrice: 500, description: 'Item de drop clássico de Midgard (Steel).' },
  1000: { id: 1000, name: 'Star Crumb', category: 'etc', icon: icon(1000), weight: 10, sellPrice: 2250, description: 'Item de drop clássico de Midgard (Star Crumb).' },
  1001: { id: 1001, name: 'Star Dust', category: 'etc', icon: icon(1001), weight: 1, sellPrice: 750, description: 'Item de drop clássico de Midgard (Star Dust).' },
  1003: { id: 1003, name: 'Coal', category: 'etc', icon: icon(1003), weight: 5, sellPrice: 250, description: 'Item de drop clássico de Midgard (Coal).' },
  1005: { id: 1005, name: 'Hammer of Blacksmith', category: 'etc', icon: icon(1005), weight: 80, sellPrice: 1, description: 'Item de drop clássico de Midgard (Hammer of Blacksmith).' },
  1008: { id: 1008, name: 'Necklace of Oblivion', category: 'etc', icon: icon(1008), weight: 10, sellPrice: 1, description: 'Item de drop clássico de Midgard (Necklace of Oblivion).' },
  1011: { id: 1011, name: 'Emveretarcon', category: 'etc', icon: icon(1011), weight: 20, buyPrice: 1000, sellPrice: 500, description: 'Minério utilizado para refinar armas de Nível 2.' },
  1012: { id: 1012, name: 'Frill', category: 'etc', icon: icon(1012), weight: 1, sellPrice: 125, description: 'Item de drop clássico de Midgard (Frill).' },
  1014: { id: 1014, name: 'Ant Jaw', category: 'etc', icon: icon(1014), weight: 1, sellPrice: 116, description: 'Item de drop clássico de Midgard (Ant Jaw).' },
  1015: { id: 1015, name: 'Tongue', category: 'etc', icon: icon(1015), weight: 1, sellPrice: 264, description: 'Item de drop clássico de Midgard (Tongue).' },
  1019: { id: 1019, name: 'Trunk', category: 'etc', icon: icon(1019), weight: 1, sellPrice: 30, description: 'Item de drop clássico de Midgard (Trunk).' },
  1021: { id: 1021, name: 'Dokebi Horn', category: 'etc', icon: icon(1021), weight: 1, sellPrice: 146, description: 'Item de drop clássico de Midgard (Dokebi Horn).' },
  1022: { id: 1022, name: 'Nine Tails', category: 'etc', icon: icon(1022), weight: 1, sellPrice: 325, description: 'Item de drop clássico de Midgard (Nine Tails).' },
  1029: { id: 1029, name: 'Tiger Skin', category: 'etc', icon: icon(1029), weight: 1, sellPrice: 274, description: 'Item de drop clássico de Midgard (Tiger Skin).' },
  1030: { id: 1030, name: 'Tiger\'s Footskin', category: 'etc', icon: icon(1030), weight: 1, sellPrice: 750, description: 'Item de drop clássico de Midgard (Tiger\'s Footskin).' },
  1034: { id: 1034, name: 'Blue Hair', category: 'etc', icon: icon(1034), weight: 1, sellPrice: 171, description: 'Item de drop clássico de Midgard (Blue Hair).' },
  1036: { id: 1036, name: 'Dragon Scale', category: 'etc', icon: icon(1036), weight: 1, sellPrice: 250, description: 'Item de drop clássico de Midgard (Dragon Scale).' },
  1055: { id: 1055, name: 'Earthworm Peeling', category: 'etc', icon: icon(1055), weight: 1, sellPrice: 98, description: 'Item de drop clássico de Midgard (Earthworm Peeling).' },
  1056: { id: 1056, name: 'Grit', category: 'etc', icon: icon(1056), weight: 1, sellPrice: 153, description: 'Item de drop clássico de Midgard (Grit).' },
  1057: { id: 1057, name: 'Moth Dust', category: 'etc', icon: icon(1057), weight: 1, sellPrice: 69, description: 'Item de drop clássico de Midgard (Moth Dust).' },
  1058: { id: 1058, name: 'Moth Wings', category: 'etc', icon: icon(1058), weight: 1, sellPrice: 100, description: 'Item de drop clássico de Midgard (Moth Wings).' },
  1063: { id: 1063, name: 'Fang', category: 'etc', icon: icon(1063), weight: 1, sellPrice: 340, description: 'Item de drop clássico de Midgard (Fang).' },
  1066: { id: 1066, name: 'Fine-grained Trunk', category: 'etc', icon: icon(1066), weight: 1, sellPrice: 1, description: 'Item de drop clássico de Midgard (Fine-grained Trunk).' },
  1067: { id: 1067, name: 'Solid Trunk', category: 'etc', icon: icon(1067), weight: 1, sellPrice: 1, description: 'Item de drop clássico de Midgard (Solid Trunk).' },
  1068: { id: 1068, name: 'Barren Trunk', category: 'etc', icon: icon(1068), weight: 1, sellPrice: 1, description: 'Item de drop clássico de Midgard (Barren Trunk).' },
  1096: { id: 1096, name: 'Round Shell', category: 'etc', icon: icon(1096), weight: 1, sellPrice: 390, description: 'Item de drop clássico de Midgard (Round Shell).' },
  1120: { id: 1120, name: 'Tsurugi [2]', category: 'equip', icon: icon(1120), weight: 120, buyPrice: 51000, sellPrice: 25500, equipSlot: 'weapon', weaponType: 'sword', weaponLevel: 3, atk: 130, slots: 2, reqLevel: 27, allowedJobs: ['merchant', 'thief', 'swordman'], description: 'Arma Nível 3 (1hSword). ATK 130.' },
  1133: { id: 1133, name: 'Fireblend', category: 'equip', icon: icon(1133), weight: 50, buyPrice: 20, sellPrice: 10, equipSlot: 'weapon', weaponType: 'sword', weaponLevel: 4, atk: 100, slots: 0, reqLevel: 40, allowedJobs: ['merchant', 'thief', 'swordman'], description: 'Arma Nível 4 (1hSword). ATK 100.' },
  1147: { id: 1147, name: 'Town Sword [2]', category: 'equip', icon: icon(1147), weight: 80, buyPrice: 42000, sellPrice: 21000, equipSlot: 'weapon', weaponType: 'sword', weaponLevel: 3, atk: 100, slots: 2, reqLevel: 30, allowedJobs: ['novice'], description: 'Arma Nível 3 (1hSword). ATK 100.' },
  1148: { id: 1148, name: 'Star Dust Blade [1]', category: 'equip', icon: icon(1148), weight: 100, buyPrice: 20, sellPrice: 10, equipSlot: 'weapon', weaponType: 'sword', weaponLevel: 4, atk: 140, slots: 1, reqLevel: 45, allowedJobs: ['novice'], description: 'Arma Nível 4 (1hSword). ATK 140.' },
  1205: { id: 1205, name: 'Cutter [4]', category: 'equip', icon: icon(1205), weight: 50, buyPrice: 1250, sellPrice: 625, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 1, atk: 30, slots: 4, reqLevel: 1, allowedJobs: ['merchant', 'archer', 'thief', 'swordman', 'mage', 'novice'], description: 'Arma Nível 1 (Dagger). ATK 30.' },
  1210: { id: 1210, name: 'Dirk [2]', category: 'equip', icon: icon(1210), weight: 50, buyPrice: 8500, sellPrice: 4250, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 2, atk: 59, slots: 2, reqLevel: 12, allowedJobs: ['merchant', 'archer', 'thief', 'swordman', 'mage', 'novice'], description: 'Arma Nível 2 (Dagger). ATK 59.' },
  1211: { id: 1211, name: 'Dirk [3]', category: 'equip', icon: icon(1211), weight: 50, buyPrice: 8500, sellPrice: 4250, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 2, atk: 59, slots: 3, reqLevel: 12, allowedJobs: ['merchant', 'archer', 'thief', 'swordman', 'mage', 'novice'], description: 'Arma Nível 2 (Dagger). ATK 59.' },
  1213: { id: 1213, name: 'Dagger [2]', category: 'equip', icon: icon(1213), weight: 60, buyPrice: 14000, sellPrice: 7000, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 2, atk: 73, slots: 2, reqLevel: 12, allowedJobs: ['merchant', 'archer', 'thief', 'swordman', 'mage', 'novice'], description: 'Arma Nível 2 (Dagger). ATK 73.' },
  1216: { id: 1216, name: 'Stiletto [2]', category: 'equip', icon: icon(1216), weight: 70, buyPrice: 19500, sellPrice: 9750, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 2, atk: 87, slots: 2, reqLevel: 12, allowedJobs: ['merchant', 'archer', 'thief', 'swordman', 'mage', 'novice'], description: 'Arma Nível 2 (Dagger). ATK 87.' },
  1217: { id: 1217, name: 'Stiletto [3]', category: 'equip', icon: icon(1217), weight: 70, buyPrice: 19500, sellPrice: 9750, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 2, atk: 87, slots: 3, reqLevel: 12, allowedJobs: ['merchant', 'archer', 'thief', 'swordman', 'mage', 'novice'], description: 'Arma Nível 2 (Dagger). ATK 87.' },
  1219: { id: 1219, name: 'Gladius [2]', category: 'equip', icon: icon(1219), weight: 70, buyPrice: 43000, sellPrice: 21500, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 3, atk: 105, slots: 2, reqLevel: 24, allowedJobs: ['merchant', 'archer', 'thief', 'swordman', 'mage'], description: 'Arma Nível 3 (Dagger). ATK 105.' },
  1222: { id: 1222, name: 'Damascus [1]', category: 'equip', icon: icon(1222), weight: 80, buyPrice: 49000, sellPrice: 24500, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 3, atk: 118, slots: 1, reqLevel: 24, allowedJobs: ['merchant', 'archer', 'thief', 'swordman', 'mage'], description: 'Arma Nível 3 (Dagger). ATK 118.' },
  1223: { id: 1223, name: 'Fortune Sword', category: 'equip', icon: icon(1223), weight: 50, buyPrice: 20, sellPrice: 10, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 4, atk: 90, slots: 0, reqLevel: 24, allowedJobs: ['merchant', 'archer', 'thief', 'swordman', 'mage'], description: 'Arma Nível 4 (Dagger). ATK 90.' },
  1226: { id: 1226, name: 'Damascus [2]', category: 'equip', icon: icon(1226), weight: 80, sellPrice: 24500, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 3, atk: 118, slots: 2, reqLevel: 24, allowedJobs: ['merchant', 'archer', 'thief', 'swordman', 'mage'], description: 'Arma Nível 3 (Dagger) rara com 2 slots dropada por monstros. ATK 118.' },
  1236: { id: 1236, name: 'Sucsamad', category: 'equip', icon: icon(1236), weight: 80, buyPrice: 20, sellPrice: 10, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 4, atk: 140, slots: 0, reqLevel: 36, allowedJobs: ['merchant', 'archer', 'thief', 'swordman', 'mage'], description: 'Arma Nível 4 (Dagger). ATK 140.' },
  1253: { id: 1253, name: 'Katar [2]', category: 'equip', icon: icon(1253), weight: 120, buyPrice: 41000, sellPrice: 20500, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true, weaponLevel: 3, atk: 148, slots: 2, reqLevel: 33, allowedJobs: ['thief'], description: 'Arma Nível 3 (Katar). ATK 148.' },
  1257: { id: 1257, name: 'Katar of Quaking', category: 'equip', icon: icon(1257), weight: 120, buyPrice: 45000, sellPrice: 22500, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true, weaponLevel: 3, atk: 105, slots: 0, reqLevel: 55, allowedJobs: ['thief'], description: 'Arma Nível 3 (Katar). ATK 105.' },
  1258: { id: 1258, name: 'Katar of Raging Blaze', category: 'equip', icon: icon(1258), weight: 120, buyPrice: 45000, sellPrice: 22500, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true, weaponLevel: 3, atk: 105, slots: 0, reqLevel: 55, allowedJobs: ['thief'], description: 'Arma Nível 3 (Katar). ATK 105.' },
  1355: { id: 1355, name: 'Hammer [3]', category: 'equip', icon: icon(1355), weight: 200, buyPrice: 15500, sellPrice: 7750, equipSlot: 'weapon', weaponType: 'axe', twoHanded: true, weaponLevel: 2, atk: 120, slots: 3, reqLevel: 16, allowedJobs: ['merchant', 'swordman'], description: 'Arma Nível 2 (2hAxe). ATK 120.' },
  1363: { id: 1363, name: 'Bloody Axe', category: 'equip', icon: icon(1363), weight: 400, buyPrice: 20, sellPrice: 10, equipSlot: 'weapon', weaponType: 'axe', twoHanded: true, weaponLevel: 4, atk: 170, slots: 0, reqLevel: 44, allowedJobs: ['merchant', 'swordman'], description: 'Arma Nível 4 (2hAxe). ATK 170.' },
  1371: { id: 1371, name: 'Doom Slayer [1]', category: 'equip', icon: icon(1371), weight: 600, buyPrice: 20, sellPrice: 10, equipSlot: 'weapon', weaponType: 'axe', twoHanded: true, weaponLevel: 4, atk: 10, slots: 1, reqLevel: 80, allowedJobs: ['merchant', 'swordman'], description: 'Arma Nível 4 (2hAxe). ATK 10.' },
  1408: { id: 1408, name: 'Pike [4]', category: 'equip', icon: icon(1408), weight: 100, buyPrice: 3450, sellPrice: 1725, equipSlot: 'weapon', weaponType: 'sword', weaponLevel: 1, atk: 60, slots: 4, reqLevel: 4, allowedJobs: ['swordman'], description: 'Arma Nível 1 (1hSpear). ATK 60.' },
  1451: { id: 1451, name: 'Guisarme [2]', category: 'equip', icon: icon(1451), weight: 100, buyPrice: 13000, sellPrice: 6500, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true, weaponLevel: 2, atk: 84, slots: 2, reqLevel: 18, allowedJobs: ['swordman'], description: 'Arma Nível 2 (2hSpear). ATK 84.' },
  1455: { id: 1455, name: 'Glaive [3]', category: 'equip', icon: icon(1455), weight: 120, buyPrice: 20000, sellPrice: 10000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true, weaponLevel: 2, atk: 104, slots: 3, reqLevel: 18, allowedJobs: ['swordman'], description: 'Arma Nível 2 (2hSpear). ATK 104.' },
  1508: { id: 1508, name: 'Smasher [3]', category: 'equip', icon: icon(1508), weight: 100, buyPrice: 9000, sellPrice: 4500, equipSlot: 'weapon', weaponType: 'mace', weaponLevel: 2, atk: 54, slots: 3, reqLevel: 14, allowedJobs: ['acolyte', 'merchant', 'swordman', 'novice'], description: 'Arma Nível 2 (Mace). ATK 54.' },
  1511: { id: 1511, name: 'Flail [3]', category: 'equip', icon: icon(1511), weight: 90, buyPrice: 16000, sellPrice: 8000, equipSlot: 'weapon', weaponType: 'mace', weaponLevel: 2, atk: 69, slots: 3, reqLevel: 14, allowedJobs: ['acolyte', 'merchant', 'swordman'], description: 'Arma Nível 2 (Mace). ATK 69.' },
  1517: { id: 1517, name: 'Sword Mace [1]', category: 'equip', icon: icon(1517), weight: 120, buyPrice: 50000, sellPrice: 25000, equipSlot: 'weapon', weaponType: 'mace', weaponLevel: 3, atk: 130, slots: 1, reqLevel: 27, allowedJobs: ['acolyte', 'merchant', 'swordman'], description: 'Arma Nível 3 (Mace). ATK 130.' },
  1605: { id: 1605, name: 'Wand [3]', category: 'equip', icon: icon(1605), weight: 40, buyPrice: 2500, sellPrice: 1250, equipSlot: 'weapon', weaponType: 'rod', weaponLevel: 2, atk: 25, matkBonusPct: 15, bonusStats: { int: 1 }, slots: 3, reqLevel: 12, allowedJobs: ['acolyte', 'mage', 'novice'], description: 'Arma Nível 2 (Staff). ATK 25.' },
  1610: { id: 1610, name: 'Arc Wand [1]', category: 'equip', icon: icon(1610), weight: 40, buyPrice: 45000, sellPrice: 22500, equipSlot: 'weapon', weaponType: 'rod', weaponLevel: 3, atk: 60, matkBonusPct: 15, bonusStats: { int: 3 }, slots: 1, reqLevel: 24, allowedJobs: ['acolyte', 'mage'], description: 'Arma Nível 3 (Staff). ATK 60.' },
  1613: { id: 1613, name: 'Mighty Staff', category: 'equip', icon: icon(1613), weight: 70, buyPrice: 20, sellPrice: 10, equipSlot: 'weapon', weaponType: 'rod', weaponLevel: 3, atk: 130, matkBonusPct: 15, bonusStats: { str: 10 }, slots: 0, reqLevel: 24, allowedJobs: ['acolyte', 'mage'], description: 'Arma Nível 3 (Staff). ATK 130.' },
  1622: { id: 1622, name: 'Hypnotist\'s Staff [2]', category: 'equip', icon: icon(1622), weight: 50, buyPrice: 20, sellPrice: 10, equipSlot: 'weapon', weaponType: 'rod', weaponLevel: 3, atk: 70, matkBonusPct: 15, slots: 2, reqLevel: 30, allowedJobs: ['novice'], description: 'Arma Nível 3 (Staff). ATK 70.' },
  1705: { id: 1705, name: 'Composite Bow [4]', category: 'equip', icon: icon(1705), weight: 60, buyPrice: 2500, sellPrice: 1250, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true, weaponLevel: 1, atk: 29, slots: 4, reqLevel: 4, allowedJobs: ['archer', 'thief'], description: 'Arma Nível 1 (Bow). ATK 29.' },
  1707: { id: 1707, name: 'Great Bow [2]', category: 'equip', icon: icon(1707), weight: 100, buyPrice: 10000, sellPrice: 5000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true, weaponLevel: 2, atk: 50, slots: 2, reqLevel: 18, allowedJobs: ['archer', 'thief'], description: 'Arma Nível 2 (Bow). ATK 50.' },
  1710: { id: 1710, name: 'Crossbow [2]', category: 'equip', icon: icon(1710), weight: 90, buyPrice: 17000, sellPrice: 8500, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true, weaponLevel: 2, atk: 65, slots: 2, reqLevel: 18, allowedJobs: ['archer', 'thief'], description: 'Arma Nível 2 (Bow). ATK 65.' },
  1711: { id: 1711, name: 'Crossbow [3]', category: 'equip', icon: icon(1711), weight: 90, buyPrice: 17000, sellPrice: 8500, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true, weaponLevel: 2, atk: 65, slots: 3, reqLevel: 18, allowedJobs: ['archer', 'thief'], description: 'Arma Nível 2 (Bow). ATK 65.' },
  1713: { id: 1713, name: 'Arbalest [1]', category: 'equip', icon: icon(1713), weight: 100, buyPrice: 48000, sellPrice: 24000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true, weaponLevel: 3, atk: 90, slots: 1, reqLevel: 33, allowedJobs: ['archer', 'thief'], description: 'Arma Nível 3 (Bow). ATK 90.' },
  1718: { id: 1718, name: 'Hunter Bow', category: 'equip', icon: icon(1718), weight: 150, buyPrice: 64000, sellPrice: 32000, equipSlot: 'weapon', weaponType: 'bow', twoHanded: true, weaponLevel: 3, atk: 125, slots: 0, reqLevel: 33, allowedJobs: ['archer'], description: 'Arma Nível 3 (Bow). ATK 125.' },
  1753: { id: 1753, name: 'Steel Arrow', category: 'equip', icon: icon(1753), weight: 0.2, buyPrice: 4, sellPrice: 2, equipSlot: 'ammo', ammoElement: 'neutral', atk: 40, allowedJobs: ['archer'], description: 'Munição de Arqueiro (Neutral). ATK +40.' },
  1755: { id: 1755, name: 'Arrow of Wind', category: 'equip', icon: icon(1755), weight: 0.2, buyPrice: 3, sellPrice: 1, equipSlot: 'ammo', ammoElement: 'wind', atk: 30, allowedJobs: ['archer'], description: 'Munição de Arqueiro (Wind). ATK +30.' },
  1756: { id: 1756, name: 'Stone Arrow', category: 'equip', icon: icon(1756), weight: 0.2, buyPrice: 3, sellPrice: 1, equipSlot: 'ammo', ammoElement: 'earth', atk: 30, allowedJobs: ['archer'], description: 'Munição de Arqueiro (Earth). ATK +30.' },
  1763: { id: 1763, name: 'Poison Arrow', category: 'equip', icon: icon(1763), weight: 0.3, buyPrice: 10, sellPrice: 5, equipSlot: 'ammo', ammoElement: 'poison', atk: 1, allowedJobs: ['archer'], description: 'Munição de Arqueiro (Poison). ATK +1.' },
  1765: { id: 1765, name: 'Oridecon Arrow', category: 'equip', icon: icon(1765), weight: 0.3, buyPrice: 30, sellPrice: 15, equipSlot: 'ammo', ammoElement: 'shadow', atk: 50, allowedJobs: ['archer'], description: 'Munição de Arqueiro (Shadow). ATK +50.' },
  1767: { id: 1767, name: 'Arrow of Shadow', category: 'equip', icon: icon(1767), weight: 0.2, buyPrice: 3, sellPrice: 1, equipSlot: 'ammo', ammoElement: 'shadow', atk: 30, allowedJobs: ['archer'], description: 'Munição de Arqueiro (Shadow). ATK +30.' },
  // Iconic Pre-Renewal 2nd-Class Weapons
  1163: { id: 1163, name: 'Claymore [2]', category: 'equip', icon: icon(1163), weight: 250, buyPrice: 74000, sellPrice: 37000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true, weaponLevel: 3, atk: 180, slots: 2, reqLevel: 33, allowedJobs: ['knight', 'crusader'], description: 'Espada de Duas Mãos Nível 3 (Knight/Crusader). ATK 180.' },
  1251: { id: 1251, name: 'Jur [3]', category: 'equip', icon: icon(1251), weight: 80, buyPrice: 19500, sellPrice: 9750, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true, weaponLevel: 2, atk: 125, slots: 3, reqLevel: 18, allowedJobs: ['assassin'], description: 'Katar Nível 2 exclusiva de Mercenário (dobra CRIT). ATK 125.' },
  1351: { id: 1351, name: 'Battle Axe [3]', category: 'equip', icon: icon(1358), weight: 150, buyPrice: 5400, sellPrice: 2700, equipSlot: 'weapon', weaponType: 'axe', twoHanded: true, weaponLevel: 1, atk: 80, slots: 3, reqLevel: 3, allowedJobs: ['merchant', 'swordman'], description: 'Machado de Batalha clássico de Alberta (2 Mãos, Nível 1). ATK 80.' },
  1360: { id: 1360, name: 'Two-Handed Axe [2]', category: 'equip', icon: icon(1360), weight: 250, buyPrice: 55000, sellPrice: 27500, equipSlot: 'weapon', weaponType: 'axe', twoHanded: true, weaponLevel: 3, atk: 185, slots: 2, reqLevel: 33, allowedJobs: ['merchant', 'swordman'], description: 'Machado de Duas Mãos Nível 3 clássico de Alberta. ATK 185.' },
  1407: { id: 1407, name: 'Pike [3]', category: 'equip', icon: icon(1407), weight: 100, buyPrice: 3450, sellPrice: 1725, equipSlot: 'weapon', weaponType: 'sword', weaponLevel: 1, atk: 60, slots: 3, reqLevel: 4, allowedJobs: ['swordman', 'knight', 'crusader'], description: 'Lança de 1 Mão Nível 1 (permite usar Escudo!). ATK 60.' },
  1410: { id: 1410, name: 'Lance [1]', category: 'equip', icon: icon(1410), weight: 250, buyPrice: 60000, sellPrice: 30000, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true, weaponLevel: 3, atk: 185, slots: 1, reqLevel: 33, allowedJobs: ['knight', 'crusader'], description: 'Lança de Duas Mãos Nível 3 (Knight/Crusader). ATK 185.' },
  1520: { id: 1520, name: 'Sword Mace [1]', category: 'equip', icon: icon(1520), weight: 120, buyPrice: 50000, sellPrice: 25000, equipSlot: 'weapon', weaponType: 'mace', weaponLevel: 3, atk: 130, slots: 1, reqLevel: 27, allowedJobs: ['priest', 'monk', 'knight', 'crusader', 'blacksmith', 'alchemist'], description: 'Maça Nível 3 clássica de Sacerdote/Monge. ATK 130.' },
  1550: { id: 1550, name: 'Book [3]', category: 'equip', icon: icon(1550), weight: 60, buyPrice: 30000, sellPrice: 15000, equipSlot: 'weapon', weaponType: 'rod', weaponLevel: 2, atk: 85, matkBonusPct: 15, bonusStats: { int: 2 }, slots: 3, reqLevel: 14, allowedJobs: ['sage', 'priest'], description: 'Livro Nível 2 clássico de Sábio (ATK 85, MATK +15%, INT +2).' },
  1551: { id: 1551, name: 'Bible [2]', category: 'equip', icon: icon(1551), weight: 100, buyPrice: 60000, sellPrice: 30000, equipSlot: 'weapon', weaponType: 'rod', weaponLevel: 3, atk: 115, matkBonusPct: 18, bonusStats: { int: 3 }, slots: 2, reqLevel: 27, allowedJobs: ['sage', 'priest'], description: 'Livro Sagrado Nível 3 (ATK 115, MATK +18%, INT +3).' },
  1611: { id: 1611, name: 'Arc Wand [2]', category: 'equip', icon: icon(1611), weight: 40, buyPrice: 45000, sellPrice: 22500, equipSlot: 'weapon', weaponType: 'rod', weaponLevel: 3, atk: 60, matkBonusPct: 18, bonusStats: { int: 3 }, slots: 2, reqLevel: 24, allowedJobs: ['wizard', 'sage', 'priest'], description: 'Cajado Nível 3 de Bruxo/Sábio/Sacerdote. MATK +18%, INT +3.' },
  1616: { id: 1616, name: 'Staff of Wing', category: 'equip', icon: icon(1616), weight: 50, buyPrice: 82000, sellPrice: 41000, equipSlot: 'weapon', weaponType: 'rod', weaponLevel: 3, atk: 65, matkBonusPct: 22, bonusStats: { int: 4, dex: 2 }, slots: 0, reqLevel: 40, allowedJobs: ['wizard', 'sage'], description: 'Cajado Nível 3 alado de Bruxo/Sábio. MATK +22%, INT +4, DEX +2.' },
  1801: { id: 1801, name: 'Waghnak [4]', category: 'equip', icon: icon(1801), weight: 40, buyPrice: 8000, sellPrice: 4000, equipSlot: 'weapon', weaponType: 'mace', weaponLevel: 1, atk: 30, slots: 4, reqLevel: 4, allowedJobs: ['monk', 'priest'], description: 'Soqueira Nível 1 com 4 slots (Monge). ATK 30.' },
  1803: { id: 1803, name: 'Knuckle Duster [3]', category: 'equip', icon: icon(1803), weight: 45, buyPrice: 25000, sellPrice: 12500, equipSlot: 'weapon', weaponType: 'mace', weaponLevel: 2, atk: 50, slots: 3, reqLevel: 12, allowedJobs: ['monk', 'priest'], description: 'Soqueira Nível 2 clássica de Monge. ATK 50.' },
  1807: { id: 1807, name: 'Fist [1]', category: 'equip', icon: icon(1807), weight: 65, buyPrice: 53000, sellPrice: 26500, equipSlot: 'weapon', weaponType: 'mace', weaponLevel: 3, atk: 115, slots: 1, reqLevel: 24, allowedJobs: ['monk', 'priest'], description: 'Soqueira Nível 3 de alto impacto (Monge). ATK 115.' },
  1901: { id: 1901, name: 'Violin [4]', category: 'equip', icon: icon(1901), weight: 70, buyPrice: 4000, sellPrice: 2000, equipSlot: 'weapon', weaponType: 'bow', weaponLevel: 1, atk: 50, slots: 4, reqLevel: 2, allowedJobs: ['bard'], description: 'Instrumento Musical Nível 1 de Bardo (4 slots). ATK 50.' },
  1905: { id: 1905, name: 'Lute [3]', category: 'equip', icon: icon(1905), weight: 120, buyPrice: 24500, sellPrice: 12250, equipSlot: 'weapon', weaponType: 'bow', weaponLevel: 2, atk: 105, bonusStats: { dex: 2 }, slots: 3, reqLevel: 14, allowedJobs: ['bard'], description: 'Alaúde Nível 2 clássico de Bardo. ATK 105, DEX +2.' },
  1950: { id: 1950, name: 'Rope [4]', category: 'equip', icon: icon(1950), weight: 40, buyPrice: 2500, sellPrice: 1250, equipSlot: 'weapon', weaponType: 'bow', weaponLevel: 1, atk: 45, slots: 4, reqLevel: 3, allowedJobs: ['dancer'], description: 'Chicote Nível 1 de Odalisca (4 slots). ATK 45.' },
  1954: { id: 1954, name: 'Whip [3]', category: 'equip', icon: icon(1954), weight: 70, buyPrice: 24500, sellPrice: 12250, equipSlot: 'weapon', weaponType: 'bow', weaponLevel: 2, atk: 105, bonusStats: { agi: 2 }, slots: 3, reqLevel: 16, allowedJobs: ['dancer'], description: 'Chicote Nível 2 clássico de Odalisca. ATK 105, AGI +2.' },
  2106: { id: 2106, name: 'Shield [1]', category: 'equip', icon: icon(2106), weight: 130, sellPrice: 28000, equipSlot: 'shield', def: 6, slots: 1, reqLevel: 1, allowedJobs: ['swordman'], description: 'Escudo pesado com 1 slot dropado por monstros. DEF +6.' },
  2107: { id: 2107, name: 'Mirror Shield', category: 'equip', icon: icon(2107), weight: 100, buyPrice: 60000, sellPrice: 30000, equipSlot: 'shield', def: 4, mdef: 5, slots: 0, reqLevel: 1, allowedJobs: ['swordman'], description: 'Equipamento clássico de Midgard (shield). DEF +4.' },
  2111: { id: 2111, name: 'Sacred Mission', category: 'equip', icon: icon(2111), weight: 160, buyPrice: 128000, sellPrice: 64000, equipSlot: 'shield', def: 5, slots: 0, reqLevel: 83, allowedJobs: ['swordman'], description: 'Equipamento clássico de Midgard (shield). DEF +5.' },
  2206: { id: 2206, name: 'Wedding Veil', category: 'equip', icon: icon(2206), weight: 10, buyPrice: 23000, sellPrice: 11500, equipSlot: 'headTop', def: 1, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (headTop). DEF +1.' },
  2207: { id: 2207, name: 'Fancy Flower', category: 'equip', icon: icon(2207), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headTop', def: 1, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (headTop). DEF +1.' },
  2208: { id: 2208, name: 'Ribbon', category: 'equip', icon: icon(2208), weight: 10, buyPrice: 800, sellPrice: 400, equipSlot: 'headTop', def: 1, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (headTop). DEF +1.' },
  2211: { id: 2211, name: 'Bandana', category: 'equip', icon: icon(2211), weight: 10, buyPrice: 400, sellPrice: 200, equipSlot: 'headTop', def: 1, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (headTop). DEF +1.' },
  2212: { id: 2212, name: 'Eye Patch', category: 'equip', icon: icon(2212), weight: 10, buyPrice: 1000, sellPrice: 500, equipSlot: 'headMid', def: 1, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (Headgear Middle). DEF +1.' },
  2218: { id: 2218, name: 'Flu Mask', category: 'equip', icon: icon(2218), weight: 10, buyPrice: 300, sellPrice: 150, equipSlot: 'headLow', def: 1, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (Headgear Lower). DEF +1.' },
  2232: { id: 2232, name: 'Circlet', category: 'equip', icon: icon(2232), weight: 30, buyPrice: 7500, sellPrice: 3750, equipSlot: 'headTop', def: 3, mdef: 3, slots: 0, reqLevel: 1, allowedJobs: ['acolyte', 'mage'], description: 'Equipamento clássico de Midgard (Headgear Upper). DEF +3.' },
  2244: { id: 2244, name: 'Big Ribbon', category: 'equip', icon: icon(2244), weight: 20, buyPrice: 15000, sellPrice: 7500, equipSlot: 'headTop', def: 2, slots: 0, reqLevel: 1, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Equipamento clássico de Midgard (Headgear Upper). DEF +2.' },
  2245: { id: 2245, name: 'Sweet Gent', category: 'equip', icon: icon(2245), weight: 40, buyPrice: 15000, sellPrice: 7500, equipSlot: 'headTop', def: 3, slots: 0, reqLevel: 1, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Equipamento clássico de Midgard (Headgear Upper). DEF +3.' },
  2248: { id: 2248, name: 'Western Grace', category: 'equip', icon: icon(2248), weight: 40, buyPrice: 15000, sellPrice: 7500, equipSlot: 'headTop', def: 3, slots: 0, reqLevel: 1, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Equipamento clássico de Midgard (Headgear Upper). DEF +3.' },
  2259: { id: 2259, name: 'Mini Propeller', category: 'equip', icon: icon(2259), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headTop', def: 1, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (Headgear Upper). DEF +1.' },
  2263: { id: 2263, name: 'Zorro Masque', category: 'equip', icon: icon(2263), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headMid', def: 1, slots: 0, reqLevel: 1, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Equipamento clássico de Midgard (Headgear Middle). DEF +1.' },
  2268: { id: 2268, name: 'Pipe', category: 'equip', icon: icon(2268), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headLow', def: 1, slots: 0, reqLevel: 1, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Equipamento clássico de Midgard (Headgear Lower). DEF +1.' },
  2272: { id: 2272, name: 'Stop Post', category: 'equip', icon: icon(2272), weight: 40, buyPrice: 20, sellPrice: 10, equipSlot: 'headTop', def: 1, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (Headgear Upper). DEF +1.' },
  2275: { id: 2275, name: 'Red Bandana', category: 'equip', icon: icon(2275), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headTop', def: 2, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (Headgear Upper). DEF +2.' },
  2288: { id: 2288, name: 'Mr. Scream', category: 'equip', icon: icon(2288), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headMid', def: 1, slots: 0, reqLevel: 1, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Equipamento clássico de Midgard (Headgear Middle). DEF +1.' },
  2289: { id: 2289, name: 'Poo Poo Hat', category: 'equip', icon: icon(2289), weight: 70, buyPrice: 20, sellPrice: 10, equipSlot: 'headTop', def: 1, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (Headgear Upper). DEF +1.' },
  2291: { id: 2291, name: 'Masquerade', category: 'equip', icon: icon(2291), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headMid', def: 1, slots: 0, reqLevel: 1, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Equipamento clássico de Midgard (Headgear Middle). DEF +1.' },
  2297: { id: 2297, name: 'Goblin Mask', category: 'equip', icon: icon(2297), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headMid', def: 1, slots: 0, reqLevel: 1, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Equipamento clássico de Midgard (Headgear Middle). DEF +1.' },
  2310: { id: 2310, name: 'Mink Coat', category: 'equip', icon: icon(2311), weight: 230, buyPrice: 40000, sellPrice: 20000, equipSlot: 'armor', def: 6, slots: 0, reqLevel: 30, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Casaco de pele luxuoso e resistente vendido em NPC (sem slot). DEF +6.' },
  2311: { id: 2311, name: 'Mink Coat [1]', category: 'equip', icon: icon(2311), weight: 230, sellPrice: 20000, equipSlot: 'armor', def: 6, slots: 1, reqLevel: 30, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Casaco de pele raro com 1 slot dropado por monstros. DEF +6.' },
  2316: { id: 2316, name: 'Full Plate', category: 'equip', icon: icon(2316), weight: 450, buyPrice: 80000, sellPrice: 40000, equipSlot: 'armor', def: 10, slots: 0, reqLevel: 40, allowedJobs: ['swordman'], description: 'Armadura completa de placas de aço (sem slot). DEF +10.' },
  2317: { id: 2317, name: 'Full Plate [1]', category: 'equip', icon: icon(2317), weight: 450, sellPrice: 40000, equipSlot: 'armor', def: 10, slots: 1, reqLevel: 40, allowedJobs: ['swordman'], description: 'Armadura completa de placas rara com 1 slot dropada por monstros. DEF +10.' },
  2329: { id: 2329, name: 'Wooden Mail [1]', category: 'equip', icon: icon(2329), weight: 100, sellPrice: 2750, equipSlot: 'armor', def: 4, slots: 1, reqLevel: 1, allowedJobs: ['merchant', 'swordman'], description: 'Armadura de madeira com 1 slot dropada por monstros. DEF +4.' },
  2330: { id: 2330, name: 'Tights', category: 'equip', icon: icon(2330), weight: 50, buyPrice: 71000, sellPrice: 35500, equipSlot: 'armor', def: 6, bonusStats: { dex: 1 }, slots: 0, reqLevel: 45, allowedJobs: ['archer'], description: 'Equipamento clássico de Midgard (armor). DEF +6.' },
  2332: { id: 2332, name: 'Silver Robe', category: 'equip', icon: icon(2332), weight: 70, buyPrice: 7000, sellPrice: 3500, equipSlot: 'armor', def: 4, mdef: 0, slots: 0, reqLevel: 1, allowedJobs: ['mage'], description: 'Equipamento clássico de Midgard (armor). DEF +4.' },
  2335: { id: 2335, name: 'Thief Clothes', category: 'equip', icon: icon(2335), weight: 10, buyPrice: 74000, sellPrice: 37000, equipSlot: 'armor', def: 6, bonusStats: { agi: 1 }, slots: 0, reqLevel: 1, allowedJobs: ['thief'], description: 'Equipamento clássico de Midgard (armor). DEF +6.' },
  2338: { id: 2338, name: 'Wedding Dress', category: 'equip', icon: icon(2338), weight: 50, buyPrice: 43000, sellPrice: 21500, equipSlot: 'armor', def: 1, slots: 0, reqLevel: 1, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Equipamento clássico de Midgard (armor). DEF +1.' },
  2508: { id: 2508, name: 'Ragamuffin Manteau', category: 'equip', icon: icon(2508), weight: 50, buyPrice: 56000, sellPrice: 28000, equipSlot: 'garment', def: 1, slots: 0, reqLevel: 1, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Equipamento clássico de Midgard (garment). DEF +1.' },
  2521: { id: 2521, name: 'Angelic Cardigan [1]', category: 'equip', icon: icon(2521), weight: 40, buyPrice: 10000, sellPrice: 5000, equipSlot: 'garment', def: 2, slots: 1, reqLevel: 20, allowedJobs: ['novice'], description: 'Equipamento clássico de Midgard (garment). DEF +2.' },
  2601: { id: 2601, name: 'Ring', category: 'equip', icon: icon(2621), weight: 10, buyPrice: 30000, sellPrice: 15000, equipSlot: 'acc1', def: 1, bonusStats: { str: 2 }, slots: 0, reqLevel: 20, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Anel de força clássico vendido em NPC (sem slot). DEF +1, STR +2.' },
  2602: { id: 2602, name: 'Earring', category: 'equip', icon: icon(2602), weight: 10, buyPrice: 30000, sellPrice: 15000, equipSlot: 'acc1', def: 1, bonusStats: { int: 2 }, slots: 0, reqLevel: 20, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Equipamento clássico de Midgard (acc1). DEF +1.' },
  2606: { id: 2606, name: 'Clip', category: 'equip', icon: icon(2607), weight: 10, buyPrice: 30000, sellPrice: 15000, equipSlot: 'acc1', def: 1, bonusSp: 10, slots: 0, reqLevel: 1, description: 'Presilha arcana vendida em NPC (sem slot). DEF +1, Max SP +10.' },
  2607: { id: 2607, name: 'Clip [1]', category: 'equip', icon: icon(2607), weight: 10, sellPrice: 15000, equipSlot: 'acc1', def: 1, bonusSp: 10, slots: 1, reqLevel: 1, description: 'Presilha rara com 1 slot dropada por monstros. DEF +1, Max SP +10.' },
  2621: { id: 2621, name: 'Ring [1]', category: 'equip', icon: icon(2621), weight: 20, sellPrice: 15000, equipSlot: 'acc1', def: 1, bonusStats: { str: 1 }, slots: 1, reqLevel: 90, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Anel raro com 1 slot dropado por monstros. DEF +1, STR +1.' },
  2628: { id: 2628, name: 'Novice Armlet [1]', category: 'equip', icon: icon(2628), weight: 20, buyPrice: 400, sellPrice: 200, equipSlot: 'acc1', def: 1, slots: 1, reqLevel: 1, allowedJobs: ['novice'], description: 'Equipamento clássico de Midgard (acc1). DEF +1.' },
  4014: { id: 4014, name: 'Roda Frog Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Roda Frog Card). Compound on: Armor.' },
  4032: { id: 4032, name: 'Ambernite Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Ambernite Card). Compound on: Shield.' },
  4034: { id: 4034, name: 'Wormtail Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Wormtail Card). Compound on: Accessory.' },
  4037: { id: 4037, name: 'Snake Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Snake Card). Compound on: Weapon.' },
  4042: { id: 4042, name: 'Steel Chonchon Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Steel Chonchon Card). Compound on: Armor.' },
  4052: { id: 4052, name: 'Elder Willow Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Elder Willow Card). Compound on: Headgear.' },
  4056: { id: 4056, name: 'Dustiness Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Dustiness Card). Compound on: Garment.' },
  4060: { id: 4060, name: 'Goblin Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Goblin Card). Compound on: Weapon.' },
  4062: { id: 4062, name: 'Anacondaq Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Anacondaq Card). Compound on: Weapon.' },
  4070: { id: 4070, name: 'Eggyra Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Eggyra Card). Compound on: Footgear.' },
  4072: { id: 4072, name: 'Golem Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Golem Card). Compound on: Weapon.' },
  4074: { id: 4074, name: 'Bigfoot Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Bigfoot Card). Compound on: Shield.' },
  4076: { id: 4076, name: 'Magnolia Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Magnolia Card). Compound on: Weapon.' },
  4081: { id: 4081, name: 'Hode Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Hode Card). Compound on: Garment.' },
  4082: { id: 4082, name: 'Desert Wolf Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Desert Wolf Card). Compound on: Weapon.' },
  4088: { id: 4088, name: 'Frilldora Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Frilldora Card). Compound on: Garment.' },
  4091: { id: 4091, name: 'Kobold Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Kobold Card). Compound on: Accessory.' },
  4098: { id: 4098, name: 'Dokebi Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Dokebi Card). Compound on: Armor.' },
  4101: { id: 4101, name: 'Sandman Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Sandman Card). Compound on: Armor.' },
  4115: { id: 4115, name: 'Hunter Fly Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Hunter Fly Card). Compound on: Weapon.' },
  4120: { id: 4120, name: 'Sky Petite Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Sky Petite Card). Compound on: Shield.' },
  4121: { id: 4121, name: 'Phreeoni Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Phreeoni Card). Compound on: Weapon.' },
  4123: { id: 4123, name: 'Eddga Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Eddga Card). Compound on: Footgear.' },
  4135: { id: 4135, name: 'Orc Lord Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Orc Lord Card). Compound on: Armor.' },
  4155: { id: 4155, name: 'Goblin Leader Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Goblin Leader Card). Compound on: Weapon.' },
  4157: { id: 4157, name: 'Goblin Archer Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Goblin Archer Card). Compound on: Weapon.' },
  4159: { id: 4159, name: 'Nine Tail Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Nine Tail Card). Compound on: Garment.' },
  4178: { id: 4178, name: 'Dragon Tail Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Dragon Tail Card). Compound on: Garment.' },
  4179: { id: 4179, name: 'Dragon Fly Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Dragon Fly Card). Compound on: Garment.' },
  4183: { id: 4183, name: 'Vagabond Wolf Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Vagabond Wolf Card). Compound on: Garment.' },
  4184: { id: 4184, name: 'Lava Golem Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Lava Golem Card). Compound on: Weapon.' },
  4192: { id: 4192, name: 'Rotar Zairo Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Rotar Zairo Card). Compound on: Weapon.' },
  4223: { id: 4223, name: 'Stalactic Golem Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Stalactic Golem Card). Compound on: Headgear.' },
  4255: { id: 4255, name: 'Orc Lady Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Orc Lady Card). Compound on: Weapon.' },
  4256: { id: 4256, name: 'Orc Archer Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Orc Archer Card). Compound on: Accessory.' },
  4257: { id: 4257, name: 'Wild Rose Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Wild Rose Card). Compound on: Footgear.' },
  4283: { id: 4283, name: 'Greatest General Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Greatest General Card). Compound on: Accessory.' },
  4291: { id: 4291, name: 'Kobold Leader Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Kobold Leader Card). Compound on: Weapon.' },
  4292: { id: 4292, name: 'Kobold Archer Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Kobold Archer Card). Compound on: Weapon.' },
  4306: { id: 4306, name: 'Toad Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Toad Card). Compound on: Garment.' },
  4322: { id: 4322, name: 'High Orc Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (High Orc Card). Compound on: Shield.' },
  4375: { id: 4375, name: 'Orc Baby Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Orc Baby Card). Compound on: Garment.' },
  5007: { id: 5007, name: 'Grand Circlet', category: 'equip', icon: icon(5007), weight: 20, buyPrice: 20, sellPrice: 10, equipSlot: 'headTop', def: 3, slots: 0, reqLevel: 55, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], description: 'Equipamento clássico de Midgard (headTop). DEF +3.' },
  5010: { id: 5010, name: 'Indian Fillet', category: 'equip', icon: icon(5010), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headTop', def: 3, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (headTop). DEF +3.' },
  5015: { id: 5015, name: 'Egg Shell', category: 'equip', icon: icon(5015), weight: 20, buyPrice: 20, sellPrice: 10, equipSlot: 'headTop', def: 3, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (headTop). DEF +3.' },
  5037: { id: 5037, name: 'Nut Shell', category: 'equip', icon: icon(5037), weight: 15, buyPrice: 20, sellPrice: 10, equipSlot: 'headTop', def: 4, slots: 0, reqLevel: 5, description: 'Equipamento clássico de Midgard (headTop). DEF +4.' },
  5087: { id: 5087, name: 'Poker Face', category: 'equip', icon: icon(5087), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headMid', def: 1, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (Headgear Middle). DEF +1.' },
  5088: { id: 5088, name: 'Surprised Mask', category: 'equip', icon: icon(5088), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headMid', def: 1, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (Headgear Middle). DEF +1.' },
  5089: { id: 5089, name: 'Annoyed Mask', category: 'equip', icon: icon(5089), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headMid', def: 1, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (Headgear Middle). DEF +1.' },
  5090: { id: 5090, name: 'Goblin Leader Mask', category: 'equip', icon: icon(5090), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headMid', def: 2, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (Headgear Middle). DEF +2.' },
  5113: { id: 5113, name: 'Angry Snarl', category: 'equip', icon: icon(5113), weight: 5, buyPrice: 20, sellPrice: 10, equipSlot: 'headLow', def: 1, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (Headgear Lower). DEF +1.' },
  5118: { id: 5118, name: 'Puppy Headband', category: 'equip', icon: icon(5118), weight: 10, buyPrice: 20, sellPrice: 10, equipSlot: 'headTop', def: 2, slots: 0, reqLevel: 1, description: 'Equipamento clássico de Midgard (headTop). DEF +2.' },
  5125: { id: 5125, name: 'Angel\'s Kiss [1]', category: 'equip', icon: icon(5125), weight: 30, buyPrice: 10000, sellPrice: 5000, equipSlot: 'headTop', def: 3, slots: 1, reqLevel: 50, allowedJobs: ['novice'], description: 'Equipamento clássico de Midgard (headTop). DEF +3.' },
  // Iconic Classic Pre-Renewal Cosmetic Headgears (Ep <= 11)
  2213: { id: 2213, name: 'Kitty Band', category: 'equip', icon: icon(2213), weight: 10, sellPrice: 10, equipSlot: 'headTop', def: 2, slots: 0, reqLevel: 1, description: 'Tiara clássica com orelhas de gato. Visual querido pelos aventureiros de Rune-Midgarts (DEF +2).' },
  2214: { id: 2214, name: 'Bunny Band', category: 'equip', icon: icon(2214), weight: 10, sellPrice: 10, equipSlot: 'headTop', def: 2, slots: 0, reqLevel: 1, bonusStats: { luk: 2 }, description: 'Tiara com orelhas de coelho que traz boa sorte. DEF +2, LUK +2.' },
  2236: { id: 2236, name: "Santa's Hat", category: 'equip', icon: icon(2236), weight: 10, sellPrice: 10, equipSlot: 'headTop', def: 1, mdef: 1, slots: 0, reqLevel: 1, bonusStats: { luk: 1 }, description: 'Gorro festivo clássico de Lutie. DEF +1, MDEF +1, LUK +1.' },
  2264: { id: 2264, name: 'Munak Hat', category: 'equip', icon: icon(2264), weight: 30, sellPrice: 10, equipSlot: 'headTop', def: 5, slots: 0, reqLevel: 1, description: 'Chapéu tradicional da Caverna de Payon. DEF +5.' },
  2280: { id: 2280, name: 'Sakkat', category: 'equip', icon: icon(2280), weight: 30, sellPrice: 10, equipSlot: 'headTop', def: 3, slots: 0, reqLevel: 1, bonusStats: { agi: 1 }, description: 'Chapéu cônico de palha de Payon muito apreciado por mercenários e arqueiros. DEF +3, AGI +1.' },
  2285: { id: 2285, name: 'Apple of Archer', category: 'equip', icon: icon(2285), weight: 20, sellPrice: 10, equipSlot: 'headTop', def: 0, slots: 0, reqLevel: 30, allowedJobs: ['swordman', 'archer', 'mage', 'thief', 'merchant', 'acolyte'], bonusStats: { dex: 3 }, description: 'Maçã perfurada por uma flecha lendária. DEX +3.' },
  5035: { id: 5035, name: 'Poring Hat', category: 'equip', icon: icon(5035), weight: 70, sellPrice: 10, equipSlot: 'headTop', def: 2, slots: 0, reqLevel: 1, bonusStats: { luk: 2 }, description: 'Chapéu fofo em formato de Poring! Um dos visuais mais icônicos de Midgard. DEF +2, LUK +2.' },
  5058: { id: 5058, name: 'Drooping Cat', category: 'equip', icon: icon(5058), weight: 50, sellPrice: 10, equipSlot: 'headTop', def: 1, mdef: 5, slots: 0, reqLevel: 1, description: 'Um gatinho sonolento descansando sobre a cabeça. DEF +1, MDEF +5.' },
  7002: { id: 7002, name: 'Ogre Tooth', category: 'etc', icon: icon(7002), weight: 1, sellPrice: 329, description: 'Item de drop clássico de Midgard (Ogre Tooth).' },
  7004: { id: 7004, name: 'Mud Lump', category: 'etc', icon: icon(7004), weight: 1, sellPrice: 438, description: 'Item de drop clássico de Midgard (Mud Lump).' },
  7021: { id: 7021, name: 'Foolishness of the Blind', category: 'etc', icon: icon(7021), weight: 1, sellPrice: 10, description: 'Item de drop clássico de Midgard (Foolishness of the Blind).' },
  7030: { id: 7030, name: 'Claw of Desert Wolf', category: 'etc', icon: icon(7030), weight: 1, sellPrice: 104, description: 'Item de drop clássico de Midgard (Claw of Desert Wolf).' },
  7031: { id: 7031, name: 'Old Frying Pan', category: 'etc', icon: icon(7031), weight: 1, sellPrice: 98, description: 'Item de drop clássico de Midgard (Old Frying Pan).' },
  7032: { id: 7032, name: 'Piece of Egg Shell', category: 'etc', icon: icon(7032), weight: 1, sellPrice: 84, description: 'Item de drop clássico de Midgard (Piece of Egg Shell).' },
  7043: { id: 7043, name: 'Fine Sand', category: 'etc', icon: icon(7043), weight: 1, sellPrice: 50, description: 'Item de drop clássico de Midgard (Fine Sand).' },
  7053: { id: 7053, name: 'Cyfar', category: 'etc', icon: icon(7053), weight: 1, sellPrice: 386, description: 'Item de drop clássico de Midgard (Cyfar).' },
  7054: { id: 7054, name: 'Brigan', category: 'etc', icon: icon(7054), weight: 1, sellPrice: 373, description: 'Item de drop clássico de Midgard (Brigan).' },
  7064: { id: 7064, name: 'Wing of Dragonfly', category: 'etc', icon: icon(7064), weight: 1, sellPrice: 260, description: 'Item de drop clássico de Midgard (Wing of Dragonfly).' },
  7096: { id: 7096, name: 'Lava', category: 'etc', icon: icon(7096), weight: 1, sellPrice: 554, description: 'Item de drop clássico de Midgard (Lava).' },
  7097: { id: 7097, name: 'Burning Heart', category: 'etc', icon: icon(7097), weight: 1, sellPrice: 462, description: 'Item de drop clássico de Midgard (Burning Heart).' },
  7126: { id: 7126, name: 'Large Jellopy', category: 'etc', icon: icon(7126), weight: 1, sellPrice: 420, description: 'Item de drop clássico de Midgard (Large Jellopy).' },
  7269: { id: 7269, name: 'Pinafore', category: 'etc', icon: icon(7269), weight: 1, sellPrice: 480, description: 'Item de drop clássico de Midgard (Pinafore).' },
  7270: { id: 7270, name: 'Nursing Bottle', category: 'etc', icon: icon(7270), weight: 1, sellPrice: 550, description: 'Item de drop clássico de Midgard (Nursing Bottle).' },
  7477: { id: 7477, name: 'Level 6 Cookbook', category: 'etc', icon: icon(7477), weight: 1, sellPrice: 500, description: 'Item de drop clássico de Midgard (Level 6 Cookbook).' },
  10004: { id: 10004, name: 'Pacifier', category: 'etc', icon: icon(10004), weight: 1, sellPrice: 10, description: 'Item de drop clássico de Midgard (Pacifier).' },
  10015: { id: 10015, name: 'Green Lace', category: 'etc', icon: icon(10015), weight: 1, sellPrice: 10, description: 'Item de drop clássico de Midgard (Green Lace).' },
  12127: { id: 12127, name: 'Professional Cooking Kit', category: 'usable', icon: icon(12127), weight: 5, buyPrice: 2000, sellPrice: 1000, description: 'Item consumível clássico de Ragnarok Online (Professional Cooking Kit).' },
  13006: { id: 13006, name: 'Khukri', category: 'equip', icon: icon(13006), weight: 60, buyPrice: 240000, sellPrice: 120000, equipSlot: 'weapon', weaponType: 'dagger', weaponLevel: 3, atk: 150, slots: 0, reqLevel: 65, description: 'Arma Nível 3 (Dagger). ATK 150.' },
  // ==================== ORC DUNGEON DROPS & CARDS ====================
  640: { id: 640, name: 'Shining Stone', category: 'etc', icon: icon(640), weight: 5, buyPrice: 3000, sellPrice: 1500, description: 'Pedra luminescente encontrada nas profundezas da Caverna dos Orcs.' },
  922: { id: 922, name: "Orc's Fang", category: 'etc', icon: icon(922), weight: 1, sellPrice: 110, description: 'Presa afiada retirada de um Orc Esqueleto.' },
  932: { id: 932, name: 'Skel-Bone', category: 'etc', icon: icon(932), weight: 1, sellPrice: 116, description: 'Osso seco deixado por mortos-vivos.' },
  1006: { id: 1006, name: 'Old Magic Book', category: 'etc', icon: icon(1006), weight: 3, sellPrice: 1, description: 'Grimório antigo repleto de runas arcanas gastas.' },
  1043: { id: 1043, name: 'Orc Claw', category: 'etc', icon: icon(1043), weight: 1, sellPrice: 84, description: 'Garra dura e quebradiça de um Orc Zumbi.' },
  1044: { id: 1044, name: "Zenorc's Fang", category: 'etc', icon: icon(1044), weight: 1, sellPrice: 132, description: 'Presa venenosa arrancada de um Zenorc.' },
  1358: { id: 1358, name: 'Buster [2]', category: 'equip', icon: icon(1358), weight: 220, buyPrice: 34000, sellPrice: 17000, equipSlot: 'weapon', weaponType: 'axe', twoHanded: true, weaponLevel: 3, atk: 155, slots: 2, reqLevel: 30, allowedJobs: ['swordman', 'merchant'], description: 'Machado pesado de duas mãos Nível 3 (2 Slots). ATK 155.' },
  4071: { id: 4071, name: 'Orc Zombie Card', category: 'card', icon: icon(4071), weight: 1, sellPrice: 10, description: 'Carta de monstro (Orc Zombie Card). Reduz dano de propriedade Morto-Vivo em 30%, FLEE +5.' },
  4085: { id: 4085, name: 'Orc Skeleton Card', category: 'card', icon: icon(4085), weight: 1, sellPrice: 10, description: 'Carta de monstro (Orc Skeleton Card). Aumenta dano em monstros Sagrados em 20%.' },
  4096: { id: 4096, name: 'Zenorc Card', category: 'card', icon: icon(4096), weight: 1, sellPrice: 10, description: 'Carta de monstro (Zenorc Card). ATK +10 e chance de envenenar o alvo.' },
  // ==================== BYALAN, MJOLNIR & PRONTERA EXPANSION ITEMS & CARDS ====================
  523: { id: 523, name: 'Holy Water', category: 'usable', icon: icon(523), weight: 3, buyPrice: 20, sellPrice: 10, description: 'Água Benta purificada. Remove maldições e abençoa armas.' },
  718: { id: 718, name: 'Garnet', category: 'etc', icon: icon(718), weight: 10, buyPrice: 6000, sellPrice: 3000, description: 'Gema preciosa de tom vermelho-escuro encontrada em Midgard.' },
  722: { id: 722, name: 'Pearl', category: 'etc', icon: icon(722), weight: 10, buyPrice: 6000, sellPrice: 3000, description: 'Pérola marinha rara de alto valor.' },
  723: { id: 723, name: 'Ruby', category: 'etc', icon: icon(723), weight: 10, buyPrice: 6000, sellPrice: 3000, description: 'Rubi brilhante de grande pureza.' },
  939: { id: 939, name: 'Bee Sting', category: 'etc', icon: icon(939), weight: 1, sellPrice: 16, description: 'Ferrão afiado de Hornet.' },
  950: { id: 950, name: 'Heart of Mermaid', category: 'etc', icon: icon(950), weight: 1, sellPrice: 132, description: 'Coração reluzente deixado por uma Obeaune.' },
  951: { id: 951, name: 'Fin', category: 'etc', icon: icon(951), weight: 1, sellPrice: 211, description: 'Barbatana resistente de monstros aquáticos de Byalan.' },
  956: { id: 956, name: 'Gill', category: 'etc', icon: icon(956), weight: 1, sellPrice: 171, description: 'Guelra fresca retirada de criaturas marinhas.' },
  960: { id: 960, name: 'Nipper', category: 'etc', icon: icon(960), weight: 1, sellPrice: 57, description: 'Pinça dura de um Vadon.' },
  961: { id: 961, name: 'Conch', category: 'etc', icon: icon(961), weight: 1, sellPrice: 79, description: 'Concha espiral deixada por um Cornutus.' },
  962: { id: 962, name: 'Tentacle', category: 'etc', icon: icon(962), weight: 1, sellPrice: 34, description: 'Tentáculo elástico de Hydra ou Marse.' },
  963: { id: 963, name: 'Sharp Scale', category: 'etc', icon: icon(963), weight: 1, sellPrice: 125, description: 'Escama cortante de Swordfish ou Phen.' },
  964: { id: 964, name: 'Crap Shell', category: 'etc', icon: icon(964), weight: 1, sellPrice: 45, description: 'Carapaça de crustáceo marinho.' },
  965: { id: 965, name: 'Clam Shell', category: 'etc', icon: icon(965), weight: 1, sellPrice: 28, description: 'Concha de molusco da praia de Byalan.' },
  966: { id: 966, name: 'Clam Flesh', category: 'etc', icon: icon(966), weight: 1, sellPrice: 79, description: 'Carne de molusco fresco.' },
  967: { id: 967, name: 'Turtle Shell', category: 'etc', icon: icon(967), weight: 1, sellPrice: 210, description: 'Casco resistente de criatura aquática.' },
  1023: { id: 1023, name: 'Fish Tail', category: 'etc', icon: icon(1023), weight: 1, sellPrice: 98, description: 'Cauda de peixe obtida de um Phen.' },
  1024: { id: 1024, name: 'Squid Ink', category: 'etc', icon: icon(1024), weight: 1, sellPrice: 132, description: 'Tinta negra de lula produzida por um Marse.' },
  1027: { id: 1027, name: 'Porcupine Quill', category: 'etc', icon: icon(1027), weight: 1, sellPrice: 77, description: 'Espinho duro de um Caramel do Monte Mjolnir.' },
  1050: { id: 1050, name: 'Tendon', category: 'etc', icon: icon(1050), weight: 1, sellPrice: 112, description: 'Tendão elástico de uma Marine Sphere.' },
  1051: { id: 1051, name: 'Detonator', category: 'etc', icon: icon(1051), weight: 1, sellPrice: 225, description: 'Detonador instável de Marine Sphere.' },
  1052: { id: 1052, name: 'Single Cell', category: 'etc', icon: icon(1052), weight: 1, sellPrice: 23, description: 'Célula gelatinosa deixada por uma Marina.' },
  1053: { id: 1053, name: 'Tooth of Ancient Fish', category: 'etc', icon: icon(1053), weight: 1, sellPrice: 274, description: 'Presa fossilizada de um Deviace.' },
  1054: { id: 1054, name: 'Lip of Ancient Fish', category: 'etc', icon: icon(1054), weight: 1, sellPrice: 500, description: 'Lábio raro de Deviace ou Merman.' },
  1256: { id: 1256, name: 'Katar of Frozen Icicle', category: 'equip', icon: icon(1256), weight: 120, buyPrice: 45000, sellPrice: 22500, equipSlot: 'weapon', weaponType: 'dagger', twoHanded: true, weaponLevel: 3, atk: 105, slots: 0, reqLevel: 55, allowedJobs: ['assassin'], description: 'Katar Elemental de Água Nível 3 (Assassin). ATK 105.' },
  1460: { id: 1460, name: 'Trident [3]', category: 'equip', icon: icon(1460), weight: 120, buyPrice: 51000, sellPrice: 25500, equipSlot: 'weapon', weaponType: 'sword', twoHanded: true, weaponLevel: 3, atk: 150, slots: 3, reqLevel: 33, allowedJobs: ['swordman', 'knight', 'crusader'], description: 'Tridente de Duas Mãos Nível 3 (3 Slots). ATK 150.' },
  4019: { id: 4019, name: 'Hornet Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Hornet Card). STR +1, ATK +3. Compound on: Weapon.' },
  4027: { id: 4027, name: 'Kukre Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Kukre Card). AGI +2. Compound on: Accessory.' },
  4035: { id: 4035, name: 'Hydra Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Hydra Card). +20% dano contra Humanoides. Compound on: Weapon.' },
  4046: { id: 4046, name: 'Marina Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Marina Card). ATK +5, chance de congelar/atordoar. Compound on: Weapon.' },
  4059: { id: 4059, name: 'Caramel Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Caramel Card). +20% dano contra Insetos. Compound on: Weapon.' },
  4065: { id: 4065, name: 'Vadon Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Vadon Card). +20% dano contra propriedade Fogo. Compound on: Weapon.' },
  4067: { id: 4067, name: 'Cornutus Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Cornutus Card). DEF +1, armadura indestrutível. Compound on: Armor.' },
  4083: { id: 4083, name: 'Marine Sphere Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Marine Sphere Card). ATK +8. Compound on: Accessory.' },
  4084: { id: 4084, name: 'Marse Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Marse Card). -30% dano de Água, FLEE +5. Compound on: Garment.' },
  4087: { id: 4087, name: 'Obeaune Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Obeaune Card). MDEF +3, INT +1. Compound on: Accessory.' },
  4099: { id: 4099, name: 'Swordfish Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Swordfish Card). DEF +1, encanta Armadura com Água. Compound on: Armor.' },
  4105: { id: 4105, name: 'Marc Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Marc Card). Imunidade a Congelamento, -5% dano de Água. Compound on: Armor.' },
  4108: { id: 4108, name: 'Strouf Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Strouf Card). +20% dano contra Demônios. Compound on: Weapon.' },
  4110: { id: 4110, name: 'Deviace Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Deviace Card). +7% dano contra Humanoide/Bruto/Planta/Inseto. Compound on: Weapon.' },
  4132: { id: 4132, name: 'Mistress Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta MVP (Mistress Card). INT +3, MDEF +5, dispensa Gemstones (SP +25%). Compound on: Headgear.' },
  4150: { id: 4150, name: 'Stem Worm Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Stem Worm Card). CRIT +7, Dano Crítico +10%. Compound on: Weapon.' },
  4176: { id: 4176, name: 'Merman Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Merman Card). Reg. SP +10%, MaxHP +5%. Compound on: Footgear.' },
  4186: { id: 4186, name: 'Goblin Steamrider Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Goblin Steamrider Card). CRIT +7, Dano Crítico +10%. Compound on: Weapon.' },
  4187: { id: 4187, name: 'Panzer Goblin Card', category: 'card', icon: icon(4001), weight: 1, sellPrice: 10, description: 'Carta de monstro (Panzer Goblin Card). CRIT +7, Dano Crítico +10%. Compound on: Weapon.' },
  ...EP11_CARD_ITEMS,
  ...EP11_EQUIP_ITEMS,
  ...EP11_EXTRA_CARD_ITEMS,
};

// Apply authentic innate elements to pre-existing elemental weapons
for (const [idStr, element] of Object.entries(BASE_WEAPON_ELEMENT_PATCHES)) {
  const it = ITEMS_DB[Number(idStr)];
  if (it && element) it.weaponElement = element;
}

// ==================== AUTHENTIC PRE-RENEWAL MONSTERS (prt_fild08) ====================

export const MONSTERS_DB: Record<number, MonsterDef> = {
  1002: {
    id: 1002,
    name: 'Poring',
    level: 1,
    hp: 50,
    baseExp: 2,
    jobExp: 1,
    atkMin: 7,
    atkMax: 10,
    def: 0,
    mdef: 5,
    stats: { str: 1, agi: 1, vit: 1, int: 0, dex: 6, luk: 30 },
    size: 'Medium',
    race: 'Plant',
    element: 'water',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 400,
    attackDelayMs: 1872,
    behavior: ['Passive', 'Looter'],
    sheetUrl: './src/assets/mobs/sheet_mob_1002.png',
    sheetFrames: 4,
    cellW: 41,
    cellH: 39,
    skills: [{ name: 'Water Attack', element: 'water', mult: 1.35, chance: 0.2 }],
    drops: [
      { itemId: 909, baseRate: 70 },
      { itemId: 713, baseRate: 15 },
      { itemId: 512, baseRate: 10 },
      { itemId: 938, baseRate: 4 },
      { itemId: 1202, baseRate: 1 },
      { itemId: 619, baseRate: 0.2 },
      { itemId: 4001, baseRate: 0.01, stealProtected: true },
    ],
  },
  1063: {
    id: 1063,
    name: 'Lunatic',
    level: 3,
    hp: 60,
    baseExp: 6,
    jobExp: 2,
    atkMin: 9,
    atkMax: 12,
    def: 0,
    mdef: 20,
    stats: { str: 1, agi: 3, vit: 3, int: 10, dex: 8, luk: 60 },
    size: 'Small',
    race: 'Brute',
    element: 'neutral',
    elementLevel: 3,
    attackRange: 1.4,
    walkSpeed: 200,
    attackDelayMs: 1456,
    behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1063.png',
    sheetFrames: 12,
    cellW: 35,
    cellH: 28,
    drops: [
      { itemId: 705, baseRate: 65 },
      { itemId: 512, baseRate: 20 },
      { itemId: 515, baseRate: 11 },
      { itemId: 949, baseRate: 10 },
      { itemId: 507, baseRate: 6 },
      { itemId: 622, baseRate: 0.2 },
      { itemId: 2262, baseRate: 0.04 },
      { itemId: 4006, baseRate: 0.01, stealProtected: true },
    ],
  },
  1007: {
    id: 1007,
    name: 'Fabre',
    level: 2,
    hp: 63,
    baseExp: 3,
    jobExp: 2,
    atkMin: 8,
    atkMax: 11,
    def: 0,
    mdef: 0,
    stats: { str: 1, agi: 2, vit: 4, int: 0, dex: 7, luk: 5 },
    size: 'Small',
    race: 'Insect',
    element: 'earth',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 400,
    attackDelayMs: 1672,
    behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1007.png',
    sheetFrames: 4,
    cellW: 36,
    cellH: 29,
    drops: [
      { itemId: 914, baseRate: 65 },
      { itemId: 705, baseRate: 10 },
      { itemId: 511, baseRate: 7 },
      { itemId: 949, baseRate: 5 },
      { itemId: 1501, baseRate: 2 },
      { itemId: 1502, baseRate: 0.8 },
      { itemId: 720, baseRate: 0.05 },
      { itemId: 4002, baseRate: 0.01, stealProtected: true },
    ],
  },
  1008: {
    id: 1008,
    name: 'Pupa',
    level: 2,
    hp: 427,
    baseExp: 2,
    jobExp: 4,
    atkMin: 1,
    atkMax: 2,
    def: 0,
    mdef: 20,
    stats: { str: 1, agi: 1, vit: 1, int: 0, dex: 1, luk: 20 },
    size: 'Small',
    race: 'Insect',
    element: 'earth',
    elementLevel: 1,
    attackRange: 1.0,
    walkSpeed: 1000,
    attackDelayMs: 2500,
    immobile: true,
    behavior: ['Immobile', 'Non-Attacker'],
    sheetUrl: './src/assets/mobs/sheet_mob_1008.png',
    sheetFrames: 10,
    cellW: 32,
    cellH: 41,
    drops: [
      { itemId: 915, baseRate: 55 },
      { itemId: 935, baseRate: 10 },
      { itemId: 938, baseRate: 6 },
      { itemId: 1002, baseRate: 2 },
      { itemId: 1010, baseRate: 0.8 },
      { itemId: 2102, baseRate: 0.02 },
      { itemId: 4003, baseRate: 0.01, stealProtected: true },
    ],
  },
  1048: {
    id: 1048,
    name: 'Thief Bug Egg',
    level: 4,
    hp: 48,
    baseExp: 8,
    jobExp: 4,
    atkMin: 13,
    atkMax: 17,
    def: 20,
    mdef: 0,
    stats: { str: 1, agi: 6, vit: 4, int: 0, dex: 14, luk: 20 },
    size: 'Small',
    race: 'Insect',
    element: 'shadow',
    elementLevel: 1,
    attackRange: 1.0,
    walkSpeed: 1000,
    attackDelayMs: 2500,
    immobile: true,
    behavior: ['Immobile', 'Non-Attacker'],
    sheetUrl: './src/assets/mobs/sheet_mob_1048.png',
    sheetFrames: 5,
    cellW: 21,
    cellH: 20,
    drops: [
      { itemId: 915, baseRate: 50 },
      { itemId: 938, baseRate: 6 },
      { itemId: 1010, baseRate: 3 },
      { itemId: 1002, baseRate: 2.5 },
      { itemId: 716, baseRate: 1 },
      { itemId: 1516, baseRate: 0.1 },
      { itemId: 2102, baseRate: 0.02 },
      { itemId: 4012, baseRate: 0.01, stealProtected: true },
    ],
  },
  1051: {
    id: 1051,
    name: 'Thief Bug',
    level: 6,
    hp: 126,
    baseExp: 17,
    jobExp: 5,
    atkMin: 18,
    atkMax: 24,
    def: 5,
    mdef: 0,
    stats: { str: 1, agi: 6, vit: 6, int: 0, dex: 11, luk: 0 },
    size: 'Small',
    race: 'Insect',
    element: 'neutral',
    elementLevel: 3,
    attackRange: 1.4,
    walkSpeed: 150,
    attackDelayMs: 1288,
    behavior: ['Looter', 'Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1051.png',
    sheetFrames: 4,
    cellW: 40,
    cellH: 28,
    drops: [
      { itemId: 955, baseRate: 25 },
      { itemId: 909, baseRate: 20 },
      { itemId: 507, baseRate: 3.5 },
      { itemId: 1002, baseRate: 2.5 },
      { itemId: 2303, baseRate: 1.2 },
      { itemId: 2304, baseRate: 0.8 },
      { itemId: 4011, baseRate: 0.01, stealProtected: true },
    ],
  },
  1080: {
    id: 1080,
    name: 'Green Plant',
    level: 1,
    hp: 10,
    baseExp: 0,
    jobExp: 0,
    atkMin: 1,
    atkMax: 2,
    def: 100,
    mdef: 99,
    stats: { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0 },
    size: 'Small',
    race: 'Plant',
    element: 'earth',
    elementLevel: 1,
    attackRange: 1.0,
    walkSpeed: 1000,
    attackDelayMs: 2500,
    immobile: true,
    behavior: ['Immobile', 'Plant (1 Dmg)'],
    sheetUrl: './src/assets/mobs/sheet_mob_1080.png',
    sheetFrames: 6,
    cellW: 42,
    cellH: 32,
    drops: [
      { itemId: 511, baseRate: 70 },
      { itemId: 905, baseRate: 30 },
      { itemId: 712, baseRate: 10 },
      { itemId: 704, baseRate: 0.5 },
      { itemId: 521, baseRate: 0.5 },
      { itemId: 2270, baseRate: 0.02, stealProtected: true },
    ],
  },
  1079: {
    id: 1079,
    name: 'Blue Plant',
    level: 1,
    hp: 10,
    baseExp: 0,
    jobExp: 0,
    atkMin: 1,
    atkMax: 2,
    def: 100,
    mdef: 99,
    stats: { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0 },
    size: 'Small',
    race: 'Plant',
    element: 'earth',
    elementLevel: 1,
    attackRange: 1.0,
    walkSpeed: 1000,
    attackDelayMs: 2500,
    immobile: true,
    behavior: ['Immobile', 'Plant (1 Dmg)'],
    sheetUrl: './src/assets/mobs/sheet_mob_1079.png',
    sheetFrames: 12,
    cellW: 42,
    cellH: 32,
    drops: [
      { itemId: 510, baseRate: 55 },
      { itemId: 712, baseRate: 10 },
      { itemId: 711, baseRate: 10 },
      { itemId: 514, baseRate: 10 },
      { itemId: 905, baseRate: 5 },
      { itemId: 522, baseRate: 0.5 },
      { itemId: 2270, baseRate: 0.02, stealProtected: true },
    ],
  },
  // === prt_fild07 & moc_fild01 Authentic Pre-Renewal Monsters ===
  1052: {
    id: 1052,
    name: 'Rocker',
    level: 9,
    hp: 198,
    baseExp: 20,
    jobExp: 16,
    atkMin: 24,
    atkMax: 29,
    def: 5,
    mdef: 10,
    stats: { str: 1, agi: 9, vit: 18, int: 10, dex: 14, luk: 15 },
    size: 'Medium',
    race: 'Insect',
    element: 'earth',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 200,
    attackDelayMs: 1864,
    behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1052.png',
    sheetFrames: 22,
    cellW: 64,
    cellH: 119,
    drops: [
      { itemId: 940, baseRate: 90 },
      { itemId: 1402, baseRate: 0.8 },
      { itemId: 520, baseRate: 0.1 },
      { itemId: 752, baseRate: 0.1 },
      { itemId: 703, baseRate: 0.1 },
      { itemId: 2298, baseRate: 0.04 },
      { itemId: 4021, baseRate: 0.01, stealProtected: true },
    ],
  },
  1031: {
    id: 1031,
    name: 'Poporing',
    level: 14,
    hp: 344,
    baseExp: 81,
    jobExp: 44,
    atkMin: 59,
    atkMax: 72,
    def: 0,
    mdef: 10,
    stats: { str: 1, agi: 14, vit: 14, int: 0, dex: 19, luk: 15 },
    size: 'Medium',
    race: 'Plant',
    element: 'poison',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 300,
    attackDelayMs: 1672,
    behavior: ['Passive', 'Looter'],
    sheetUrl: './src/assets/mobs/sheet_mob_1031.png',
    sheetFrames: 4,
    cellW: 41,
    cellH: 39,
    skills: [{ name: 'Poison Attack', element: 'poison', mult: 1.3, chance: 0.2 }],
    drops: [
      { itemId: 938, baseRate: 55 },
      { itemId: 910, baseRate: 15 },
      { itemId: 511, baseRate: 5 },
      { itemId: 512, baseRate: 2.5 },
      { itemId: 514, baseRate: 2 },
      { itemId: 1207, baseRate: 0.05 },
      { itemId: 4033, baseRate: 0.01, stealProtected: true },
    ],
  },
  1084: {
    id: 1084,
    name: 'Black Mushroom',
    level: 1,
    hp: 15,
    baseExp: 0,
    jobExp: 0,
    atkMin: 1,
    atkMax: 2,
    def: 100,
    mdef: 99,
    stats: { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0 },
    size: 'Small',
    race: 'Plant',
    element: 'earth',
    elementLevel: 1,
    attackRange: 1.0,
    walkSpeed: 1000,
    attackDelayMs: 2500,
    immobile: true,
    behavior: ['Immobile', 'Plant (1 Dmg)'],
    sheetUrl: './src/assets/mobs/sheet_mob_1084.png',
    sheetFrames: 1,
    cellW: 19,
    cellH: 24,
    drops: [
      { itemId: 921, baseRate: 55 },
      { itemId: 7033, baseRate: 55 },
      { itemId: 949, baseRate: 20 },
      { itemId: 991, baseRate: 8 },
      { itemId: 970, baseRate: 0.5 },
      { itemId: 971, baseRate: 0.5 },
    ],
  },
  1088: {
    id: 1088,
    name: 'Vocal',
    level: 18,
    hp: 3016,
    baseExp: 110,
    jobExp: 88,
    atkMin: 71,
    atkMax: 82,
    def: 10,
    mdef: 30,
    stats: { str: 77, agi: 28, vit: 26, int: 30, dex: 53, luk: 40 },
    size: 'Medium',
    race: 'Insect',
    element: 'earth',
    elementLevel: 1,
    attackRange: 1.5,
    walkSpeed: 200,
    attackDelayMs: 1080,
    behavior: ['Mini-Boss', 'Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1088.png',
    sheetFrames: 22,
    cellW: 64,
    cellH: 119,
    skills: [{ name: 'Sonic Blow', element: 'earth', mult: 1.55, chance: 0.25 }],
    drops: [
      { itemId: 940, baseRate: 80 },
      { itemId: 752, baseRate: 15 },
      { itemId: 720, baseRate: 10 },
      { itemId: 645, baseRate: 7 },
      { itemId: 4211, baseRate: 0.01, stealProtected: true },
    ],
  },
  1107: {
    id: 1107,
    name: 'Baby Desert Wolf',
    level: 9,
    hp: 164,
    baseExp: 20,
    jobExp: 16,
    atkMin: 30,
    atkMax: 36,
    def: 0,
    mdef: 0,
    stats: { str: 1, agi: 9, vit: 9, int: 5, dex: 21, luk: 40 },
    size: 'Small',
    race: 'Brute',
    element: 'fire',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 300,
    attackDelayMs: 1600,
    behavior: ['Passive', 'Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1107.png',
    sheetFrames: 3,
    cellW: 40,
    cellH: 36,
    drops: [
      { itemId: 919, baseRate: 55 },
      { itemId: 582, baseRate: 10 },
      { itemId: 517, baseRate: 6 },
      { itemId: 2301, baseRate: 2 },
      { itemId: 1010, baseRate: 0.85 },
      { itemId: 2306, baseRate: 0.8 },
      { itemId: 4023, baseRate: 0.01, stealProtected: true },
    ],
  },
  1113: {
    id: 1113,
    name: 'Drops',
    level: 3,
    hp: 55,
    baseExp: 4,
    jobExp: 3,
    atkMin: 10,
    atkMax: 13,
    def: 0,
    mdef: 0,
    stats: { str: 1, agi: 3, vit: 3, int: 0, dex: 12, luk: 15 },
    size: 'Medium',
    race: 'Plant',
    element: 'fire',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 400,
    attackDelayMs: 1372,
    behavior: ['Passive', 'Looter'],
    sheetUrl: './src/assets/mobs/sheet_mob_1113.png',
    sheetFrames: 4,
    cellW: 41,
    cellH: 39,
    drops: [
      { itemId: 909, baseRate: 75 },
      { itemId: 713, baseRate: 17 },
      { itemId: 512, baseRate: 11 },
      { itemId: 938, baseRate: 5 },
      { itemId: 1602, baseRate: 0.8 },
      { itemId: 620, baseRate: 0.2 },
      { itemId: 4004, baseRate: 0.01, stealProtected: true },
    ],
  },
  1097: {
    id: 1097,
    name: 'Ant Egg',
    level: 4,
    hp: 420,
    baseExp: 5,
    jobExp: 4,
    atkMin: 1,
    atkMax: 2,
    def: 20,
    mdef: 20,
    stats: { str: 1, agi: 1, vit: 1, int: 0, dex: 1, luk: 20 },
    size: 'Small',
    race: 'Formless',
    element: 'neutral',
    elementLevel: 3,
    attackRange: 1.0,
    walkSpeed: 1000,
    attackDelayMs: 2500,
    immobile: true,
    behavior: ['Immobile', 'Non-Attacker'],
    sheetUrl: './src/assets/mobs/sheet_mob_1097.png',
    sheetFrames: 1,
    cellW: 85,
    cellH: 95,
    drops: [
      { itemId: 935, baseRate: 20 },
      { itemId: 909, baseRate: 20 },
      { itemId: 713, baseRate: 20 },
      { itemId: 938, baseRate: 6.5 },
      { itemId: 1010, baseRate: 3.2 },
      { itemId: 1002, baseRate: 2 },
      { itemId: 4013, baseRate: 0.01, stealProtected: true },
    ],
  },
  1047: {
    id: 1047,
    name: 'Peco Peco Egg',
    level: 3,
    hp: 420,
    baseExp: 4,
    jobExp: 4,
    atkMin: 1,
    atkMax: 2,
    def: 20,
    mdef: 20,
    stats: { str: 1, agi: 1, vit: 1, int: 0, dex: 1, luk: 20 },
    size: 'Small',
    race: 'Formless',
    element: 'neutral',
    elementLevel: 3,
    attackRange: 1.0,
    walkSpeed: 1000,
    attackDelayMs: 2500,
    immobile: true,
    behavior: ['Immobile', 'Non-Attacker'],
    sheetUrl: './src/assets/mobs/sheet_mob_1047.png',
    sheetFrames: 1,
    cellW: 64,
    cellH: 64,
    drops: [
      { itemId: 713, baseRate: 18 },
      { itemId: 935, baseRate: 15 },
      { itemId: 507, baseRate: 8 },
      { itemId: 1010, baseRate: 2.5 },
      { itemId: 2102, baseRate: 0.02 },
      { itemId: 4007, baseRate: 0.01, stealProtected: true },
    ],
  },
  1049: {
    id: 1049,
    name: 'Picky',
    level: 3,
    hp: 80,
    baseExp: 4,
    jobExp: 3,
    atkMin: 9,
    atkMax: 12,
    def: 0,
    mdef: 0,
    stats: { str: 1, agi: 3, vit: 3, int: 5, dex: 10, luk: 30 },
    size: 'Small',
    race: 'Brute',
    element: 'fire',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 200,
    attackDelayMs: 988,
    behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1049.png',
    sheetFrames: 18,
    cellW: 17,
    cellH: 38,
    drops: [
      { itemId: 916, baseRate: 90 },
      { itemId: 949, baseRate: 7 },
      { itemId: 507, baseRate: 5.5 },
      { itemId: 519, baseRate: 3 },
      { itemId: 2302, baseRate: 1.5 },
      { itemId: 715, baseRate: 0.5 },
      { itemId: 4008, baseRate: 0.01, stealProtected: true },
    ],
  },
  1081: {
    id: 1081,
    name: 'Yellow Plant',
    level: 1,
    hp: 10,
    baseExp: 0,
    jobExp: 0,
    atkMin: 1,
    atkMax: 2,
    def: 100,
    mdef: 99,
    stats: { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0 },
    size: 'Small',
    race: 'Plant',
    element: 'earth',
    elementLevel: 1,
    attackRange: 1.0,
    walkSpeed: 1000,
    attackDelayMs: 2500,
    immobile: true,
    behavior: ['Immobile', 'Plant (1 Dmg)'],
    sheetUrl: './src/assets/mobs/sheet_mob_1081.png',
    sheetFrames: 6,
    cellW: 42,
    cellH: 32,
    drops: [
      { itemId: 508, baseRate: 55 },
      { itemId: 712, baseRate: 10 },
      { itemId: 711, baseRate: 10 },
      { itemId: 905, baseRate: 5 },
      { itemId: 914, baseRate: 5 },
      { itemId: 906, baseRate: 3 },
      { itemId: 2269, baseRate: 0.02, stealProtected: true },
    ],
  },
  1005: {
    id: 1005,
    name: 'Familiar',
    level: 8,
    hp: 155,
    baseExp: 28,
    jobExp: 15,
    atkMin: 20,
    atkMax: 28,
    def: 0,
    mdef: 0,
    stats: { str: 1, agi: 12, vit: 8, int: 5, dex: 28, luk: 0 },
    size: 'Small',
    race: 'Brute',
    element: 'shadow',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 150,
    attackDelayMs: 1276,
    behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1005.png',
    sheetFrames: 8,
    cellW: 56,
    cellH: 40,
    drops: [
      { itemId: 913, baseRate: 55 },
      { itemId: 507, baseRate: 7 },
      { itemId: 514, baseRate: 1 },
      { itemId: 601, baseRate: 0.5 },
      { itemId: 502, baseRate: 0.5 },
      { itemId: 1105, baseRate: 0.2 },
      { itemId: 2209, baseRate: 0.15 },
      { itemId: 4005, baseRate: 0.01, stealProtected: true },
    ],
  },
  1009: {
    id: 1009,
    name: 'Condor',
    level: 5,
    hp: 92,
    baseExp: 6,
    jobExp: 5,
    atkMin: 11,
    atkMax: 14,
    def: 0,
    mdef: 0,
    stats: { str: 1, agi: 13, vit: 5, int: 0, dex: 13, luk: 10 },
    size: 'Medium',
    race: 'Brute',
    element: 'wind',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 150,
    attackDelayMs: 1148,
    behavior: ['Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1009.png',
    sheetFrames: 8,
    cellW: 62,
    cellH: 59,
    drops: [
      { itemId: 917, baseRate: 90 },
      { itemId: 1750, baseRate: 55 },
      { itemId: 916, baseRate: 20 },
      { itemId: 517, baseRate: 4 },
      { itemId: 1702, baseRate: 1.5 },
      { itemId: 715, baseRate: 0.8 },
      { itemId: 4010, baseRate: 0.01, stealProtected: true },
    ],
  },
  1083: {
    id: 1083,
    name: 'Shining Plant',
    level: 1,
    hp: 20,
    baseExp: 0,
    jobExp: 0,
    atkMin: 1,
    atkMax: 2,
    def: 100,
    mdef: 99,
    stats: { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 90 },
    size: 'Small',
    race: 'Plant',
    element: 'holy',
    elementLevel: 1,
    attackRange: 1.0,
    walkSpeed: 1000,
    attackDelayMs: 2500,
    immobile: true,
    behavior: ['Immobile', 'Plant (1 Dmg)'],
    sheetUrl: './src/assets/mobs/sheet_mob_1083.png',
    sheetFrames: 23,
    cellW: 45,
    cellH: 35,
    drops: [
      { itemId: 510, baseRate: 55 },
      { itemId: 508, baseRate: 10 },
      { itemId: 509, baseRate: 10 },
      { itemId: 518, baseRate: 5 },
      { itemId: 607, baseRate: 0.5 },
      { itemId: 608, baseRate: 0.2 },
      { itemId: 714, baseRate: 0.01, stealProtected: true },
    ],
  },
  1100: {
    id: 1100,
    name: 'Argos',
    level: 25,
    hp: 1117,
    baseExp: 388,
    jobExp: 188,
    atkMin: 158,
    atkMax: 191,
    def: 15,
    mdef: 0,
    stats: { str: 1, agi: 25, vit: 25, int: 5, dex: 32, luk: 15 },
    size: 'Large',
    race: 'Insect',
    element: 'poison',
    elementLevel: 1,
    attackRange: 1.5,
    walkSpeed: 300,
    attackDelayMs: 1468,
    behavior: ['Aggressive', 'Detector'],
    sheetUrl: './src/assets/mobs/sheet_mob_1100.png',
    sheetFrames: 5,
    cellW: 81,
    cellH: 56,
    skills: [{ name: 'Poison Attack', element: 'poison', mult: 1.4, chance: 0.2 }],
    drops: [
      { itemId: 1025, baseRate: 90 },
      { itemId: 911, baseRate: 12 },
      { itemId: 511, baseRate: 6.7 },
      { itemId: 1042, baseRate: 5 },
      { itemId: 508, baseRate: 2.5 },
      { itemId: 757, baseRate: 0.61 },
      { itemId: 4064, baseRate: 0.01, stealProtected: true },
    ],
  },
  1118: {
    id: 1118,
    name: 'Flora',
    level: 26,
    hp: 2092,
    baseExp: 357,
    jobExp: 226,
    atkMin: 242,
    atkMax: 273,
    def: 10,
    mdef: 35,
    stats: { str: 1, agi: 26, vit: 35, int: 5, dex: 43, luk: 80 },
    size: 'Large',
    race: 'Plant',
    element: 'earth',
    elementLevel: 1,
    attackRange: 3.0,
    walkSpeed: 1000,
    attackDelayMs: 1432,
    immobile: true,
    behavior: ['Immobile', 'Ranged Aggro'],
    sheetUrl: './src/assets/mobs/sheet_mob_1118.png',
    sheetFrames: 6,
    cellW: 76,
    cellH: 115,
    drops: [
      { itemId: 1032, baseRate: 90 },
      { itemId: 905, baseRate: 20 },
      { itemId: 521, baseRate: 0.5 },
      { itemId: 704, baseRate: 0.1 },
      { itemId: 4057, baseRate: 0.01, stealProtected: true },
    ],
  },
  1139: {
    id: 1139,
    name: 'Mantis',
    level: 26,
    hp: 2472,
    baseExp: 393,
    jobExp: 248,
    atkMin: 118,
    atkMax: 149,
    def: 10,
    mdef: 0,
    stats: { str: 1, agi: 26, vit: 24, int: 5, dex: 45, luk: 15 },
    size: 'Medium',
    race: 'Insect',
    element: 'earth',
    elementLevel: 1,
    attackRange: 1.5,
    walkSpeed: 200,
    attackDelayMs: 1528,
    behavior: ['Aggressive', 'Detector'],
    sheetUrl: './src/assets/mobs/sheet_mob_1139.png',
    sheetFrames: 7,
    cellW: 44,
    cellH: 82,
    drops: [
      { itemId: 1031, baseRate: 90 },
      { itemId: 911, baseRate: 14 },
      { itemId: 507, baseRate: 6.5 },
      { itemId: 943, baseRate: 2.5 },
      { itemId: 993, baseRate: 1.1 },
      { itemId: 757, baseRate: 0.7 },
      { itemId: 4079, baseRate: 0.01, stealProtected: true },
    ],
  },
  1155: {
    id: 1155,
    name: 'Petite',
    level: 44,
    hp: 6881,
    baseExp: 1677,
    jobExp: 1034,
    atkMin: 360,
    atkMax: 427,
    def: 30,
    mdef: 30,
    stats: { str: 1, agi: 44, vit: 62, int: 55, dex: 79, luk: 60 },
    size: 'Medium',
    race: 'Dragon',
    element: 'earth',
    elementLevel: 1,
    attackRange: 1.5,
    walkSpeed: 200,
    attackDelayMs: 1624,
    behavior: ['Aggressive', 'High Danger'],
    sheetUrl: './src/assets/mobs/sheet_mob_1155.png',
    sheetFrames: 5,
    cellW: 48,
    cellH: 86,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.5, chance: 0.22 }],
    drops: [
      { itemId: 1035, baseRate: 53.35 },
      { itemId: 912, baseRate: 15 },
      { itemId: 509, baseRate: 10 },
      { itemId: 1037, baseRate: 3 },
      { itemId: 1510, baseRate: 1.5 },
      { itemId: 756, baseRate: 1.4 },
      { itemId: 4117, baseRate: 0.01, stealProtected: true },
    ],
  },
  1167: {
    id: 1167,
    name: 'Savage Babe',
    level: 7,
    hp: 182,
    baseExp: 14,
    jobExp: 12,
    atkMin: 20,
    atkMax: 25,
    def: 0,
    mdef: 0,
    stats: { str: 1, agi: 7, vit: 14, int: 5, dex: 12, luk: 35 },
    size: 'Small',
    race: 'Brute',
    element: 'earth',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 400,
    attackDelayMs: 1624,
    behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1167.png',
    sheetFrames: 4,
    cellW: 23,
    cellH: 18,
    drops: [
      { itemId: 919, baseRate: 90 },
      { itemId: 1750, baseRate: 10 },
      { itemId: 949, baseRate: 8.5 },
      { itemId: 517, baseRate: 5 },
      { itemId: 1302, baseRate: 1 },
      { itemId: 1010, baseRate: 0.8 },
      { itemId: 4016, baseRate: 0.01, stealProtected: true },
    ],
  },
  1175: {
    id: 1175,
    name: 'Tarou',
    level: 11,
    hp: 284,
    baseExp: 57,
    jobExp: 28,
    atkMin: 34,
    atkMax: 45,
    def: 0,
    mdef: 0,
    stats: { str: 1, agi: 20, vit: 11, int: 10, dex: 24, luk: 5 },
    size: 'Small',
    race: 'Brute',
    element: 'shadow',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 150,
    attackDelayMs: 1744,
    behavior: ['Passive', 'Fast'],
    sheetUrl: './src/assets/mobs/sheet_mob_1175.png',
    sheetFrames: 4,
    cellW: 30,
    cellH: 25,
    drops: [
      { itemId: 1016, baseRate: 90 },
      { itemId: 919, baseRate: 30 },
      { itemId: 528, baseRate: 10 },
      { itemId: 949, baseRate: 8 },
      { itemId: 4024, baseRate: 0.01, stealProtected: true },
    ],
  },
  // === Prontera Culvert B2-B4 Authentic Pre-Renewal Monsters ===
  1014: {
    id: 1014,
    name: 'Spore',
    level: 16,
    hp: 510,
    baseExp: 66,
    jobExp: 108,
    atkMin: 24,
    atkMax: 48,
    def: 0,
    mdef: 5,
    stats: { str: 1, agi: 12, vit: 12, int: 5, dex: 24, luk: 10 },
    size: 'Small',
    race: 'Plant',
    element: 'water',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 200,
    attackDelayMs: 1872,
    behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1014.png',
    sheetFrames: 8,
    cellW: 55,
    cellH: 56,
    drops: [
      { itemId: 921, baseRate: 90 },
      { itemId: 507, baseRate: 8 },
      { itemId: 510, baseRate: 0.5 },
      { itemId: 2220, baseRate: 0.2 },
      { itemId: 512, baseRate: 15 },
      { itemId: 4022, baseRate: 0.01, stealProtected: true },
    ],
  },
  1161: {
    id: 1161,
    name: 'Plankton',
    level: 9,
    hp: 255,
    baseExp: 32,
    jobExp: 20,
    atkMin: 17,
    atkMax: 21,
    def: 0,
    mdef: 5,
    stats: { str: 1, agi: 9, vit: 9, int: 10, dex: 16, luk: 15 },
    size: 'Small',
    race: 'Fish',
    element: 'water',
    elementLevel: 2,
    attackRange: 1.4,
    walkSpeed: 400,
    attackDelayMs: 1624,
    behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1161.png',
    sheetFrames: 4,
    cellW: 31,
    cellH: 22,
    drops: [
      { itemId: 908, baseRate: 55 },
      { itemId: 938, baseRate: 15 },
      { itemId: 713, baseRate: 10 },
      { itemId: 910, baseRate: 10 },
      { itemId: 2321, baseRate: 0.2 },
      { itemId: 4028, baseRate: 0.01, stealProtected: true },
    ],
  },
  1053: {
    id: 1053,
    name: 'Thief Bug Female',
    level: 10,
    hp: 170,
    baseExp: 35,
    jobExp: 18,
    atkMin: 33,
    atkMax: 40,
    def: 5,
    mdef: 5,
    stats: { str: 1, agi: 15, vit: 10, int: 5, dex: 24, luk: 10 },
    size: 'Medium',
    race: 'Insect',
    element: 'shadow',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 150,
    attackDelayMs: 1288,
    behavior: ['Looter', 'Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1053.png',
    sheetFrames: 4,
    cellW: 55,
    cellH: 38,
    drops: [
      { itemId: 955, baseRate: 55 },
      { itemId: 910, baseRate: 10 },
      { itemId: 507, baseRate: 6 },
      { itemId: 716, baseRate: 1 },
      { itemId: 1002, baseRate: 3 },
      { itemId: 1108, baseRate: 0.1 },
      { itemId: 4026, baseRate: 0.01, stealProtected: true },
    ],
  },
  1054: {
    id: 1054,
    name: 'Thief Bug Male',
    level: 19,
    hp: 583,
    baseExp: 223,
    jobExp: 92,
    atkMin: 76,
    atkMax: 88,
    def: 15,
    mdef: 5,
    stats: { str: 1, agi: 26, vit: 19, int: 5, dex: 39, luk: 10 },
    size: 'Medium',
    race: 'Insect',
    element: 'shadow',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 140,
    attackDelayMs: 1188,
    behavior: ['Aggressive', 'Looter', 'Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1054.png',
    sheetFrames: 4,
    cellW: 55,
    cellH: 38,
    drops: [
      { itemId: 955, baseRate: 55 },
      { itemId: 508, baseRate: 8 },
      { itemId: 716, baseRate: 1.5 },
      { itemId: 1002, baseRate: 3.5 },
      { itemId: 1117, baseRate: 0.1 },
      { itemId: 2404, baseRate: 0.05 },
      { itemId: 4050, baseRate: 0.01, stealProtected: true },
    ],
  },
  1077: {
    id: 1077,
    name: 'Poison Spore',
    level: 19,
    hp: 718,
    baseExp: 171,
    jobExp: 132,
    atkMin: 61,
    atkMax: 74,
    def: 0,
    mdef: 10,
    stats: { str: 1, agi: 16, vit: 19, int: 15, dex: 32, luk: 20 },
    size: 'Medium',
    race: 'Plant',
    element: 'poison',
    elementLevel: 1,
    attackRange: 1.4,
    walkSpeed: 200,
    attackDelayMs: 1756,
    behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1077.png',
    sheetFrames: 8,
    cellW: 55,
    cellH: 56,
    skills: [{ name: 'Poison Attack', element: 'poison', mult: 1.35, chance: 0.22 }],
    drops: [
      { itemId: 7033, baseRate: 55 },
      { itemId: 511, baseRate: 12 },
      { itemId: 921, baseRate: 35 },
      { itemId: 972, baseRate: 0.8 },
      { itemId: 2221, baseRate: 0.1 },
      { itemId: 4048, baseRate: 0.01, stealProtected: true },
    ],
  },
  1111: {
    id: 1111,
    name: 'Drainliar',
    level: 28,
    hp: 1084,
    baseExp: 441,
    jobExp: 294,
    atkMin: 112,
    atkMax: 134,
    def: 5,
    mdef: 5,
    stats: { str: 1, agi: 32, vit: 20, int: 15, dex: 48, luk: 10 },
    size: 'Small',
    race: 'Brute',
    element: 'shadow',
    elementLevel: 2,
    attackRange: 1.4,
    walkSpeed: 135,
    attackDelayMs: 1164,
    behavior: ['Aggressive', 'Fast'],
    sheetUrl: './src/assets/mobs/sheet_mob_1111.png',
    sheetFrames: 8,
    cellW: 56,
    cellH: 40,
    skills: [{ name: 'Dark Strike', element: 'shadow', mult: 1.4, chance: 0.2 }],
    drops: [
      { itemId: 913, baseRate: 55 },
      { itemId: 507, baseRate: 10 },
      { itemId: 514, baseRate: 4 },
      { itemId: 716, baseRate: 2 },
      { itemId: 601, baseRate: 1.5 },
      { itemId: 4069, baseRate: 0.01, stealProtected: true },
    ],
  },
  1209: {
    id: 1209,
    name: 'Cramp',
    level: 44,
    hp: 4023,
    baseExp: 1089,
    jobExp: 714,
    atkMin: 215,
    atkMax: 255,
    def: 20,
    mdef: 15,
    stats: { str: 1, agi: 44, vit: 30, int: 20, dex: 64, luk: 40 },
    size: 'Small',
    race: 'Brute',
    element: 'poison',
    elementLevel: 2,
    attackRange: 1.4,
    walkSpeed: 140,
    attackDelayMs: 1312,
    behavior: ['Aggressive', 'High Danger'],
    sheetUrl: './src/assets/mobs/sheet_mob_1209.png',
    sheetFrames: 4,
    cellW: 30,
    cellH: 25,
    skills: [{ name: 'Poison Attack', element: 'poison', mult: 1.45, chance: 0.25 }],
    drops: [
      { itemId: 1016, baseRate: 55 },
      { itemId: 509, baseRate: 6 },
      { itemId: 513, baseRate: 15 },
      { itemId: 757, baseRate: 0.9 },
      { itemId: 1208, baseRate: 0.15 },
      { itemId: 4296, baseRate: 0.01, stealProtected: true },
    ],
  },
  1086: {
    id: 1086,
    name: 'Golden Thief Bug',
    level: 64,
    hp: 126000,
    baseExp: 15000,
    jobExp: 7600,
    atkMin: 820,
    atkMax: 1120,
    def: 60,
    mdef: 45,
    stats: { str: 1, agi: 68, vit: 85, int: 60, dex: 95, luk: 60 },
    size: 'Large',
    race: 'Insect',
    element: 'fire',
    elementLevel: 2,
    attackRange: 1.8,
    walkSpeed: 130,
    attackDelayMs: 1150,
    behavior: ['MVP Boss', 'Aggressive', 'Detector'],
    sheetUrl: './src/assets/mobs/sheet_mob_1086.png',
    sheetFrames: 4,
    cellW: 55,
    cellH: 40,
    skills: [
      { name: 'Fire Ball', element: 'fire', mult: 1.65, chance: 0.25 },
      { name: 'Mammonite', element: 'neutral', mult: 1.8, chance: 0.2 },
    ],
    drops: [
      { itemId: 969, baseRate: 25 },
      { itemId: 984, baseRate: 25 },
      { itemId: 985, baseRate: 25 },
      { itemId: 2104, baseRate: 10 },
      { itemId: 2315, baseRate: 8 },
      { itemId: 2235, baseRate: 4 },
      { itemId: 4128, baseRate: 0.01, stealProtected: true },
    ],
  },
  // === Expanded Adjacent Maps Authentic Pre-Renewal Monsters (28 Classic Mobs) ===
  1001: {
    id: 1001, name: 'Scorpion', level: 24, hp: 1109, baseExp: 287, jobExp: 176,
    atkMin: 80, atkMax: 135, def: 30, mdef: 0,
    stats: { str: 1, agi: 24, vit: 24, int: 5, dex: 52, luk: 5 },
    size: 'Small', race: 'Insect', element: 'fire', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 200, attackDelayMs: 1564, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1001.png', sheetFrames: 8, cellW: 61, cellH: 61,
    skills: [{ name: 'Fire Attack', element: 'fire', mult: 1.4, chance: 0.2 }],
    drops: [
      { itemId: 904, baseRate: 55 }, { itemId: 935, baseRate: 20 }, { itemId: 990, baseRate: 1.2 },
      { itemId: 757, baseRate: 0.8 }, { itemId: 4068, baseRate: 0.01, stealProtected: true },
    ],
  },
  1013: {
    id: 1013, name: 'Wolf', level: 25, hp: 919, baseExp: 329, jobExp: 199,
    atkMin: 37, atkMax: 46, def: 0, mdef: 0,
    stats: { str: 1, agi: 20, vit: 28, int: 15, dex: 32, luk: 20 },
    size: 'Medium', race: 'Brute', element: 'earth', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 200, attackDelayMs: 1054, behavior: ['Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1013.png', sheetFrames: 15, cellW: 79, cellH: 66,
    drops: [
      { itemId: 920, baseRate: 90 }, { itemId: 517, baseRate: 65 }, { itemId: 919, baseRate: 55 },
      { itemId: 2505, baseRate: 0.2 }, { itemId: 4029, baseRate: 0.01, stealProtected: true },
    ],
  },
  1018: {
    id: 1018, name: 'Creamy', level: 16, hp: 595, baseExp: 105, jobExp: 70,
    atkMin: 53, atkMax: 64, def: 0, mdef: 30,
    stats: { str: 1, agi: 40, vit: 16, int: 15, dex: 16, luk: 55 },
    size: 'Small', race: 'Insect', element: 'wind', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 150, attackDelayMs: 1136, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1018.png', sheetFrames: 8, cellW: 53, cellH: 55,
    skills: [{ name: 'Wind Attack', element: 'wind', mult: 1.3, chance: 0.18 }],
    drops: [
      { itemId: 924, baseRate: 90 }, { itemId: 518, baseRate: 15 }, { itemId: 712, baseRate: 12 },
      { itemId: 2321, baseRate: 0.3 }, { itemId: 4040, baseRate: 0.01, stealProtected: true },
    ],
  },
  1019: {
    id: 1019, name: 'Peco Peco', level: 19, hp: 531, baseExp: 159, jobExp: 72,
    atkMin: 50, atkMax: 64, def: 0, mdef: 0,
    stats: { str: 1, agi: 13, vit: 13, int: 25, dex: 27, luk: 9 },
    size: 'Large', race: 'Brute', element: 'fire', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 200, attackDelayMs: 1564, behavior: ['Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1019.png', sheetFrames: 8, cellW: 66, cellH: 92,
    drops: [
      { itemId: 925, baseRate: 53 }, { itemId: 508, baseRate: 15 }, { itemId: 501, baseRate: 10 },
      { itemId: 1714, baseRate: 0.08 }, { itemId: 4031, baseRate: 0.01, stealProtected: true },
    ],
  },
  1020: {
    id: 1020, name: 'Mandragora', level: 12, hp: 405, baseExp: 45, jobExp: 32,
    atkMin: 26, atkMax: 35, def: 0, mdef: 25,
    stats: { str: 1, agi: 12, vit: 24, int: 0, dex: 36, luk: 15 },
    size: 'Medium', race: 'Plant', element: 'earth', elementLevel: 3,
    attackRange: 3.4, walkSpeed: 1000, attackDelayMs: 1768, immobile: true, behavior: ['Immobile', 'Ranged'],
    sheetUrl: './src/assets/mobs/sheet_mob_1020.png', sheetFrames: 6, cellW: 86, cellH: 66,
    drops: [
      { itemId: 905, baseRate: 90 }, { itemId: 711, baseRate: 30 }, { itemId: 511, baseRate: 15 },
      { itemId: 993, baseRate: 0.8 }, { itemId: 4030, baseRate: 0.01, stealProtected: true },
    ],
  },
  1023: {
    id: 1023, name: 'Orc Warrior', level: 24, hp: 1400, baseExp: 408, jobExp: 160,
    atkMin: 104, atkMax: 126, def: 10, mdef: 5,
    stats: { str: 1, agi: 24, vit: 48, int: 25, dex: 34, luk: 10 },
    size: 'Medium', race: 'Demi-Human', element: 'earth', elementLevel: 1,
    attackRange: 1.5, walkSpeed: 200, attackDelayMs: 1864, behavior: ['Aggressive', 'Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1023.png', sheetFrames: 17, cellW: 69, cellH: 100,
    skills: [{ name: 'Bash', element: 'neutral', mult: 1.5, chance: 0.22 }],
    drops: [
      { itemId: 931, baseRate: 65 }, { itemId: 508, baseRate: 12 }, { itemId: 756, baseRate: 1.2 },
      { itemId: 1304, baseRate: 0.3 }, { itemId: 2299, baseRate: 0.2 }, { itemId: 4066, baseRate: 0.01, stealProtected: true },
    ],
  },
  1050: {
    id: 1050, name: 'Super Picky', level: 4, hp: 83, baseExp: 5, jobExp: 4,
    atkMin: 8, atkMax: 11, def: 20, mdef: 0,
    stats: { str: 1, agi: 3, vit: 3, int: 10, dex: 11, luk: 20 },
    size: 'Small', race: 'Brute', element: 'fire', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 200, attackDelayMs: 988, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1050.png', sheetFrames: 9, cellW: 36, cellH: 48,
    drops: [
      { itemId: 916, baseRate: 90 }, { itemId: 507, baseRate: 15 }, { itemId: 519, baseRate: 10 },
      { itemId: 4009, baseRate: 0.01, stealProtected: true },
    ],
  },
  1056: {
    id: 1056, name: 'Smokie', level: 18, hp: 641, baseExp: 134, jobExp: 86,
    atkMin: 61, atkMax: 72, def: 0, mdef: 10,
    stats: { str: 1, agi: 18, vit: 36, int: 25, dex: 26, luk: 35 },
    size: 'Small', race: 'Brute', element: 'earth', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 200, attackDelayMs: 1576, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1056.png', sheetFrames: 17, cellW: 45, cellH: 50,
    drops: [
      { itemId: 945, baseRate: 55 }, { itemId: 919, baseRate: 45 }, { itemId: 517, baseRate: 18 },
      { itemId: 2505, baseRate: 0.15 }, { itemId: 4044, baseRate: 0.01, stealProtected: true },
    ],
  },
  1057: {
    id: 1057, name: 'Yoyo', level: 21, hp: 879, baseExp: 280, jobExp: 111,
    atkMin: 71, atkMax: 82, def: 0, mdef: 0,
    stats: { str: 1, agi: 24, vit: 30, int: 35, dex: 32, luk: 55 },
    size: 'Small', race: 'Brute', element: 'earth', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 200, attackDelayMs: 1054, behavior: ['Looter', 'Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1057.png', sheetFrames: 9, cellW: 35, cellH: 38,
    drops: [
      { itemId: 942, baseRate: 55 }, { itemId: 513, baseRate: 40 }, { itemId: 508, baseRate: 15 },
      { itemId: 604, baseRate: 0.4 }, { itemId: 4051, baseRate: 0.01, stealProtected: true },
    ],
  },
  1058: {
    id: 1058, name: 'Metaller', level: 22, hp: 926, baseExp: 241, jobExp: 152,
    atkMin: 131, atkMax: 159, def: 15, mdef: 30,
    stats: { str: 1, agi: 22, vit: 22, int: 20, dex: 49, luk: 50 },
    size: 'Medium', race: 'Insect', element: 'fire', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 200, attackDelayMs: 1708, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1058.png', sheetFrames: 22, cellW: 64, cellH: 119,
    skills: [{ name: 'Sonic Blow', element: 'fire', mult: 1.45, chance: 0.18 }],
    drops: [
      { itemId: 940, baseRate: 60 }, { itemId: 911, baseRate: 25 }, { itemId: 509, baseRate: 12 },
      { itemId: 1220, baseRate: 0.15 }, { itemId: 4075, baseRate: 0.01, stealProtected: true },
    ],
  },
  1078: {
    id: 1078, name: 'Red Plant', level: 1, hp: 10, baseExp: 0, jobExp: 0,
    atkMin: 1, atkMax: 2, def: 100, mdef: 99,
    stats: { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0 },
    size: 'Small', race: 'Plant', element: 'earth', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 1000, attackDelayMs: 9999, immobile: true, behavior: ['Immobile', 'Plant (1 Dmg)'],
    sheetUrl: './src/assets/mobs/sheet_mob_1078.png', sheetFrames: 12, cellW: 42, cellH: 32,
    drops: [
      { itemId: 507, baseRate: 70 }, { itemId: 711, baseRate: 25 }, { itemId: 508, baseRate: 15 },
      { itemId: 710, baseRate: 0.8 },
    ],
  },
  1085: {
    id: 1085, name: 'Red Mushroom', level: 1, hp: 15, baseExp: 0, jobExp: 0,
    atkMin: 1, atkMax: 2, def: 100, mdef: 99,
    stats: { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0 },
    size: 'Small', race: 'Plant', element: 'earth', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 1000, attackDelayMs: 9999, immobile: true, behavior: ['Immobile', 'Plant (1 Dmg)'],
    sheetUrl: './src/assets/mobs/sheet_mob_1085.png', sheetFrames: 1, cellW: 19, cellH: 24,
    drops: [
      { itemId: 921, baseRate: 75 }, { itemId: 507, baseRate: 40 }, { itemId: 509, baseRate: 15 },
      { itemId: 716, baseRate: 3 },
    ],
  },
  1087: {
    id: 1087, name: 'Orc Hero', level: 77, hp: 58570, baseExp: 5863, jobExp: 3289,
    atkMin: 340, atkMax: 440, def: 40, mdef: 45,
    stats: { str: 1, agi: 62, vit: 35, int: 55, dex: 75, luk: 60 },
    size: 'Large', race: 'Demi-Human', element: 'earth', elementLevel: 2,
    attackRange: 1.8, walkSpeed: 150, attackDelayMs: 1678, behavior: ['MVP Boss', 'Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1087.png', sheetFrames: 10, cellW: 74, cellH: 164,
    skills: [
      { name: 'Spiral Pierce', element: 'neutral', mult: 1.75, chance: 0.25 },
      { name: 'Thunder Storm', element: 'wind', mult: 1.65, chance: 0.2 },
    ],
    drops: [
      { itemId: 968, baseRate: 60 }, { itemId: 984, baseRate: 30 }, { itemId: 617, baseRate: 25 },
      { itemId: 1304, baseRate: 18 }, { itemId: 2299, baseRate: 12 }, { itemId: 4143, baseRate: 0.01, stealProtected: true },
    ],
  },
  1090: {
    id: 1090, name: 'Mastering', level: 15, hp: 2415, baseExp: 260, jobExp: 140,
    atkMin: 42, atkMax: 58, def: 5, mdef: 15,
    stats: { str: 1, agi: 14, vit: 18, int: 10, dex: 24, luk: 60 },
    size: 'Medium', race: 'Plant', element: 'water', elementLevel: 1,
    attackRange: 1.6, walkSpeed: 280, attackDelayMs: 1120, behavior: ['Mini-Boss', 'Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1090.png', sheetFrames: 4, cellW: 100, cellH: 96,
    skills: [{ name: 'Water Ball', element: 'water', mult: 1.55, chance: 0.24 }],
    drops: [
      { itemId: 909, baseRate: 90 }, { itemId: 504, baseRate: 35 }, { itemId: 603, baseRate: 8 },
      { itemId: 607, baseRate: 12 }, { itemId: 4210, baseRate: 0.01, stealProtected: true },
    ],
  },
  1093: {
    id: 1093, name: 'Eclipse', level: 14, hp: 1800, baseExp: 195, jobExp: 130,
    atkMin: 34, atkMax: 48, def: 5, mdef: 40,
    stats: { str: 1, agi: 32, vit: 14, int: 15, dex: 24, luk: 80 },
    size: 'Medium', race: 'Brute', element: 'neutral', elementLevel: 3,
    attackRange: 1.5, walkSpeed: 200, attackDelayMs: 1356, behavior: ['Mini-Boss', 'Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1093.png', sheetFrames: 12, cellW: 55, cellH: 44,
    skills: [{ name: 'Sonic Strike', element: 'neutral', mult: 1.5, chance: 0.22 }],
    drops: [
      { itemId: 705, baseRate: 80 }, { itemId: 645, baseRate: 25 }, { itemId: 603, baseRate: 6 },
      { itemId: 2209, baseRate: 10 }, { itemId: 4207, baseRate: 0.01, stealProtected: true },
    ],
  },
  1095: {
    id: 1095, name: 'Andre', level: 17, hp: 688, baseExp: 109, jobExp: 71,
    atkMin: 60, atkMax: 71, def: 10, mdef: 0,
    stats: { str: 1, agi: 17, vit: 24, int: 20, dex: 26, luk: 20 },
    size: 'Small', race: 'Insect', element: 'earth', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 300, attackDelayMs: 1288, behavior: ['Looter', 'Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1095.png', sheetFrames: 6, cellW: 51, cellH: 37,
    drops: [
      { itemId: 910, baseRate: 55 }, { itemId: 935, baseRate: 35 }, { itemId: 938, baseRate: 15 },
      { itemId: 4036, baseRate: 0.01, stealProtected: true },
    ],
  },
  1096: {
    id: 1096, name: 'Angeling', level: 30, hp: 18500, baseExp: 1850, jobExp: 1250,
    atkMin: 120, atkMax: 195, def: 10, mdef: 70,
    stats: { str: 1, agi: 48, vit: 24, int: 70, dex: 62, luk: 120 },
    size: 'Medium', race: 'Angel', element: 'holy', elementLevel: 4,
    attackRange: 1.5, walkSpeed: 200, attackDelayMs: 1072, behavior: ['Mini-Boss', 'Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1096.png', sheetFrames: 27, cellW: 68, cellH: 47,
    skills: [{ name: 'Holy Cross', element: 'holy', mult: 1.65, chance: 0.25 }],
    drops: [
      { itemId: 909, baseRate: 85 }, { itemId: 607, baseRate: 25 }, { itemId: 617, baseRate: 12 },
      { itemId: 2254, baseRate: 4 }, { itemId: 4054, baseRate: 0.01, stealProtected: true },
    ],
  },
  1099: {
    id: 1099, name: 'Argiope', level: 41, hp: 4382, baseExp: 1797, jobExp: 849,
    atkMin: 265, atkMax: 345, def: 30, mdef: 0,
    stats: { str: 1, agi: 41, vit: 31, int: 10, dex: 56, luk: 30 },
    size: 'Large', race: 'Insect', element: 'poison', elementLevel: 1,
    attackRange: 1.6, walkSpeed: 300, attackDelayMs: 1792, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1099.png', sheetFrames: 32, cellW: 81, cellH: 61,
    skills: [{ name: 'Venom Dust', element: 'poison', mult: 1.45, chance: 0.24 }],
    drops: [
      { itemId: 912, baseRate: 40 }, { itemId: 943, baseRate: 30 }, { itemId: 511, baseRate: 20 },
      { itemId: 2404, baseRate: 0.6 }, { itemId: 4114, baseRate: 0.01, stealProtected: true },
    ],
  },
  1104: {
    id: 1104, name: 'Coco', level: 17, hp: 817, baseExp: 120, jobExp: 78,
    atkMin: 56, atkMax: 67, def: 0, mdef: 0,
    stats: { str: 24, agi: 17, vit: 34, int: 20, dex: 24, luk: 10 },
    size: 'Small', race: 'Brute', element: 'earth', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 150, attackDelayMs: 1864, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1104.png', sheetFrames: 6, cellW: 29, cellH: 42,
    drops: [
      { itemId: 1026, baseRate: 90 }, { itemId: 919, baseRate: 35 }, { itemId: 514, baseRate: 15 },
      { itemId: 4041, baseRate: 0.01, stealProtected: true },
    ],
  },
  1105: {
    id: 1105, name: 'Deniro', level: 19, hp: 760, baseExp: 135, jobExp: 85,
    atkMin: 68, atkMax: 79, def: 15, mdef: 0,
    stats: { str: 1, agi: 19, vit: 30, int: 20, dex: 43, luk: 10 },
    size: 'Small', race: 'Insect', element: 'earth', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 150, attackDelayMs: 1288, behavior: ['Looter', 'Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1105.png', sheetFrames: 6, cellW: 51, cellH: 37,
    drops: [
      { itemId: 910, baseRate: 55 }, { itemId: 911, baseRate: 25 }, { itemId: 507, baseRate: 18 },
      { itemId: 4036, baseRate: 0.01, stealProtected: true },
    ],
  },
  1120: {
    id: 1120, name: 'Ghostring', level: 32, hp: 22500, baseExp: 1950, jobExp: 1380,
    atkMin: 110, atkMax: 165, def: 5, mdef: 60,
    stats: { str: 40, agi: 27, vit: 22, int: 45, dex: 64, luk: 40 },
    size: 'Medium', race: 'Demon', element: 'ghost', elementLevel: 4,
    attackRange: 1.5, walkSpeed: 300, attackDelayMs: 1220, behavior: ['Mini-Boss', 'Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1120.png', sheetFrames: 5, cellW: 40, cellH: 47,
    skills: [{ name: 'Soul Strike', element: 'ghost', mult: 1.65, chance: 0.25 }],
    drops: [
      { itemId: 717, baseRate: 45 }, { itemId: 603, baseRate: 15 }, { itemId: 1607, baseRate: 6 },
      { itemId: 4047, baseRate: 0.01, stealProtected: true },
    ],
  },
  1128: {
    id: 1128, name: 'Horn', level: 18, hp: 659, baseExp: 134, jobExp: 86,
    atkMin: 58, atkMax: 69, def: 10, mdef: 0,
    stats: { str: 22, agi: 18, vit: 28, int: 10, dex: 47, luk: 15 },
    size: 'Medium', race: 'Insect', element: 'earth', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 200, attackDelayMs: 1528, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1128.png', sheetFrames: 6, cellW: 72, cellH: 53,
    drops: [
      { itemId: 947, baseRate: 90 }, { itemId: 943, baseRate: 22 }, { itemId: 508, baseRate: 14 },
      { itemId: 4045, baseRate: 0.01, stealProtected: true },
    ],
  },
  1160: {
    id: 1160, name: 'Piere', level: 18, hp: 733, baseExp: 122, jobExp: 78,
    atkMin: 64, atkMax: 75, def: 15, mdef: 0,
    stats: { str: 1, agi: 18, vit: 26, int: 20, dex: 27, luk: 15 },
    size: 'Small', race: 'Insect', element: 'earth', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 200, attackDelayMs: 1288, behavior: ['Looter', 'Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1160.png', sheetFrames: 6, cellW: 51, cellH: 37,
    drops: [
      { itemId: 910, baseRate: 55 }, { itemId: 935, baseRate: 30 }, { itemId: 508, baseRate: 15 },
      { itemId: 4036, baseRate: 0.01, stealProtected: true },
    ],
  },
  1166: {
    id: 1166, name: 'Savage', level: 26, hp: 2092, baseExp: 521, jobExp: 248,
    atkMin: 120, atkMax: 150, def: 10, mdef: 5,
    stats: { str: 1, agi: 26, vit: 54, int: 10, dex: 37, luk: 15 },
    size: 'Large', race: 'Brute', element: 'earth', elementLevel: 2,
    attackRange: 1.5, walkSpeed: 150, attackDelayMs: 1960, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1166.png', sheetFrames: 11, cellW: 80, cellH: 50,
    skills: [{ name: 'Charge Attack', element: 'neutral', mult: 1.45, chance: 0.2 }],
    drops: [
      { itemId: 1028, baseRate: 55 }, { itemId: 517, baseRate: 45 }, { itemId: 919, baseRate: 30 },
      { itemId: 757, baseRate: 1.2 }, { itemId: 4078, baseRate: 0.01, stealProtected: true },
    ],
  },
  1174: {
    id: 1174, name: 'Stainer', level: 16, hp: 538, baseExp: 105, jobExp: 70,
    atkMin: 53, atkMax: 64, def: 10, mdef: 0,
    stats: { str: 1, agi: 40, vit: 16, int: 5, dex: 30, luk: 5 },
    size: 'Small', race: 'Insect', element: 'wind', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 200, attackDelayMs: 1688, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1174.png', sheetFrames: 2, cellW: 26, cellH: 28,
    drops: [
      { itemId: 928, baseRate: 55 }, { itemId: 935, baseRate: 30 }, { itemId: 992, baseRate: 1.0 },
      { itemId: 4039, baseRate: 0.01, stealProtected: true },
    ],
  },
  1214: {
    id: 1214, name: 'Choco', level: 43, hp: 4278, baseExp: 1265, jobExp: 1265,
    atkMin: 240, atkMax: 310, def: 5, mdef: 5,
    stats: { str: 55, agi: 62, vit: 48, int: 45, dex: 60, luk: 25 },
    size: 'Small', race: 'Brute', element: 'fire', elementLevel: 1,
    attackRange: 1.4, walkSpeed: 200, attackDelayMs: 1450, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1214.png', sheetFrames: 3, cellW: 35, cellH: 38,
    skills: [{ name: 'Fire Pillar', element: 'fire', mult: 1.5, chance: 0.2 }],
    drops: [
      { itemId: 942, baseRate: 55 }, { itemId: 513, baseRate: 45 }, { itemId: 994, baseRate: 1.5 },
      { itemId: 656, baseRate: 5 }, { itemId: 4236, baseRate: 0.01, stealProtected: true },
    ],
  },
  1242: {
    id: 1242, name: 'Marin', level: 15, hp: 742, baseExp: 66, jobExp: 44,
    atkMin: 39, atkMax: 43, def: 0, mdef: 10,
    stats: { str: 1, agi: 10, vit: 10, int: 5, dex: 35, luk: 15 },
    size: 'Medium', race: 'Plant', element: 'water', elementLevel: 2,
    attackRange: 1.4, walkSpeed: 400, attackDelayMs: 1872, behavior: ['Passive', 'Looter'],
    sheetUrl: './src/assets/mobs/sheet_mob_1242.png', sheetFrames: 4, cellW: 41, cellH: 39,
    skills: [{ name: 'Cold Bolt', element: 'water', mult: 1.35, chance: 0.2 }],
    drops: [
      { itemId: 909, baseRate: 65 }, { itemId: 991, baseRate: 1.8 }, { itemId: 995, baseRate: 0.5 },
      { itemId: 4196, baseRate: 0.01, stealProtected: true },
    ],
  },
  1582: {
    id: 1582, name: 'Deviling', level: 35, hp: 26500, baseExp: 2450, jobExp: 1750,
    atkMin: 140, atkMax: 245, def: 5, mdef: 70,
    stats: { str: 30, agi: 50, vit: 24, int: 75, dex: 72, luk: 120 },
    size: 'Medium', race: 'Demon', element: 'shadow', elementLevel: 4,
    attackRange: 1.5, walkSpeed: 200, attackDelayMs: 1072, behavior: ['Mini-Boss', 'Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1582.png', sheetFrames: 8, cellW: 86, cellH: 57,
    skills: [{ name: 'Dark Strike', element: 'shadow', mult: 1.7, chance: 0.26 }],
    drops: [
      { itemId: 607, baseRate: 30 }, { itemId: 617, baseRate: 15 }, { itemId: 984, baseRate: 12 },
      { itemId: 2255, baseRate: 4 }, { itemId: 4174, baseRate: 0.01, stealProtected: true },
    ],
  },
  // --- Morroc, Geffen & Payon Expansion Monsters ---
  1010: {
    id: 1010, name: 'Willow', level: 4, hp: 95, baseExp: 5, jobExp: 4,
    atkMin: 9, atkMax: 12, def: 5, mdef: 15,
    stats: { str: 1, agi: 4, vit: 8, int: 30, dex: 9, luk: 10 },
    size: 'Medium', race: 'Plant', element: 'earth', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1672, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1010.png', sheetFrames: 5, cellW: 64, cellH: 70,
    drops: [{ itemId: 902, baseRate: 90.0 }, { itemId: 1019, baseRate: 1.0 }, { itemId: 907, baseRate: 15.0 }, { itemId: 516, baseRate: 7.0 }, { itemId: 1068, baseRate: 35.0 }, { itemId: 1067, baseRate: 20.0 }, { itemId: 4010, baseRate: 0.01, stealProtected: true }],
  },
  1011: {
    id: 1011, name: 'Chonchon', level: 4, hp: 67, baseExp: 5, jobExp: 4,
    atkMin: 10, atkMax: 13, def: 10, mdef: 0,
    stats: { str: 1, agi: 10, vit: 4, int: 5, dex: 12, luk: 2 },
    size: 'Small', race: 'Insect', element: 'wind', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1076, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1011.png', sheetFrames: 12, cellW: 37, cellH: 34,
    drops: [{ itemId: 998, baseRate: 0.5 }, { itemId: 935, baseRate: 65.0 }, { itemId: 909, baseRate: 15.0 }, { itemId: 1205, baseRate: 0.55 }, { itemId: 601, baseRate: 1.0 }, { itemId: 742, baseRate: 0.05 }, { itemId: 4009, baseRate: 0.01, stealProtected: true }],
  },
  1012: {
    id: 1012, name: 'Roda Frog', level: 5, hp: 133, baseExp: 6, jobExp: 5,
    atkMin: 11, atkMax: 14, def: 0, mdef: 5,
    stats: { str: 1, agi: 5, vit: 5, int: 5, dex: 10, luk: 5 },
    size: 'Medium', race: 'Fish', element: 'water', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 2016, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1012.png', sheetFrames: 4, cellW: 46, cellH: 55,
    drops: [{ itemId: 918, baseRate: 90.0 }, { itemId: 908, baseRate: 5.0 }, { itemId: 511, baseRate: 3.0 }, { itemId: 721, baseRate: 0.07 }, { itemId: 713, baseRate: 20.0 }, { itemId: 4014, baseRate: 0.01, stealProtected: true }],
  },
  1024: {
    id: 1024, name: 'Wormtail', level: 14, hp: 426, baseExp: 59, jobExp: 40,
    atkMin: 42, atkMax: 51, def: 5, mdef: 0,
    stats: { str: 1, agi: 14, vit: 28, int: 5, dex: 46, luk: 5 },
    size: 'Medium', race: 'Plant', element: 'earth', elementLevel: 1,
    attackRange: 2.3, walkSpeed: 200, attackDelayMs: 1048, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1024.png', sheetFrames: 4, cellW: 43, cellH: 104,
    drops: [{ itemId: 993, baseRate: 0.6 }, { itemId: 1011, baseRate: 0.25 }, { itemId: 906, baseRate: 55.0 }, { itemId: 1408, baseRate: 0.3 }, { itemId: 508, baseRate: 0.7 }, { itemId: 721, baseRate: 0.05 }, { itemId: 4034, baseRate: 0.01, stealProtected: true }],
  },
  1025: {
    id: 1025, name: 'Boa', level: 15, hp: 471, baseExp: 72, jobExp: 48,
    atkMin: 46, atkMax: 55, def: 0, mdef: 0,
    stats: { str: 1, agi: 15, vit: 15, int: 10, dex: 35, luk: 5 },
    size: 'Medium', race: 'Brute', element: 'earth', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1576, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1025.png', sheetFrames: 6, cellW: 46, cellH: 42,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 926, baseRate: 90.0 }, { itemId: 1117, baseRate: 0.15 }, { itemId: 507, baseRate: 9.0 }, { itemId: 1011, baseRate: 0.35 }, { itemId: 937, baseRate: 8.0 }, { itemId: 954, baseRate: 0.01 }, { itemId: 4037, baseRate: 0.01, stealProtected: true }],
  },
  1030: {
    id: 1030, name: 'Anacondaq', level: 23, hp: 1109, baseExp: 300, jobExp: 149,
    atkMin: 124, atkMax: 157, def: 0, mdef: 0,
    stats: { str: 1, agi: 23, vit: 28, int: 10, dex: 36, luk: 5 },
    size: 'Medium', race: 'Brute', element: 'poison', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1576, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1030.png', sheetFrames: 6, cellW: 46, cellH: 42,
    skills: [{ name: 'Venom Dust', element: 'poison', mult: 1.4, chance: 0.22 }],
    drops: [{ itemId: 1011, baseRate: 0.5 }, { itemId: 937, baseRate: 90.0 }, { itemId: 1455, baseRate: 0.1 }, { itemId: 926, baseRate: 15.0 }, { itemId: 936, baseRate: 2.0 }, { itemId: 508, baseRate: 1.5 }, { itemId: 4062, baseRate: 0.01, stealProtected: true }],
  },
  1033: {
    id: 1033, name: 'Elder Willow', level: 20, hp: 693, baseExp: 163, jobExp: 101,
    atkMin: 58, atkMax: 70, def: 10, mdef: 30,
    stats: { str: 1, agi: 20, vit: 25, int: 35, dex: 38, luk: 30 },
    size: 'Medium', race: 'Plant', element: 'fire', elementLevel: 2,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1372, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1033.png', sheetFrames: 5, cellW: 64, cellH: 70,
    skills: [{ name: 'Fire Bolt', element: 'fire', mult: 1.5, chance: 0.24 }],
    drops: [{ itemId: 990, baseRate: 0.5 }, { itemId: 907, baseRate: 90.0 }, { itemId: 1019, baseRate: 3.5 }, { itemId: 757, baseRate: 0.4 }, { itemId: 2329, baseRate: 0.3 }, { itemId: 690, baseRate: 1.0 }, { itemId: 4052, baseRate: 0.01, stealProtected: true }],
  },
  1035: {
    id: 1035, name: 'Hunter Fly', level: 42, hp: 5242, baseExp: 1517, jobExp: 952,
    atkMin: 246, atkMax: 333, def: 25, mdef: 15,
    stats: { str: 33, agi: 105, vit: 32, int: 15, dex: 72, luk: 30 },
    size: 'Small', race: 'Insect', element: 'wind', elementLevel: 2,
    attackRange: 1.2, walkSpeed: 150, attackDelayMs: 676, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1035.png', sheetFrames: 12, cellW: 37, cellH: 34,
    skills: [{ name: 'Thunderstorm', element: 'wind', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 996, baseRate: 0.3 }, { itemId: 999, baseRate: 1.0 }, { itemId: 943, baseRate: 53.35 }, { itemId: 912, baseRate: 13.0 }, { itemId: 756, baseRate: 1.29 }, { itemId: 2259, baseRate: 0.01 }, { itemId: 4115, baseRate: 0.01, stealProtected: true }],
  },
  1037: {
    id: 1037, name: 'Side Winder', level: 43, hp: 4929, baseExp: 1996, jobExp: 993,
    atkMin: 240, atkMax: 320, def: 5, mdef: 10,
    stats: { str: 38, agi: 43, vit: 40, int: 15, dex: 115, luk: 20 },
    size: 'Medium', race: 'Brute', element: 'poison', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1576, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1037.png', sheetFrames: 6, cellW: 46, cellH: 42,
    skills: [{ name: 'Venom Dust', element: 'poison', mult: 1.4, chance: 0.22 }],
    drops: [{ itemId: 954, baseRate: 53.35 }, { itemId: 912, baseRate: 14.0 }, { itemId: 756, baseRate: 1.34 }, { itemId: 1120, baseRate: 0.02 }, { itemId: 937, baseRate: 25.0 }, { itemId: 926, baseRate: 50.0 }, { itemId: 4117, baseRate: 0.01, stealProtected: true }],
  },
  1040: {
    id: 1040, name: 'Golem', level: 25, hp: 3900, baseExp: 465, jobExp: 94,
    atkMin: 175, atkMax: 187, def: 40, mdef: 0,
    stats: { str: 1, agi: 15, vit: 25, int: 0, dex: 15, luk: 0 },
    size: 'Large', race: 'Formless', element: 'neutral', elementLevel: 3,
    attackRange: 1.2, walkSpeed: 300, attackDelayMs: 1608, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1040.png', sheetFrames: 18, cellW: 82, cellH: 115,
    skills: [{ name: 'Bash', element: 'neutral', mult: 1.4, chance: 0.2 }],
    drops: [{ itemId: 999, baseRate: 1.5 }, { itemId: 953, baseRate: 90.0 }, { itemId: 912, baseRate: 2.2 }, { itemId: 757, baseRate: 0.7 }, { itemId: 1003, baseRate: 2.1 }, { itemId: 715, baseRate: 2.0 }, { itemId: 4072, baseRate: 0.01, stealProtected: true }],
  },
  1042: {
    id: 1042, name: 'Steel Chonchon', level: 17, hp: 530, baseExp: 109, jobExp: 71,
    atkMin: 54, atkMax: 65, def: 15, mdef: 0,
    stats: { str: 1, agi: 43, vit: 17, int: 5, dex: 33, luk: 10 },
    size: 'Small', race: 'Insect', element: 'wind', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 150, attackDelayMs: 1076, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1042.png', sheetFrames: 12, cellW: 37, cellH: 34,
    skills: [{ name: 'Thunderstorm', element: 'wind', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 992, baseRate: 0.9 }, { itemId: 999, baseRate: 0.3 }, { itemId: 910, baseRate: 24.0 }, { itemId: 935, baseRate: 90.0 }, { itemId: 943, baseRate: 0.3 }, { itemId: 998, baseRate: 2.0 }, { itemId: 4042, baseRate: 0.01, stealProtected: true }],
  },
  1055: {
    id: 1055, name: 'Muka', level: 17, hp: 610, baseExp: 273, jobExp: 120,
    atkMin: 40, atkMax: 49, def: 5, mdef: 5,
    stats: { str: 15, agi: 15, vit: 30, int: 5, dex: 20, luk: 10 },
    size: 'Large', race: 'Plant', element: 'earth', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 300, attackDelayMs: 1960, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1055.png', sheetFrames: 5, cellW: 42, cellH: 67,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 993, baseRate: 0.7 }, { itemId: 952, baseRate: 90.0 }, { itemId: 713, baseRate: 20.0 }, { itemId: 511, baseRate: 4.0 }, { itemId: 507, baseRate: 10.0 }, { itemId: 1451, baseRate: 0.5 }, { itemId: 4036, baseRate: 0.01, stealProtected: true }],
  },
  1060: {
    id: 1060, name: 'Bigfoot', level: 25, hp: 1619, baseExp: 310, jobExp: 188,
    atkMin: 198, atkMax: 220, def: 10, mdef: 0,
    stats: { str: 1, agi: 25, vit: 55, int: 15, dex: 20, luk: 25 },
    size: 'Large', race: 'Brute', element: 'earth', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 300, attackDelayMs: 1260, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1060.png', sheetFrames: 21, cellW: 78, cellH: 112,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 948, baseRate: 90.0 }, { itemId: 2289, baseRate: 0.05 }, { itemId: 919, baseRate: 50.0 }, { itemId: 740, baseRate: 0.8 }, { itemId: 516, baseRate: 15.0 }, { itemId: 518, baseRate: 4.5 }, { itemId: 4074, baseRate: 0.01, stealProtected: true }],
  },
  1089: {
    id: 1089, name: 'Toad', level: 10, hp: 5065, baseExp: 100, jobExp: 50,
    atkMin: 26, atkMax: 32, def: 0, mdef: 0,
    stats: { str: 1, agi: 5, vit: 10, int: 10, dex: 10, luk: 25 },
    size: 'Medium', race: 'Fish', element: 'water', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1236, behavior: ['Mini-Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1089.png', sheetFrames: 4, cellW: 90, cellH: 108,
    skills: [{ name: 'Water Ball', element: 'water', mult: 1.65, chance: 0.25 }],
    drops: [{ itemId: 2244, baseRate: 0.5 }, { itemId: 518, baseRate: 20.0 }, { itemId: 729, baseRate: 10.0 }, { itemId: 746, baseRate: 15.0 }, { itemId: 970, baseRate: 1.0 }, { itemId: 971, baseRate: 1.0 }, { itemId: 4306, baseRate: 0.01, stealProtected: true }],
  },
  1091: {
    id: 1091, name: 'Dragon Fly', level: 8, hp: 2400, baseExp: 88, jobExp: 44,
    atkMin: 22, atkMax: 27, def: 40, mdef: 0,
    stats: { str: 1, agi: 20, vit: 8, int: 15, dex: 17, luk: 5 },
    size: 'Small', race: 'Insect', element: 'wind', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 100, attackDelayMs: 1076, behavior: ['Mini-Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1091.png', sheetFrames: 12, cellW: 41, cellH: 39,
    skills: [{ name: 'Thunderstorm', element: 'wind', mult: 1.65, chance: 0.25 }],
    drops: [{ itemId: 2245, baseRate: 2.0 }, { itemId: 507, baseRate: 80.0 }, { itemId: 719, baseRate: 15.0 }, { itemId: 742, baseRate: 20.0 }, { itemId: 2607, baseRate: 30.0 }, { itemId: 625, baseRate: 0.5 }, { itemId: 4179, baseRate: 0.01, stealProtected: true }],
  },
  1092: {
    id: 1092, name: 'Vagabond Wolf', level: 24, hp: 12240, baseExp: 247, jobExp: 176,
    atkMin: 135, atkMax: 159, def: 10, mdef: 0,
    stats: { str: 57, agi: 45, vit: 48, int: 20, dex: 50, luk: 65 },
    size: 'Medium', race: 'Brute', element: 'earth', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 150, attackDelayMs: 1048, behavior: ['Mini-Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1092.png', sheetFrames: 15, cellW: 79, cellH: 66,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.65, chance: 0.25 }],
    drops: [{ itemId: 2248, baseRate: 2.0 }, { itemId: 920, baseRate: 80.0 }, { itemId: 728, baseRate: 15.0 }, { itemId: 1148, baseRate: 1.0 }, { itemId: 2521, baseRate: 10.0 }, { itemId: 725, baseRate: 0.1 }, { itemId: 4183, baseRate: 0.01, stealProtected: true }],
  },
  1094: {
    id: 1094, name: 'Ambernite', level: 13, hp: 495, baseExp: 57, jobExp: 38,
    atkMin: 39, atkMax: 46, def: 30, mdef: 0,
    stats: { str: 1, agi: 13, vit: 13, int: 5, dex: 18, luk: 5 },
    size: 'Large', race: 'Insect', element: 'water', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 400, attackDelayMs: 2048, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1094.png', sheetFrames: 8, cellW: 42, cellH: 50,
    drops: [{ itemId: 991, baseRate: 0.5 }, { itemId: 946, baseRate: 90.0 }, { itemId: 910, baseRate: 12.0 }, { itemId: 935, baseRate: 30.0 }, { itemId: 943, baseRate: 0.02 }, { itemId: 757, baseRate: 0.14 }, { itemId: 4032, baseRate: 0.01, stealProtected: true }],
  },
  1106: {
    id: 1106, name: 'Desert Wolf', level: 27, hp: 1716, baseExp: 427, jobExp: 266,
    atkMin: 169, atkMax: 208, def: 0, mdef: 10,
    stats: { str: 56, agi: 27, vit: 45, int: 15, dex: 56, luk: 10 },
    size: 'Medium', race: 'Brute', element: 'fire', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1120, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1106.png', sheetFrames: 5, cellW: 76, cellH: 65,
    skills: [{ name: 'Fire Bolt', element: 'fire', mult: 1.5, chance: 0.24 }],
    drops: [{ itemId: 1253, baseRate: 0.05 }, { itemId: 7030, baseRate: 55.0 }, { itemId: 2311, baseRate: 0.01 }, { itemId: 517, baseRate: 12.0 }, { itemId: 920, baseRate: 20.0 }, { itemId: 756, baseRate: 0.53 }, { itemId: 4082, baseRate: 0.01, stealProtected: true }],
  },
  1110: {
    id: 1110, name: 'Dokebi', level: 33, hp: 2697, baseExp: 889, jobExp: 455,
    atkMin: 197, atkMax: 249, def: 0, mdef: 10,
    stats: { str: 50, agi: 50, vit: 40, int: 35, dex: 69, luk: 40 },
    size: 'Small', race: 'Demon', element: 'shadow', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 250, attackDelayMs: 1156, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1110.png', sheetFrames: 3, cellW: 29, cellH: 62,
    skills: [{ name: 'Dark Strike', element: 'shadow', mult: 1.6, chance: 0.25 }],
    drops: [{ itemId: 1021, baseRate: 90.0 }, { itemId: 757, baseRate: 1.5 }, { itemId: 1517, baseRate: 0.02 }, { itemId: 1613, baseRate: 0.01 }, { itemId: 969, baseRate: 0.01 }, { itemId: 1501, baseRate: 3.0 }, { itemId: 4098, baseRate: 0.01, stealProtected: true }],
  },
  1114: {
    id: 1114, name: 'Dustiness', level: 21, hp: 1044, baseExp: 218, jobExp: 140,
    atkMin: 80, atkMax: 102, def: 0, mdef: 10,
    stats: { str: 1, agi: 53, vit: 17, int: 0, dex: 38, luk: 5 },
    size: 'Small', race: 'Insect', element: 'wind', elementLevel: 2,
    attackRange: 1.2, walkSpeed: 150, attackDelayMs: 1004, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1114.png', sheetFrames: 8, cellW: 50, cellH: 42,
    skills: [{ name: 'Thunderstorm', element: 'wind', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 1057, baseRate: 90.0 }, { itemId: 1058, baseRate: 5.0 }, { itemId: 2291, baseRate: 0.04 }, { itemId: 928, baseRate: 20.0 }, { itemId: 1001, baseRate: 0.1 }, { itemId: 507, baseRate: 12.0 }, { itemId: 4056, baseRate: 0.01, stealProtected: true }],
  },
  1115: {
    id: 1115, name: 'Eddga', level: 65, hp: 152000, baseExp: 25025, jobExp: 12870,
    atkMin: 1215, atkMax: 1565, def: 15, mdef: 15,
    stats: { str: 78, agi: 70, vit: 85, int: 66, dex: 90, luk: 85 },
    size: 'Large', race: 'Brute', element: 'fire', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 300, attackDelayMs: 872, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1115.png', sheetFrames: 7, cellW: 105, cellH: 111,
    skills: [{ name: 'Fire Bolt', element: 'fire', mult: 1.85, chance: 0.3 }],
    drops: [{ itemId: 1133, baseRate: 1.5 }, { itemId: 2268, baseRate: 2.5 }, { itemId: 518, baseRate: 100.0 }, { itemId: 1258, baseRate: 5.0 }, { itemId: 1030, baseRate: 2.5 }, { itemId: 985, baseRate: 23.0 }, { itemId: 4123, baseRate: 0.01, stealProtected: true }],
  },
  1116: {
    id: 1116, name: 'Eggyra', level: 24, hp: 633, baseExp: 215, jobExp: 220,
    atkMin: 85, atkMax: 107, def: 20, mdef: 25,
    stats: { str: 1, agi: 36, vit: 24, int: 0, dex: 32, luk: 0 },
    size: 'Medium', race: 'Formless', element: 'ghost', elementLevel: 2,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1816, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1116.png', sheetFrames: 6, cellW: 35, cellH: 64,
    skills: [{ name: 'Soul Strike', element: 'ghost', mult: 1.5, chance: 0.24 }],
    drops: [{ itemId: 911, baseRate: 10.0 }, { itemId: 5015, baseRate: 0.2 }, { itemId: 7032, baseRate: 5.5 }, { itemId: 507, baseRate: 10.0 }, { itemId: 643, baseRate: 3.0 }, { itemId: 645, baseRate: 2.5 }, { itemId: 4070, baseRate: 0.01, stealProtected: true }],
  },
  1119: {
    id: 1119, name: 'Frilldora', level: 30, hp: 2023, baseExp: 529, jobExp: 319,
    atkMin: 200, atkMax: 239, def: 0, mdef: 10,
    stats: { str: 35, agi: 30, vit: 38, int: 15, dex: 53, luk: 30 },
    size: 'Medium', race: 'Brute', element: 'fire', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 300, attackDelayMs: 1540, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1119.png', sheetFrames: 8, cellW: 59, cellH: 53,
    skills: [{ name: 'Fire Bolt', element: 'fire', mult: 1.5, chance: 0.24 }],
    drops: [{ itemId: 1012, baseRate: 55.0 }, { itemId: 757, baseRate: 0.9 }, { itemId: 903, baseRate: 15.0 }, { itemId: 721, baseRate: 0.15 }, { itemId: 715, baseRate: 2.0 }, { itemId: 507, baseRate: 8.0 }, { itemId: 4088, baseRate: 0.01, stealProtected: true }],
  },
  1122: {
    id: 1122, name: 'Goblin (Knife)', level: 25, hp: 1176, baseExp: 310, jobExp: 188,
    atkMin: 118, atkMax: 140, def: 10, mdef: 5,
    stats: { str: 1, agi: 53, vit: 25, int: 20, dex: 38, luk: 10 },
    size: 'Medium', race: 'Demi-Human', element: 'wind', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 100, attackDelayMs: 1120, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1122.png', sheetFrames: 2, cellW: 51, cellH: 70,
    skills: [{ name: 'Thunderstorm', element: 'wind', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 998, baseRate: 2.7 }, { itemId: 911, baseRate: 90.0 }, { itemId: 756, baseRate: 0.43 }, { itemId: 2297, baseRate: 0.03 }, { itemId: 1211, baseRate: 0.1 }, { itemId: 2104, baseRate: 0.05 }, { itemId: 4060, baseRate: 0.01, stealProtected: true }],
  },
  1123: {
    id: 1123, name: 'Goblin (Flail)', level: 24, hp: 1034, baseExp: 287, jobExp: 176,
    atkMin: 88, atkMax: 100, def: 10, mdef: 5,
    stats: { str: 1, agi: 24, vit: 24, int: 15, dex: 66, luk: 10 },
    size: 'Medium', race: 'Demi-Human', element: 'fire', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 150, attackDelayMs: 1320, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1123.png', sheetFrames: 2, cellW: 70, cellH: 80,
    skills: [{ name: 'Fire Bolt', element: 'fire', mult: 1.5, chance: 0.24 }],
    drops: [{ itemId: 998, baseRate: 2.5 }, { itemId: 911, baseRate: 90.0 }, { itemId: 5010, baseRate: 0.03 }, { itemId: 1511, baseRate: 0.1 }, { itemId: 2104, baseRate: 0.01 }, { itemId: 507, baseRate: 15.5 }, { itemId: 4060, baseRate: 0.01, stealProtected: true }],
  },
  1124: {
    id: 1124, name: 'Goblin (Axe)', level: 24, hp: 1034, baseExp: 357, jobExp: 176,
    atkMin: 132, atkMax: 165, def: 10, mdef: 5,
    stats: { str: 1, agi: 24, vit: 24, int: 15, dex: 24, luk: 10 },
    size: 'Medium', race: 'Demi-Human', element: 'poison', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 250, attackDelayMs: 1624, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1124.png', sheetFrames: 2, cellW: 60, cellH: 80,
    skills: [{ name: 'Venom Dust', element: 'poison', mult: 1.4, chance: 0.22 }],
    drops: [{ itemId: 998, baseRate: 2.3 }, { itemId: 911, baseRate: 90.0 }, { itemId: 2275, baseRate: 0.03 }, { itemId: 5088, baseRate: 0.15 }, { itemId: 2104, baseRate: 0.01 }, { itemId: 507, baseRate: 15.5 }, { itemId: 4060, baseRate: 0.01, stealProtected: true }],
  },
  1125: {
    id: 1125, name: 'Goblin (Morningstar)', level: 23, hp: 1359, baseExp: 264, jobExp: 164,
    atkMin: 109, atkMax: 131, def: 10, mdef: 5,
    stats: { str: 1, agi: 23, vit: 46, int: 15, dex: 36, luk: 10 },
    size: 'Medium', race: 'Demi-Human', element: 'earth', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1624, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1125.png', sheetFrames: 2, cellW: 60, cellH: 95,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 993, baseRate: 1.0 }, { itemId: 998, baseRate: 1.7 }, { itemId: 5087, baseRate: 0.15 }, { itemId: 2263, baseRate: 0.03 }, { itemId: 1508, baseRate: 0.1 }, { itemId: 2104, baseRate: 0.01 }, { itemId: 4060, baseRate: 0.01, stealProtected: true }],
  },
  1126: {
    id: 1126, name: 'Goblin (Hammer)', level: 22, hp: 1952, baseExp: 241, jobExp: 152,
    atkMin: 105, atkMax: 127, def: 10, mdef: 5,
    stats: { str: 1, agi: 22, vit: 22, int: 15, dex: 32, luk: 10 },
    size: 'Medium', race: 'Demi-Human', element: 'water', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 300, attackDelayMs: 3074, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1126.png', sheetFrames: 2, cellW: 60, cellH: 80,
    skills: [{ name: 'Water Ball', element: 'water', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 998, baseRate: 1.5 }, { itemId: 911, baseRate: 90.0 }, { itemId: 1605, baseRate: 0.15 }, { itemId: 2104, baseRate: 0.01 }, { itemId: 5089, baseRate: 0.15 }, { itemId: 507, baseRate: 15.0 }, { itemId: 4060, baseRate: 0.01, stealProtected: true }],
  },
  1127: {
    id: 1127, name: 'Hode', level: 26, hp: 2282, baseExp: 550, jobExp: 300,
    atkMin: 146, atkMax: 177, def: 0, mdef: 30,
    stats: { str: 1, agi: 26, vit: 42, int: 5, dex: 49, luk: 40 },
    size: 'Medium', race: 'Brute', element: 'earth', elementLevel: 2,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1480, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1127.png', sheetFrames: 13, cellW: 77, cellH: 91,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 993, baseRate: 1.2 }, { itemId: 1055, baseRate: 90.0 }, { itemId: 757, baseRate: 0.8 }, { itemId: 938, baseRate: 30.0 }, { itemId: 1147, baseRate: 0.1 }, { itemId: 7021, baseRate: 0.01 }, { itemId: 4081, baseRate: 0.01, stealProtected: true }],
  },
  1133: {
    id: 1133, name: 'Kobold (Axe)', level: 36, hp: 3893, baseExp: 988, jobExp: 625,
    atkMin: 265, atkMax: 318, def: 15, mdef: 10,
    stats: { str: 1, agi: 90, vit: 36, int: 30, dex: 52, luk: 20 },
    size: 'Medium', race: 'Demi-Human', element: 'wind', elementLevel: 2,
    attackRange: 1.2, walkSpeed: 150, attackDelayMs: 1028, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1133.png', sheetFrames: 6, cellW: 60, cellH: 96,
    skills: [{ name: 'Thunderstorm', element: 'wind', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 999, baseRate: 1.0 }, { itemId: 1034, baseRate: 53.35 }, { itemId: 912, baseRate: 7.0 }, { itemId: 757, baseRate: 0.25 }, { itemId: 1220, baseRate: 0.02 }, { itemId: 2104, baseRate: 0.05 }, { itemId: 4091, baseRate: 0.01, stealProtected: true }],
  },
  1134: {
    id: 1134, name: 'Kobold (Hammer)', level: 31, hp: 2179, baseExp: 806, jobExp: 407,
    atkMin: 262, atkMax: 324, def: 15, mdef: 10,
    stats: { str: 1, agi: 31, vit: 31, int: 20, dex: 46, luk: 20 },
    size: 'Medium', race: 'Demi-Human', element: 'poison', elementLevel: 2,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1528, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1134.png', sheetFrames: 6, cellW: 70, cellH: 80,
    skills: [{ name: 'Venom Dust', element: 'poison', mult: 1.4, chance: 0.22 }],
    drops: [{ itemId: 999, baseRate: 1.0 }, { itemId: 1034, baseRate: 53.35 }, { itemId: 912, baseRate: 2.0 }, { itemId: 2104, baseRate: 0.03 }, { itemId: 508, baseRate: 1.0 }, { itemId: 2101, baseRate: 1.0 }, { itemId: 4091, baseRate: 0.01, stealProtected: true }],
  },
  1135: {
    id: 1135, name: 'Kobold (Mace)', level: 31, hp: 2179, baseExp: 644, jobExp: 407,
    atkMin: 186, atkMax: 216, def: 15, mdef: 10,
    stats: { str: 1, agi: 31, vit: 31, int: 20, dex: 88, luk: 20 },
    size: 'Medium', race: 'Demi-Human', element: 'fire', elementLevel: 2,
    attackRange: 1.2, walkSpeed: 300, attackDelayMs: 1228, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1135.png', sheetFrames: 6, cellW: 70, cellH: 80,
    skills: [{ name: 'Fire Bolt', element: 'fire', mult: 1.5, chance: 0.24 }],
    drops: [{ itemId: 990, baseRate: 0.35 }, { itemId: 999, baseRate: 1.0 }, { itemId: 1034, baseRate: 53.35 }, { itemId: 912, baseRate: 2.0 }, { itemId: 1355, baseRate: 0.05 }, { itemId: 2104, baseRate: 0.03 }, { itemId: 4091, baseRate: 0.01, stealProtected: true }],
  },
  1138: {
    id: 1138, name: 'Magnolia', level: 26, hp: 3195, baseExp: 393, jobExp: 248,
    atkMin: 120, atkMax: 151, def: 5, mdef: 30,
    stats: { str: 1, agi: 26, vit: 26, int: 0, dex: 39, luk: 5 },
    size: 'Small', race: 'Demon', element: 'water', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 250, attackDelayMs: 1560, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1138.png', sheetFrames: 4, cellW: 49, cellH: 59,
    skills: [{ name: 'Water Ball', element: 'water', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 7031, baseRate: 90.0 }, { itemId: 910, baseRate: 8.0 }, { itemId: 911, baseRate: 1.0 }, { itemId: 912, baseRate: 0.1 }, { itemId: 737, baseRate: 0.4 }, { itemId: 508, baseRate: 4.0 }, { itemId: 4076, baseRate: 0.01, stealProtected: true }],
  },
  1156: {
    id: 1156, name: 'Petite', level: 45, hp: 5747, baseExp: 1758, jobExp: 1075,
    atkMin: 300, atkMax: 355, def: 20, mdef: 45,
    stats: { str: 1, agi: 113, vit: 45, int: 55, dex: 73, luk: 80 },
    size: 'Medium', race: 'Dragon', element: 'wind', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 150, attackDelayMs: 1420, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1156.png', sheetFrames: 4, cellW: 53, cellH: 54,
    skills: [{ name: 'Thunderstorm', element: 'wind', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 1036, baseRate: 53.35 }, { itemId: 1037, baseRate: 3.0 }, { itemId: 985, baseRate: 0.61 }, { itemId: 509, baseRate: 10.0 }, { itemId: 13006, baseRate: 0.05 }, { itemId: 912, baseRate: 15.0 }, { itemId: 4120, baseRate: 0.01, stealProtected: true }],
  },
  1159: {
    id: 1159, name: 'Phreeoni', level: 69, hp: 188000, baseExp: 32175, jobExp: 16445,
    atkMin: 880, atkMax: 1530, def: 10, mdef: 20,
    stats: { str: 1, agi: 85, vit: 78, int: 35, dex: 130, luk: 60 },
    size: 'Large', race: 'Brute', element: 'neutral', elementLevel: 3,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1020, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1159.png', sheetFrames: 6, cellW: 139, cellH: 126,
    skills: [{ name: 'Bash', element: 'neutral', mult: 1.75, chance: 0.3 }],
    drops: [{ itemId: 1015, baseRate: 97.0 }, { itemId: 1223, baseRate: 5.0 }, { itemId: 1236, baseRate: 1.5 }, { itemId: 1014, baseRate: 50.0 }, { itemId: 2288, baseRate: 3.0 }, { itemId: 985, baseRate: 29.0 }, { itemId: 4121, baseRate: 0.01, stealProtected: true }],
  },
  1165: {
    id: 1165, name: 'Sandman', level: 34, hp: 3413, baseExp: 810, jobExp: 492,
    atkMin: 180, atkMax: 205, def: 10, mdef: 25,
    stats: { str: 24, agi: 34, vit: 58, int: 38, dex: 60, luk: 5 },
    size: 'Medium', race: 'Formless', element: 'earth', elementLevel: 3,
    attackRange: 1.2, walkSpeed: 250, attackDelayMs: 1672, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1165.png', sheetFrames: 6, cellW: 42, cellH: 54,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 997, baseRate: 0.35 }, { itemId: 1056, baseRate: 53.35 }, { itemId: 757, baseRate: 1.18 }, { itemId: 7043, baseRate: 3.5 }, { itemId: 1001, baseRate: 2.0 }, { itemId: 1257, baseRate: 0.01 }, { itemId: 4101, baseRate: 0.01, stealProtected: true }],
  },
  1180: {
    id: 1180, name: 'Nine Tail', level: 51, hp: 7766, baseExp: 2812, jobExp: 825,
    atkMin: 610, atkMax: 734, def: 10, mdef: 25,
    stats: { str: 1, agi: 80, vit: 46, int: 1, dex: 74, luk: 85 },
    size: 'Medium', race: 'Brute', element: 'fire', elementLevel: 3,
    attackRange: 1.2, walkSpeed: 150, attackDelayMs: 840, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1180.png', sheetFrames: 4, cellW: 59, cellH: 49,
    skills: [{ name: 'Fire Bolt', element: 'fire', mult: 1.5, chance: 0.24 }],
    drops: [{ itemId: 1022, baseRate: 46.56 }, { itemId: 746, baseRate: 2.0 }, { itemId: 603, baseRate: 1.0 }, { itemId: 604, baseRate: 1.0 }, { itemId: 526, baseRate: 2.5 }, { itemId: 525, baseRate: 3.5 }, { itemId: 4159, baseRate: 0.01, stealProtected: true }],
  },
  1189: {
    id: 1189, name: 'Orc Archer', level: 49, hp: 7440, baseExp: 1729, jobExp: 1787,
    atkMin: 310, atkMax: 390, def: 10, mdef: 5,
    stats: { str: 1, agi: 44, vit: 25, int: 20, dex: 125, luk: 20 },
    size: 'Medium', race: 'Demi-Human', element: 'earth', elementLevel: 1,
    attackRange: 6.8, walkSpeed: 300, attackDelayMs: 1960, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1189.png', sheetFrames: 6, cellW: 74, cellH: 94,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 1063, baseRate: 46.56 }, { itemId: 1753, baseRate: 10.0 }, { itemId: 1756, baseRate: 25.0 }, { itemId: 1755, baseRate: 25.0 }, { itemId: 1713, baseRate: 0.05 }, { itemId: 507, baseRate: 14.0 }, { itemId: 4256, baseRate: 0.01, stealProtected: true }],
  },
  1190: {
    id: 1190, name: 'Orc Lord', level: 74, hp: 783000, baseExp: 62205, jobExp: 8580,
    atkMin: 3700, atkMax: 4150, def: 40, mdef: 5,
    stats: { str: 85, agi: 82, vit: 30, int: 70, dex: 110, luk: 85 },
    size: 'Large', race: 'Demi-Human', element: 'earth', elementLevel: 4,
    attackRange: 1.2, walkSpeed: 100, attackDelayMs: 1248, behavior: ['Aggressive', 'MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1190.png', sheetFrames: 8, cellW: 86, cellH: 109,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.8, chance: 0.3 }],
    drops: [{ itemId: 1363, baseRate: 4.0 }, { itemId: 2621, baseRate: 4.0 }, { itemId: 5007, baseRate: 4.0 }, { itemId: 1371, baseRate: 4.0 }, { itemId: 617, baseRate: 10.0 }, { itemId: 985, baseRate: 42.68 }, { itemId: 4135, baseRate: 0.01, stealProtected: true }],
  },
  1213: {
    id: 1213, name: 'High Orc', level: 52, hp: 6890, baseExp: 3618, jobExp: 1639,
    atkMin: 428, atkMax: 533, def: 15, mdef: 5,
    stats: { str: 55, agi: 46, vit: 55, int: 35, dex: 82, luk: 40 },
    size: 'Large', race: 'Demi-Human', element: 'fire', elementLevel: 2,
    attackRange: 1.2, walkSpeed: 150, attackDelayMs: 1500, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1213.png', sheetFrames: 6, cellW: 81, cellH: 100,
    skills: [{ name: 'Fire Bolt', element: 'fire', mult: 1.5, chance: 0.24 }],
    drops: [{ itemId: 7002, baseRate: 25.0 }, { itemId: 1304, baseRate: 0.1 }, { itemId: 999, baseRate: 0.9 }, { itemId: 931, baseRate: 75.0 }, { itemId: 912, baseRate: 13.0 }, { itemId: 756, baseRate: 1.96 }, { itemId: 4322, baseRate: 0.01, stealProtected: true }],
  },
  1258: {
    id: 1258, name: 'Goblin Archer', level: 28, hp: 1750, baseExp: 461, jobExp: 284,
    atkMin: 89, atkMax: 113, def: 0, mdef: 0,
    stats: { str: 10, agi: 15, vit: 20, int: 15, dex: 72, luk: 20 },
    size: 'Small', race: 'Demi-Human', element: 'poison', elementLevel: 1,
    attackRange: 6.8, walkSpeed: 200, attackDelayMs: 1172, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1258.png', sheetFrames: 5, cellW: 49, cellH: 62,
    skills: [{ name: 'Venom Dust', element: 'poison', mult: 1.4, chance: 0.22 }],
    drops: [{ itemId: 2297, baseRate: 0.03 }, { itemId: 998, baseRate: 2.5 }, { itemId: 911, baseRate: 10.0 }, { itemId: 1765, baseRate: 30.0 }, { itemId: 507, baseRate: 6.0 }, { itemId: 1705, baseRate: 0.25 }, { itemId: 4157, baseRate: 0.01, stealProtected: true }],
  },
  1261: {
    id: 1261, name: 'Wild Rose', level: 38, hp: 2980, baseExp: 1113, jobExp: 688,
    atkMin: 315, atkMax: 360, def: 0, mdef: 15,
    stats: { str: 65, agi: 85, vit: 15, int: 35, dex: 65, luk: 80 },
    size: 'Small', race: 'Brute', element: 'wind', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 100, attackDelayMs: 964, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1261.png', sheetFrames: 6, cellW: 65, cellH: 64,
    skills: [{ name: 'Thunderstorm', element: 'wind', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 7053, baseRate: 53.35 }, { itemId: 748, baseRate: 0.5 }, { itemId: 5037, baseRate: 1.2 }, { itemId: 1767, baseRate: 30.0 }, { itemId: 624, baseRate: 0.35 }, { itemId: 528, baseRate: 6.0 }, { itemId: 4257, baseRate: 0.01, stealProtected: true }],
  },
  1273: {
    id: 1273, name: 'Orc Lady', level: 31, hp: 2000, baseExp: 644, jobExp: 407,
    atkMin: 135, atkMax: 170, def: 10, mdef: 10,
    stats: { str: 35, agi: 42, vit: 25, int: 15, dex: 69, luk: 55 },
    size: 'Medium', race: 'Demi-Human', element: 'earth', elementLevel: 2,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1050, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1273.png', sheetFrames: 6, cellW: 53, cellH: 90,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 7053, baseRate: 46.56 }, { itemId: 998, baseRate: 3.0 }, { itemId: 2602, baseRate: 0.01 }, { itemId: 2206, baseRate: 0.01 }, { itemId: 12127, baseRate: 0.1 }, { itemId: 7477, baseRate: 0.03 }, { itemId: 4255, baseRate: 0.01, stealProtected: true }],
  },
  1277: {
    id: 1277, name: 'Greatest General', level: 40, hp: 3632, baseExp: 1238, jobExp: 752,
    atkMin: 350, atkMax: 400, def: 15, mdef: 15,
    stats: { str: 1, agi: 20, vit: 60, int: 55, dex: 82, luk: 140 },
    size: 'Medium', race: 'Formless', element: 'fire', elementLevel: 2,
    attackRange: 3.4, walkSpeed: 200, attackDelayMs: 1152, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1277.png', sheetFrames: 5, cellW: 60, cellH: 118,
    skills: [{ name: 'Fire Bolt', element: 'fire', mult: 1.5, chance: 0.24 }],
    drops: [{ itemId: 7054, baseRate: 20.0 }, { itemId: 1019, baseRate: 20.0 }, { itemId: 1501, baseRate: 1.0 }, { itemId: 662, baseRate: 3.0 }, { itemId: 2272, baseRate: 0.01 }, { itemId: 508, baseRate: 2.5 }, { itemId: 4283, baseRate: 0.01, stealProtected: true }],
  },
  1278: {
    id: 1278, name: 'Stalactic Golem', level: 60, hp: 18700, baseExp: 5808, jobExp: 2695,
    atkMin: 950, atkMax: 1260, def: 50, mdef: 5,
    stats: { str: 73, agi: 45, vit: 85, int: 5, dex: 90, luk: 25 },
    size: 'Large', race: 'Formless', element: 'neutral', elementLevel: 4,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1264, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1278.png', sheetFrames: 8, cellW: 115, cellH: 125,
    skills: [{ name: 'Bash', element: 'neutral', mult: 1.4, chance: 0.2 }],
    drops: [{ itemId: 7004, baseRate: 20.0 }, { itemId: 7054, baseRate: 48.5 }, { itemId: 1000, baseRate: 2.5 }, { itemId: 997, baseRate: 0.3 }, { itemId: 757, baseRate: 2.5 }, { itemId: 985, baseRate: 1.63 }, { itemId: 4223, baseRate: 0.01, stealProtected: true }],
  },
  1282: {
    id: 1282, name: 'Kobold Archer', level: 33, hp: 2560, baseExp: 739, jobExp: 455,
    atkMin: 155, atkMax: 185, def: 10, mdef: 5,
    stats: { str: 10, agi: 20, vit: 15, int: 30, dex: 100, luk: 25 },
    size: 'Small', race: 'Demi-Human', element: 'fire', elementLevel: 1,
    attackRange: 6.8, walkSpeed: 200, attackDelayMs: 1008, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1282.png', sheetFrames: 12, cellW: 52, cellH: 64,
    skills: [{ name: 'Fire Bolt', element: 'fire', mult: 1.5, chance: 0.24 }],
    drops: [{ itemId: 912, baseRate: 2.5 }, { itemId: 999, baseRate: 0.6 }, { itemId: 1034, baseRate: 48.5 }, { itemId: 5118, baseRate: 0.5 }, { itemId: 1763, baseRate: 20.0 }, { itemId: 1711, baseRate: 0.05 }, { itemId: 4292, baseRate: 0.01, stealProtected: true }],
  },
  1296: {
    id: 1296, name: 'Kobold Leader', level: 65, hp: 18313, baseExp: 7432, jobExp: 2713,
    atkMin: 649, atkMax: 958, def: 37, mdef: 37,
    stats: { str: 5, agi: 90, vit: 36, int: 30, dex: 77, luk: 59 },
    size: 'Medium', race: 'Demi-Human', element: 'wind', elementLevel: 2,
    attackRange: 1.2, walkSpeed: 150, attackDelayMs: 1028, behavior: ['Mini-Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1296.png', sheetFrames: 6, cellW: 62, cellH: 94,
    skills: [{ name: 'Thunderstorm', element: 'wind', mult: 1.65, chance: 0.25 }],
    drops: [{ itemId: 999, baseRate: 4.5 }, { itemId: 1034, baseRate: 63.05 }, { itemId: 912, baseRate: 12.0 }, { itemId: 1511, baseRate: 0.06 }, { itemId: 1613, baseRate: 0.02 }, { itemId: 525, baseRate: 1.5 }, { itemId: 4291, baseRate: 0.01, stealProtected: true }],
  },
  1299: {
    id: 1299, name: 'Goblin Leader', level: 64, hp: 20152, baseExp: 6036, jobExp: 2184,
    atkMin: 663, atkMax: 752, def: 48, mdef: 16,
    stats: { str: 5, agi: 55, vit: 37, int: 30, dex: 69, luk: 58 },
    size: 'Medium', race: 'Demi-Human', element: 'wind', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 120, attackDelayMs: 1120, behavior: ['Mini-Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1299.png', sheetFrames: 8, cellW: 75, cellH: 82,
    skills: [{ name: 'Thunderstorm', element: 'wind', mult: 1.65, chance: 0.25 }],
    drops: [{ itemId: 7054, baseRate: 15.0 }, { itemId: 999, baseRate: 8.0 }, { itemId: 756, baseRate: 1.2 }, { itemId: 5090, baseRate: 0.5 }, { itemId: 2106, baseRate: 0.02 }, { itemId: 508, baseRate: 6.5 }, { itemId: 4155, baseRate: 0.01, stealProtected: true }],
  },
  1321: {
    id: 1321, name: 'Dragon Tail', level: 61, hp: 8368, baseExp: 3587, jobExp: 1453,
    atkMin: 520, atkMax: 715, def: 25, mdef: 19,
    stats: { str: 10, agi: 68, vit: 15, int: 5, dex: 67, luk: 67 },
    size: 'Medium', race: 'Insect', element: 'wind', elementLevel: 2,
    attackRange: 1.2, walkSpeed: 175, attackDelayMs: 862, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1321.png', sheetFrames: 6, cellW: 60, cellH: 60,
    skills: [{ name: 'Thunderstorm', element: 'wind', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 7064, baseRate: 44.13 }, { itemId: 1096, baseRate: 4.0 }, { itemId: 943, baseRate: 8.0 }, { itemId: 2207, baseRate: 0.08 }, { itemId: 2226, baseRate: 0.02 }, { itemId: 601, baseRate: 3.0 }, { itemId: 4178, baseRate: 0.01, stealProtected: true }],
  },
  1366: {
    id: 1366, name: 'Lava Golem', level: 77, hp: 24324, baseExp: 6470, jobExp: 3879,
    atkMin: 1541, atkMax: 2049, def: 65, mdef: 50,
    stats: { str: 1, agi: 57, vit: 115, int: 70, dex: 76, luk: 68 },
    size: 'Large', race: 'Formless', element: 'fire', elementLevel: 4,
    attackRange: 1.2, walkSpeed: 400, attackDelayMs: 2190, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1366.png', sheetFrames: 6, cellW: 79, cellH: 107,
    skills: [{ name: 'Fire Bolt', element: 'fire', mult: 1.5, chance: 0.24 }],
    drops: [{ itemId: 7096, baseRate: 45.59 }, { itemId: 7097, baseRate: 36.86 }, { itemId: 2317, baseRate: 0.01 }, { itemId: 2316, baseRate: 0.02 }, { itemId: 509, baseRate: 25.0 }, { itemId: 4184, baseRate: 0.01, stealProtected: true }],
  },
  1392: {
    id: 1392, name: 'Rotar Zairo', level: 25, hp: 1209, baseExp: 351, jobExp: 215,
    atkMin: 109, atkMax: 137, def: 4, mdef: 34,
    stats: { str: 1, agi: 62, vit: 45, int: 26, dex: 55, luk: 5 },
    size: 'Large', race: 'Formless', element: 'wind', elementLevel: 2,
    attackRange: 7.5, walkSpeed: 155, attackDelayMs: 2416, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1392.png', sheetFrames: 16, cellW: 131, cellH: 122,
    skills: [{ name: 'Thunderstorm', element: 'wind', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 7126, baseRate: 5.0 }, { itemId: 2312, baseRate: 0.01 }, { itemId: 7053, baseRate: 10.0 }, { itemId: 999, baseRate: 4.5 }, { itemId: 984, baseRate: 0.01 }, { itemId: 912, baseRate: 25.0 }, { itemId: 4192, baseRate: 0.01, stealProtected: true }],
  },
  1686: {
    id: 1686, name: 'Orc Baby', level: 21, hp: 912, baseExp: 220, jobExp: 220,
    atkMin: 135, atkMax: 270, def: 10, mdef: 10,
    stats: { str: 30, agi: 15, vit: 10, int: 18, dex: 35, luk: 2 },
    size: 'Small', race: 'Demi-Human', element: 'earth', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 672, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1686.png', sheetFrames: 4, cellW: 49, cellH: 53,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 7126, baseRate: 10.0 }, { itemId: 10004, baseRate: 1.0 }, { itemId: 2299, baseRate: 0.01 }, { itemId: 519, baseRate: 50.0 }, { itemId: 7270, baseRate: 2.0 }, { itemId: 7269, baseRate: 1.0 }, { itemId: 4375, baseRate: 0.01, stealProtected: true }],
  },
  // ==================== ORC DUNGEON MONSTERS (PRE-RENEWAL RATHENA) ====================
  1152: {
    id: 1152,
    name: 'Orc Skeleton',
    level: 28,
    hp: 2278,
    baseExp: 315,
    jobExp: 194,
    atkMin: 190,
    atkMax: 236,
    def: 10,
    mdef: 10,
    stats: { str: 1, agi: 14, vit: 18, int: 0, dex: 30, luk: 15 },
    size: 'Medium',
    race: 'Undead',
    element: 'undead',
    elementLevel: 1,
    attackRange: 1.2,
    walkSpeed: 200,
    attackDelayMs: 2420,
    behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1152.png',
    sheetFrames: 7,
    cellW: 66,
    cellH: 95,
    skills: [{ name: 'Undead Strike', element: 'undead', mult: 1.35, chance: 0.2 }],
    drops: [
      { itemId: 922, baseRate: 55.0 },
      { itemId: 932, baseRate: 35.0 },
      { itemId: 757, baseRate: 0.8 },
      { itemId: 511, baseRate: 0.5 },
      { itemId: 1358, baseRate: 0.1 },
      { itemId: 2299, baseRate: 0.02 },
      { itemId: 4085, baseRate: 0.01, stealProtected: true },
    ],
  },
  1153: {
    id: 1153,
    name: 'Orc Zombie',
    level: 24,
    hp: 1568,
    baseExp: 196,
    jobExp: 120,
    atkMin: 151,
    atkMax: 184,
    def: 5,
    mdef: 10,
    stats: { str: 1, agi: 12, vit: 24, int: 0, dex: 24, luk: 5 },
    size: 'Medium',
    race: 'Undead',
    element: 'undead',
    elementLevel: 1,
    attackRange: 1.2,
    walkSpeed: 400,
    attackDelayMs: 2852,
    behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1153.png',
    sheetFrames: 16,
    cellW: 60,
    cellH: 96,
    skills: [{ name: 'Rotten Claw', element: 'undead', mult: 1.25, chance: 0.18 }],
    drops: [
      { itemId: 1043, baseRate: 55.0 },
      { itemId: 938, baseRate: 30.0 },
      { itemId: 714, baseRate: 0.01 },
      { itemId: 4071, baseRate: 0.01, stealProtected: true },
    ],
  },
  1177: {
    id: 1177,
    name: 'Zenorc',
    level: 31,
    hp: 2585,
    baseExp: 967,
    jobExp: 407,
    atkMin: 188,
    atkMax: 223,
    def: 0,
    mdef: 15,
    stats: { str: 1, agi: 77, vit: 15, int: 0, dex: 76, luk: 10 },
    size: 'Medium',
    race: 'Demi-Human',
    element: 'shadow',
    elementLevel: 1,
    attackRange: 1.2,
    walkSpeed: 150,
    attackDelayMs: 1180,
    behavior: ['Aggressive', 'Looter'],
    sheetUrl: './src/assets/mobs/sheet_mob_1177.png',
    sheetFrames: 5,
    cellW: 35,
    cellH: 53,
    skills: [{ name: 'Venom Bite', element: 'poison', mult: 1.35, chance: 0.22 }],
    drops: [
      { itemId: 1044, baseRate: 55.0 },
      { itemId: 938, baseRate: 25.0 },
      { itemId: 508, baseRate: 1.0 },
      { itemId: 756, baseRate: 0.7 },
      { itemId: 640, baseRate: 0.2 },
      { itemId: 1006, baseRate: 0.05 },
      { itemId: 4096, baseRate: 0.01, stealProtected: true },
    ],
  },
  // ==================== PRONTERA / MJOLNIR / BYALAN MONSTERS (PRE-RENEWAL RATHENA) ====================
  1004: {
    id: 1004, name: 'Hornet', level: 8, hp: 169, baseExp: 19, jobExp: 15,
    atkMin: 22, atkMax: 27, def: 5, mdef: 5,
    stats: { str: 6, agi: 20, vit: 8, int: 10, dex: 17, luk: 5 },
    size: 'Small', race: 'Insect', element: 'wind', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 150, attackDelayMs: 1292, behavior: ['Assist'],
    sheetUrl: './src/assets/mobs/sheet_mob_1004.png', sheetFrames: 10, cellW: 37, cellH: 52,
    skills: [{ name: 'Wind Attack', element: 'wind', mult: 1.3, chance: 0.18 }],
    drops: [{ itemId: 939, baseRate: 55.0 }, { itemId: 909, baseRate: 35.0 }, { itemId: 511, baseRate: 3.5 }, { itemId: 518, baseRate: 1.5 }, { itemId: 992, baseRate: 0.8 }, { itemId: 1208, baseRate: 0.15 }, { itemId: 4019, baseRate: 0.01, stealProtected: true }],
  },
  1044: {
    id: 1044, name: 'Obeaune', level: 31, hp: 3952, baseExp: 644, jobExp: 407,
    atkMin: 141, atkMax: 165, def: 0, mdef: 40,
    stats: { str: 20, agi: 31, vit: 31, int: 55, dex: 74, luk: 85 },
    size: 'Medium', race: 'Fish', element: 'water', elementLevel: 2,
    attackRange: 1.5, walkSpeed: 200, attackDelayMs: 1872, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1044.png', sheetFrames: 4, cellW: 73, cellH: 81,
    skills: [{ name: 'Cold Bolt', element: 'water', mult: 1.45, chance: 0.24 }],
    drops: [{ itemId: 950, baseRate: 55.0 }, { itemId: 951, baseRate: 5.0 }, { itemId: 995, baseRate: 0.18 }, { itemId: 720, baseRate: 0.25 }, { itemId: 4087, baseRate: 0.01, stealProtected: true }],
  },
  1045: {
    id: 1045, name: 'Marc', level: 36, hp: 6900, baseExp: 988, jobExp: 625,
    atkMin: 220, atkMax: 280, def: 5, mdef: 10,
    stats: { str: 30, agi: 36, vit: 36, int: 20, dex: 56, luk: 30 },
    size: 'Medium', race: 'Fish', element: 'water', elementLevel: 2,
    attackRange: 1.3, walkSpeed: 150, attackDelayMs: 1272, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1045.png', sheetFrames: 5, cellW: 51, cellH: 66,
    skills: [{ name: 'Frost Diver', element: 'water', mult: 1.5, chance: 0.22 }],
    drops: [{ itemId: 956, baseRate: 55.0 }, { itemId: 951, baseRate: 10.0 }, { itemId: 509, baseRate: 7.0 }, { itemId: 717, baseRate: 2.0 }, { itemId: 756, baseRate: 0.95 }, { itemId: 720, baseRate: 0.25 }, { itemId: 995, baseRate: 0.2 }, { itemId: 4105, baseRate: 0.01, stealProtected: true }],
  },
  1059: {
    id: 1059, name: 'Mistress', level: 74, hp: 212000, baseExp: 39325, jobExp: 27170,
    atkMin: 880, atkMax: 1110, def: 40, mdef: 60,
    stats: { str: 50, agi: 165, vit: 60, int: 95, dex: 70, luk: 130 },
    size: 'Small', race: 'Insect', element: 'wind', elementLevel: 4,
    attackRange: 1.5, walkSpeed: 100, attackDelayMs: 1148, behavior: ['MVP Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1059.png', sheetFrames: 12, cellW: 41, cellH: 68,
    skills: [{ name: 'Jupitel Thunder', element: 'wind', mult: 1.85, chance: 0.32 }],
    drops: [{ itemId: 518, baseRate: 90.0 }, { itemId: 526, baseRate: 45.0 }, { itemId: 985, baseRate: 42.68 }, { itemId: 617, baseRate: 10.0 }, { itemId: 608, baseRate: 15.0 }, { itemId: 4132, baseRate: 0.01, stealProtected: true }],
  },
  1065: {
    id: 1065, name: 'Strouf', level: 48, hp: 11990, baseExp: 3080, jobExp: 2098,
    atkMin: 200, atkMax: 1250, def: 5, mdef: 50,
    stats: { str: 48, agi: 40, vit: 45, int: 92, dex: 43, luk: 65 },
    size: 'Large', race: 'Fish', element: 'water', elementLevel: 3,
    attackRange: 1.5, walkSpeed: 150, attackDelayMs: 1872, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1065.png', sheetFrames: 7, cellW: 91, cellH: 231,
    skills: [{ name: 'Lightning Bolt', element: 'wind', mult: 1.6, chance: 0.26 }],
    drops: [{ itemId: 951, baseRate: 53.35 }, { itemId: 949, baseRate: 30.0 }, { itemId: 956, baseRate: 15.0 }, { itemId: 756, baseRate: 1.15 }, { itemId: 720, baseRate: 0.35 }, { itemId: 1460, baseRate: 0.04 }, { itemId: 4108, baseRate: 0.01, stealProtected: true }],
  },
  1066: {
    id: 1066, name: 'Vadon', level: 19, hp: 1017, baseExp: 135, jobExp: 85,
    atkMin: 74, atkMax: 85, def: 20, mdef: 0,
    stats: { str: 16, agi: 19, vit: 16, int: 10, dex: 36, luk: 15 },
    size: 'Small', race: 'Fish', element: 'water', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 300, attackDelayMs: 1632, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1066.png', sheetFrames: 11, cellW: 52, cellH: 44,
    skills: [{ name: 'Water Attack', element: 'water', mult: 1.35, chance: 0.18 }],
    drops: [{ itemId: 960, baseRate: 55.0 }, { itemId: 910, baseRate: 30.0 }, { itemId: 943, baseRate: 1.0 }, { itemId: 717, baseRate: 0.5 }, { itemId: 991, baseRate: 0.4 }, { itemId: 757, baseRate: 0.4 }, { itemId: 4065, baseRate: 0.01, stealProtected: true }],
  },
  1067: {
    id: 1067, name: 'Cornutus', level: 23, hp: 1620, baseExp: 240, jobExp: 149,
    atkMin: 109, atkMax: 131, def: 30, mdef: 0,
    stats: { str: 20, agi: 23, vit: 23, int: 5, dex: 36, luk: 12 },
    size: 'Small', race: 'Fish', element: 'water', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1248, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1067.png', sheetFrames: 8, cellW: 36, cellH: 50,
    skills: [{ name: 'Water Attack', element: 'water', mult: 1.35, chance: 0.18 }],
    drops: [{ itemId: 961, baseRate: 55.0 }, { itemId: 943, baseRate: 10.0 }, { itemId: 911, baseRate: 8.0 }, { itemId: 717, baseRate: 1.0 }, { itemId: 757, baseRate: 0.53 }, { itemId: 991, baseRate: 0.45 }, { itemId: 2106, baseRate: 0.05 }, { itemId: 4067, baseRate: 0.01, stealProtected: true }],
  },
  1068: {
    id: 1068, name: 'Hydra', level: 14, hp: 660, baseExp: 59, jobExp: 40,
    atkMin: 22, atkMax: 28, def: 0, mdef: 40,
    stats: { str: 10, agi: 14, vit: 14, int: 0, dex: 40, luk: 2 },
    size: 'Small', race: 'Plant', element: 'water', elementLevel: 2,
    attackRange: 6.5, walkSpeed: 1000, attackDelayMs: 800, immobile: true, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1068.png', sheetFrames: 36, cellW: 73, cellH: 76,
    skills: [{ name: 'Water Lash', element: 'water', mult: 1.35, chance: 0.2 }],
    drops: [{ itemId: 962, baseRate: 55.0 }, { itemId: 938, baseRate: 15.0 }, { itemId: 517, baseRate: 7.0 }, { itemId: 1011, baseRate: 0.25 }, { itemId: 971, baseRate: 0.2 }, { itemId: 525, baseRate: 0.05 }, { itemId: 4035, baseRate: 0.01, stealProtected: true }],
  },
  1069: {
    id: 1069, name: 'Swordfish', level: 30, hp: 4299, baseExp: 1251, jobExp: 638,
    atkMin: 168, atkMax: 199, def: 5, mdef: 20,
    stats: { str: 28, agi: 30, vit: 30, int: 41, dex: 62, luk: 30 },
    size: 'Large', race: 'Fish', element: 'water', elementLevel: 2,
    attackRange: 1.4, walkSpeed: 200, attackDelayMs: 1968, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1069.png', sheetFrames: 4, cellW: 82, cellH: 84,
    skills: [{ name: 'Water Ball', element: 'water', mult: 1.55, chance: 0.24 }],
    drops: [{ itemId: 963, baseRate: 55.0 }, { itemId: 956, baseRate: 6.0 }, { itemId: 757, baseRate: 0.5 }, { itemId: 756, baseRate: 0.33 }, { itemId: 1107, baseRate: 0.25 }, { itemId: 995, baseRate: 0.15 }, { itemId: 4099, baseRate: 0.01, stealProtected: true }],
  },
  1070: {
    id: 1070, name: 'Kukre', level: 11, hp: 507, baseExp: 38, jobExp: 28,
    atkMin: 28, atkMax: 37, def: 15, mdef: 0,
    stats: { str: 10, agi: 11, vit: 11, int: 5, dex: 16, luk: 2 },
    size: 'Small', race: 'Fish', element: 'water', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 150, attackDelayMs: 1776, behavior: ['Looter'],
    sheetUrl: './src/assets/mobs/sheet_mob_1070.png', sheetFrames: 3, cellW: 45, cellH: 29,
    skills: [{ name: 'Water Attack', element: 'water', mult: 1.3, chance: 0.15 }],
    drops: [{ itemId: 955, baseRate: 55.0 }, { itemId: 507, baseRate: 6.5 }, { itemId: 528, baseRate: 5.0 }, { itemId: 910, baseRate: 4.0 }, { itemId: 991, baseRate: 0.3 }, { itemId: 4027, baseRate: 0.01, stealProtected: true }],
  },
  1103: {
    id: 1103, name: 'Caramel', level: 23, hp: 1424, baseExp: 264, jobExp: 162,
    atkMin: 90, atkMax: 112, def: 5, mdef: 5,
    stats: { str: 35, agi: 23, vit: 46, int: 5, dex: 38, luk: 10 },
    size: 'Small', race: 'Brute', element: 'earth', elementLevel: 1,
    attackRange: 1.2, walkSpeed: 200, attackDelayMs: 1604, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1103.png', sheetFrames: 7, cellW: 34, cellH: 31,
    skills: [{ name: 'Earth Spike', element: 'earth', mult: 1.35, chance: 0.18 }],
    drops: [{ itemId: 1027, baseRate: 55.0 }, { itemId: 919, baseRate: 55.0 }, { itemId: 1408, baseRate: 0.2 }, { itemId: 1455, baseRate: 0.1 }, { itemId: 2309, baseRate: 0.05 }, { itemId: 4059, baseRate: 0.01, stealProtected: true }],
  },
  1108: {
    id: 1108, name: 'Deviace', level: 47, hp: 20090, baseExp: 9988, jobExp: 7207,
    atkMin: 514, atkMax: 1024, def: 10, mdef: 20,
    stats: { str: 45, agi: 47, vit: 62, int: 48, dex: 62, luk: 25 },
    size: 'Medium', race: 'Fish', element: 'water', elementLevel: 4,
    attackRange: 1.5, walkSpeed: 400, attackDelayMs: 1680, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1108.png', sheetFrames: 6, cellW: 47, cellH: 54,
    skills: [{ name: 'Water Ball', element: 'water', mult: 1.65, chance: 0.26 }],
    drops: [{ itemId: 1053, baseRate: 55.0 }, { itemId: 1054, baseRate: 10.0 }, { itemId: 971, baseRate: 2.0 }, { itemId: 756, baseRate: 1.61 }, { itemId: 995, baseRate: 0.25 }, { itemId: 1256, baseRate: 0.05 }, { itemId: 4110, baseRate: 0.01, stealProtected: true }],
  },
  1141: {
    id: 1141, name: 'Marina', level: 21, hp: 2087, baseExp: 218, jobExp: 140,
    atkMin: 84, atkMax: 106, def: 0, mdef: 5,
    stats: { str: 16, agi: 21, vit: 21, int: 10, dex: 36, luk: 10 },
    size: 'Small', race: 'Plant', element: 'water', elementLevel: 2,
    attackRange: 1.2, walkSpeed: 400, attackDelayMs: 2280, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1141.png', sheetFrames: 4, cellW: 37, cellH: 62,
    skills: [{ name: 'Frost Diver', element: 'water', mult: 1.4, chance: 0.22 }],
    drops: [{ itemId: 1052, baseRate: 50.0 }, { itemId: 938, baseRate: 15.0 }, { itemId: 717, baseRate: 2.0 }, { itemId: 991, baseRate: 0.45 }, { itemId: 995, baseRate: 0.05 }, { itemId: 4046, baseRate: 0.01, stealProtected: true }],
  },
  1142: {
    id: 1142, name: 'Marine Sphere', level: 28, hp: 3518, baseExp: 461, jobExp: 284,
    atkMin: 120, atkMax: 320, def: 0, mdef: 40,
    stats: { str: 20, agi: 28, vit: 28, int: 15, dex: 33, luk: 50 },
    size: 'Small', race: 'Plant', element: 'water', elementLevel: 2,
    attackRange: 1.5, walkSpeed: 800, attackDelayMs: 1201, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1142.png', sheetFrames: 4, cellW: 31, cellH: 29,
    skills: [{ name: 'Self Destruction', element: 'fire', mult: 1.7, chance: 0.2 }],
    drops: [{ itemId: 1050, baseRate: 50.0 }, { itemId: 1051, baseRate: 25.0 }, { itemId: 717, baseRate: 1.5 }, { itemId: 720, baseRate: 0.2 }, { itemId: 4083, baseRate: 0.01, stealProtected: true }],
  },
  1144: {
    id: 1144, name: 'Marse', level: 31, hp: 5034, baseExp: 586, jobExp: 370,
    atkMin: 211, atkMax: 252, def: 0, mdef: 5,
    stats: { str: 26, agi: 31, vit: 25, int: 5, dex: 52, luk: 30 },
    size: 'Small', race: 'Fish', element: 'water', elementLevel: 2,
    attackRange: 1.3, walkSpeed: 300, attackDelayMs: 1956, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1144.png', sheetFrames: 5, cellW: 59, cellH: 62,
    skills: [{ name: 'Cold Bolt', element: 'water', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 1024, baseRate: 55.0 }, { itemId: 962, baseRate: 30.0 }, { itemId: 514, baseRate: 3.0 }, { itemId: 717, baseRate: 2.0 }, { itemId: 720, baseRate: 0.2 }, { itemId: 995, baseRate: 0.15 }, { itemId: 4084, baseRate: 0.01, stealProtected: true }],
  },
  1158: {
    id: 1158, name: 'Phen', level: 26, hp: 3347, baseExp: 357, jobExp: 226,
    atkMin: 138, atkMax: 150, def: 0, mdef: 15,
    stats: { str: 22, agi: 26, vit: 26, int: 10, dex: 88, luk: 75 },
    size: 'Medium', race: 'Fish', element: 'water', elementLevel: 2,
    attackRange: 1.3, walkSpeed: 150, attackDelayMs: 2544, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1158.png', sheetFrames: 5, cellW: 57, cellH: 46,
    skills: [{ name: 'Water Attack', element: 'water', mult: 1.4, chance: 0.2 }],
    drops: [{ itemId: 1023, baseRate: 55.0 }, { itemId: 963, baseRate: 20.0 }, { itemId: 517, baseRate: 10.0 }, { itemId: 951, baseRate: 5.0 }, { itemId: 756, baseRate: 0.3 }, { itemId: 720, baseRate: 0.2 }, { itemId: 4077, baseRate: 0.01, stealProtected: true }],
  },
  1215: {
    id: 1215, name: 'Stem Worm', level: 40, hp: 6136, baseExp: 1452, jobExp: 939,
    atkMin: 290, atkMax: 375, def: 5, mdef: 10,
    stats: { str: 35, agi: 30, vit: 26, int: 15, dex: 79, luk: 35 },
    size: 'Medium', race: 'Plant', element: 'wind', elementLevel: 1,
    attackRange: 2.0, walkSpeed: 200, attackDelayMs: 1500, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1215.png', sheetFrames: 4, cellW: 43, cellH: 104,
    skills: [{ name: 'Wind Attack', element: 'wind', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 509, baseRate: 18.0 }, { itemId: 756, baseRate: 1.15 }, { itemId: 608, baseRate: 0.45 }, { itemId: 997, baseRate: 0.1 }, { itemId: 1455, baseRate: 0.2 }, { itemId: 4150, baseRate: 0.01, stealProtected: true }],
  },
  1264: {
    id: 1264, name: 'Merman', level: 53, hp: 14690, baseExp: 4500, jobExp: 3000,
    atkMin: 482, atkMax: 964, def: 10, mdef: 35,
    stats: { str: 72, agi: 45, vit: 46, int: 35, dex: 60, luk: 55 },
    size: 'Medium', race: 'Demi-Human', element: 'water', elementLevel: 3,
    attackRange: 2.0, walkSpeed: 220, attackDelayMs: 916, behavior: ['Aggressive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1264.png', sheetFrames: 8, cellW: 100, cellH: 87,
    skills: [{ name: 'Water Ball', element: 'water', mult: 1.65, chance: 0.28 }],
    drops: [{ itemId: 1054, baseRate: 13.0 }, { itemId: 523, baseRate: 3.0 }, { itemId: 756, baseRate: 2.03 }, { itemId: 720, baseRate: 0.5 }, { itemId: 995, baseRate: 0.35 }, { itemId: 1460, baseRate: 0.04 }, { itemId: 4176, baseRate: 0.01, stealProtected: true }],
  },
  1280: {
    id: 1280, name: 'Goblin Steamrider', level: 35, hp: 2490, baseExp: 864, jobExp: 495,
    atkMin: 234, atkMax: 269, def: 20, mdef: 5,
    stats: { str: 58, agi: 59, vit: 32, int: 15, dex: 75, luk: 25 },
    size: 'Medium', race: 'Demi-Human', element: 'wind', elementLevel: 2,
    attackRange: 1.5, walkSpeed: 200, attackDelayMs: 1008, behavior: ['Passive'],
    sheetUrl: './src/assets/mobs/sheet_mob_1280.png', sheetFrames: 24, cellW: 110, cellH: 134,
    skills: [{ name: 'Wind Attack', element: 'wind', mult: 1.45, chance: 0.22 }],
    drops: [{ itemId: 7053, baseRate: 38.8 }, { itemId: 911, baseRate: 25.0 }, { itemId: 1003, baseRate: 3.2 }, { itemId: 998, baseRate: 3.0 }, { itemId: 757, baseRate: 1.24 }, { itemId: 999, baseRate: 0.55 }, { itemId: 4186, baseRate: 0.01, stealProtected: true }],
  },
  1308: {
    id: 1308, name: 'Panzer Goblin', level: 59, hp: 14130, baseExp: 7212, jobExp: 2697,
    atkMin: 683, atkMax: 878, def: 41, mdef: 28,
    stats: { str: 60, agi: 60, vit: 40, int: 20, dex: 81, luk: 160 },
    size: 'Medium', race: 'Demi-Human', element: 'wind', elementLevel: 2,
    attackRange: 1.5, walkSpeed: 200, attackDelayMs: 960, behavior: ['Mini-Boss'],
    sheetUrl: './src/assets/mobs/sheet_mob_1308.png', sheetFrames: 24, cellW: 106, cellH: 140,
    skills: [{ name: 'Thunderstorm', element: 'wind', mult: 1.65, chance: 0.26 }],
    drops: [{ itemId: 7053, baseRate: 44.13 }, { itemId: 7054, baseRate: 35.0 }, { itemId: 1003, baseRate: 5.8 }, { itemId: 998, baseRate: 3.6 }, { itemId: 999, baseRate: 1.8 }, { itemId: 994, baseRate: 1.6 }, { itemId: 4187, baseRate: 0.01, stealProtected: true }],
  },
  ...EP11_MONSTERS,
  ...EP11_EXTRA_MONSTERS,
};

// Apply Episode 1–11.3 drop table expansions (Rudra Bow, Gloves, Brooches, Valkyrie set, etc.)
for (const [mobIdStr, extraDrops] of Object.entries(EP11_MONSTER_DROP_PATCHES)) {
  const mob = MONSTERS_DB[Number(mobIdStr)];
  if (!mob) continue;
  for (const drop of extraDrops) {
    if (!mob.drops.some((d) => d.itemId === drop.itemId)) {
      mob.drops.push({ ...drop });
    }
  }
}

export const MAPS_DB: Record<string, MapDef> = {
  prt_fild08: {
    id: 'prt_fild08',
    name: 'Prontera Field 08',
    subtitle: 'South Gate of Prontera',
    isTown: false,
    bgUrl: PRT_FILD08_BG_URL,
    minimapUrl: PRT_FILD08_MINIMAP_URL,
    explorationGoal: 160,
    adjacentMaps: [
      { id: 'prontera', name: 'Prontera City (Norte)', explorationCost: 50 },
      { id: 'prt_fild07', name: 'Prontera Field 07 (Oeste)', explorationCost: 100 },
      { id: 'izlude', name: 'Izlude Town (Leste)', explorationCost: 150 },
      { id: 'moc_fild01', name: 'Sograt Desert 01 (Sul)', explorationCost: 120 },
    ],
    spawns: [
      { mobId: 1002, weight: 42 }, // Poring highest
      { mobId: 1063, weight: 28 }, // Lunatic
      { mobId: 1007, weight: 20 }, // Fabre
      { mobId: 1008, weight: 10 }, // Pupa rarest
    ],
    countWeights: [
      { count: 1, weight: 62 },
      { count: 2, weight: 29 },
      { count: 3, weight: 9 },
    ],
    worldMapPos: { xPct: 51.04, yPct: 65.57 },
    worldMapRect: { xPct: 48.92, yPct: 62.72, wPct: 4.25, hPct: 5.69 },
  },
  prontera: {
    id: 'prontera',
    name: 'Prontera City',
    subtitle: 'Capital of Rune-Midgarts',
    isTown: true,
    bgUrl: BG_PRONTERA_URL,
    minimapUrl: PRONTERA_MINIMAP_URL,
    explorationGoal: 0,
    adjacentMaps: [
      { id: 'prt_fild01', name: 'Prontera Field 01 (Norte)', explorationCost: 120 },
      { id: 'prt_fild05', name: 'Prontera Field 05 (Oeste)', explorationCost: 80 },
      { id: 'prt_fild06', name: 'Prontera Field 06 (Leste)', explorationCost: 120 },
      { id: 'prt_fild08', name: 'Prontera Field 08 (Sul)', explorationCost: 0 },
    ],
    spawns: [],
    countWeights: [],
    worldMapPos: { xPct: 51.04, yPct: 59.88 },
    worldMapRect: { xPct: 48.92, yPct: 57.03, wPct: 4.25, hPct: 5.69 },
  },
  prt_fild05: {
    id: 'prt_fild05',
    name: 'Prontera Field 05',
    subtitle: 'West Gate of Prontera • Culvert Approach',
    isTown: false,
    bgUrl: BG_PRT_FILD05_URL,
    minimapUrl: PRT_FILD05_MINIMAP_URL,
    explorationGoal: 240,
    adjacentMaps: [
      { id: 'prontera', name: 'Prontera City (Leste)', explorationCost: 0 },
      { id: 'prt_fild07', name: 'Prontera Field 07 (Sul)', explorationCost: 100 },
      { id: 'prt_fild04', name: 'Prontera Field 04 (Oeste)', explorationCost: 150 },
      { id: 'mjolnir_09', name: 'Mt. Mjolnir 09 (Norte)', explorationCost: 180 },
      { id: 'prt_sewb1', name: 'Prontera Culvert F1 (Esgoto)', explorationCost: 120 },
    ],
    spawns: [
      { mobId: 1002, weight: 70 }, // Poring
      { mobId: 1063, weight: 30 }, // Lunatic
      { mobId: 1008, weight: 30 }, // Pupa
      { mobId: 1048, weight: 20 }, // Thief Bug Egg
      { mobId: 1051, weight: 10 }, // Thief Bug
      { mobId: 1080, weight: 6 },  // Green Plant
      { mobId: 1079, weight: 2 },  // Blue Plant
    ],
    countWeights: [
      { count: 1, weight: 58 },
      { count: 2, weight: 31 },
      { count: 3, weight: 11 },
    ],
    worldMapPos: { xPct: 46.79, yPct: 59.88 },
    worldMapRect: { xPct: 44.67, yPct: 57.03, wPct: 4.25, hPct: 5.69 },
  },
  prt_fild07: {
    id: 'prt_fild07',
    name: 'Prontera Field 07',
    subtitle: 'Southwest Meadows • Rocker Fields',
    isTown: false,
    bgUrl: BG_PRT_FILD07_URL,
    minimapUrl: PRT_FILD07_MINIMAP_URL,
    explorationGoal: 300,
    adjacentMaps: [
      { id: 'prt_fild05', name: 'Prontera Field 05 (Norte)', explorationCost: 80 },
      { id: 'prt_fild08', name: 'Prontera Field 08 (Leste)', explorationCost: 0 },
      { id: 'prt_fild09', name: 'Prontera Field 09 (Sul)', explorationCost: 160 },
      { id: 'gef_fild02', name: 'Geffen Field 02 (Oeste)', explorationCost: 180 },
    ],
    spawns: [
      { mobId: 1052, weight: 80 }, // Rocker
      { mobId: 1031, weight: 30 }, // Poporing
      { mobId: 1084, weight: 5 },  // Black Mushroom
      { mobId: 1088, weight: 2 },  // Vocal (Mini-Boss)
    ],
    countWeights: [
      { count: 1, weight: 56 },
      { count: 2, weight: 32 },
      { count: 3, weight: 12 },
    ],
    worldMapPos: { xPct: 46.79, yPct: 65.57 },
    worldMapRect: { xPct: 44.67, yPct: 62.72, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild01: {
    id: 'moc_fild01',
    name: 'Sograt Desert 01',
    subtitle: 'Northern Border of Sograt Desert',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD01_MINIMAP_URL,
    explorationGoal: 320,
    adjacentMaps: [
      { id: 'prt_fild08', name: 'Prontera Field 08 (Norte)', explorationCost: 0 },
      { id: 'prt_fild09', name: 'Prontera Field 09 (Oeste)', explorationCost: 160 },
      { id: 'pay_fild04', name: 'Payon Forest 04 (Leste)', explorationCost: 180 },
      { id: 'moc_fild02', name: 'Sograt Desert 02 (Sudeste)', explorationCost: 220 },
      { id: 'moc_fild04', name: 'Sograt Desert 04 (Sul)', explorationCost: 240 },
    ],
    spawns: [
      { mobId: 1107, weight: 70 }, // Baby Desert Wolf
      { mobId: 1113, weight: 30 }, // Drops
      { mobId: 1097, weight: 20 }, // Ant Egg
      { mobId: 1047, weight: 20 }, // Peco Peco Egg
      { mobId: 1049, weight: 10 }, // Picky
      { mobId: 1002, weight: 10 }, // Poring
      { mobId: 1081, weight: 8 },  // Yellow Plant
    ],
    countWeights: [
      { count: 1, weight: 56 },
      { count: 2, weight: 32 },
      { count: 3, weight: 12 },
    ],
    worldMapPos: { xPct: 51.04, yPct: 71.26 },
    worldMapRect: { xPct: 48.92, yPct: 68.42, wPct: 4.25, hPct: 5.69 },
  },
  prt_fild01: {
    id: 'prt_fild01',
    name: 'Prontera Field 01',
    subtitle: 'North Gate of Prontera • Road to Mt. Mjolnir',
    isTown: false,
    bgUrl: BG_PRT_FILD01_URL,
    minimapUrl: PRT_FILD01_MINIMAP_URL,
    explorationGoal: 260,
    adjacentMaps: [
      { id: 'prontera', name: 'Prontera City (Sul)', explorationCost: 0 },
      { id: 'mjolnir_10', name: 'Mt. Mjolnir 10 (Norte)', explorationCost: 220 },
      { id: 'mjolnir_09', name: 'Mt. Mjolnir 09 (Oeste)', explorationCost: 180 },
      { id: 'prt_fild02', name: 'Prontera Field 02 (Leste)', explorationCost: 160 },
    ],
    spawns: [
      { mobId: 1063, weight: 80 }, // Lunatic
      { mobId: 1051, weight: 30 }, // Thief Bug
      { mobId: 1002, weight: 30 }, // Poring
      { mobId: 1007, weight: 20 }, // Fabre
      { mobId: 1008, weight: 10 }, // Pupa
      { mobId: 1080, weight: 3 },  // Green Plant
      { mobId: 1079, weight: 1 },  // Blue Plant
    ],
    countWeights: [
      { count: 1, weight: 56 },
      { count: 2, weight: 32 },
      { count: 3, weight: 12 },
    ],
    worldMapPos: { xPct: 51.04, yPct: 54.18 },
    worldMapRect: { xPct: 48.92, yPct: 51.34, wPct: 4.25, hPct: 5.69 },
  },
  prt_fild09: {
    id: 'prt_fild09',
    name: 'Prontera Field 09',
    subtitle: 'Southern Savanna • Savage Babe Territory',
    isTown: false,
    bgUrl: BG_PRT_FILD09_URL,
    minimapUrl: PRT_FILD09_MINIMAP_URL,
    explorationGoal: 320,
    adjacentMaps: [
      { id: 'prt_fild07', name: 'Prontera Field 07 (Norte)', explorationCost: 100 },
      { id: 'moc_fild01', name: 'Sograt Desert 01 (Leste)', explorationCost: 120 },
      { id: 'prt_fild10', name: 'Prontera Field 10 (Oeste)', explorationCost: 200 },
      { id: 'moc_fild07', name: 'Sograt Desert 07 (Sul)', explorationCost: 220 },
    ],
    spawns: [
      { mobId: 1167, weight: 70 }, // Savage Babe
      { mobId: 1107, weight: 20 }, // Baby Desert Wolf
      { mobId: 1047, weight: 20 }, // Peco Peco Egg
      { mobId: 1049, weight: 20 }, // Picky
      { mobId: 1009, weight: 10 }, // Condor
      { mobId: 1081, weight: 3 },  // Yellow Plant
    ],
    countWeights: [
      { count: 1, weight: 55 },
      { count: 2, weight: 33 },
      { count: 3, weight: 12 },
    ],
    worldMapPos: { xPct: 46.79, yPct: 71.26 },
    worldMapRect: { xPct: 44.67, yPct: 68.42, wPct: 4.25, hPct: 5.69 },
  },
  mjolnir_10: {
    id: 'mjolnir_10',
    name: 'Mt. Mjolnir 10',
    subtitle: 'Mjolnir Foothills • Argos, Flora & Mantis',
    isTown: false,
    bgUrl: BG_MJOLNIR_10_URL,
    minimapUrl: MJOLNIR_10_MINIMAP_URL,
    explorationGoal: 420,
    adjacentMaps: [
      { id: 'prt_fild01', name: 'Prontera Field 01 (Sul)', explorationCost: 120 },
      { id: 'mjolnir_08', name: 'Mt. Mjolnir 08 (Oeste)', explorationCost: 260 },
      { id: 'mjolnir_05', name: 'Mt. Mjolnir 05 (Norte)', explorationCost: 280 },
      { id: 'mjolnir_11', name: 'Mt. Mjolnir 11 (Leste)', explorationCost: 260 },
    ],
    spawns: [
      { mobId: 1100, weight: 60 }, // Argos
      { mobId: 1118, weight: 30 }, // Flora
      { mobId: 1139, weight: 20 }, // Mantis
      { mobId: 1031, weight: 20 }, // Poporing
      { mobId: 1155, weight: 10 }, // Petite
      { mobId: 1080, weight: 10 }, // Green Plant
      { mobId: 1083, weight: 1 },  // Shining Plant
    ],
    countWeights: [
      { count: 1, weight: 52 },
      { count: 2, weight: 35 },
      { count: 3, weight: 13 },
    ],
    worldMapPos: { xPct: 51.04, yPct: 48.50 },
    worldMapRect: { xPct: 48.92, yPct: 45.65, wPct: 4.25, hPct: 5.69 },
  },
  prt_sewb1: {
    id: 'prt_sewb1',
    name: 'Prontera Culvert F1',
    subtitle: 'Dungeon — Esgoto de Prontera (1º Subsolo)',
    isTown: false,
    isDungeon: true,
    parentMapId: 'prt_fild05',
    bgUrl: BG_PRT_SEWB1_URL,
    minimapUrl: PRT_SEWB1_MINIMAP_URL,
    explorationGoal: 360,
    adjacentMaps: [
      { id: 'prt_fild05', name: 'Sair para Prontera Field 05 (Superfície)', explorationCost: 0 },
      { id: 'prt_sewb2', name: 'Prontera Culvert F2 (2º Subsolo)', explorationCost: 240 },
    ],
    spawns: [
      { mobId: 1048, weight: 80 }, // Thief Bug Egg
      { mobId: 1051, weight: 30 }, // Thief Bug
      { mobId: 1005, weight: 10 }, // Familiar
      { mobId: 1175, weight: 10 }, // Tarou
    ],
    countWeights: [
      { count: 1, weight: 46 },
      { count: 2, weight: 38 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 46.79, yPct: 59.88 },
    worldMapRect: { xPct: 44.67, yPct: 57.03, wPct: 4.25, hPct: 5.69 },
  },
  prt_sewb2: {
    id: 'prt_sewb2',
    name: 'Prontera Culvert F2',
    subtitle: 'Dungeon — Esgoto de Prontera (2º Subsolo)',
    isTown: false,
    isDungeon: true,
    parentMapId: 'prt_fild05',
    bgUrl: BG_PRT_SEWB2_URL,
    minimapUrl: PRT_SEWB2_MINIMAP_URL,
    explorationGoal: 420,
    adjacentMaps: [
      { id: 'prt_sewb1', name: 'Prontera Culvert F1 (1º Subsolo)', explorationCost: 0 },
      { id: 'prt_sewb3', name: 'Prontera Culvert F3 (3º Subsolo)', explorationCost: 280 },
    ],
    spawns: [
      { mobId: 1051, weight: 50 }, // Thief Bug
      { mobId: 1048, weight: 30 }, // Thief Bug Egg
      { mobId: 1053, weight: 28 }, // Thief Bug Female
      { mobId: 1014, weight: 24 }, // Spore
      { mobId: 1175, weight: 18 }, // Tarou
      { mobId: 1005, weight: 12 }, // Familiar
      { mobId: 1161, weight: 10 }, // Plankton
    ],
    countWeights: [
      { count: 1, weight: 42 },
      { count: 2, weight: 40 },
      { count: 3, weight: 18 },
    ],
    worldMapPos: { xPct: 46.79, yPct: 59.88 },
    worldMapRect: { xPct: 44.67, yPct: 57.03, wPct: 4.25, hPct: 5.69 },
  },
  prt_sewb3: {
    id: 'prt_sewb3',
    name: 'Prontera Culvert F3',
    subtitle: 'Dungeon — Esgoto de Prontera (3º Subsolo)',
    isTown: false,
    isDungeon: true,
    parentMapId: 'prt_fild05',
    bgUrl: BG_PRT_SEWB3_URL,
    minimapUrl: PRT_SEWB3_MINIMAP_URL,
    explorationGoal: 500,
    adjacentMaps: [
      { id: 'prt_sewb2', name: 'Prontera Culvert F2 (2º Subsolo)', explorationCost: 0 },
      { id: 'prt_sewb4', name: 'Prontera Culvert F4 (4º Subsolo • MVP)', explorationCost: 340 },
    ],
    spawns: [
      { mobId: 1053, weight: 45 }, // Thief Bug Female
      { mobId: 1054, weight: 32 }, // Thief Bug Male
      { mobId: 1077, weight: 24 }, // Poison Spore
      { mobId: 1175, weight: 20 }, // Tarou
      { mobId: 1005, weight: 15 }, // Familiar
      { mobId: 1031, weight: 12 }, // Poporing
    ],
    countWeights: [
      { count: 1, weight: 38 },
      { count: 2, weight: 42 },
      { count: 3, weight: 20 },
    ],
    worldMapPos: { xPct: 46.79, yPct: 59.88 },
    worldMapRect: { xPct: 44.67, yPct: 57.03, wPct: 4.25, hPct: 5.69 },
  },
  prt_sewb4: {
    id: 'prt_sewb4',
    name: 'Prontera Culvert F4',
    subtitle: 'Dungeon — Esgoto de Prontera (4º Subsolo • Covil do GTB)',
    isTown: false,
    isDungeon: true,
    parentMapId: 'prt_fild05',
    bgUrl: BG_PRT_SEWB4_URL,
    minimapUrl: PRT_SEWB4_MINIMAP_URL,
    explorationGoal: 600,
    adjacentMaps: [
      { id: 'prt_sewb3', name: 'Prontera Culvert F3 (3º Subsolo)', explorationCost: 0 },
    ],
    spawns: [
      { mobId: 1054, weight: 40 }, // Thief Bug Male
      { mobId: 1053, weight: 30 }, // Thief Bug Female
      { mobId: 1111, weight: 25 }, // Drainliar
      { mobId: 1209, weight: 18 }, // Cramp
      { mobId: 1051, weight: 12 }, // Thief Bug
      { mobId: 1048, weight: 10 }, // Thief Bug Egg
      { mobId: 1086, weight: 2 },  // Golden Thief Bug (MVP Boss)
    ],
    countWeights: [
      { count: 1, weight: 35 },
      { count: 2, weight: 43 },
      { count: 3, weight: 22 },
    ],
    worldMapPos: { xPct: 46.79, yPct: 59.88 },
    worldMapRect: { xPct: 44.67, yPct: 57.03, wPct: 4.25, hPct: 5.69 },
  },
  izlude: {
    id: 'izlude',
    name: 'Izlude Town',
    subtitle: 'The Satellite City • Guilda dos Espadachins',
    isTown: true,
    bgUrl: BG_IZLUDE_URL,
    minimapUrl: IZLUDE_MINIMAP_URL,
    explorationGoal: 0,
    adjacentMaps: [
      { id: 'prt_fild08', name: 'Prontera Field 08 (Oeste)', explorationCost: 0 },
      { id: 'prt_fild06', name: 'Prontera Field 06 (Norte)', explorationCost: 120 },
      { id: 'izlu2dun', name: 'Ilha Byalan (Barco a Leste)', explorationCost: 160 },
    ],
    spawns: [],
    countWeights: [],
    worldMapPos: { xPct: 55.30, yPct: 65.57 },
    worldMapRect: { xPct: 53.17, yPct: 62.72, wPct: 4.25, hPct: 5.69 },
  },
  // === All 13 Adjacent Midgard Fields ===
  prt_fild02: {
    id: 'prt_fild02',
    name: 'Prontera Field 02',
    subtitle: 'Northeast Meadows • Mandragora & Eclipse',
    isTown: false,
    bgUrl: BG_PRT_FILD01_URL,
    minimapUrl: PRT_FILD02_MINIMAP_URL,
    explorationGoal: 280,
    adjacentMaps: [
      { id: 'prt_fild01', name: 'Prontera Field 01 (Oeste)', explorationCost: 120 },
      { id: 'prt_fild06', name: 'Prontera Field 06 (Sul)', explorationCost: 120 },
      { id: 'mjolnir_11', name: 'Mt. Mjolnir 11 (Norte)', explorationCost: 260 },
      { id: 'prt_fild03', name: 'Prontera Field 03 (Leste)', explorationCost: 240 },
    ],
    spawns: [
      { mobId: 1020, weight: 70 }, // Mandragora
      { mobId: 1007, weight: 50 }, // Fabre
      { mobId: 1002, weight: 30 }, // Poring
      { mobId: 1008, weight: 20 }, // Pupa
      { mobId: 1063, weight: 10 }, // Lunatic
      { mobId: 1093, weight: 2 },  // Eclipse (Mini-Boss)
      { mobId: 1083, weight: 2 },  // Shining Plant
    ],
    countWeights: [
      { count: 1, weight: 56 },
      { count: 2, weight: 32 },
      { count: 3, weight: 12 },
    ],
    worldMapPos: { xPct: 55.30, yPct: 54.18 },
    worldMapRect: { xPct: 53.17, yPct: 51.34, wPct: 4.25, hPct: 5.69 },
  },
  prt_fild06: {
    id: 'prt_fild06',
    name: 'Prontera Field 06',
    subtitle: 'East Gate of Prontera • Road to Izlude',
    isTown: false,
    bgUrl: PRT_FILD08_BG_URL,
    minimapUrl: PRT_FILD06_MINIMAP_URL,
    explorationGoal: 240,
    adjacentMaps: [
      { id: 'prontera', name: 'Prontera City (Oeste)', explorationCost: 0 },
      { id: 'izlude', name: 'Izlude Town (Sul)', explorationCost: 150 },
      { id: 'prt_fild02', name: 'Prontera Field 02 (Norte)', explorationCost: 160 },
    ],
    spawns: [
      { mobId: 1063, weight: 60 }, // Lunatic
      { mobId: 1002, weight: 60 }, // Poring
      { mobId: 1008, weight: 20 }, // Pupa
      { mobId: 1048, weight: 20 }, // Thief Bug Egg
      { mobId: 1051, weight: 10 }, // Thief Bug
      { mobId: 1080, weight: 5 },  // Green Plant
    ],
    countWeights: [
      { count: 1, weight: 58 },
      { count: 2, weight: 31 },
      { count: 3, weight: 11 },
    ],
    worldMapPos: { xPct: 55.30, yPct: 59.88 },
    worldMapRect: { xPct: 53.17, yPct: 57.03, wPct: 4.25, hPct: 5.69 },
  },
  prt_fild04: {
    id: 'prt_fild04',
    name: 'Prontera Field 04',
    subtitle: 'Western Glade • Creamy, Rocker & Vocal',
    isTown: false,
    bgUrl: BG_PRT_FILD07_URL,
    minimapUrl: PRT_FILD04_MINIMAP_URL,
    explorationGoal: 320,
    adjacentMaps: [
      { id: 'prt_fild05', name: 'Prontera Field 05 (Leste)', explorationCost: 80 },
      { id: 'prt_fild00', name: 'Prontera Field 00 (Norte)', explorationCost: 160 },
      { id: 'gef_fild02', name: 'Geffen Field 02 (Sul)', explorationCost: 180 },
      { id: 'mjolnir_09', name: 'Mt. Mjolnir 09 (Nordeste)', explorationCost: 180 },
      { id: 'gef_fild01', name: 'Geffen Field 01 (Oeste)', explorationCost: 260 },
    ],
    spawns: [
      { mobId: 1052, weight: 70 }, // Rocker
      { mobId: 1018, weight: 40 }, // Creamy
      { mobId: 1002, weight: 30 }, // Poring
      { mobId: 1008, weight: 10 }, // Pupa
      { mobId: 1088, weight: 2 },  // Vocal (Mini-Boss)
      { mobId: 1080, weight: 4 },  // Green Plant
    ],
    countWeights: [
      { count: 1, weight: 55 },
      { count: 2, weight: 33 },
      { count: 3, weight: 12 },
    ],
    worldMapPos: { xPct: 42.54, yPct: 59.88 },
    worldMapRect: { xPct: 40.42, yPct: 57.03, wPct: 4.25, hPct: 5.69 },
  },
  prt_fild10: {
    id: 'prt_fild10',
    name: 'Prontera Field 10',
    subtitle: 'Wild Boar Valley • Savage Territory',
    isTown: false,
    bgUrl: BG_PRT_FILD09_URL,
    minimapUrl: PRT_FILD10_MINIMAP_URL,
    explorationGoal: 380,
    adjacentMaps: [
      { id: 'prt_fild09', name: 'Prontera Field 09 (Leste)', explorationCost: 160 },
      { id: 'gef_fild02', name: 'Geffen Field 02 (Norte)', explorationCost: 180 },
      { id: 'prt_fild11', name: 'Prontera Field 11 (Oeste)', explorationCost: 280 },
    ],
    spawns: [
      { mobId: 1166, weight: 70 }, // Savage
      { mobId: 1167, weight: 40 }, // Savage Babe
      { mobId: 1031, weight: 20 }, // Poporing
      { mobId: 1051, weight: 10 }, // Thief Bug
      { mobId: 1085, weight: 4 },  // Red Mushroom
      { mobId: 1083, weight: 1 },  // Shining Plant
    ],
    countWeights: [
      { count: 1, weight: 52 },
      { count: 2, weight: 35 },
      { count: 3, weight: 13 },
    ],
    worldMapPos: { xPct: 42.54, yPct: 71.26 },
    worldMapRect: { xPct: 40.42, yPct: 68.42, wPct: 4.25, hPct: 5.69 },
  },
  mjolnir_09: {
    id: 'mjolnir_09',
    name: 'Mt. Mjolnir 09',
    subtitle: 'Southern Foothills • Horn, Wolf & Stainer',
    isTown: false,
    bgUrl: BG_MJOLNIR_10_URL,
    minimapUrl: MJOLNIR_09_MINIMAP_URL,
    explorationGoal: 380,
    adjacentMaps: [
      { id: 'prt_fild05', name: 'Prontera Field 05 (Sul)', explorationCost: 80 },
      { id: 'prt_fild01', name: 'Prontera Field 01 (Leste)', explorationCost: 120 },
      { id: 'prt_fild00', name: 'Prontera Field 00 (Oeste)', explorationCost: 160 },
      { id: 'mjolnir_08', name: 'Mt. Mjolnir 08 (Norte)', explorationCost: 260 },
      { id: 'prt_fild04', name: 'Prontera Field 04 (Sudoeste)', explorationCost: 150 },
    ],
    spawns: [
      { mobId: 1128, weight: 70 }, // Horn
      { mobId: 1013, weight: 30 }, // Wolf
      { mobId: 1174, weight: 20 }, // Stainer
      { mobId: 1031, weight: 20 }, // Poporing
      { mobId: 1104, weight: 10 }, // Coco
      { mobId: 1085, weight: 4 },  // Red Mushroom
    ],
    countWeights: [
      { count: 1, weight: 52 },
      { count: 2, weight: 35 },
      { count: 3, weight: 13 },
    ],
    worldMapPos: { xPct: 46.79, yPct: 54.18 },
    worldMapRect: { xPct: 44.67, yPct: 51.34, wPct: 4.25, hPct: 5.69 },
  },
  mjolnir_08: {
    id: 'mjolnir_08',
    name: 'Mt. Mjolnir 08',
    subtitle: 'Rocky Pass • Mantis & Argiope',
    isTown: false,
    bgUrl: BG_MJOLNIR_10_URL,
    minimapUrl: MJOLNIR_08_MINIMAP_URL,
    explorationGoal: 460,
    adjacentMaps: [
      { id: 'mjolnir_10', name: 'Mt. Mjolnir 10 (Leste)', explorationCost: 220 },
      { id: 'mjolnir_09', name: 'Mt. Mjolnir 09 (Sul)', explorationCost: 180 },
      { id: 'mjolnir_07', name: 'Mt. Mjolnir 07 (Oeste)', explorationCost: 320 },
      { id: 'mjolnir_04', name: 'Mt. Mjolnir 04 (Norte)', explorationCost: 340 },
    ],
    spawns: [
      { mobId: 1139, weight: 60 }, // Mantis
      { mobId: 1099, weight: 30 }, // Argiope
      { mobId: 1100, weight: 20 }, // Argos
      { mobId: 1031, weight: 20 }, // Poporing
      { mobId: 1002, weight: 10 }, // Poring
      { mobId: 1080, weight: 3 },  // Green Plant
      { mobId: 1079, weight: 2 },  // Blue Plant
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 37 },
      { count: 3, weight: 15 },
    ],
    worldMapPos: { xPct: 46.79, yPct: 48.50 },
    worldMapRect: { xPct: 44.67, yPct: 45.65, wPct: 4.25, hPct: 5.69 },
  },
  mjolnir_05: {
    id: 'mjolnir_05',
    name: 'Mt. Mjolnir 05',
    subtitle: 'High Ridge • Argiope Nest',
    isTown: false,
    bgUrl: BG_MJOLNIR_10_URL,
    minimapUrl: MJOLNIR_05_MINIMAP_URL,
    explorationGoal: 520,
    adjacentMaps: [
      { id: 'mjolnir_10', name: 'Mt. Mjolnir 10 (Sul)', explorationCost: 220 },
      { id: 'mjolnir_04', name: 'Mt. Mjolnir 04 (Oeste)', explorationCost: 340 },
      { id: 'mjolnir_12', name: 'Mt. Mjolnir 12 (Leste)', explorationCost: 360 },
    ],
    spawns: [
      { mobId: 1099, weight: 70 }, // Argiope
      { mobId: 1139, weight: 40 }, // Mantis
      { mobId: 1118, weight: 20 }, // Flora
      { mobId: 1100, weight: 20 }, // Argos
      { mobId: 1031, weight: 10 }, // Poporing
      { mobId: 1078, weight: 3 },  // Red Plant
      { mobId: 1079, weight: 2 },  // Blue Plant
      { mobId: 1083, weight: 1 },  // Shining Plant
    ],
    countWeights: [
      { count: 1, weight: 46 },
      { count: 2, weight: 38 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 51.04, yPct: 42.80 },
    worldMapRect: { xPct: 48.92, yPct: 39.96, wPct: 4.25, hPct: 5.69 },
  },
  mjolnir_11: {
    id: 'mjolnir_11',
    name: 'Mt. Mjolnir 11',
    subtitle: 'Eastern Slope • Flora & Mandragora',
    isTown: false,
    bgUrl: BG_MJOLNIR_10_URL,
    minimapUrl: MJOLNIR_11_MINIMAP_URL,
    explorationGoal: 460,
    adjacentMaps: [
      { id: 'mjolnir_10', name: 'Mt. Mjolnir 10 (Oeste)', explorationCost: 220 },
      { id: 'prt_fild02', name: 'Prontera Field 02 (Sul)', explorationCost: 160 },
      { id: 'mjolnir_12', name: 'Mt. Mjolnir 12 (Norte)', explorationCost: 360 },
    ],
    spawns: [
      { mobId: 1118, weight: 60 }, // Flora
      { mobId: 1020, weight: 50 }, // Mandragora
      { mobId: 1054, weight: 30 }, // Thief Bug Male
      { mobId: 1099, weight: 10 }, // Argiope
      { mobId: 1031, weight: 10 }, // Poporing
      { mobId: 1080, weight: 4 },  // Green Plant
      { mobId: 1079, weight: 2 },  // Blue Plant
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 37 },
      { count: 3, weight: 15 },
    ],
    worldMapPos: { xPct: 55.30, yPct: 48.50 },
    worldMapRect: { xPct: 53.17, yPct: 45.65, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild02: {
    id: 'gef_fild02',
    name: 'Geffen Field 02',
    subtitle: 'Orc Woods • Orc Warrior & Orc Hero (MVP)',
    isTown: false,
    bgUrl: BG_GEF_ORC_VILLAGE_URL,
    minimapUrl: GEF_FILD02_MINIMAP_URL,
    explorationGoal: 480,
    adjacentMaps: [
      { id: 'prt_fild07', name: 'Prontera Field 07 (Leste)', explorationCost: 100 },
      { id: 'prt_fild04', name: 'Prontera Field 04 (Norte)', explorationCost: 150 },
      { id: 'prt_fild10', name: 'Prontera Field 10 (Sul)', explorationCost: 200 },
      { id: 'gef_fild03', name: 'Geffen Field 03 (Oeste)', explorationCost: 300 },
    ],
    spawns: [
      { mobId: 1023, weight: 60 }, // Orc Warrior
      { mobId: 1057, weight: 15 }, // Yoyo
      { mobId: 1104, weight: 12 }, // Coco
      { mobId: 1056, weight: 12 }, // Smokie
      { mobId: 1214, weight: 5 },  // Choco
      { mobId: 1087, weight: 1 },  // Orc Hero (MVP Boss!)
      { mobId: 1080, weight: 3 },  // Green Plant
      { mobId: 1085, weight: 3 },  // Red Mushroom
      { mobId: 1079, weight: 2 },  // Blue Plant
      { mobId: 1083, weight: 1 },  // Shining Plant
    ],
    countWeights: [
      { count: 1, weight: 46 },
      { count: 2, weight: 38 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 42.54, yPct: 65.57 },
    worldMapRect: { xPct: 40.42, yPct: 62.72, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild07: {
    id: 'moc_fild07',
    name: 'Sograt Desert 07',
    subtitle: 'Portão Norte de Morroc • Drops, Picky & Peco Peco Egg',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD07_MINIMAP_URL,
    explorationGoal: 340,
    adjacentMaps: [
      { id: 'prt_fild09', name: 'Prontera Field 09 (Norte)', explorationCost: 160 },
      { id: 'moc_fild06', name: 'Sograt Desert 06 (Leste)', explorationCost: 240 },
      { id: 'morocc', name: 'Morroc (Sul)', explorationCost: 300 },
    ],
    spawns: [
      { mobId: 1113, weight: 70 }, // Drops
      { mobId: 1047, weight: 50 }, // Peco Peco Egg
      { mobId: 1050, weight: 30 }, // Super Picky
      { mobId: 1049, weight: 30 }, // Picky
      { mobId: 1081, weight: 4 },  // Yellow Plant
    ],
    countWeights: [
      { count: 1, weight: 55 },
      { count: 2, weight: 33 },
      { count: 3, weight: 12 },
    ],
    worldMapPos: { xPct: 35.62, yPct: 80.31 },
    worldMapRect: { xPct: 33.50, yPct: 77.46, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild06: {
    id: 'moc_fild06',
    name: 'Sograt Desert 06',
    subtitle: 'Planície dos Peco Peco • Peco Peco, Condor & Muka',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD06_MINIMAP_URL,
    explorationGoal: 380,
    adjacentMaps: [
      { id: 'moc_fild07', name: 'Sograt Desert 07 (Oeste)', explorationCost: 220 },
      { id: 'moc_fild05', name: 'Sograt Desert 05 (Leste)', explorationCost: 260 },
      { id: 'moc_fild10', name: 'Sograt Desert 10 (Sul)', explorationCost: 240 },
    ],
    spawns: [
      { mobId: 1019, weight: 85 }, // Peco Peco
      { mobId: 1009, weight: 50 }, // Condor
      { mobId: 1055, weight: 30 }, // Muka
      { mobId: 1138, weight: 10 }, // Magnolia
      { mobId: 1097, weight: 10 }, // Ant Egg
      { mobId: 1081, weight: 10 }, // Yellow Plant
    ],
    countWeights: [
      { count: 1, weight: 52 },
      { count: 2, weight: 35 },
      { count: 3, weight: 13 },
    ],
    worldMapPos: { xPct: 39.87, yPct: 80.31 },
    worldMapRect: { xPct: 37.75, yPct: 77.46, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild05: {
    id: 'moc_fild05',
    name: 'Sograt Desert 05',
    subtitle: 'Vale dos Golens • Golem, Magnolia & Metaller',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD05_MINIMAP_URL,
    explorationGoal: 440,
    adjacentMaps: [
      { id: 'moc_fild06', name: 'Sograt Desert 06 (Oeste)', explorationCost: 240 },
      { id: 'moc_fild04', name: 'Sograt Desert 04 (Leste)', explorationCost: 280 },
      { id: 'moc_fild09', name: 'Sograt Desert 09 (Sul)', explorationCost: 280 },
    ],
    spawns: [
      { mobId: 1040, weight: 70 }, // Golem
      { mobId: 1138, weight: 30 }, // Magnolia
      { mobId: 1058, weight: 20 }, // Metaller
      { mobId: 1097, weight: 10 }, // Ant Egg
      { mobId: 1081, weight: 5 },  // Yellow Plant
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 37 },
      { count: 3, weight: 15 },
    ],
    worldMapPos: { xPct: 44.12, yPct: 80.31 },
    worldMapRect: { xPct: 42.00, yPct: 77.46, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild04: {
    id: 'moc_fild04',
    name: 'Sograt Desert 04',
    subtitle: 'Formigueiro do Deserto • Magnolia, Scorpion & Formigas',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD04_MINIMAP_URL,
    explorationGoal: 460,
    adjacentMaps: [
      { id: 'moc_fild01', name: 'Sograt Desert 01 (Norte)', explorationCost: 120 },
      { id: 'moc_fild05', name: 'Sograt Desert 05 (Oeste)', explorationCost: 260 },
      { id: 'moc_fild08', name: 'Sograt Desert 08 (Sul)', explorationCost: 300 },
    ],
    spawns: [
      { mobId: 1138, weight: 40 }, // Magnolia
      { mobId: 1001, weight: 30 }, // Scorpion
      { mobId: 1058, weight: 20 }, // Metaller
      { mobId: 1095, weight: 20 }, // Andre
      { mobId: 1105, weight: 20 }, // Deniro
      { mobId: 1106, weight: 20 }, // Desert Wolf
      { mobId: 1160, weight: 20 }, // Piere
      { mobId: 1097, weight: 10 }, // Ant Egg
      { mobId: 1081, weight: 10 }, // Yellow Plant
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 37 },
      { count: 3, weight: 15 },
    ],
    worldMapPos: { xPct: 48.37, yPct: 80.31 },
    worldMapRect: { xPct: 46.25, yPct: 77.46, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild10: {
    id: 'moc_fild10',
    name: 'Sograt Desert 10',
    subtitle: 'Portão Leste de Morroc • Peco Peco Egg, Picky & Drops',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD10_MINIMAP_URL,
    explorationGoal: 340,
    adjacentMaps: [
      { id: 'morocc', name: 'Morroc (Oeste)', explorationCost: 280 },
      { id: 'moc_fild06', name: 'Sograt Desert 06 (Norte)', explorationCost: 240 },
      { id: 'moc_fild09', name: 'Sograt Desert 09 (Leste)', explorationCost: 280 },
      { id: 'moc_fild11', name: 'Sograt Desert 11 (Sul)', explorationCost: 320 },
    ],
    spawns: [
      { mobId: 1047, weight: 70 }, // Peco Peco Egg
      { mobId: 1049, weight: 50 }, // Picky
      { mobId: 1050, weight: 50 }, // Super Picky
      { mobId: 1113, weight: 30 }, // Drops
      { mobId: 1097, weight: 10 }, // Ant Egg
      { mobId: 1081, weight: 10 }, // Yellow Plant
      { mobId: 1080, weight: 5 },  // Green Plant
      { mobId: 1138, weight: 2 },  // Magnolia
    ],
    countWeights: [
      { count: 1, weight: 55 },
      { count: 2, weight: 33 },
      { count: 3, weight: 12 },
    ],
    worldMapPos: { xPct: 39.87, yPct: 86.00 },
    worldMapRect: { xPct: 37.75, yPct: 83.15, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild09: {
    id: 'moc_fild09',
    name: 'Sograt Desert 09',
    subtitle: 'Cânion dos Metaller • Metaller, Magnolia & Frilldora',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD09_MINIMAP_URL,
    explorationGoal: 440,
    adjacentMaps: [
      { id: 'moc_fild10', name: 'Sograt Desert 10 (Oeste)', explorationCost: 240 },
      { id: 'moc_fild05', name: 'Sograt Desert 05 (Norte)', explorationCost: 260 },
      { id: 'moc_fild08', name: 'Sograt Desert 08 (Leste)', explorationCost: 300 },
      { id: 'moc_fild15', name: 'Sograt Desert 15 (Sul)', explorationCost: 360 },
    ],
    spawns: [
      { mobId: 1058, weight: 70 }, // Metaller
      { mobId: 1138, weight: 50 }, // Magnolia
      { mobId: 1097, weight: 20 }, // Ant Egg
      { mobId: 1106, weight: 10 }, // Desert Wolf
      { mobId: 1119, weight: 6 },  // Frilldora
      { mobId: 1095, weight: 5 },  // Andre
      { mobId: 1105, weight: 5 },  // Deniro
      { mobId: 1160, weight: 5 },  // Piere
      { mobId: 1081, weight: 10 }, // Yellow Plant
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 37 },
      { count: 3, weight: 15 },
    ],
    worldMapPos: { xPct: 44.12, yPct: 86.00 },
    worldMapRect: { xPct: 42.00, yPct: 83.15, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild08: {
    id: 'moc_fild08',
    name: 'Sograt Desert 08',
    subtitle: 'Dunas dos Escorpiões • Scorpion, Anacondaq & Desert Wolf',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD08_MINIMAP_URL,
    explorationGoal: 480,
    adjacentMaps: [
      { id: 'moc_fild09', name: 'Sograt Desert 09 (Oeste)', explorationCost: 280 },
      { id: 'moc_fild04', name: 'Sograt Desert 04 (Norte)', explorationCost: 280 },
      { id: 'moc_fild13', name: 'Sograt Desert 13 (Leste)', explorationCost: 320 },
      { id: 'moc_fild14', name: 'Sograt Desert 14 (Sul)', explorationCost: 380 },
    ],
    spawns: [
      { mobId: 1001, weight: 80 }, // Scorpion
      { mobId: 1030, weight: 30 }, // Anacondaq
      { mobId: 1106, weight: 30 }, // Desert Wolf
      { mobId: 1138, weight: 30 }, // Magnolia
      { mobId: 1107, weight: 10 }, // Baby Desert Wolf
      { mobId: 1113, weight: 10 }, // Drops
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 37 },
      { count: 3, weight: 15 },
    ],
    worldMapPos: { xPct: 48.37, yPct: 86.00 },
    worldMapRect: { xPct: 46.25, yPct: 83.15, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild02: {
    id: 'moc_fild02',
    name: 'Sograt Desert 02',
    subtitle: 'Sunbaked Plains • Peco Peco Territory',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD02_MINIMAP_URL,
    explorationGoal: 360,
    adjacentMaps: [
      { id: 'moc_fild01', name: 'Sograt Desert 01 (Noroeste)', explorationCost: 120 },
      { id: 'pay_fild04', name: 'Payon Forest 04 (Norte)', explorationCost: 180 },
      { id: 'moc_fild13', name: 'Sograt Desert 13 (Sudoeste)', explorationCost: 320 },
      { id: 'moc_fild03', name: 'Sograt Desert 03 (Sul)', explorationCost: 300 },
    ],
    spawns: [
      { mobId: 1019, weight: 70 }, // Peco Peco
      { mobId: 1047, weight: 40 }, // Peco Peco Egg
      { mobId: 1113, weight: 30 }, // Drops
      { mobId: 1097, weight: 10 }, // Ant Egg
      { mobId: 1049, weight: 10 }, // Picky
      { mobId: 1081, weight: 4 },  // Yellow Plant
      { mobId: 1080, weight: 4 },  // Green Plant
    ],
    countWeights: [
      { count: 1, weight: 54 },
      { count: 2, weight: 34 },
      { count: 3, weight: 12 },
    ],
    worldMapPos: { xPct: 55.30, yPct: 76.95 },
    worldMapRect: { xPct: 53.17, yPct: 74.11, wPct: 4.25, hPct: 5.69 },
  },
  pay_fild04: {
    id: 'pay_fild04',
    name: 'Payon Forest 04',
    subtitle: 'Poring Island • Angeling, Deviling, Ghostring & Mastering',
    isTown: false,
    bgUrl: BG_PAY_FILD_URL,
    minimapUrl: PAY_FILD04_MINIMAP_URL,
    explorationGoal: 420,
    adjacentMaps: [
      { id: 'moc_fild01', name: 'Sograt Desert 01 (Oeste)', explorationCost: 120 },
      { id: 'moc_fild02', name: 'Sograt Desert 02 (Sul)', explorationCost: 220 },
    ],
    spawns: [
      { mobId: 1002, weight: 40 }, // Poring
      { mobId: 1113, weight: 40 }, // Drops
      { mobId: 1031, weight: 40 }, // Poporing
      { mobId: 1242, weight: 20 }, // Marin
      { mobId: 1090, weight: 3 },  // Mastering (Mini-Boss)
      { mobId: 1096, weight: 2 },  // Angeling (Mini-Boss)
      { mobId: 1120, weight: 2 },  // Ghostring (Mini-Boss)
      { mobId: 1582, weight: 2 },  // Deviling (Mini-Boss)
      { mobId: 1080, weight: 3 },  // Green Plant
      { mobId: 1083, weight: 1 },  // Shining Plant
    ],
    countWeights: [
      { count: 1, weight: 50 },
      { count: 2, weight: 36 },
      { count: 3, weight: 14 },
    ],
    worldMapPos: { xPct: 55.30, yPct: 71.26 },
    worldMapRect: { xPct: 53.17, yPct: 68.42, wPct: 4.25, hPct: 5.69 },
  },
  // --- Geffen, Morroc & Payon Cities + All Field Maps ---
  geffen: {
    id: 'geffen',
    name: 'Geffen',
    subtitle: 'Cidade da Magia • Torre Arcana, Kafra e Lojas Mágicas',
    isTown: true,
    bgUrl: BG_GEFFEN_URL,
    minimapUrl: GEFFEN_MINIMAP_URL,
    explorationGoal: 0,
    adjacentMaps: [
      { id: 'gef_fild00', name: 'Geffen Field 00 (Leste)', explorationCost: 240 },
      { id: 'gef_fild04', name: 'Geffen Field 04 (Norte)', explorationCost: 240 },
      { id: 'gef_fild07', name: 'Geffen Field 07 (Oeste)', explorationCost: 220 },
    ],
    spawns: [],
    countWeights: [],
    worldMapPos: { xPct: 34.04, yPct: 54.19 },
    worldMapRect: { xPct: 31.92, yPct: 51.34, wPct: 4.25, hPct: 5.69 },
  },
  morocc: {
    id: 'morocc',
    name: 'Morroc',
    subtitle: 'Cidade do Deserto • Oásis de Sograt, Kafra e Lojas de Adagas',
    isTown: true,
    bgUrl: BG_MOROCC_URL,
    minimapUrl: MOROCC_MINIMAP_URL,
    explorationGoal: 0,
    adjacentMaps: [
      { id: 'moc_fild07', name: 'Sograt Desert 07 (Norte)', explorationCost: 220 },
      { id: 'moc_fild10', name: 'Sograt Desert 10 (Leste)', explorationCost: 240 },
      { id: 'moc_fild12', name: 'Sograt Desert 12 (Sul)', explorationCost: 260 },
      { id: 'moc_fild19', name: 'Sograt Desert 19 (Oeste)', explorationCost: 300 },
      { id: 'moc_ruins', name: 'Morroc Ruins (Noroeste)', explorationCost: 320 },
    ],
    spawns: [],
    countWeights: [],
    worldMapPos: { xPct: 35.62, yPct: 86.00 },
    worldMapRect: { xPct: 33.50, yPct: 83.15, wPct: 4.25, hPct: 5.69 },
  },
  payon: {
    id: 'payon',
    name: 'Payon',
    subtitle: 'Vila dos Arqueiros • Palácio das Montanhas, Kafra e Loja de Arcos',
    isTown: true,
    bgUrl: BG_PAYON_URL,
    minimapUrl: PAYON_MINIMAP_URL,
    explorationGoal: 0,
    adjacentMaps: [
      { id: 'pay_fild01', name: 'Payon Forest 01 (Sul)', explorationCost: 260 },
      { id: 'pay_fild08', name: 'Payon Forest 08 (Leste)', explorationCost: 260 },
      { id: 'pay_arche', name: 'Payon Archer Village (Norte)', explorationCost: 320 },
    ],
    spawns: [],
    countWeights: [],
    worldMapPos: { xPct: 62.04, yPct: 77.07 },
    worldMapRect: { xPct: 59.92, yPct: 74.22, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild00: {
    id: 'gef_fild00',
    name: 'Geffen Field 00',
    subtitle: 'Portão Leste de Geffen • Poring, Fabre & Poporing',
    isTown: false,
    bgUrl: BG_GEF_FILD_URL,
    minimapUrl: GEF_FILD00_MINIMAP_URL,
    explorationGoal: 280,
    adjacentMaps: [
      { id: 'geffen', name: 'Geffen (Oeste)', explorationCost: 260 },
      { id: 'prt_fild00', name: 'Prontera Field 00 (Leste)', explorationCost: 280 },
      { id: 'mjolnir_06', name: 'Mt. Mjolnir 06 (Norte)', explorationCost: 340 },
    ],
    spawns: [
      { mobId: 1002, weight: 50 },
      { mobId: 1007, weight: 50 },
      { mobId: 1008, weight: 20 },
      { mobId: 1031, weight: 10 },
      { mobId: 1080, weight: 6 },
      { mobId: 1079, weight: 2 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 38.29, yPct: 54.19 },
    worldMapRect: { xPct: 36.17, yPct: 51.34, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild01: {
    id: 'gef_fild01',
    name: 'Geffen Field 01',
    subtitle: 'Lagoa dos Sapos • Roda Frog & Toad (Mini-Boss)',
    isTown: false,
    bgUrl: BG_GEF_POND_URL,
    minimapUrl: GEF_FILD01_MINIMAP_URL,
    explorationGoal: 360,
    adjacentMaps: [
      { id: 'prt_fild04', name: 'Prontera Field 04 (Leste)', explorationCost: 150 },
      { id: 'gef_fild09', name: 'Geffen Field 09 (Oeste)', explorationCost: 260 },
      { id: 'gef_fild03', name: 'Geffen Field 03 (Sul)', explorationCost: 300 },
    ],
    spawns: [
      { mobId: 1012, weight: 50 },
      { mobId: 1031, weight: 20 },
      { mobId: 1080, weight: 5 },
      { mobId: 1089, weight: 2 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 38.29, yPct: 59.88 },
    worldMapRect: { xPct: 36.17, yPct: 57.03, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild03: {
    id: 'gef_fild03',
    name: 'Geffen Field 03',
    subtitle: 'Floresta Orc Oriental • Orc Warrior, Savage & High Orc',
    isTown: false,
    bgUrl: BG_GEF_ORC_VILLAGE_URL,
    minimapUrl: GEF_FILD03_MINIMAP_URL,
    explorationGoal: 520,
    adjacentMaps: [
      { id: 'gef_fild01', name: 'Geffen Field 01 (Norte)', explorationCost: 260 },
      { id: 'gef_fild02', name: 'Geffen Field 02 (Leste)', explorationCost: 180 },
      { id: 'gef_fild10', name: 'Geffen Field 10 (Oeste)', explorationCost: 380 },
      { id: 'prt_fild11', name: 'Prontera Field 11 (Sul)', explorationCost: 320 },
    ],
    spawns: [
      { mobId: 1023, weight: 60 },
      { mobId: 1166, weight: 40 },
      { mobId: 1080, weight: 21 },
      { mobId: 1031, weight: 20 },
      { mobId: 1213, weight: 1 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 38.29, yPct: 65.57 },
    worldMapRect: { xPct: 36.17, yPct: 62.72, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild04: {
    id: 'gef_fild04',
    name: 'Geffen Field 04',
    subtitle: 'Portão Norte de Geffen • Pupa, Chonchon & Roda Frog',
    isTown: false,
    bgUrl: BG_GEF_FILD_URL,
    minimapUrl: GEF_FILD04_MINIMAP_URL,
    explorationGoal: 280,
    adjacentMaps: [
      { id: 'geffen', name: 'Geffen (Sul)', explorationCost: 260 },
      { id: 'gef_fild05', name: 'Geffen Field 05 (Oeste)', explorationCost: 320 },
      { id: 'mjolnir_01', name: 'Mt. Mjolnir 01 (Norte)', explorationCost: 360 },
      { id: 'mjolnir_06', name: 'Mt. Mjolnir 06 (Leste)', explorationCost: 340 },
    ],
    spawns: [
      { mobId: 1008, weight: 60 },
      { mobId: 1002, weight: 30 },
      { mobId: 1011, weight: 30 },
      { mobId: 1007, weight: 20 },
      { mobId: 1012, weight: 20 },
      { mobId: 1080, weight: 6 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 34.04, yPct: 48.50 },
    worldMapRect: { xPct: 31.92, yPct: 45.65, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild05: {
    id: 'gef_fild05',
    name: 'Geffen Field 05',
    subtitle: 'Colina dos Gatos Selvagens • Wild Rose, Dustiness & Kobold Archer',
    isTown: false,
    bgUrl: BG_GEF_WOODS_URL,
    minimapUrl: GEF_FILD05_MINIMAP_URL,
    explorationGoal: 520,
    adjacentMaps: [
      { id: 'gef_fild04', name: 'Geffen Field 04 (Leste)', explorationCost: 240 },
      { id: 'gef_fild06', name: 'Geffen Field 06 (Oeste)', explorationCost: 380 },
      { id: 'gef_fild07', name: 'Geffen Field 07 (Sul)', explorationCost: 220 },
    ],
    spawns: [
      { mobId: 1261, weight: 50 },
      { mobId: 1002, weight: 30 },
      { mobId: 1114, weight: 30 },
      { mobId: 1078, weight: 15 },
      { mobId: 1282, weight: 10 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 29.79, yPct: 48.50 },
    worldMapRect: { xPct: 27.67, yPct: 45.65, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild06: {
    id: 'gef_fild06',
    name: 'Geffen Field 06',
    subtitle: 'Vale dos Dragões Menores • Petite, Mantis & Kobolds',
    isTown: false,
    bgUrl: BG_GEF_WOODS_URL,
    minimapUrl: GEF_FILD06_MINIMAP_URL,
    explorationGoal: 620,
    adjacentMaps: [
      { id: 'gef_fild05', name: 'Geffen Field 05 (Leste)', explorationCost: 320 },
      { id: 'gef_fild08', name: 'Geffen Field 08 (Sul)', explorationCost: 360 },
      { id: 'glast_01', name: 'Glast Heim (Oeste)', explorationCost: 500 },
    ],
    spawns: [
      { mobId: 1156, weight: 50 },
      { mobId: 1133, weight: 20 },
      { mobId: 1139, weight: 20 },
      { mobId: 1134, weight: 10 },
      { mobId: 1135, weight: 10 },
      { mobId: 1031, weight: 10 },
      { mobId: 1083, weight: 4 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 25.54, yPct: 48.50 },
    worldMapRect: { xPct: 23.42, yPct: 45.65, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild07: {
    id: 'gef_fild07',
    name: 'Geffen Field 07',
    subtitle: 'Ponte Oeste de Geffen • Fabre, Chonchon & Poring',
    isTown: false,
    bgUrl: BG_GEF_FILD07_URL,
    minimapUrl: GEF_FILD07_MINIMAP_URL,
    explorationGoal: 260,
    adjacentMaps: [
      { id: 'geffen', name: 'Geffen (Leste)', explorationCost: 260 },
      { id: 'gef_fild05', name: 'Geffen Field 05 (Norte)', explorationCost: 320 },
      { id: 'gef_fild08', name: 'Geffen Field 08 (Oeste)', explorationCost: 360 },
      { id: 'gef_fild13', name: 'Geffen Field 13 (Sul)', explorationCost: 260 },
    ],
    spawns: [
      { mobId: 1007, weight: 60 },
      { mobId: 1011, weight: 30 },
      { mobId: 1002, weight: 20 },
      { mobId: 1008, weight: 10 },
      { mobId: 1080, weight: 6 },
      { mobId: 1083, weight: 1 },
      { mobId: 1079, weight: 1 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 29.79, yPct: 54.19 },
    worldMapRect: { xPct: 27.67, yPct: 51.34, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild08: {
    id: 'gef_fild08',
    name: 'Geffen Field 08',
    subtitle: 'Planalto dos Kobolds • Golem, Kobolds & Steel Chonchon',
    isTown: false,
    bgUrl: BG_GEF_KOBOLD_URL,
    minimapUrl: GEF_FILD08_MINIMAP_URL,
    explorationGoal: 540,
    adjacentMaps: [
      { id: 'gef_fild06', name: 'Geffen Field 06 (Norte)', explorationCost: 380 },
      { id: 'gef_fild07', name: 'Geffen Field 07 (Leste)', explorationCost: 220 },
      { id: 'gef_fild12', name: 'Geffen Field 12 (Sul)', explorationCost: 420 },
    ],
    spawns: [
      { mobId: 1134, weight: 40 },
      { mobId: 1040, weight: 40 },
      { mobId: 1133, weight: 20 },
      { mobId: 1135, weight: 20 },
      { mobId: 1042, weight: 20 },
      { mobId: 1077, weight: 20 },
      { mobId: 1079, weight: 8 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 25.54, yPct: 54.19 },
    worldMapRect: { xPct: 23.42, yPct: 51.34, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild09: {
    id: 'gef_fild09',
    name: 'Geffen Field 09',
    subtitle: 'Trilha das Conchas • Ambernite & Poison Spore',
    isTown: false,
    bgUrl: BG_GEF_FILD_URL,
    minimapUrl: GEF_FILD09_MINIMAP_URL,
    explorationGoal: 380,
    adjacentMaps: [
      { id: 'gef_fild01', name: 'Geffen Field 01 (Leste)', explorationCost: 260 },
      { id: 'gef_fild13', name: 'Geffen Field 13 (Oeste)', explorationCost: 260 },
      { id: 'gef_fild10', name: 'Geffen Field 10 (Sul)', explorationCost: 380 },
    ],
    spawns: [
      { mobId: 1094, weight: 60 },
      { mobId: 1031, weight: 10 },
      { mobId: 1077, weight: 10 },
      { mobId: 1085, weight: 10 },
      { mobId: 1079, weight: 3 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 34.04, yPct: 59.88 },
    worldMapRect: { xPct: 31.92, yPct: 57.03, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild10: {
    id: 'gef_fild10',
    name: 'Geffen Field 10',
    subtitle: 'Vila dos Orcs • Entrada da Caverna dos Orcs & Orc Lord (MVP)',
    isTown: false,
    bgUrl: BG_GEF_ORC_ENTRANCE_URL,
    minimapUrl: GEF_FILD10_MINIMAP_URL,
    explorationGoal: 680,
    adjacentMaps: [
      { id: 'orcsdun01', name: 'Orc Dungeon F1 (Caverna dos Orcs)', explorationCost: 260 },
      { id: 'gef_fild09', name: 'Geffen Field 09 (Norte)', explorationCost: 260 },
      { id: 'gef_fild03', name: 'Geffen Field 03 (Leste)', explorationCost: 300 },
      { id: 'gef_fild14', name: 'Geffen Field 14 (Oeste)', explorationCost: 460 },
      { id: 'gef_fild11', name: 'Geffen Field 11 (Sul)', explorationCost: 380 },
    ],
    spawns: [
      { mobId: 1273, weight: 70 },
      { mobId: 1023, weight: 20 },
      { mobId: 1031, weight: 15 },
      { mobId: 1079, weight: 6 },
      { mobId: 1686, weight: 5 },
      { mobId: 1080, weight: 3 },
      { mobId: 1190, weight: 1 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 34.04, yPct: 65.57 },
    worldMapRect: { xPct: 31.92, yPct: 62.72, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild11: {
    id: 'gef_fild11',
    name: 'Geffen Field 11',
    subtitle: 'Vila dos Goblins • Goblins, Rotar Zairo & Goblin Leader',
    isTown: false,
    bgUrl: BG_GEF_GOBLIN_URL,
    minimapUrl: GEF_FILD11_MINIMAP_URL,
    explorationGoal: 580,
    adjacentMaps: [
      { id: 'gef_fild10', name: 'Geffen Field 10 (Norte)', explorationCost: 380 },
      { id: 'prt_fild11', name: 'Prontera Field 11 (Leste)', explorationCost: 320 },
    ],
    spawns: [
      { mobId: 1122, weight: 30 },
      { mobId: 1084, weight: 21 },
      { mobId: 1123, weight: 20 },
      { mobId: 1124, weight: 20 },
      { mobId: 1125, weight: 20 },
      { mobId: 1126, weight: 20 },
      { mobId: 1258, weight: 20 },
      { mobId: 1031, weight: 15 },
      { mobId: 1392, weight: 10 },
      { mobId: 1299, weight: 2 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 34.04, yPct: 71.27 },
    worldMapRect: { xPct: 31.92, yPct: 68.42, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild12: {
    id: 'gef_fild12',
    name: 'Geffen Field 12',
    subtitle: 'Floresta de Kordt • Kobolds, Kobold Archer & Kobold Leader',
    isTown: false,
    bgUrl: BG_GEF_KOBOLD_URL,
    minimapUrl: GEF_FILD12_MINIMAP_URL,
    explorationGoal: 640,
    adjacentMaps: [
      { id: 'gef_fild08', name: 'Geffen Field 08 (Norte)', explorationCost: 360 },
      { id: 'gef_fild13', name: 'Geffen Field 13 (Leste)', explorationCost: 260 },
    ],
    spawns: [
      { mobId: 1282, weight: 40 },
      { mobId: 1134, weight: 30 },
      { mobId: 1135, weight: 30 },
      { mobId: 1133, weight: 20 },
      { mobId: 1031, weight: 20 },
      { mobId: 1296, weight: 2 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 25.54, yPct: 59.88 },
    worldMapRect: { xPct: 23.42, yPct: 57.03, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild13: {
    id: 'gef_fild13',
    name: 'Geffen Field 13',
    subtitle: 'Colinas de Britoniah • Creamy, Ambernite & Poporing',
    isTown: false,
    bgUrl: BG_GEF_LAKE_URL,
    minimapUrl: GEF_FILD13_MINIMAP_URL,
    explorationGoal: 360,
    adjacentMaps: [
      { id: 'gef_fild07', name: 'Geffen Field 07 (Norte)', explorationCost: 220 },
      { id: 'gef_fild12', name: 'Geffen Field 12 (Oeste)', explorationCost: 420 },
      { id: 'gef_fild09', name: 'Geffen Field 09 (Leste)', explorationCost: 260 },
      { id: 'gef_fild14', name: 'Geffen Field 14 (Sul)', explorationCost: 460 },
    ],
    spawns: [
      { mobId: 1018, weight: 40 },
      { mobId: 1094, weight: 30 },
      { mobId: 1031, weight: 20 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 29.79, yPct: 59.88 },
    worldMapRect: { xPct: 27.67, yPct: 57.03, wPct: 4.25, hPct: 5.69 },
  },
  gef_fild14: {
    id: 'gef_fild14',
    name: 'Geffen Field 14',
    subtitle: 'Vila Orc Ocidental • High Orc, Orc Archer & Orc Hero (MVP)',
    isTown: false,
    bgUrl: BG_GEF_ORC_VILLAGE_URL,
    minimapUrl: GEF_FILD14_MINIMAP_URL,
    explorationGoal: 740,
    adjacentMaps: [
      { id: 'gef_fild13', name: 'Geffen Field 13 (Norte)', explorationCost: 260 },
      { id: 'gef_fild10', name: 'Geffen Field 10 (Leste)', explorationCost: 380 },
    ],
    spawns: [
      { mobId: 1213, weight: 70 },
      { mobId: 1189, weight: 30 },
      { mobId: 1273, weight: 20 },
      { mobId: 1023, weight: 10 },
      { mobId: 1087, weight: 1 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 29.79, yPct: 65.57 },
    worldMapRect: { xPct: 27.67, yPct: 62.72, wPct: 4.25, hPct: 5.69 },
  },
  orcsdun01: {
    id: 'orcsdun01',
    name: 'Orc Dungeon F1',
    subtitle: 'Caverna dos Orcs — 1º Andar • Orc Zombie, Orc Skeleton & Familiar',
    isTown: false,
    isDungeon: true,
    parentMapId: 'gef_fild10',
    bgUrl: BG_ORCSDUN01_URL,
    minimapUrl: ORCSDUN01_MINIMAP_URL,
    explorationGoal: 540,
    adjacentMaps: [
      { id: 'gef_fild10', name: 'Geffen Field 10 (Saída da Caverna)', explorationCost: 0 },
      { id: 'orcsdun02', name: 'Orc Dungeon F2 (2º Andar)', explorationCost: 340 },
    ],
    spawns: [
      { mobId: 1153, weight: 55 }, // Orc Zombie
      { mobId: 1152, weight: 45 }, // Orc Skeleton
      { mobId: 1005, weight: 18 }, // Familiar
      { mobId: 1011, weight: 10 }, // Chonchon
      { mobId: 1042, weight: 8 },  // Steel Chonchon
      { mobId: 1084, weight: 3 },  // Black Mushroom
      { mobId: 1083, weight: 1 },  // Shining Plant
    ],
    countWeights: [
      { count: 1, weight: 46 },
      { count: 2, weight: 36 },
      { count: 3, weight: 18 },
    ],
    worldMapPos: { xPct: 34.04, yPct: 65.57 },
    worldMapRect: { xPct: 31.92, yPct: 62.72, wPct: 4.25, hPct: 5.69 },
  },
  orcsdun02: {
    id: 'orcsdun02',
    name: 'Orc Dungeon F2',
    subtitle: 'Caverna dos Orcs — 2º Andar • Zenorc, Orc Skeleton & Drainliar',
    isTown: false,
    isDungeon: true,
    parentMapId: 'gef_fild10',
    bgUrl: BG_ORCSDUN02_URL,
    minimapUrl: ORCSDUN02_MINIMAP_URL,
    explorationGoal: 660,
    adjacentMaps: [
      { id: 'orcsdun01', name: 'Orc Dungeon F1 (1º Andar)', explorationCost: 0 },
    ],
    spawns: [
      { mobId: 1177, weight: 58 }, // Zenorc
      { mobId: 1152, weight: 40 }, // Orc Skeleton
      { mobId: 1153, weight: 20 }, // Orc Zombie
      { mobId: 1111, weight: 22 }, // Drainliar
      { mobId: 1042, weight: 10 }, // Steel Chonchon
      { mobId: 1084, weight: 3 },  // Black Mushroom
      { mobId: 1083, weight: 1 },  // Shining Plant
    ],
    countWeights: [
      { count: 1, weight: 44 },
      { count: 2, weight: 38 },
      { count: 3, weight: 18 },
    ],
    worldMapPos: { xPct: 34.04, yPct: 65.57 },
    worldMapRect: { xPct: 31.92, yPct: 62.72, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild03: {
    id: 'moc_fild03',
    name: 'Sograt Desert 03',
    subtitle: 'Fronteira da Floresta • Elder Willow, Greatest General & Vagabond Wolf',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD03_MINIMAP_URL,
    explorationGoal: 480,
    adjacentMaps: [
      { id: 'moc_fild02', name: 'Sograt Desert 02 (Norte)', explorationCost: 220 },
      { id: 'moc_fild13', name: 'Sograt Desert 13 (Oeste)', explorationCost: 320 },
      { id: 'pay_fild01', name: 'Payon Forest 01 (Leste)', explorationCost: 260 },
      { id: 'pay_fild11', name: 'Payon Forest 11 (Sul)', explorationCost: 480 },
    ],
    spawns: [
      { mobId: 1033, weight: 70 },
      { mobId: 1277, weight: 30 },
      { mobId: 1031, weight: 20 },
      { mobId: 1010, weight: 20 },
      { mobId: 1080, weight: 14 },
      { mobId: 1116, weight: 10 },
      { mobId: 1092, weight: 2 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 57.79, yPct: 82.76 },
    worldMapRect: { xPct: 55.67, yPct: 79.91, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild11: {
    id: 'moc_fild11',
    name: 'Sograt Desert 11',
    subtitle: 'Ruínas de Pedra • Golem, Muka, Magnolia & Formigas',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD11_MINIMAP_URL,
    explorationGoal: 480,
    adjacentMaps: [
      { id: 'moc_fild10', name: 'Sograt Desert 10 (Norte)', explorationCost: 240 },
      { id: 'moc_fild12', name: 'Sograt Desert 12 (Oeste)', explorationCost: 260 },
      { id: 'moc_fild15', name: 'Sograt Desert 15 (Leste)', explorationCost: 360 },
      { id: 'moc_fild17', name: 'Sograt Desert 17 (Sul)', explorationCost: 420 },
    ],
    spawns: [
      { mobId: 1040, weight: 70 },
      { mobId: 1138, weight: 20 },
      { mobId: 1055, weight: 20 },
      { mobId: 1127, weight: 10 },
      { mobId: 1095, weight: 10 },
      { mobId: 1105, weight: 10 },
      { mobId: 1160, weight: 10 },
      { mobId: 1097, weight: 10 },
      { mobId: 1083, weight: 1 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 39.87, yPct: 91.69 },
    worldMapRect: { xPct: 37.75, yPct: 88.84, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild12: {
    id: 'moc_fild12',
    name: 'Sograt Desert 12',
    subtitle: 'Portão Sul de Morroc • Picky, Super Picky & Drops',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD12_MINIMAP_URL,
    explorationGoal: 320,
    adjacentMaps: [
      { id: 'morocc', name: 'Morroc (Norte)', explorationCost: 280 },
      { id: 'moc_fild11', name: 'Sograt Desert 11 (Leste)', explorationCost: 320 },
      { id: 'moc_fild18', name: 'Sograt Desert 18 (Sul)', explorationCost: 340 },
    ],
    spawns: [
      { mobId: 1050, weight: 50 },
      { mobId: 1049, weight: 50 },
      { mobId: 1047, weight: 35 },
      { mobId: 1113, weight: 35 },
      { mobId: 1081, weight: 10 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 35.62, yPct: 91.69 },
    worldMapRect: { xPct: 33.50, yPct: 88.84, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild13: {
    id: 'moc_fild13',
    name: 'Sograt Desert 13',
    subtitle: 'Desfiladeiro das Serpentes • Anacondaq, Desert Wolf & Side Winder',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD13_MINIMAP_URL,
    explorationGoal: 520,
    adjacentMaps: [
      { id: 'moc_fild08', name: 'Sograt Desert 08 (Oeste)', explorationCost: 300 },
      { id: 'moc_fild02', name: 'Sograt Desert 02 (Norte)', explorationCost: 220 },
      { id: 'moc_fild03', name: 'Sograt Desert 03 (Leste)', explorationCost: 300 },
    ],
    spawns: [
      { mobId: 1030, weight: 75 },
      { mobId: 1106, weight: 30 },
      { mobId: 1025, weight: 30 },
      { mobId: 1031, weight: 20 },
      { mobId: 1081, weight: 15 },
      { mobId: 1085, weight: 13 },
      { mobId: 1113, weight: 10 },
      { mobId: 1037, weight: 5 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 52.62, yPct: 86.00 },
    worldMapRect: { xPct: 50.50, yPct: 83.15, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild14: {
    id: 'moc_fild14',
    name: 'Sograt Desert 14',
    subtitle: 'Toca dos Lobos do Deserto • Desert Wolf, Side Winder & Magnolia',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD14_MINIMAP_URL,
    explorationGoal: 540,
    adjacentMaps: [
      { id: 'moc_fild08', name: 'Sograt Desert 08 (Norte)', explorationCost: 300 },
      { id: 'moc_fild15', name: 'Sograt Desert 15 (Oeste)', explorationCost: 360 },
    ],
    spawns: [
      { mobId: 1106, weight: 80 }, // Desert Wolf
      { mobId: 1107, weight: 40 }, // Baby Desert Wolf
      { mobId: 1138, weight: 25 }, // Magnolia
      { mobId: 1037, weight: 20 }, // Side Winder
      { mobId: 1081, weight: 5 },  // Yellow Plant
      { mobId: 1083, weight: 1 },  // Shining Plant
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 48.37, yPct: 91.69 },
    worldMapRect: { xPct: 46.25, yPct: 88.84, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild15: {
    id: 'moc_fild15',
    name: 'Sograt Desert 15',
    subtitle: 'Entrada do Formigueiro • Andre, Hode, Magnolia & Phreeoni (MVP)',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD15_MINIMAP_URL,
    explorationGoal: 620,
    adjacentMaps: [
      { id: 'moc_fild09', name: 'Sograt Desert 09 (Norte)', explorationCost: 280 },
      { id: 'moc_fild11', name: 'Sograt Desert 11 (Oeste)', explorationCost: 320 },
      { id: 'moc_fild14', name: 'Sograt Desert 14 (Leste)', explorationCost: 380 },
      { id: 'moc_fild16', name: 'Sograt Desert 16 (Sul)', explorationCost: 400 },
    ],
    spawns: [
      { mobId: 1095, weight: 40 }, // Andre
      { mobId: 1127, weight: 30 }, // Hode
      { mobId: 1138, weight: 25 }, // Magnolia
      { mobId: 1001, weight: 10 }, // Scorpion
      { mobId: 1097, weight: 10 }, // Ant Egg
      { mobId: 1106, weight: 10 }, // Desert Wolf
      { mobId: 1081, weight: 12 }, // Yellow Plant
      { mobId: 1159, weight: 1 },  // Phreeoni (MVP!)
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 44.12, yPct: 91.69 },
    worldMapRect: { xPct: 42.00, yPct: 88.84, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild16: {
    id: 'moc_fild16',
    name: 'Sograt Desert 16',
    subtitle: 'Guilda dos Mercenários • Sandman, Hode & Magnolia',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD16_MINIMAP_URL,
    explorationGoal: 560,
    adjacentMaps: [
      { id: 'moc_fild15', name: 'Sograt Desert 15 (Norte)', explorationCost: 360 },
      { id: 'moc_fild17', name: 'Sograt Desert 17 (Oeste)', explorationCost: 420 },
    ],
    spawns: [
      { mobId: 1165, weight: 70 },
      { mobId: 1127, weight: 30 },
      { mobId: 1138, weight: 25 },
      { mobId: 1105, weight: 20 },
      { mobId: 1095, weight: 10 },
      { mobId: 1097, weight: 10 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 44.12, yPct: 97.16 },
    worldMapRect: { xPct: 42.00, yPct: 94.31, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild17: {
    id: 'moc_fild17',
    name: 'Sograt Desert 17',
    subtitle: 'Dunas Profundas • Hode, Frilldora & Phreeoni (MVP)',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD17_MINIMAP_URL,
    explorationGoal: 660,
    adjacentMaps: [
      { id: 'moc_fild11', name: 'Sograt Desert 11 (Norte)', explorationCost: 320 },
      { id: 'moc_fild16', name: 'Sograt Desert 16 (Leste)', explorationCost: 400 },
      { id: 'moc_fild18', name: 'Sograt Desert 18 (Oeste)', explorationCost: 340 },
    ],
    spawns: [
      { mobId: 1127, weight: 100 },
      { mobId: 1042, weight: 30 },
      { mobId: 1119, weight: 25 },
      { mobId: 1138, weight: 15 },
      { mobId: 1097, weight: 10 },
      { mobId: 1081, weight: 6 },
      { mobId: 1001, weight: 5 },
      { mobId: 1159, weight: 1 },
      { mobId: 1079, weight: 1 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 39.87, yPct: 97.16 },
    worldMapRect: { xPct: 37.75, yPct: 94.31, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild18: {
    id: 'moc_fild18',
    name: 'Sograt Desert 18',
    subtitle: 'Oásis das Moscas • Muka, Steel Chonchon, Hunter Fly & Dragon Fly',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD18_MINIMAP_URL,
    explorationGoal: 500,
    adjacentMaps: [
      { id: 'moc_fild12', name: 'Sograt Desert 12 (Norte)', explorationCost: 260 },
      { id: 'moc_fild17', name: 'Sograt Desert 17 (Leste)', explorationCost: 420 },
    ],
    spawns: [
      { mobId: 1055, weight: 80 },
      { mobId: 1042, weight: 70 },
      { mobId: 1011, weight: 40 },
      { mobId: 1058, weight: 10 },
      { mobId: 1081, weight: 8 },
      { mobId: 1097, weight: 5 },
      { mobId: 1091, weight: 2 },
      { mobId: 1035, weight: 1 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 35.62, yPct: 97.16 },
    worldMapRect: { xPct: 33.50, yPct: 94.31, wPct: 4.25, hPct: 5.69 },
  },
  moc_fild19: {
    id: 'moc_fild19',
    name: 'Sograt Desert 19',
    subtitle: 'Entrada da Esfinge • Drops, Scorpion, Picky & Muka',
    isTown: false,
    bgUrl: BG_MOC_FILD01_URL,
    minimapUrl: MOC_FILD19_MINIMAP_URL,
    explorationGoal: 360,
    adjacentMaps: [
      { id: 'morocc', name: 'Morroc (Leste)', explorationCost: 280 },
      { id: 'moc_ruins', name: 'Morroc Ruins (Norte)', explorationCost: 320 },
    ],
    spawns: [
      { mobId: 1113, weight: 50 },
      { mobId: 1049, weight: 40 },
      { mobId: 1050, weight: 30 },
      { mobId: 1001, weight: 35 },
      { mobId: 1055, weight: 20 },
      { mobId: 1047, weight: 25 },
      { mobId: 1097, weight: 10 },
      { mobId: 1081, weight: 4 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 31.37, yPct: 86.00 },
    worldMapRect: { xPct: 29.25, yPct: 83.15, wPct: 4.25, hPct: 5.69 },
  },
  pay_fild01: {
    id: 'pay_fild01',
    name: 'Payon Forest 01',
    subtitle: 'Portão Sul de Payon • Spore, Willow & Poporing',
    isTown: false,
    bgUrl: BG_PAY_FILD_URL,
    minimapUrl: PAY_FILD01_MINIMAP_URL,
    explorationGoal: 300,
    adjacentMaps: [
      { id: 'payon', name: 'Payon (Norte)', explorationCost: 280 },
      { id: 'moc_fild03', name: 'Sograt Desert 03 (Oeste)', explorationCost: 300 },
      { id: 'pay_fild07', name: 'Payon Forest 07 (Leste)', explorationCost: 320 },
      { id: 'pay_fild02', name: 'Payon Forest 02 (Sul)', explorationCost: 280 },
    ],
    spawns: [
      { mobId: 1014, weight: 100 },
      { mobId: 1084, weight: 15 },
      { mobId: 1010, weight: 10 },
      { mobId: 1031, weight: 10 },
      { mobId: 1002, weight: 10 },
      { mobId: 1080, weight: 5 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 62.04, yPct: 82.76 },
    worldMapRect: { xPct: 59.92, yPct: 79.91, wPct: 4.25, hPct: 5.69 },
  },
  pay_fild02: {
    id: 'pay_fild02',
    name: 'Payon Forest 02',
    subtitle: 'Clareira dos Lobos • Wolf, Boa & Poporing',
    isTown: false,
    bgUrl: BG_PAY_FILD_URL,
    minimapUrl: PAY_FILD02_MINIMAP_URL,
    explorationGoal: 380,
    adjacentMaps: [
      { id: 'pay_fild01', name: 'Payon Forest 01 (Norte)', explorationCost: 260 },
      { id: 'pay_fild11', name: 'Payon Forest 11 (Oeste)', explorationCost: 480 },
      { id: 'pay_fild03', name: 'Payon Forest 03 (Leste)', explorationCost: 260 },
      { id: 'pay_fild05', name: 'Payon Forest 05 (Sul)', explorationCost: 340 },
    ],
    spawns: [
      { mobId: 1013, weight: 70 },
      { mobId: 1025, weight: 30 },
      { mobId: 1031, weight: 20 },
      { mobId: 1014, weight: 10 },
      { mobId: 1080, weight: 4 },
      { mobId: 1085, weight: 4 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 62.04, yPct: 88.45 },
    worldMapRect: { xPct: 59.92, yPct: 85.60, wPct: 4.25, hPct: 5.69 },
  },
  pay_fild03: {
    id: 'pay_fild03',
    name: 'Payon Forest 03',
    subtitle: 'Estrada de Alberta • Pupa, Lunatic & Willow',
    isTown: false,
    bgUrl: BG_PAY_FILD_URL,
    minimapUrl: PAY_FILD03_MINIMAP_URL,
    explorationGoal: 300,
    adjacentMaps: [
      { id: 'pay_fild07', name: 'Payon Forest 07 (Norte)', explorationCost: 320 },
      { id: 'pay_fild02', name: 'Payon Forest 02 (Oeste)', explorationCost: 280 },
      { id: 'pay_fild06', name: 'Payon Forest 06 (Sul)', explorationCost: 320 },
      { id: 'alberta', name: 'Alberta (Leste)', explorationCost: 400 },
    ],
    spawns: [
      { mobId: 1008, weight: 50 },
      { mobId: 1063, weight: 50 },
      { mobId: 1002, weight: 30 },
      { mobId: 1010, weight: 30 },
      { mobId: 1085, weight: 6 },
      { mobId: 1080, weight: 4 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 66.29, yPct: 88.45 },
    worldMapRect: { xPct: 64.17, yPct: 85.60, wPct: 4.25, hPct: 5.69 },
  },
  pay_fild05: {
    id: 'pay_fild05',
    name: 'Payon Forest 05',
    subtitle: 'Bosque Venenoso • Poison Spore & Dragon Tail',
    isTown: false,
    bgUrl: BG_PAY_FILD_URL,
    minimapUrl: PAY_FILD05_MINIMAP_URL,
    explorationGoal: 460,
    adjacentMaps: [
      { id: 'pay_fild02', name: 'Payon Forest 02 (Norte)', explorationCost: 280 },
      { id: 'pay_fild06', name: 'Payon Forest 06 (Leste)', explorationCost: 320 },
    ],
    spawns: [
      { mobId: 1077, weight: 65 },
      { mobId: 1031, weight: 20 },
      { mobId: 1080, weight: 8 },
      { mobId: 1321, weight: 5 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 62.04, yPct: 94.14 },
    worldMapRect: { xPct: 59.92, yPct: 91.29, wPct: 4.25, hPct: 5.69 },
  },
  pay_fild06: {
    id: 'pay_fild06',
    name: 'Payon Forest 06',
    subtitle: 'Vale da Costa Sul • Wormtail, Thief Bug Female & Spore',
    isTown: false,
    bgUrl: BG_PAY_FILD_URL,
    minimapUrl: PAY_FILD06_MINIMAP_URL,
    explorationGoal: 420,
    adjacentMaps: [
      { id: 'pay_fild03', name: 'Payon Forest 03 (Norte)', explorationCost: 260 },
      { id: 'pay_fild05', name: 'Payon Forest 05 (Oeste)', explorationCost: 340 },
    ],
    spawns: [
      { mobId: 1024, weight: 90 },
      { mobId: 1053, weight: 40 },
      { mobId: 1014, weight: 20 },
      { mobId: 1031, weight: 20 },
      { mobId: 1080, weight: 10 },
      { mobId: 1085, weight: 8 },
      { mobId: 1083, weight: 1 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 66.29, yPct: 94.14 },
    worldMapRect: { xPct: 64.17, yPct: 91.29, wPct: 4.25, hPct: 5.69 },
  },
  pay_fild07: {
    id: 'pay_fild07',
    name: 'Payon Forest 07',
    subtitle: 'Bosque dos Salgueiros • Elder Willow, Eggyra & Bigfoot',
    isTown: false,
    bgUrl: BG_PAY_FILD_URL,
    minimapUrl: PAY_FILD07_MINIMAP_URL,
    explorationGoal: 480,
    adjacentMaps: [
      { id: 'pay_fild08', name: 'Payon Forest 08 (Norte)', explorationCost: 260 },
      { id: 'pay_fild01', name: 'Payon Forest 01 (Oeste)', explorationCost: 260 },
      { id: 'pay_fild10', name: 'Payon Forest 10 (Leste)', explorationCost: 400 },
      { id: 'pay_fild03', name: 'Payon Forest 03 (Sul)', explorationCost: 260 },
    ],
    spawns: [
      { mobId: 1033, weight: 70 },
      { mobId: 1116, weight: 40 },
      { mobId: 1060, weight: 30 },
      { mobId: 1031, weight: 20 },
      { mobId: 1010, weight: 20 },
      { mobId: 1080, weight: 8 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 66.29, yPct: 82.76 },
    worldMapRect: { xPct: 64.17, yPct: 79.91, wPct: 4.25, hPct: 5.69 },
  },
  pay_fild08: {
    id: 'pay_fild08',
    name: 'Payon Forest 08',
    subtitle: 'Portão Leste de Payon • Spore, Willow & Poring',
    isTown: false,
    bgUrl: BG_PAY_FILD_URL,
    minimapUrl: PAY_FILD08_MINIMAP_URL,
    explorationGoal: 300,
    adjacentMaps: [
      { id: 'payon', name: 'Payon (Oeste)', explorationCost: 280 },
      { id: 'pay_fild09', name: 'Payon Forest 09 (Leste)', explorationCost: 340 },
      { id: 'pay_fild07', name: 'Payon Forest 07 (Sul)', explorationCost: 320 },
    ],
    spawns: [
      { mobId: 1014, weight: 70 },
      { mobId: 1010, weight: 50 },
      { mobId: 1002, weight: 30 },
      { mobId: 1008, weight: 20 },
      { mobId: 1080, weight: 10 },
      { mobId: 1083, weight: 1 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 66.29, yPct: 77.07 },
    worldMapRect: { xPct: 64.17, yPct: 74.22, wPct: 4.25, hPct: 5.69 },
  },
  pay_fild09: {
    id: 'pay_fild09',
    name: 'Payon Forest 09',
    subtitle: 'Floresta dos Bigfoots • Smokie & Bigfoot',
    isTown: false,
    bgUrl: BG_PAY_FILD_URL,
    minimapUrl: PAY_FILD09_MINIMAP_URL,
    explorationGoal: 480,
    adjacentMaps: [
      { id: 'pay_fild08', name: 'Payon Forest 08 (Oeste)', explorationCost: 260 },
      { id: 'pay_fild10', name: 'Payon Forest 10 (Sul)', explorationCost: 400 },
    ],
    spawns: [
      { mobId: 1056, weight: 80 },
      { mobId: 1060, weight: 70 },
      { mobId: 1031, weight: 20 },
      { mobId: 1080, weight: 10 },
      { mobId: 1083, weight: 1 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 70.54, yPct: 77.07 },
    worldMapRect: { xPct: 68.42, yPct: 74.22, wPct: 4.25, hPct: 5.69 },
  },
  pay_fild10: {
    id: 'pay_fild10',
    name: 'Payon Forest 10',
    subtitle: 'Santuário dos Dokebis • Dokebi, Greatest General & Nine Tail',
    isTown: false,
    bgUrl: BG_PAY_FILD_URL,
    minimapUrl: PAY_FILD10_MINIMAP_URL,
    explorationGoal: 600,
    adjacentMaps: [
      { id: 'pay_fild09', name: 'Payon Forest 09 (Norte)', explorationCost: 340 },
      { id: 'pay_fild07', name: 'Payon Forest 07 (Oeste)', explorationCost: 320 },
    ],
    spawns: [
      { mobId: 1110, weight: 70 },
      { mobId: 1277, weight: 65 },
      { mobId: 1077, weight: 20 },
      { mobId: 1080, weight: 15 },
      { mobId: 1180, weight: 4 },
      { mobId: 1079, weight: 3 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 70.54, yPct: 82.76 },
    worldMapRect: { xPct: 68.42, yPct: 79.91, wPct: 4.25, hPct: 5.69 },
  },
  pay_fild11: {
    id: 'pay_fild11',
    name: 'Payon Forest 11',
    subtitle: 'Toca de Eddga • Nine Tail, Dragon Tail & Eddga (MVP)',
    isTown: false,
    bgUrl: BG_PAY_FILD_URL,
    minimapUrl: PAY_FILD11_MINIMAP_URL,
    explorationGoal: 720,
    adjacentMaps: [
      { id: 'moc_fild03', name: 'Sograt Desert 03 (Norte)', explorationCost: 300 },
      { id: 'pay_fild02', name: 'Payon Forest 02 (Leste)', explorationCost: 280 },
    ],
    spawns: [
      { mobId: 1180, weight: 60 },
      { mobId: 1321, weight: 50 },
      { mobId: 1277, weight: 30 },
      { mobId: 1085, weight: 6 },
      { mobId: 1115, weight: 1 },
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 57.79, yPct: 88.45 },
    worldMapRect: { xPct: 55.67, yPct: 85.60, wPct: 4.25, hPct: 5.69 },
  },
  // ==================== REMAINING PRONTERA FIELDS (prt_fild00, 03, 11) ====================
  prt_fild00: {
    id: 'prt_fild00',
    name: 'Prontera Field 00',
    subtitle: 'Campos Noroeste • Hornet, Poring, Fabre & Creamy',
    isTown: false,
    bgUrl: BG_PRT_FILD01_URL,
    minimapUrl: PRT_FILD00_MINIMAP_URL,
    explorationGoal: 280,
    adjacentMaps: [
      { id: 'gef_fild00', name: 'Geffen Field 00 (Oeste)', explorationCost: 240 },
      { id: 'mjolnir_09', name: 'Mt. Mjolnir 09 (Leste)', explorationCost: 180 },
      { id: 'mjolnir_07', name: 'Mt. Mjolnir 07 (Norte)', explorationCost: 280 },
      { id: 'prt_fild04', name: 'Prontera Field 04 (Sul)', explorationCost: 150 },
    ],
    spawns: [
      { mobId: 1004, weight: 70 }, // Hornet
      { mobId: 1002, weight: 40 }, // Poring
      { mobId: 1008, weight: 30 }, // Pupa
      { mobId: 1063, weight: 30 }, // Lunatic
      { mobId: 1007, weight: 20 }, // Fabre
      { mobId: 1018, weight: 10 }, // Creamy
      { mobId: 1080, weight: 5 },  // Green Plant
      { mobId: 1083, weight: 1 },  // Shining Plant
    ],
    countWeights: [
      { count: 1, weight: 56 },
      { count: 2, weight: 32 },
      { count: 3, weight: 12 },
    ],
    worldMapPos: { xPct: 42.54, yPct: 54.18 },
    worldMapRect: { xPct: 40.42, yPct: 51.34, wPct: 4.25, hPct: 5.69 },
  },
  prt_fild03: {
    id: 'prt_fild03',
    name: 'Prontera Field 03',
    subtitle: 'Bosque dos Macacos • Yoyo, Smokie & Choco',
    isTown: false,
    bgUrl: BG_PRT_FILD07_URL,
    minimapUrl: PRT_FILD03_MINIMAP_URL,
    explorationGoal: 380,
    adjacentMaps: [
      { id: 'prt_fild02', name: 'Prontera Field 02 (Oeste)', explorationCost: 160 },
    ],
    spawns: [
      { mobId: 1057, weight: 80 }, // Yoyo
      { mobId: 1056, weight: 40 }, // Smokie
      { mobId: 1031, weight: 10 }, // Poporing
      { mobId: 1214, weight: 2 },  // Choco (Mini-Boss)
      { mobId: 1080, weight: 8 },  // Green Plant
      { mobId: 1079, weight: 2 },  // Blue Plant
    ],
    countWeights: [
      { count: 1, weight: 52 },
      { count: 2, weight: 35 },
      { count: 3, weight: 13 },
    ],
    worldMapPos: { xPct: 59.54, yPct: 54.18 },
    worldMapRect: { xPct: 57.42, yPct: 51.34, wPct: 4.25, hPct: 5.69 },
  },
  prt_fild11: {
    id: 'prt_fild11',
    name: 'Prontera Field 11',
    subtitle: 'Acampamento Goblin • Goblins, Steamrider & Panzer Goblin',
    isTown: false,
    bgUrl: BG_GEF_GOBLIN_URL,
    minimapUrl: PRT_FILD11_MINIMAP_URL,
    explorationGoal: 540,
    adjacentMaps: [
      { id: 'prt_fild10', name: 'Prontera Field 10 (Leste)', explorationCost: 200 },
      { id: 'gef_fild03', name: 'Geffen Field 03 (Norte)', explorationCost: 300 },
      { id: 'gef_fild11', name: 'Geffen Field 11 (Oeste)', explorationCost: 360 },
    ],
    spawns: [
      { mobId: 1125, weight: 30 }, // Goblin (Morning Star)
      { mobId: 1280, weight: 30 }, // Goblin Steamrider
      { mobId: 1126, weight: 30 }, // Goblin (Hammer)
      { mobId: 1123, weight: 20 }, // Goblin (Flail)
      { mobId: 1124, weight: 20 }, // Goblin (Axe)
      { mobId: 1122, weight: 10 }, // Goblin (Dagger)
      { mobId: 1258, weight: 10 }, // Goblin Archer
      { mobId: 1085, weight: 6 },  // Red Mushroom
      { mobId: 1308, weight: 2 },  // Panzer Goblin (Mini-Boss)
    ],
    countWeights: [
      { count: 1, weight: 46 },
      { count: 2, weight: 38 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 38.29, yPct: 71.26 },
    worldMapRect: { xPct: 36.17, yPct: 68.42, wPct: 4.25, hPct: 5.69 },
  },
  // ==================== ALL REMAINING MT. MJOLNIR FIELDS (mjolnir_01..04, 06, 07, 12) ====================
  mjolnir_01: {
    id: 'mjolnir_01',
    name: 'Mt. Mjolnir 01',
    subtitle: 'Trilha Ocidental • Coco, Caramel, Horn & Stainer',
    isTown: false,
    bgUrl: BG_MJOLNIR_10_URL,
    minimapUrl: MJOLNIR_01_MINIMAP_URL,
    explorationGoal: 420,
    adjacentMaps: [
      { id: 'gef_fild04', name: 'Geffen Field 04 (Sul)', explorationCost: 240 },
      { id: 'mjolnir_02', name: 'Mt. Mjolnir 02 (Leste)', explorationCost: 340 },
    ],
    spawns: [
      { mobId: 1104, weight: 70 }, // Coco
      { mobId: 1103, weight: 40 }, // Caramel
      { mobId: 1018, weight: 20 }, // Creamy
      { mobId: 1128, weight: 20 }, // Horn
      { mobId: 1174, weight: 20 }, // Stainer
      { mobId: 1080, weight: 6 },  // Green Plant
      { mobId: 1079, weight: 3 },  // Blue Plant
      { mobId: 1083, weight: 1 },  // Shining Plant
    ],
    countWeights: [
      { count: 1, weight: 50 },
      { count: 2, weight: 36 },
      { count: 3, weight: 14 },
    ],
    worldMapPos: { xPct: 34.04, yPct: 42.80 },
    worldMapRect: { xPct: 31.92, yPct: 39.96, wPct: 4.25, hPct: 5.69 },
  },
  mjolnir_02: {
    id: 'mjolnir_02',
    name: 'Mt. Mjolnir 02',
    subtitle: 'Entrada da Mina de Carvão • Petite, Hornet, Flora & Creamy',
    isTown: false,
    bgUrl: BG_MJOLNIR_10_URL,
    minimapUrl: MJOLNIR_02_MINIMAP_URL,
    explorationGoal: 480,
    adjacentMaps: [
      { id: 'mjolnir_01', name: 'Mt. Mjolnir 01 (Oeste)', explorationCost: 320 },
      { id: 'mjolnir_03', name: 'Mt. Mjolnir 03 (Leste)', explorationCost: 360 },
      { id: 'mjolnir_06', name: 'Mt. Mjolnir 06 (Sul)', explorationCost: 300 },
    ],
    spawns: [
      { mobId: 1155, weight: 50 }, // Petite
      { mobId: 1004, weight: 30 }, // Hornet
      { mobId: 1118, weight: 30 }, // Flora
      { mobId: 1018, weight: 20 }, // Creamy
      { mobId: 1031, weight: 10 }, // Poporing
      { mobId: 1080, weight: 8 },  // Green Plant
      { mobId: 1078, weight: 4 },  // Red Plant
      { mobId: 1079, weight: 4 },  // Blue Plant
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 37 },
      { count: 3, weight: 15 },
    ],
    worldMapPos: { xPct: 38.29, yPct: 42.80 },
    worldMapRect: { xPct: 36.17, yPct: 39.96, wPct: 4.25, hPct: 5.69 },
  },
  mjolnir_03: {
    id: 'mjolnir_03',
    name: 'Mt. Mjolnir 03',
    subtitle: 'Ninho dos Dragões • Sky Petite, Mantis & Argos',
    isTown: false,
    bgUrl: BG_MJOLNIR_10_URL,
    minimapUrl: MJOLNIR_03_MINIMAP_URL,
    explorationGoal: 540,
    adjacentMaps: [
      { id: 'mjolnir_02', name: 'Mt. Mjolnir 02 (Oeste)', explorationCost: 340 },
      { id: 'mjolnir_04', name: 'Mt. Mjolnir 04 (Leste)', explorationCost: 380 },
      { id: 'mjolnir_07', name: 'Mt. Mjolnir 07 (Sul)', explorationCost: 320 },
    ],
    spawns: [
      { mobId: 1156, weight: 70 }, // Sky Petite
      { mobId: 1139, weight: 30 }, // Mantis
      { mobId: 1100, weight: 20 }, // Argos
      { mobId: 1118, weight: 10 }, // Flora
      { mobId: 1018, weight: 10 }, // Creamy
      { mobId: 1031, weight: 10 }, // Poporing
      { mobId: 1080, weight: 6 },  // Green Plant
      { mobId: 1083, weight: 2 },  // Shining Plant
    ],
    countWeights: [
      { count: 1, weight: 46 },
      { count: 2, weight: 38 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 42.54, yPct: 42.80 },
    worldMapRect: { xPct: 40.42, yPct: 39.96, wPct: 4.25, hPct: 5.69 },
  },
  mjolnir_04: {
    id: 'mjolnir_04',
    name: 'Mt. Mjolnir 04',
    subtitle: 'Colmeia da Rainha • Hornet, Argiope, Mantis & Mistress (MVP)',
    isTown: false,
    bgUrl: BG_MJOLNIR_10_URL,
    minimapUrl: MJOLNIR_04_MINIMAP_URL,
    explorationGoal: 660,
    adjacentMaps: [
      { id: 'mjolnir_03', name: 'Mt. Mjolnir 03 (Oeste)', explorationCost: 360 },
      { id: 'mjolnir_05', name: 'Mt. Mjolnir 05 (Leste)', explorationCost: 280 },
      { id: 'mjolnir_08', name: 'Mt. Mjolnir 08 (Sul)', explorationCost: 260 },
    ],
    spawns: [
      { mobId: 1004, weight: 70 }, // Hornet
      { mobId: 1118, weight: 30 }, // Flora
      { mobId: 1099, weight: 20 }, // Argiope
      { mobId: 1139, weight: 20 }, // Mantis
      { mobId: 1031, weight: 10 }, // Poporing
      { mobId: 1080, weight: 8 },  // Green Plant
      { mobId: 1083, weight: 2 },  // Shining Plant
      { mobId: 1059, weight: 1 },  // Mistress (MVP Boss!)
    ],
    countWeights: [
      { count: 1, weight: 46 },
      { count: 2, weight: 38 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 46.79, yPct: 42.80 },
    worldMapRect: { xPct: 44.67, yPct: 39.96, wPct: 4.25, hPct: 5.69 },
  },
  mjolnir_06: {
    id: 'mjolnir_06',
    name: 'Mt. Mjolnir 06',
    subtitle: 'Encosta das Joaninhas • Stainer, Caramel, Coco & Horn',
    isTown: false,
    bgUrl: BG_MJOLNIR_10_URL,
    minimapUrl: MJOLNIR_06_MINIMAP_URL,
    explorationGoal: 400,
    adjacentMaps: [
      { id: 'gef_fild04', name: 'Geffen Field 04 (Oeste)', explorationCost: 240 },
      { id: 'gef_fild00', name: 'Geffen Field 00 (Sul)', explorationCost: 240 },
      { id: 'mjolnir_02', name: 'Mt. Mjolnir 02 (Norte)', explorationCost: 340 },
      { id: 'mjolnir_07', name: 'Mt. Mjolnir 07 (Leste)', explorationCost: 320 },
    ],
    spawns: [
      { mobId: 1174, weight: 70 }, // Stainer
      { mobId: 1103, weight: 30 }, // Caramel
      { mobId: 1104, weight: 20 }, // Coco
      { mobId: 1128, weight: 20 }, // Horn
      { mobId: 1031, weight: 20 }, // Poporing
      { mobId: 1085, weight: 5 },  // Red Mushroom
      { mobId: 1079, weight: 2 },  // Blue Plant
    ],
    countWeights: [
      { count: 1, weight: 52 },
      { count: 2, weight: 35 },
      { count: 3, weight: 13 },
    ],
    worldMapPos: { xPct: 38.29, yPct: 48.50 },
    worldMapRect: { xPct: 36.17, yPct: 45.65, wPct: 4.25, hPct: 5.69 },
  },
  mjolnir_07: {
    id: 'mjolnir_07',
    name: 'Mt. Mjolnir 07',
    subtitle: 'Bosque dos Cogumelos • Poison Spore, Ambernite, Hornet & Horn',
    isTown: false,
    bgUrl: BG_MJOLNIR_10_URL,
    minimapUrl: MJOLNIR_07_MINIMAP_URL,
    explorationGoal: 420,
    adjacentMaps: [
      { id: 'mjolnir_06', name: 'Mt. Mjolnir 06 (Oeste)', explorationCost: 300 },
      { id: 'mjolnir_08', name: 'Mt. Mjolnir 08 (Leste)', explorationCost: 260 },
      { id: 'mjolnir_03', name: 'Mt. Mjolnir 03 (Norte)', explorationCost: 360 },
      { id: 'prt_fild00', name: 'Prontera Field 00 (Sul)', explorationCost: 180 },
    ],
    spawns: [
      { mobId: 1077, weight: 60 }, // Poison Spore
      { mobId: 1094, weight: 30 }, // Ambernite
      { mobId: 1004, weight: 20 }, // Hornet
      { mobId: 1031, weight: 20 }, // Poporing
      { mobId: 1104, weight: 20 }, // Coco
      { mobId: 1128, weight: 20 }, // Horn
      { mobId: 1080, weight: 5 },  // Green Plant
      { mobId: 1079, weight: 2 },  // Blue Plant
      { mobId: 1085, weight: 2 },  // Red Mushroom
    ],
    countWeights: [
      { count: 1, weight: 50 },
      { count: 2, weight: 36 },
      { count: 3, weight: 14 },
    ],
    worldMapPos: { xPct: 42.54, yPct: 48.50 },
    worldMapRect: { xPct: 40.42, yPct: 45.65, wPct: 4.25, hPct: 5.69 },
  },
  mjolnir_12: {
    id: 'mjolnir_12',
    name: 'Mt. Mjolnir 12',
    subtitle: 'Passagem de Aldebaran • Dustiness, Stem Worm & Thief Bug',
    isTown: false,
    bgUrl: BG_MJOLNIR_10_URL,
    minimapUrl: MJOLNIR_12_MINIMAP_URL,
    explorationGoal: 540,
    adjacentMaps: [
      { id: 'mjolnir_05', name: 'Mt. Mjolnir 05 (Oeste)', explorationCost: 280 },
      { id: 'mjolnir_11', name: 'Mt. Mjolnir 11 (Sul)', explorationCost: 260 },
    ],
    spawns: [
      { mobId: 1114, weight: 50 }, // Dustiness
      { mobId: 1215, weight: 35 }, // Stem Worm
      { mobId: 1053, weight: 25 }, // Thief Bug Female
    ],
    countWeights: [
      { count: 1, weight: 46 },
      { count: 2, weight: 38 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 55.30, yPct: 42.80 },
    worldMapRect: { xPct: 53.17, yPct: 39.96, wPct: 4.25, hPct: 5.69 },
  },
  // ==================== BYALAN ISLAND & UNDERSEA TUNNEL (izlu2dun + iz_dun00..04) ====================
  izlu2dun: {
    id: 'izlu2dun',
    name: 'Ilha Byalan (Byalan Island)',
    subtitle: 'Costa de Izlude • Entrada para o Túnel Submarino (Byalan)',
    isTown: false,
    bgUrl: BG_IZLU2DUN_URL,
    minimapUrl: IZLU2DUN_MINIMAP_URL,
    explorationGoal: 280,
    adjacentMaps: [
      { id: 'izlude', name: 'Izlude Town (Barco a Oeste)', explorationCost: 0 },
      { id: 'iz_dun00', name: 'Byalan Dungeon F1 (Entrar na Caverna)', explorationCost: 200 },
    ],
    spawns: [
      { mobId: 1070, weight: 45 }, // Kukre
      { mobId: 1161, weight: 40 }, // Plankton
      { mobId: 1141, weight: 30 }, // Marina
      { mobId: 1066, weight: 20 }, // Vadon
      { mobId: 1084, weight: 5 },  // Black Mushroom
    ],
    countWeights: [
      { count: 1, weight: 58 },
      { count: 2, weight: 31 },
      { count: 3, weight: 11 },
    ],
    worldMapPos: { xPct: 59.92, yPct: 60.40 },
    worldMapRect: { xPct: 57.80, yPct: 57.55, wPct: 4.25, hPct: 5.69 },
  },
  iz_dun00: {
    id: 'iz_dun00',
    name: 'Byalan Dungeon F1',
    subtitle: 'Dungeon — Túnel Submarino (1º Subsolo) • Plankton, Marina & Hydra',
    isTown: false,
    isDungeon: true,
    parentMapId: 'izlu2dun',
    bgUrl: BG_IZ_DUN00_URL,
    minimapUrl: IZ_DUN00_MINIMAP_URL,
    explorationGoal: 380,
    adjacentMaps: [
      { id: 'izlu2dun', name: 'Sair para Ilha Byalan (Superfície)', explorationCost: 0 },
      { id: 'iz_dun01', name: 'Byalan Dungeon F2 (2º Subsolo)', explorationCost: 240 },
    ],
    spawns: [
      { mobId: 1161, weight: 65 }, // Plankton
      { mobId: 1141, weight: 45 }, // Marina
      { mobId: 1066, weight: 15 }, // Vadon
      { mobId: 1068, weight: 15 }, // Hydra
      { mobId: 1070, weight: 15 }, // Kukre
      { mobId: 1084, weight: 5 },  // Black Mushroom
    ],
    countWeights: [
      { count: 1, weight: 48 },
      { count: 2, weight: 36 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 59.92, yPct: 60.40 },
    worldMapRect: { xPct: 57.80, yPct: 57.55, wPct: 4.25, hPct: 5.69 },
  },
  iz_dun01: {
    id: 'iz_dun01',
    name: 'Byalan Dungeon F2',
    subtitle: 'Dungeon — Túnel Submarino (2º Subsolo) • Vadon, Kukre, Hydra & Cornutus',
    isTown: false,
    isDungeon: true,
    parentMapId: 'izlu2dun',
    bgUrl: BG_IZ_DUN01_URL,
    minimapUrl: IZ_DUN01_MINIMAP_URL,
    explorationGoal: 440,
    adjacentMaps: [
      { id: 'iz_dun00', name: 'Byalan Dungeon F1 (1º Subsolo)', explorationCost: 0 },
      { id: 'iz_dun02', name: 'Byalan Dungeon F3 (3º Subsolo)', explorationCost: 300 },
    ],
    spawns: [
      { mobId: 1066, weight: 60 }, // Vadon
      { mobId: 1070, weight: 50 }, // Kukre
      { mobId: 1068, weight: 30 }, // Hydra
      { mobId: 1067, weight: 15 }, // Cornutus
      { mobId: 1141, weight: 15 }, // Marina
      { mobId: 1161, weight: 10 }, // Plankton
      { mobId: 1084, weight: 6 },  // Black Mushroom
    ],
    countWeights: [
      { count: 1, weight: 46 },
      { count: 2, weight: 38 },
      { count: 3, weight: 16 },
    ],
    worldMapPos: { xPct: 59.92, yPct: 60.40 },
    worldMapRect: { xPct: 57.80, yPct: 57.55, wPct: 4.25, hPct: 5.69 },
  },
  iz_dun02: {
    id: 'iz_dun02',
    name: 'Byalan Dungeon F3',
    subtitle: 'Dungeon — Túnel Submarino (3º Subsolo) • Obeaune, Marse & Cornutus',
    isTown: false,
    isDungeon: true,
    parentMapId: 'izlu2dun',
    bgUrl: BG_IZ_DUN02_URL,
    minimapUrl: IZ_DUN02_MINIMAP_URL,
    explorationGoal: 520,
    adjacentMaps: [
      { id: 'iz_dun01', name: 'Byalan Dungeon F2 (2º Subsolo)', explorationCost: 0 },
      { id: 'iz_dun03', name: 'Byalan Dungeon F4 (4º Subsolo)', explorationCost: 360 },
    ],
    spawns: [
      { mobId: 1067, weight: 60 }, // Cornutus
      { mobId: 1044, weight: 40 }, // Obeaune
      { mobId: 1144, weight: 40 }, // Marse
      { mobId: 1068, weight: 35 }, // Hydra
      { mobId: 1084, weight: 8 },  // Black Mushroom
      { mobId: 1264, weight: 2 },  // Merman (rare!)
    ],
    countWeights: [
      { count: 1, weight: 44 },
      { count: 2, weight: 38 },
      { count: 3, weight: 18 },
    ],
    worldMapPos: { xPct: 59.92, yPct: 60.40 },
    worldMapRect: { xPct: 57.80, yPct: 57.55, wPct: 4.25, hPct: 5.69 },
  },
  iz_dun03: {
    id: 'iz_dun03',
    name: 'Byalan Dungeon F4',
    subtitle: 'Dungeon — Túnel Submarino (4º Subsolo) • Phen, Marc, Swordfish & Marine Sphere',
    isTown: false,
    isDungeon: true,
    parentMapId: 'izlu2dun',
    bgUrl: BG_IZ_DUN03_URL,
    minimapUrl: IZ_DUN03_MINIMAP_URL,
    explorationGoal: 600,
    adjacentMaps: [
      { id: 'iz_dun02', name: 'Byalan Dungeon F3 (3º Subsolo)', explorationCost: 0 },
      { id: 'iz_dun04', name: 'Byalan Dungeon F5 (Templo Submarino)', explorationCost: 440 },
    ],
    spawns: [
      { mobId: 1158, weight: 45 }, // Phen
      { mobId: 1045, weight: 40 }, // Marc
      { mobId: 1069, weight: 40 }, // Swordfish
      { mobId: 1068, weight: 35 }, // Hydra
      { mobId: 1142, weight: 20 }, // Marine Sphere
      { mobId: 1264, weight: 4 },  // Merman
    ],
    countWeights: [
      { count: 1, weight: 42 },
      { count: 2, weight: 40 },
      { count: 3, weight: 18 },
    ],
    worldMapPos: { xPct: 59.92, yPct: 60.40 },
    worldMapRect: { xPct: 57.80, yPct: 57.55, wPct: 4.25, hPct: 5.69 },
  },
  iz_dun04: {
    id: 'iz_dun04',
    name: 'Byalan Dungeon F5',
    subtitle: 'Dungeon — Templo Submarino (5º Subsolo) • Merman, Strouf & Deviace',
    isTown: false,
    isDungeon: true,
    parentMapId: 'izlu2dun',
    bgUrl: BG_IZ_DUN04_URL,
    minimapUrl: IZ_DUN04_MINIMAP_URL,
    explorationGoal: 720,
    adjacentMaps: [
      { id: 'iz_dun03', name: 'Byalan Dungeon F4 (4º Subsolo)', explorationCost: 0 },
    ],
    spawns: [
      { mobId: 1264, weight: 52 }, // Merman
      { mobId: 1065, weight: 50 }, // Strouf
      { mobId: 1068, weight: 18 }, // Hydra
      { mobId: 1069, weight: 10 }, // Swordfish
      { mobId: 1142, weight: 10 }, // Marine Sphere
      { mobId: 1108, weight: 5 },  // Deviace
    ],
    countWeights: [
      { count: 1, weight: 40 },
      { count: 2, weight: 40 },
      { count: 3, weight: 20 },
    ],
    worldMapPos: { xPct: 59.92, yPct: 60.40 },
    worldMapRect: { xPct: 57.80, yPct: 57.55, wPct: 4.25, hPct: 5.69 },
  },
  ...EP11_MAPS,
};

// Patch bidirectional links from original Rune-Midgarts border/town maps to all newly unlocked Episode <= 11 maps & dungeons
for (const [baseMapId, additions] of Object.entries(EP11_ADJACENCY_PATCHES)) {
  const m = MAPS_DB[baseMapId];
  if (!m) continue;
  for (const link of additions) {
    if (!m.adjacentMaps.some((a) => a.id === link.id)) {
      m.adjacentMaps.push({ ...link });
    }
  }
}

// Patch authentic Episode 1–11.3 map spawns (including Thara Frog in Byalan F2 & Mao East Cave, Biolabs F3 squad, and Ep 11 MVPs)
for (const [mapId, additions] of Object.entries(EP11_MAP_SPAWN_PATCHES)) {
  const m = MAPS_DB[mapId];
  if (!m) continue;
  for (const sp of additions) {
    if (!m.spawns.some((existing) => existing.mobId === sp.mobId)) {
      m.spawns.push({ ...sp });
    }
  }
}

// Rebalance exploration shop: reduce all positive map/dungeon unlock costs by 50% (rounded to 5 pts, min 10, max 200 pts)
export const EXPLORATION_COST_DISCOUNT_MULT = 0.5;
export const MAX_MAP_EXPLORATION_COST = 200;
for (const map of Object.values(MAPS_DB)) {
  map.adjacentMaps = map.adjacentMaps.map((adj) => ({
    ...adj,
    explorationCost:
      adj.explorationCost > 0
        ? Math.min(
            MAX_MAP_EXPLORATION_COST,
            Math.max(10, Math.round((adj.explorationCost * EXPLORATION_COST_DISCOUNT_MULT) / 5) * 5)
          )
        : 0,
  }));
}

// ==================== AUTHENTIC PRE-RENEWAL SKILL TREES (NOVICE + 6 FIRST CLASSES) ====================

export const SKILLS_DB: Record<string, SkillNodeDef> = {
  // === NOVICE ===
  nv_basic: {
    id: 'nv_basic',
    job: 'novice',
    name: 'Basic Skill',
    type: 'passive',
    maxLevel: 9,
    description: 'Essential adventurer fundamentals required for trading, sitting, parties, and 1st Job Change.',
    effectSummary: (lv) => `Unlocks RO core skills (${lv}/9)`,
  },
  nv_firstaid: {
    id: 'nv_firstaid',
    job: 'novice',
    name: 'First Aid',
    type: 'active',
    maxLevel: 1,
    spCost: () => 3,
    castTime: () => 0.15,
    cooldown: 2.2,
    range: 1,
    element: 'neutral',
    targetType: 'self',
    description: 'Applies emergency bandages to restore 5 HP immediately.',
    effectSummary: () => 'Restores 5 HP (3 SP)',
  },

  // === SWORDSMAN ===
  sm_sword: {
    id: 'sm_sword',
    job: 'swordman',
    name: 'Sword Mastery',
    type: 'passive',
    maxLevel: 10,
    description: 'Increases ATK when wielding One-Handed Swords and Daggers.',
    effectSummary: (lv) => `+${lv * 4} ATK with Sword/Dagger`,
  },
  sm_twohand: {
    id: 'sm_twohand',
    job: 'swordman',
    name: 'Two-Handed Sword Mastery',
    type: 'passive',
    maxLevel: 10,
    prereqs: [{ skillId: 'sm_sword', level: 1 }],
    description: 'Aumenta o ATK ao empunhar Espadas de Duas Mãos (Claymore, Bastard Sword, etc.).',
    effectSummary: (lv) => `+${lv * 4} ATK com Espada de 2 Mãos`,
  },
  sm_recovery: {
    id: 'sm_recovery',
    job: 'swordman',
    name: 'Increase HP Recovery',
    type: 'passive',
    maxLevel: 10,
    description: 'Passively recovers extra HP every 10 seconds while standing still or resting.',
    effectSummary: (lv) => `+${lv * 5} + ${Math.round(lv * 0.2)}% MaxHP every 10s`,
  },
  sm_bash: {
    id: 'sm_bash',
    job: 'swordman',
    name: 'Bash',
    type: 'active',
    maxLevel: 10,
    spCost: (lv) => (lv <= 5 ? 8 : 15),
    castTime: () => 0,
    cooldown: 1.5,
    range: 1.7,
    element: 'neutral',
    targetType: 'enemy',
    description: 'Powerful heavy strike with bonus HIT. At Lv 6+, can Stun targets.',
    effectSummary: (lv) => `${100 + lv * 30}% ATK, +${lv * 5}% HIT`,
  },
  sm_provoke: {
    id: 'sm_provoke',
    job: 'swordman',
    name: 'Provoke',
    type: 'active',
    maxLevel: 10,
    spCost: (lv) => 3 + lv,
    castTime: () => 0,
    cooldown: 5.0,
    range: 6.5,
    element: 'neutral',
    targetType: 'enemy',
    description: 'Taunts an enemy, reducing its DEF while slightly raising its ATK.',
    effectSummary: (lv) => `Target DEF -${5 + lv * 5}% for 20s`,
  },
  sm_magnum: {
    id: 'sm_magnum',
    job: 'swordman',
    name: 'Magnum Break',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'sm_bash', level: 5 }],
    spCost: () => 30,
    castTime: () => 0,
    cooldown: 3.5,
    range: 2.6,
    element: 'fire',
    targetType: 'aoeEnemy',
    description: 'Explosive Fire AoE that damages & knocks back surrounding foes and adds +20% Fire damage for 10s.',
    effectSummary: (lv) => `${100 + lv * 20}% Fire AoE + 20% Fire buff`,
  },
  sm_endure: {
    id: 'sm_endure',
    job: 'swordman',
    name: 'Endure',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'sm_provoke', level: 5 }],
    spCost: () => 10,
    castTime: () => 0,
    cooldown: 12,
    range: 1,
    element: 'neutral',
    targetType: 'self',
    description: 'Prevents flinching from enemy hits and boosts MDEF.',
    effectSummary: (lv) => `No flinch & MDEF +${lv} for ${10 + lv * 3}s`,
  },
  sm_fatalblow: {
    id: 'sm_fatalblow',
    job: 'swordman',
    name: 'Fatal Blow',
    type: 'passive',
    maxLevel: 1,
    prereqs: [{ skillId: 'sm_bash', level: 6 }],
    description: 'Aprimora Bash (Quest Skill), adicionando +15% de chance extra de Atordoar e +10% dano.',
    effectSummary: () => 'Bash: +15% Stun e +10% dano',
  },
  sm_autoberserk: {
    id: 'sm_autoberserk',
    job: 'swordman',
    name: 'Auto Berserk',
    type: 'passive',
    maxLevel: 1,
    description: 'Fúria passiva (Quest Skill): concede +10 ATK e +5% MaxHP permanentes.',
    effectSummary: () => '+10 ATK, +5% MaxHP permanentes',
  },

  // === ARCHER ===
  ac_owl: {
    id: 'ac_owl',
    job: 'archer',
    name: "Owl's Eye",
    type: 'passive',
    maxLevel: 10,
    description: 'Aguça a visão, aumentando permanentemente a DEX (+1 por nível). Para alcance de arco, evolua Vulture\'s Eye.',
    effectSummary: (lv) => `DEX +${lv}`,
  },
  ac_vulture: {
    id: 'ac_vulture',
    job: 'archer',
    name: "Vulture's Eye",
    type: 'passive',
    maxLevel: 10,
    prereqs: [{ skillId: 'ac_owl', level: 3 }],
    description: 'Aumenta o alcance de ataque com Arcos (ataque básico e skills de arco) e eleva o HIT.',
    effectSummary: (lv) => `HIT +${lv}, Alcance de Arco +${(lv * 0.45).toFixed(2)}`,
  },
  ac_concentration: {
    id: 'ac_concentration',
    job: 'archer',
    name: 'Improve Concentration',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'ac_vulture', level: 1 }],
    spCost: (lv) => 20 + lv * 5,
    castTime: () => 0,
    cooldown: 18,
    range: 1,
    element: 'neutral',
    targetType: 'self',
    description: 'Boosts AGI and DEX by a percentage for sustained DPS.',
    effectSummary: (lv) => `AGI & DEX +${2 + lv}% for ${40 + lv * 20}s`,
  },
  ac_double: {
    id: 'ac_double',
    job: 'archer',
    name: 'Double Strafe',
    type: 'active',
    maxLevel: 10,
    spCost: () => 12,
    castTime: () => 0,
    cooldown: 1.4,
    range: 8.0,
    element: 'neutral',
    targetType: 'enemy',
    description: 'Fires two rapid arrows simultaneously at a single target.',
    effectSummary: (lv) => `${180 + lv * 20}% ATK (2 hits)`,
  },
  ac_shower: {
    id: 'ac_shower',
    job: 'archer',
    name: 'Arrow Shower',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'ac_double', level: 5 }],
    spCost: () => 15,
    castTime: () => 0,
    cooldown: 3.0,
    range: 8.0,
    element: 'neutral',
    targetType: 'aoeEnemy',
    description: 'Rains arrows across an area, striking all nearby monsters.',
    effectSummary: (lv) => `${75 + lv * 5}% ATK AoE`,
  },
  ac_makingarrow: {
    id: 'ac_makingarrow',
    job: 'archer',
    name: 'Arrow Crafting',
    type: 'passive',
    maxLevel: 1,
    description: 'Domínio artesanal de flechas (Quest Skill): concede +8 ATK permanente com Arcos.',
    effectSummary: () => '+8 ATK com Arcos',
  },
  ac_chargearrow: {
    id: 'ac_chargearrow',
    job: 'archer',
    name: 'Charge Arrow',
    type: 'active',
    maxLevel: 1,
    spCost: () => 15,
    castTime: () => 0.4,
    cooldown: 2.4,
    range: 8.5,
    element: 'neutral',
    targetType: 'enemy',
    description: 'Dispara uma flecha carregada (Quest Skill) causando 160% ATK e empurrando/atrasando o inimigo.',
    effectSummary: () => '160% ATK + empurrão e atraso',
  },

  // === MAGE ===
  mg_srecovery: {
    id: 'mg_srecovery',
    job: 'mage',
    name: 'Increase SP Recovery',
    type: 'passive',
    maxLevel: 10,
    description: 'Passively restores extra SP every 10 seconds while resting.',
    effectSummary: (lv) => `+${lv * 3} + ${Math.round(lv * 0.2)}% MaxSP every 10s`,
  },
  mg_firebolt: {
    id: 'mg_firebolt',
    job: 'mage',
    name: 'Fire Bolt',
    type: 'active',
    maxLevel: 10,
    spCost: (lv) => 10 + lv * 2,
    castTime: (lv) => 0.45 + lv * 0.22,
    cooldown: 1.4,
    range: 8.0,
    element: 'fire',
    targetType: 'enemy',
    description: 'Summons falling bolts of fire. 150% effective against Earth monsters (Fabre, Pupa)!',
    effectSummary: (lv) => `${lv}x 100% Fire MATK hits`,
  },
  mg_coldbolt: {
    id: 'mg_coldbolt',
    job: 'mage',
    name: 'Cold Bolt',
    type: 'active',
    maxLevel: 10,
    spCost: (lv) => 10 + lv * 2,
    castTime: (lv) => 0.45 + lv * 0.22,
    cooldown: 1.4,
    range: 8.0,
    element: 'water',
    targetType: 'enemy',
    description: 'Drops sharp icicles on a foe. 150% effective against Fire enemies.',
    effectSummary: (lv) => `${lv}x 100% Water MATK hits`,
  },
  mg_lightningbolt: {
    id: 'mg_lightningbolt',
    job: 'mage',
    name: 'Lightning Bolt',
    type: 'active',
    maxLevel: 10,
    spCost: (lv) => 10 + lv * 2,
    castTime: (lv) => 0.45 + lv * 0.22,
    cooldown: 1.4,
    range: 8.0,
    element: 'wind',
    targetType: 'enemy',
    description: 'Strikes a target with Wind lightning. 175% devastating against Water Porings!',
    effectSummary: (lv) => `${lv}x 100% Wind MATK hits`,
  },
  mg_napalmbeat: {
    id: 'mg_napalmbeat',
    job: 'mage',
    name: 'Napalm Beat',
    type: 'active',
    maxLevel: 10,
    spCost: (lv) => Math.min(18, 8 + lv),
    castTime: () => 0.5,
    cooldown: 1.8,
    range: 8.0,
    element: 'ghost',
    targetType: 'aoeEnemy',
    description: 'Psychic Ghost-element burst that splits damage across nearby enemies.',
    effectSummary: (lv) => `${70 + lv * 10}% Ghost MATK AoE`,
  },
  mg_soulstrike: {
    id: 'mg_soulstrike',
    job: 'mage',
    name: 'Soul Strike',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'mg_napalmbeat', level: 4 }],
    spCost: (lv) => 15 + lv * 2,
    castTime: () => 0.45,
    cooldown: 1.5,
    range: 8.0,
    element: 'ghost',
    targetType: 'enemy',
    description: 'Fires fast ghostly spirit bolts with rapid cast time.',
    effectSummary: (lv) => `${Math.ceil(lv / 2)}x 100% Ghost MATK`,
  },
  mg_fireball: {
    id: 'mg_fireball',
    job: 'mage',
    name: 'Fire Ball',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'mg_firebolt', level: 4 }],
    spCost: () => 25,
    castTime: () => 1.0,
    cooldown: 2.5,
    range: 8.0,
    element: 'fire',
    targetType: 'aoeEnemy',
    description: 'Launches an exploding orb of fire that engulfs a group of monsters.',
    effectSummary: (lv) => `${70 + lv * 10}% Fire MATK AoE`,
  },
  mg_frostdiver: {
    id: 'mg_frostdiver',
    job: 'mage',
    name: 'Frost Diver',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'mg_coldbolt', level: 5 }],
    spCost: (lv) => Math.max(16, 26 - lv),
    castTime: () => 0.8,
    cooldown: 2.0,
    range: 8.0,
    element: 'water',
    targetType: 'enemy',
    description: 'Dispara um jato congelante de Água com alta chance de congelar/imobilizar o alvo.',
    effectSummary: (lv) => `${100 + lv * 10}% MATK Água + ${35 + lv * 3}% Congelar`,
  },
  mg_thunderstorm: {
    id: 'mg_thunderstorm',
    job: 'mage',
    name: 'Thunderstorm',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'mg_lightningbolt', level: 4 }],
    spCost: (lv) => 24 + lv * 5,
    castTime: (lv) => 0.9 + lv * 0.32,
    cooldown: 3.0,
    range: 8.0,
    element: 'wind',
    targetType: 'aoeEnemy',
    description: 'Convoca uma tempestade de relâmpagos de Vento em área ao redor do alvo.',
    effectSummary: (lv) => `${lv}× 80% MATK Vento AoE`,
  },
  mg_stonecurse: {
    id: 'mg_stonecurse',
    job: 'mage',
    name: 'Stone Curse',
    type: 'active',
    maxLevel: 10,
    spCost: (lv) => Math.max(15, 26 - lv),
    castTime: () => 0.9,
    cooldown: 3.2,
    range: 4.5,
    element: 'earth',
    targetType: 'enemy',
    description: 'Amaldiçoa o inimigo com petrificação, atordoando-o e causando dano de Terra.',
    effectSummary: (lv) => `${110 + lv * 15}% MATK Terra + ${25 + lv * 4}% Petrificar`,
  },
  mg_sight: {
    id: 'mg_sight',
    job: 'mage',
    name: 'Sight',
    type: 'active',
    maxLevel: 1,
    spCost: () => 10,
    castTime: () => 0,
    cooldown: 16,
    range: 1,
    element: 'fire',
    targetType: 'self',
    description: 'Invoca uma chama espiritual reveladora que aumenta HIT (+10) e MATK (+6%) por 40s.',
    effectSummary: () => '+10 HIT, +6% MATK (40s)',
  },
  mg_firewall: {
    id: 'mg_firewall',
    job: 'mage',
    name: 'Fire Wall',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'mg_fireball', level: 5 }],
    spCost: () => 40,
    castTime: (lv) => Math.max(0.45, 1.3 - lv * 0.08),
    cooldown: 3.0,
    range: 7.5,
    element: 'fire',
    targetType: 'aoeEnemy',
    description: 'Ergue uma muralha flamejante que queima inimigos próximos em múltiplos golpes e atrasa seu avanço.',
    effectSummary: (lv) => `${Math.min(6, 2 + Math.floor(lv / 2))}× 55% MATK Fogo AoE + atraso`,
  },

  // === THIEF ===
  tf_double: {
    id: 'tf_double',
    job: 'thief',
    name: 'Double Attack',
    type: 'passive',
    maxLevel: 10,
    description: 'Grants a chance to strike twice in a single normal Dagger attack, plus bonus HIT.',
    effectSummary: (lv) => `${lv * 5}% Double Hit chance, HIT +${lv}`,
  },
  tf_miss: {
    id: 'tf_miss',
    job: 'thief',
    name: 'Improve Dodge',
    type: 'passive',
    maxLevel: 10,
    description: 'Hones reflexes to permanently increase FLEE.',
    effectSummary: (lv) => `FLEE +${lv * 3}`,
  },
  tf_steal: {
    id: 'tf_steal',
    job: 'thief',
    name: 'Steal',
    type: 'active',
    maxLevel: 10,
    spCost: () => 10,
    castTime: () => 0,
    cooldown: 3.5,
    range: 1.6,
    element: 'neutral',
    targetType: 'enemy',
    description: 'Attempts to pickpocket a real item from the monster drop table (once per mob).',
    effectSummary: (lv) => `Base ${10 + lv * 6}% + DEX steal chance`,
  },
  tf_envenom: {
    id: 'tf_envenom',
    job: 'thief',
    name: 'Envenom',
    type: 'active',
    maxLevel: 10,
    spCost: () => 12,
    castTime: () => 0,
    cooldown: 1.6,
    range: 1.7,
    element: 'poison',
    targetType: 'enemy',
    description: 'Poison-element strike that adds bonus flat damage and may Poison the foe.',
    effectSummary: (lv) => `100% Poison ATK + ${lv * 15} bonus dmg`,
  },
  tf_hiding: {
    id: 'tf_hiding',
    job: 'thief',
    name: 'Hiding',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'tf_steal', level: 5 }],
    spCost: () => 10,
    castTime: () => 0,
    cooldown: 18,
    range: 1,
    element: 'neutral',
    targetType: 'self',
    description: 'Esconde-se nas sombras elevando drasticamente FLEE e Esquiva Perfeita.',
    effectSummary: (lv) => `+${10 + lv * 3} FLEE, +${Math.ceil(lv / 2)} Esquiva Perf. (${25 + lv * 5}s)`,
  },
  tf_detoxify: {
    id: 'tf_detoxify',
    job: 'thief',
    name: 'Detoxify',
    type: 'active',
    maxLevel: 1,
    prereqs: [{ skillId: 'tf_envenom', level: 3 }],
    spCost: () => 10,
    castTime: () => 0,
    cooldown: 10,
    range: 7.0,
    element: 'neutral',
    targetType: 'self',
    description: 'Purifica venenos e restaura 12% do HP máximo imediatamente.',
    effectSummary: () => 'Purifica veneno e cura 12% MaxHP',
  },
  tf_sprinklesand: {
    id: 'tf_sprinklesand',
    job: 'thief',
    name: 'Sand Attack',
    type: 'active',
    maxLevel: 1,
    spCost: () => 9,
    castTime: () => 0,
    cooldown: 2.4,
    range: 2.0,
    element: 'earth',
    targetType: 'enemy',
    description: 'Arremessa areia nos olhos do inimigo (Quest Skill): 130% ATK Terra + 25% chance de Cegar/Atordoar.',
    effectSummary: () => '130% ATK Terra + 25% Cegar/Stun',
  },
  tf_throwstone: {
    id: 'tf_throwstone',
    job: 'thief',
    name: 'Throw Stone',
    type: 'active',
    maxLevel: 1,
    spCost: () => 2,
    castTime: () => 0,
    cooldown: 1.8,
    range: 7.0,
    element: 'neutral',
    targetType: 'enemy',
    description: 'Arremessa uma pedra à distância (Quest Skill) com chance de atordoar o alvo.',
    effectSummary: () => '115% ATK à distância + 15% Stun',
  },
  tf_backsliding: {
    id: 'tf_backsliding',
    job: 'thief',
    name: 'Back Slide',
    type: 'passive',
    maxLevel: 1,
    description: 'Esquiva acrobática (Quest Skill) que concede +6 FLEE e +2 Esquiva Perfeita permanentes.',
    effectSummary: () => '+6 FLEE, +2 Esquiva Perfeita',
  },

  // === MERCHANT ===
  mc_inccarry: {
    id: 'mc_inccarry',
    job: 'merchant',
    name: 'Enlarge Weight Limit',
    type: 'passive',
    maxLevel: 10,
    description: 'Treinamento físico de Mercador que aumenta a Capacidade Máxima de Peso e concede bônus leve de ATK.',
    effectSummary: (lv) => `Peso Máx +${lv * 200}, ATK +${lv * 2}`,
  },
  mc_discount: {
    id: 'mc_discount',
    job: 'merchant',
    name: 'Discount',
    type: 'passive',
    maxLevel: 10,
    prereqs: [{ skillId: 'mc_inccarry', level: 3 }],
    description: 'Negocia descontos em todas as lojas de NPC nas cidades enquanto o Mercador estiver na equipe ativa.',
    effectSummary: (lv) => `Compra em lojas NPC -${lv >= 10 ? 24 : 5 + lv * 2}% (na equipe)`,
  },
  mc_overcharge: {
    id: 'mc_overcharge',
    job: 'merchant',
    name: 'Overcharge',
    type: 'passive',
    maxLevel: 10,
    prereqs: [{ skillId: 'mc_discount', level: 3 }],
    description: 'Aumenta o valor de venda de itens em lojas de NPC nas cidades enquanto o Mercador estiver na equipe ativa.',
    effectSummary: (lv) => `Venda em lojas NPC +${lv >= 10 ? 24 : 5 + lv * 2}% (na equipe)`,
  },
  mc_pushcart: {
    id: 'mc_pushcart',
    job: 'merchant',
    name: 'Pushcart',
    type: 'passive',
    maxLevel: 10,
    prereqs: [{ skillId: 'mc_inccarry', level: 5 }],
    description: 'Permite empurrar um carrinho de mercador, expandindo drasticamente o Peso Máximo e fortalecendo Cart Revolution.',
    effectSummary: (lv) => `Peso Máx +${(lv * 800).toLocaleString()}, Cart Rev. +${lv * 10}%`,
  },
  mc_identify: {
    id: 'mc_identify',
    job: 'merchant',
    name: 'Item Appraisal',
    type: 'passive',
    maxLevel: 1,
    description: 'Avaliação apurada de relíquias e equipamentos, aumentando a chance de obter equipamentos raros quando na equipe.',
    effectSummary: () => 'Drop de Equipamentos +5% (na equipe)',
  },
  mc_vending: {
    id: 'mc_vending',
    job: 'merchant',
    name: 'Vending',
    type: 'passive',
    maxLevel: 10,
    prereqs: [{ skillId: 'mc_pushcart', level: 3 }],
    description: 'Habilidade comercial de banca de rua; aumenta o Zeny extra obtido ao vencer batalhas na equipe.',
    effectSummary: (lv) => `Zeny de batalha +${lv * 5}%`,
  },
  mc_mammonite: {
    id: 'mc_mammonite',
    job: 'merchant',
    name: 'Mammonite',
    type: 'active',
    maxLevel: 10,
    spCost: () => 5,
    castTime: () => 0,
    cooldown: 1.5,
    range: 1.7,
    element: 'neutral',
    targetType: 'enemy',
    description: 'Desfere um golpe devastador carregado de Zeny para dano físico massivo.',
    effectSummary: (lv) => `${100 + lv * 50}% ATK (custa ${lv * 10}z)`,
  },
  mc_loud: {
    id: 'mc_loud',
    job: 'merchant',
    name: 'Crazy Uproar',
    type: 'active',
    maxLevel: 1,
    spCost: () => 8,
    castTime: () => 0,
    cooldown: 20,
    range: 1,
    element: 'neutral',
    targetType: 'self',
    description: 'Grito de guerra estrondoso (Quest Skill) que aumenta STR em +4.',
    effectSummary: () => 'STR +4 por 300s',
  },
  mc_cartrevolution: {
    id: 'mc_cartrevolution',
    job: 'merchant',
    name: 'Cart Revolution',
    type: 'active',
    maxLevel: 1,
    prereqs: [{ skillId: 'mc_pushcart', level: 1 }],
    spCost: () => 12,
    castTime: () => 0,
    cooldown: 2.8,
    range: 2.3,
    element: 'neutral',
    targetType: 'aoeEnemy',
    description: 'Gira o carrinho pesado em arco (Quest Skill), atingindo e empurrando inimigos próximos. Escala com Pushcart.',
    effectSummary: () => '220% ATK AoE + empurrão (+Pushcart)',
  },
  mc_changecart: {
    id: 'mc_changecart',
    job: 'merchant',
    name: 'Change Cart',
    type: 'passive',
    maxLevel: 1,
    prereqs: [{ skillId: 'mc_pushcart', level: 1 }],
    description: 'Aprimora e reforça o carrinho do Mercador (Quest Skill), aumentando Peso Máximo e o impacto do Cart Revolution.',
    effectSummary: () => 'Peso Máx +500, Cart Rev. +20%',
  },

  // === ACOLYTE ===
  al_dp: {
    id: 'al_dp',
    job: 'acolyte',
    name: 'Divine Protection',
    type: 'passive',
    maxLevel: 10,
    description: 'Increases defensive resilience against monsters.',
    effectSummary: (lv) => `Soft DEF +${lv * 2}`,
  },
  al_demonbane: {
    id: 'al_demonbane',
    job: 'acolyte',
    name: 'Demon Bane',
    type: 'passive',
    maxLevel: 10,
    prereqs: [{ skillId: 'al_dp', level: 3 }],
    description: 'Aumenta o ATK físico contra monstros das raças Morto-Vivo (Undead) e Demônio (Demon).',
    effectSummary: (lv) => `+${lv * 3} ATK vs Undead/Demon`,
  },
  al_heal: {
    id: 'al_heal',
    job: 'acolyte',
    name: 'Heal',
    type: 'active',
    maxLevel: 10,
    spCost: (lv) => 10 + lv * 3,
    castTime: () => 0.25,
    cooldown: 1.8,
    range: 7.0,
    element: 'holy',
    targetType: 'ally',
    description: 'Authentic RO Cure formula: floor((BaseLv + INT)/8) * (4 + 8*Lv).',
    effectSummary: (lv) => `Heals ~${4 + lv * 8}x ((Lv+INT)/8) HP`,
  },
  al_incagi: {
    id: 'al_incagi',
    job: 'acolyte',
    name: 'Increase AGI',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'al_heal', level: 3 }],
    spCost: (lv) => 15 + lv * 3,
    castTime: () => 0.4,
    cooldown: 18,
    range: 7.0,
    element: 'holy',
    targetType: 'ally',
    description: 'Greatly boosts AGI and movement speed.',
    effectSummary: (lv) => `AGI +${2 + lv} & Speed +25%`,
  },
  al_blessing: {
    id: 'al_blessing',
    job: 'acolyte',
    name: 'Blessing',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'al_dp', level: 5 }],
    spCost: (lv) => 24 + lv * 4,
    castTime: () => 0.3,
    cooldown: 20,
    range: 7.0,
    element: 'holy',
    targetType: 'ally',
    description: 'Bestows divine grace, boosting STR, INT, and DEX.',
    effectSummary: (lv) => `STR, INT & DEX +${lv}`,
  },
  al_angelus: {
    id: 'al_angelus',
    job: 'acolyte',
    name: 'Angelus',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'al_dp', level: 3 }],
    spCost: (lv) => 20 + lv * 3,
    castTime: () => 0.4,
    cooldown: 20,
    range: 1,
    element: 'holy',
    targetType: 'self',
    description: 'Increases VIT-based Soft DEF for the party.',
    effectSummary: (lv) => `VIT DEF +${lv * 5}%`,
  },
  al_holylight: {
    id: 'al_holylight',
    job: 'acolyte',
    name: 'Holy Light',
    type: 'active',
    maxLevel: 1,
    spCost: () => 15,
    castTime: () => 0.9,
    cooldown: 1.6,
    range: 7.5,
    element: 'holy',
    targetType: 'enemy',
    description: 'Calls down a radiant spear of Holy Light dealing 125% MATK.',
    effectSummary: () => '125% Holy MATK strike',
  },
  al_decagi: {
    id: 'al_decagi',
    job: 'acolyte',
    name: 'Decrease AGI',
    type: 'active',
    maxLevel: 10,
    prereqs: [{ skillId: 'al_incagi', level: 1 }],
    spCost: (lv) => 13 + lv * 2,
    castTime: () => 0.45,
    cooldown: 4.5,
    range: 7.5,
    element: 'holy',
    targetType: 'enemy',
    description: 'Reduz a agilidade do monstro, atrasando seus ataques e reduzindo sua DEF em 15%.',
    effectSummary: (lv) => `Lentidão (${(0.8 + lv * 0.12).toFixed(1)}s) + DEF -${10 + lv}%`,
  },
  al_pneuma: {
    id: 'al_pneuma',
    job: 'acolyte',
    name: 'Pneuma',
    type: 'active',
    maxLevel: 1,
    prereqs: [{ skillId: 'al_dp', level: 4 }],
    spCost: () => 10,
    castTime: () => 0.25,
    cooldown: 16,
    range: 1,
    element: 'holy',
    targetType: 'ally',
    description: 'Barreira sagrada que protege a equipe com +10 DEF e +10 FLEE por 30s.',
    effectSummary: () => 'Equipe: +10 DEF, +10 FLEE (30s)',
  },
  ...SECOND_CLASS_SKILLS_DB,
  ...TRANS_CLASS_SKILLS_DB,
};

export function getJobTier(job: RpgJobClass): JobTier {
  if (job === 'novice' || job === 'high_novice') return 'novice';
  if (FIRST_JOB_OF_SECOND[job] || SECOND_OF_TRANS_SECOND[job]) return 'second';
  return 'first';
}

export const SECOND_JOB_PREVIEWS: Partial<Record<RpgJobClass, string[]>> = {
  novice: [],
  high_novice: [],
  swordman: ['Cavaleiro (Knight)', 'Templário (Crusader)'],
  archer: ['Caçador (Hunter)', 'Bardo / Odalisca'],
  mage: ['Bruxo (Wizard)', 'Sábio (Sage)'],
  thief: ['Mercenário (Assassin)', 'Arruaceiro (Rogue)'],
  merchant: ['Ferreiro (Blacksmith)', 'Alquimista (Alchemist)'],
  acolyte: ['Sacerdote (Priest)', 'Monge (Monk)'],
  high_swordman: ['Lorde (Lord Knight)', 'Paladino (Paladin)'],
  high_archer: ['Atirador de Elite (Sniper)', 'Menestrel / Cigana'],
  high_mage: ['Arquimago (High Wizard)', 'Professor (Professor)'],
  high_thief: ['Algoz (Assassin Cross)', 'Desordeiro (Stalker)'],
  high_merchant: ['Mestre-Ferreiro (Whitesmith)', 'Criador (Creator)'],
  high_acolyte: ['Sumo Sacerdote (High Priest)', 'Mestre (Champion)'],
};

export function getSkillsForJob(job: RpgJobClass): SkillNodeDef[] {
  const list: SkillNodeDef[] = [];
  const baseFirst = getBaseFirstJob(job);
  const baseSecond = getBaseSecondJob(job);
  Object.values(SKILLS_DB).forEach((s) => {
    if (
      s.job === 'novice' ||
      s.job === job ||
      (baseFirst !== 'novice' && s.job === baseFirst) ||
      (baseSecond && s.job === baseSecond)
    ) {
      list.push(s);
    }
  });
  return list;
}

const SKILL_ICON_ALIASES: Record<string, string> = {};

export function getSkillIconUrl(skillId: string): string {
  const iconId = SKILL_ICON_ALIASES[skillId] ?? skillId;
  return `./src/assets/skills/${iconId}.png`;
}

export function getSkillsByTierForJob(job: RpgJobClass): Record<JobTier, SkillNodeDef[]> {
  const grouped: Record<JobTier, SkillNodeDef[]> = {
    novice: [],
    first: [],
    second: [],
  };
  const baseFirst = getBaseFirstJob(job);
  const baseSecond = getBaseSecondJob(job);
  Object.values(SKILLS_DB).forEach((s) => {
    if (s.job === 'novice') {
      grouped.novice.push(s);
    } else if (baseFirst !== 'novice' && s.job === baseFirst) {
      grouped.first.push(s);
    } else if (baseSecond && s.job === baseSecond) {
      grouped.second.push(s);
    } else if (isTranscendentSecondJob(job) && s.job === job) {
      grouped.second.push(s);
    }
  });
  return grouped;
}

export function getTransOnlySkillsForJob(job: RpgJobClass): SkillNodeDef[] {
  if (!isTranscendentSecondJob(job)) return [];
  return Object.values(TRANS_CLASS_SKILLS_DB).filter((s) => s.job === job);
}

// ==================== MAP 4-TIER DIFFICULTY SYSTEM & BALANCED MASTERY REWARDS ====================

export const MAP_DIFFICULTY_ORDER: MapDifficulty[] = ['easy', 'medium', 'hard', 'insane'];
export const INFERNO_DIFFICULTY_ORDER: MapDifficulty[] = ['inferno1', 'inferno2'];
export const ALL_MAP_DIFFICULTIES: MapDifficulty[] = [
  ...MAP_DIFFICULTY_ORDER,
  ...INFERNO_DIFFICULTY_ORDER,
];

export function isInfernoDifficulty(diff: MapDifficulty): boolean {
  return diff === 'inferno1' || diff === 'inferno2';
}

export const MAP_DIFFICULTY_META: Record<
  MapDifficulty,
  {
    label: string;
    shortLabel: string;
    mobRangeLabel: string;
    flankChancePct: number;
    description: string;
  }
> = {
  easy: {
    label: 'Fácil',
    shortLabel: 'Fácil',
    mobRangeLabel: '1–4 monstros',
    flankChancePct: 10,
    description:
      '1~2 monstros mais comuns (3 menos, 4 raro). Favorece monstros de menor nível/HP. Baixa chance (10%) de monstros surgirem pelos flancos ou retaguarda.',
  },
  medium: {
    label: 'Médio',
    shortLabel: 'Médio',
    mobRangeLabel: '3–7 monstros',
    flankChancePct: 22,
    description:
      '3~5 monstros mais comuns (6~7 raros). Favorece monstros na mediana de nível. Chance moderada (22%) de emboscadas pelos flancos e retaguarda.',
  },
  hard: {
    label: 'Difícil',
    shortLabel: 'Difícil',
    mobRangeLabel: '5–10 monstros',
    flankChancePct: 35,
    description:
      '5~7 monstros mais comuns (8~10 raros). Favorece monstros de maior nível/HP. Alta chance (35%) de monstros atacarem por cima, baixo e pela retaguarda.',
  },
  insane: {
    label: 'Insano',
    shortLabel: 'Insano',
    mobRangeLabel: '10–20 monstros',
    flankChancePct: 50,
    description:
      'Hordas extremas de 10 a 20 monstros! Até 50% podem surgir pelos flancos e retaguarda, pressionando diretamente magos e arqueiros no fundo.',
  },
  inferno1: {
    label: 'Inferno — Fase 1',
    shortLabel: 'Inferno • Fase 1',
    mobRangeLabel: '30 monstros (360°)',
    flankChancePct: 100,
    description:
      'Desafio único (não repetível): equipe centralizada contra 1 horda de 30 monstros avançando das bordas (360°)! Vencer libera a recompensa imediatamente.',
  },
  inferno2: {
    label: 'Inferno — Fase 2',
    shortLabel: 'Inferno • Fase 2',
    mobRangeLabel: '2 hordas × 40 monstros',
    flankChancePct: 100,
    description:
      'Desafio único (não repetível): 2 hordas de 40 monstros avançando das bordas (360°), com a 2ª horda surgindo 10s após a 1ª! Vencer libera recompensa de elite.',
  },
};

export function getDifficultyFlankChance(difficulty: MapDifficulty): number {
  return (MAP_DIFFICULTY_META[difficulty]?.flankChancePct ?? 10) / 100;
}

export function getNextMapDifficulty(diff: MapDifficulty): MapDifficulty | null {
  if (diff === 'easy') return 'medium';
  if (diff === 'medium') return 'hard';
  if (diff === 'hard') return 'insane';
  if (diff === 'insane') return 'inferno1';
  if (diff === 'inferno1') return 'inferno2';
  return null;
}

export function isMapDifficultyUnlocked(
  completed: MapDifficulty[] | undefined,
  diff: MapDifficulty
): boolean {
  if (diff === 'easy') return true;
  const list = completed ?? [];
  if (diff === 'medium') return list.includes('easy');
  if (diff === 'hard') return list.includes('medium');
  if (diff === 'insane') return list.includes('hard');
  if (diff === 'inferno1') return list.includes('insane');
  return list.includes('inferno1');
}

export function getMapDifficultyGoal(mapId: string, difficulty: MapDifficulty): number {
  const map = MAPS_DB[mapId];
  if (!map || map.isTown || map.explorationGoal <= 0) return 0;
  if (isInfernoDifficulty(difficulty)) return 1;
  // Normalize map tier from starter maps (160) to endgame maps (820)
  const tierNorm = Math.max(0, Math.min(1, (map.explorationGoal - 160) / (820 - 160)));
  if (difficulty === 'easy') {
    // 15 kills (starter) -> 45 kills (endgame)
    return Math.round((15 + tierNorm * 30) / 5) * 5;
  }
  if (difficulty === 'medium') {
    // 30 kills (starter) -> 90 kills (endgame)
    return Math.round((30 + tierNorm * 60) / 5) * 5;
  }
  if (difficulty === 'hard') {
    // 50 kills (starter) -> 150 kills (endgame)
    return Math.round((50 + tierNorm * 100) / 5) * 5;
  }
  // insane: 120 kills (starter) -> 350 kills (endgame)
  return Math.round((120 + tierNorm * 230) / 10) * 10;
}

export function getDifficultyCountWeights(
  difficulty: MapDifficulty
): { count: number; weight: number }[] {
  if (difficulty === 'inferno1') {
    return [{ count: 30, weight: 100 }];
  }
  if (difficulty === 'inferno2') {
    return [{ count: 40, weight: 100 }];
  }
  if (difficulty === 'easy') {
    return [
      { count: 1, weight: 38 },
      { count: 2, weight: 36 },
      { count: 3, weight: 18 },
      { count: 4, weight: 8 },
    ];
  }
  if (difficulty === 'medium') {
    return [
      { count: 3, weight: 22 },
      { count: 4, weight: 28 },
      { count: 5, weight: 26 },
      { count: 6, weight: 15 },
      { count: 7, weight: 9 },
    ];
  }
  if (difficulty === 'hard') {
    return [
      { count: 5, weight: 23 },
      { count: 6, weight: 24 },
      { count: 7, weight: 21 },
      { count: 8, weight: 15 },
      { count: 9, weight: 10 },
      { count: 10, weight: 7 },
    ];
  }
  // Insano: 10 to 20 monsters (10~15 more common, 16~20 rarer)
  return [
    { count: 10, weight: 15 },
    { count: 11, weight: 15 },
    { count: 12, weight: 14 },
    { count: 13, weight: 13 },
    { count: 14, weight: 11 },
    { count: 15, weight: 9 },
    { count: 16, weight: 7 },
    { count: 17, weight: 6 },
    { count: 18, weight: 4 },
    { count: 19, weight: 3 },
    { count: 20, weight: 3 },
  ];
}

export function isMvpMonster(mob: MonsterDef | undefined): boolean {
  if (!mob) return false;
  return mob.behavior.includes('MVP Boss') || mob.behavior.includes('MVP');
}

export function isMiniBossMonster(mob: MonsterDef | undefined): boolean {
  if (!mob) return false;
  return !isMvpMonster(mob) && mob.behavior.includes('Mini-Boss');
}

export function isEliteOrMvpMonster(mob: MonsterDef | undefined): boolean {
  return isMvpMonster(mob) || isMiniBossMonster(mob);
}

export function isPlantOrMushroom(mob: MonsterDef | undefined): boolean {
  if (!mob) return false;
  if (mob.behavior.includes('Plant (1 Dmg)')) return true;
  if (mob.baseExp === 0 && mob.immobile) return true;
  const lower = mob.name.toLowerCase();
  return lower.includes('plant') || lower.includes('mushroom');
}

/**
 * Explicit per-battle spawn probability (0..1) for a map's Mini-Boss / Elite pool.
 * Strictly capped at max 1 Mini-Boss per encounter wave so elites always stay rare
 * and encourage challenging them in the Arena (Miniboss mode).
 */
export function getMiniBossEncounterChance(difficulty: MapDifficulty): number {
  if (isInfernoDifficulty(difficulty)) return 0.035; // 3.5% per wave
  if (difficulty === 'insane') return 0.025; // 2.5% per battle (~1 in 40)
  if (difficulty === 'hard') return 0.018; // 1.8% per battle (~1 in 55)
  if (difficulty === 'medium') return 0.012; // 1.2% per battle (~1 in 83)
  return 0.008; // 0.8% per battle (~1 in 125)
}

/**
 * Explicit per-battle spawn probability (0..1) for a map's MVP Boss pool.
 * Strictly capped at max 1 MVP per encounter wave so MVPs always stay very rare
 * and encourage challenging them in the Arena (MVP mode).
 */
export function getMvpEncounterChance(difficulty: MapDifficulty): number {
  if (isInfernoDifficulty(difficulty)) return 0.015; // 1.5% per wave
  if (difficulty === 'insane') return 0.01; // 1.0% per battle (~1 in 100)
  if (difficulty === 'hard') return 0.006; // 0.6% per battle (~1 in 167)
  if (difficulty === 'medium') return 0.004; // 0.4% per battle (~1 in 250)
  return 0.002; // 0.2% per battle (~1 in 500)
}

function getExpectedDifficultyMobCount(difficulty: MapDifficulty): number {
  const table = getDifficultyCountWeights(difficulty);
  const totalW = table.reduce((acc, x) => acc + x.weight, 0) || 1;
  return table.reduce((acc, x) => acc + x.count * (x.weight / totalW), 0) || 1;
}

/**
 * Computes per-monster spawn weights for a given map & difficulty.
 * - Keeps the exact same monster pool & drop tables.
 * - Plants & Mushrooms ALWAYS have sharply reduced spawn frequency across ALL difficulties.
 * - Mini-Bosses (Elite) and MVPs ALWAYS remain very rare across ALL difficulties (including Hard,
 *   Insane, and Inferno), matching getMiniBossEncounterChance / getMvpEncounterChance per battle
 *   so they stay special encounters and encourage players to challenge them in the Arena.
 * - In 'insane'/'inferno', normal combat monsters share equal probability.
 * - In easy/medium/hard, normal combat monsters are ranked by (level asc, hp asc).
 */
export function getDifficultySpawnWeights(
  mapId: string,
  difficulty: MapDifficulty
): MapSpawnWeight[] {
  const map = MAPS_DB[mapId];
  if (!map || map.spawns.length === 0) return [];

  const isPlant = (mobId: number) => isPlantOrMushroom(MONSTERS_DB[mobId]);
  const isPupa = (mobId: number) => mobId === 1008;
  const totalBase = map.spawns.reduce((acc, s) => acc + s.weight, 0) || 1;
  const isMvp = (mobId: number) => isMvpMonster(MONSTERS_DB[mobId]);
  const isMiniBoss = (mobId: number) => isMiniBossMonster(MONSTERS_DB[mobId]);

  const combatEntries = map.spawns
    .filter((s) => !isPlant(s.mobId) && !isMvp(s.mobId) && !isMiniBoss(s.mobId))
    .map((s) => ({
      spawn: s,
      mob: MONSTERS_DB[s.mobId],
    }))
    .filter((x): x is { spawn: MapSpawnWeight; mob: MonsterDef } => Boolean(x.mob));

  const weightByMobId = new Map<number, number>();

  if (difficulty === 'insane' || isInfernoDifficulty(difficulty)) {
    for (const entry of combatEntries) {
      weightByMobId.set(entry.mob.id, isPupa(entry.mob.id) ? 1.5 : 10);
    }
  } else {
    combatEntries.sort((a, b) => {
      if (a.mob.level !== b.mob.level) return a.mob.level - b.mob.level;
      if (a.mob.hp !== b.mob.hp) return a.mob.hp - b.mob.hp;
      return a.mob.id - b.mob.id;
    });

    const n = combatEntries.length;

    combatEntries.forEach((entry, idx) => {
      const u = n > 1 ? idx / (n - 1) : 0.5;
      let w = 50;
      if (difficulty === 'easy') {
        w = Math.pow(1 - u, 1.65) * 76 + 12;
      } else if (difficulty === 'medium') {
        w = Math.exp(-Math.pow((u - 0.5) / 0.27, 2)) * 78 + 14;
      } else {
        w = Math.pow(u, 1.65) * 76 + 12;
      }
      if (isPupa(entry.mob.id)) {
        w *= 0.25;
      }
      weightByMobId.set(entry.mob.id, Math.max(1, Math.round(w * 10) / 10));
    });
  }

  const combatSum =
    Array.from(weightByMobId.values()).reduce((acc, v) => acc + v, 0) || 100;
  const avgMobCount = getExpectedDifficultyMobCount(difficulty);
  const mvpSpawns = map.spawns.filter((s) => isMvp(s.mobId));
  const miniSpawns = map.spawns.filter((s) => isMiniBoss(s.mobId));
  const mvpBaseSum = mvpSpawns.reduce((acc, s) => acc + Math.max(0.1, s.weight), 0) || 1;
  const miniBaseSum = miniSpawns.reduce((acc, s) => acc + Math.max(0.1, s.weight), 0) || 1;

  for (const sp of map.spawns) {
    if (weightByMobId.has(sp.mobId)) continue;
    const baseRatio = sp.weight / totalBase;
    if (isMvp(sp.mobId)) {
      const mvpPerSlotShare = getMvpEncounterChance(difficulty) / avgMobCount;
      const relativeShare = Math.max(0.1, sp.weight) / mvpBaseSum;
      weightByMobId.set(
        sp.mobId,
        Math.max(0.005, Math.round(combatSum * mvpPerSlotShare * relativeShare * 1000) / 1000)
      );
    } else if (isMiniBoss(sp.mobId)) {
      const miniPerSlotShare = getMiniBossEncounterChance(difficulty) / avgMobCount;
      const relativeShare = Math.max(0.1, sp.weight) / miniBaseSum;
      weightByMobId.set(
        sp.mobId,
        Math.max(0.01, Math.round(combatSum * miniPerSlotShare * relativeShare * 1000) / 1000)
      );
    } else {
      // Plants & Mushrooms: sharply reduced frequency regardless of map/difficulty (~0.6%–1.8% share)
      const plantRatio = Math.min(0.018, Math.max(0.006, baseRatio * 0.22));
      weightByMobId.set(
        sp.mobId,
        Math.max(0.1, Math.round(combatSum * plantRatio * 100) / 100)
      );
    }
  }

  return map.spawns.map((sp) => ({
    mobId: sp.mobId,
    weight: weightByMobId.get(sp.mobId) ?? sp.weight,
  }));
}

const MAP_MASTERY_REWARDS: Record<string, Partial<Record<MapDifficulty, MapMasteryReward>>> = {
  prt_fild08: {
    easy: {
      zeny: 350,
      items: [
        { itemId: 501, quantity: 6 },
        { itemId: 602, quantity: 1 },
      ],
    },
    medium: {
      zeny: 900,
      items: [
        { itemId: 502, quantity: 5 },
        { itemId: 2304, quantity: 1 },
      ],
    },
    hard: {
      zeny: 2000,
      items: [
        { itemId: 503, quantity: 4 },
        { itemId: 510, quantity: 2 },
        { itemId: 2102, quantity: 1 },
      ],
    },
    insane: {
      zeny: 4500,
      items: [
        { itemId: 4001, quantity: 1 }, // Poring Card
        { itemId: 5035, quantity: 1 }, // Poring Hat
        { itemId: 504, quantity: 6 },
        { itemId: 505, quantity: 2 },
      ],
    },
  },
  prt_fild05: {
    easy: {
      zeny: 450,
      items: [
        { itemId: 501, quantity: 8 },
        { itemId: 601, quantity: 2 },
      ],
    },
    medium: {
      zeny: 1100,
      items: [
        { itemId: 502, quantity: 6 },
        { itemId: 2304, quantity: 1 },
      ],
    },
    hard: {
      zeny: 2400,
      items: [
        { itemId: 503, quantity: 5 },
        { itemId: 510, quantity: 3 },
        { itemId: 1105, quantity: 1 },
      ],
    },
    insane: {
      zeny: 5200,
      items: [
        { itemId: 4002, quantity: 1 }, // Fabre Card
        { itemId: 504, quantity: 7 },
        { itemId: 505, quantity: 2 },
        { itemId: 757, quantity: 2 },
      ],
    },
  },
  prt_fild01: {
    easy: {
      zeny: 500,
      items: [
        { itemId: 501, quantity: 8 },
        { itemId: 602, quantity: 1 },
      ],
    },
    medium: {
      zeny: 1200,
      items: [
        { itemId: 502, quantity: 6 },
        { itemId: 1704, quantity: 1 },
      ],
    },
    hard: {
      zeny: 2500,
      items: [
        { itemId: 503, quantity: 5 },
        { itemId: 1604, quantity: 1 },
      ],
    },
    insane: {
      zeny: 5500,
      items: [
        { itemId: 504, quantity: 8 },
        { itemId: 645, quantity: 3 },
        { itemId: 756, quantity: 2 },
      ],
    },
  },
  prt_fild07: {
    easy: {
      zeny: 700,
      items: [
        { itemId: 502, quantity: 6 },
        { itemId: 602, quantity: 1 },
      ],
    },
    medium: {
      zeny: 1700,
      items: [
        { itemId: 503, quantity: 5 },
        { itemId: 1010, quantity: 2 },
        { itemId: 2298, quantity: 1 },
      ],
    },
    hard: {
      zeny: 3600,
      items: [
        { itemId: 504, quantity: 4 },
        { itemId: 645, quantity: 2 },
        { itemId: 2503, quantity: 1 },
      ],
    },
    insane: {
      zeny: 7500,
      items: [
        { itemId: 504, quantity: 10 },
        { itemId: 656, quantity: 3 },
        { itemId: 608, quantity: 1 },
        { itemId: 756, quantity: 2 },
      ],
    },
  },
  moc_fild01: {
    easy: {
      zeny: 750,
      items: [
        { itemId: 502, quantity: 6 },
        { itemId: 518, quantity: 2 },
      ],
    },
    medium: {
      zeny: 1900,
      items: [
        { itemId: 503, quantity: 5 },
        { itemId: 2306, quantity: 1 },
      ],
    },
    hard: {
      zeny: 3800,
      items: [
        { itemId: 504, quantity: 4 },
        { itemId: 505, quantity: 1 },
        { itemId: 2404, quantity: 1 },
      ],
    },
    insane: {
      zeny: 8000,
      items: [
        { itemId: 504, quantity: 10 },
        { itemId: 505, quantity: 3 },
        { itemId: 656, quantity: 3 },
        { itemId: 757, quantity: 2 },
      ],
    },
  },
  prt_fild09: {
    easy: {
      zeny: 800,
      items: [
        { itemId: 502, quantity: 6 },
        { itemId: 602, quantity: 1 },
      ],
    },
    medium: {
      zeny: 2000,
      items: [
        { itemId: 503, quantity: 6 },
        { itemId: 2209, quantity: 1 },
      ],
    },
    hard: {
      zeny: 4000,
      items: [
        { itemId: 504, quantity: 5 },
        { itemId: 505, quantity: 1 },
        { itemId: 1510, quantity: 1 },
      ],
    },
    insane: {
      zeny: 8500,
      items: [
        { itemId: 504, quantity: 10 },
        { itemId: 505, quantity: 3 },
        { itemId: 984, quantity: 1 },
      ],
    },
  },
  prt_sewb1: {
    easy: {
      zeny: 850,
      items: [
        { itemId: 502, quantity: 6 },
        { itemId: 602, quantity: 1 },
      ],
    },
    medium: {
      zeny: 2100,
      items: [
        { itemId: 503, quantity: 6 },
        { itemId: 1010, quantity: 3 },
        { itemId: 2221, quantity: 1 },
      ],
    },
    hard: {
      zeny: 4200,
      items: [
        { itemId: 504, quantity: 5 },
        { itemId: 505, quantity: 1 },
        { itemId: 1108, quantity: 1 },
      ],
    },
    insane: {
      zeny: 9000,
      items: [
        { itemId: 504, quantity: 10 },
        { itemId: 505, quantity: 3 },
        { itemId: 985, quantity: 1 },
        { itemId: 601, quantity: 8 },
      ],
    },
  },
  prt_sewb2: {
    easy: {
      zeny: 1100,
      items: [
        { itemId: 503, quantity: 5 },
        { itemId: 518, quantity: 2 },
      ],
    },
    medium: {
      zeny: 2600,
      items: [
        { itemId: 504, quantity: 4 },
        { itemId: 2321, quantity: 1 },
      ],
    },
    hard: {
      zeny: 5000,
      items: [
        { itemId: 504, quantity: 6 },
        { itemId: 505, quantity: 2 },
        { itemId: 2404, quantity: 1 },
      ],
    },
    insane: {
      zeny: 10500,
      items: [
        { itemId: 504, quantity: 12 },
        { itemId: 608, quantity: 2 },
        { itemId: 984, quantity: 1 },
        { itemId: 985, quantity: 1 },
      ],
    },
  },
  mjolnir_10: {
    easy: {
      zeny: 1200,
      items: [
        { itemId: 503, quantity: 6 },
        { itemId: 645, quantity: 2 },
      ],
    },
    medium: {
      zeny: 3000,
      items: [
        { itemId: 504, quantity: 5 },
        { itemId: 756, quantity: 1 },
        { itemId: 757, quantity: 1 },
      ],
    },
    hard: {
      zeny: 5800,
      items: [
        { itemId: 504, quantity: 8 },
        { itemId: 656, quantity: 2 },
        { itemId: 1208, quantity: 1 },
      ],
    },
    insane: {
      zeny: 12000,
      items: [
        { itemId: 504, quantity: 12 },
        { itemId: 505, quantity: 4 },
        { itemId: 608, quantity: 2 },
        { itemId: 984, quantity: 2 },
      ],
    },
  },
  prt_sewb3: {
    easy: {
      zeny: 1400,
      items: [
        { itemId: 503, quantity: 6 },
        { itemId: 645, quantity: 2 },
      ],
    },
    medium: {
      zeny: 3400,
      items: [
        { itemId: 504, quantity: 6 },
        { itemId: 505, quantity: 2 },
        { itemId: 756, quantity: 2 },
      ],
    },
    hard: {
      zeny: 6500,
      items: [
        { itemId: 504, quantity: 8 },
        { itemId: 656, quantity: 3 },
        { itemId: 2104, quantity: 1 },
      ],
    },
    insane: {
      zeny: 14000,
      items: [
        { itemId: 504, quantity: 15 },
        { itemId: 505, quantity: 5 },
        { itemId: 608, quantity: 3 },
        { itemId: 985, quantity: 2 },
      ],
    },
  },
  prt_sewb4: {
    easy: {
      zeny: 1800,
      items: [
        { itemId: 504, quantity: 5 },
        { itemId: 505, quantity: 2 },
      ],
    },
    medium: {
      zeny: 4200,
      items: [
        { itemId: 504, quantity: 8 },
        { itemId: 656, quantity: 3 },
        { itemId: 756, quantity: 2 },
        { itemId: 757, quantity: 2 },
      ],
    },
    hard: {
      zeny: 8000,
      items: [
        { itemId: 608, quantity: 2 },
        { itemId: 505, quantity: 3 },
        { itemId: 2315, quantity: 1 },
      ],
    },
      insane: {
        zeny: 20000,
        items: [
          { itemId: 608, quantity: 5 },
          { itemId: 969, quantity: 1 }, // Gold
          { itemId: 984, quantity: 2 }, // Oridecon
          { itemId: 985, quantity: 2 }, // Elunium
        ],
      },
    },
  prt_fild02: {
    easy: { zeny: 600, items: [{ itemId: 502, quantity: 6 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1600, items: [{ itemId: 503, quantity: 6 }, { itemId: 645, quantity: 3 }] },
    hard: { zeny: 3600, items: [{ itemId: 504, quantity: 5 }, { itemId: 656, quantity: 2 }, { itemId: 2209, quantity: 1 }] },
    insane: { zeny: 8200, items: [{ itemId: 504, quantity: 10 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  prt_fild06: {
    easy: { zeny: 450, items: [{ itemId: 501, quantity: 8 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1200, items: [{ itemId: 502, quantity: 8 }, { itemId: 601, quantity: 4 }] },
    hard: { zeny: 2600, items: [{ itemId: 503, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    insane: { zeny: 6000, items: [{ itemId: 504, quantity: 8 }, { itemId: 505, quantity: 3 }, { itemId: 756, quantity: 2 }] },
  },
  prt_fild04: {
    easy: { zeny: 700, items: [{ itemId: 502, quantity: 6 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1900, items: [{ itemId: 503, quantity: 6 }, { itemId: 518, quantity: 4 }] },
    hard: { zeny: 4200, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 3 }, { itemId: 2321, quantity: 1 }] },
    insane: { zeny: 9500, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  prt_fild10: {
    easy: { zeny: 950, items: [{ itemId: 503, quantity: 6 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 2400, items: [{ itemId: 504, quantity: 5 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5400, items: [{ itemId: 504, quantity: 8 }, { itemId: 757, quantity: 3 }, { itemId: 657, quantity: 2 }] },
    insane: { zeny: 12000, items: [{ itemId: 504, quantity: 14 }, { itemId: 985, quantity: 2 }, { itemId: 603, quantity: 1 }] },
  },
  mjolnir_09: {
    easy: { zeny: 900, items: [{ itemId: 503, quantity: 6 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 2400, items: [{ itemId: 504, quantity: 5 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5200, items: [{ itemId: 504, quantity: 8 }, { itemId: 2505, quantity: 1 }, { itemId: 657, quantity: 2 }] },
    insane: { zeny: 11500, items: [{ itemId: 504, quantity: 12 }, { itemId: 505, quantity: 4 }, { itemId: 984, quantity: 1 }] },
  },
  mjolnir_08: {
    easy: { zeny: 1200, items: [{ itemId: 503, quantity: 8 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 3000, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }] },
    hard: { zeny: 6800, items: [{ itemId: 504, quantity: 10 }, { itemId: 2404, quantity: 1 }, { itemId: 657, quantity: 2 }] },
    insane: { zeny: 15000, items: [{ itemId: 504, quantity: 15 }, { itemId: 984, quantity: 2 }, { itemId: 603, quantity: 2 }] },
  },
  mjolnir_05: {
    easy: { zeny: 1500, items: [{ itemId: 504, quantity: 5 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 3600, items: [{ itemId: 504, quantity: 8 }, { itemId: 657, quantity: 2 }] },
    hard: { zeny: 7800, items: [{ itemId: 504, quantity: 12 }, { itemId: 505, quantity: 4 }, { itemId: 984, quantity: 2 }] },
    insane: { zeny: 17500, items: [{ itemId: 608, quantity: 4 }, { itemId: 617, quantity: 1 }, { itemId: 985, quantity: 2 }] },
  },
  mjolnir_11: {
    easy: { zeny: 1200, items: [{ itemId: 503, quantity: 8 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 3100, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }] },
    hard: { zeny: 6800, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 14500, items: [{ itemId: 504, quantity: 14 }, { itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }] },
  },
  gef_fild02: {
    easy: { zeny: 1400, items: [{ itemId: 503, quantity: 8 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 3400, items: [{ itemId: 504, quantity: 8 }, { itemId: 1304, quantity: 1 }] },
    hard: { zeny: 7600, items: [{ itemId: 504, quantity: 10 }, { itemId: 2299, quantity: 1 }, { itemId: 657, quantity: 3 }] },
    insane: { zeny: 19000, items: [{ itemId: 617, quantity: 1 }, { itemId: 984, quantity: 2 }, { itemId: 985, quantity: 2 }, { itemId: 608, quantity: 4 }] },
  },
  moc_fild07: {
    easy: { zeny: 700, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1800, items: [{ itemId: 503, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 3800, items: [{ itemId: 504, quantity: 6 }, { itemId: 505, quantity: 2 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 8600, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 603, quantity: 1 }] },
  },
  moc_fild06: {
    easy: { zeny: 800, items: [{ itemId: 502, quantity: 8 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 2100, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 4600, items: [{ itemId: 504, quantity: 7 }, { itemId: 756, quantity: 2 }, { itemId: 656, quantity: 3 }] },
    insane: { zeny: 10800, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  moc_fild05: {
    easy: { zeny: 950, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2600, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5800, items: [{ itemId: 504, quantity: 10 }, { itemId: 985, quantity: 1 }, { itemId: 657, quantity: 2 }] },
    insane: { zeny: 14000, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  moc_fild04: {
    easy: { zeny: 1000, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 2700, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 3 }] },
    hard: { zeny: 6000, items: [{ itemId: 504, quantity: 10 }, { itemId: 984, quantity: 1 }, { itemId: 657, quantity: 2 }] },
    insane: { zeny: 14500, items: [{ itemId: 603, quantity: 2 }, { itemId: 985, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  moc_fild10: {
    easy: { zeny: 700, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1900, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 4200, items: [{ itemId: 504, quantity: 7 }, { itemId: 756, quantity: 2 }, { itemId: 656, quantity: 3 }] },
    insane: { zeny: 9800, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  moc_fild09: {
    easy: { zeny: 950, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 2600, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5800, items: [{ itemId: 504, quantity: 10 }, { itemId: 984, quantity: 1 }, { itemId: 657, quantity: 2 }] },
    insane: { zeny: 14000, items: [{ itemId: 603, quantity: 2 }, { itemId: 985, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  moc_fild08: {
    easy: { zeny: 1050, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 2800, items: [{ itemId: 504, quantity: 6 }, { itemId: 1220, quantity: 1 }] },
    hard: { zeny: 6300, items: [{ itemId: 504, quantity: 10 }, { itemId: 984, quantity: 1 }, { itemId: 657, quantity: 2 }] },
    insane: { zeny: 15000, items: [{ itemId: 603, quantity: 2 }, { itemId: 985, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  moc_fild02: {
    easy: { zeny: 800, items: [{ itemId: 502, quantity: 8 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 2100, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 4600, items: [{ itemId: 504, quantity: 7 }, { itemId: 1714, quantity: 1 }] },
    insane: { zeny: 10500, items: [{ itemId: 504, quantity: 12 }, { itemId: 657, quantity: 3 }, { itemId: 984, quantity: 1 }] },
  },
  pay_fild04: {
    easy: { zeny: 1100, items: [{ itemId: 503, quantity: 8 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2900, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 607, quantity: 1 }] },
    hard: { zeny: 6500, items: [{ itemId: 504, quantity: 10 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 3 }] },
    insane: { zeny: 16500, items: [{ itemId: 617, quantity: 1 }, { itemId: 607, quantity: 3 }, { itemId: 984, quantity: 2 }, { itemId: 985, quantity: 2 }] },
  },
  gef_fild00: {
    easy: { zeny: 500, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1400, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 3200, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 8000, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  gef_fild01: {
    easy: { zeny: 650, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1800, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 4100, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 10000, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  gef_fild03: {
    easy: { zeny: 950, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2600, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5900, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 14500, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  gef_fild04: {
    easy: { zeny: 500, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1400, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 3200, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 8000, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  gef_fild05: {
    easy: { zeny: 950, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2600, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5900, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 14500, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  gef_fild06: {
    easy: { zeny: 1150, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 3100, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 7000, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 17500, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  gef_fild07: {
    easy: { zeny: 500, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1300, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 2900, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 7500, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  gef_fild08: {
    easy: { zeny: 1000, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2700, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 6100, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 15500, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  gef_fild09: {
    easy: { zeny: 700, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1900, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 4300, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 11000, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  gef_fild10: {
    easy: { zeny: 1250, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 3400, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }] },
    hard: { zeny: 7700, items: [{ itemId: 608, quantity: 3 }, { itemId: 984, quantity: 2 }, { itemId: 657, quantity: 3 }] },
    insane: { zeny: 19500, items: [{ itemId: 617, quantity: 1 }, { itemId: 607, quantity: 3 }, { itemId: 984, quantity: 3 }, { itemId: 985, quantity: 3 }] },
  },
  gef_fild11: {
    easy: { zeny: 1050, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2900, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 6600, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 16500, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  gef_fild12: {
    easy: { zeny: 1150, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 3200, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 7300, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 18000, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  gef_fild13: {
    easy: { zeny: 650, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1800, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 4100, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 10000, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  gef_fild14: {
    easy: { zeny: 1350, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 3700, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }] },
    hard: { zeny: 8400, items: [{ itemId: 608, quantity: 3 }, { itemId: 984, quantity: 2 }, { itemId: 657, quantity: 3 }] },
    insane: { zeny: 21000, items: [{ itemId: 617, quantity: 1 }, { itemId: 607, quantity: 3 }, { itemId: 984, quantity: 3 }, { itemId: 985, quantity: 3 }] },
  },
  moc_fild03: {
    easy: { zeny: 900, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2400, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5400, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 13500, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  moc_fild11: {
    easy: { zeny: 900, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2400, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5400, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 13500, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  moc_fild12: {
    easy: { zeny: 600, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1600, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 3600, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 9000, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  moc_fild13: {
    easy: { zeny: 950, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2600, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5900, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 14500, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  moc_fild16: {
    easy: { zeny: 1050, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2800, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 6300, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 16000, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  moc_fild17: {
    easy: { zeny: 1200, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 3300, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }] },
    hard: { zeny: 7500, items: [{ itemId: 608, quantity: 3 }, { itemId: 984, quantity: 2 }, { itemId: 657, quantity: 3 }] },
    insane: { zeny: 18500, items: [{ itemId: 617, quantity: 1 }, { itemId: 607, quantity: 3 }, { itemId: 984, quantity: 3 }, { itemId: 985, quantity: 3 }] },
  },
  moc_fild18: {
    easy: { zeny: 900, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2500, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5700, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 14000, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  moc_fild19: {
    easy: { zeny: 650, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1800, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 4100, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 10000, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  moc_fild14: {
    easy: { zeny: 1050, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 2900, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }] },
    hard: { zeny: 6600, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 984, quantity: 1 }] },
    insane: { zeny: 16000, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  moc_fild15: {
    easy: { zeny: 1200, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 3200, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }] },
    hard: { zeny: 7400, items: [{ itemId: 608, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 657, quantity: 3 }] },
    insane: { zeny: 18500, items: [{ itemId: 617, quantity: 1 }, { itemId: 607, quantity: 3 }, { itemId: 984, quantity: 3 }, { itemId: 985, quantity: 3 }] },
  },
  pay_fild01: {
    easy: { zeny: 550, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1500, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 3400, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 8500, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  pay_fild02: {
    easy: { zeny: 700, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1900, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 4300, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 11000, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  pay_fild03: {
    easy: { zeny: 550, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1500, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 3400, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 8500, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  pay_fild05: {
    easy: { zeny: 850, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2300, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5200, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 13000, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  pay_fild06: {
    easy: { zeny: 750, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 2100, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 4800, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 12000, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  pay_fild07: {
    easy: { zeny: 900, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2400, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5400, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 13500, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  pay_fild08: {
    easy: { zeny: 550, items: [{ itemId: 502, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1500, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 3400, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 8500, items: [{ itemId: 504, quantity: 12 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  pay_fild09: {
    easy: { zeny: 900, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 2400, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5400, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 13500, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  pay_fild10: {
    easy: { zeny: 1100, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 3 }] },
    medium: { zeny: 3000, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 6800, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 17000, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  pay_fild11: {
    easy: { zeny: 1300, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 3600, items: [{ itemId: 504, quantity: 10 }, { itemId: 657, quantity: 2 }] },
    hard: { zeny: 8200, items: [{ itemId: 608, quantity: 3 }, { itemId: 984, quantity: 2 }, { itemId: 657, quantity: 3 }] },
    insane: { zeny: 20500, items: [{ itemId: 617, quantity: 1 }, { itemId: 607, quantity: 3 }, { itemId: 984, quantity: 3 }, { itemId: 985, quantity: 3 }] },
  },
  orcsdun01: {
    easy: { zeny: 1400, items: [{ itemId: 503, quantity: 8 }, { itemId: 757, quantity: 2 }] },
    medium: { zeny: 3600, items: [{ itemId: 504, quantity: 8 }, { itemId: 656, quantity: 2 }, { itemId: 756, quantity: 2 }] },
    hard: { zeny: 8400, items: [{ itemId: 504, quantity: 12 }, { itemId: 985, quantity: 2 }, { itemId: 505, quantity: 2 }] },
    insane: { zeny: 19000, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 985, quantity: 2 }, { itemId: 505, quantity: 5 }] },
  },
  orcsdun02: {
    easy: { zeny: 1800, items: [{ itemId: 504, quantity: 6 }, { itemId: 756, quantity: 2 }, { itemId: 757, quantity: 2 }] },
    medium: { zeny: 4600, items: [{ itemId: 504, quantity: 10 }, { itemId: 656, quantity: 3 }, { itemId: 984, quantity: 1 }] },
    hard: { zeny: 10500, items: [{ itemId: 608, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 985, quantity: 2 }] },
    insane: { zeny: 24000, items: [{ itemId: 617, quantity: 1 }, { itemId: 603, quantity: 2 }, { itemId: 984, quantity: 3 }, { itemId: 985, quantity: 3 }] },
  },
  prt_fild00: {
    easy: { zeny: 550, items: [{ itemId: 502, quantity: 6 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1500, items: [{ itemId: 503, quantity: 6 }, { itemId: 518, quantity: 4 }] },
    hard: { zeny: 3400, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }, { itemId: 756, quantity: 2 }] },
    insane: { zeny: 8000, items: [{ itemId: 504, quantity: 10 }, { itemId: 603, quantity: 1 }, { itemId: 657, quantity: 2 }] },
  },
  prt_fild03: {
    easy: { zeny: 850, items: [{ itemId: 503, quantity: 6 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 2300, items: [{ itemId: 504, quantity: 5 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5200, items: [{ itemId: 504, quantity: 8 }, { itemId: 657, quantity: 2 }, { itemId: 757, quantity: 2 }] },
    insane: { zeny: 12000, items: [{ itemId: 504, quantity: 14 }, { itemId: 603, quantity: 1 }, { itemId: 984, quantity: 1 }] },
  },
  prt_fild11: {
    easy: { zeny: 1250, items: [{ itemId: 503, quantity: 8 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 3300, items: [{ itemId: 504, quantity: 8 }, { itemId: 656, quantity: 3 }] },
    hard: { zeny: 7400, items: [{ itemId: 504, quantity: 12 }, { itemId: 984, quantity: 2 }, { itemId: 657, quantity: 2 }] },
    insane: { zeny: 17500, items: [{ itemId: 617, quantity: 1 }, { itemId: 603, quantity: 2 }, { itemId: 985, quantity: 2 }] },
  },
  mjolnir_01: {
    easy: { zeny: 900, items: [{ itemId: 503, quantity: 6 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 2400, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5400, items: [{ itemId: 504, quantity: 9 }, { itemId: 756, quantity: 3 }, { itemId: 657, quantity: 2 }] },
    insane: { zeny: 12800, items: [{ itemId: 504, quantity: 14 }, { itemId: 603, quantity: 1 }, { itemId: 984, quantity: 2 }] },
  },
  mjolnir_02: {
    easy: { zeny: 1100, items: [{ itemId: 503, quantity: 7 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 2900, items: [{ itemId: 504, quantity: 7 }, { itemId: 656, quantity: 3 }] },
    hard: { zeny: 6500, items: [{ itemId: 504, quantity: 10 }, { itemId: 985, quantity: 1 }, { itemId: 657, quantity: 2 }] },
    insane: { zeny: 15000, items: [{ itemId: 603, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
  },
  mjolnir_03: {
    easy: { zeny: 1300, items: [{ itemId: 504, quantity: 5 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 3400, items: [{ itemId: 504, quantity: 8 }, { itemId: 657, quantity: 2 }] },
    hard: { zeny: 7600, items: [{ itemId: 504, quantity: 12 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
    insane: { zeny: 18000, items: [{ itemId: 608, quantity: 3 }, { itemId: 617, quantity: 1 }, { itemId: 985, quantity: 2 }] },
  },
  mjolnir_04: {
    easy: { zeny: 1500, items: [{ itemId: 504, quantity: 6 }, { itemId: 518, quantity: 5 }] },
    medium: { zeny: 3900, items: [{ itemId: 504, quantity: 9 }, { itemId: 526, quantity: 3 }, { itemId: 657, quantity: 2 }] },
    hard: { zeny: 8800, items: [{ itemId: 608, quantity: 3 }, { itemId: 984, quantity: 2 }, { itemId: 985, quantity: 2 }] },
    insane: { zeny: 22000, items: [{ itemId: 617, quantity: 1 }, { itemId: 607, quantity: 3 }, { itemId: 984, quantity: 3 }, { itemId: 985, quantity: 3 }] },
  },
  mjolnir_06: {
    easy: { zeny: 900, items: [{ itemId: 503, quantity: 6 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 2400, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5400, items: [{ itemId: 504, quantity: 9 }, { itemId: 757, quantity: 3 }, { itemId: 657, quantity: 2 }] },
    insane: { zeny: 12500, items: [{ itemId: 504, quantity: 14 }, { itemId: 603, quantity: 1 }, { itemId: 985, quantity: 2 }] },
  },
  mjolnir_07: {
    easy: { zeny: 950, items: [{ itemId: 503, quantity: 7 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 2500, items: [{ itemId: 504, quantity: 6 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5600, items: [{ itemId: 504, quantity: 9 }, { itemId: 756, quantity: 3 }, { itemId: 657, quantity: 2 }] },
    insane: { zeny: 13200, items: [{ itemId: 504, quantity: 14 }, { itemId: 603, quantity: 1 }, { itemId: 984, quantity: 2 }] },
  },
  mjolnir_12: {
    easy: { zeny: 1250, items: [{ itemId: 504, quantity: 5 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 3300, items: [{ itemId: 504, quantity: 8 }, { itemId: 657, quantity: 2 }] },
    hard: { zeny: 7400, items: [{ itemId: 608, quantity: 2 }, { itemId: 984, quantity: 2 }, { itemId: 505, quantity: 4 }] },
    insane: { zeny: 17500, items: [{ itemId: 617, quantity: 1 }, { itemId: 603, quantity: 2 }, { itemId: 985, quantity: 2 }] },
  },
  izlu2dun: {
    easy: { zeny: 550, items: [{ itemId: 502, quantity: 6 }, { itemId: 645, quantity: 2 }] },
    medium: { zeny: 1500, items: [{ itemId: 503, quantity: 6 }, { itemId: 717, quantity: 4 }] },
    hard: { zeny: 3400, items: [{ itemId: 504, quantity: 6 }, { itemId: 720, quantity: 2 }, { itemId: 656, quantity: 2 }] },
    insane: { zeny: 8200, items: [{ itemId: 504, quantity: 10 }, { itemId: 720, quantity: 4 }, { itemId: 603, quantity: 1 }] },
  },
  iz_dun00: {
    easy: { zeny: 800, items: [{ itemId: 502, quantity: 8 }, { itemId: 717, quantity: 5 }] },
    medium: { zeny: 2200, items: [{ itemId: 503, quantity: 8 }, { itemId: 720, quantity: 2 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 5000, items: [{ itemId: 504, quantity: 8 }, { itemId: 720, quantity: 3 }, { itemId: 757, quantity: 2 }] },
    insane: { zeny: 11800, items: [{ itemId: 504, quantity: 12 }, { itemId: 720, quantity: 5 }, { itemId: 603, quantity: 1 }] },
  },
  iz_dun01: {
    easy: { zeny: 1000, items: [{ itemId: 503, quantity: 7 }, { itemId: 717, quantity: 6 }] },
    medium: { zeny: 2700, items: [{ itemId: 504, quantity: 6 }, { itemId: 720, quantity: 3 }, { itemId: 656, quantity: 2 }] },
    hard: { zeny: 6200, items: [{ itemId: 504, quantity: 10 }, { itemId: 720, quantity: 4 }, { itemId: 985, quantity: 1 }] },
    insane: { zeny: 14500, items: [{ itemId: 504, quantity: 14 }, { itemId: 720, quantity: 6 }, { itemId: 603, quantity: 2 }] },
  },
  iz_dun02: {
    easy: { zeny: 1300, items: [{ itemId: 503, quantity: 8 }, { itemId: 720, quantity: 2 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 3500, items: [{ itemId: 504, quantity: 8 }, { itemId: 720, quantity: 4 }, { itemId: 656, quantity: 3 }] },
    hard: { zeny: 7800, items: [{ itemId: 504, quantity: 12 }, { itemId: 720, quantity: 5 }, { itemId: 984, quantity: 2 }] },
    insane: { zeny: 18000, items: [{ itemId: 603, quantity: 2 }, { itemId: 720, quantity: 8 }, { itemId: 984, quantity: 2 }, { itemId: 985, quantity: 2 }] },
  },
  iz_dun03: {
    easy: { zeny: 1650, items: [{ itemId: 504, quantity: 6 }, { itemId: 720, quantity: 3 }, { itemId: 656, quantity: 2 }] },
    medium: { zeny: 4400, items: [{ itemId: 504, quantity: 10 }, { itemId: 720, quantity: 5 }, { itemId: 657, quantity: 2 }] },
    hard: { zeny: 9800, items: [{ itemId: 608, quantity: 2 }, { itemId: 720, quantity: 6 }, { itemId: 984, quantity: 2 }, { itemId: 985, quantity: 2 }] },
    insane: { zeny: 22500, items: [{ itemId: 617, quantity: 1 }, { itemId: 720, quantity: 10 }, { itemId: 984, quantity: 3 }, { itemId: 985, quantity: 3 }] },
  },
  iz_dun04: {
    easy: { zeny: 2100, items: [{ itemId: 504, quantity: 8 }, { itemId: 720, quantity: 4 }, { itemId: 656, quantity: 3 }] },
    medium: { zeny: 5600, items: [{ itemId: 504, quantity: 12 }, { itemId: 720, quantity: 6 }, { itemId: 657, quantity: 3 }] },
    hard: { zeny: 12500, items: [{ itemId: 608, quantity: 3 }, { itemId: 720, quantity: 8 }, { itemId: 984, quantity: 3 }, { itemId: 985, quantity: 2 }] },
    insane: { zeny: 28000, items: [{ itemId: 617, quantity: 1 }, { itemId: 607, quantity: 3 }, { itemId: 720, quantity: 12 }, { itemId: 984, quantity: 4 }] },
  },
};

// Balanced classic equipment, cosmetic headgears/skins, and non-OP cards for Hard & Insane mastery rewards
const MASTERY_HARD_EQUIP_LOW: number[] = [
  2211, 2220, 2226, 2262, 2270, 2269, 2218, 2212, 2275, 2298, 2306, 2402, 2502, 2102, 1105, 1205, 1705, 1605, 1302,
];
const MASTERY_HARD_EQUIP_MID: number[] = [
  2207, 2209, 2221, 2232, 2263, 2268, 2291, 2297, 5015, 5010, 5118, 2310, 2313, 2321, 2404, 2504, 2104, 1108, 1208, 1708, 1608, 1511,
];
const MASTERY_HARD_EQUIP_HIGH: number[] = [
  2228, 2244, 2245, 2248, 2259, 2272, 2288, 2289, 5037, 5087, 5088, 5089, 5113, 2315, 2317, 2406, 2506, 2106, 1117, 1220, 1714, 1611,
];

const MASTERY_INSANE_HEADGEARS: number[] = [
  2213, // Kitty Band
  2214, // Bunny Band
  2236, // Santa's Hat
  2264, // Munak Hat
  2280, // Sakkat
  2285, // Apple of Archer
  5058, // Drooping Cat
  5035, // Poring Hat
  2206, // Wedding Veil
  2207, // Fancy Flower
  2244, // Big Ribbon
  2245, // Sweet Gent
  2248, // Western Grace
  2259, // Mini Propeller
  2263, // Zorro Masque
  2268, // Pipe
  2272, // Stop Post
  2288, // Mr. Scream
  2289, // Poo Poo Hat
  2291, // Masquerade
  2297, // Goblin Mask
  2299, // Orc Helm
  5010, // Indian Fillet
  5015, // Egg Shell
  5037, // Nut Shell
  5087, // Poker Face
  5088, // Surprised Mask
  5089, // Annoyed Mask
  5113, // Angry Snarl
  5118, // Puppy Headband
];

// Exclude MVP / Mini-boss / overpowered game-breaking cards from guaranteed mastery rewards
const EXCLUDED_MASTERY_CARDS = new Set<number>([
  4128, // Golden Thief Bug
  4047, // Ghostring
  4054, // Angeling
  4174, // Deviling
  4143, // Orc Hero
  4135, // Orc Lord
  4121, // Phreeoni
  4123, // Eddga
  4132, // Mistress
  4077, // Phen
  4105, // Marc
  4210, // Mastering
  4211, // Vocal
  4207, // Eclipse
  4179, // Dragon Fly
  4183, // Vagabond Wolf
  4306, // Toad
  4155, // Goblin Leader
  4291, // Kobold Leader
]);

const BALANCED_FALLBACK_CARDS_LOW: number[] = [
  4001, 4002, 4004, 4006, 4008, 4010, 4011, 4012, 4014, 4016, 4019, 4021, 4022, 4023, 4024, 4033,
];
const BALANCED_FALLBACK_CARDS_MID: number[] = [
  4003, 4005, 4007, 4013, 4026, 4027, 4028, 4029, 4030, 4031, 4032, 4034, 4036, 4037, 4039, 4041, 4042, 4046, 4050, 4052, 4068,
];
const BALANCED_FALLBACK_CARDS_HIGH: number[] = [
  4035, 4045, 4056, 4057, 4059, 4060, 4062, 4064, 4065, 4066, 4067, 4069, 4070, 4071, 4072, 4074, 4075, 4078, 4079, 4081, 4082, 4084, 4085, 4087, 4091, 4096, 4101, 4114, 4117, 4120,
];

function hashMapId(mapId: string): number {
  let h = 2166136261;
  for (let i = 0; i < mapId.length; i++) {
    h ^= mapId.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getAverageMapMobLevel(mapId: string): number {
  const map = MAPS_DB[mapId];
  if (!map || map.spawns.length === 0) return 15;
  let sum = 0;
  let totalW = 0;
  for (const sp of map.spawns) {
    const mob = MONSTERS_DB[sp.mobId];
    if (!mob) continue;
    sum += mob.level * sp.weight;
    totalW += sp.weight;
  }
  return totalW > 0 ? Math.round(sum / totalW) : 15;
}

function pickBalancedMapCard(mapId: string, avgLv: number, hash: number): number {
  const map = MAPS_DB[mapId];
  if (map) {
    const mapCards: number[] = [];
    for (const sp of map.spawns) {
      const mob = MONSTERS_DB[sp.mobId];
      if (!mob) continue;
      for (const dr of mob.drops) {
        const it = ITEMS_DB[dr.itemId];
        if (
          it?.category === 'card' &&
          !EXCLUDED_MASTERY_CARDS.has(dr.itemId) &&
          !mapCards.includes(dr.itemId)
        ) {
          mapCards.push(dr.itemId);
        }
      }
    }
    if (mapCards.length > 0) {
      return mapCards[hash % mapCards.length];
    }
  }
  const pool =
    avgLv < 22
      ? BALANCED_FALLBACK_CARDS_LOW
      : avgLv < 48
        ? BALANCED_FALLBACK_CARDS_MID
        : BALANCED_FALLBACK_CARDS_HIGH;
  const validPool = pool.filter((id) => Boolean(ITEMS_DB[id]));
  return validPool[hash % validPool.length] ?? 4001;
}

// Prestigious one-time Inferno Stage 1 challenge rewards (authentic Pre-Renewal gear, skins, ores & boxes)
const INFERNO1_GEAR_LOW: number[] = [
  2607, // Clip [1]
  2104, // Buckler [1]
  2311, // Mink Coat [1]
  2602, // Earring
  2213, // Kitty Band
  2214, // Bunny Band
  2280, // Sakkat
  2236, // Santa's Hat
];
const INFERNO1_GEAR_MID: number[] = [
  2285, // Apple of Archer
  5058, // Drooping Cat
  2264, // Munak Hat
  2607, // Clip [1]
  2106, // Shield [1]
  2107, // Mirror Shield
  2335, // Thief Clothes
  2330, // Tights
  2508, // Ragamuffin Manteau
  5090, // Goblin Leader Mask
];
const INFERNO1_GEAR_HIGH: number[] = [
  2254, // Angel Wing
  2255, // Evil Wing
  5007, // Grand Circlet
  2621, // Ring [1]
  2111, // Sacred Mission
  2317, // Full Plate [1]
  2106, // Shield [1]
  2285, // Apple of Archer
  5058, // Drooping Cat
];

export function getMapMasteryReward(
  mapId: string,
  difficulty: MapDifficulty
): MapMasteryReward {
  const avgLv = getAverageMapMobLevel(mapId);
  const h = hashMapId(mapId);
  const curated = MAP_MASTERY_REWARDS[mapId]?.[difficulty];

  if (difficulty === 'inferno1' || difficulty === 'inferno2') {
    const isStage2 = difficulty === 'inferno2';
    const tierScale = Math.max(1, Math.min(4.8, 0.8 + avgLv / 22));
    const zeny = Math.round(((isStage2 ? 27500 : 16500) * tierScale) / 500) * 500;
    // Pick a map-native card (offset hash so Stage 1 & Stage 2 grant distinct cards when possible)
    const cardPick = pickBalancedMapCard(mapId, avgLv, h + (isStage2 ? 2 : 1));
    const rawGearPool =
      avgLv < 22
        ? isStage2
          ? INFERNO1_GEAR_MID
          : INFERNO1_GEAR_LOW
        : avgLv < 48
          ? isStage2
            ? INFERNO1_GEAR_HIGH
            : INFERNO1_GEAR_MID
          : INFERNO1_GEAR_HIGH;
    const gearPool = rawGearPool.filter((id) => Boolean(ITEMS_DB[id]));
    const gearPick = gearPool[(h + (isStage2 ? 11 : 5)) % gearPool.length];

    const items: MapMasteryReward['items'] = [];
    if (gearPick && ITEMS_DB[gearPick]) {
      items.push({ itemId: gearPick, quantity: 1 });
    }
    if (cardPick && ITEMS_DB[cardPick]) {
      items.push({ itemId: cardPick, quantity: 1 });
    }

    if (isStage2) {
      if (avgLv < 22) {
        items.push(
          { itemId: 617, quantity: 1 }, // Old Violet Box
          { itemId: 984, quantity: 4 }, // Oridecon
          { itemId: 985, quantity: 4 }, // Elunium
          { itemId: 608, quantity: 5 } // Yggdrasil Seed
        );
      } else if (avgLv < 48) {
        items.push(
          { itemId: 617, quantity: 2 }, // Old Violet Box
          { itemId: 984, quantity: 5 }, // Oridecon
          { itemId: 985, quantity: 5 }, // Elunium
          { itemId: 607, quantity: 5 } // Yggdrasil Berry
        );
      } else {
        items.push(
          { itemId: 617, quantity: 3 }, // Old Violet Box
          { itemId: 984, quantity: 7 }, // Oridecon
          { itemId: 985, quantity: 7 }, // Elunium
          { itemId: 607, quantity: 8 } // Yggdrasil Berry
        );
      }
    } else if (avgLv < 22) {
      items.push(
        { itemId: 603, quantity: 2 }, // Old Blue Box
        { itemId: 984, quantity: 2 }, // Oridecon
        { itemId: 985, quantity: 2 } // Elunium
      );
    } else if (avgLv < 48) {
      items.push(
        { itemId: 617, quantity: 1 }, // Old Violet Box
        { itemId: 984, quantity: 3 }, // Oridecon
        { itemId: 985, quantity: 3 }, // Elunium
        { itemId: 608, quantity: 4 } // Yggdrasil Seed
      );
    } else {
      items.push(
        { itemId: 617, quantity: 2 }, // Old Violet Box
        { itemId: 984, quantity: 4 }, // Oridecon
        { itemId: 985, quantity: 4 }, // Elunium
        { itemId: 607, quantity: 4 } // Yggdrasil Berry
      );
    }
    return { zeny, items };
  }

  if (curated) {
    const items = curated.items.map((it) => ({ ...it }));
    if (difficulty === 'hard') {
      const hasEquip = items.some((it) => ITEMS_DB[it.itemId]?.category === 'equip');
      if (!hasEquip) {
        const pool =
          avgLv < 22
            ? MASTERY_HARD_EQUIP_LOW
            : avgLv < 45
              ? MASTERY_HARD_EQUIP_MID
              : MASTERY_HARD_EQUIP_HIGH;
        const pick = pool[h % pool.length];
        if (ITEMS_DB[pick]) items.unshift({ itemId: pick, quantity: 1 });
      }
    } else if (difficulty === 'insane') {
      // Preserve explicit custom-curated Insane rewards (e.g., prt_fild08 Poring Card + Poring Hat, prt_fild05 Fabre Card)
      const hasCard = items.some((it) => ITEMS_DB[it.itemId]?.category === 'card');
      const hasHeadgear = items.some((it) => {
        const slot = ITEMS_DB[it.itemId]?.equipSlot;
        return slot === 'headTop' || slot === 'headMid' || slot === 'headLow';
      });
      if (!hasCard && !hasHeadgear) {
        const hatPool = MASTERY_INSANE_HEADGEARS.filter((id) => Boolean(ITEMS_DB[id]));
        const hatPick = hatPool[(h + 7) % hatPool.length];
        const cardPick = pickBalancedMapCard(mapId, avgLv, h);
        // Alternate/combine cosmetic headgear + balanced card so Insane feels truly worth conquering!
        if (h % 3 === 0) {
          if (hatPick) items.unshift({ itemId: hatPick, quantity: 1 });
          if (cardPick) items.unshift({ itemId: cardPick, quantity: 1 });
        } else if (h % 2 === 0) {
          if (hatPick) items.unshift({ itemId: hatPick, quantity: 1 });
        } else {
          if (cardPick) items.unshift({ itemId: cardPick, quantity: 1 });
        }
      }
    }
    return { zeny: curated.zeny, items };
  }

  // Dynamic tier-scaled rewards for all additional Episode <= 11 maps!
  const tierScale = Math.max(1, Math.min(4.5, 0.75 + avgLv / 24));
  if (difficulty === 'easy') {
    return {
      zeny: Math.round((550 * tierScale) / 50) * 50,
      items: [
        { itemId: avgLv >= 45 ? 504 : avgLv >= 25 ? 503 : 502, quantity: 6 },
        { itemId: avgLv >= 40 ? 656 : 645, quantity: 2 },
      ],
    };
  }
  if (difficulty === 'medium') {
    const equipPool =
      avgLv < 25 ? MASTERY_HARD_EQUIP_LOW : avgLv < 50 ? MASTERY_HARD_EQUIP_MID : MASTERY_HARD_EQUIP_HIGH;
    const medEquip = equipPool[(h + 3) % equipPool.length];
    return {
      zeny: Math.round((1500 * tierScale) / 100) * 100,
      items: [
        { itemId: avgLv >= 35 ? 504 : 503, quantity: 8 },
        { itemId: avgLv >= 55 ? 657 : 656, quantity: 2 },
        ...(ITEMS_DB[medEquip] ? [{ itemId: medEquip, quantity: 1 }] : []),
      ],
    };
  }
  if (difficulty === 'hard') {
    const equipPool =
      avgLv < 22 ? MASTERY_HARD_EQUIP_LOW : avgLv < 48 ? MASTERY_HARD_EQUIP_MID : MASTERY_HARD_EQUIP_HIGH;
    const hardEquip = equipPool[h % equipPool.length];
    return {
      zeny: Math.round((3400 * tierScale) / 100) * 100,
      items: [
        ...(ITEMS_DB[hardEquip] ? [{ itemId: hardEquip, quantity: 1 }] : []),
        { itemId: 504, quantity: 10 },
        { itemId: 505, quantity: 3 },
        { itemId: avgLv >= 45 ? 985 : 757, quantity: avgLv >= 45 ? 1 : 2 },
      ],
    };
  }
  // Insane: balanced card + classic cosmetic headgear skin + high-tier consumables/ores
  const hatPool = MASTERY_INSANE_HEADGEARS.filter((id) => Boolean(ITEMS_DB[id]));
  const hatPick = hatPool[(h + 11) % hatPool.length];
  const cardPick = pickBalancedMapCard(mapId, avgLv, h);
  return {
    zeny: Math.round((8200 * tierScale) / 100) * 100,
    items: [
      ...(cardPick ? [{ itemId: cardPick, quantity: 1 }] : []),
      ...(hatPick ? [{ itemId: hatPick, quantity: 1 }] : []),
      { itemId: 504, quantity: 12 },
      { itemId: avgLv >= 55 ? 984 : 603, quantity: avgLv >= 55 ? 2 : 1 },
    ],
  };
}

// ==================== WORLD MAP ROUTING, UNLOCK COST, TRAVEL TIME & OFFICIAL BGM MAPPING ====================

let cachedMapUnlockCosts: Map<string, number> | null = null;

/**
 * Returns the Exploration Points cost required to unlock any map directly
 * (no adjacency requirement). Uses the lowest positive cost defined on any
 * incoming map connection in MAPS_DB, falling back to a level-scaled cost.
 */
export function getMapUnlockCost(mapId: string): number {
  if (mapId === 'prt_fild08') return 0;
  const target = MAPS_DB[mapId];
  if (!target) return 0;

  if (!cachedMapUnlockCosts) {
    const costMap = new Map<string, number>();
    for (const map of Object.values(MAPS_DB)) {
      for (const adj of map.adjacentMaps) {
        if (adj.explorationCost > 0) {
          const prev = costMap.get(adj.id);
          if (prev === undefined || adj.explorationCost < prev) {
            costMap.set(adj.id, adj.explorationCost);
          }
        }
      }
    }
    cachedMapUnlockCosts = costMap;
  }

  const fromGraph = cachedMapUnlockCosts.get(mapId);
  if (fromGraph !== undefined) return Math.min(MAX_MAP_EXPLORATION_COST, fromGraph);

  if (target.isTown) return 40;
  let totalW = 0;
  let sumLv = 0;
  for (const sp of target.spawns) {
    const mob = MONSTERS_DB[sp.mobId];
    if (!mob || sp.weight <= 0) continue;
    totalW += sp.weight;
    sumLv += mob.level * sp.weight;
  }
  const avgLv = totalW > 0 ? sumLv / totalW : 10;
  return Math.min(
    MAX_MAP_EXPLORATION_COST,
    Math.max(40, Math.round((avgLv * 3 + 30) / 5) * 5)
  );
}

/**
 * Shortest path (BFS) between any two playable maps in MAPS_DB.
 * Returns an ordered array of map IDs [fromMapId, ..., toMapId].
 */
export function findMapRoute(fromMapId: string, toMapId: string): string[] {
  if (fromMapId === toMapId) return [fromMapId];
  const adj = new Map<string, Set<string>>();
  for (const map of Object.values(MAPS_DB)) {
    if (!adj.has(map.id)) adj.set(map.id, new Set());
    for (const neighbor of map.adjacentMaps) {
      if (!MAPS_DB[neighbor.id]) continue;
      adj.get(map.id)!.add(neighbor.id);
      if (!adj.has(neighbor.id)) adj.set(neighbor.id, new Set());
      adj.get(neighbor.id)!.add(map.id);
    }
  }
  const visited = new Set<string>([fromMapId]);
  const queue: string[][] = [[fromMapId]];
  while (queue.length > 0) {
    const path = queue.shift()!;
    const last = path[path.length - 1];
    const neighbors = adj.get(last);
    if (!neighbors) continue;
    for (const next of neighbors) {
      if (next === toMapId) return [...path, next];
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return [fromMapId, toMapId];
}

/**
 * Distance-scaled travel time range in seconds:
 * - 1 hop (adjacent): 3s – 5s
 * - 2 hops: 4s – 8s
 * - 3 hops: 6s – 12s
 * - N hops (N >= 2): 2*N – 4*N seconds
 */
export function getTravelDurationRangeSec(hops: number): { min: number; max: number } {
  const safeHops = Math.max(1, Math.floor(hops));
  if (safeHops === 1) return { min: 3, max: 5 };
  return { min: safeHops * 2, max: safeHops * 4 };
}

export type BgmTrackId =
  | 'title'
  | 'prontera'
  | 'izlude'
  | 'geffen'
  | 'morocc'
  | 'payon'
  | 'streamside'
  | 'forest'
  | 'mjolnir'
  | 'desert'
  | 'culvert'
  | 'battle'
  | 'boss';

export function getMapBgmTrack(mapId: string): BgmTrackId {
  if (mapId === 'prontera' || mapId === 'aldebaran' || mapId === 'yuno' || mapId === 'lighthalzen' || mapId === 'rachel') return 'prontera';
  if (mapId === 'izlude' || mapId === 'izlu2dun' || mapId === 'alberta' || mapId === 'alb2trea' || mapId === 'jawaii' || mapId === 'comodo' || mapId === 'hugel') return 'izlude';
  if (mapId === 'geffen' || mapId === 'einbroch' || mapId === 'einbech' || mapId === 'xmas') return 'geffen';
  if (mapId === 'morocc' || mapId === 'veins' || mapId === 'niflheim') return 'morocc';
  if (mapId === 'payon' || mapId === 'pay_arche' || mapId === 'amatsu' || mapId === 'gonryun' || mapId === 'louyang' || mapId === 'ayothaya' || mapId === 'umbala') return 'payon';
  if (mapId.startsWith('moc_fild') || mapId === 'moc_ruins' || mapId.startsWith('ra_fild') || mapId.startsWith('ve_fild')) return 'desert';
  if (mapId.startsWith('mjolnir_') || mapId.startsWith('yuno_fild') || mapId.startsWith('ein_fild') || mapId.startsWith('lhz_fild') || mapId.startsWith('hu_fild') || mapId.startsWith('odin_tem')) return 'mjolnir';
  if (
    MAPS_DB[mapId]?.isDungeon ||
    mapId.startsWith('prt_sewb') ||
    mapId.startsWith('orcsdun') ||
    mapId.startsWith('iz_dun') ||
    mapId === 'glast_01' ||
    mapId === 'nameless_n'
  ) {
    return 'culvert';
  }
  if (
    mapId.startsWith('pay_fild') ||
    mapId.startsWith('gef_fild') ||
    mapId.startsWith('um_fild') ||
    mapId.startsWith('cmd_fild') ||
    mapId.startsWith('nif_fild') ||
    mapId.startsWith('ama_') ||
    mapId.startsWith('gon_') ||
    mapId.startsWith('lou_') ||
    mapId.startsWith('ayo_') ||
    mapId.startsWith('tur_dun') ||
    mapId.startsWith('xmas_') ||
    mapId === 'prt_fild01' ||
    mapId === 'prt_fild02' ||
    mapId === 'prt_fild04' ||
    mapId === 'prt_fild05'
  ) {
    return 'forest';
  }
  return 'streamside';
}

// ==================== OLD BLUE BOX (603) & OLD VIOLET BOX (617) ====================
// Authentic Pre-Renewal Ragnarok Online (rAthena item_bluebox / item_violetbox) rate tables

export type MysteryBoxRarity = 'common' | 'uncommon' | 'rare' | 'treasure';

export interface MysteryBoxRollResult {
  boxId: number;
  itemId: number;
  quantity: number;
  rarity: MysteryBoxRarity;
}

export function isMysteryBoxItem(itemId: number): boolean {
  return itemId === 603 || itemId === 617 || itemId === 616;
}

const OBB_POOLS: Record<MysteryBoxRarity, { weight: number; items: number[] }> = {
  // ~52%: classic potions, herbs, wings, gems, arrows, rough ores
  common: {
    weight: 52,
    items: [
      501, 502, 503, 504, 505, 506, 507, 508, 509, 510, 511, 512, 514, 517, 518, 519, 520, 521,
      523, 525, 601, 602, 611, 645, 715, 716, 717, 720, 756, 757, 998, 999, 1002, 1003, 1750, 1751,
      1752, 1770,
    ],
  },
  // ~28%: better consumables, pearls/diamonds, standard early/mid gear
  uncommon: {
    weight: 28,
    items: [
      522, 526, 606, 656, 722, 730, 990, 991, 1000, 1101, 1104, 1107, 1116, 1201, 1204, 1207, 1210,
      1213, 1216, 1301, 1402, 1501, 1504, 1601, 1604, 1701, 1704, 1710, 1801, 1901, 1950, 2101,
      2103, 2208, 2211, 2212, 2220, 2226, 2301, 2303, 2307, 2309, 2312, 2328, 2401, 2403, 2501,
      2503,
    ],
  },
  // ~15%: Oridecon/Elunium, Yggdrasil Seed, Berserk Potion, slotted/2nd-class equipment
  rare: {
    weight: 15,
    items: [
      608, 657, 748, 969, 984, 985, 1108, 1117, 1120, 1151, 1154, 1157, 1160, 1208, 1219, 1220,
      1222, 1251, 1253, 1304, 1355, 1407, 1408, 1451, 1455, 1510, 1550, 1607, 1610, 1707, 1713,
      1714, 1803, 1905, 1954, 2102, 2104, 2105, 2209, 2221, 2228, 2232, 2262, 2268, 2269, 2270,
      2275, 2304, 2311, 2315, 2321, 2330, 2332, 2335, 2404, 2405, 2505, 2602, 2607,
    ],
  },
  // ~5%: rare headgears, elite weapons/shields, Yggdrasil Berry, Old Violet Box
  treasure: {
    weight: 5,
    items: [
      607, 617, 1133, 1163, 1223, 1226, 1257, 1258, 1360, 1363, 1410, 1517, 1551, 1611, 1613, 1616,
      1718, 1807, 2106, 2107, 2111, 2213, 2214, 2235, 2254, 2255, 2289, 2299, 2316, 2317, 2508,
      2521, 2621, 5007, 5090,
    ],
  },
};

const OPB_POOLS: Record<Exclude<MysteryBoxRarity, 'common'>, { weight: number; items: number[] }> = {
  // ~34%: solid classic gear, Oridecon/Elunium, Mastela/Royal Jelly/Awakening (no junk!)
  uncommon: {
    weight: 34,
    items: [
      522, 526, 656, 984, 985, 1108, 1117, 1151, 1154, 1160, 1208, 1217, 1219, 1251, 1304, 1355,
      1407, 1451, 1508, 1511, 1550, 1605, 1607, 1705, 1707, 1711, 1803, 1905, 1954, 2102, 2104,
      2105, 2206, 2207, 2209, 2221, 2228, 2232, 2244, 2245, 2248, 2263, 2268, 2291, 2311, 2315,
      2321, 2329, 2330, 2332, 2404, 2405, 2505, 2602,
    ],
  },
  // ~46%: 2nd-class weapons, slotted armors/shields, Clip [1], Yggdrasil Seed, iconic headgears
  rare: {
    weight: 46,
    items: [
      608, 657, 969, 1120, 1147, 1148, 1157, 1163, 1220, 1222, 1226, 1253, 1257, 1258, 1360, 1408,
      1410, 1455, 1517, 1520, 1551, 1610, 1611, 1616, 1713, 1714, 1718, 1807, 2106, 2107, 2213,
      2214, 2259, 2272, 2288, 2289, 2297, 2299, 2316, 2335, 2338, 2508, 2607, 5010, 5087, 5088,
      5089, 5113, 5118,
    ],
  },
  // ~20%: elite OPB jackpots (Angel/Evil Wing, Crown, Grand Circlet, Ring [1], Full Plate [1], rare weapons, Yggdrasil Berry)
  treasure: {
    weight: 20,
    items: [
      603, 607, 1133, 1223, 1236, 1363, 1371, 1613, 2111, 2235, 2254, 2255, 2317, 2521, 2621, 5007,
      5090,
    ],
  },
};

let cachedOcaPools: Record<MysteryBoxRarity, number[]> | null = null;

function getOldCardAlbumPools(): Record<MysteryBoxRarity, number[]> {
  if (cachedOcaPools) return cachedOcaPools;
  const pools: Record<MysteryBoxRarity, number[]> = {
    common: [],
    uncommon: [],
    rare: [],
    treasure: [],
  };

  // Determine each card's highest-level/boss source monster to sort into authentic rarity tiers
  const cardSourceInfo = new Map<number, { maxLv: number; isMvp: boolean; isMini: boolean }>();
  for (const mob of Object.values(MONSTERS_DB)) {
    const isMvp = mob.behavior.includes('MVP Boss');
    const isMini = !isMvp && isEliteOrMvpMonster(mob);
    for (const drop of mob.drops) {
      if (ITEMS_DB[drop.itemId]?.category !== 'card') continue;
      const cur = cardSourceInfo.get(drop.itemId);
      if (!cur) {
        cardSourceInfo.set(drop.itemId, { maxLv: mob.level, isMvp, isMini });
      } else {
        if (mob.level > cur.maxLv) cur.maxLv = mob.level;
        if (isMvp) cur.isMvp = true;
        if (isMini) cur.isMini = true;
      }
    }
  }

  for (const item of Object.values(ITEMS_DB)) {
    if (item.category !== 'card') continue;
    const info = cardSourceInfo.get(item.id);
    if (info?.isMvp) {
      pools.treasure.push(item.id);
    } else if (info?.isMini || (info && info.maxLv >= 65)) {
      pools.rare.push(item.id);
    } else if (info && info.maxLv >= 35) {
      pools.uncommon.push(item.id);
    } else {
      pools.common.push(item.id);
    }
  }

  cachedOcaPools = pools;
  return pools;
}

export function rollMysteryBoxItem(boxId: number): MysteryBoxRollResult {
  if (boxId === 616) {
    const oca = getOldCardAlbumPools();
    const rawOcaTiers: { rarity: MysteryBoxRarity; weight: number; items: number[] }[] = [
      { rarity: 'common', weight: 42, items: oca.common },
      { rarity: 'uncommon', weight: 35, items: oca.uncommon },
      { rarity: 'rare', weight: 18, items: oca.rare },
      { rarity: 'treasure', weight: 5, items: oca.treasure },
    ];
    const ocaTiers = rawOcaTiers.filter((t) => t.items.length > 0);
    const totalWeight = ocaTiers.reduce((acc, t) => acc + t.weight, 0);
    let r = Math.random() * totalWeight;
    let chosen = ocaTiers[0];
    for (const tier of ocaTiers) {
      r -= tier.weight;
      if (r <= 0) {
        chosen = tier;
        break;
      }
    }
    const itemId =
      chosen && chosen.items.length > 0
        ? chosen.items[Math.floor(Math.random() * chosen.items.length)]
        : 4001;
    return {
      boxId,
      itemId,
      quantity: 1,
      rarity: chosen?.rarity ?? 'common',
    };
  }

  const isViolet = boxId === 617;
  const tierEntries: { rarity: MysteryBoxRarity; weight: number; items: number[] }[] = isViolet
    ? [
        { rarity: 'uncommon', ...OPB_POOLS.uncommon },
        { rarity: 'rare', ...OPB_POOLS.rare },
        { rarity: 'treasure', ...OPB_POOLS.treasure },
      ]
    : [
        { rarity: 'common', ...OBB_POOLS.common },
        { rarity: 'uncommon', ...OBB_POOLS.uncommon },
        { rarity: 'rare', ...OBB_POOLS.rare },
        { rarity: 'treasure', ...OBB_POOLS.treasure },
      ];

  const totalWeight = tierEntries.reduce((acc, t) => acc + t.weight, 0);
  let r = Math.random() * totalWeight;
  let chosen = tierEntries[0];
  for (const tier of tierEntries) {
    r -= tier.weight;
    if (r <= 0) {
      chosen = tier;
      break;
    }
  }

  const validItems = chosen.items.filter((id) => Boolean(ITEMS_DB[id]));
  const itemId =
    validItems.length > 0
      ? validItems[Math.floor(Math.random() * validItems.length)]
      : isViolet
        ? 984
        : 504;

  // Classic arrows from OBB grant a sensible bundle (100 arrows) instead of 1 single arrow
  const quantity = ITEMS_DB[itemId]?.equipSlot === 'ammo' ? 100 : 1;
  return {
    boxId,
    itemId,
    quantity,
    rarity: chosen.rarity,
  };
}


