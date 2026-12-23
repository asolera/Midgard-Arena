import { aggregateCharacterCardBonuses, cardsEqual, normalizeCardList } from './cards';
import {
  ITEMS_DB,
  MAX_PARTY_SLOTS,
  getBaseFirstJob,
  getBaseSecondJob,
} from './database';
import { canEquipItem, computeRpgDerivedStats, isTwoHandedWeapon } from './formulas';
import { AccountState, EquipSlot, InventoryEntry, PlayerCharacter } from './types';

interface EquipUnit {
  key: string;
  itemId: number;
  refine: number;
  cards: number[];
  quantity: number;
}

export interface AutoEquipResult {
  characters: PlayerCharacter[];
  inventory: InventoryEntry[];
  activeCount: number;
  changedCharCount: number;
  changedSlotCount: number;
}

const NON_AMMO_SLOTS: EquipSlot[] = [
  'weapon',
  'shield',
  'armor',
  'garment',
  'footgear',
  'headTop',
  'headMid',
  'headLow',
  'acc1',
  'acc2',
];

const SINGLE_ASSIGN_SLOTS: EquipSlot[] = [
  'armor',
  'garment',
  'footgear',
  'headTop',
  'headMid',
  'headLow',
  'acc1',
  'acc2',
];

function makeUnitKey(itemId: number, refine: number, cards: number[]): string {
  const ref = refine > 0 ? Math.floor(refine) : 0;
  const c = normalizeCardList(cards);
  return `${itemId}|${ref}|${c.join(',')}`;
}

function addToPool(pool: Map<string, EquipUnit>, itemId: number, refine: number, cards: number[], qty = 1): void {
  if (qty <= 0) return;
  const ref = refine > 0 ? Math.floor(refine) : 0;
  const normCards = normalizeCardList(cards);
  const key = makeUnitKey(itemId, ref, normCards);
  const existing = pool.get(key);
  if (existing) {
    existing.quantity += qty;
  } else {
    pool.set(key, { key, itemId, refine: ref, cards: normCards, quantity: qty });
  }
}

function takeFromPool(pool: Map<string, EquipUnit>, key: string): EquipUnit | null {
  const unit = pool.get(key);
  if (!unit || unit.quantity <= 0) return null;
  unit.quantity -= 1;
  if (unit.quantity <= 0) {
    pool.delete(key);
  }
  return unit;
}

function withSlotApplied(
  char: PlayerCharacter,
  slot: EquipSlot,
  unit: { itemId: number; refine: number; cards: number[] } | null
): PlayerCharacter {
  const nextEq = { ...char.equipment };
  const nextRef = { ...(char.equippedRefines ?? {}) };
  const nextCards = { ...(char.equippedCards ?? {}) };

  if (unit) {
    nextEq[slot] = unit.itemId;
    if (unit.refine > 0 && slot !== 'ammo') nextRef[slot] = unit.refine;
    else delete nextRef[slot];
    if (unit.cards.length > 0 && slot !== 'ammo') nextCards[slot] = [...unit.cards];
    else delete nextCards[slot];
  } else {
    delete nextEq[slot];
    delete nextRef[slot];
    delete nextCards[slot];
  }

  return {
    ...char,
    equipment: nextEq,
    equippedRefines: nextRef,
    equippedCards: nextCards,
  };
}

interface BuildProfile {
  physWeight: number;
  magicWeight: number;
  supportWeight: number;
  tankWeight: number;
  fleeWeight: number;
  critWeight: number;
  spWeight: number;
  prefersBow: boolean;
  prefersKatar: boolean;
  prefersDagger: boolean;
  prefers2HSword: boolean;
  prefers1HSword: boolean;
  prefersSpear: boolean;
  prefersShield: boolean;
  prefersRod: boolean;
  prefersAxeOrMace: boolean;
  prefersKnuckle: boolean;
}

