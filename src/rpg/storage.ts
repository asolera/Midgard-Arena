import { cardsEqual, normalizeCardList } from './cards';
import {
  ALL_MAP_DIFFICULTIES,
  HAIR_COLORS,
  ITEMS_DB,
  JOB_META,
  MAPS_DB,
  SKILLS_DB,
  getBaseFirstJob,
  getBaseSecondJob,
  getJobTier,
  getMapDifficultyGoal,
  isMapDifficultyUnlocked,
  isTranscendentJob,
} from './database';
import { computeRpgDerivedStats, isTwoHandedWeapon } from './formulas';
import {
  AccountState,
  BaseStats,
  Gender,
  HairColorId,
  JobTier,
  MapDifficulty,
  PlayerCharacter,
  RpgJobClass,
} from './types';

const STORAGE_KEY = 'midgard_ro_autobattler_v1';

export function createInitialAccountState(): AccountState {
  return {
    characters: [],
    partyIds: [],
    unlockedPartySlots: 1,
    selectedCharId: null,
    currentMapId: 'prt_fild08',
    lastVisitedMapId: null,
    unlockedMaps: ['prt_fild08'],
    savedMapId: 'prt_fild08',
    firstBattleCompleted: false,
    explorationPoints: 0,
    mapExploration: { prt_fild08: 0 },
    mapDifficultyProgress: {
      prt_fild08: { easy: 0, medium: 0, hard: 0, insane: 0, inferno1: 0, inferno2: 0 },
    },
    mapProgressUnit: 'kills',
    mapCompletedDifficulties: {},
    mapClaimedMasteryRewards: {},
    selectedMapDifficulty: { prt_fild08: 'easy' },
    inventory: [],
    storage: [],
    zeny: 0,
    bestiary: {
      1002: { mobId: 1002, encountered: false, defeatedCount: 0, discoveredDrops: [] },
      1063: { mobId: 1063, encountered: false, defeatedCount: 0, discoveredDrops: [] },
      1007: { mobId: 1007, encountered: false, defeatedCount: 0, discoveredDrops: [] },
      1008: { mobId: 1008, encountered: false, defeatedCount: 0, discoveredDrops: [] },
    },
    worldHotbar: Array.from({ length: 10 }, () => null),
    favoriteMaps: [],
    favoriteItems: [],
    achievementPoints: 0,
    claimedAchievements: [],
    playedJobs: [],
    totalRebirths: 0,
    maxZenyHeld: 0,
    totalZenyEarned: 0,
    boxesOpened: 0,
    discoveredCardIds: [],
    maxRefineAchieved: 0,
    reachedNormal99: false,
    reachedTrans99: false,
    arenaClearedTiers: [],
    arenaTotalWins: 0,
    arenaTotalMatches: 0,
    arenaDefeatedBossIds: [],
    arenaMinibossWins: 0,
    arenaMvpWins: 0,
  };
}

