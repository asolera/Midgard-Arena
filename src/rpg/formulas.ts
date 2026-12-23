import { aggregateCharacterCardBonuses, normalizeCardList } from './cards';
import {
  BASE_EXP_TABLE,
  FIRST_JOB_EXP_TABLE,
  ITEMS_DB,
  JOB_META,
  MAPS_DB,
  MONSTERS_DB,
  NOVICE_JOB_EXP_TABLE,
  SECOND_JOB_EXP_TABLE,
  SKILLS_DB,
  TRANS_BASE_EXP_TABLE,
  TRANS_FIRST_JOB_EXP_TABLE,
  TRANS_SECOND_JOB_EXP_TABLE,
  getBaseFirstJob,
  getBaseSecondJob,
  getDifficultySpawnWeights,
  getJobTier,
  getPreRenewalElementMult,
  getSkillsForJob,
  getWeaponSizePenalty,
  isNormalSecondJob,
  isTranscendentJob,
  isTranscendentSecondJob,
} from './database';
import {
  AccountState,
  AspdPotionBuff,
  BaseStats,
  EquipSlot,
  InventoryEntry,
  ItemDef,
  JobTier,
  MapDifficulty,
  MonsterDef,
  PersistentSkillBuff,
  PlayerCharacter,
  RoElement,
  RpgDerivedStats,
  RpgJobClass,
  WeaponType,
} from './types';

export const REFINABLE_SLOTS: EquipSlot[] = [
  'weapon',
  'armor',
  'shield',
  'garment',
  'footgear',
  'headTop',
];

export const MAX_REFINE_LEVEL = 10;

export interface RefineConfig {
  canRefine: boolean;
  materialItemId: number;
  materialName: string;
  zenyCost: number;
  safeLimit: number;
  successRatePct: number;
  bonusPerRefineLabel: string;
  isArmor: boolean;
  weaponLevel?: 1 | 2 | 3 | 4;
}

export function isSlotRefinable(slot: EquipSlot): boolean {
  return REFINABLE_SLOTS.includes(slot);
}

export function getWeaponRefineAtkBonus(weaponLevel: number, refine: number): number {
  const lv = Math.max(0, Math.min(MAX_REFINE_LEVEL, Math.floor(refine)));
  if (lv <= 0) return 0;
  if (weaponLevel === 4) return lv * 7;
  if (weaponLevel === 3) return lv * 5;
  if (weaponLevel === 2) return lv * 3;
  return lv * 2;
}

// Pre-Renewal Ragnarok Online armor refine DEF: +0.66 Hard DEF per refine level across armor slots
export function getArmorRefineDefBonus(totalArmorRefine: number): number {
  if (totalArmorRefine <= 0) return 0;
  return Math.round((totalArmorRefine * 2) / 3);
}

// Official Pre-Renewal Ragnarok Online refine tables (Hollgrehenn / Antonio)
export function getRefineConfig(item: ItemDef | undefined, currentRefine: number): RefineConfig | null {
  if (!item || item.category !== 'equip' || !item.equipSlot || !isSlotRefinable(item.equipSlot)) {
    return null;
  }
  const ref = Math.max(0, Math.min(MAX_REFINE_LEVEL, Math.floor(currentRefine)));
  if (item.equipSlot === 'weapon') {
    const wLv = item.weaponLevel ?? 1;
    if (wLv === 1) {
      const rates = [100, 100, 100, 100, 100, 100, 100, 60, 40, 20];
      return {
        canRefine: ref < MAX_REFINE_LEVEL,
        materialItemId: 1010,
        materialName: 'Phracon',
        zenyCost: 50,
        safeLimit: 7,
        successRatePct: ref < MAX_REFINE_LEVEL ? rates[ref] : 0,
        bonusPerRefineLabel: '+2 ATK / refino',
        isArmor: false,
        weaponLevel: 1,
      };
    }
    if (wLv === 2) {
      const rates = [100, 100, 100, 100, 100, 100, 60, 40, 20, 20];
      return {
        canRefine: ref < MAX_REFINE_LEVEL,
        materialItemId: 1011,
        materialName: 'Emveretarcon',
        zenyCost: 200,
        safeLimit: 6,
        successRatePct: ref < MAX_REFINE_LEVEL ? rates[ref] : 0,
        bonusPerRefineLabel: '+3 ATK / refino',
        isArmor: false,
        weaponLevel: 2,
      };
    }
    if (wLv === 3) {
      const rates = [100, 100, 100, 100, 100, 60, 50, 20, 20, 20];
      return {
        canRefine: ref < MAX_REFINE_LEVEL,
        materialItemId: 984,
        materialName: 'Oridecon',
        zenyCost: 5000,
        safeLimit: 5,
        successRatePct: ref < MAX_REFINE_LEVEL ? rates[ref] : 0,
        bonusPerRefineLabel: '+5 ATK / refino',
        isArmor: false,
        weaponLevel: 3,
      };
    }
    const rates = [100, 100, 100, 100, 60, 40, 40, 20, 20, 10];
    return {
      canRefine: ref < MAX_REFINE_LEVEL,
      materialItemId: 984,
      materialName: 'Oridecon',
      zenyCost: 20000,
      safeLimit: 4,
      successRatePct: ref < MAX_REFINE_LEVEL ? rates[ref] : 0,
      bonusPerRefineLabel: '+7 ATK / refino',
      isArmor: false,
      weaponLevel: 4,
    };
  }

  // Armor / Shield / Garment / Footgear / Headgear
  const armorRates = [100, 100, 100, 100, 60, 40, 40, 20, 20, 10];
  return {
    canRefine: ref < MAX_REFINE_LEVEL,
    materialItemId: 985,
    materialName: 'Elunium',
    zenyCost: 2000,
    safeLimit: 4,
    successRatePct: ref < MAX_REFINE_LEVEL ? armorRates[ref] : 0,
    bonusPerRefineLabel: '+0.66 DEF / refino',
    isArmor: true,
  };
}

export function formatItemWithRefine(name: string, refine?: number, cards?: number[]): string {
  const lv = Math.max(0, Math.floor(refine ?? 0));
  const base = lv > 0 ? `+${lv} ${name}` : name;
  const c = normalizeCardList(cards);
  return c.length > 0 ? `${base} [${c.length}C]` : base;
}

export function getSkillCastLevel(char: PlayerCharacter, skillId: string): number {
  const learned = char.skills[skillId] ?? 0;
  if (learned <= 0) return 0;
  const chosen = char.skillUseLevels?.[skillId];
  if (typeof chosen === 'number' && chosen >= 1) {
    return Math.min(learned, Math.floor(chosen));
  }
  return learned;
}

export function getActiveSkillBuffs(
  char: PlayerCharacter,
  now = Date.now()
): PersistentSkillBuff[] {
  if (!Array.isArray(char.activeSkillBuffs) || char.activeSkillBuffs.length === 0) return [];
  return char.activeSkillBuffs.filter((b) => b && b.expiresAt > now);
}

export function aggregateActiveSkillBuffs(
  char: PlayerCharacter,
  now = Date.now()
): {
  bonusStr: number;
  bonusAgi: number;
  bonusVit: number;
  bonusInt: number;
  bonusDex: number;
  bonusLuk: number;
  angelusPct: number;
  endureMdef: number;
  fireEndow: boolean;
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
} {
  let bonusStr = 0;
  let bonusAgi = 0;
  let bonusVit = 0;
  let bonusInt = 0;
  let bonusDex = 0;
  let bonusLuk = 0;
  let angelusPct = 0;
  let endureMdef = 0;
  let fireEndow = false;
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

  for (const b of getActiveSkillBuffs(char, now)) {
    if (b.bonusStr) bonusStr += b.bonusStr;
    if (b.bonusAgi) bonusAgi += b.bonusAgi;
    if (b.bonusVit) bonusVit += b.bonusVit;
    if (b.bonusInt) bonusInt += b.bonusInt;
    if (b.bonusDex) bonusDex += b.bonusDex;
    if (b.bonusLuk) bonusLuk += b.bonusLuk;
    if (b.angelusPct) angelusPct = Math.max(angelusPct, b.angelusPct);
    if (b.endureMdef) endureMdef = Math.max(endureMdef, b.endureMdef);
    if (b.fireEndow) {
      fireEndow = true;
      elementEndow = 'fire';
    }
    if (b.elementEndow) elementEndow = b.elementEndow;
    if (b.aspdBonusPct) aspdBonusPct = Math.max(aspdBonusPct, b.aspdBonusPct);
    if (b.atkBonusPct) atkBonusPct += b.atkBonusPct;
    if (b.matkBonusPct) matkBonusPct += b.matkBonusPct;
    if (b.bonusWeaponAtk) bonusWeaponAtk += b.bonusWeaponAtk;
    if (b.auraBladeFlatAtk) auraBladeFlatAtk = Math.max(auraBladeFlatAtk, b.auraBladeFlatAtk);
    if (b.edpBonusPct) edpBonusPct = Math.max(edpBonusPct, b.edpBonusPct);
    if (b.frenzy) frenzy = true;
    if (b.doubleCastChancePct) doubleCastChancePct = Math.max(doubleCastChancePct, b.doubleCastChancePct);
    if (b.assumptio) assumptio = true;
    if (b.bonusDef) bonusDef += b.bonusDef;
    if (b.bonusMdef) bonusMdef += b.bonusMdef;
    if (b.bonusMaxHpPct) bonusMaxHpPct += b.bonusMaxHpPct;
    if (b.meltdownDefShred) meltdownDefShred = true;
    if (b.rejectSwordPct) rejectSwordPct = Math.max(rejectSwordPct, b.rejectSwordPct);
    if (b.bonusHit) bonusHit += b.bonusHit;
    if (b.bonusFlee) bonusFlee += b.bonusFlee;
    if (b.bonusPerfectDodge) bonusPerfectDodge += b.bonusPerfectDodge;
    if (b.bonusCrit) bonusCrit += b.bonusCrit;
    if (b.castTimeCutPct) castTimeCutPct = Math.max(castTimeCutPct, b.castTimeCutPct);
    if (b.blockChancePct) blockChancePct = Math.max(blockChancePct, b.blockChancePct);
    if (b.reflectPct) reflectPct = Math.max(reflectPct, b.reflectPct);
    if (b.kyrieShieldPct) kyrieShieldPct = Math.max(kyrieShieldPct, b.kyrieShieldPct);
    if (b.maximizePower) maximizePower = true;
    if (b.weaponPerfection) weaponPerfection = true;
    if (b.autoSpellLv) autoSpellLv = Math.max(autoSpellLv, b.autoSpellLv);
    if (b.steelBody) steelBody = true;
    if (b.magnificat) magnificat = true;
    if (b.spiritSpheres) spiritSpheres = Math.max(spiritSpheres, b.spiritSpheres);
    if (b.appleIdunPct) appleIdunPct = Math.max(appleIdunPct, b.appleIdunPct);
    if (b.serviceSpCutPct) serviceSpCutPct = Math.max(serviceSpCutPct, b.serviceSpCutPct);
  }
  return {
    bonusStr,
    bonusAgi,
    bonusVit,
    bonusInt,
    bonusDex,
    bonusLuk,
    angelusPct,
    endureMdef,
    fireEndow,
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
  };
}