function analyzeCharacterBuild(char: PlayerCharacter): BuildProfile {
  const baseFirst = getBaseFirstJob(char.job);
  const baseSecond = getBaseSecondJob(char.job);
  const mode = char.combatMode ?? 'active';
  const s = char.baseStats;
  const sk = char.skills;
  const totalStats = Math.max(1, s.str + s.agi + s.vit + s.int + s.dex + s.luk);

  const isMageLine = baseFirst === 'mage';
  const isAcoLine = baseFirst === 'acolyte';
  const isArcherLine = baseFirst === 'archer';
  const isThiefLine = baseFirst === 'thief';
  const isSwordLine = baseFirst === 'swordman';
  const isMerchLine = baseFirst === 'merchant';
  const isMonk = baseSecond === 'monk';
  const isPriest = baseSecond === 'priest';
  const isAssassin = baseSecond === 'assassin';
  const isRogue = baseSecond === 'rogue';
  const isCrusader = baseSecond === 'crusader';
  const isKnight = baseSecond === 'knight';
  const isAlchemist = baseSecond === 'alchemist';
  const isBlacksmith = baseSecond === 'blacksmith';
  const isSage = baseSecond === 'sage';

  const magicSkillPts =
    (sk.mg_firebolt ?? 0) +
    (sk.mg_coldbolt ?? 0) +
    (sk.mg_lightning ?? 0) +
    (sk.mg_soulstrike ?? 0) +
    (sk.mg_napalm ?? 0) +
    (sk.wz_stormgust ?? 0) +
    (sk.wz_lov ?? 0) +
    (sk.wz_meteor ?? 0) +
    (sk.wz_jupitel ?? 0) +
    (sk.hw_amp ?? 0) +
    (sk.hw_napalm ?? 0) +
    (sk.pr_magnus ?? 0) +
    (sk.pr_turnundead ?? 0) +
    (sk.cr_grandcross ?? 0);

  const healSupportSkillPts =
    (sk.al_heal ?? 0) +
    (sk.al_blessing ?? 0) +
    (sk.al_incagi ?? 0) +
    (sk.pr_sanctuary ?? 0) +
    (sk.pr_kyrie ?? 0) +
    (sk.pr_magnificat ?? 0) +
    (sk.hp_assumptio ?? 0) +
    (sk.hp_meditatio ?? 0);

  let physWeight = 1.0;
  let magicWeight = 0.0;
  let supportWeight = 0.0;

  if (isMageLine) {
    if (isSage && mode === 'active' && s.str > s.int + 12) {
      // Battle Sage hybrid
      physWeight = 0.85;
      magicWeight = 0.65;
    } else {
      physWeight = 0.1;
      magicWeight = 1.15;
    }
  } else if (isAcoLine) {
    if (isMonk) {
      physWeight = 1.05;
      magicWeight = mode === 'magic' ? 0.45 : 0.15;
      supportWeight = mode === 'support' ? 0.55 : 0.15;
    } else if (mode === 'active' && s.str > s.int + 10 && healSupportSkillPts < 12) {
      // Battle Acolyte / Battle Priest
      physWeight = 0.95;
      magicWeight = 0.35;
      supportWeight = 0.3;
    } else {
      // Healer / Support / ME Priest
      physWeight = 0.15;
      magicWeight = isPriest && magicSkillPts >= 5 ? 1.1 : 0.85;
      supportWeight = 1.0;
    }
  } else if (isAlchemist) {
    physWeight = mode === 'magic' ? 0.65 : 0.95;
    magicWeight = s.int >= 25 || mode === 'magic' || (sk.cr_acid ?? 0) > 0 ? 0.6 : 0.2;
    supportWeight = mode === 'support' ? 0.5 : 0.15;
  } else if (isCrusader && (mode === 'magic' || (sk.cr_grandcross ?? 0) >= 4 || s.int > s.str + 10)) {
    physWeight = 0.75;
    magicWeight = 0.65;
    supportWeight = 0.45;
  } else {
    physWeight = mode === 'support' ? 0.65 : 1.05;
    magicWeight = mode === 'magic' ? 0.45 : 0.0;
    supportWeight = mode === 'support' ? 0.75 : 0.0;
  }

  const vitRatio = s.vit / totalStats;
  const agiRatio = s.agi / totalStats;
  const lukRatio = s.luk / totalStats;

  const shieldSkillLv =
    (sk.cr_autogd ?? 0) + (sk.cr_shield ?? 0) + (sk.cr_reflect ?? 0) + (sk.pa_devotion ?? 0);
  const twoHandSkillLv = (sk.sm_twohand ?? 0) + (sk.kn_twohand ?? 0);
  const oneHandSwordLv = (sk.sm_sword ?? 0) + (sk.rg_sword ?? 0);
  const spearSkillLv =
    (sk.kn_spear ?? 0) + (sk.kn_pierce ?? 0) + (sk.kn_brandish ?? 0) + (sk.lk_spiral ?? 0);
  const katarSkillLv = (sk.as_katar ?? 0) + (sk.ax_advkatar ?? 0) + (sk.as_sonic ?? 0);
  const daggerSkillLv = (sk.tf_double ?? 0) + (sk.rg_backstab ?? 0);

  const tankWeight =
    Math.min(1.2, vitRatio * 2.2) +
    (isCrusader ? 0.45 : isKnight || isSwordLine ? 0.25 : 0) +
    (shieldSkillLv > 0 ? 0.35 : 0) +
    (mode === 'support' ? 0.25 : 0);

  const fleeWeight =
    Math.min(1.2, agiRatio * 2.4) +
    (isThiefLine || isArcherLine || isMonk ? 0.25 : 0);

  const critWeight =
    Math.min(1.2, lukRatio * 2.8) +
    (isAssassin && katarSkillLv > 0 ? 0.45 : 0) +
    (s.luk >= 25 ? 0.25 : 0);

  const spWeight =
    0.08 +
    magicWeight * 0.14 +
    supportWeight * 0.14 +
    (isMonk && (sk.mo_asura ?? 0) > 0 ? 0.18 : 0) +
    (isArcherLine ? 0.04 : 0);

  return {
    physWeight,
    magicWeight,
    supportWeight,
    tankWeight,
    fleeWeight,
    critWeight,
    spWeight,
    prefersBow: isArcherLine,
    prefersKatar: isAssassin && (katarSkillLv > 0 || s.luk >= 20),
    prefersDagger: (isThiefLine && !isAssassin) || (isRogue && daggerSkillLv > 0) || (isAssassin && katarSkillLv === 0 && (sk.tf_double ?? 0) >= 5),
    prefers2HSword: isSwordLine && twoHandSkillLv >= 3 && twoHandSkillLv >= oneHandSwordLv && shieldSkillLv === 0,
    prefers1HSword: (isSwordLine && oneHandSwordLv > twoHandSkillLv) || (isRogue && (sk.rg_sword ?? 0) > 0),
    prefersSpear: isSwordLine && spearSkillLv >= 3,
    prefersShield: shieldSkillLv > 0 || (isCrusader && !twoHandSkillLv) || magicWeight >= 0.8 || supportWeight >= 0.7,
    prefersRod: magicWeight >= 0.75 || supportWeight >= 0.75,
    prefersAxeOrMace: isBlacksmith || (isMerchLine && !isAlchemist) || (isAcoLine && !isMonk && physWeight >= 0.8),
    prefersKnuckle: isMonk,
  };
}