export function createNoviceCharacter(params: {
  name: string;
  gender: Gender;
  hairStyle: number;
  hairColor: HairColorId;
  baseStats: BaseStats;
}): PlayerCharacter {
  const char: PlayerCharacter = {
    id: `char_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: params.name.trim(),
    gender: params.gender,
    hairStyle: params.hairStyle,
    hairColor: HAIR_COLORS.some((c) => c.id === params.hairColor) ? params.hairColor : 'blonde',
    job: 'novice',
    baseLevel: 1,
    baseExp: 0,
    jobLevel: 1,
    jobExp: 0,
    statPoints: 0,
    skillPoints: 0,
    skillPointsByTier: { novice: 0, first: 0, second: 0 },
    baseStats: { ...params.baseStats },
    hp: 40,
    sp: 11,
    // Authentic Novice starting equipment: Knife [3] (1201) + Cotton Shirt (2301)
    equipment: {
      weapon: 1201,
      armor: 2301,
    },
    equippedRefines: {},
    equippedCards: {},
    // Official RO: Novice starts at Job Lv 1 with Basic Skill Lv 0 (9 job ups -> Basic Skill Lv 9 -> 1st Job Change)
    // First Aid is a Platinum/Quest skill (doesn't consume skill points)
    skills: {
      nv_basic: 0,
      nv_firstaid: 1,
    },
    skillUseLevels: {},
    activeSkillLoadout: ['nv_firstaid'],
    combatMode: 'active',
    tacticalMode: 'normal',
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

export function loadAccountState(): AccountState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAccountState();
    const parsed = JSON.parse(raw) as AccountState;
    if (!parsed || !Array.isArray(parsed.characters)) return createInitialAccountState();
    // Ensure bestiary keys exist
    const base = createInitialAccountState();
    const validIds = new Set(parsed.characters.map((c) => c.id));
    let partyIds = Array.isArray(parsed.partyIds)
      ? parsed.partyIds.filter((id) => validIds.has(id)).slice(0, 4)
      : [];
    const unlockedPartySlots =
      typeof parsed.unlockedPartySlots === 'number'
        ? Math.max(1, Math.min(4, Math.floor(parsed.unlockedPartySlots)))
        : Math.max(1, Math.min(4, partyIds.length || 1));
    partyIds = partyIds.slice(0, unlockedPartySlots);
    if (partyIds.length === 0 && parsed.characters.length > 0) {
      partyIds = [parsed.characters[0].id];
    }
    // Enforce rule: Transcendent and Non-Transcendent characters cannot be in the same party
    if (partyIds.length > 1) {
      const charById = new Map(parsed.characters.map((c) => [c.id, c]));
      const leadChar = charById.get(partyIds[0]);
      if (leadChar) {
        const leadIsTrans = isTranscendentJob(leadChar.job);
        partyIds = partyIds.filter((id) => {
          const ch = charById.get(id);
          return ch ? isTranscendentJob(ch.job) === leadIsTrans : false;
        });
      }
    }
    const mergedMapExploration = { ...base.mapExploration, ...(parsed.mapExploration ?? {}) };
    const totalEarnedExploration = Object.values(mergedMapExploration).reduce(
      (sum, v) => sum + (typeof v === 'number' ? v : 0),
      0
    );
    const explorationPoints =
      typeof parsed.explorationPoints === 'number'
        ? Math.max(0, Math.floor(parsed.explorationPoints))
        : totalEarnedExploration;

    // Migrate & normalize 4-tier map difficulty progress, completed difficulties, claimed rewards, and selection
    const mapDifficultyProgress: Record<string, Record<MapDifficulty, number>> = {};
    const mapCompletedDifficulties: Record<string, MapDifficulty[]> = {};
    const mapClaimedMasteryRewards: Record<string, MapDifficulty[]> = {};
    const selectedMapDifficulty: Record<string, MapDifficulty> = {};
    const hasClaimedField = parsed.mapClaimedMasteryRewards != null;

    const allMapIds = new Set<string>([
      ...Object.keys(MAPS_DB),
      ...Object.keys(mergedMapExploration),
      ...Object.keys(parsed.mapDifficultyProgress ?? {}),
    ]);

    const isValidDiff = (d: unknown): d is MapDifficulty =>
      d === 'easy' ||
      d === 'medium' ||
      d === 'hard' ||
      d === 'insane' ||
      d === 'inferno1' ||
      d === 'inferno2';

    const isLegacyPointsUnit = parsed.mapProgressUnit !== 'kills';

    for (const mapId of allMapIds) {
      const mapDef = MAPS_DB[mapId];
      if (!mapDef || mapDef.isTown) continue;
      const savedProg = parsed.mapDifficultyProgress?.[mapId];
      const completedSet = new Set<MapDifficulty>(
        Array.isArray(parsed.mapCompletedDifficulties?.[mapId])
          ? parsed.mapCompletedDifficulties[mapId].filter(isValidDiff)
          : []
      );
      const easyGoal = getMapDifficultyGoal(mapId, 'easy');
      const medGoal = getMapDifficultyGoal(mapId, 'medium');
      const hardGoal = getMapDifficultyGoal(mapId, 'hard');
      const insaneGoal = getMapDifficultyGoal(mapId, 'insane');

      const normalizeProg = (raw: number, goal: number, diff: MapDifficulty): number => {
        const clean = Math.max(0, Math.floor(raw));
        if (!isLegacyPointsUnit) return clean;
        const converted = Math.floor(clean / 10);
        if (completedSet.has(diff)) return Math.max(goal, converted);
        return goal > 1 ? Math.min(goal - 1, converted) : converted;
      };

      const legacyVal = Math.max(0, Math.floor(mergedMapExploration[mapId] ?? 0));
      const easyVal = normalizeProg(
        typeof savedProg?.easy === 'number' ? savedProg.easy : legacyVal,
        easyGoal,
        'easy'
      );
      const mediumVal = normalizeProg(
        typeof savedProg?.medium === 'number' ? savedProg.medium : 0,
        medGoal,
        'medium'
      );
      const hardVal = normalizeProg(
        typeof savedProg?.hard === 'number' ? savedProg.hard : 0,
        hardGoal,
        'hard'
      );
      const insaneVal = normalizeProg(
        typeof savedProg?.insane === 'number' ? savedProg.insane : 0,
        insaneGoal,
        'insane'
      );
      const inferno1Val =
        typeof savedProg?.inferno1 === 'number' ? Math.max(0, Math.floor(savedProg.inferno1)) : 0;
      const inferno2Val =
        typeof savedProg?.inferno2 === 'number' ? Math.max(0, Math.floor(savedProg.inferno2)) : 0;

      mapDifficultyProgress[mapId] = {
        easy: easyVal,
        medium: mediumVal,
        hard: hardVal,
        insane: insaneVal,
        inferno1: inferno1Val,
        inferno2: inferno2Val,
      };

      if (easyGoal > 0 && easyVal >= easyGoal) completedSet.add('easy');
      if (medGoal > 0 && mediumVal >= medGoal && completedSet.has('easy')) completedSet.add('medium');
      if (hardGoal > 0 && hardVal >= hardGoal && completedSet.has('medium')) completedSet.add('hard');
      if (insaneGoal > 0 && insaneVal >= insaneGoal && completedSet.has('hard')) {
        completedSet.add('insane');
      }
      if (inferno1Val >= 1 && completedSet.has('insane')) {
        completedSet.add('inferno1');
      }
      if (inferno2Val >= 1 && completedSet.has('inferno1')) {
        completedSet.add('inferno2');
      }

      const completedArr: MapDifficulty[] = ALL_MAP_DIFFICULTIES.filter((d) =>
        completedSet.has(d)
      );
      if (completedArr.length > 0) {
        mapCompletedDifficulties[mapId] = completedArr;
      }

      if (hasClaimedField) {
        const claimedArr = Array.isArray(parsed.mapClaimedMasteryRewards?.[mapId])
          ? parsed.mapClaimedMasteryRewards[mapId].filter(isValidDiff)
          : [];
        if (claimedArr.length > 0) {
          mapClaimedMasteryRewards[mapId] = claimedArr;
        }
      } else if (completedArr.length > 0) {
        // Legacy save migration: previously completed difficulties were auto-rewarded
        mapClaimedMasteryRewards[mapId] = [...completedArr];
      }

      const rawSel = parsed.selectedMapDifficulty?.[mapId];
      const validSel: MapDifficulty =
        rawSel && isValidDiff(rawSel) && isMapDifficultyUnlocked(completedArr, rawSel)
          ? rawSel
          : 'easy';
      selectedMapDifficulty[mapId] = validSel;
    }

    const remapLegacyMapId = (id: string | undefined): string => {
      if (!id) return 'prt_fild08';
      if (id === 'moc_fild20') return 'moc_fild10';
      if (id === 'moc_fild21') return 'moc_fild06';
      if (id === 'moc_fild22') return 'moc_fild05';
      return MAPS_DB[id] ? id : 'morocc';
    };

    const currentMapId = remapLegacyMapId(parsed.currentMapId);
    const rawLastVisited =
      typeof parsed.lastVisitedMapId === 'string' && parsed.lastVisitedMapId.length > 0
        ? remapLegacyMapId(parsed.lastVisitedMapId)
        : null;
    const lastVisitedMapId = rawLastVisited && MAPS_DB[rawLastVisited] ? rawLastVisited : null;
    const unlockedMaps = Array.isArray(parsed.unlockedMaps)
      ? Array.from(
          new Set([
            'prt_fild08',
            ...parsed.unlockedMaps
              .map((id) => remapLegacyMapId(id))
              .filter((id) => Boolean(MAPS_DB[id])),
          ])
        )
      : ['prt_fild08'];
    const savedMapId =
      typeof parsed.savedMapId === 'string' && parsed.savedMapId.length > 0
        ? remapLegacyMapId(parsed.savedMapId)
        : 'prt_fild08';
    const storage = Array.isArray(parsed.storage)
      ? parsed.storage.filter((e) => e && Boolean(ITEMS_DB[e.itemId]))
      : [];

    // Normalize skill points per job tier so legacy saves match exact RO progression:
    // Job Lv 1 = 0 earned pts; each Job Lv up grants +1 pt for that tier only.
    // Also sanitize any legacy character wearing both a 2-handed weapon and a shield or removed Ep 12+ items.
    const sanitizedInventory = Array.isArray(parsed.inventory)
      ? parsed.inventory
          .filter((e) => e && Boolean(ITEMS_DB[e.itemId]))
          .map((e) => ({ ...e }))
      : [];

    const normalizedChars: PlayerCharacter[] = parsed.characters.map((c) => {
      const tier: JobTier = getJobTier(c.job);
      const maxEarnedInTier = Math.max(0, (c.jobLevel ?? 1) - 1);
      const baseFirst = getBaseFirstJob(c.job);
      const baseSecond = getBaseSecondJob(c.job);
      let spentInTier = 0;
      if (tier === 'novice') {
        spentInTier = Math.max(0, c.skills?.nv_basic ?? 0);
      } else if (tier === 'first') {
        for (const [skId, lv] of Object.entries(c.skills ?? {})) {
          const def = SKILLS_DB[skId];
          if (def && (def.job === c.job || def.job === baseFirst) && getJobTier(def.job) === 'first') {
            spentInTier += Math.max(0, lv);
          }
        }
      } else {
        for (const [skId, lv] of Object.entries(c.skills ?? {})) {
          const def = SKILLS_DB[skId];
          if (
            def &&
            (def.job === c.job || (baseSecond && def.job === baseSecond)) &&
            getJobTier(def.job) === 'second'
          ) {
            spentInTier += Math.max(0, lv);
          }
        }
      }
      const rawCurrentPts =
        c.skillPointsByTier && typeof c.skillPointsByTier[tier] === 'number'
          ? c.skillPointsByTier[tier]
          : c.skillPoints ?? 0;
      const maxRemainingInTier = Math.max(0, maxEarnedInTier - spentInTier);
      const safeTierPts =
        tier === 'novice'
          ? maxRemainingInTier
          : Math.max(0, Math.min(rawCurrentPts, maxRemainingInTier));

      const nextEquipment = { ...(c.equipment ?? {}) };
      for (const slotKey of Object.keys(nextEquipment) as (keyof typeof nextEquipment)[]) {
        const eqId = nextEquipment[slotKey];
        if (eqId && !ITEMS_DB[eqId]) {
          delete nextEquipment[slotKey];
        }
      }
      const nextRefines: Partial<Record<keyof typeof nextEquipment, number>> = {
        ...(c.equippedRefines ?? {}),
      };
      const nextCards: Partial<Record<keyof typeof nextEquipment, number[]>> = {};
      if (c.equippedCards && typeof c.equippedCards === 'object') {
        for (const slotKey of Object.keys(c.equippedCards) as (keyof typeof nextEquipment)[]) {
          const norm = normalizeCardList(c.equippedCards[slotKey]).filter((cid) =>
            Boolean(ITEMS_DB[cid])
          );
          if (norm.length > 0) nextCards[slotKey] = norm;
        }
      }
      if (isTwoHandedWeapon(nextEquipment.weapon) && nextEquipment.shield) {
        const removedShieldId = nextEquipment.shield;
        const removedShieldRef = Math.max(0, Math.floor(nextRefines.shield ?? 0));
        const removedShieldCards = normalizeCardList(nextCards.shield);
        delete nextEquipment.shield;
        delete nextRefines.shield;
        delete nextCards.shield;
        const existingEntry = sanitizedInventory.find(
          (e) =>
            e.itemId === removedShieldId &&
            (e.refine ?? 0) === removedShieldRef &&
            cardsEqual(e.cards, removedShieldCards)
        );
        if (existingEntry) {
          existingEntry.quantity += 1;
        } else {
          sanitizedInventory.push({
            itemId: removedShieldId,
            quantity: 1,
            ...(removedShieldRef > 0 ? { refine: removedShieldRef } : {}),
            ...(removedShieldCards.length > 0 ? { cards: removedShieldCards } : {}),
          });
        }
      }
      // Migrate legacy Middle/Lower headgears previously stored in headTop
      if (nextEquipment.headTop) {
        const hgItem = ITEMS_DB[nextEquipment.headTop];
        if (hgItem && (hgItem.equipSlot === 'headMid' || hgItem.equipSlot === 'headLow')) {
          const targetSlot = hgItem.equipSlot;
          const legacyId = nextEquipment.headTop;
          const legacyRef = Math.max(0, Math.floor(nextRefines.headTop ?? 0));
          const legacyCards = normalizeCardList(nextCards.headTop);
          delete nextEquipment.headTop;
          delete nextRefines.headTop;
          delete nextCards.headTop;
          if (!nextEquipment[targetSlot]) {
            nextEquipment[targetSlot] = legacyId;
            if (legacyCards.length > 0) nextCards[targetSlot] = legacyCards;
          } else {
            const existingEntry = sanitizedInventory.find(
              (e) =>
                e.itemId === legacyId &&
                (e.refine ?? 0) === legacyRef &&
                cardsEqual(e.cards, legacyCards)
            );
            if (existingEntry) {
              existingEntry.quantity += 1;
            } else {
              sanitizedInventory.push({
                itemId: legacyId,
                quantity: 1,
                ...(legacyRef > 0 ? { refine: legacyRef } : {}),
                ...(legacyCards.length > 0 ? { cards: legacyCards } : {}),
              });
            }
          }
        }
      }
      // Remove orphan refines & cards for empty slots
      for (const slotKey of Object.keys(nextRefines) as (keyof typeof nextEquipment)[]) {
        const val = nextRefines[slotKey];
        if (!nextEquipment[slotKey] || typeof val !== 'number' || val <= 0) {
          delete nextRefines[slotKey];
        } else {
          nextRefines[slotKey] = Math.min(10, Math.floor(val));
        }
      }
      for (const slotKey of Object.keys(nextCards) as (keyof typeof nextEquipment)[]) {
        if (!nextEquipment[slotKey]) {
          delete nextCards[slotKey];
        }
      }

      const nextUseLevels: Record<string, number> = {};
      if (c.skillUseLevels && typeof c.skillUseLevels === 'object') {
        for (const [skId, lv] of Object.entries(c.skillUseLevels)) {
          const learned = c.skills?.[skId] ?? 0;
          if (learned > 0 && typeof lv === 'number' && lv >= 1) {
            nextUseLevels[skId] = Math.min(learned, Math.floor(lv));
          }
        }
      }

      const normalizedMode =
        c.combatMode === 'support' || c.combatMode === 'magic' ? c.combatMode : 'active';
      const normalizedTactical =
        c.tacticalMode === 'frontline' ||
        c.tacticalMode === 'backline' ||
        c.tacticalMode === 'highest_atk' ||
        c.tacticalMode === 'highest_hp'
          ? c.tacticalMode
          : 'normal';
      const nowMs = Date.now();
      const validAspdBuff =
        c.aspdPotionBuff &&
        typeof c.aspdPotionBuff.expiresAt === 'number' &&
        c.aspdPotionBuff.expiresAt > nowMs &&
        typeof c.aspdPotionBuff.bonusPct === 'number'
          ? c.aspdPotionBuff
          : null;
      const validSkillBuffs = Array.isArray(c.activeSkillBuffs)
        ? c.activeSkillBuffs.filter(
            (b) => b && typeof b.expiresAt === 'number' && b.expiresAt > nowMs
          )
        : [];

      return {
        ...c,
        equipment: nextEquipment,
        equippedRefines: nextRefines,
        equippedCards: nextCards,
        skillUseLevels: nextUseLevels,
        combatMode: normalizedMode,
        tacticalMode: normalizedTactical,
        aspdPotionBuff: validAspdBuff,
        activeSkillBuffs: validSkillBuffs,
        skillPoints: safeTierPts,
        skillPointsByTier: {
          novice: tier === 'novice' ? safeTierPts : 0,
          first: tier === 'first' ? safeTierPts : 0,
          second: tier === 'second' ? safeTierPts : 0,
        },
      };
    });

    // Backfill achievement progression from existing roster, inventory, storage & bestiary
    const playedJobsSet = new Set<RpgJobClass>();
    if (Array.isArray(parsed.playedJobs)) {
      for (const j of parsed.playedJobs) {
        if (typeof j === 'string' && JOB_META[j as RpgJobClass]) {
          playedJobsSet.add(j as RpgJobClass);
        }
      }
    }
    let inferredRebirths = 0;
    let reachedNormal99 = Boolean(parsed.reachedNormal99);
    let reachedTrans99 = Boolean(parsed.reachedTrans99);
    let maxRefineAchieved =
      typeof parsed.maxRefineAchieved === 'number'
        ? Math.max(0, Math.floor(parsed.maxRefineAchieved))
        : 0;
    const discoveredCardsSet = new Set<number>();
    if (Array.isArray(parsed.discoveredCardIds)) {
      for (const cid of parsed.discoveredCardIds) {
        if (typeof cid === 'number' && ITEMS_DB[cid]?.category === 'card') {
          discoveredCardsSet.add(cid);
        }
      }
    }

    for (const c of normalizedChars) {
      playedJobsSet.add(c.job);
      if (c.rebirthFromJob && JOB_META[c.rebirthFromJob]) {
        playedJobsSet.add(c.rebirthFromJob);
        playedJobsSet.add(getBaseFirstJob(c.rebirthFromJob));
      }
      const firstBase = getBaseFirstJob(c.job);
      if (firstBase !== 'novice') playedJobsSet.add(firstBase);
      const isTrans = isTranscendentJob(c.job);
      if (isTrans) {
        inferredRebirths += 1;
        reachedNormal99 = true;
        if (c.baseLevel >= 99) reachedTrans99 = true;
      } else if (c.baseLevel >= 99) {
        reachedNormal99 = true;
      }
      for (const refVal of Object.values(c.equippedRefines ?? {})) {
        if (typeof refVal === 'number' && refVal > maxRefineAchieved) {
          maxRefineAchieved = refVal;
        }
      }
      for (const cardArr of Object.values(c.equippedCards ?? {})) {
        for (const cid of cardArr ?? []) {
          if (ITEMS_DB[cid]?.category === 'card') discoveredCardsSet.add(cid);
        }
      }
    }
    for (const invEntry of [...sanitizedInventory, ...storage]) {
      if (ITEMS_DB[invEntry.itemId]?.category === 'card') {
        discoveredCardsSet.add(invEntry.itemId);
      }
      if (typeof invEntry.refine === 'number' && invEntry.refine > maxRefineAchieved) {
        maxRefineAchieved = invEntry.refine;
      }
      for (const cid of invEntry.cards ?? []) {
        if (ITEMS_DB[cid]?.category === 'card') discoveredCardsSet.add(cid);
      }
    }
    const mergedBestiary = { ...base.bestiary, ...(parsed.bestiary ?? {}) };
    for (const bEntry of Object.values(mergedBestiary)) {
      for (const dropId of bEntry?.discoveredDrops ?? []) {
        if (ITEMS_DB[dropId]?.category === 'card') discoveredCardsSet.add(dropId);
      }
    }
    const currentZeny = typeof parsed.zeny === 'number' ? Math.max(0, Math.floor(parsed.zeny)) : 0;
    const maxZenyHeld = Math.max(
      currentZeny,
      typeof parsed.maxZenyHeld === 'number' ? Math.max(0, Math.floor(parsed.maxZenyHeld)) : 0
    );
    const totalZenyEarned = Math.max(
      maxZenyHeld,
      typeof parsed.totalZenyEarned === 'number'
        ? Math.max(0, Math.floor(parsed.totalZenyEarned))
        : 0
    );

    return {
      ...base,
      ...parsed,
      currentMapId,
      lastVisitedMapId,
      characters: normalizedChars,
      inventory: sanitizedInventory,
      partyIds,
      unlockedPartySlots,
      explorationPoints,
      unlockedMaps,
      savedMapId,
      storage,
      bestiary: mergedBestiary,
      mapExploration: mergedMapExploration,
      mapDifficultyProgress,
      mapProgressUnit: 'kills',
      mapCompletedDifficulties,
      mapClaimedMasteryRewards,
      selectedMapDifficulty,
      worldHotbar: Array.from({ length: 10 }, (_, i) => {
        const rawId = Array.isArray(parsed.worldHotbar) ? parsed.worldHotbar[i] : null;
        return typeof rawId === 'number' && ITEMS_DB[rawId]?.category === 'usable' ? rawId : null;
      }),
      favoriteMaps: Array.isArray(parsed.favoriteMaps)
        ? Array.from(
            new Set(
              parsed.favoriteMaps
                .filter((id): id is string => typeof id === 'string')
                .map((id) => remapLegacyMapId(id))
                .filter((id) => Boolean(MAPS_DB[id]))
            )
          )
        : [],
      favoriteItems: Array.isArray(parsed.favoriteItems)
        ? Array.from(
            new Set(
              parsed.favoriteItems.filter(
                (id): id is number => typeof id === 'number' && Boolean(ITEMS_DB[id])
              )
            )
          )
        : [],
      achievementPoints:
        typeof parsed.achievementPoints === 'number'
          ? Math.max(0, Math.floor(parsed.achievementPoints))
          : 0,
      claimedAchievements: Array.isArray(parsed.claimedAchievements)
        ? Array.from(
            new Set(parsed.claimedAchievements.filter((id): id is string => typeof id === 'string'))
          )
        : [],
      playedJobs: Array.from(playedJobsSet),
      totalRebirths: Math.max(
        inferredRebirths,
        typeof parsed.totalRebirths === 'number' ? Math.max(0, Math.floor(parsed.totalRebirths)) : 0
      ),
      maxZenyHeld,
      totalZenyEarned,
      boxesOpened:
        typeof parsed.boxesOpened === 'number' ? Math.max(0, Math.floor(parsed.boxesOpened)) : 0,
      discoveredCardIds: Array.from(discoveredCardsSet),
      maxRefineAchieved,
      reachedNormal99,
      reachedTrans99,
      arenaClearedTiers: Array.isArray(parsed.arenaClearedTiers)
        ? Array.from(
            new Set(
              parsed.arenaClearedTiers
                .filter((t): t is number => typeof t === 'number' && Number.isInteger(t) && t >= 1 && t <= 10)
            )
          ).sort((a, b) => a - b)
        : [],
      arenaTotalWins:
        typeof parsed.arenaTotalWins === 'number'
          ? Math.max(0, Math.floor(parsed.arenaTotalWins))
          : 0,
      arenaTotalMatches:
        typeof parsed.arenaTotalMatches === 'number'
          ? Math.max(0, Math.floor(parsed.arenaTotalMatches))
          : 0,
      arenaDefeatedBossIds: Array.isArray(parsed.arenaDefeatedBossIds)
        ? Array.from(
            new Set(
              parsed.arenaDefeatedBossIds.filter(
                (id): id is number => typeof id === 'number' && Number.isInteger(id) && id > 0
              )
            )
          )
        : [],
      arenaMinibossWins:
        typeof parsed.arenaMinibossWins === 'number'
          ? Math.max(0, Math.floor(parsed.arenaMinibossWins))
          : 0,
      arenaMvpWins:
        typeof parsed.arenaMvpWins === 'number'
          ? Math.max(0, Math.floor(parsed.arenaMvpWins))
          : 0,
    };
  } catch {
    return createInitialAccountState();
  }
}

export function saveAccountState(state: AccountState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}