const STAT_KEYS: (keyof BaseStats)[] = ['str', 'agi', 'vit', 'int', 'dex', 'luk'];

// Exact Pre-Renewal cost to raise a base stat from `current` to `current + 1`
export function getStatUpgradeCost(currentStat: number): number {
  if (currentStat >= 99) return 999;
  return Math.floor((currentStat - 1) / 10) + 2;
}

// Total Status Points invested across all 6 base stats (exact inverse of getStatUpgradeCost)
export function calcRefundableStatPoints(baseStats: BaseStats): number {
  let refunded = 0;
  for (const key of STAT_KEYS) {
    const cur = Math.max(1, Math.floor(baseStats[key] ?? 1));
    for (let v = 1; v < cur; v++) {
      refunded += getStatUpgradeCost(v);
    }
  }
  return refunded;
}

// Returns true ONLY if the character has enough Stat Points to actually upgrade at least 1 base stat
export function canSpendStatPoints(char: PlayerCharacter): boolean {
  if (char.statPoints <= 0) return false;
  return STAT_KEYS.some(
    (key) => char.baseStats[key] < 99 && char.statPoints >= getStatUpgradeCost(char.baseStats[key])
  );
}

export function getCharacterTierSkillPoints(char: PlayerCharacter, tier: JobTier): number {
  if (char.skillPointsByTier) {
    return Math.max(0, char.skillPointsByTier[tier] ?? 0);
  }
  return getJobTier(char.job) === tier ? Math.max(0, char.skillPoints) : 0;
}

// Returns true ONLY if the character has Skill Points for their current tier and at least 1 learnable skill
export function canSpendSkillPoints(char: PlayerCharacter): boolean {
  const tier = getJobTier(char.job);
  if (getCharacterTierSkillPoints(char, tier) <= 0) return false;
  return getSkillsForJob(char.job).some((sk) => canLearnSkill(char, sk.id).ok);
}

// Refine materials & ores (dedicated Inventory tab + protected from bulk Etc sell)
export const REFINE_MATERIAL_IDS = new Set<number>([756, 757, 984, 985, 1010, 1011]);

export function isRefineMaterial(itemId: number): boolean {
  return REFINE_MATERIAL_IDS.has(itemId);
}

// Official Pre-Renewal Merchant Discount & Overcharge (applies when Merchant is in the active party!)
export function getPartyMerchantDiscountPct(account: AccountState): number {
  const partySet = new Set(account.partyIds);
  const maxLv = Math.max(
    0,
    ...account.characters
      .filter((c) => partySet.has(c.id))
      .map((c) => c.skills.mc_discount ?? 0)
  );
  if (maxLv <= 0) return 0;
  return maxLv >= 10 ? 24 : 5 + maxLv * 2;
}

export function getPartyMerchantOverchargePct(account: AccountState): number {
  const partySet = new Set(account.partyIds);
  const maxLv = Math.max(
    0,
    ...account.characters
      .filter((c) => partySet.has(c.id))
      .map((c) => c.skills.mc_overcharge ?? 0)
  );
  if (maxLv <= 0) return 0;
  return maxLv >= 10 ? 24 : 5 + maxLv * 2;
}

export function getEffectiveNpcBuyPrice(baseBuyPrice: number, discountPct: number): number {
  if (discountPct <= 0) return baseBuyPrice;
  return Math.max(1, Math.floor((baseBuyPrice * (100 - discountPct)) / 100));
}

export function getEffectiveNpcSellPrice(baseSellPrice: number, overchargePct: number): number {
  if (overchargePct <= 0) return baseSellPrice;
  return Math.floor((baseSellPrice * (100 + overchargePct)) / 100);
}

// Official Pre-Renewal RO Max Weight formula:
// 2000 + (Base STR * 30) + Job Weight Bonus + (Enlarge Weight Limit Lv * 200) + Pushcart (+800/lv) + Change Cart (+500) + Peco Riding (+1000)
export function computeCharacterMaxWeight(char: PlayerCharacter): number {
  const jobBonus = JOB_META[char.job]?.weightBonus ?? 0;
  const enlargeLv = char.skills.mc_inccarry ?? 0;
  const pushcartLv = char.skills.mc_pushcart ?? 0;
  const changeCartLv = char.skills.mc_changecart ?? 0;
  const pecoBonus = (char.skills.kn_riding ?? 0) > 0 ? 1000 : 0;
  const greedBonus = (char.skills.bs_greed ?? 0) > 0 ? 400 : 0;
  return (
    2000 +
    char.baseStats.str * 30 +
    jobBonus +
    enlargeLv * 200 +
    pushcartLv * 800 +
    changeCartLv * 500 +
    pecoBonus +
    greedBonus
  );
}

export function computeAccountMaxWeight(characters: PlayerCharacter[]): number {
  return characters.reduce((acc, c) => acc + computeCharacterMaxWeight(c), 0);
}

export function computeInventoryWeight(inventory: InventoryEntry[]): number {
  let total = 0;
  for (const entry of inventory) {
    if (entry.quantity <= 0) continue;
    const item = ITEMS_DB[entry.itemId];
    if (item) total += item.weight * entry.quantity;
  }
  return Math.round(total * 10) / 10;
}

export function computeEquippedWeight(characters: PlayerCharacter[]): number {
  let total = 0;
  for (const c of characters) {
    for (const slot of Object.keys(c.equipment) as EquipSlot[]) {
      if (slot === 'ammo') continue; // Arrow stacks remain in inventory so weight isn't double-counted
      const id = c.equipment[slot];
      if (!id) continue;
      const item = ITEMS_DB[id];
      if (item) total += item.weight;
    }
  }
  return Math.round(total * 10) / 10;
}

export function getArcherArrowStatus(
  char: PlayerCharacter,
  inventory: InventoryEntry[]
): {
  needsArrows: boolean;
  hasArrows: boolean;
  ammoItemId: number | null;
  ammoName: string | null;
  quantity: number;
} {
  const weapon = char.equipment.weapon ? ITEMS_DB[char.equipment.weapon] : null;
  const needsArrows = getBaseFirstJob(char.job) === 'archer' || weapon?.weaponType === 'bow';
  const ammoItemId = char.equipment.ammo ?? null;
  const ammoItem = ammoItemId ? ITEMS_DB[ammoItemId] : null;
  const quantity = ammoItemId
    ? inventory.find((e) => e.itemId === ammoItemId)?.quantity ?? 0
    : 0;
  return {
    needsArrows,
    hasArrows: Boolean(ammoItemId && quantity > 0),
    ammoItemId,
    ammoName: ammoItem?.name ?? null,
    quantity,
  };
}