function isSpearItem(itemId: number): boolean {
  return itemId >= 1400 && itemId < 1500;
}

function evaluateCharacterPower(char: PlayerCharacter, profile: BuildProfile): number {
  const d = computeRpgDerivedStats(char);
  const cb = aggregateCharacterCardBonuses(char);

  // Average card offensive % multiplier across races/elements/sizes
  const offBonuses = [
    ...Object.values(cb.dmgVsRace),
    ...Object.values(cb.dmgVsElement),
    ...Object.values(cb.dmgVsSize),
  ].filter((v): v is number => typeof v === 'number' && v !== 0);
  const avgOffCardPct =
    offBonuses.length > 0 ? offBonuses.reduce((a, b) => a + b, 0) / Math.max(3, offBonuses.length) : 0;

  const defBonuses = [
    ...Object.values(cb.resistRace),
    ...Object.values(cb.resistElement),
    ...Object.values(cb.resistSize),
  ].filter((v): v is number => typeof v === 'number' && v !== 0);
  const avgDefCardPct =
    defBonuses.length > 0 ? defBonuses.reduce((a, b) => a + b, 0) / Math.max(3, defBonuses.length) : 0;

  // 1. Physical DPS power
  const avgHit = d.statusAtk + (d.weaponAtkMin + d.weaponAtkMax) * 0.5;
  const hitsPerSec = 50 / Math.max(10, 200 - d.aspd);
  const critMult = 1 + (d.crit / 100) * (0.45 + cb.critDmgPct / 100);
  const doubleAtkFactor =
    d.weaponType === 'dagger' && !isTwoHandedWeapon(char.equipment.weapon) && (char.skills.tf_double ?? 0) > 0
      ? 1 + Math.min(0.5, (char.skills.tf_double ?? 0) * 0.05) * 0.75
      : 1;
  const physScore =
    (avgHit * Math.pow(hitsPerSec, 0.52) * critMult * doubleAtkFactor * (1 + avgOffCardPct / 120) +
      d.hit * 0.75 +
      d.crit * (1.1 + profile.critWeight * 2.2) +
      cb.drainHpChance * cb.drainHpPct * 12) *
    profile.physWeight;

  // 2. Magic & Healing power
  const avgMatk = (d.matkMin + d.matkMax) * 0.5;
  let equipDex = 0;
  for (const slot of NON_AMMO_SLOTS) {
    const id = char.equipment[slot];
    if (id) equipDex += ITEMS_DB[id]?.bonusStats?.dex ?? 0;
  }
  const totalDex = char.baseStats.dex + d.jobBonuses.dex + equipDex + cb.bonusStats.dex;
  const castBonus =
    totalDex * 0.85 +
    Math.max(0, -cb.castTimePct) * 3.8 +
    (cb.uninterruptibleCast ? 40 : 0);
  const magicScore = (avgMatk * 1.95 + castBonus) * profile.magicWeight;

  // 3. Defense, Survivability & Support utility
  const survMult = 0.52 + profile.tankWeight * 0.78 + profile.supportWeight * 0.45;
  const survScore =
    (d.hardDef * 5.0 +
      d.softDef * 1.15 +
      d.hardMdef * 2.4 +
      d.softMdef * 0.35 +
      d.maxHp * 0.045 +
      d.flee * (0.85 + profile.fleeWeight * 1.35) +
      d.perfectDodge * 3.2 +
      avgDefCardPct * 2.8 +
      cb.resistRangedPct * 1.4 +
      cb.reflectMeleePct * 0.9 +
      (cb.nullifyMagic ? 55 : 0)) *
    survMult;

  // 4. SP & Sustain
  const spScore =
    d.maxSp * profile.spWeight +
    cb.spRegenPct * (0.6 + profile.magicWeight * 1.2 + profile.supportWeight * 1.2) -
    Math.max(0, cb.spCostPct) * (0.5 + profile.magicWeight * 0.8);

  // 5. Class & Skill Synergy with Weapon / Shield
  let synergyScore = 0;
  const weaponId = char.equipment.weapon;
  const weapon = weaponId ? ITEMS_DB[weaponId] : undefined;
  const hasShield = Boolean(char.equipment.shield);

  if (weapon) {
    const is2H = isTwoHandedWeapon(weapon.id);
    const isKatar = weapon.weaponType === 'dagger' && is2H;
    const is1HDagger = weapon.weaponType === 'dagger' && !is2H;

    if (profile.prefersBow && weapon.weaponType === 'bow') synergyScore += 95;
    if (profile.prefersKatar && isKatar) {
      synergyScore += 35 + ((char.skills.as_katar ?? 0) + (char.skills.ax_advkatar ?? 0)) * 6;
    }
    if (profile.prefersDagger && is1HDagger) {
      synergyScore += 25 + (char.skills.tf_double ?? 0) * 3;
    }
    if (profile.prefers2HSword && weapon.weaponType === 'sword' && is2H && !isSpearItem(weapon.id)) {
      synergyScore += 25 + ((char.skills.sm_twohand ?? 0) + (char.skills.kn_twohand ?? 0)) * 6;
    }
    if (profile.prefers1HSword && weapon.weaponType === 'sword' && !is2H && !isSpearItem(weapon.id)) {
      synergyScore += 20 + ((char.skills.sm_sword ?? 0) + (char.skills.rg_sword ?? 0)) * 4;
    }
    if (profile.prefersSpear && isSpearItem(weapon.id)) {
      synergyScore += 30 + ((char.skills.kn_spear ?? 0) + (char.skills.kn_pierce ?? 0)) * 5;
    }
    if (profile.prefersRod && weapon.weaponType === 'rod') {
      synergyScore += 40;
    }
    if (profile.prefersAxeOrMace && (weapon.weaponType === 'axe' || weapon.weaponType === 'mace')) {
      synergyScore += 22;
    }
    if (profile.prefersKnuckle && weapon.weaponType === 'mace') {
      synergyScore += 24 + (char.skills.mo_ironhand ?? 0) * 4;
    }
    if (weapon.weaponElement && weapon.weaponElement !== 'neutral') {
      synergyScore += 6;
    }
  }

  if (profile.prefersShield && hasShield) {
    const shieldSkillLv =
      (char.skills.cr_autogd ?? 0) + (char.skills.cr_shield ?? 0) + (char.skills.cr_reflect ?? 0);
    synergyScore += 28 + shieldSkillLv * 6;
  }

  // Subtle tiebreaker for card slots & higher tier items so equal-stat slotted items win
  for (const slot of NON_AMMO_SLOTS) {
    const id = char.equipment[slot];
    if (!id) continue;
    const item = ITEMS_DB[id];
    if (!item) continue;
    synergyScore += (item.slots ?? 0) * 1.4;
    synergyScore += (char.equippedRefines?.[slot] ?? 0) * 0.4;
  }

  return physScore + magicScore + survScore + spScore + synergyScore;
}

function quickUnitHeuristic(unit: EquipUnit, profile: BuildProfile): number {
  const item = ITEMS_DB[unit.itemId];
  if (!item) return 0;
  const atk = (item.atk ?? 0) + (item.bonusAtk ?? 0) + unit.refine * (item.weaponLevel ? item.weaponLevel * 2.5 : 1);
  const def = (item.def ?? 0) + unit.refine * 0.8 + (item.mdef ?? 0) * 0.6;
  const matk = (item.matkBonusPct ?? 0) * 8 + (item.bonusStats?.int ?? 0) * 6;
  const statsSum = item.bonusStats
    ? Object.values(item.bonusStats).reduce((a, b) => a + (b ?? 0), 0) * 4
    : 0;
  const cardVal = unit.cards.length * 25 + (item.slots ?? 0) * 3;
  return (
    atk * (0.4 + profile.physWeight) +
    matk * (0.2 + profile.magicWeight * 1.5) +
    def * (0.8 + profile.tankWeight) +
    statsSum +
    cardVal
  );
}

function pickBestAmmoForChar(char: PlayerCharacter, inventory: InventoryEntry[]): number | undefined {
  if (getBaseFirstJob(char.job) !== 'archer') return undefined;
  let bestId: number | undefined;
  let bestScore = -Infinity;
  for (const entry of inventory) {
    if (entry.quantity <= 0) continue;
    const item = ITEMS_DB[entry.itemId];
    if (!item || item.equipSlot !== 'ammo') continue;
    if (!canEquipItem(char, item.id).ok) continue;
    const score =
      (item.atk ?? 0) * 10 +
      (item.ammoElement === 'neutral' || !item.ammoElement ? 4 : 2) +
      Math.min(5, Math.log10(entry.quantity + 1));
    if (score > bestScore) {
      bestScore = score;
      bestId = item.id;
    }
  }
  return bestId;
}