export function formatWeight(weight: number): string {
  const rounded = Math.round(weight * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function getActiveAspdPotion(
  char: PlayerCharacter,
  now = Date.now()
): AspdPotionBuff | null {
  const buff = char.aspdPotionBuff;
  if (!buff || buff.expiresAt <= now || buff.bonusPct <= 0) return null;
  return buff;
}

export function formatBuffRemaining(expiresAt: number, now = Date.now()): string {
  const remSec = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const mins = Math.floor(remSec / 60);
  const secs = remSec % 60;
  if (mins >= 1) {
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }
  return `${secs}s`;
}

export function computeTotalAccountWeight(account: AccountState): {
  currentWeight: number;
  inventoryWeight: number;
  equippedWeight: number;
  maxWeight: number;
  remainingWeight: number;
} {
  const inventoryWeight = computeInventoryWeight(account.inventory);
  const equippedWeight = computeEquippedWeight(account.characters);
  const currentWeight = Math.round((inventoryWeight + equippedWeight) * 10) / 10;
  const maxWeight = computeAccountMaxWeight(account.characters);
  return {
    currentWeight,
    inventoryWeight,
    equippedWeight,
    maxWeight,
    remainingWeight: Math.max(0, Math.round((maxWeight - currentWeight) * 10) / 10),
  };
}

// Exact Pre-Renewal stat points gained when reaching `newBaseLevel`
export function getStatPointsOnLevelUp(newBaseLevel: number): number {
  return Math.floor((newBaseLevel - 1) / 5) + 3;
}

export function getRequiredBaseExp(baseLevel: number, isTrans = false): number {
  if (baseLevel >= 99) return 0;
  const table = isTrans ? TRANS_BASE_EXP_TABLE : BASE_EXP_TABLE;
  const idx = Math.max(0, Math.min(table.length - 1, baseLevel - 1));
  return table[idx];
}

export function getRequiredJobExp(job: RpgJobClass, jobLevel: number): number {
  if (job === 'novice' || job === 'high_novice') {
    if (jobLevel >= 10) return 0;
    return NOVICE_JOB_EXP_TABLE[Math.max(0, jobLevel - 1)] ?? 999999;
  }
  if (isTranscendentSecondJob(job)) {
    if (jobLevel >= 70) return 0;
    return TRANS_SECOND_JOB_EXP_TABLE[Math.max(0, jobLevel - 1)] ?? 999999;
  }
  if (jobLevel >= 50) return 0;
  if (getJobTier(job) === 'second') {
    return SECOND_JOB_EXP_TABLE[Math.max(0, jobLevel - 1)] ?? 999999;
  }
  if (isTranscendentJob(job)) {
    return TRANS_FIRST_JOB_EXP_TABLE[Math.max(0, jobLevel - 1)] ?? 999999;
  }
  return FIRST_JOB_EXP_TABLE[Math.max(0, jobLevel - 1)] ?? 999999;
}

export function computeJobBonuses(job: RpgJobClass, jobLevel: number): BaseStats {
  const meta = JOB_META[job];
  const ratio = meta.maxJobLevel > 1 ? Math.min(1, (jobLevel - 1) / (meta.maxJobLevel - 1)) : 0;
  return {
    str: Math.floor(meta.maxJobBonuses.str * ratio),
    agi: Math.floor(meta.maxJobBonuses.agi * ratio),
    vit: Math.floor(meta.maxJobBonuses.vit * ratio),
    int: Math.floor(meta.maxJobBonuses.int * ratio),
    dex: Math.floor(meta.maxJobBonuses.dex * ratio),
    luk: Math.floor(meta.maxJobBonuses.luk * ratio),
  };
}

export function computeRpgDerivedStats(
  char: PlayerCharacter,
  buffs?: {
    bonusStr?: number;
    bonusAgi?: number;
    bonusVit?: number;
    bonusInt?: number;
    bonusDex?: number;
    bonusLuk?: number;
    angelusPct?: number;
    endureMdef?: number;
    aspdPotionPct?: number;
    aspdBonusPct?: number;
    atkBonusPct?: number;
    matkBonusPct?: number;
    bonusWeaponAtk?: number;
    auraBladeFlatAtk?: number;
    edpBonusPct?: number;
    frenzy?: boolean;
    assumptio?: boolean;
    bonusDef?: number;
    bonusMdef?: number;
    bonusMaxHpPct?: number;
    bonusHit?: number;
    bonusFlee?: number;
    bonusPerfectDodge?: number;
    bonusCrit?: number;
    steelBody?: boolean;
    magnificat?: boolean;
    spiritSpheres?: number;
    appleIdunPct?: number;
  }
): RpgDerivedStats {
  const meta = JOB_META[char.job];
  const jb = computeJobBonuses(char.job, char.jobLevel);

  // 1st-Class Passive skill stat bonuses
  const owlLv = char.skills.ac_owl ?? 0;
  const vultureLv = char.skills.ac_vulture ?? 0;
  const improveDodgeLv = char.skills.tf_miss ?? 0;
  const doubleAtkLv = char.skills.tf_double ?? 0;
  const swordMasteryLv = char.skills.sm_sword ?? 0;
  const twoHandMasteryLv = char.skills.sm_twohand ?? 0;
  const incCarryLv = char.skills.mc_inccarry ?? 0;
  const dpLv = char.skills.al_dp ?? 0;
  const hpRecLv = char.skills.sm_recovery ?? 0;
  const spRecLv = char.skills.mg_srecovery ?? 0;
  const autoBerserkLv = char.skills.sm_autoberserk ?? 0;
  const makingArrowLv = char.skills.ac_makingarrow ?? 0;
  const backSlideLv = char.skills.tf_backsliding ?? 0;

  // 2nd-Class Passive skill stat bonuses
  const spearMasteryLv = char.skills.kn_spearmastery ?? 0;
  const ridingLv = char.skills.kn_riding ?? 0;
  const cavalierLv = char.skills.kn_cavaliermastery ?? 0;
  const faithLv = char.skills.cr_trust ?? 0;
  const advBookLv = char.skills.sa_advancedbook ?? 0;
  const dragonologyLv = char.skills.sa_dragonology ?? 0;
  const musicLessonLv = char.skills.ba_musicallesson ?? 0;
  const danceLessonLv = char.skills.dc_dancinglesson ?? 0;
  const rightHandLv = char.skills.as_right ?? 0;
  const leftHandLv = char.skills.as_left ?? 0;
  const katarMasteryLv = char.skills.as_katar ?? 0;
  const rogueSwordLv = char.skills.rg_swordmastery ?? 0;
  const tunnelDriveLv = char.skills.rg_tunneldrive ?? 0;
  const hiltBindingLv = char.skills.bs_hiltbinding ?? 0;
  const weaponResearchLv = char.skills.bs_weaponresearch ?? 0;
  const ironTempLv = char.skills.bs_iron ?? 0;
  const steelTempLv = char.skills.bs_steel ?? 0;
  const orideconResLv = char.skills.bs_oridecon ?? 0;
  const findOreLv = char.skills.bs_find_ore ?? 0;
  const dubiousSalesLv = char.skills.bs_unfairlytrick ?? 0;
  const learningPotionLv = char.skills.am_learningpotion ?? 0;
  const pharmacyLv = char.skills.am_pharmacy ?? 0;
  const axeMasteryLv = char.skills.am_axemastery ?? 0;
  const maceMasteryLv = char.skills.pr_mace ?? 0;
  const ironFistLv = char.skills.mo_ironhand ?? 0;
  const fleeMonkLv = char.skills.mo_dodge ?? 0;

  // Transcendent-Class Passive skill stat bonuses
  const soulDrainLv = char.skills.hw_souldrain ?? 0;
  const advKatarLv = char.skills.asc_katar ?? 0;
  const bioAlchemyLv = char.skills.cr_alchemy ?? 0;
  const meditatioLv = char.skills.hp_meditatio ?? 0;

  // Equipment aggregation (including Pre-Renewal Refine ATK & DEF bonuses)
  let equipDef = 0;
  let equipMdef = 0;
  let equipHp = 0;
  let equipSp = 0;
  let equipHpPct = 0;
  let equipSpPct = 0;
  let equipFlee = 0;
  let equipHit = 0;
  let equipCrit = 0;
  let equipPerfectDodge = 0;
  let equipBonusAtk = 0;
  let equipMatkPct = 0;
  let weaponAtk = 0;
  let weaponRefineAtk = 0;
  let totalArmorRefine = 0;
  let ammoAtk = 0;
  let weaponLevel = 1;
  let weaponMatkPct = 0;
  let weaponType: WeaponType = 'unarmed';
  const weaponIsTwoHanded = isTwoHandedWeapon(char.equipment.weapon);
  const eqStats: BaseStats = { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0 };

  for (const slot of Object.keys(char.equipment) as EquipSlot[]) {
    const id = char.equipment[slot];
    if (!id) continue;
    const item = ITEMS_DB[id];
    if (!item) continue;
    const slotRefine = Math.max(0, Math.min(MAX_REFINE_LEVEL, char.equippedRefines?.[slot] ?? 0));
    if (item.def) equipDef += item.def;
    if (item.mdef) equipMdef += item.mdef;
    if (item.bonusHp) equipHp += item.bonusHp;
    if (item.bonusSp) equipSp += item.bonusSp;
    if (item.bonusHpPct) equipHpPct += item.bonusHpPct;
    if (item.bonusSpPct) equipSpPct += item.bonusSpPct;
    if (item.bonusFlee) equipFlee += item.bonusFlee;
    if (item.bonusHit) equipHit += item.bonusHit;
    if (item.bonusCrit) equipCrit += item.bonusCrit;
    if (item.bonusPerfectDodge) equipPerfectDodge += item.bonusPerfectDodge;
    if (item.bonusAtk) equipBonusAtk += item.bonusAtk;
    if (item.bonusStats) {
      eqStats.str += item.bonusStats.str ?? 0;
      eqStats.agi += item.bonusStats.agi ?? 0;
      eqStats.vit += item.bonusStats.vit ?? 0;
      eqStats.int += item.bonusStats.int ?? 0;
      eqStats.dex += item.bonusStats.dex ?? 0;
      eqStats.luk += item.bonusStats.luk ?? 0;
    }
    if (slot === 'weapon') {
      weaponAtk = item.atk ?? 0;
      weaponLevel = item.weaponLevel ?? 1;
      weaponRefineAtk = getWeaponRefineAtkBonus(weaponLevel, slotRefine);
      weaponMatkPct = item.matkBonusPct ?? 0;
      weaponType = item.weaponType ?? 'unarmed';
    } else if (slot === 'ammo') {
      ammoAtk = item.atk ?? 0;
    } else {
      if (item.matkBonusPct) equipMatkPct += item.matkBonusPct;
      if (isSlotRefinable(slot) && slotRefine > 0) {
        totalArmorRefine += slotRefine;
      }
    }
  }

  const cardBonuses = aggregateCharacterCardBonuses(char);

  const persistentBuffs = buffs === undefined ? aggregateActiveSkillBuffs(char) : null;
  const effBonusStr = buffs ? (buffs.bonusStr ?? 0) : (persistentBuffs?.bonusStr ?? 0);
  const effBonusAgi = buffs ? (buffs.bonusAgi ?? 0) : (persistentBuffs?.bonusAgi ?? 0);
  const effBonusVit = buffs ? (buffs.bonusVit ?? 0) : (persistentBuffs?.bonusVit ?? 0);
  const effBonusInt = buffs ? (buffs.bonusInt ?? 0) : (persistentBuffs?.bonusInt ?? 0);
  const effBonusDex = buffs ? (buffs.bonusDex ?? 0) : (persistentBuffs?.bonusDex ?? 0);
  const effBonusLuk = buffs ? (buffs.bonusLuk ?? 0) : (persistentBuffs?.bonusLuk ?? 0);
  const effAngelusPct = buffs ? (buffs.angelusPct ?? 0) : (persistentBuffs?.angelusPct ?? 0);
  const effEndureMdef = buffs ? (buffs.endureMdef ?? 0) : (persistentBuffs?.endureMdef ?? 0);
  const effAspdBuffPct = buffs ? (buffs.aspdBonusPct ?? 0) : (persistentBuffs?.aspdBonusPct ?? 0);
  const effAtkBonusPct = buffs ? (buffs.atkBonusPct ?? 0) : (persistentBuffs?.atkBonusPct ?? 0);
  const effMatkBonusPct = buffs ? (buffs.matkBonusPct ?? 0) : (persistentBuffs?.matkBonusPct ?? 0);
  const effBonusWeaponAtk = buffs ? (buffs.bonusWeaponAtk ?? 0) : (persistentBuffs?.bonusWeaponAtk ?? 0);
  const effAuraBladeAtk = buffs ? (buffs.auraBladeFlatAtk ?? 0) : (persistentBuffs?.auraBladeFlatAtk ?? 0);
  const effEdpBonusPct = buffs ? (buffs.edpBonusPct ?? 0) : (persistentBuffs?.edpBonusPct ?? 0);
  const effFrenzy = buffs ? Boolean(buffs.frenzy) : Boolean(persistentBuffs?.frenzy);
  const effAssumptio = buffs ? Boolean(buffs.assumptio) : Boolean(persistentBuffs?.assumptio);
  const effBonusDef = buffs ? (buffs.bonusDef ?? 0) : (persistentBuffs?.bonusDef ?? 0);
  const effBonusMdef = buffs ? (buffs.bonusMdef ?? 0) : (persistentBuffs?.bonusMdef ?? 0);
  const effBonusMaxHpPct = buffs ? (buffs.bonusMaxHpPct ?? 0) : (persistentBuffs?.bonusMaxHpPct ?? 0);
  const effBonusHit = buffs ? (buffs.bonusHit ?? 0) : (persistentBuffs?.bonusHit ?? 0);
  const effBonusFlee = buffs ? (buffs.bonusFlee ?? 0) : (persistentBuffs?.bonusFlee ?? 0);
  const effBonusPD = buffs ? (buffs.bonusPerfectDodge ?? 0) : (persistentBuffs?.bonusPerfectDodge ?? 0);
  const effBonusCrit = buffs ? (buffs.bonusCrit ?? 0) : (persistentBuffs?.bonusCrit ?? 0);
  const effSteelBody = buffs ? Boolean(buffs.steelBody) : Boolean(persistentBuffs?.steelBody);
  const effMagnificat = buffs ? Boolean(buffs.magnificat) : Boolean(persistentBuffs?.magnificat);
  const effSpiritSpheres = buffs ? (buffs.spiritSpheres ?? 0) : (persistentBuffs?.spiritSpheres ?? 0);
  const effAppleIdunPct = buffs ? (buffs.appleIdunPct ?? 0) : (persistentBuffs?.appleIdunPct ?? 0);

  const passiveStr = (hiltBindingLv > 0 ? 1 : 0) + ironTempLv;
  const passiveInt =
    (dragonologyLv > 0 ? Math.ceil(dragonologyLv * 0.6) : 0) +
    (learningPotionLv > 0 ? Math.ceil(learningPotionLv / 2) : 0) +
    bioAlchemyLv * 4;
  const passiveLuk = findOreLv > 0 ? 3 : 0;

  const totalJobBonuses: BaseStats = {
    str: jb.str + eqStats.str + cardBonuses.bonusStats.str + passiveStr + effBonusStr,
    agi: jb.agi + eqStats.agi + cardBonuses.bonusStats.agi + effBonusAgi,
    vit: jb.vit + eqStats.vit + cardBonuses.bonusStats.vit + effBonusVit,
    int: jb.int + eqStats.int + cardBonuses.bonusStats.int + passiveInt + effBonusInt,
    dex: jb.dex + eqStats.dex + cardBonuses.bonusStats.dex + owlLv + effBonusDex,
    luk: jb.luk + eqStats.luk + cardBonuses.bonusStats.luk + passiveLuk + effBonusLuk,
  };

  const str = char.baseStats.str + totalJobBonuses.str;
  const agi = char.baseStats.agi + totalJobBonuses.agi;
  const vit = char.baseStats.vit + totalJobBonuses.vit;
  const int = char.baseStats.int + totalJobBonuses.int;
  const dex = char.baseStats.dex + totalJobBonuses.dex;
  const luk = char.baseStats.luk + totalJobBonuses.luk;

  // Official Pre-Renewal Transcendent Passive: +25% Base HP & +25% Base SP!
  const transMult = isTranscendentJob(char.job) ? 1.25 : 1.0;

  // Classic Pre-Renewal MaxHP formula (including Transcendent +25%, Faith, Peco Riding, Pharmacy, Frenzy, Gospel, Apple of Idun & Cards):
  let baseHp = 35 + char.baseLevel * meta.hpStep;
  for (let i = 2; i <= char.baseLevel; i++) {
    baseHp += Math.round(meta.hpFactor * i);
  }
  baseHp = Math.floor(baseHp * transMult);
  const passiveMaxHpFlat = faithLv * 200;
  const passiveMaxHpPct =
    (ridingLv > 0 ? 10 : 0) +
    (autoBerserkLv > 0 ? 5 : 0) +
    steelTempLv * 3 +
    pharmacyLv * 2 +
    effAppleIdunPct +
    effBonusMaxHpPct +
    (effFrenzy ? 200 : 0);
  const rawMaxHp =
    Math.floor(baseHp * (1 + vit * 0.01)) + equipHp + cardBonuses.bonusMaxHp + passiveMaxHpFlat;
  const maxHp = Math.max(
    1,
    Math.floor(
      rawMaxHp * Math.max(0.25, 1 + (cardBonuses.bonusMaxHpPct + passiveMaxHpPct + equipHpPct) / 100)
    )
  );

  // Classic Pre-Renewal MaxSP formula (including Transcendent +25%, Soul Drain, Meditatio, Pharmacy & Cards):
  const baseSp = Math.floor((10 + char.baseLevel * meta.spFactor) * transMult);
  const rawMaxSp = Math.floor(baseSp * (1 + int * 0.01)) + equipSp + cardBonuses.bonusMaxSp;
  const passiveMaxSpPct = pharmacyLv * 3 + soulDrainLv * 2 + meditatioLv;
  const maxSp = Math.max(
    1,
    Math.floor(
      rawMaxSp * Math.max(0.25, 1 + (cardBonuses.bonusMaxSpPct + passiveMaxSpPct + equipSpPct) / 100)
    )
  );

  // Classic Pre-Renewal Status ATK & Weapon ATK (including EDP, Frenzy, Adv Katar Mastery & Aura Blade!)
  const isBow = weaponType === 'bow';
  const rawWeaponAtk = weaponAtk + (isBow ? ammoAtk : 0) + effBonusWeaponAtk;
  const rightHandPct = rightHandLv * 6 + leftHandLv * 4;
  const advKatarPct = advKatarLv > 0 && weaponType === 'dagger' ? 10 + advKatarLv * 2 : 0;
  const totalAtkPct =
    effAtkBonusPct + rightHandPct + advKatarPct + effEdpBonusPct + (effFrenzy ? 100 : 0);
  const effectiveWeaponAtk = Math.floor(rawWeaponAtk * (1 + totalAtkPct / 100));
  const rawStatusAtk = isBow
    ? dex + Math.floor(dex / 10) ** 2 + Math.floor(str / 5) + Math.floor(luk / 5)
    : str + Math.floor(str / 10) ** 2 + Math.floor(dex / 5) + Math.floor(luk / 5);
  const statusAtk = Math.floor(rawStatusAtk * (1 + (effEdpBonusPct * 0.5 + (effFrenzy ? 50 : 0)) / 100));

  const spearBonus =
    spearMasteryLv > 0 && (weaponType === 'sword' || weaponType === 'dagger')
      ? spearMasteryLv * (weaponIsTwoHanded ? 5 : 4)
      : 0;
  const bookAtkBonus = advBookLv > 0 && weaponType === 'rod' ? advBookLv * 3 : 0;
  const katarAtkBonus = katarMasteryLv > 0 && weaponType === 'dagger' ? katarMasteryLv * 3 : 0;
  const rogueSwordBonus =
    rogueSwordLv > 0 && (weaponType === 'dagger' || weaponType === 'sword') ? rogueSwordLv * 4 : 0;
  const axeMasteryBonus =
    axeMasteryLv > 0 && (weaponType === 'axe' || weaponType === 'sword' || weaponType === 'mace')
      ? axeMasteryLv * 4
      : 0;
  const maceMasteryBonus =
    maceMasteryLv > 0 && (weaponType === 'mace' || weaponType === 'rod') ? maceMasteryLv * 4 : 0;
  const masteryBonus =
    ((weaponType === 'sword' && !weaponIsTwoHanded) || weaponType === 'dagger' ? swordMasteryLv * 4 : 0) +
    (weaponType === 'sword' && weaponIsTwoHanded ? twoHandMasteryLv * 4 : 0) +
    (autoBerserkLv > 0 ? 10 : 0) +
    (makingArrowLv > 0 && isBow ? 8 : 0) +
    spearBonus +
    bookAtkBonus +
    katarAtkBonus +
    rogueSwordBonus +
    axeMasteryBonus +
    maceMasteryBonus +
    musicLessonLv * 3 +
    danceLessonLv * 3 +
    (hiltBindingLv > 0 ? 4 : 0) +
    weaponResearchLv * 2 +
    ironTempLv * 3 +
    orideconResLv * 4 +
    dubiousSalesLv * 4 +
    ironFistLv * 4 +
    effSpiritSpheres * 3 +
    incCarryLv * 2 +
    effAuraBladeAtk +
    weaponRefineAtk +
    equipBonusAtk +
    cardBonuses.bonusAtk;

  // Pre-Renewal Weapon ATK variance: min = min(weaponAtk, dex * (0.8 + 0.2 * weaponLv))
  const weaponAtkMin =
    effectiveWeaponAtk > 0
      ? Math.min(effectiveWeaponAtk, Math.floor(dex * (0.8 + 0.2 * weaponLevel))) + masteryBonus
      : masteryBonus;
  const weaponAtkMax = effectiveWeaponAtk + masteryBonus;

  // Classic Pre-Renewal MATK (including Mystical Amplification, Mind Breaker & Bio-Alchemy Mastery!)
  const baseMatkMin = int + Math.floor(int / 7) ** 2 + bookAtkBonus;
  const baseMatkMax = int + Math.floor(int / 5) ** 2 + bookAtkBonus;
  const totalMatkPct = weaponMatkPct + equipMatkPct + effMatkBonusPct + bioAlchemyLv * 4;
  const matkMin = Math.floor(baseMatkMin * (1 + totalMatkPct / 100));
  const matkMax = Math.floor(baseMatkMax * (1 + totalMatkPct / 100));

  // Classic Pre-Renewal DEF / MDEF (including armor refine Hard DEF, Assumptio, Basilica, Full Protection, Peco Riding, Steel Body & Card bonuses)
  const hardDef =
    equipDef +
    getArmorRefineDefBonus(totalArmorRefine) +
    cardBonuses.bonusDef +
    (ridingLv > 0 ? 4 : 0) +
    steelTempLv * 2 +
    (effSteelBody ? 60 : 0) +
    (effAssumptio ? 25 : 0) +
    effBonusDef;
  const softDefBase = Math.floor(vit * 0.8) + dpLv * 2;
  const softDef = Math.floor(softDefBase * (1 + effAngelusPct / 100));
  const hardMdef =
    equipMdef +
    effEndureMdef +
    cardBonuses.bonusMdef +
    (effSteelBody ? 60 : 0) +
    (effAssumptio ? 25 : 0) +
    effBonusMdef;
  const softMdef = int + Math.floor(vit / 2);

  // Classic Pre-Renewal HIT, FLEE, Perfect Dodge, CRIT (including 2nd-class passives, buffs & Cards)
  const hit =
    char.baseLevel +
    dex +
    vultureLv +
    cavalierLv * 2 +
    weaponResearchLv * 2 +
    dubiousSalesLv * 3 +
    (weaponType === 'dagger' ? doubleAtkLv : 0) +
    cardBonuses.bonusHit +
    equipHit +
    effBonusHit;
  const flee =
    char.baseLevel +
    agi +
    improveDodgeLv * 3 +
    (backSlideLv > 0 ? 6 : 0) +
    tunnelDriveLv * 3 +
    fleeMonkLv * 2 +
    equipFlee +
    cardBonuses.bonusFlee +
    effBonusFlee;
  const perfectDodge =
    1 +
    Math.floor(luk / 10) +
    (backSlideLv > 0 ? 2 : 0) +
    equipPerfectDodge +
    cardBonuses.bonusPerfectDodge +
    effBonusPD;
  const isKatar = weaponType === 'dagger' && weaponIsTwoHanded;
  const baseCrit = Math.max(
    1,
    Math.floor(1 + luk * 0.3) +
      equipCrit +
      cardBonuses.bonusCrit +
      danceLessonLv * 2 +
      katarMasteryLv * 2 +
      orideconResLv * 2 +
      maceMasteryLv * 2 +
      effBonusCrit
  );
  // Classic RO Katar doubles final Critical Rate!
  const crit = isKatar ? Math.min(100, baseCrit * 2) : Math.min(100, baseCrit);

  // Classic Pre-Renewal ASPD (scales realistically with AGI, DEX, Book Study, Quicken/Adrenaline, Frenzy & ASPD Potions!)
  const baseAspd = meta.baseAspd[weaponType] ?? 150;
  const aspdGain = (200 - baseAspd) * ((agi * 4 + dex) / 1000);
  const rawAspd = Math.min(190, baseAspd + aspdGain);
  const activePotPct = buffs?.aspdPotionPct ?? getActiveAspdPotion(char)?.bonusPct ?? 0;
  const passiveAspdPct =
    (advBookLv > 0 && weaponType === 'rod' ? advBookLv : 0) +
    cavalierLv * 3 +
    leftHandLv * 2 +
    tunnelDriveLv * 2;
  const totalAspdBoostPct = Math.min(
    60,
    activePotPct + effAspdBuffPct + passiveAspdPct + (effFrenzy ? 30 : 0) - (effSteelBody ? 25 : 0)
  );
  const boostedAspd =
    totalAspdBoostPct !== 0
      ? 200 - (200 - rawAspd) * (1 - totalAspdBoostPct / 100)
      : rawAspd;
  const aspd = Math.max(120, Math.min(190, Math.floor(boostedAspd)));
  const attackInterval = Math.max(0.28, (200 - aspd) / 50);

  // Range in arena cells (Vulture's Eye unmistakably extends Bow range from 4.8 up to 12.0 cells at Lv 10!)
  const attackRange = isBow ? 4.8 + vultureLv * 0.72 : 1.55;

  // Classic Pre-Renewal Natural Recovery (Magnificat doubles HP/SP natural regen! Meditatio boosts SP regen!)
  const magMult = effMagnificat ? 2 : 1;
  const hpRegenAmount =
    (Math.max(1, Math.floor(maxHp / 200)) + Math.floor(vit / 5)) * magMult;
  const baseSpRegen = 1 + Math.floor(maxSp / 100) + Math.floor(int / 6);
  const spRegenAmount =
    Math.max(
      1,
      Math.floor(baseSpRegen * (1 + (cardBonuses.spRegenPct + musicLessonLv * 2 + meditatioLv * 3) / 100))
    ) * magMult;
  const hpRegenSkillAmount = hpRecLv > 0 ? hpRecLv * 5 + Math.floor((maxHp * hpRecLv * 0.2) / 100) : 0;
  const spRegenSkillAmount = spRecLv > 0 ? spRecLv * 3 + Math.floor((maxSp * spRecLv * 0.2) / 100) : 0;

  return {
    maxHp,
    maxSp,
    statusAtk,
    weaponAtkMin,
    weaponAtkMax,
    matkMin,
    matkMax,
    hardDef,
    softDef,
    hardMdef,
    softMdef,
    hit,
    flee,
    perfectDodge,
    crit,
    aspd,
    attackInterval,
    attackRange,
    weaponType,
    jobBonuses: totalJobBonuses,
    hpRegenAmount,
    spRegenAmount,
    hpRegenSkillAmount,
    spRegenSkillAmount,
    maxWeight: computeCharacterMaxWeight(char),
  };
}

export function isTwoHandedWeapon(itemId: number | undefined): boolean {
  if (!itemId) return false;
  const item = ITEMS_DB[itemId];
  return Boolean(item && (item.twoHanded || item.weaponType === 'bow'));
}

export function canEquipItem(char: PlayerCharacter, itemId: number): { ok: boolean; reason?: string } {
  const item = ITEMS_DB[itemId];
  if (!item || item.category !== 'equip' || !item.equipSlot) {
    return { ok: false, reason: 'Item não equipável.' };
  }
  if (item.reqLevel && char.baseLevel < item.reqLevel) {
    return { ok: false, reason: `Requer Base Lv ${item.reqLevel}.` };
  }
  const baseFirstJob = getBaseFirstJob(char.job);
  const baseSecondJob = getBaseSecondJob(char.job);
  if (
    item.allowedJobs &&
    !item.allowedJobs.includes(char.job) &&
    !item.allowedJobs.includes(baseFirstJob) &&
    !(baseSecondJob && item.allowedJobs.includes(baseSecondJob))
  ) {
    return { ok: false, reason: `Classe ${JOB_META[char.job].name} não pode equipar.` };
  }
  if (item.equipSlot === 'shield' && isTwoHandedWeapon(char.equipment.weapon)) {
    return {
      ok: false,
      reason: 'Não é possível equipar escudo com arma de duas mãos.',
    };
  }
  return { ok: true };
}

export function canLearnSkill(char: PlayerCharacter, skillId: string): { ok: boolean; reason?: string } {
  const sk = SKILLS_DB[skillId];
  if (!sk) return { ok: false, reason: 'Skill inválida.' };
  const skillTier = getJobTier(sk.job);
  const charTier = getJobTier(char.job);
  const baseFirstJob = getBaseFirstJob(char.job);
  const baseSecondJob = getBaseSecondJob(char.job);

  const jobMatches =
    sk.job === 'novice' ||
    sk.job === char.job ||
    (charTier !== 'novice' && sk.job === baseFirstJob) ||
    (charTier === 'second' && baseSecondJob !== null && sk.job === baseSecondJob);

  if (!jobMatches) {
    return { ok: false, reason: 'Skill de outra classe.' };
  }
  if (skillTier === 'novice' && charTier !== 'novice') {
    return { ok: false, reason: 'Skills de Aprendiz não usam pontos de classe superior.' };
  }
  if (skillTier === 'second' && charTier !== 'second') {
    return { ok: false, reason: 'Disponível apenas após a Mudança para 2ª Classe / Transclasse.' };
  }
  if (isTranscendentSecondJob(sk.job) && !isTranscendentSecondJob(char.job)) {
    return { ok: false, reason: 'Exclusiva de Transclasse (Renascido).' };
  }
  const cur = char.skills[skillId] ?? 0;
  if (cur >= sk.maxLevel) return { ok: false, reason: 'Nível máximo atingido.' };

  // Official RO skill point rules:
  // Novice / High Novice points -> Novice skills; 1st / High 1st points -> 1st-Class skills only;
  // 2nd / Trans 2nd points -> Trans 2nd + 2nd-Class + remaining 1st-Class skills!
  const availableTierPoints =
    charTier === 'second'
      ? getCharacterTierSkillPoints(char, 'second')
      : skillTier === 'novice'
        ? getCharacterTierSkillPoints(char, 'novice')
        : getCharacterTierSkillPoints(char, 'first');

  if (availableTierPoints <= 0) {
    return { ok: false, reason: 'Sem Pontos de Skill desta classe.' };
  }
  if (sk.prereqs) {
    for (const p of sk.prereqs) {
      if ((char.skills[p.skillId] ?? 0) < p.level) {
        const pName = SKILLS_DB[p.skillId]?.name ?? p.skillId;
        return { ok: false, reason: `Requer ${pName} Lv ${p.level}.` };
      }
    }
  }
  return { ok: true };
}

export function needsBasicSkillForJobChange(char: PlayerCharacter): boolean {
  return (
    (char.job === 'novice' || char.job === 'high_novice') &&
    char.jobLevel >= 10 &&
    (char.skills.nv_basic ?? 0) < 9
  );
}

// Official RO: Requires Novice / High Novice Job Lv 10 and Basic Skill Lv 9
export function canChangeFirstJob(char: PlayerCharacter): boolean {
  return (
    (char.job === 'novice' || char.job === 'high_novice') &&
    char.jobLevel >= 10 &&
    (char.skills.nv_basic ?? 0) >= 9
  );
}

// Official Pre-Renewal RO: 2nd / Trans 2nd Class unlocks at Job Lv 40~50 once all spendable 1st-Class skill points are spent
export function needsSpendFirstSkillPointsForJobChange(char: PlayerCharacter): boolean {
  return (
    getJobTier(char.job) === 'first' &&
    char.jobLevel >= 40 &&
    (char.skillPoints > 0 || getCharacterTierSkillPoints(char, 'first') > 0) &&
    canSpendSkillPoints(char)
  );
}

export function canChangeSecondJob(char: PlayerCharacter): boolean {
  return (
    getJobTier(char.job) === 'first' &&
    char.jobLevel >= 40 &&
    ((char.skillPoints === 0 && getCharacterTierSkillPoints(char, 'first') === 0) ||
      !canSpendSkillPoints(char))
  );
}

// Official Pre-Renewal RO Valkyrie Rebirth: Normal 2nd Class at Base Lv 99 & Job Lv 50 with all spendable skill points spent!
export function needsSpendSecondSkillPointsForRebirth(char: PlayerCharacter): boolean {
  return (
    isNormalSecondJob(char.job) &&
    char.baseLevel >= 99 &&
    char.jobLevel >= 50 &&
    (char.skillPoints > 0 || getCharacterTierSkillPoints(char, 'second') > 0) &&
    canSpendSkillPoints(char)
  );
}

export function canRebirth(char: PlayerCharacter): boolean {
  return (
    isNormalSecondJob(char.job) &&
    char.baseLevel >= 99 &&
    char.jobLevel >= 50 &&
    ((char.skillPoints === 0 && getCharacterTierSkillPoints(char, 'second') === 0) ||
      !canSpendSkillPoints(char))
  );
}

export function canChangeAnyJob(char: PlayerCharacter): boolean {
  return canChangeFirstJob(char) || canChangeSecondJob(char) || canRebirth(char);
}

export function applyExpGain(
  char: PlayerCharacter,
  baseExpGain: number,
  jobExpGain: number
): { char: PlayerCharacter; baseLevelsGained: number; jobLevelsGained: number } {
  const currentTier = getJobTier(char.job);
  const prevByTier: Record<JobTier, number> = char.skillPointsByTier
    ? { ...char.skillPointsByTier }
    : {
        novice: currentTier === 'novice' ? Math.max(0, char.skillPoints) : 0,
        first: currentTier === 'first' ? Math.max(0, char.skillPoints) : 0,
        second: currentTier === 'second' ? Math.max(0, char.skillPoints) : 0,
      };

  const next: PlayerCharacter = {
    ...char,
    baseStats: { ...char.baseStats },
    equipment: { ...char.equipment },
    equippedRefines: { ...(char.equippedRefines ?? {}) },
    equippedCards: { ...(char.equippedCards ?? {}) },
    skills: { ...char.skills },
    skillUseLevels: { ...(char.skillUseLevels ?? {}) },
    activeSkillLoadout: [...char.activeSkillLoadout],
    activeSkillBuffs: char.activeSkillBuffs ? [...char.activeSkillBuffs] : [],
    skillPointsByTier: prevByTier,
  };

  let baseLevelsGained = 0;
  let jobLevelsGained = 0;

  const isTrans = isTranscendentJob(next.job);
  next.baseExp += baseExpGain;
  while (next.baseLevel < 99) {
    const req = getRequiredBaseExp(next.baseLevel, isTrans);
    if (next.baseExp >= req) {
      next.baseExp -= req;
      next.baseLevel += 1;
      next.statPoints += getStatPointsOnLevelUp(next.baseLevel);
      baseLevelsGained += 1;
    } else {
      break;
    }
  }

  const maxJob = JOB_META[next.job].maxJobLevel;
  if (next.jobLevel < maxJob) {
    next.jobExp += jobExpGain;
    while (next.jobLevel < maxJob) {
      const reqJ = getRequiredJobExp(next.job, next.jobLevel);
      if (reqJ > 0 && next.jobExp >= reqJ) {
        next.jobExp -= reqJ;
        next.jobLevel += 1;
        if (next.job === 'novice' || next.job === 'high_novice') {
          const basicLv = next.skills.nv_basic ?? 0;
          const remainingNeeded = Math.max(0, 9 - basicLv - next.skillPointsByTier!.novice);
          if (remainingNeeded > 0) {
            next.skillPointsByTier!.novice += 1;
          }
          next.skillPoints = next.skillPointsByTier!.novice;
        } else {
          next.skillPointsByTier![currentTier] += 1;
          next.skillPoints = next.skillPointsByTier![currentTier];
        }
        jobLevelsGained += 1;
      } else {
        break;
      }
    }
    if (next.jobLevel >= maxJob) {
      next.jobExp = 0;
    }
  }

  // Classic RO: Leveling up fully restores HP & SP!
  if (baseLevelsGained > 0) {
    const d = computeRpgDerivedStats(next);
    next.hp = d.maxHp;
    next.sp = d.maxSp;
  }

  return { char: next, baseLevelsGained, jobLevelsGained };
}

/**
 * Official Pre-Renewal Ragnarok Online Death EXP Penalty:
 * - Lose 1% of the total EXP required for the current Base Level AND 1% for the current Job Level.
 * - Cannot de-level (clamped at 0 EXP for the current level).
 * - Novice / High Novice is officially exempt (0% EXP loss).
 */
export function applyDeathExpPenalty(char: PlayerCharacter): {
  char: PlayerCharacter;
  baseExpLost: number;
  jobExpLost: number;
  exemptNovice: boolean;
} {
  if (char.job === 'novice' || char.job === 'high_novice') {
    return {
      char,
      baseExpLost: 0,
      jobExpLost: 0,
      exemptNovice: true,
    };
  }

  const reqBase =
    char.baseLevel < 99 ? getRequiredBaseExp(char.baseLevel, isTranscendentJob(char.job)) : 0;
  const reqJob = getRequiredJobExp(char.job, char.jobLevel);

  const rawBaseLoss = reqBase > 0 ? Math.max(1, Math.floor(reqBase * 0.01)) : 0;
  const rawJobLoss = reqJob > 0 ? Math.max(1, Math.floor(reqJob * 0.01)) : 0;

  const baseExpLost = Math.min(char.baseExp, rawBaseLoss);
  const jobExpLost = Math.min(char.jobExp, rawJobLoss);

  const next: PlayerCharacter = {
    ...char,
    baseExp: Math.max(0, char.baseExp - baseExpLost),
    jobExp: Math.max(0, char.jobExp - jobExpLost),
  };

  return {
    char: next,
    baseExpLost,
    jobExpLost,
    exemptNovice: false,
  };
}

export function calculatePlayerPhysicalDamage(
  derived: RpgDerivedStats,
  mob: MonsterDef,
  skillMult = 1.0,
  element: RoElement = 'neutral',
  bonusHitPct = 0,
  flatBonus = 0,
  provokeDefCut = 0,
  canCrit = true
): { damage: number; isCrit: boolean; isMiss: boolean } {
  // Pre-Renewal HIT vs Monster FLEE (mob flee = mob.level + mob.stats.agi)
  const mobFlee = mob.level + mob.stats.agi;
  const effectiveHit = Math.floor(derived.hit * (1 + bonusHitPct / 100));
  const hitChance = Math.max(5, Math.min(100, 80 + effectiveHit - mobFlee));

  const isCrit = canCrit && Math.random() * 100 < derived.crit;
  if (!isCrit && Math.random() * 100 > hitChance) {
    return { damage: 0, isCrit: false, isMiss: true };
  }

  // Authentic RO Plant mode (Green Plant / Blue Plant: always takes 1 damage per hit)
  if (mob.def >= 100 && mob.hp <= 15) {
    return { damage: 1, isCrit, isMiss: false };
  }

  const sizePen = getWeaponSizePenalty(derived.weaponType, mob.size);
  const wAtk = isCrit
    ? derived.weaponAtkMax
    : derived.weaponAtkMin + Math.random() * Math.max(0, derived.weaponAtkMax - derived.weaponAtkMin);

  let raw = derived.statusAtk + wAtk * sizePen;
  raw = raw * skillMult + flatBonus;

  if (!isCrit) {
    const effDef = Math.max(0, mob.def * (1 - provokeDefCut));
    const softMobDef = Math.floor(mob.stats.vit * 0.5);
    raw = raw * (1 - effDef / 100) - softMobDef;
  }

  const elemMult = getPreRenewalElementMult(element, mob.element, mob.elementLevel);
  const finalDmg = Math.max(1, Math.round(raw * elemMult));
  return { damage: finalDmg, isCrit, isMiss: false };
}

export function calculatePlayerMagicDamage(
  derived: RpgDerivedStats,
  mob: MonsterDef,
  skillMult: number,
  element: RoElement
): number {
  if (mob.def >= 100 && mob.hp <= 15) {
    return 1;
  }
  const matk =
    derived.matkMin + Math.random() * Math.max(0, derived.matkMax - derived.matkMin);
  const afterDef = matk * skillMult * (1 - mob.mdef / 100) - mob.stats.int;
  const elemMult = getPreRenewalElementMult(element, mob.element, mob.elementLevel);
  return Math.max(1, Math.round(afterDef * elemMult));
}

export interface MobSwarmPenalties {
  extraAttackers: number;
  fleeCutPct: number;
  defCutPct: number;
  dmgBonusPct: number;
  hitCapPct: number;
  hitLockSec: number;
}

/**
 * Severe Pre-Renewal RO Multi-Monster ("Mobbing / Cerco") Penalty:
 * When 3+ monsters surround a character simultaneously:
 * - FLEE collapses by -15% per extra attacker (down to 0% FLEE at 9+ mobs)
 * - Hard & Soft/VIT DEF collapse by -12% per extra attacker (down to 0% DEF at 11+ mobs)
 * - Monster hit cap rises from 95% up to 100%
 * - Starting at 4+ attackers, overwhelmed posture amplifies incoming damage (+8% per mob past 3rd, up to +120%)
 * - Without Endure, rapid hits inflict brief hit-lock flinch delay
 */
export function getMobSwarmPenalties(activeAttackers: number): MobSwarmPenalties {
  const extraAttackers = Math.max(0, activeAttackers - 2);
  if (extraAttackers <= 0) {
    return {
      extraAttackers: 0,
      fleeCutPct: 0,
      defCutPct: 0,
      dmgBonusPct: 0,
      hitCapPct: 95,
      hitLockSec: 0,
    };
  }
  const fleeCutPct = Math.min(100, extraAttackers * 15);
  const defCutPct = Math.min(100, extraAttackers * 12);
  const dmgBonusPct = Math.min(120, Math.max(0, activeAttackers - 3) * 8);
  const hitCapPct = Math.min(100, 95 + extraAttackers);
  const hitLockSec = Math.min(0.28, 0.08 + extraAttackers * 0.025);
  return {
    extraAttackers,
    fleeCutPct,
    defCutPct,
    dmgBonusPct,
    hitCapPct,
    hitLockSec,
  };
}

export function calculateMonsterAttackDamage(
  mob: MonsterDef,
  derived: RpgDerivedStats,
  mult = 1.0,
  activeAttackers = 1
): { damage: number; isMiss: boolean } {
  // Perfect Dodge check first (classic RO: Perfect Dodge is unaffected by mobbing penalty)
  if (Math.random() * 100 < derived.perfectDodge) {
    return { damage: 0, isMiss: true };
  }
  const swarm = getMobSwarmPenalties(activeAttackers);
  const fleeMult = Math.max(0, 1 - swarm.fleeCutPct / 100);
  const defMult = Math.max(0, 1 - swarm.defCutPct / 100);
  const effectiveFlee = Math.floor(derived.flee * fleeMult);
  const effectiveHardDef = derived.hardDef * defMult;
  const effectiveSoftDef = Math.floor(derived.softDef * defMult);

  const mobHit = mob.level + mob.stats.dex;
  const hitChance = Math.max(5, Math.min(swarm.hitCapPct, 80 + mobHit - effectiveFlee));
  if (Math.random() * 100 > hitChance) {
    return { damage: 0, isMiss: true };
  }
  const raw = (mob.atkMin + Math.random() * (mob.atkMax - mob.atkMin)) * mult;
  const reduced = Math.max(1, raw * (1 - effectiveHardDef / 100) - effectiveSoftDef);
  const swarmMult = 1 + swarm.dmgBonusPct / 100;
  return { damage: Math.max(1, Math.round(reduced * swarmMult)), isMiss: false };
}

export interface CharacterDpsEstimate {
  physicalDps: number;
  magicDps: number;
  attacksPerSec: number;
  avgPhysicalHit: number;
  avgMatk: number;
}

/**
 * Estimates sustained Physical auto-attack DPS (including ASPD, Crit + crit damage cards,
 * Thief Double Attack, Monk Triple Attack, and Hunter Falcon Blitz) and representative
 * Magic DPS (MATK scaled by DEX/card/buff cast time reduction) against a neutral baseline target.
 */
export function estimateCharacterDps(
  char: PlayerCharacter,
  derivedInput?: RpgDerivedStats
): CharacterDpsEstimate {
  const derived = derivedInput ?? computeRpgDerivedStats(char);
  const cardBonuses = aggregateCharacterCardBonuses(char);
  const skillBuffs = aggregateActiveSkillBuffs(char);

  const avgWeaponAtk = (derived.weaponAtkMin + derived.weaponAtkMax) / 2;
  const normalDmg = Math.max(1, derived.statusAtk + avgWeaponAtk);
  const critDmg = Math.max(
    1,
    (derived.statusAtk + derived.weaponAtkMax) * (1 + (cardBonuses.critDmgPct ?? 0) / 100)
  );
  const critRate = Math.min(1, Math.max(0, derived.crit / 100));

  // Passive auto-attack procs matching pveEngine.ts
  const tripleLv = char.skills.mo_tripleattack ?? 0;
  const tripleProb = tripleLv > 0 ? Math.max(0.05, (29 - tripleLv) / 100) : 0;
  const tripleMult = tripleLv > 0 ? (100 + tripleLv * 20) / 100 : 1;

  const daLv = char.skills.tf_double ?? 0;
  const doubleProb = derived.weaponType === 'dagger' && daLv > 0 ? Math.min(1, (daLv * 5) / 100) : 0;

  const nonCritMult =
    tripleProb * tripleMult +
    (1 - tripleProb) * (doubleProb * 2 + (1 - doubleProb) * 1);

  const totalDex = char.baseStats.dex + derived.jobBonuses.dex;
  const totalInt = char.baseStats.int + derived.jobBonuses.int;
  const totalLuk = char.baseStats.luk + derived.jobBonuses.luk;

  let falconExpectedPerSwing = 0;
  if (derived.weaponType === 'bow' && (char.skills.ht_falcon ?? 0) > 0) {
    const blitzChance = Math.min(45, 5 + totalLuk * 0.35) / 100;
    const blitzLv = Math.max(1, Math.min(5, Math.ceil(char.jobLevel / 10)));
    const crowLv = char.skills.ht_steelcrow ?? 0;
    const perHit = Math.max(
      35,
      (Math.floor(totalDex / 10) + Math.floor(totalInt / 2) + crowLv * 3 + 40) * 2
    );
    falconExpectedPerSwing = blitzChance * blitzLv * perHit;
  }

  const attacksPerSec = 1 / Math.max(0.28, derived.attackInterval);
  const avgPhysicalHit =
    critRate * critDmg + (1 - critRate) * normalDmg * nonCritMult + falconExpectedPerSwing;
  const physicalDps = Math.round(avgPhysicalHit * attacksPerSec * 10) / 10;

  // Representative magic cycle: standard Lv 5 elemental bolt (5x MATK, 2.2s base cast + 0.9s after-cast)
  const avgMatk = (derived.matkMin + derived.matkMax) / 2;
  const dexCastMult = Math.max(0.2, 1 - totalDex / 150);
  const buffCastMult = Math.max(0.25, 1 - (skillBuffs.castTimeCutPct ?? 0) / 100);
  const cardCastMult = Math.max(0.25, 1 + (cardBonuses.castTimePct ?? 0) / 100);
  const castTimeSec = 2.2 * dexCastMult * buffCastMult * cardCastMult;
  const cycleSec = Math.max(0.65, castTimeSec + 0.9);
  const magicDps = Math.round(((avgMatk * 5) / cycleSec) * 10) / 10;

  return {
    physicalDps,
    magicDps,
    attacksPerSec: Math.round(attacksPerSec * 100) / 100,
    avgPhysicalHit: Math.round(avgPhysicalHit),
    avgMatk: Math.round(avgMatk),
  };
}

export interface ExpLevelPenaltyInfo {
  /** Multiplier applied to Base and Job EXP (0.1 to 1.0) */
  mult: number;
  /** Percentage of EXP gained (10 to 100) */
  pct: number;
  /** mobLevel - charBaseLevel (positive = mob is higher level) */
  levelDiff: number;
  /** Absolute level difference */
  absDiff: number;
  /** True when EXP is reduced (< 100%) */
  hasPenalty: boolean;
  /** Short human-readable summary */
  label: string;
}

/**
 * Level-Difference EXP Penalty Rule (Player-Friendly Pre-Renewal Curve):
 * - Monsters BELOW player: up to 25 levels below (mobLv >= charLv - 25) => 100% EXP (no penalty).
 *   Beyond 25 levels below, decreases gently by 5% every 5 levels, down to a minimum of 40% EXP.
 * - Monsters ABOVE player: up to 15 levels above (mobLv <= charLv + 15) => 100% EXP (no penalty).
 *   Beyond 15 levels above, decreases gently by 5% every 5 levels, down to a minimum of 50% EXP.
 */
export function getExpLevelPenaltyInfo(
  charBaseLevel: number,
  mobLevel: number
): ExpLevelPenaltyInfo {
  const safeCharLv = Math.max(1, Math.floor(charBaseLevel));
  const safeMobLv = Math.max(1, Math.floor(mobLevel));
  const levelDiff = safeMobLv - safeCharLv;
  const absDiff = Math.abs(levelDiff);

  const maxBelowFree = 25;
  const maxAboveFree = 15;

  if (levelDiff >= -maxBelowFree && levelDiff <= maxAboveFree) {
    return {
      mult: 1,
      pct: 100,
      levelDiff,
      absDiff,
      hasPenalty: false,
      label: '100% EXP (sem penalidade)',
    };
  }

  const excess = levelDiff < 0 ? Math.abs(levelDiff) - maxBelowFree : levelDiff - maxAboveFree;
  const stepsOver = Math.ceil(excess / 5);
  const minPct = levelDiff < 0 ? 40 : 50;
  const pct = Math.max(minPct, 100 - stepsOver * 5);
  const mult = pct / 100;
  return {
    mult,
    pct,
    levelDiff,
    absDiff,
    hasPenalty: true,
    label: `${pct}% EXP (-${100 - pct}% por diferença de ${absDiff} níveis)`,
  };
}

export type MapLevelMatchStatus =
  | 'town'
  | 'way_above'
  | 'above'
  | 'ideal'
  | 'below'
  | 'way_below';

export interface MapLevelEvaluation {
  status: MapLevelMatchStatus;
  statusLabel: string;
  shortLabel: string;
  minMobLevel: number;
  maxMobLevel: number;
  avgMobLevel: number;
  avgDiff: number;
  weightedExpPct: number;
  minExpPct: number;
  maxExpPct: number;
  hasPenalty: boolean;
}

/**
 * Evaluates a map's monster levels against a character's Base Level,
 * reporting whether the map is above/ideal/below level and the effective EXP penalty.
 * Calibrated for realistic solo/normal party farming where ideal monsters are up to
 * ~22 levels below and at most ~3 levels above the player's Base Level.
 */
export function evaluateMapLevelMatch(
  mapId: string,
  charBaseLevel: number,
  difficulty?: MapDifficulty
): MapLevelEvaluation {
  const map = MAPS_DB[mapId];
  if (!map || map.isTown || map.spawns.length === 0) {
    return {
      status: 'town',
      statusLabel: 'Cidade Segura',
      shortLabel: 'Cidade',
      minMobLevel: 0,
      maxMobLevel: 0,
      avgMobLevel: 0,
      avgDiff: 0,
      weightedExpPct: 100,
      minExpPct: 100,
      maxExpPct: 100,
      hasPenalty: false,
    };
  }

  const rawWeights = difficulty
    ? getDifficultySpawnWeights(mapId, difficulty)
    : map.spawns;
  const validSpawns = rawWeights
    .map((sp) => ({ sp, mob: MONSTERS_DB[sp.mobId] }))
    .filter((entry): entry is { sp: typeof rawWeights[number]; mob: MonsterDef } => Boolean(entry.mob) && entry.sp.weight > 0);

  // Exclude 0-EXP immobile plants when real monsters exist in the map
  const combatSpawns = validSpawns.filter((e) => !(e.mob.baseExp === 0 && e.mob.immobile));
  const usedSpawns = combatSpawns.length > 0 ? combatSpawns : validSpawns;

  if (usedSpawns.length === 0) {
    return {
      status: 'ideal',
      statusLabel: 'Ideal para seu nível',
      shortLabel: 'Ideal',
      minMobLevel: 1,
      maxMobLevel: 1,
      avgMobLevel: 1,
      avgDiff: 0,
      weightedExpPct: 100,
      minExpPct: 100,
      maxExpPct: 100,
      hasPenalty: false,
    };
  }

  let totalWeight = 0;
  let weightedLevelSum = 0;
  let weightedExpSum = 0;
  let minMobLevel = Infinity;
  let maxMobLevel = 0;
  let minExpPct = 100;
  let maxExpPct = 0;

  for (const { sp, mob } of usedSpawns) {
    const w = sp.weight;
    const pen = getExpLevelPenaltyInfo(charBaseLevel, mob.level);
    totalWeight += w;
    weightedLevelSum += mob.level * w;
    weightedExpSum += pen.pct * w;
    if (mob.level < minMobLevel) minMobLevel = mob.level;
    if (mob.level > maxMobLevel) maxMobLevel = mob.level;
    if (pen.pct < minExpPct) minExpPct = pen.pct;
    if (pen.pct > maxExpPct) maxExpPct = pen.pct;
  }

  const avgMobLevel = Math.round(weightedLevelSum / Math.max(1, totalWeight));
  const weightedExpPct = Math.round(weightedExpSum / Math.max(1, totalWeight));
  const avgDiff = avgMobLevel - Math.max(1, Math.floor(charBaseLevel));
  const hasPenalty = weightedExpPct < 100 || minExpPct < 100;

  let status: MapLevelMatchStatus = 'ideal';
  let statusLabel = 'Ideal para seu nível';
  let shortLabel = 'Ideal';

  if (avgDiff > 12) {
    status = 'way_above';
    statusLabel = 'Muito acima do seu nível';
    shortLabel = 'Muito acima';
  } else if (avgDiff > 3) {
    status = 'above';
    statusLabel = 'Acima do seu nível';
    shortLabel = 'Acima';
  } else if (avgDiff < -32) {
    status = 'way_below';
    statusLabel = 'Muito abaixo do seu nível';
    shortLabel = 'Muito abaixo';
  } else if (avgDiff < -22) {
    status = 'below';
    statusLabel = 'Abaixo do seu nível';
    shortLabel = 'Abaixo';
  }

  return {
    status,
    statusLabel,
    shortLabel,
    minMobLevel: Number.isFinite(minMobLevel) ? minMobLevel : avgMobLevel,
    maxMobLevel,
    avgMobLevel,
    avgDiff,
    weightedExpPct,
    minExpPct,
    maxExpPct,
    hasPenalty,
  };
}