function slotMatchesPoolItem(slot: EquipSlot, itemSlot: EquipSlot | undefined): boolean {
  if (!itemSlot) return false;
  if (slot === 'acc1' || slot === 'acc2') {
    return itemSlot === 'acc1' || itemSlot === 'acc2';
  }
  return itemSlot === slot;
}

function equipmentEquals(a: PlayerCharacter, b: PlayerCharacter): number {
  let diffs = 0;
  const allSlots: EquipSlot[] = [...NON_AMMO_SLOTS, 'ammo'];
  for (const slot of allSlots) {
    const idA = a.equipment[slot];
    const idB = b.equipment[slot];
    const refA = a.equippedRefines?.[slot] ?? 0;
    const refB = b.equippedRefines?.[slot] ?? 0;
    const cardsA = normalizeCardList(a.equippedCards?.[slot]);
    const cardsB = normalizeCardList(b.equippedCards?.[slot]);
    if (idA !== idB || refA !== refB || !cardsEqual(cardsA, cardsB)) {
      diffs += 1;
    }
  }
  return diffs;
}

/**
 * Automatically equips the optimal combination of gear across ALL active party members,
 * using their shared inventory + currently equipped active-party gear.
 * Respects class restrictions, reqLevel, 2H vs 1H+Shield trade-offs, learned skills,
 * combat mode, stats, refine levels, and compounded cards.
 */
export function autoEquipActiveParty(account: AccountState): AutoEquipResult {
  const cap = Math.min(account.unlockedPartySlots, MAX_PARTY_SLOTS);
  const activeIdList = account.partyIds.slice(0, cap);
  const activeIdSet = new Set(activeIdList);
  const activeOriginals = activeIdList
    .map((id) => account.characters.find((c) => c.id === id))
    .filter((c): c is PlayerCharacter => Boolean(c));

  if (activeOriginals.length === 0) {
    return {
      characters: account.characters,
      inventory: account.inventory,
      activeCount: 0,
      changedCharCount: 0,
      changedSlotCount: 0,
    };
  }

  // 1. Build shared equipment pool from inventory (non-ammo equips) + active party's equipped non-ammo gear
  const pool = new Map<string, EquipUnit>();
  const keptInventory: InventoryEntry[] = [];

  for (const entry of account.inventory) {
    if (entry.quantity <= 0) continue;
    const item = ITEMS_DB[entry.itemId];
    if (item && item.category === 'equip' && item.equipSlot && item.equipSlot !== 'ammo') {
      addToPool(pool, entry.itemId, entry.refine ?? 0, entry.cards ?? [], entry.quantity);
    } else {
      keptInventory.push({ ...entry, cards: entry.cards ? [...entry.cards] : undefined });
    }
  }

  // Strip active party members' non-ammo slots into the shared pool (bench chars untouched!)
  const workingChars = new Map<string, PlayerCharacter>();
  const profiles = new Map<string, BuildProfile>();

  for (const orig of activeOriginals) {
    for (const slot of NON_AMMO_SLOTS) {
      const eqId = orig.equipment[slot];
      if (!eqId) continue;
      addToPool(
        pool,
        eqId,
        orig.equippedRefines?.[slot] ?? 0,
        orig.equippedCards?.[slot] ?? [],
        1
      );
    }

    const bestAmmoId = pickBestAmmoForChar(orig, keptInventory);
    const stripped: PlayerCharacter = {
      ...orig,
      equipment: bestAmmoId ? { ammo: bestAmmoId } : {},
      equippedRefines: {},
      equippedCards: {},
    };
    workingChars.set(orig.id, stripped);
    profiles.set(orig.id, analyzeCharacterBuild(orig));
  }

  // 2. Joint Weapon + Shield Optimization across active party members (handles 2H vs 1H+Shield accurately!)
  const unassignedWeaponIds = new Set(activeOriginals.map((c) => c.id));

  while (unassignedWeaponIds.size > 0) {
    const weaponUnits = Array.from(pool.values()).filter(
      (u) => u.quantity > 0 && ITEMS_DB[u.itemId]?.equipSlot === 'weapon'
    );
    const shieldUnits = Array.from(pool.values()).filter(
      (u) => u.quantity > 0 && ITEMS_DB[u.itemId]?.equipSlot === 'shield'
    );
    if (weaponUnits.length === 0 && shieldUnits.length === 0) break;

    interface WeaponComboChoice {
      charId: string;
      weapon: EquipUnit | null;
      shield: EquipUnit | null;
      gain: number;
      margin: number;
    }

    let chosen: WeaponComboChoice | null = null;

    for (const charId of unassignedWeaponIds) {
      const char = workingChars.get(charId)!;
      const profile = profiles.get(charId)!;
      const baseScore = evaluateCharacterPower(char, profile);

      // Eligible weapons & shields (note: char currently has no weapon, so canEquipItem allows shields cleanly)
      const eligWeapons = weaponUnits
        .filter((u) => canEquipItem(char, u.itemId).ok)
        .sort((a, b) => quickUnitHeuristic(b, profile) - quickUnitHeuristic(a, profile))
        .slice(0, 18);

      const eligShields = shieldUnits
        .filter((u) => canEquipItem(char, u.itemId).ok)
        .sort((a, b) => quickUnitHeuristic(b, profile) - quickUnitHeuristic(a, profile))
        .slice(0, 10);

      // Find best shield alone (in case 1H weapon or unarmed+shield)
      let bestShieldForChar: { unit: EquipUnit; gain: number } | null = null;
      for (const sh of eligShields) {
        const sc = evaluateCharacterPower(withSlotApplied(char, 'shield', sh), profile) - baseScore;
        if (!bestShieldForChar || sc > bestShieldForChar.gain) {
          bestShieldForChar = { unit: sh, gain: sc };
        }
      }

      const combos: { weapon: EquipUnit | null; shield: EquipUnit | null; gain: number }[] = [];

      // Unarmed + best shield fallback
      if (bestShieldForChar && bestShieldForChar.gain > 0) {
        combos.push({ weapon: null, shield: bestShieldForChar.unit, gain: bestShieldForChar.gain });
      }

      for (const wp of eligWeapons) {
        const charWithWp = withSlotApplied(char, 'weapon', wp);
        const wpGain = evaluateCharacterPower(charWithWp, profile) - baseScore;
        combos.push({ weapon: wp, shield: null, gain: wpGain });

        if (!isTwoHandedWeapon(wp.itemId) && eligShields.length > 0) {
          // Test top 3 shields with this 1H weapon (covers DEF vs carded shield nuances)
          for (const sh of eligShields.slice(0, 3)) {
            const bothGain =
              evaluateCharacterPower(withSlotApplied(charWithWp, 'shield', sh), profile) - baseScore;
            combos.push({ weapon: wp, shield: sh, gain: bothGain });
          }
        }
      }

      if (combos.length === 0) continue;
      combos.sort((a, b) => b.gain - a.gain);
      const best = combos[0];
      if (best.gain <= 0) continue;

      // Second-best choice using a DIFFERENT weapon (so contested weapons go to highest marginal gain!)
      const alt = combos.find((c) => c.weapon?.key !== best.weapon?.key);
      const margin = best.gain - (alt ? Math.max(0, alt.gain) : 0);

      if (
        !chosen ||
        margin > chosen.margin + 0.01 ||
        (Math.abs(margin - chosen.margin) <= 0.01 && best.gain > chosen.gain)
      ) {
        chosen = {
          charId,
          weapon: best.weapon,
          shield: best.shield,
          gain: best.gain,
          margin,
        };
      }
    }

    if (!chosen) break;

    let updated = workingChars.get(chosen.charId)!;
    if (chosen.weapon) {
      takeFromPool(pool, chosen.weapon.key);
      updated = withSlotApplied(updated, 'weapon', chosen.weapon);
    }
    if (chosen.shield && (!chosen.weapon || !isTwoHandedWeapon(chosen.weapon.itemId))) {
      takeFromPool(pool, chosen.shield.key);
      updated = withSlotApplied(updated, 'shield', chosen.shield);
    }
    workingChars.set(chosen.charId, updated);
    unassignedWeaponIds.delete(chosen.charId);
  }

  // 3. Optimize remaining equipment slots across active party members via marginal-gain assignment
  for (const slot of SINGLE_ASSIGN_SLOTS) {
    const unassigned = new Set(activeOriginals.map((c) => c.id));

    while (unassigned.size > 0) {
      const candidates = Array.from(pool.values()).filter(
        (u) => u.quantity > 0 && slotMatchesPoolItem(slot, ITEMS_DB[u.itemId]?.equipSlot)
      );
      if (candidates.length === 0) break;

      let chosen: {
        charId: string;
        unit: EquipUnit;
        gain: number;
        margin: number;
      } | null = null;

      for (const charId of unassigned) {
        const char = workingChars.get(charId)!;
        const profile = profiles.get(charId)!;
        const baseScore = evaluateCharacterPower(char, profile);

        const elig = candidates
          .filter((u) => canEquipItem(char, u.itemId).ok)
          .sort((a, b) => quickUnitHeuristic(b, profile) - quickUnitHeuristic(a, profile))
          .slice(0, 20);

        if (elig.length === 0) continue;

        let best1: { unit: EquipUnit; gain: number } | null = null;
        let best2Gain = 0;

        for (const u of elig) {
          const gain = evaluateCharacterPower(withSlotApplied(char, slot, u), profile) - baseScore;
          if (!best1 || gain > best1.gain) {
            if (best1) best2Gain = Math.max(best2Gain, best1.gain);
            best1 = { unit: u, gain };
          } else if (gain > best2Gain) {
            best2Gain = gain;
          }
        }

        if (!best1 || best1.gain <= 0) continue;
        const margin = best1.gain - Math.max(0, best2Gain);

        if (
          !chosen ||
          margin > chosen.margin + 0.01 ||
          (Math.abs(margin - chosen.margin) <= 0.01 && best1.gain > chosen.gain)
        ) {
          chosen = {
            charId,
            unit: best1.unit,
            gain: best1.gain,
            margin,
          };
        }
      }

      if (!chosen) break;
      takeFromPool(pool, chosen.unit.key);
      workingChars.set(
        chosen.charId,
        withSlotApplied(workingChars.get(chosen.charId)!, slot, chosen.unit)
      );
      unassigned.delete(chosen.charId);
    }
  }

  // 4. Return all remaining pool items back to inventory cleanly (preserving refine & cards!)
  const nextInventory: InventoryEntry[] = [...keptInventory];
  for (const unit of pool.values()) {
    if (unit.quantity <= 0) continue;
    nextInventory.push({
      itemId: unit.itemId,
      quantity: unit.quantity,
      refine: unit.refine > 0 ? unit.refine : undefined,
      cards: unit.cards.length > 0 ? [...unit.cards] : undefined,
    });
  }

  // 5. Merge updated active characters back into account.characters, clamping HP/SP safely
  let changedCharCount = 0;
  let changedSlotCount = 0;

  const nextCharacters = account.characters.map((orig) => {
    if (!activeIdSet.has(orig.id)) return orig;
    const updated = workingChars.get(orig.id);
    if (!updated) return orig;
    const diffs = equipmentEquals(orig, updated);
    if (diffs > 0) {
      changedCharCount += 1;
      changedSlotCount += diffs;
    }
    const d = computeRpgDerivedStats(updated);
    return {
      ...updated,
      hp: Math.min(orig.hp, d.maxHp),
      sp: Math.min(orig.sp, d.maxSp),
    };
  });

  return {
    characters: nextCharacters,
    inventory: nextInventory,
    activeCount: activeOriginals.length,
    changedCharCount,
    changedSlotCount,
  };
}
