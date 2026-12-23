import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, Compass, Gift, MapPin, Sparkles, X } from 'lucide-react';
import { PvpPocMode } from './components/PvpPocMode';
import { roAudio } from './game/audio';
import { AchievementsModal } from './rpg/components/AchievementsModal';
import { ArenaBattleView, ArenaCompletionResult } from './rpg/components/ArenaBattleView';
import { ArenaModal } from './rpg/components/ArenaModal';
import { CharacterSelectScreen } from './rpg/components/CharacterSelectScreen';
import { GameLoadingScreen } from './rpg/components/GameLoadingScreen';
import { HeroSpritePreview } from './rpg/components/HeroSpritePreview';
import { PronteraNpcModal, RefineActionResult } from './rpg/components/PronteraNpcModal';
import { PveBattleView } from './rpg/components/PveBattleView';
import {
  ActiveRpgWindow,
  CompoundCardTarget,
  RpgWindowId,
  RpgWindows,
} from './rpg/components/RpgWindows';
import { WorldMapHub } from './rpg/components/WorldMapHub';
import {
  clearWorldTutorialSeen,
  hasSeenWorldTutorial,
  markWorldTutorialSeen,
  TutorialTargetId,
  WorldMapTutorial,
} from './rpg/components/WorldMapTutorial';
import { evaluateAllAchievements } from './rpg/achievements';
import {
  ARENA_BOSS_DROP_RATE,
  ARENA_TIERS,
  ArenaMode,
  getArenaBossEntry,
  getArenaTierDef,
  isArenaBossUnlocked,
  isArenaTierUnlocked,
} from './rpg/arena';
import { ArenaBattleReport } from './rpg/arenaEngine';
import {
  CARD_COMPOUND_LABELS,
  CARD_EFFECTS_DB,
  cardsEqual,
  doesCardFitEquipSlot,
  normalizeCardList,
} from './rpg/cards';
import {
  ALL_MAP_DIFFICULTIES,
  DEATH_COOLDOWN_MS,
  DROP_RATE_MULTIPLIER,
  EXP_RATE_MULTIPLIER,
  ITEMS_DB,
  JOB_META,
  KAFRA_INSTANT_RECOVERY_FEE,
  KAFRA_STORAGE_FEE,
  MAPS_DB,
  MAX_ACTIVE_BATTLE_SKILLS,
  MAX_KAFRA_STORAGE_SLOTS,
  MAX_PARTY_SLOTS,
  MONSTERS_DB,
  PARTY_SLOT_UNLOCK_COSTS,
  REBIRTH_ZENY_COST,
  SKILLS_DB,
  STARTER_ARCHER_ARROWS,
  getAverageMapMobLevel,
  getBaseFirstJob,
  getFirstJobOptions,
  getJobTier,
  getMapBgmTrack,
  getMapDifficultyGoal,
  getMapMasteryReward,
  getNextMapDifficulty,
  getSecondJobOptions,
  getTravelDurationRangeSec,
  isInfernoDifficulty,
  isMapDifficultyUnlocked,
  isMysteryBoxItem,
  isTranscendentJob,
  MysteryBoxRollResult,
  rollMysteryBoxItem,
} from './rpg/database';
import {
  applyDeathExpPenalty,
  applyExpGain,
  calcRefundableStatPoints,
  canChangeFirstJob,
  canChangeSecondJob,
  canEquipItem,
  canLearnSkill,
  canRebirth,
  computeRpgDerivedStats,
  computeTotalAccountWeight,
  formatItemWithRefine,
  getCharacterTierSkillPoints,
  getEffectiveNpcSellPrice,
  getRefineConfig,
  getRequiredBaseExp,
  getRequiredJobExp,
  getStatUpgradeCost,
  isTwoHandedWeapon,
} from './rpg/formulas';
import { autoEquipActiveParty } from './rpg/autoEquip';
import { generateEncounterMobIds } from './rpg/pveEngine';
import { preloadInitialGameAssets } from './rpg/rpgSprites';
import {
  createInitialAccountState,
  createNoviceCharacter,
  loadAccountState,
  saveAccountState,
} from './rpg/storage';
import {
  AccountState,
  BaseStats,
  BattleReport,
  CombatMode,
  EquipSlot,
  Gender,
  HairColorId,
  InventoryEntry,
  JobTier,
  MapDifficulty,
  MapMasteryEarned,
  MAX_ACCOUNT_CHARACTERS,
  PartyMemberBattleReport,
  PlayerCharacter,
  PronteraNpcId,
  RpgJobClass,
  TacticalMode,
} from './rpg/types';

type AppScreen = 'CHAR_SELECT' | 'WORLD_MAP' | 'PVE_BATTLE' | 'ARENA_BATTLE' | 'PVP_POC';

function addInventoryItems(
  inv: InventoryEntry[],
  itemId: number,
  quantity: number,
  refine?: number,
  cards?: number[]
): InventoryEntry[] {
  if (quantity <= 0) return inv;
  const ref = refine && refine > 0 ? Math.floor(refine) : 0;
  const normCards = normalizeCardList(cards);
  const next = inv.map((e) => ({ ...e, ...(e.cards ? { cards: [...e.cards] } : {}) }));
  const found = next.find(
    (e) => e.itemId === itemId && (e.refine ?? 0) === ref && cardsEqual(e.cards, normCards)
  );
  if (found) found.quantity += quantity;
  else {
    next.push({
      itemId,
      quantity,
      ...(ref > 0 ? { refine: ref } : {}),
      ...(normCards.length > 0 ? { cards: normCards } : {}),
    });
  }
  return next;
}

function removeInventoryItem(
  inv: InventoryEntry[],
  itemId: number,
  quantity = 1,
  refine?: number,
  cards?: number[]
): InventoryEntry[] {
  const ref = refine && refine > 0 ? Math.floor(refine) : 0;
  const normCards = normalizeCardList(cards);
  return inv
    .map((e) =>
      e.itemId === itemId && (e.refine ?? 0) === ref && cardsEqual(e.cards, normCards)
        ? { ...e, quantity: e.quantity - quantity }
        : e
    )
    .filter((e) => e.quantity > 0);
}

export default function App() {
  const [account, setAccount] = useState<AccountState>(() => loadAccountState());
  const [screen, setScreen] = useState<AppScreen>('CHAR_SELECT');
  const [bootState, setBootState] = useState<{
    done: boolean;
    fading: boolean;
    progress: number;
    stage: string;
  }>({
    done: false,
    fading: false,
    progress: 8,
    stage: 'Iniciando Rune-Midgarts...',
  });
  const [charSelectOpenCreate, setCharSelectOpenCreate] = useState(false);
  const [prevScreenBeforePvp, setPrevScreenBeforePvp] = useState<AppScreen>('CHAR_SELECT');
  const [openWindows, setOpenWindows] = useState<RpgWindowId[]>([]);
  const closeAllWindows = useCallback(() => setOpenWindows([]), []);
  const closeWindow = useCallback((win: RpgWindowId) => {
    setOpenWindows((prev) => prev.filter((w) => w !== win));
  }, []);
  const focusWindow = useCallback((win: RpgWindowId) => {
    setOpenWindows((prev) => (prev[prev.length - 1] === win ? prev : [...prev.filter((w) => w !== win), win]));
  }, []);
  const openOrFocusWindow = useCallback((win: ActiveRpgWindow) => {
    if (!win) {
      setOpenWindows([]);
      return;
    }
    const multiSet: RpgWindowId[] = ['status', 'equipment', 'inventory'];
    setOpenWindows((prev) => {
      if (multiSet.includes(win)) {
        // Keep status/equipment/inventory simultaneously open, closing modal-only overlays
        const kept = prev.filter((w) => multiSet.includes(w) && w !== win);
        return [...kept, win];
      }
      // Exclusive windows (skills / party / jobChange) open cleanly on top
      return [win];
    });
  }, []);
  const [activeNpc, setActiveNpc] = useState<PronteraNpcId | null>(null);
  const [activeEncounterMobs, setActiveEncounterMobs] = useState<number[]>([1002]);
  const [activeEncounterDifficulty, setActiveEncounterDifficulty] =
    useState<MapDifficulty>('easy');
  const [battlePartySnapshot, setBattlePartySnapshot] = useState<PlayerCharacter[]>([]);
  const [battleRemainingWeight, setBattleRemainingWeight] = useState<number>(2000);
  const [battleKey, setBattleKey] = useState(0);
  const [searchingEncounter, setSearchingEncounter] = useState<{
    startedAt: number;
    durationMs: number;
    progressPct: number;
    speedBoostPct?: number;
  } | null>(null);
  const [travelingState, setTravelingState] = useState<{
    fromMapId: string;
    targetMapId: string;
    startedAt: number;
    durationMs: number;
    progressPct: number;
  } | null>(null);
  const [openedBoxResult, setOpenedBoxResult] = useState<
    (MysteryBoxRollResult & { isNewCard?: boolean }) | null
  >(null);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showArenaModal, setShowArenaModal] = useState(false);
  const [arenaModalInitialMode, setArenaModalInitialMode] = useState<ArenaMode>('pvp');
  const [arenaModalInitialTier, setArenaModalInitialTier] = useState<number | null>(null);
  const [arenaModalInitialBossId, setArenaModalInitialBossId] = useState<number | null>(null);
  const [activeArenaTier, setActiveArenaTier] = useState<number>(1);
  const [arenaBattleKey, setArenaBattleKey] = useState<number>(0);
  const [arenaPartySnapshot, setArenaPartySnapshot] = useState<PlayerCharacter[]>([]);
  const [activeArenaBossMobId, setActiveArenaBossMobId] = useState<number | null>(null);
  const [activeArenaBossClaimedAtStart, setActiveArenaBossClaimedAtStart] = useState(false);
  const [rebirthAlert, setRebirthAlert] = useState<{
    charName: string;
    removedAllies: string[];
  } | null>(null);
  const searchingEncounterRef = useRef(searchingEncounter);
  searchingEncounterRef.current = searchingEncounter;
  const travelingStateRef = useRef(travelingState);
  travelingStateRef.current = travelingState;
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [tutorialTargetId, setTutorialTargetId] = useState<TutorialTargetId | null>(null);
  const autoTutorialTriggeredRef = useRef(false);

  const [adminMode, setAdminMode] = useState(false);
  const [adminExpRate, setAdminExpRate] = useState<number>(EXP_RATE_MULTIPLIER);
  const [adminDropRate, setAdminDropRate] = useState<number>(DROP_RATE_MULTIPLIER);
  const adminModeRef = useRef(false);
  adminModeRef.current = adminMode;

  // Per-character Pre-Renewal natural HP/SP regen timers (seconds elapsed)
  const regenTimersRef = useRef<Record<string, { hpSec: number; spSec: number; skillSec: number }>>(
    {}
  );
  const accountRef = useRef<AccountState>(account);
  accountRef.current = account;

  const handleToggleAdminMode = useCallback(() => {
    const next = !adminModeRef.current;
    adminModeRef.current = next;
    setAdminMode(next);

    if (next) {
      roAudio.unlock();
      roAudio.playHeal();
      const pendingTravelTarget = travelingState?.targetMapId ?? null;
      setSearchingEncounter(null);
      setTravelingState(null);
      setAccount((prev) => {
        const healedChars = prev.characters.map((c) => {
          const d = computeRpgDerivedStats(c);
          return {
            ...c,
            hp: d.maxHp,
            sp: d.maxSp,
            deadUntil: null,
            sitting: false,
          };
        });
        const nextMapId =
          pendingTravelTarget && prev.unlockedMaps.includes(pendingTravelTarget)
            ? pendingTravelTarget
            : prev.currentMapId;
        return {
          ...prev,
          currentMapId: nextMapId,
          ...(nextMapId !== prev.currentMapId ? { lastVisitedMapId: prev.currentMapId } : {}),
          characters: healedChars,
        };
      });
    }
  }, [travelingState]);

  const handleAdminSetExpRate = useCallback((rate: number) => {
    if (!Number.isFinite(rate)) return;
    const clamped = Math.max(1, Math.min(1000, Math.round(rate * 10) / 10));
    setAdminExpRate(clamped);
  }, []);

  const handleAdminSetDropRate = useCallback((rate: number) => {
    if (!Number.isFinite(rate)) return;
    const clamped = Math.max(1, Math.min(1000, Math.round(rate * 10) / 10));
    setAdminDropRate(clamped);
  }, []);

  const handleAdminSetZeny = useCallback((nextZeny: number) => {
    if (!Number.isFinite(nextZeny)) return;
    const safe = Math.max(0, Math.min(999_999_999, Math.floor(nextZeny)));
    setAccount((prev) => ({
      ...prev,
      zeny: safe,
      maxZenyHeld: Math.max(prev.maxZenyHeld ?? 0, safe),
    }));
  }, []);

  const handleAdminUnlockAllMaps = useCallback(() => {
    if (!adminModeRef.current) return;
    const allMapIds = Object.keys(MAPS_DB);
    roAudio.unlock();
    roAudio.playMapUnlock();
    setAccount((prev) => {
      const merged = Array.from(new Set([...prev.unlockedMaps, ...allMapIds]));
      if (merged.length === prev.unlockedMaps.length) return prev;
      return { ...prev, unlockedMaps: merged };
    });
  }, []);

  const handleResetAccount = useCallback(() => {
    roAudio.playUiClose();
    const fresh = createInitialAccountState();
    saveAccountState(fresh);
    setAccount(fresh);
    setOpenWindows([]);
    setActiveNpc(null);
    setShowAchievements(false);
    setShowArenaModal(false);
    setArenaModalInitialTier(null);
    setSearchingEncounter(null);
    setTravelingState(null);
    setOpenedBoxResult(null);
    clearWorldTutorialSeen();
    autoTutorialTriggeredRef.current = false;
    setTutorialOpen(false);
    setTutorialTargetId(null);
    setBattlePartySnapshot([]);
    setActiveEncounterMobs([1002]);
    setActiveEncounterDifficulty('easy');
    regenTimersRef.current = {};
    setAdminMode(false);
    setAdminExpRate(EXP_RATE_MULTIPLIER);
    setAdminDropRate(DROP_RATE_MULTIPLIER);
    setCharSelectOpenCreate(false);
    setScreen('CHAR_SELECT');
  }, []);

  const handleOpenTutorial = useCallback(() => {
    roAudio.playUiOpen();
    closeAllWindows();
    setActiveNpc(null);
    setOpenedBoxResult(null);
    setTutorialOpen(true);
  }, [closeAllWindows]);

  const handleCloseTutorial = useCallback(() => {
    markWorldTutorialSeen();
    setTutorialOpen(false);
    setTutorialTargetId(null);
  }, []);

  const handleSelectMapDifficulty = useCallback((mapId: string, diff: MapDifficulty) => {
    roAudio.playUiClick();
    setAccount((prev) => {
      const completed = prev.mapCompletedDifficulties[mapId];
      if (!isMapDifficultyUnlocked(completed, diff)) return prev;
      return {
        ...prev,
        selectedMapDifficulty: {
          ...prev.selectedMapDifficulty,
          [mapId]: diff,
        },
      };
    });
  }, []);

  const handleClaimMasteryReward = useCallback((mapId: string, diff: MapDifficulty) => {
    setAccount((prev) => {
      const completed = prev.mapCompletedDifficulties[mapId] ?? [];
      if (!completed.includes(diff)) return prev;
      const claimed = prev.mapClaimedMasteryRewards[mapId] ?? [];
      if (claimed.includes(diff)) return prev;

      const reward = getMapMasteryReward(mapId, diff);
      let nextInv = [...prev.inventory];
      for (const item of reward.items) {
        nextInv = addInventoryItems(nextInv, item.itemId, item.quantity);
      }
      const nextClaimed = ALL_MAP_DIFFICULTIES.filter(
        (d) => d === diff || claimed.includes(d)
      );
      roAudio.unlock();
      roAudio.playRewardClaim();
      const nextZeny = prev.zeny + reward.zeny;
      return {
        ...prev,
        zeny: nextZeny,
        maxZenyHeld: Math.max(prev.maxZenyHeld ?? 0, nextZeny),
        totalZenyEarned: (prev.totalZenyEarned ?? 0) + reward.zeny,
        inventory: nextInv,
        mapClaimedMasteryRewards: {
          ...prev.mapClaimedMasteryRewards,
          [mapId]: nextClaimed,
        },
      };
    });
  }, []);

  const handleClaimAchievement = useCallback((achievementId: string) => {
    roAudio.unlock();
    roAudio.playRewardClaim();
    setAccount((prev) => {
      const summary = evaluateAllAchievements(prev);
      const found = summary.items.find((it) => it.def.id === achievementId);
      if (!found || !found.claimable) return prev;
      const nextClaimed = Array.from(new Set([...(prev.claimedAchievements ?? []), achievementId]));
      return {
        ...prev,
        achievementPoints: (prev.achievementPoints ?? 0) + found.def.points,
        claimedAchievements: nextClaimed,
      };
    });
  }, []);

  const handleClaimAllAchievements = useCallback(() => {
    roAudio.unlock();
    roAudio.playLevelUp();
    setAccount((prev) => {
      const summary = evaluateAllAchievements(prev);
      const claimables = summary.items.filter((it) => it.claimable);
      if (claimables.length === 0) return prev;
      const totalPts = claimables.reduce((sum, it) => sum + it.def.points, 0);
      const nextClaimed = Array.from(
        new Set([...(prev.claimedAchievements ?? []), ...claimables.map((it) => it.def.id)])
      );
      return {
        ...prev,
        achievementPoints: (prev.achievementPoints ?? 0) + totalPts,
        claimedAchievements: nextClaimed,
      };
    });
  }, []);

  const handleBuyAchievementShopItem = useCallback(
    (itemId: number, costAp: number, openImmediately = false): boolean => {
      const item = ITEMS_DB[itemId];
      if (!item || costAp < 0) return false;
      const latest = accountRef.current;
      const effectiveCost = adminModeRef.current ? 0 : costAp;
      if ((latest.achievementPoints ?? 0) < effectiveCost) return false;

      const shouldOpenNow = openImmediately && isMysteryBoxItem(itemId);
      if (!shouldOpenNow) {
        const w = computeTotalAccountWeight(latest);
        if (w.currentWeight + item.weight > w.maxWeight) {
          return false;
        }
      }

      roAudio.unlock();

      if (shouldOpenNow) {
        const rolled = rollMysteryBoxItem(itemId);
        if (!rolled) return false;
        const rolledDef = ITEMS_DB[rolled.itemId];
        const isCardRoll = rolledDef?.category === 'card';
        const prevCards = new Set(latest.discoveredCardIds ?? []);
        const isNewCard = isCardRoll && !prevCards.has(rolled.itemId);

        if (rolled.rarity === 'treasure') roAudio.playLevelUp();
        else if (rolled.rarity === 'rare') roAudio.playRewardClaim();
        else roAudio.playEquip();

        setAccount((prev) => {
          if ((prev.achievementPoints ?? 0) < effectiveCost) return prev;
          const nextInv = addInventoryItems(prev.inventory, rolled.itemId, rolled.quantity);
          const nextDiscovered = isCardRoll
            ? Array.from(new Set([...(prev.discoveredCardIds ?? []), rolled.itemId]))
            : prev.discoveredCardIds ?? [];
          return {
            ...prev,
            achievementPoints: (prev.achievementPoints ?? 0) - effectiveCost,
            inventory: nextInv,
            boxesOpened: (prev.boxesOpened ?? 0) + 1,
            discoveredCardIds: nextDiscovered,
          };
        });
        setOpenedBoxResult({ ...rolled, isNewCard });
        return true;
      }

      roAudio.playCoin();
      setAccount((prev) => {
        if ((prev.achievementPoints ?? 0) < effectiveCost) return prev;
        const w = computeTotalAccountWeight(prev);
        if (w.currentWeight + item.weight > w.maxWeight) return prev;
        return {
          ...prev,
          achievementPoints: (prev.achievementPoints ?? 0) - effectiveCost,
          inventory: addInventoryItems(prev.inventory, itemId, 1),
        };
      });
      return true;
    },
    []
  );

  const handleStartArenaMatch = useCallback(
    (tier: number) => {
      const latest = accountRef.current;
      const tierDef = getArenaTierDef(tier);
      if (!tierDef) return;
      if (!isArenaTierUnlocked(tier, latest.arenaClearedTiers, adminModeRef.current)) return;

      const byId = new Map(latest.characters.map((c) => [c.id, c]));
      const activeParty = latest.partyIds
        .slice(0, latest.unlockedPartySlots)
        .map((id) => byId.get(id))
        .filter((c): c is PlayerCharacter => Boolean(c));
      if (activeParty.length === 0) return;

      roAudio.unlock();
      closeAllWindows();
      setActiveNpc(null);
      setShowAchievements(false);
      setShowArenaModal(false);
      setSearchingEncounter(null);
      setTravelingState(null);
      setArenaPartySnapshot(activeParty);
      setActiveArenaTier(tier);
      setActiveArenaBossMobId(null);
      setArenaBattleKey((k) => k + 1);
      setScreen('ARENA_BATTLE');
    },
    [closeAllWindows]
  );

  const handleStartArenaBossMatch = useCallback(
    (mobId: number) => {
      const latest = accountRef.current;
      const entry = getArenaBossEntry(mobId);
      if (!entry) return;
      if (!isArenaBossUnlocked(entry, latest.mapCompletedDifficulties, adminModeRef.current)) {
        return;
      }

      const byId = new Map(latest.characters.map((c) => [c.id, c]));
      const activeParty = latest.partyIds
        .slice(0, latest.unlockedPartySlots)
        .map((id) => byId.get(id))
        .filter((c): c is PlayerCharacter => Boolean(c));
      if (activeParty.length === 0) return;

      // Arena rules: every hero enters at 100% HP & SP
      const fullHpParty = activeParty.map((c) => {
        const d = computeRpgDerivedStats(c);
        return {
          ...c,
          hp: d.maxHp,
          sp: d.maxSp,
          sitting: false,
          deadUntil: null,
        };
      });

      const alreadyClaimed = (latest.arenaDefeatedBossIds ?? []).includes(mobId);
      const weightSnap = computeTotalAccountWeight(latest);

      roAudio.unlock();
      closeAllWindows();
      setActiveNpc(null);
      setShowAchievements(false);
      setShowArenaModal(false);
      setSearchingEncounter(null);
      setTravelingState(null);
      setActiveArenaBossMobId(mobId);
      setActiveArenaBossClaimedAtStart(alreadyClaimed);
      setActiveEncounterMobs([mobId]);
      setActiveEncounterDifficulty('insane');
      setBattlePartySnapshot(fullHpParty);
      setBattleRemainingWeight(weightSnap.remainingWeight);
      setBattleKey((k) => k + 1);
      setScreen('PVE_BATTLE');
    },
    [closeAllWindows]
  );

  const handleArenaComplete = useCallback((report: ArenaBattleReport): ArenaCompletionResult => {
    const latest = accountRef.current;
    const tierDef = getArenaTierDef(report.tier);
    const prevCleared = latest.arenaClearedTiers ?? [];
    const isFirstClear = Boolean(report.victory && tierDef && !prevCleared.includes(report.tier));
    const firstClearReward = isFirstClear && tierDef ? tierDef.rewards : null;
    const unlockedNextTier =
      isFirstClear && report.tier < ARENA_TIERS.length ? report.tier + 1 : null;

    setAccount((prev) => {
      const curCleared = prev.arenaClearedTiers ?? [];
      const shouldGrantReward = Boolean(
        report.victory && tierDef && !curCleared.includes(report.tier)
      );

      let nextInv = prev.inventory;
      let nextZeny = prev.zeny;
      let nextAp = prev.achievementPoints ?? 0;
      let nextCleared = curCleared;

      if (shouldGrantReward && tierDef) {
        nextCleared = Array.from(new Set([...curCleared, report.tier])).sort((a, b) => a - b);
        nextZeny += tierDef.rewards.zeny;
        nextAp += tierDef.rewards.achievementPoints;
        for (const it of tierDef.rewards.items) {
          nextInv = addInventoryItems(nextInv, it.itemId, it.quantity);
        }
      }

      return {
        ...prev,
        zeny: nextZeny,
        maxZenyHeld: Math.max(prev.maxZenyHeld ?? 0, nextZeny),
        totalZenyEarned:
          (prev.totalZenyEarned ?? 0) + (shouldGrantReward && tierDef ? tierDef.rewards.zeny : 0),
        achievementPoints: nextAp,
        inventory: nextInv,
        arenaClearedTiers: nextCleared,
        arenaTotalWins: (prev.arenaTotalWins ?? 0) + (report.victory ? 1 : 0),
        arenaTotalMatches: (prev.arenaTotalMatches ?? 0) + 1,
      };
    });

    return { firstClearReward, unlockedNextTier };
  }, []);

  // Targeted startup asset preloading with initial loading screen (avoids mobile jank on boot)
  useEffect(() => {
    let cancelled = false;
    const minDisplayMs = 320;
    const startedAt = performance.now();

    void preloadInitialGameAssets({
      characters: accountRef.current.characters,
      currentMapId: accountRef.current.currentMapId,
      onProgress: (pct, stage) => {
        if (cancelled) return;
        setBootState((prev) => ({
          ...prev,
          progress: Math.max(prev.progress, pct),
          stage,
        }));
      },
    }).then(() => {
      if (cancelled) return;
      const elapsed = performance.now() - startedAt;
      const waitMore = Math.max(0, minDisplayMs - elapsed);
      window.setTimeout(() => {
        if (cancelled) return;
        setBootState((prev) => ({ ...prev, progress: 100, stage: 'Tudo pronto!', fading: true }));
        window.setTimeout(() => {
          if (cancelled) return;
          setBootState((prev) => ({ ...prev, done: true }));
        }, 280);
      }, waitMore);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Sync official RO BGM per screen / map (keep the current map BGM seamlessly during battle)
  useEffect(() => {
    if (screen === 'CHAR_SELECT') {
      roAudio.playBgm('title');
      return;
    }
    roAudio.playBgm(getMapBgmTrack(account.currentMapId));
  }, [screen, account.currentMapId]);

  // Persist account state to localStorage
  useEffect(() => {
    saveAccountState(account);
  }, [account]);

  // Launch interactive spotlight tutorial automatically on a player's first entry into World Map
  useEffect(() => {
    if (screen !== 'WORLD_MAP' || account.characters.length === 0) return;
    if (autoTutorialTriggeredRef.current || hasSeenWorldTutorial()) return;
    if (openWindows.length > 0 || activeNpc || searchingEncounter || travelingState) return;

    const timer = window.setTimeout(() => {
      autoTutorialTriggeredRef.current = true;
      setTutorialOpen(true);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    screen,
    account.characters.length,
    openWindows.length,
    activeNpc,
    searchingEncounter,
    travelingState,
  ]);

  // Authentic Pre-Renewal Natural Recovery tick (runs every 1s; skips active normal-PvE fighters handled by pveEngine)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now();
      setAccount((prev) => {
        let changed = false;
        const nextChars = prev.characters.map((c) => {
          // Characters actively inside a normal PvE battle recover inside pveEngine and sync back on completion
          if (
            screen === 'PVE_BATTLE' &&
            activeArenaBossMobId === null &&
            prev.partyIds.includes(c.id)
          ) {
            return c;
          }

          // 1. Check 30-second death cooldown expiration
          if (c.deadUntil !== null) {
            if (now >= c.deadUntil) {
              changed = true;
              return { ...c, deadUntil: null, hp: 1, sp: 1 };
            }
            if (c.deadUntil > now + DEATH_COOLDOWN_MS) {
              changed = true;
              return { ...c, deadUntil: now + DEATH_COOLDOWN_MS };
            }
            return c;
          }

          // Clear expired ASPD potion & persistent skill buffs cleanly
          const buffExpired = Boolean(c.aspdPotionBuff && c.aspdPotionBuff.expiresAt <= now);
          const skillBuffsExpired = Boolean(
            c.activeSkillBuffs && c.activeSkillBuffs.some((b) => b.expiresAt <= now)
          );
          let baseChar = c;
          if (buffExpired || skillBuffsExpired) {
            changed = true;
            baseChar = {
              ...c,
              ...(buffExpired ? { aspdPotionBuff: null } : {}),
              ...(skillBuffsExpired
                ? {
                    activeSkillBuffs: (c.activeSkillBuffs ?? []).filter((b) => b.expiresAt > now),
                  }
                : {}),
            };
          }

          const derived = computeRpgDerivedStats(baseChar);
          if (baseChar.hp >= derived.maxHp && baseChar.sp >= derived.maxSp) {
            return baseChar;
          }

          if (!regenTimersRef.current[c.id]) {
            regenTimersRef.current[c.id] = { hpSec: 0, spSec: 0, skillSec: 0 };
          }
          const rt = regenTimersRef.current[c.id];
          rt.hpSec += 1;
          rt.spSec += 1;
          rt.skillSec += 1;

          const hpInterval = c.sitting ? 3 : 6;
          const spInterval = c.sitting ? 4 : 8;

          let nextHp = c.hp;
          let nextSp = c.sp;

          if (rt.hpSec >= hpInterval) {
            rt.hpSec = 0;
            if (nextHp < derived.maxHp) {
              nextHp = Math.min(derived.maxHp, nextHp + derived.hpRegenAmount);
            }
          }
          if (rt.spSec >= spInterval) {
            rt.spSec = 0;
            if (nextSp < derived.maxSp) {
              nextSp = Math.min(derived.maxSp, nextSp + derived.spRegenAmount);
            }
          }
          // Swordsman Increase HP Recovery & Mage Increase SP Recovery every 10s
          if (rt.skillSec >= 10) {
            rt.skillSec = 0;
            if (derived.hpRegenSkillAmount > 0 && nextHp < derived.maxHp) {
              nextHp = Math.min(derived.maxHp, nextHp + derived.hpRegenSkillAmount);
            }
            if (derived.spRegenSkillAmount > 0 && nextSp < derived.maxSp) {
              nextSp = Math.min(derived.maxSp, nextSp + derived.spRegenSkillAmount);
            }
          }

          if (nextHp !== baseChar.hp || nextSp !== baseChar.sp) {
            changed = true;
            return { ...baseChar, hp: nextHp, sp: nextSp };
          }
          return baseChar;
        });

        return changed ? { ...prev, characters: nextChars } : prev;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [screen, activeArenaBossMobId]);

  const selectedChar: PlayerCharacter | null =
    account.characters.find((c) => c.id === account.selectedCharId) ??
    account.characters[0] ??
    null;

  // Active battle party (1..unlockedPartySlots selected characters)
  const partyMembers: PlayerCharacter[] = useMemo(() => {
    const cap = Math.max(1, Math.min(MAX_PARTY_SLOTS, account.unlockedPartySlots));
    const resolved = account.partyIds
      .map((id) => account.characters.find((c) => c.id === id))
      .filter((c): c is PlayerCharacter => Boolean(c))
      .slice(0, cap);
    if (resolved.length > 0) return resolved;
    return selectedChar ? [selectedChar] : [];
  }, [account.characters, account.partyIds, account.unlockedPartySlots, selectedChar]);

  // ==================== CHARACTER & PARTY ACTIONS ====================

  const handleCreateCharacter = useCallback(
    (params: {
      name: string;
      gender: Gender;
      hairStyle: number;
      hairColor: HairColorId;
      baseStats: BaseStats;
    }) => {
      const novice = createNoviceCharacter(params);
      setAccount((prev) => {
        if (prev.characters.length >= MAX_ACCOUNT_CHARACTERS) return prev;
        const nextPartyIds =
          prev.partyIds.length < prev.unlockedPartySlots
            ? [...prev.partyIds, novice.id]
            : prev.partyIds;
        const nextPlayedJobs = Array.from(new Set([...(prev.playedJobs ?? []), novice.job]));
        return {
          ...prev,
          characters: [...prev.characters, novice],
          partyIds: nextPartyIds,
          selectedCharId: novice.id,
          playedJobs: nextPlayedJobs,
        };
      });
      setCharSelectOpenCreate(false);
      setScreen('WORLD_MAP');
      closeAllWindows();
    },
    [closeAllWindows]
  );

  const handleSelectCharacter = useCallback((charId: string) => {
    setAccount((prev) => ({
      ...prev,
      selectedCharId: charId,
      partyIds:
        prev.partyIds.length === 0 ? [charId] : prev.partyIds,
    }));
    setCharSelectOpenCreate(false);
    setScreen('WORLD_MAP');
    closeAllWindows();
  }, [closeAllWindows]);

  const handleSwitchChar = useCallback((charId: string) => {
    setAccount((prev) => ({ ...prev, selectedCharId: charId }));
  }, []);

  const handleTogglePartyMember = useCallback((charId: string) => {
    setAccount((prev) => {
      const exists = prev.partyIds.includes(charId);
      if (exists) {
        if (prev.partyIds.length <= 1) return prev;
        const nextPartyIds = prev.partyIds.filter((id) => id !== charId);
        return {
          ...prev,
          partyIds: nextPartyIds,
          selectedCharId:
            prev.selectedCharId === charId ? nextPartyIds[0] ?? prev.selectedCharId : prev.selectedCharId,
        };
      }
      if (prev.partyIds.length >= prev.unlockedPartySlots) return prev;
      const targetChar = prev.characters.find((c) => c.id === charId);
      if (!targetChar) return prev;
      // Enforce rule: Transcendent and Non-Transcendent characters cannot be in the same party
      if (prev.partyIds.length > 0) {
        const leadChar = prev.characters.find((c) => c.id === prev.partyIds[0]);
        if (leadChar && isTranscendentJob(leadChar.job) !== isTranscendentJob(targetChar.job)) {
          return prev;
        }
      }
      return {
        ...prev,
        partyIds: [...prev.partyIds, charId],
      };
    });
  }, []);

  const handleSwitchPartyToChar = useCallback((charId: string) => {
    setAccount((prev) => {
      const targetChar = prev.characters.find((c) => c.id === charId);
      if (!targetChar) return prev;
      return {
        ...prev,
        partyIds: [charId],
        selectedCharId: charId,
      };
    });
  }, []);

  const handleUnlockPartySlot = useCallback(() => {
    setAccount((prev) => {
      if (prev.unlockedPartySlots >= MAX_PARTY_SLOTS) return prev;
      const nextSlot = prev.unlockedPartySlots + 1;
      const cost = adminModeRef.current ? 0 : (PARTY_SLOT_UNLOCK_COSTS[nextSlot] ?? 100);
      if (prev.explorationPoints < cost) return prev;
      roAudio.unlock();
      roAudio.playRewardClaim();
      return {
        ...prev,
        unlockedPartySlots: nextSlot,
        explorationPoints: prev.explorationPoints - cost,
      };
    });
  }, []);

  const handleRenameCharacter = useCallback(
    (charId: string, rawName: string): { ok: boolean; error?: string } => {
      const trimmed = rawName.trim();
      if (trimmed.length < 3 || trimmed.length > 16) {
        return { ok: false, error: 'O apelido deve ter entre 3 e 16 caracteres.' };
      }
      if (!/^[a-zA-Z0-9_\-\s]+$/.test(trimmed)) {
        return { ok: false, error: 'Use apenas letras, números, espaço, _ ou -.' };
      }
      const latest = accountRef.current;
      const duplicate = latest.characters.some(
        (c) => c.id !== charId && c.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        return { ok: false, error: 'Esse apelido já está em uso por outro personagem.' };
      }
      roAudio.playUiClick();
      setAccount((prev) => ({
        ...prev,
        characters: prev.characters.map((c) => (c.id === charId ? { ...c, name: trimmed } : c)),
      }));
      return { ok: true };
    },
    []
  );

  const handleDeleteCharacter = useCallback((charId: string) => {
    setAccount((prev) => {
      const remaining = prev.characters.filter((c) => c.id !== charId);
      let nextPartyIds = prev.partyIds.filter((id) => id !== charId);
      if (nextPartyIds.length === 0 && remaining.length > 0) {
        nextPartyIds = [remaining[0].id];
      }
      return {
        ...prev,
        characters: remaining,
        partyIds: nextPartyIds,
        selectedCharId:
          prev.selectedCharId === charId
            ? nextPartyIds[0] ?? remaining[0]?.id ?? null
            : prev.selectedCharId,
      };
    });
  }, []);

  const handleToggleSit = useCallback((charId: string) => {
    roAudio.playUiClick();
    setAccount((prev) => ({
      ...prev,
      characters: prev.characters.map((c) =>
        c.id === charId ? { ...c, sitting: !c.sitting } : c
      ),
    }));
  }, []);

  const handleStandAllParty = useCallback(() => {
    roAudio.playUiClick();
    setAccount((prev) => {
      const partySet = new Set(prev.partyIds);
      return {
        ...prev,
        characters: prev.characters.map((c) =>
          partySet.has(c.id) ? { ...c, sitting: false } : c
        ),
      };
    });
  }, []);

  // ==================== STATS, SKILLS, EQUIPMENT & INVENTORY ====================

  const handleUpgradeStat = useCallback((charId: string, stat: keyof BaseStats) => {
    roAudio.playUiClick();
    setAccount((prev) => ({
      ...prev,
      characters: prev.characters.map((c) => {
        if (c.id !== charId) return c;
        const cur = c.baseStats[stat];
        const cost = getStatUpgradeCost(cur);
        if (cur >= 99 || c.statPoints < cost) return c;
        const updated: PlayerCharacter = {
          ...c,
          statPoints: c.statPoints - cost,
          baseStats: { ...c.baseStats, [stat]: cur + 1 },
        };
        const d = computeRpgDerivedStats(updated);
        updated.hp = Math.min(updated.hp, d.maxHp);
        updated.sp = Math.min(updated.sp, d.maxSp);
        return updated;
      }),
    }));
  }, []);

  const handleResetStats = useCallback((charId: string) => {
    setAccount((prev) => {
      const resetCost = adminModeRef.current ? 0 : 100000;
      if (prev.zeny < resetCost) return prev;
      const target = prev.characters.find((c) => c.id === charId);
      if (!target) return prev;

      const refundedPoints = calcRefundableStatPoints(target.baseStats);
      if (refundedPoints <= 0) return prev;

      roAudio.playLevelUp();

      return {
        ...prev,
        zeny: prev.zeny - resetCost,
        characters: prev.characters.map((c) => {
          if (c.id !== charId) return c;
          const updated: PlayerCharacter = {
            ...c,
            baseStats: { str: 1, agi: 1, vit: 1, int: 1, dex: 1, luk: 1 },
            statPoints: c.statPoints + refundedPoints,
          };
          const d = computeRpgDerivedStats(updated);
          updated.hp = Math.min(updated.hp, d.maxHp);
          updated.sp = Math.min(updated.sp, d.maxSp);
          return updated;
        }),
      };
    });
  }, []);

  const handleLearnSkill = useCallback((charId: string, skillId: string) => {
    roAudio.playUiClick();
    setAccount((prev) => ({
      ...prev,
      characters: prev.characters.map((c) => {
        if (c.id !== charId) return c;
        const check = canLearnSkill(c, skillId);
        if (!check.ok) return c;
        const prevLv = c.skills[skillId] ?? 0;
        const sk = SKILLS_DB[skillId];
        if (!sk) return c;
        const skillTier: JobTier = getJobTier(sk.job);
        const charTier: JobTier = getJobTier(c.job);
        const spendTier: JobTier = charTier === 'second' ? 'second' : skillTier;
        const nextByTier: Record<JobTier, number> = {
          novice: getCharacterTierSkillPoints(c, 'novice'),
          first: getCharacterTierSkillPoints(c, 'first'),
          second: getCharacterTierSkillPoints(c, 'second'),
        };
        nextByTier[spendTier] = Math.max(0, nextByTier[spendTier] - 1);

        const nextLoadout = [...c.activeSkillLoadout];
        if (
          prevLv === 0 &&
          sk.type === 'active' &&
          !nextLoadout.includes(skillId) &&
          nextLoadout.length < MAX_ACTIVE_BATTLE_SKILLS
        ) {
          nextLoadout.push(skillId);
        }
        return {
          ...c,
          skillPoints: nextByTier[charTier],
          skillPointsByTier: nextByTier,
          skills: { ...c.skills, [skillId]: prevLv + 1 },
          activeSkillLoadout: nextLoadout,
        };
      }),
    }));
  }, []);

  const handleResetSkills = useCallback((charId: string) => {
    setAccount((prev) => {
      const resetCost = adminModeRef.current ? 0 : 100000;
      if (prev.zeny < resetCost) return prev;
      const target = prev.characters.find((c) => c.id === charId);
      if (!target) return prev;

      const charTier: JobTier = getJobTier(target.job);
      const nextSkills: Record<string, number> = {};
      if ((target.skills.nv_firstaid ?? 0) > 0) {
        nextSkills.nv_firstaid = target.skills.nv_firstaid;
      }

      let refundedNovice = 0;
      let refundedHigher = 0;
      for (const [skId, lv] of Object.entries(target.skills)) {
        if (!lv || lv <= 0 || skId === 'nv_firstaid') continue;
        const sk = SKILLS_DB[skId];
        const skTier: JobTier = sk ? getJobTier(sk.job) : 'first';
        if (skTier === 'novice') {
          if (charTier === 'novice') {
            refundedNovice += lv;
          } else {
            nextSkills[skId] = lv;
          }
        } else {
          refundedHigher += lv;
        }
      }

      const curNovice = getCharacterTierSkillPoints(target, 'novice');
      const curFirst = getCharacterTierSkillPoints(target, 'first');
      const curSecond = getCharacterTierSkillPoints(target, 'second');

      if (refundedNovice === 0 && refundedHigher === 0) return prev;

      const nextByTier: Record<JobTier, number> =
        charTier === 'novice'
          ? { novice: curNovice + refundedNovice, first: 0, second: 0 }
          : charTier === 'first'
            ? { novice: curNovice, first: curFirst + refundedHigher, second: 0 }
            : { novice: curNovice, first: 0, second: curFirst + curSecond + refundedHigher };

      roAudio.playLevelUp();

      return {
        ...prev,
        zeny: prev.zeny - resetCost,
        characters: prev.characters.map((c) => {
          if (c.id !== charId) return c;
          const updated: PlayerCharacter = {
            ...c,
            skills: nextSkills,
            skillPoints: nextByTier[charTier],
            skillPointsByTier: nextByTier,
            activeSkillLoadout: [],
            skillUseLevels: {},
          };
          const d = computeRpgDerivedStats(updated);
          updated.hp = Math.min(updated.hp, d.maxHp);
          updated.sp = Math.min(updated.sp, d.maxSp);
          return updated;
        }),
      };
    });
  }, []);

  const handleToggleBattleSkill = useCallback((charId: string, skillId: string) => {
    roAudio.playUiClick();
    setAccount((prev) => ({
      ...prev,
      characters: prev.characters.map((c) => {
        if (c.id !== charId) return c;
        const exists = c.activeSkillLoadout.includes(skillId);
        if (exists) {
          return {
            ...c,
            activeSkillLoadout: c.activeSkillLoadout.filter((id) => id !== skillId),
          };
        }
        if (c.activeSkillLoadout.length >= MAX_ACTIVE_BATTLE_SKILLS) return c;
        return {
          ...c,
          activeSkillLoadout: [...c.activeSkillLoadout, skillId],
        };
      }),
    }));
  }, []);

  const handleReorderBattleSkill = useCallback(
    (charId: string, fromIdx: number, toIdx: number) => {
      roAudio.playUiClick();
      setAccount((prev) => ({
        ...prev,
        characters: prev.characters.map((c) => {
          if (c.id !== charId) return c;
          if (
            fromIdx < 0 ||
            toIdx < 0 ||
            fromIdx >= c.activeSkillLoadout.length ||
            toIdx >= c.activeSkillLoadout.length ||
            fromIdx === toIdx
          ) {
            return c;
          }
          const next = [...c.activeSkillLoadout];
          const [moved] = next.splice(fromIdx, 1);
          next.splice(toIdx, 0, moved);
          return { ...c, activeSkillLoadout: next };
        }),
      }));
    },
    []
  );

  const handleSetSkillUseLevel = useCallback(
    (charId: string, skillId: string, level: number) => {
      roAudio.playUiClick();
      setAccount((prev) => ({
        ...prev,
        characters: prev.characters.map((c) => {
          if (c.id !== charId) return c;
          const learned = c.skills[skillId] ?? 0;
          if (learned <= 0) return c;
          const clamped = Math.max(1, Math.min(learned, Math.floor(level)));
          const nextUseLevels = { ...(c.skillUseLevels ?? {}) };
          if (clamped >= learned) {
            delete nextUseLevels[skillId];
          } else {
            nextUseLevels[skillId] = clamped;
          }
          return { ...c, skillUseLevels: nextUseLevels };
        }),
      }));
    },
    []
  );

  const handleSetCombatMode = useCallback((charId: string, mode: CombatMode) => {
    roAudio.playUiClick();
    setAccount((prev) => ({
      ...prev,
      characters: prev.characters.map((c) =>
        c.id === charId ? { ...c, combatMode: mode } : c
      ),
    }));
  }, []);

  const handleSetTacticalMode = useCallback((charId: string, mode: TacticalMode) => {
    roAudio.playUiClick();
    setAccount((prev) => ({
      ...prev,
      characters: prev.characters.map((c) =>
        c.id === charId ? { ...c, tacticalMode: mode } : c
      ),
    }));
  }, []);

  const handleUseItem = useCallback((charId: string, itemId: number) => {
    const item = ITEMS_DB[itemId];
    if (!item || item.category !== 'usable') return;
    roAudio.unlock();

    // Old Blue Box (603), Old Violet Box (617) & Old Card Album (616): open for a random Pre-Renewal item/card!
    if (isMysteryBoxItem(itemId)) {
      const currentEntry = accountRef.current.inventory.find((e) => e.itemId === itemId);
      if (!currentEntry || currentEntry.quantity <= 0) return;

      const rolled = rollMysteryBoxItem(itemId);
      if (!rolled) return;

      const rolledDef = ITEMS_DB[rolled.itemId];
      const isCardRoll = rolledDef?.category === 'card';
      const isNewCard =
        isCardRoll && !(accountRef.current.discoveredCardIds ?? []).includes(rolled.itemId);

      if (rolled.rarity === 'treasure') roAudio.playLevelUp();
      else if (rolled.rarity === 'rare') roAudio.playRewardClaim();
      else roAudio.playEquip();

      setAccount((prev) => {
        const entry = prev.inventory.find((e) => e.itemId === itemId);
        if (!entry || entry.quantity <= 0) return prev;
        let nextInv = removeInventoryItem(prev.inventory, itemId, 1);
        nextInv = addInventoryItems(nextInv, rolled.itemId, rolled.quantity);
        const nextDiscovered = isCardRoll
          ? Array.from(new Set([...(prev.discoveredCardIds ?? []), rolled.itemId]))
          : prev.discoveredCardIds ?? [];
        return {
          ...prev,
          inventory: nextInv,
          boxesOpened: (prev.boxesOpened ?? 0) + 1,
          discoveredCardIds: nextDiscovered,
        };
      });
      setOpenedBoxResult({ ...rolled, isNewCard });
      return;
    }

    if (itemId === 602 || itemId === 601) roAudio.playWing();
    else if (item.aspdBonusPct && item.buffDurationSec) roAudio.playBuff();
    else roAudio.playHeal();

    setAccount((prev) => {
      const entry = prev.inventory.find((e) => e.itemId === itemId);
      if (!entry || entry.quantity <= 0) return prev;

      // Butterfly Wing (602): teleport directly back to saved city/map!
      if (itemId === 602) {
        const targetMap = MAPS_DB[prev.savedMapId] ? prev.savedMapId : 'prt_fild08';
        return {
          ...prev,
          currentMapId: targetMap,
          ...(targetMap !== prev.currentMapId ? { lastVisitedMapId: prev.currentMapId } : {}),
          inventory: removeInventoryItem(prev.inventory, itemId, 1),
        };
      }

      const now = Date.now();
      const targetChar = prev.characters.find((c) => c.id === charId);
      if (!targetChar || (targetChar.deadUntil && targetChar.deadUntil > now)) return prev;

      // Temporary ASPD Potions (Concentration / Awakening / Berserk)
      if (item.aspdBonusPct && item.buffDurationSec) {
        const expiresAt = now + item.buffDurationSec * 1000;
        const nextChars = prev.characters.map((c) => {
          if (c.id !== charId) return c;
          return {
            ...c,
            aspdPotionBuff: {
              itemId: item.id,
              name: item.name,
              bonusPct: item.aspdBonusPct!,
              expiresAt,
            },
          };
        });
        return {
          ...prev,
          characters: nextChars,
          inventory: removeInventoryItem(prev.inventory, itemId, 1),
        };
      }

      const hpHeal =
        item.healHpMin !== undefined
          ? item.healHpMin +
            Math.floor(Math.random() * ((item.healHpMax ?? item.healHpMin) - item.healHpMin + 1))
          : 0;
      const spHeal =
        item.healSpMin !== undefined
          ? item.healSpMin +
            Math.floor(Math.random() * ((item.healSpMax ?? item.healSpMin) - item.healSpMin + 1))
          : 0;

      const nextChars = prev.characters.map((c) => {
        if (c.id !== charId || (c.deadUntil && c.deadUntil > now)) return c;
        const d = computeRpgDerivedStats(c);
        return {
          ...c,
          hp: Math.min(d.maxHp, c.hp + hpHeal),
          sp: Math.min(d.maxSp, c.sp + spHeal),
        };
      });

      return {
        ...prev,
        characters: nextChars,
        inventory: removeInventoryItem(prev.inventory, itemId, 1),
      };
    });
  }, []);

  const handleSetWorldHotbarSlot = useCallback((slotIndex: number, itemId: number | null) => {
    if (slotIndex < 0 || slotIndex >= 10) return;
    roAudio.playUiClick();
    setAccount((prev) => {
      const nextHotbar = Array.from({ length: 10 }, (_, i) => prev.worldHotbar?.[i] ?? null);
      nextHotbar[slotIndex] =
        itemId !== null && ITEMS_DB[itemId]?.category === 'usable' ? itemId : null;
      return {
        ...prev,
        worldHotbar: nextHotbar,
      };
    });
  }, []);

  const handleUseItemOnParty = useCallback((itemId: number) => {
    const item = ITEMS_DB[itemId];
    if (!item || item.category !== 'usable' || !item.aspdBonusPct || !item.buffDurationSec) return;
    roAudio.unlock();
    roAudio.playBuff();

    setAccount((prev) => {
      const entry = prev.inventory.find((e) => e.itemId === itemId);
      if (!entry || entry.quantity <= 0) return prev;

      const now = Date.now();
      const cap = Math.max(1, Math.min(MAX_PARTY_SLOTS, prev.unlockedPartySlots));
      const activeIds = prev.partyIds.slice(0, cap);
      const aliveTargets = activeIds.filter((id) => {
        const c = prev.characters.find((ch) => ch.id === id);
        return Boolean(c && !(c.deadUntil && c.deadUntil > now));
      });
      if (aliveTargets.length === 0) return prev;

      const applyIds = new Set(aliveTargets.slice(0, entry.quantity));
      if (applyIds.size === 0) return prev;

      const expiresAt = now + item.buffDurationSec! * 1000;
      const nextChars = prev.characters.map((c) => {
        if (!applyIds.has(c.id)) return c;
        return {
          ...c,
          aspdPotionBuff: {
            itemId: item.id,
            name: item.name,
            bonusPct: item.aspdBonusPct!,
            expiresAt,
          },
        };
      });

      return {
        ...prev,
        characters: nextChars,
        inventory: removeInventoryItem(prev.inventory, itemId, applyIds.size),
      };
    });
  }, []);

  const handleEquipItem = useCallback(
    (charId: string, itemId: number, refine = 0, cards?: number[], targetSlot?: EquipSlot) => {
      const item = ITEMS_DB[itemId];
      if (!item || item.category !== 'equip' || !item.equipSlot) return;
      const targetRef = refine > 0 ? Math.floor(refine) : 0;
      const targetCards = normalizeCardList(cards);
      roAudio.playEquip();

      setAccount((prev) => {
        const entry = prev.inventory.find(
          (e) =>
            e.itemId === itemId &&
            (e.refine ?? 0) === targetRef &&
            cardsEqual(e.cards, targetCards)
        );
        if (!entry || entry.quantity <= 0) return prev;
        const target = prev.characters.find((c) => c.id === charId);
        if (!target || !canEquipItem(target, itemId).ok) return prev;

        const isAccessory = item.equipSlot === 'acc1' || item.equipSlot === 'acc2';
        const slot: EquipSlot = isAccessory
          ? targetSlot === 'acc1' || targetSlot === 'acc2'
            ? targetSlot
            : !target.equipment.acc1
              ? 'acc1'
              : !target.equipment.acc2
                ? 'acc2'
                : 'acc1'
          : item.equipSlot!;
        const prevEquippedId = target.equipment[slot];
        const prevEquippedRef = target.equippedRefines?.[slot] ?? 0;
        const prevEquippedCards = normalizeCardList(target.equippedCards?.[slot]);
        const shouldUnequipShield =
          slot === 'weapon' && isTwoHandedWeapon(itemId) && Boolean(target.equipment.shield);
        const removedShieldId = shouldUnequipShield ? target.equipment.shield : undefined;
        const removedShieldRef = shouldUnequipShield ? target.equippedRefines?.shield ?? 0 : 0;
        const removedShieldCards = shouldUnequipShield
          ? normalizeCardList(target.equippedCards?.shield)
          : [];

        // Ammo stacks stay in shared inventory; equipping selects which arrow stack to fire.
        let nextInv = prev.inventory;
        if (slot !== 'ammo') {
          nextInv = removeInventoryItem(prev.inventory, itemId, 1, targetRef, targetCards);
          if (prevEquippedId) {
            nextInv = addInventoryItems(
              nextInv,
              prevEquippedId,
              1,
              prevEquippedRef,
              prevEquippedCards
            );
          }
          if (removedShieldId) {
            nextInv = addInventoryItems(
              nextInv,
              removedShieldId,
              1,
              removedShieldRef,
              removedShieldCards
            );
          }
        }

        const nextChars = prev.characters.map((c) => {
          if (c.id !== charId) return c;
          const nextEq = { ...c.equipment, [slot]: itemId };
          const nextRefines = { ...(c.equippedRefines ?? {}) };
          const nextCards = { ...(c.equippedCards ?? {}) };
          if (targetRef > 0 && slot !== 'ammo') {
            nextRefines[slot] = targetRef;
          } else {
            delete nextRefines[slot];
          }
          if (targetCards.length > 0 && slot !== 'ammo') {
            nextCards[slot] = [...targetCards];
          } else {
            delete nextCards[slot];
          }
          if (shouldUnequipShield) {
            delete nextEq.shield;
            delete nextRefines.shield;
            delete nextCards.shield;
          }
          const updated: PlayerCharacter = {
            ...c,
            equipment: nextEq,
            equippedRefines: nextRefines,
            equippedCards: nextCards,
          };
          const d = computeRpgDerivedStats(updated);
          updated.hp = Math.min(updated.hp, d.maxHp);
          updated.sp = Math.min(updated.sp, d.maxSp);
          return updated;
        });

        return { ...prev, characters: nextChars, inventory: nextInv };
      });
    },
    []
  );

  const handleUnequipSlot = useCallback((charId: string, slot: EquipSlot) => {
    roAudio.playEquip();
    setAccount((prev) => {
      const target = prev.characters.find((c) => c.id === charId);
      const removedId = target?.equipment[slot];
      if (!target || !removedId) return prev;
      const removedRef = target.equippedRefines?.[slot] ?? 0;
      const removedCards = normalizeCardList(target.equippedCards?.[slot]);

      const nextChars = prev.characters.map((c) => {
        if (c.id !== charId) return c;
        const eq = { ...c.equipment };
        const refines = { ...(c.equippedRefines ?? {}) };
        const cards = { ...(c.equippedCards ?? {}) };
        delete eq[slot];
        delete refines[slot];
        delete cards[slot];
        const updated: PlayerCharacter = {
          ...c,
          equipment: eq,
          equippedRefines: refines,
          equippedCards: cards,
        };
        const d = computeRpgDerivedStats(updated);
        updated.hp = Math.min(updated.hp, d.maxHp);
        updated.sp = Math.min(updated.sp, d.maxSp);
        return updated;
      });

      return {
        ...prev,
        characters: nextChars,
        inventory:
          slot === 'ammo'
            ? prev.inventory
            : addInventoryItems(prev.inventory, removedId, 1, removedRef, removedCards),
      };
    });
  }, []);

  const handleAutoEquipParty = useCallback((): {
    activeCount: number;
    changedCharCount: number;
    changedSlotCount: number;
  } => {
    const res = autoEquipActiveParty(accountRef.current);
    roAudio.playEquip();
    if (res.changedSlotCount > 0) {
      setAccount((prev) => {
        const fresh = autoEquipActiveParty(prev);
        return {
          ...prev,
          characters: fresh.characters,
          inventory: fresh.inventory,
        };
      });
    }
    return {
      activeCount: res.activeCount,
      changedCharCount: res.changedCharCount,
      changedSlotCount: res.changedSlotCount,
    };
  }, []);

  const handleSellItem = useCallback(
    (itemId: number, quantity: number, refine = 0, cards?: number[], overchargePct = 0) => {
      const item = ITEMS_DB[itemId];
      if (!item || quantity <= 0) return;
      const targetRef = refine > 0 ? Math.floor(refine) : 0;
      const targetCards = normalizeCardList(cards);
      const unitSellPrice = getEffectiveNpcSellPrice(item.sellPrice, overchargePct);
      roAudio.playCoin();
      setAccount((prev) => {
        const entry = prev.inventory.find(
          (e) =>
            e.itemId === itemId &&
            (e.refine ?? 0) === targetRef &&
            cardsEqual(e.cards, targetCards)
        );
        if (!entry || entry.quantity <= 0) return prev;
        const sellQty = Math.min(entry.quantity, quantity);
        const earned = unitSellPrice * sellQty;
        const nextZeny = prev.zeny + earned;
        return {
          ...prev,
          inventory: removeInventoryItem(prev.inventory, itemId, sellQty, targetRef, targetCards),
          zeny: nextZeny,
          maxZenyHeld: Math.max(prev.maxZenyHeld ?? 0, nextZeny),
          totalZenyEarned: (prev.totalZenyEarned ?? 0) + earned,
        };
      });
    },
    []
  );

  const handleCompoundCard = useCallback(
    (cardId: number, target: CompoundCardTarget): { ok: boolean; message: string } => {
      const latest = accountRef.current;
      const cardItem = ITEMS_DB[cardId];
      const cardEff = CARD_EFFECTS_DB[cardId];
      if (!cardItem || cardItem.category !== 'card' || !cardEff) {
        return { ok: false, message: 'Carta inválida.' };
      }
      const cardEntry = latest.inventory.find(
        (e) => e.itemId === cardId && (e.refine ?? 0) === 0 && e.quantity > 0
      );
      if (!cardEntry) {
        return { ok: false, message: 'Você não possui esta carta no inventário.' };
      }

      if (target.kind === 'equipped') {
        const ch = latest.characters.find((c) => c.id === target.charId);
        const eqId = ch?.equipment[target.slot];
        const eqItem = eqId ? ITEMS_DB[eqId] : undefined;
        if (!ch || !eqItem) {
          return { ok: false, message: 'Equipamento não encontrado no personagem.' };
        }
        const maxSlots = eqItem.slots ?? 0;
        const curCards = normalizeCardList(ch.equippedCards?.[target.slot]);
        if (maxSlots <= 0 || curCards.length >= maxSlots) {
          return { ok: false, message: 'Este equipamento não possui slots livres.' };
        }
        if (!doesCardFitEquipSlot(cardId, target.slot)) {
          return { ok: false, message: 'Esta carta não é compatível com este tipo de equipamento.' };
        }

        roAudio.unlock();
        roAudio.playRefineSuccess();

        setAccount((prev) => {
          const curCard = prev.inventory.find(
            (e) => e.itemId === cardId && (e.refine ?? 0) === 0 && e.quantity > 0
          );
          const targetChar = prev.characters.find((c) => c.id === target.charId);
          if (!curCard || !targetChar || targetChar.equipment[target.slot] !== eqItem.id) {
            return prev;
          }
          const existingCards = normalizeCardList(targetChar.equippedCards?.[target.slot]);
          if (existingCards.length >= (eqItem.slots ?? 0)) return prev;

          const nextInv = removeInventoryItem(prev.inventory, cardId, 1, 0);
          const nextChars = prev.characters.map((c) => {
            if (c.id !== target.charId) return c;
            const nextEqCards = {
              ...(c.equippedCards ?? {}),
              [target.slot]: [...existingCards, cardId],
            };
            const updated: PlayerCharacter = { ...c, equippedCards: nextEqCards };
            const d = computeRpgDerivedStats(updated);
            updated.hp = Math.min(updated.hp, d.maxHp);
            updated.sp = Math.min(updated.sp, d.maxSp);
            return updated;
          });
          return { ...prev, inventory: nextInv, characters: nextChars };
        });

        return {
          ok: true,
          message: `${cardItem.name} equipada em ${eqItem.name} (${ch.name})!`,
        };
      }

      // Compound onto an equipment currently in Inventory
      const eqItem = ITEMS_DB[target.itemId];
      if (!eqItem || eqItem.category !== 'equip' || !eqItem.equipSlot) {
        return { ok: false, message: 'Equipamento inválido.' };
      }
      const maxSlots = eqItem.slots ?? 0;
      const curCards = normalizeCardList(target.cards);
      if (maxSlots <= 0 || curCards.length >= maxSlots) {
        return { ok: false, message: 'Este equipamento não possui slots livres.' };
      }
      if (!doesCardFitEquipSlot(cardId, eqItem.equipSlot)) {
        return { ok: false, message: 'Esta carta não é compatível com este tipo de equipamento.' };
      }
      const eqEntry = latest.inventory.find(
        (e) =>
          e.itemId === target.itemId &&
          (e.refine ?? 0) === target.refine &&
          cardsEqual(e.cards, curCards) &&
          e.quantity > 0
      );
      if (!eqEntry) {
        return { ok: false, message: 'Equipamento não encontrado no inventário.' };
      }

      roAudio.unlock();
      roAudio.playRefineSuccess();

      setAccount((prev) => {
        const curCard = prev.inventory.find(
          (e) => e.itemId === cardId && (e.refine ?? 0) === 0 && e.quantity > 0
        );
        const curEq = prev.inventory.find(
          (e) =>
            e.itemId === target.itemId &&
            (e.refine ?? 0) === target.refine &&
            cardsEqual(e.cards, curCards) &&
            e.quantity > 0
        );
        if (!curCard || !curEq) return prev;
        let nextInv = removeInventoryItem(prev.inventory, cardId, 1, 0);
        nextInv = removeInventoryItem(nextInv, target.itemId, 1, target.refine, curCards);
        nextInv = addInventoryItems(nextInv, target.itemId, 1, target.refine, [
          ...curCards,
          cardId,
        ]);
        return { ...prev, inventory: nextInv };
      });

      return {
        ok: true,
        message: `${cardItem.name} equipada em ${formatItemWithRefine(eqItem.name, target.refine)}!`,
      };
    },
    []
  );

  // ==================== DISTANCE-BASED MAP TRAVEL + FLY / BUTTERFLY WING ACCELERATION ====================

  const startMapTravel = useCallback((targetMapId: string) => {
    if (!MAPS_DB[targetMapId]) return;
    const latest = accountRef.current;
    if (latest.currentMapId === targetMapId) return;
    roAudio.playUiClick();
    setSearchingEncounter(null);
    closeAllWindows();
    setActiveNpc(null);
    if (adminModeRef.current) {
      setTravelingState(null);
      setAccount((prev) => {
        if (!prev.unlockedMaps.includes(targetMapId)) return prev;
        return {
          ...prev,
          currentMapId: targetMapId,
          ...(targetMapId !== prev.currentMapId ? { lastVisitedMapId: prev.currentMapId } : {}),
        };
      });
      return;
    }
    const range = getTravelDurationRangeSec(1);
    const durationMs = Math.round((range.min + Math.random() * (range.max - range.min)) * 1000);
    setTravelingState({
      fromMapId: latest.currentMapId,
      targetMapId,
      startedAt: Date.now(),
      durationMs,
      progressPct: 0,
    });
  }, []);

  // Tick traveling progress bar and arrive after hop-scaled duration
  useEffect(() => {
    if (!travelingState) return;
    const { startedAt, durationMs, targetMapId } = travelingState;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const pct = Math.min(100, Math.round((elapsed / Math.max(1, durationMs)) * 100));
      if (elapsed >= durationMs) {
        window.clearInterval(interval);
        setTravelingState(null);
        setAccount((prev) => {
          if (!prev.unlockedMaps.includes(targetMapId)) return prev;
          return {
            ...prev,
            currentMapId: targetMapId,
            ...(targetMapId !== prev.currentMapId ? { lastVisitedMapId: prev.currentMapId } : {}),
          };
        });
      } else {
        setTravelingState((prev) => (prev ? { ...prev, progressPct: pct } : null));
      }
    }, 60);

    return () => window.clearInterval(interval);
  }, [travelingState?.startedAt, travelingState?.durationMs, travelingState?.targetMapId]);

  const handleCancelTravel = useCallback(() => {
    roAudio.playUiClose();
    setTravelingState(null);
  }, []);

  const handleUseFlyWingInTravel = useCallback(() => {
    const curTravel = travelingStateRef.current;
    if (!curTravel) return;
    const latestInv = accountRef.current.inventory;
    const totalFly = latestInv.reduce(
      (sum, e) => (e.itemId === 601 && Number(e.quantity) > 0 ? sum + Math.floor(Number(e.quantity)) : sum),
      0
    );
    if (totalFly <= 0) return;

    // Synchronously deduct in accountRef so rapid clicks/taps can never spend a Fly Wing twice or use when at 0
    accountRef.current = {
      ...accountRef.current,
      inventory: removeInventoryItem(latestInv, 601, 1),
    };

    roAudio.unlock();
    roAudio.playWing();

    const destId = curTravel.targetMapId;
    const nextDurationMs = Math.max(0, curTravel.durationMs - 1000);
    const elapsed = Date.now() - curTravel.startedAt;
    const arrivedNow = elapsed >= nextDurationMs;

    if (arrivedNow) {
      travelingStateRef.current = null;
      setTravelingState(null);
    } else {
      const nextPct = Math.min(100, Math.round((elapsed / Math.max(1, nextDurationMs)) * 100));
      const updated = { ...curTravel, durationMs: nextDurationMs, progressPct: nextPct };
      travelingStateRef.current = updated;
      setTravelingState(updated);
    }

    setAccount((prev) => {
      const curFly = prev.inventory.find((e) => e.itemId === 601 && Number(e.quantity) > 0);
      if (!curFly) return prev;
      return {
        ...prev,
        inventory: removeInventoryItem(prev.inventory, 601, 1),
        ...(arrivedNow && prev.unlockedMaps.includes(destId)
          ? {
              currentMapId: destId,
              ...(destId !== prev.currentMapId ? { lastVisitedMapId: prev.currentMapId } : {}),
            }
          : {}),
      };
    });
  }, []);

  const handleUseButterflyWingInTravel = useCallback(() => {
    if (!travelingState) return;
    const latest = accountRef.current;
    const destMap = MAPS_DB[travelingState.targetMapId];
    if (!destMap?.isTown || travelingState.targetMapId !== latest.savedMapId) return;
    const totalBwing = latest.inventory.reduce(
      (sum, e) => (e.itemId === 602 && Number(e.quantity) > 0 ? sum + Math.floor(Number(e.quantity)) : sum),
      0
    );
    if (totalBwing <= 0) return;

    accountRef.current = {
      ...latest,
      inventory: removeInventoryItem(latest.inventory, 602, 1),
    };

    roAudio.unlock();
    roAudio.playWing();
    const destId = latest.savedMapId;
    setTravelingState(null);
    setAccount((prev) => {
      const curBwing = prev.inventory.find((e) => e.itemId === 602 && Number(e.quantity) > 0);
      if (!curBwing) return prev;
      const nextMapId = MAPS_DB[destId] ? destId : prev.currentMapId;
      return {
        ...prev,
        inventory: removeInventoryItem(prev.inventory, 602, 1),
        currentMapId: nextMapId,
        ...(nextMapId !== prev.currentMapId ? { lastVisitedMapId: prev.currentMapId } : {}),
      };
    });
  }, [travelingState]);

  const handleUnlockMap = useCallback(
    (mapId: string, cost: number) => {
      if (!MAPS_DB[mapId] || travelingState) return;
      const latest = accountRef.current;
      const effectiveCost = adminModeRef.current ? 0 : Math.max(0, cost);
      if (latest.unlockedMaps.includes(mapId) || latest.explorationPoints < effectiveCost) return;
      roAudio.unlock();
      roAudio.playMapUnlock();
      const instantTravel = adminModeRef.current;
      const nextUnlocked = [...latest.unlockedMaps, mapId];
      accountRef.current = {
        ...latest,
        explorationPoints: latest.explorationPoints - effectiveCost,
        unlockedMaps: nextUnlocked,
        ...(instantTravel
          ? {
              currentMapId: mapId,
              ...(mapId !== latest.currentMapId ? { lastVisitedMapId: latest.currentMapId } : {}),
            }
          : {}),
      };
      setAccount((prev) => {
        if (prev.unlockedMaps.includes(mapId) || prev.explorationPoints < effectiveCost) return prev;
        return {
          ...prev,
          explorationPoints: prev.explorationPoints - effectiveCost,
          unlockedMaps: [...prev.unlockedMaps, mapId],
          ...(instantTravel
            ? {
                currentMapId: mapId,
                ...(mapId !== prev.currentMapId ? { lastVisitedMapId: prev.currentMapId } : {}),
              }
            : {}),
        };
      });
      if (instantTravel) {
        setSearchingEncounter(null);
        closeAllWindows();
        setActiveNpc(null);
      } else {
        startMapTravel(mapId);
      }
    },
    [travelingState, startMapTravel]
  );

  const handleToggleFavoriteMap = useCallback((mapId: string) => {
    if (!MAPS_DB[mapId]) return;
    roAudio.unlock();
    roAudio.playUiClick();
    setAccount((prev) => {
      const current = prev.favoriteMaps ?? [];
      const exists = current.includes(mapId);
      const nextFavs = exists ? current.filter((id) => id !== mapId) : [mapId, ...current];
      return { ...prev, favoriteMaps: nextFavs };
    });
  }, []);

  const handleToggleFavoriteItem = useCallback((itemId: number) => {
    if (!ITEMS_DB[itemId]) return;
    roAudio.unlock();
    roAudio.playUiClick();
    setAccount((prev) => {
      const current = prev.favoriteItems ?? [];
      const exists = current.includes(itemId);
      const nextFavs = exists ? current.filter((id) => id !== itemId) : [itemId, ...current];
      return { ...prev, favoriteItems: nextFavs };
    });
  }, []);

  const handleTravelToMap = useCallback(
    (mapId: string) => {
      if (!MAPS_DB[mapId] || travelingState) return;
      const latest = accountRef.current;
      if (!latest.unlockedMaps.includes(mapId) || latest.currentMapId === mapId) return;
      startMapTravel(mapId);
    },
    [travelingState, startMapTravel]
  );

  const handleSaveRespawnPoint = useCallback((mapId: string) => {
    roAudio.unlock();
    roAudio.playHeal();
    setAccount((prev) => ({ ...prev, savedMapId: mapId }));
  }, []);

  const handlePayKafraStorage = useCallback((): boolean => {
    if (accountRef.current.zeny < KAFRA_STORAGE_FEE) return false;
    setAccount((prev) => {
      if (prev.zeny < KAFRA_STORAGE_FEE) return prev;
      return { ...prev, zeny: prev.zeny - KAFRA_STORAGE_FEE };
    });
    return true;
  }, []);

  const handleKafraInstantRecovery = useCallback((): boolean => {
    const now = Date.now();
    const latest = accountRef.current;
    const hasRecovering = latest.characters.some((c) => Boolean(c.deadUntil && c.deadUntil > now));
    if (!hasRecovering || latest.zeny < KAFRA_INSTANT_RECOVERY_FEE) return false;
    roAudio.unlock();
    roAudio.playHeal();
    setAccount((prev) => {
      const checkNow = Date.now();
      const anyRec = prev.characters.some((c) => Boolean(c.deadUntil && c.deadUntil > checkNow));
      if (!anyRec || prev.zeny < KAFRA_INSTANT_RECOVERY_FEE) return prev;
      const partySet = new Set(prev.partyIds);
      const nextChars = prev.characters.map((c) => {
        const isRec = Boolean(c.deadUntil && c.deadUntil > checkNow);
        if (!isRec && !partySet.has(c.id)) return c;
        const d = computeRpgDerivedStats(c);
        return {
          ...c,
          deadUntil: null,
          sitting: false,
          hp: d.maxHp,
          sp: d.maxSp,
        };
      });
      return {
        ...prev,
        zeny: prev.zeny - KAFRA_INSTANT_RECOVERY_FEE,
        characters: nextChars,
      };
    });
    return true;
  }, []);

  const handleDepositStorage = useCallback(
    (itemId: number, qty: number, refine = 0, cards?: number[]) => {
      if (qty <= 0) return;
      const targetRef = refine > 0 ? Math.floor(refine) : 0;
      const targetCards = normalizeCardList(cards);
      setAccount((prev) => {
        const entry = prev.inventory.find(
          (e) =>
            e.itemId === itemId &&
            (e.refine ?? 0) === targetRef &&
            cardsEqual(e.cards, targetCards)
        );
        if (!entry || entry.quantity <= 0) return prev;
        const hasInStorage = prev.storage.some(
          (s) =>
            s.itemId === itemId &&
            (s.refine ?? 0) === targetRef &&
            cardsEqual(s.cards, targetCards)
        );
        if (!hasInStorage && prev.storage.length >= MAX_KAFRA_STORAGE_SLOTS) return prev;
        const moveQty = Math.min(entry.quantity, qty);
        return {
          ...prev,
          inventory: removeInventoryItem(prev.inventory, itemId, moveQty, targetRef, targetCards),
          storage: addInventoryItems(prev.storage, itemId, moveQty, targetRef, targetCards),
        };
      });
    },
    []
  );

  const handleWithdrawStorage = useCallback(
    (itemId: number, qty: number, refine = 0, cards?: number[]) => {
      const item = ITEMS_DB[itemId];
      if (!item || qty <= 0) return;
      const targetRef = refine > 0 ? Math.floor(refine) : 0;
      const targetCards = normalizeCardList(cards);
      setAccount((prev) => {
        const entry = prev.storage.find(
          (e) =>
            e.itemId === itemId &&
            (e.refine ?? 0) === targetRef &&
            cardsEqual(e.cards, targetCards)
        );
        if (!entry || entry.quantity <= 0) return prev;
        const rem = computeTotalAccountWeight(prev).remainingWeight;
        const maxFit = item.weight > 0 ? Math.floor(rem / item.weight) : entry.quantity;
        const moveQty = Math.min(entry.quantity, qty, maxFit);
        if (moveQty <= 0) return prev;
        return {
          ...prev,
          storage: removeInventoryItem(prev.storage, itemId, moveQty, targetRef, targetCards),
          inventory: addInventoryItems(prev.inventory, itemId, moveQty, targetRef, targetCards),
        };
      });
    },
    []
  );

  const handleKafraTeleport = useCallback((mapId: string, zenyCost: number) => {
    if (!MAPS_DB[mapId]) return;
    setAccount((prev) => {
      if (!prev.unlockedMaps.includes(mapId) || prev.zeny < zenyCost) return prev;
      return {
        ...prev,
        zeny: prev.zeny - zenyCost,
        currentMapId: mapId,
        ...(mapId !== prev.currentMapId ? { lastVisitedMapId: prev.currentMapId } : {}),
      };
    });
  }, []);

  const handleBuyItem = useCallback((itemId: number, qty: number, unitPrice: number) => {
    const item = ITEMS_DB[itemId];
    if (!item || qty <= 0 || unitPrice <= 0) return;
    roAudio.playCoin();
    setAccount((prev) => {
      const totalCost = unitPrice * qty;
      const totalWeight = item.weight * qty;
      const rem = computeTotalAccountWeight(prev).remainingWeight;
      if (prev.zeny < totalCost || totalWeight > rem) return prev;
      return {
        ...prev,
        zeny: prev.zeny - totalCost,
        inventory: addInventoryItems(prev.inventory, itemId, qty),
      };
    });
  }, []);

  const handleRefineEquipment = useCallback(
    (charId: string, slot: EquipSlot): RefineActionResult => {
      const latest = accountRef.current;
      const target = latest.characters.find((c) => c.id === charId);
      if (!target) return { ok: false, message: 'Personagem não encontrado.' };

      const itemId = target.equipment[slot];
      const item = itemId ? ITEMS_DB[itemId] : undefined;
      if (!item) return { ok: false, message: 'Nenhum equipamento equipado neste slot.' };

      const curRef = target.equippedRefines?.[slot] ?? 0;
      const cfg = getRefineConfig(item, curRef);
      if (!cfg) return { ok: false, message: 'Este equipamento não pode ser refinado.' };
      if (!cfg.canRefine) {
        return { ok: false, message: `${formatItemWithRefine(item.name, curRef)} já está no máximo!` };
      }

      const matEntry = latest.inventory.find(
        (e) => e.itemId === cfg.materialItemId && (e.refine ?? 0) === 0
      );
      if (!matEntry || matEntry.quantity < 1) {
        return { ok: false, message: `Você precisa de 1x ${cfg.materialName} no inventário.` };
      }
      if (latest.zeny < cfg.zenyCost) {
        return {
          ok: false,
          message: `Zeny insuficiente (${cfg.zenyCost.toLocaleString()}z necessários).`,
        };
      }

      const success = cfg.successRatePct >= 100 || Math.random() * 100 < cfg.successRatePct;
      roAudio.unlock();
      if (success) {
        roAudio.playRefineSuccess();
      } else {
        roAudio.playRefineFail();
      }

      const nextRefine = curRef + 1;

      setAccount((prev) => {
        const ch = prev.characters.find((c) => c.id === charId);
        if (!ch || ch.equipment[slot] !== item.id) return prev;
        if (prev.zeny < cfg.zenyCost) return prev;
        const curMat = prev.inventory.find(
          (e) => e.itemId === cfg.materialItemId && (e.refine ?? 0) === 0
        );
        if (!curMat || curMat.quantity < 1) return prev;

        const nextInv = removeInventoryItem(prev.inventory, cfg.materialItemId, 1, 0);
        const nextChars = prev.characters.map((c) => {
          if (c.id !== charId) return c;
          const nextEq = { ...c.equipment };
          const nextRefines = { ...(c.equippedRefines ?? {}) };
          const nextCards = { ...(c.equippedCards ?? {}) };
          if (success) {
            nextRefines[slot] = nextRefine;
          } else {
            delete nextEq[slot];
            delete nextRefines[slot];
            delete nextCards[slot];
          }
          const updated: PlayerCharacter = {
            ...c,
            equipment: nextEq,
            equippedRefines: nextRefines,
            equippedCards: nextCards,
          };
          const d = computeRpgDerivedStats(updated);
          updated.hp = Math.min(updated.hp, d.maxHp);
          updated.sp = Math.min(updated.sp, d.maxSp);
          return updated;
        });

        return {
          ...prev,
          zeny: prev.zeny - cfg.zenyCost,
          inventory: nextInv,
          characters: nextChars,
          maxRefineAchieved: Math.max(prev.maxRefineAchieved ?? 0, success ? nextRefine : 0),
        };
      });

      if (success) {
        return {
          ok: true,
          success: true,
          destroyed: false,
          newRefine: nextRefine,
          message: `CLING! Sucesso! ${formatItemWithRefine(item.name, nextRefine)} foi forjado com perfeição!`,
        };
      }

      return {
        ok: true,
        success: false,
        destroyed: true,
        newRefine: 0,
        message: `CRACK... O refino falhou! ${formatItemWithRefine(item.name, curRef)} foi destruído na forja.`,
      };
    },
    []
  );

  const handleConvertRoughOre = useCallback(
    (roughItemId: number, pureItemId: number): { ok: boolean; message: string } => {
      const roughDef = ITEMS_DB[roughItemId];
      const pureDef = ITEMS_DB[pureItemId];
      if (!roughDef || !pureDef) return { ok: false, message: 'Minério inválido.' };
      const latest = accountRef.current;
      const owned =
        latest.inventory.find((e) => e.itemId === roughItemId && (e.refine ?? 0) === 0)
          ?.quantity ?? 0;
      if (owned < 5) {
        return { ok: false, message: `Você precisa de pelo menos 5x ${roughDef.name}.` };
      }

      roAudio.unlock();
      roAudio.playRefineSuccess();

      setAccount((prev) => {
        const curOwned =
          prev.inventory.find((e) => e.itemId === roughItemId && (e.refine ?? 0) === 0)
            ?.quantity ?? 0;
        if (curOwned < 5) return prev;
        let nextInv = removeInventoryItem(prev.inventory, roughItemId, 5, 0);
        nextInv = addInventoryItems(nextInv, pureItemId, 1, 0);
        return { ...prev, inventory: nextInv };
      });

      return {
        ok: true,
        message: `Purificação concluída! 5x ${roughDef.name} → 1x ${pureDef.name}!`,
      };
    },
    []
  );

  const handleChangeFirstJob = useCallback((charId: string, newJob: RpgJobClass) => {
    roAudio.unlock();
    roAudio.playLevelUp();

    // Pre-check Rebirth alert details from current account ref
    const snap = accountRef.current;
    const snapTarget = snap.characters.find((c) => c.id === charId);
    const snapIsRebirth = Boolean(snapTarget && canRebirth(snapTarget) && newJob === 'high_novice');
    const snapRebirthCost = adminModeRef.current ? 0 : REBIRTH_ZENY_COST;
    const willRebirth = snapIsRebirth && snap.zeny >= snapRebirthCost;
    const removedAllyNames: string[] = [];
    if (willRebirth && snapTarget && snap.partyIds.includes(charId)) {
      for (const pid of snap.partyIds) {
        if (pid === charId) continue;
        const ally = snap.characters.find((c) => c.id === pid);
        if (ally && !isTranscendentJob(ally.job)) {
          removedAllyNames.push(ally.name);
        }
      }
    }

    setAccount((prev) => {
      const target = prev.characters.find((c) => c.id === charId);
      if (!target) return prev;

      const isRebirth = canRebirth(target) && newJob === 'high_novice';
      const isFirstAdv = canChangeFirstJob(target);
      const isSecondAdv = canChangeSecondJob(target);
      if (!isRebirth && !isFirstAdv && !isSecondAdv) return prev;

      if (isRebirth) {
        const rebirthCost = adminModeRef.current ? 0 : REBIRTH_ZENY_COST;
        if (prev.zeny < rebirthCost) return prev;

        let nextInv = [...prev.inventory];
        const nextEq = { ...target.equipment };
        const nextRefines = { ...(target.equippedRefines ?? {}) };
        const nextCards = { ...(target.equippedCards ?? {}) };

        // Probe dummy High Novice Lv 1 character to check which equipped gear must safely return to inventory
        const probeChar: PlayerCharacter = {
          ...target,
          job: 'high_novice',
          rebirthFromJob: target.job,
          baseLevel: 1,
          jobLevel: 1,
        };
        for (const slot of Object.keys(nextEq) as EquipSlot[]) {
          const itemId = nextEq[slot];
          if (!itemId) continue;
          const check = canEquipItem(probeChar, itemId);
          if (!check.ok) {
            nextInv = addInventoryItems(
              nextInv,
              itemId,
              1,
              nextRefines[slot] ?? 0,
              normalizeCardList(nextCards[slot])
            );
            delete nextEq[slot];
            delete nextRefines[slot];
            delete nextCards[slot];
          }
        }
        // Ensure High Novice always has a Knife equipped if weapon was unequipped
        if (!nextEq.weapon) {
          nextEq.weapon = JOB_META.high_novice.starterWeaponId ?? 1201;
        }

        const reborn: PlayerCharacter = {
          ...target,
          job: 'high_novice',
          rebirthFromJob: target.job,
          baseLevel: 1,
          baseExp: 0,
          jobLevel: 1,
          jobExp: 0,
          baseStats: { str: 1, agi: 1, vit: 1, int: 1, dex: 1, luk: 1 },
          statPoints: 100, // Official Pre-Renewal Transcendent Rebirth bonus!
          skillPoints: 0,
          skillPointsByTier: { novice: 0, first: 0, second: 0 },
          skills: { nv_basic: 0, nv_firstaid: 1 },
          skillUseLevels: {},
          activeSkillLoadout: ['nv_firstaid'],
          activeSkillBuffs: [],
          equipment: nextEq,
          equippedRefines: nextRefines,
          equippedCards: nextCards,
        };
        const d = computeRpgDerivedStats(reborn);
        reborn.hp = d.maxHp;
        reborn.sp = d.maxSp;

        const nextChars = prev.characters.map((c) => (c.id === charId ? reborn : c));
        // Enforce non-mixed party rule after Rebirth: remove any non-trans allies if reborn char is in party
        let nextPartyIds = prev.partyIds;
        if (prev.partyIds.includes(charId)) {
          const charMap = new Map(nextChars.map((c) => [c.id, c]));
          nextPartyIds = prev.partyIds.filter((id) => {
            const ch = charMap.get(id);
            return ch ? isTranscendentJob(ch.job) : false;
          });
          if (nextPartyIds.length === 0) nextPartyIds = [charId];
        }

        const nextPlayedJobs: RpgJobClass[] = Array.from(
          new Set<RpgJobClass>([...(prev.playedJobs ?? []), target.job, 'high_novice'])
        );
        return {
          ...prev,
          zeny: prev.zeny - rebirthCost,
          characters: nextChars,
          partyIds: nextPartyIds,
          selectedCharId: nextPartyIds.includes(prev.selectedCharId ?? '')
            ? prev.selectedCharId
            : charId,
          inventory: nextInv,
          playedJobs: nextPlayedJobs,
          totalRebirths: (prev.totalRebirths ?? 0) + 1,
          reachedNormal99: true,
        };
      }

      const allowedTargets = isFirstAdv
        ? getFirstJobOptions(target.job, target.rebirthFromJob)
        : getSecondJobOptions(target.job, target.gender, target.rebirthFromJob);
      if (!allowedTargets.includes(newJob)) return prev;

      const meta = JOB_META[newJob];
      let nextInv = [...prev.inventory];
      const nextEq = { ...target.equipment };
      const nextRefines = { ...(target.equippedRefines ?? {}) };
      const nextCards = { ...(target.equippedCards ?? {}) };

      if (meta.starterWeaponId) {
        if (nextEq.weapon) {
          nextInv = addInventoryItems(
            nextInv,
            nextEq.weapon,
            1,
            nextRefines.weapon ?? 0,
            normalizeCardList(nextCards.weapon)
          );
          delete nextRefines.weapon;
          delete nextCards.weapon;
        }
        nextEq.weapon = meta.starterWeaponId;
        if (isTwoHandedWeapon(meta.starterWeaponId) && nextEq.shield) {
          nextInv = addInventoryItems(
            nextInv,
            nextEq.shield,
            1,
            nextRefines.shield ?? 0,
            normalizeCardList(nextCards.shield)
          );
          delete nextEq.shield;
          delete nextRefines.shield;
          delete nextCards.shield;
        }
      }

      // Grant authentic starter Arrows and equip them when changing to Archer or Archer 2nd Class without ammo
      if (getBaseFirstJob(newJob) === 'archer' && !nextEq.ammo) {
        nextInv = addInventoryItems(
          nextInv,
          STARTER_ARCHER_ARROWS.itemId,
          STARTER_ARCHER_ARROWS.quantity
        );
        nextEq.ammo = STARTER_ARCHER_ARROWS.itemId;
      }

      const updated: PlayerCharacter = {
        ...target,
        job: newJob,
        jobLevel: 1,
        jobExp: 0,
        skillPoints: 0,
        skillPointsByTier: { novice: 0, first: 0, second: 0 },
        activeSkillLoadout: isFirstAdv
          ? target.activeSkillLoadout.filter((id) => id !== 'nv_firstaid')
          : [...target.activeSkillLoadout],
        equipment: nextEq,
        equippedRefines: nextRefines,
        equippedCards: nextCards,
      };
      const d = computeRpgDerivedStats(updated);
      updated.hp = d.maxHp;
      updated.sp = d.maxSp;

      const nextPlayedJobs = Array.from(
        new Set([...(prev.playedJobs ?? []), newJob, getBaseFirstJob(newJob)])
      );
      return {
        ...prev,
        characters: prev.characters.map((c) => (c.id === charId ? updated : c)),
        inventory: nextInv,
        playedJobs: nextPlayedJobs,
      };
    });
    if (willRebirth && snapTarget) {
      setRebirthAlert({
        charName: snapTarget.name,
        removedAllies: removedAllyNames,
      });
    }
    openOrFocusWindow(willRebirth ? 'status' : 'skills');
  }, [openOrFocusWindow]);

  // ==================== EXPLORE (3-7s MONSTER SEARCH) & MULTI-CHAR BATTLE RESOLUTION ====================

  const launchEncounterNow = useCallback(() => {
    const latest = accountRef.current;
    const mapDef = MAPS_DB[latest.currentMapId];
    if (!mapDef || mapDef.isTown) return;

    const cap = Math.max(1, Math.min(MAX_PARTY_SLOTS, latest.unlockedPartySlots));
    const currentParty = latest.partyIds
      .map((id) => latest.characters.find((c) => c.id === id))
      .filter((c): c is PlayerCharacter => Boolean(c))
      .slice(0, cap);

    if (currentParty.length === 0) return;
    if (currentParty.some((c) => c.sitting)) return;

    const now = Date.now();
    const aliveParty = currentParty.filter((c) => !(c.deadUntil && c.deadUntil > now));
    if (aliveParty.length === 0) return;

    const completed = latest.mapCompletedDifficulties[latest.currentMapId];
    const rawDiff = latest.selectedMapDifficulty[latest.currentMapId] ?? 'easy';
    const activeDifficulty: MapDifficulty = isMapDifficultyUnlocked(completed, rawDiff)
      ? rawDiff
      : 'easy';
    // Inferno mode challenges are one-time only and cannot be replayed once cleared
    if (isInfernoDifficulty(activeDifficulty) && completed?.includes(activeDifficulty)) {
      return;
    }

    const mobs = generateEncounterMobIds(
      latest.currentMapId,
      !latest.firstBattleCompleted,
      activeDifficulty
    );
    const weightSnap = computeTotalAccountWeight(latest);
    setActiveArenaBossMobId(null);
    setActiveEncounterMobs(mobs);
    setActiveEncounterDifficulty(activeDifficulty);
    setBattlePartySnapshot(aliveParty);
    setBattleRemainingWeight(weightSnap.remainingWeight);
    setBattleKey((k) => k + 1);
    closeAllWindows();
    setActiveNpc(null);
    setScreen('PVE_BATTLE');
  }, []);

  // Random 3-7s timer simulating the party scouting for monsters before entering combat
  useEffect(() => {
    if (!searchingEncounter) return;
    const { startedAt, durationMs } = searchingEncounter;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      if (elapsed >= durationMs) {
        window.clearInterval(interval);
        setSearchingEncounter(null);
        launchEncounterNow();
      } else {
        setSearchingEncounter((prev) => (prev ? { ...prev, progressPct: pct } : null));
      }
    }, 60);

    return () => window.clearInterval(interval);
  }, [searchingEncounter?.startedAt, searchingEncounter?.durationMs, launchEncounterNow]);

  const handleExplore = useCallback(() => {
    if (searchingEncounter || travelingState) return;
    const latest = accountRef.current;
    const mapDef = MAPS_DB[latest.currentMapId];
    if (!mapDef || mapDef.isTown) return;

    const cap = Math.max(1, Math.min(MAX_PARTY_SLOTS, latest.unlockedPartySlots));
    const currentParty = latest.partyIds
      .map((id) => latest.characters.find((c) => c.id === id))
      .filter((c): c is PlayerCharacter => Boolean(c))
      .slice(0, cap);

    if (currentParty.length === 0) return;
    // Block exploration while ANY party member is sitting!
    if (currentParty.some((c) => c.sitting)) return;

    const now = Date.now();
    const aliveParty = currentParty.filter((c) => !(c.deadUntil && c.deadUntil > now));
    if (aliveParty.length === 0) return;

    const completed = latest.mapCompletedDifficulties[latest.currentMapId];
    const rawDiff = latest.selectedMapDifficulty[latest.currentMapId] ?? 'easy';
    const activeDifficulty: MapDifficulty = isMapDifficultyUnlocked(completed, rawDiff)
      ? rawDiff
      : 'easy';
    if (isInfernoDifficulty(activeDifficulty) && completed?.includes(activeDifficulty)) {
      return;
    }

    if (adminModeRef.current) {
      closeAllWindows();
      launchEncounterNow();
      return;
    }

    // Reduce exploration search time when the party's average Base Level is significantly higher than the map's monsters
    const avgPartyLv =
      aliveParty.reduce((sum, c) => sum + c.baseLevel, 0) / Math.max(1, aliveParty.length);
    const avgMobLv = getAverageMapMobLevel(latest.currentMapId);
    const levelDiff = avgPartyLv - avgMobLv;
    const speedMult =
      levelDiff >= 10
        ? Math.max(0.45, 1 - ((levelDiff - 8) / 36) * 0.55)
        : 1;
    const speedBoostPct = speedMult < 0.99 ? Math.round((1 - speedMult) * 100) : 0;
    const baseDurationMs = 1800 + Math.random() * 2400; // 1.8s to 4.2s base random search
    const durationMs = Math.max(850, Math.round(baseDurationMs * speedMult));
    closeAllWindows();
    setSearchingEncounter({
      startedAt: Date.now(),
      durationMs,
      progressPct: 0,
      speedBoostPct,
    });
  }, [searchingEncounter, travelingState, launchEncounterNow]);

  const handleCancelSearch = useCallback(() => {
    roAudio.playUiClose();
    setSearchingEncounter(null);
  }, []);

  const handleUseFlyWingInSearch = useCallback(() => {
    const curSearch = searchingEncounterRef.current;
    if (!curSearch) return;
    const latestInv = accountRef.current.inventory;
    const totalFly = latestInv.reduce(
      (sum, e) => (e.itemId === 601 && Number(e.quantity) > 0 ? sum + Math.floor(Number(e.quantity)) : sum),
      0
    );
    if (totalFly <= 0) return;

    // Synchronously update accountRef before async React commit so rapid clicks can never consume 0-stock Fly Wings
    accountRef.current = {
      ...accountRef.current,
      inventory: removeInventoryItem(latestInv, 601, 1),
    };

    roAudio.unlock();
    roAudio.playWing();

    const nextDurationMs = Math.max(0, curSearch.durationMs - 1000);
    const elapsed = Date.now() - curSearch.startedAt;
    const readyNow = elapsed >= nextDurationMs;

    setAccount((prev) => {
      const curFly = prev.inventory.find((e) => e.itemId === 601 && Number(e.quantity) > 0);
      if (!curFly) return prev;
      return {
        ...prev,
        inventory: removeInventoryItem(prev.inventory, 601, 1),
      };
    });

    if (readyNow) {
      searchingEncounterRef.current = null;
      setSearchingEncounter(null);
      launchEncounterNow();
    } else {
      const nextPct = Math.min(100, Math.round((elapsed / Math.max(1, nextDurationMs)) * 100));
      const updated = { ...curSearch, durationMs: nextDurationMs, progressPct: nextPct };
      searchingEncounterRef.current = updated;
      setSearchingEncounter(updated);
    }
  }, [launchEncounterNow]);

  // ESC cancels searching or traveling overlay when active
  useEffect(() => {
    if (!searchingEncounter && !travelingState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (travelingState) {
        roAudio.playUiClose();
        setTravelingState(null);
      } else if (searchingEncounter) {
        roAudio.playUiClose();
        setSearchingEncounter(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchingEncounter, travelingState]);

  const handleBattleComplete = useCallback(
    (rawReport: BattleReport, encounteredMobIds: number[]): BattleReport => {
      const latestBefore = accountRef.current;
      const arenaBossEntry =
        activeArenaBossMobId !== null ? getArenaBossEntry(activeArenaBossMobId) : undefined;
      const isArenaBossBattle = Boolean(arenaBossEntry);
      const bossAlreadyClaimed = Boolean(
        arenaBossEntry && (latestBefore.arenaDefeatedBossIds ?? []).includes(arenaBossEntry.mobId)
      );
      const bossFirstClearReward = Boolean(
        arenaBossEntry && rawReport.victory && !bossAlreadyClaimed
      );

      const totalDefeated = rawReport.monstersDefeated.reduce((acc, m) => acc + m.count, 0);
      const updatedCharsById = new Map<string, PlayerCharacter>();
      let totalBaseLevelsGained = 0;
      let totalJobLevelsGained = 0;
      const isFullDefeat = !rawReport.victory && !rawReport.fled;
      const battleDiff: MapDifficulty = rawReport.difficulty ?? activeEncounterDifficulty;
      // Arena Boss: EXP ONLY on first clear victory.
      // Challenge (Inferno) modes ONLY award EXP on victory (0 EXP on defeat or flee).
      // All other modes award 0 EXP if the entire party is wiped out.
      const forbidExp = isArenaBossBattle
        ? !bossFirstClearReward
        : isInfernoDifficulty(battleDiff)
          ? !rawReport.victory
          : isFullDefeat;
      const savedTarget = latestBefore.savedMapId;
      const respawnMapId =
        !isArenaBossBattle && isFullDefeat && !adminModeRef.current && MAPS_DB[savedTarget]
          ? savedTarget
          : undefined;

      // Apply EXP, Level-Ups, and Official Pre-Renewal 1% Death EXP Penalty for EVERY participating party member
      const enrichedMembers: PartyMemberBattleReport[] = rawReport.memberReports.map((mr) => {
        const charBefore = isArenaBossBattle
          ? latestBefore.characters.find((c) => c.id === mr.charId) ??
            battlePartySnapshot.find((c) => c.id === mr.charId)
          : battlePartySnapshot.find((c) => c.id === mr.charId) ??
            account.characters.find((c) => c.id === mr.charId);
        if (!charBefore) return mr;

        const effectiveBaseExp = forbidExp ? 0 : mr.baseExpGained;
        const effectiveJobExp = forbidExp ? 0 : mr.jobExpGained;
        const expRes = applyExpGain(charBefore, effectiveBaseExp, effectiveJobExp);
        const statPointsGained = Math.max(0, expRes.char.statPoints - charBefore.statPoints);
        totalBaseLevelsGained += expRes.baseLevelsGained;
        totalJobLevelsGained += expRes.jobLevelsGained;

        const diedInBattle = !mr.alive && !rawReport.fled;
        let nextChar: PlayerCharacter = {
          ...expRes.char,
          battlesWon: charBefore.battlesWon + (rawReport.victory ? 1 : 0),
          monstersDefeated: charBefore.monstersDefeated + totalDefeated,
        };

        let baseExpLost = 0;
        let jobExpLost = 0;
        let deathPenaltyExemptNovice = false;

        if (isArenaBossBattle) {
          // Arena Boss rules: preserve world-map HP/SP/status (no death penalty or cooldown); if leveled up, keep full HP/SP
          if (expRes.baseLevelsGained === 0) {
            nextChar = {
              ...nextChar,
              hp: charBefore.hp,
              sp: charBefore.sp,
              sitting: charBefore.sitting,
              deadUntil: charBefore.deadUntil,
              activeSkillBuffs: charBefore.activeSkillBuffs,
            };
          }
        } else if (adminModeRef.current) {
          nextChar = {
            ...nextChar,
            sitting: false,
            deadUntil: null,
            activeSkillBuffs: mr.endingSkillBuffs ?? [],
          };
          const fullStats = computeRpgDerivedStats(nextChar);
          nextChar.hp = fullStats.maxHp;
          nextChar.sp = fullStats.maxSp;
        } else if (diedInBattle) {
          const penalty = applyDeathExpPenalty(nextChar);
          nextChar = {
            ...penalty.char,
            hp: 0,
            sp: 0,
            sitting: false,
            deadUntil: Date.now() + DEATH_COOLDOWN_MS,
            activeSkillBuffs: [],
          };
          baseExpLost = penalty.baseExpLost;
          jobExpLost = penalty.jobExpLost;
          deathPenaltyExemptNovice = penalty.exemptNovice;
        } else {
          nextChar = {
            ...nextChar,
            activeSkillBuffs: mr.endingSkillBuffs ?? [],
          };
          if (expRes.baseLevelsGained === 0) {
            const dAfter = computeRpgDerivedStats(nextChar);
            nextChar.hp = Math.min(dAfter.maxHp, mr.endingHp);
            nextChar.sp = Math.min(dAfter.maxSp, mr.endingSp);
          }
        }

        updatedCharsById.set(charBefore.id, nextChar);

        return {
          ...mr,
          baseExpGained: effectiveBaseExp,
          jobExpGained: effectiveJobExp,
          baseLevelsGained: expRes.baseLevelsGained,
          jobLevelsGained: expRes.jobLevelsGained,
          statPointsGained,
          baseExpLost,
          jobExpLost,
          deathPenaltyExemptNovice,
          endingHp: isArenaBossBattle ? mr.endingHp : nextChar.hp,
          maxHp: computeRpgDerivedStats(nextChar).maxHp,
          endingSp: isArenaBossBattle ? mr.endingSp : nextChar.sp,
          maxSp: computeRpgDerivedStats(nextChar).maxSp,
          expProgress: {
            baseLevelBefore: charBefore.baseLevel,
            baseExpBefore: charBefore.baseExp,
            baseLevelAfter: nextChar.baseLevel,
            baseExpAfter: nextChar.baseExp,
            baseReqAfter: getRequiredBaseExp(nextChar.baseLevel, isTranscendentJob(nextChar.job)),
            jobLevelBefore: charBefore.jobLevel,
            jobExpBefore: charBefore.jobExp,
            jobLevelAfter: nextChar.jobLevel,
            jobExpAfter: nextChar.jobExp,
            jobReqAfter: getRequiredJobExp(nextChar.job, nextChar.jobLevel),
          },
        };
      });

      const lead = enrichedMembers[0];
      const battleMapId = latestBefore.currentMapId;
      const totalMonstersDefeated = rawReport.monstersDefeated.reduce(
        (sum, m) => sum + m.count,
        0
      );
      const mapProgGain = isArenaBossBattle
        ? 0
        : (rawReport.mapProgressGained ?? totalMonstersDefeated);

      // Check one-time mastery completion & compute map progress snapshot for (battleMapId, battleDiff)
      let masteryRewardEarned: MapMasteryEarned | undefined;
      let mapProgressSnapshot: BattleReport['mapProgressSnapshot'];
      const isInfernoBattle = isInfernoDifficulty(battleDiff);
      const diffProgDelta =
        !isArenaBossBattle && rawReport.victory ? (isInfernoBattle ? 1 : mapProgGain) : 0;
      if (!isArenaBossBattle && !MAPS_DB[battleMapId]?.isTown) {
        const curDiffProg = latestBefore.mapDifficultyProgress[battleMapId]?.[battleDiff] ?? 0;
        const completedBefore = latestBefore.mapCompletedDifficulties[battleMapId] ?? [];
        const alreadyCompleted = completedBefore.includes(battleDiff);
        const goal = getMapDifficultyGoal(battleMapId, battleDiff);
        const afterProg =
          goal > 0 ? Math.min(goal, curDiffProg + diffProgDelta) : curDiffProg + diffProgDelta;
        const completedNow =
          rawReport.victory && goal > 0 && !alreadyCompleted && afterProg >= goal;

        mapProgressSnapshot = {
          mapId: battleMapId,
          difficulty: battleDiff,
          before: goal > 0 ? Math.min(goal, curDiffProg) : curDiffProg,
          after: afterProg,
          goal,
          gained: diffProgDelta,
          completedNow,
          alreadyCompleted,
        };

        if (completedNow) {
          masteryRewardEarned = {
            mapId: battleMapId,
            difficulty: battleDiff,
            unlockedNextDifficulty: getNextMapDifficulty(battleDiff),
            reward: getMapMasteryReward(battleMapId, battleDiff),
            pendingClaim: true,
          };
        }
      }

      if (totalBaseLevelsGained > 0) {
        roAudio.playLevelUp();
      }

      const effectiveDrops = isArenaBossBattle
        ? bossFirstClearReward
          ? rawReport.drops
          : []
        : rawReport.drops;

      const enrichedReport: BattleReport = {
        ...rawReport,
        baseExpGained: forbidExp ? 0 : rawReport.baseExpGained,
        jobExpGained: forbidExp ? 0 : rawReport.jobExpGained,
        explorationGained: isArenaBossBattle ? 0 : rawReport.explorationGained,
        mapProgressGained: isArenaBossBattle ? 0 : rawReport.mapProgressGained,
        zenyGained: isArenaBossBattle ? 0 : rawReport.zenyGained,
        drops: effectiveDrops,
        difficulty: battleDiff,
        ...(arenaBossEntry
          ? {
              arenaBoss: {
                mobId: arenaBossEntry.mobId,
                mobName: arenaBossEntry.mob.name,
                category: arenaBossEntry.category,
                firstClearReward: bossFirstClearReward,
                alreadyClaimed: bossAlreadyClaimed,
                dropRate: ARENA_BOSS_DROP_RATE,
              },
            }
          : {}),
        masteryRewardEarned,
        mapProgressSnapshot,
        respawnedToMapId: respawnMapId,
        baseLevelsGained: totalBaseLevelsGained,
        jobLevelsGained: totalJobLevelsGained,
        endingHp: lead ? lead.endingHp : rawReport.endingHp,
        endingSp: lead ? lead.endingSp : rawReport.endingSp,
        expProgress: lead?.expProgress,
        memberReports: enrichedMembers,
      };

      setAccount((prev) => {
        let nextInv = [...prev.inventory];
        if (!isArenaBossBattle && rawReport.arrowsConsumed) {
          for (const [idStr, qty] of Object.entries(rawReport.arrowsConsumed)) {
            if (qty > 0) {
              nextInv = removeInventoryItem(nextInv, Number(idStr), qty);
            }
          }
        }
        if (!isArenaBossBattle && rawReport.fled && !adminModeRef.current) {
          nextInv = removeInventoryItem(nextInv, 601, 1);
        }
        let remainingCap = computeTotalAccountWeight({ ...prev, inventory: nextInv }).remainingWeight;
        for (const drop of effectiveDrops) {
          if (drop.lostDueToWeight) continue;
          const unitWeight = ITEMS_DB[drop.itemId]?.weight ?? 0;
          const needed = unitWeight * drop.quantity;
          if (needed <= remainingCap) {
            nextInv = addInventoryItems(nextInv, drop.itemId, drop.quantity);
            remainingCap = Math.max(0, remainingCap - needed);
          }
        }

        // Unlock mastery completion & next difficulty; player collects reward manually via Gift Box!
        const nextMapDifficultyProgress = { ...prev.mapDifficultyProgress };
        const nextMapCompletedDifficulties = { ...prev.mapCompletedDifficulties };
        const mapId = prev.currentMapId;

        if (!isArenaBossBattle && rawReport.victory && diffProgDelta > 0 && !MAPS_DB[mapId]?.isTown) {
          const prevEntry = nextMapDifficultyProgress[mapId] ?? {
            easy: 0,
            medium: 0,
            hard: 0,
            insane: 0,
            inferno1: 0,
            inferno2: 0,
          };
          const goal = getMapDifficultyGoal(mapId, battleDiff);
          const updatedVal =
            goal > 0
              ? Math.min(goal, (prevEntry[battleDiff] ?? 0) + diffProgDelta)
              : (prevEntry[battleDiff] ?? 0) + diffProgDelta;
          nextMapDifficultyProgress[mapId] = {
            ...prevEntry,
            [battleDiff]: updatedVal,
          };

          const prevCompleted = nextMapCompletedDifficulties[mapId] ?? [];
          if (goal > 0 && updatedVal >= goal && !prevCompleted.includes(battleDiff)) {
            const ordered = ALL_MAP_DIFFICULTIES.filter(
              (d) => d === battleDiff || prevCompleted.includes(d)
            );
            nextMapCompletedDifficulties[mapId] = ordered;
          }
        }

        const nextBestiary = { ...prev.bestiary };
        for (const mId of encounteredMobIds) {
          const existing = nextBestiary[mId] ?? {
            mobId: mId,
            encountered: false,
            defeatedCount: 0,
            discoveredDrops: [],
          };
          nextBestiary[mId] = { ...existing, encountered: true };
        }
        for (const def of rawReport.monstersDefeated) {
          const existing = nextBestiary[def.mobId] ?? {
            mobId: def.mobId,
            encountered: true,
            defeatedCount: 0,
            discoveredDrops: [],
          };
          const mobDef = MONSTERS_DB[def.mobId];
          const revealedDrops = new Set(existing.discoveredDrops);
          if (mobDef) {
            for (const drop of effectiveDrops) {
              if (mobDef.drops.some((md) => md.itemId === drop.itemId)) {
                revealedDrops.add(drop.itemId);
              }
            }
          }
          nextBestiary[def.mobId] = {
            ...existing,
            encountered: true,
            defeatedCount: existing.defeatedCount + def.count,
            discoveredDrops: Array.from(revealedDrops),
          };
        }

        const nextChars = prev.characters.map((c) => updatedCharsById.get(c.id) ?? c);
        const nextCurrentMapId =
          !isArenaBossBattle && isFullDefeat && !adminModeRef.current && MAPS_DB[prev.savedMapId]
            ? prev.savedMapId
            : prev.currentMapId;

        const zenyDelta = isArenaBossBattle ? 0 : rawReport.zenyGained;
        const nextZeny = Math.max(0, prev.zeny + zenyDelta);
        const droppedCards = effectiveDrops
          .filter((d) => ITEMS_DB[d.itemId]?.category === 'card')
          .map((d) => d.itemId);
        const nextDiscoveredCardIds =
          droppedCards.length > 0
            ? Array.from(new Set([...(prev.discoveredCardIds ?? []), ...droppedCards]))
            : prev.discoveredCardIds ?? [];
        const anyNormal99 = nextChars.some((c) => c.baseLevel >= 99 && !isTranscendentJob(c.job));
        const anyTrans99 = nextChars.some((c) => c.baseLevel >= 99 && isTranscendentJob(c.job));

        let nextArenaDefeatedBossIds = prev.arenaDefeatedBossIds ?? [];
        let nextArenaMinibossWins = prev.arenaMinibossWins ?? 0;
        let nextArenaMvpWins = prev.arenaMvpWins ?? 0;
        if (arenaBossEntry && rawReport.victory) {
          if (!nextArenaDefeatedBossIds.includes(arenaBossEntry.mobId)) {
            nextArenaDefeatedBossIds = [...nextArenaDefeatedBossIds, arenaBossEntry.mobId];
          }
          if (arenaBossEntry.category === 'mvp') nextArenaMvpWins += 1;
          else nextArenaMinibossWins += 1;
        }

        return {
          ...prev,
          currentMapId: nextCurrentMapId,
          ...(nextCurrentMapId !== prev.currentMapId
            ? { lastVisitedMapId: prev.currentMapId }
            : {}),
          characters: nextChars,
          firstBattleCompleted: prev.firstBattleCompleted || (!isArenaBossBattle && !rawReport.fled),
          explorationPoints:
            prev.explorationPoints + (isArenaBossBattle ? 0 : rawReport.explorationGained),
          mapExploration: isArenaBossBattle
            ? prev.mapExploration
            : {
                ...prev.mapExploration,
                [mapId]: (prev.mapExploration[mapId] ?? 0) + mapProgGain,
              },
          mapDifficultyProgress: nextMapDifficultyProgress,
          mapCompletedDifficulties: nextMapCompletedDifficulties,
          inventory: nextInv,
          zeny: nextZeny,
          maxZenyHeld: Math.max(prev.maxZenyHeld ?? 0, nextZeny),
          totalZenyEarned: (prev.totalZenyEarned ?? 0) + Math.max(0, zenyDelta),
          discoveredCardIds: nextDiscoveredCardIds,
          reachedNormal99: Boolean(prev.reachedNormal99 || anyNormal99),
          reachedTrans99: Boolean(prev.reachedTrans99 || anyTrans99),
          bestiary: nextBestiary,
          arenaDefeatedBossIds: nextArenaDefeatedBossIds,
          arenaMinibossWins: nextArenaMinibossWins,
          arenaMvpWins: nextArenaMvpWins,
        };
      });

      return enrichedReport;
    },
    [account.characters, activeArenaBossMobId, activeEncounterDifficulty, battlePartySnapshot]
  );

  const handleOpenPvpPoc = useCallback(() => {
    setPrevScreenBeforePvp(screen === 'PVP_POC' ? 'CHAR_SELECT' : screen);
    closeAllWindows();
    setScreen('PVP_POC');
  }, [screen, closeAllWindows]);

  const currentMap = MAPS_DB[account.currentMapId] ?? MAPS_DB.prt_fild08;
  const canExplorePartyNow =
    partyMembers.length > 0 &&
    !partyMembers.some((c) => c.sitting) &&
    partyMembers.some((c) => !(c.deadUntil && c.deadUntil > Date.now()));

  const flyWingCount = account.inventory.reduce(
    (sum, e) => (e.itemId === 601 && Number(e.quantity) > 0 ? sum + Math.floor(Number(e.quantity)) : sum),
    0
  );
  const butterflyWingCount = account.inventory.reduce(
    (sum, e) => (e.itemId === 602 && Number(e.quantity) > 0 ? sum + Math.floor(Number(e.quantity)) : sum),
    0
  );
  const flyWingItem = ITEMS_DB[601];
  const butterflyWingItem = ITEMS_DB[602];

  const searchingOverlay = searchingEncounter
    ? (() => {
        const remainingSec = Math.max(
          0.1,
          (searchingEncounter.durationMs - (Date.now() - searchingEncounter.startedAt)) / 1000
        );
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-2.5 sm:p-4">
            <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-lg border-2 border-[#f0c774]/80 bg-[#1a1511] shadow-[0_24px_64px_rgba(0,0,0,0.85)]">
              <div className="flex items-center justify-between border-b border-[#c8a15a]/40 bg-gradient-to-r from-[#2e2318] via-[#403020] to-[#2e2318] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Compass className="h-4 w-4 animate-spin text-[#fef08a]" />
                  <span className="font-display text-xs font-bold tracking-widest text-[#f8ead0]">
                    EXPLORANDO {currentMap.id.toUpperCase()}
                  </span>
                </div>
                <button
                  onClick={handleCancelSearch}
                  title="Cancelar busca (ESC)"
                  className="rounded border border-[#c8a15a]/35 bg-[#241b13] p-1 text-[#d6c29f] hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="p-4 text-center sm:p-5">
                {/* Scouting Party Sprites */}
                <div className="flex flex-wrap items-center justify-center gap-2 py-2">
                  {partyMembers
                    .filter((m) => !(m.deadUntil && m.deadUntil > Date.now()))
                    .map((m) => {
                      const d = computeRpgDerivedStats(m);
                      return (
                        <div
                          key={m.id}
                          className="flex flex-col items-center rounded border border-[#c8a15a]/30 bg-[#130f0c] px-2 py-1.5"
                        >
                          <HeroSpritePreview
                            job={m.job}
                            gender={m.gender}
                            hairStyle={m.hairStyle}
                            hairColor={m.hairColor}
                            weaponType={d.weaponType}
                            hasShield={Boolean(m.equipment.shield)}
                            width={52}
                            height={52}
                          />
                          <span className="mt-0.5 max-w-[68px] truncate text-[10px] font-bold text-[#f3e1be]">
                            {m.name}
                          </span>
                        </div>
                      );
                    })}
                </div>

                <div className="mt-3 text-sm font-bold text-[#fff5e2]">
                  Procurando monstros em {currentMap.name}...
                </div>
                <p className="mt-1 text-xs text-[#b7a587]">
                  Sua equipe está vasculhando o campo (~{remainingSec.toFixed(1)}s).
                </p>
                {searchingEncounter.speedBoostPct && searchingEncounter.speedBoostPct > 0 ? (
                  <div className="mt-1.5 inline-flex items-center gap-1 rounded border border-emerald-400/45 bg-emerald-950/60 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    Busca acelerada (-{searchingEncounter.speedBoostPct}% tempo • Nível superior ao mapa)
                  </div>
                ) : null}

                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#271e15]">
                  <div
                    className="h-full bg-gradient-to-r from-[#d97706] via-[#facc15] to-[#4ade80] transition-all duration-100"
                    style={{ width: `${Math.max(8, searchingEncounter.progressPct)}%` }}
                  />
                </div>

                {/* Fly Wing Accelerator Button */}
                {flyWingItem && (
                  <div className="mt-4 flex flex-col items-center gap-1.5">
                    <button
                      type="button"
                      disabled={flyWingCount <= 0}
                      aria-disabled={flyWingCount <= 0}
                      onClick={() => {
                        if (flyWingCount <= 0) return;
                        handleUseFlyWingInSearch();
                      }}
                      title={
                        flyWingCount > 0
                          ? `Consome 1 Asa de Mosca para reduzir 1 segundo da busca (Inventário: ${flyWingCount})`
                          : 'Você não possui Asa de Mosca no inventário'
                      }
                      className={`flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-extrabold transition ${
                        flyWingCount > 0
                          ? 'border-sky-400/75 bg-gradient-to-b from-[#172c44] to-[#0f1d2e] text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.22)] hover:border-sky-300 hover:brightness-115 active:scale-[0.98] cursor-pointer'
                          : 'pointer-events-none border-[#c8a15a]/20 bg-[#14100d] text-[#6d5f4a] cursor-not-allowed opacity-55'
                      }`}
                    >
                      <img
                        src={flyWingItem.icon}
                        alt={flyWingItem.name}
                        className="h-5 w-5 [image-rendering:pixelated]"
                      />
                      <span>Asa de Mosca</span>
                      <span className="font-mono-num rounded bg-sky-500/25 px-1.5 py-0.5 text-[10px] text-sky-200">
                        -1s
                      </span>
                      <span
                        className={`font-mono-num rounded px-1.5 py-0.5 text-[10px] ${
                          flyWingCount > 0
                            ? 'bg-black/35 text-[#fde68a]'
                            : 'bg-red-950/60 text-red-300'
                        }`}
                      >
                        Inventário: {flyWingCount}
                      </span>
                    </button>
                  </div>
                )}

                <button
                  onClick={handleCancelSearch}
                  className="mt-3 rounded border border-[#c8a15a]/40 bg-[#231b14] px-4 py-1.5 text-xs font-semibold text-[#cbb89a] transition hover:border-[#f0c774] hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        );
      })()
    : null;

  const travelingOverlay = travelingState
    ? (() => {
        const fromMap = MAPS_DB[travelingState.fromMapId] ?? currentMap;
        const targetMap = MAPS_DB[travelingState.targetMapId] ?? currentMap;
        const remainingSec = Math.max(
          0.1,
          (travelingState.durationMs - (Date.now() - travelingState.startedAt)) / 1000
        );
        const isTravelingToSavedCity = Boolean(
          targetMap.isTown &&
            travelingState.targetMapId === account.savedMapId &&
            travelingState.targetMapId !== account.currentMapId
        );

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2.5 sm:p-4">
            <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-lg border-2 border-emerald-400/75 bg-[#1a1511] shadow-[0_24px_64px_rgba(0,0,0,0.85)]">
              <div className="flex items-center justify-between border-b border-emerald-500/35 bg-gradient-to-r from-[#16261d] via-[#1f3528] to-[#16261d] px-4 py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 animate-bounce text-emerald-300" />
                  <span className="font-display truncate text-xs font-bold tracking-widest text-emerald-100">
                    VIAJANDO PARA {targetMap.id.toUpperCase()}
                  </span>
                </div>
                <button
                  onClick={handleCancelTravel}
                  title="Cancelar viagem (ESC)"
                  className="rounded border border-emerald-400/35 bg-[#132119] p-1 text-emerald-200 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="p-4 text-center sm:p-5">
                {/* Direct Origin -> Destination Indicator */}
                <div className="mb-3 flex flex-wrap items-center justify-center gap-2 rounded border border-[#c8a15a]/25 bg-[#120e0b] px-3 py-2 text-[11px]">
                  <span className="rounded border border-[#c8a15a]/45 bg-[#1f1812] px-2 py-0.5 font-bold text-[#f3e1be]">
                    {fromMap.name}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span className="rounded border border-emerald-400/75 bg-emerald-950/75 px-2 py-0.5 font-bold text-emerald-200">
                    {targetMap.name}
                  </span>
                </div>

                {/* Traveling Party Sprites */}
                <div className="flex items-center justify-center gap-2 py-1.5">
                  {partyMembers.map((m) => {
                    const d = computeRpgDerivedStats(m);
                    return (
                      <div
                        key={m.id}
                        className="flex flex-col items-center rounded border border-[#c8a15a]/30 bg-[#130f0c] px-2 py-1.5"
                      >
                        <HeroSpritePreview
                          job={m.job}
                          gender={m.gender}
                          hairStyle={m.hairStyle}
                          hairColor={m.hairColor}
                          weaponType={d.weaponType}
                          hasShield={Boolean(m.equipment.shield)}
                          width={52}
                          height={52}
                        />
                        <span className="mt-0.5 max-w-[68px] truncate text-[10px] font-bold text-[#f3e1be]">
                          {m.name}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-2.5 text-sm font-bold text-[#fff5e2]">
                  A caminho de {targetMap.name}...
                </div>
                <p className="mt-1 text-xs text-[#b7a587]">
                  Sua equipe está cruzando Rune-Midgarts (~{remainingSec.toFixed(1)}s restantes).
                </p>

                <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-[#1b241d]">
                  <div
                    className="h-full bg-gradient-to-r from-[#10b981] via-[#34d399] to-[#facc15] transition-all duration-100"
                    style={{ width: `${Math.max(6, travelingState.progressPct)}%` }}
                  />
                </div>

                {/* Wing Acceleration Controls (Fly Wing always + Butterfly Wing strictly if in inventory when destination = saved city) */}
                <div className="mt-4 flex flex-col items-center gap-2">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {flyWingItem && (
                      <button
                        type="button"
                        disabled={flyWingCount <= 0}
                        onClick={() => {
                          if (flyWingCount <= 0) return;
                          handleUseFlyWingInTravel();
                        }}
                        title={
                          flyWingCount > 0
                            ? `Consome 1 Asa de Mosca para reduzir 1 segundo da viagem (Inventário: ${flyWingCount})`
                            : 'Você não possui Asa de Mosca no inventário'
                        }
                        className={`flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-extrabold transition ${
                          flyWingCount > 0
                            ? 'border-sky-400/75 bg-gradient-to-b from-[#172c44] to-[#0f1d2e] text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.22)] hover:border-sky-300 hover:brightness-115 active:scale-[0.98] cursor-pointer'
                            : 'border-[#c8a15a]/20 bg-[#14100d] text-[#6d5f4a] cursor-not-allowed opacity-60'
                        }`}
                      >
                        <img
                          src={flyWingItem.icon}
                          alt={flyWingItem.name}
                          className="h-5 w-5 [image-rendering:pixelated]"
                        />
                        <span>Asa de Mosca</span>
                        <span className="font-mono-num rounded bg-sky-500/25 px-1.5 py-0.5 text-[10px] text-sky-200">
                          -1s
                        </span>
                        <span
                          className={`font-mono-num rounded px-1.5 py-0.5 text-[10px] ${
                            flyWingCount > 0
                              ? 'bg-black/35 text-[#fde68a]'
                              : 'bg-red-950/60 text-red-300'
                          }`}
                        >
                          Inventário: {flyWingCount}
                        </span>
                      </button>
                    )}

                    {isTravelingToSavedCity && butterflyWingItem && (
                      <button
                        type="button"
                        disabled={butterflyWingCount <= 0}
                        onClick={() => {
                          if (butterflyWingCount <= 0) return;
                          handleUseButterflyWingInTravel();
                        }}
                        title={
                          butterflyWingCount > 0
                            ? `Consome 1 Asa de Borboleta para teleportar imediatamente para sua cidade salva (Inventário: ${butterflyWingCount})`
                            : 'Necessário possuir Asa de Borboleta no inventário para usar o teleporte instantâneo'
                        }
                        className={`flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-extrabold transition ${
                          butterflyWingCount > 0
                            ? 'border-amber-300/90 bg-gradient-to-b from-[#6b3c14] to-[#42230a] text-[#fef08a] shadow-[0_0_14px_rgba(251,191,36,0.28)] hover:border-amber-200 hover:brightness-115 active:scale-[0.98] cursor-pointer'
                            : 'border-red-500/25 bg-[#14100d] text-[#7a6852] cursor-not-allowed opacity-60'
                        }`}
                      >
                        <img
                          src={butterflyWingItem.icon}
                          alt={butterflyWingItem.name}
                          className="h-5 w-5 [image-rendering:pixelated]"
                        />
                        <span>Asa de Borboleta</span>
                        <span className="rounded bg-amber-500/25 px-1.5 py-0.5 text-[10px] text-amber-200">
                          Instantâneo
                        </span>
                        <span
                          className={`font-mono-num rounded px-1.5 py-0.5 text-[10px] ${
                            butterflyWingCount > 0
                              ? 'bg-black/35 text-[#fff4de]'
                              : 'bg-red-950/65 text-red-300'
                          }`}
                        >
                          Inventário: {butterflyWingCount}
                        </span>
                      </button>
                    )}
                  </div>

                  {isTravelingToSavedCity && butterflyWingCount <= 0 && (
                    <div className="text-[10.5px] font-medium text-[#a79276]">
                      Você possui <strong className="text-red-300">0 Asa de Borboleta</strong> no inventário (compre no Tool Dealer para retorno instantâneo).
                    </div>
                  )}
                </div>

                <button
                  onClick={handleCancelTravel}
                  className="mt-3 rounded border border-[#c8a15a]/40 bg-[#231b14] px-4 py-1.5 text-xs font-semibold text-[#cbb89a] transition hover:border-[#f0c774] hover:text-white cursor-pointer"
                >
                  Cancelar Viagem
                </button>
              </div>
            </div>
          </div>
        );
      })()
    : null;

  const openedBoxModal = openedBoxResult
    ? (() => {
        const boxItem = ITEMS_DB[openedBoxResult.boxId];
        const rolledItem = ITEMS_DB[openedBoxResult.itemId];
        if (!boxItem || !rolledItem) return null;
        const isViolet = openedBoxResult.boxId === 617;
        const isCardAlbum = openedBoxResult.boxId === 616;
        const cardEffect = rolledItem.category === 'card' ? CARD_EFFECTS_DB[rolledItem.id] : null;
        const remainingBoxes =
          account.inventory.find((e) => e.itemId === openedBoxResult.boxId)?.quantity ?? 0;

        const rarityStyle: Record<
          MysteryBoxRollResult['rarity'],
          { label: string; badge: string; ring: string; glow: string }
        > = {
          common: {
            label: isCardAlbum ? 'Carta Comum' : 'Comum',
            badge: 'border-slate-400/50 bg-slate-800/75 text-slate-200',
            ring: 'border-[#c8a15a]/45',
            glow: 'from-slate-500/10 to-transparent',
          },
          uncommon: {
            label: isCardAlbum ? 'Carta Incomum' : 'Incomum',
            badge: 'border-emerald-400/60 bg-emerald-950/80 text-emerald-200',
            ring: 'border-emerald-400/60',
            glow: 'from-emerald-500/15 to-transparent',
          },
          rare: {
            label: isCardAlbum ? 'Carta Rara' : 'Raro',
            badge: isCardAlbum
              ? 'border-amber-300/80 bg-amber-950/85 text-amber-200'
              : isViolet
                ? 'border-fuchsia-400/70 bg-purple-950/85 text-fuchsia-200'
                : 'border-sky-400/70 bg-sky-950/85 text-sky-200',
            ring: isCardAlbum
              ? 'border-amber-300/80'
              : isViolet
                ? 'border-fuchsia-400/75'
                : 'border-sky-400/75',
            glow: isCardAlbum
              ? 'from-amber-400/20 to-transparent'
              : isViolet
                ? 'from-fuchsia-500/20 to-transparent'
                : 'from-sky-500/20 to-transparent',
          },
          treasure: {
            label: isCardAlbum ? 'Carta MVP / Lendária!' : 'Tesouro!',
            badge: 'border-amber-300/85 bg-amber-950/90 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.35)]',
            ring: 'border-amber-300/85',
            glow: 'from-amber-400/25 to-transparent',
          },
        };
        const rs = rarityStyle[openedBoxResult.rarity];

        return (
          <div
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
            onClick={() => {
              roAudio.playUiClose();
              setOpenedBoxResult(null);
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md overflow-hidden rounded-xl border-2 bg-gradient-to-b from-[#1e1713] to-[#120d0a] shadow-[0_24px_60px_rgba(0,0,0,0.85)] ${
                isCardAlbum
                  ? 'border-amber-300/85'
                  : isViolet
                    ? 'border-purple-400/75'
                    : 'border-sky-400/75'
              }`}
            >
              <div
                className={`flex items-center justify-between border-b px-4 py-2.5 ${
                  isCardAlbum
                    ? 'border-amber-400/40 bg-gradient-to-r from-[#3b2509] via-[#59380f] to-[#2e1c07]'
                    : isViolet
                      ? 'border-purple-400/35 bg-gradient-to-r from-[#2e1640] via-[#3c1c54] to-[#261136]'
                      : 'border-sky-400/35 bg-gradient-to-r from-[#132944] via-[#1a3a5e] to-[#0f2036]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <img
                    src={boxItem.icon}
                    alt={boxItem.name}
                    className="h-6 w-6 [image-rendering:pixelated]"
                  />
                  <div>
                    <div className="font-cinzel text-xs font-bold tracking-wider text-white">
                      {isCardAlbum ? `${boxItem.name} Aberto!` : `${boxItem.name} Aberta!`}
                    </div>
                    <div className="text-[10px] text-white/70">
                      {isCardAlbum
                        ? 'Sorteio de Cartas Clássicas Pre-Renewal'
                        : 'Tabela Clássica Pre-Renewal'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    roAudio.playUiClose();
                    setOpenedBoxResult(null);
                  }}
                  className="rounded p-1 text-white/70 transition hover:bg-white/10 hover:text-white cursor-pointer"
                  aria-label="Fechar"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className={`relative bg-gradient-to-b ${rs.glow} px-5 py-5 text-center`}>
                <div className="mb-3 flex flex-wrap items-center justify-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${rs.badge}`}
                  >
                    <Sparkles className="h-3 w-3" />
                    {rs.label}
                  </span>
                  {openedBoxResult.isNewCard && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/80 bg-emerald-950/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-200">
                      Nova Carta na Coleção!
                    </span>
                  )}
                </div>

                <div
                  className={`mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-xl border-2 bg-[#140f0c]/95 shadow-inner ${rs.ring}`}
                >
                  <img
                    src={rolledItem.icon}
                    alt={rolledItem.name}
                    className="h-14 w-14 object-contain [image-rendering:pixelated]"
                  />
                </div>

                <div className="font-cinzel text-lg font-bold text-[#fff4de]">
                  {rolledItem.name}
                  {openedBoxResult.quantity > 1 && (
                    <span className="ml-1.5 font-mono-num text-sm text-amber-300">
                      ×{openedBoxResult.quantity}
                    </span>
                  )}
                </div>
                {cardEffect && (
                  <div className="mt-2 rounded-lg border border-amber-400/35 bg-[#1b140d] px-3 py-2 text-left text-[11px]">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      <span>Carta de Equipamento</span>
                      <span>{CARD_COMPOUND_LABELS[cardEffect.compoundSlot]}</span>
                    </div>
                    <div className="mt-1 font-medium text-[#f5e7cb]">{cardEffect.summary}</div>
                  </div>
                )}
                <div className="mt-1.5 text-xs leading-relaxed text-[#cbb89a]">
                  {rolledItem.description}
                </div>
                <div className="mt-2.5 text-[11px] text-emerald-300/90">
                  Item adicionado automaticamente ao inventário.
                </div>

                <div className="mt-5 flex items-center justify-center gap-2.5">
                  {remainingBoxes > 0 && (
                    <button
                      onClick={() => {
                        handleUseItem(selectedChar?.id ?? '', openedBoxResult.boxId);
                      }}
                      className={`flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-extrabold text-white transition active:scale-[0.98] cursor-pointer ${
                        isCardAlbum
                          ? 'border-amber-300/80 bg-gradient-to-b from-amber-600 to-amber-800 hover:brightness-115'
                          : isViolet
                            ? 'border-purple-300/80 bg-gradient-to-b from-purple-700 to-purple-900 hover:brightness-115'
                            : 'border-sky-300/80 bg-gradient-to-b from-sky-700 to-sky-900 hover:brightness-115'
                      }`}
                    >
                      <Gift className="h-3.5 w-3.5" />
                      {isCardAlbum ? 'Abrir Outro' : 'Abrir Outra'} ({remainingBoxes} restante
                      {remainingBoxes > 1 ? 's' : ''})
                    </button>
                  )}
                  <button
                    onClick={() => {
                      roAudio.playUiClose();
                      setOpenedBoxResult(null);
                    }}
                    className="rounded-lg border border-[#c8a15a]/50 bg-[#231b14] px-4 py-2 text-xs font-semibold text-[#e8d9bd] transition hover:border-[#f0c774] hover:text-white cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()
    : null;

  // ==================== SCREEN ROUTING ====================

  if (!bootState.done && !bootState.fading) {
    return (
      <GameLoadingScreen
        progress={bootState.progress}
        stageLabel={bootState.stage}
        fadingOut={false}
      />
    );
  }

  const loadingOverlay = !bootState.done ? (
    <GameLoadingScreen
      progress={bootState.progress}
      stageLabel={bootState.stage}
      fadingOut={bootState.fading}
    />
  ) : null;

  if (screen === 'PVP_POC') {
    return (
      <>
        <PvpPocMode onBackToRpg={() => setScreen(prevScreenBeforePvp)} />
        {loadingOverlay}
      </>
    );
  }

  if (screen === 'ARENA_BATTLE' && arenaPartySnapshot.length > 0) {
    const tierDef = getArenaTierDef(activeArenaTier) ?? ARENA_TIERS[0];
    return (
      <ArenaBattleView
        key={`arena_${tierDef.tier}_${arenaBattleKey}`}
        partyMembers={arenaPartySnapshot}
        tierDef={tierDef}
        onComplete={handleArenaComplete}
        onRematch={() => handleStartArenaMatch(tierDef.tier)}
        onChallengeNextTier={(nextTier) => handleStartArenaMatch(nextTier)}
        onExitArena={() => {
          setScreen('WORLD_MAP');
          setArenaModalInitialMode('pvp');
          setArenaModalInitialTier(tierDef.tier);
          setArenaModalInitialBossId(null);
          setShowArenaModal(true);
        }}
      />
    );
  }

  if (screen === 'PVE_BATTLE' && battlePartySnapshot.length > 0) {
    const liveWeight = computeTotalAccountWeight(account);
    const effectiveExpRate = adminMode ? adminExpRate : EXP_RATE_MULTIPLIER;
    const effectiveDropRate = adminMode ? adminDropRate : DROP_RATE_MULTIPLIER;
    const activeBossEntry =
      activeArenaBossMobId !== null ? getArenaBossEntry(activeArenaBossMobId) : undefined;
    return (
      <>
        <PveBattleView
          key={battleKey}
          characters={battlePartySnapshot}
          inventory={account.inventory}
          mapId={activeBossEntry ? activeBossEntry.arenaMapId : account.currentMapId}
          difficulty={activeEncounterDifficulty}
          mobIds={activeEncounterMobs}
          expRate={effectiveExpRate}
          dropRate={activeBossEntry ? ARENA_BOSS_DROP_RATE : effectiveDropRate}
          availableZeny={account.zeny}
          remainingWeightCapacity={battleRemainingWeight}
          currentWeight={liveWeight.currentWeight}
          maxWeight={liveWeight.maxWeight}
          canExploreAgain={activeBossEntry ? true : canExplorePartyNow}
          isSearchingAgain={Boolean(searchingEncounter)}
          adminMode={adminMode}
          arenaBoss={
            activeBossEntry
              ? {
                  mobId: activeBossEntry.mobId,
                  mobName: activeBossEntry.mob.name,
                  category: activeBossEntry.category,
                  alreadyClaimed: activeArenaBossClaimedAtStart,
                  dropRate: ARENA_BOSS_DROP_RATE,
                }
              : undefined
          }
          onComplete={handleBattleComplete}
          onExploreAgain={
            activeBossEntry
              ? () => handleStartArenaBossMatch(activeBossEntry.mobId)
              : handleExplore
          }
          onExitToMap={() => {
            setSearchingEncounter(null);
            if (activeBossEntry) {
              setActiveArenaBossMobId(null);
              setArenaModalInitialMode(activeBossEntry.category);
              setArenaModalInitialBossId(activeBossEntry.mobId);
              setScreen('WORLD_MAP');
              setShowArenaModal(true);
            } else {
              setScreen('WORLD_MAP');
            }
          }}
        />
        {searchingOverlay}
      </>
    );
  }

  if (screen === 'WORLD_MAP' && selectedChar) {
    const effectiveExpRate = adminMode ? adminExpRate : EXP_RATE_MULTIPLIER;
    const effectiveDropRate = adminMode ? adminDropRate : DROP_RATE_MULTIPLIER;
    return (
      <>
        <WorldMapHub
          account={account}
          selectedChar={selectedChar}
          partyMembers={partyMembers}
          isSearching={Boolean(searchingEncounter)}
          isTraveling={Boolean(travelingState)}
          adminMode={adminMode}
          expRate={effectiveExpRate}
          dropRate={effectiveDropRate}
          onToggleAdminMode={handleToggleAdminMode}
          onAdminSetExpRate={handleAdminSetExpRate}
          onAdminSetDropRate={handleAdminSetDropRate}
          onAdminSetZeny={handleAdminSetZeny}
          onAdminUnlockAllMaps={handleAdminUnlockAllMaps}
          onResetAccount={handleResetAccount}
          onSelectMapDifficulty={handleSelectMapDifficulty}
          onClaimMasteryReward={handleClaimMasteryReward}
          onExplore={handleExplore}
          onUnlockPartySlot={handleUnlockPartySlot}
          onUnlockMap={handleUnlockMap}
          onTravelToMap={handleTravelToMap}
          onToggleFavoriteMap={handleToggleFavoriteMap}
          onToggleFavoriteItem={handleToggleFavoriteItem}
          onOpenNpc={(npc) => {
            roAudio.playUiOpen();
            closeAllWindows();
            setActiveNpc(npc);
          }}
          onToggleSit={handleToggleSit}
          onStandAllParty={handleStandAllParty}
          onUseItem={handleUseItem}
          onUseItemOnParty={handleUseItemOnParty}
          onSetWorldHotbarSlot={handleSetWorldHotbarSlot}
          onOpenWindow={(win) => {
            roAudio.playUiOpen();
            setActiveNpc(null);
            openOrFocusWindow(win);
          }}
          onSwitchChar={(id) => {
            roAudio.playUiTab();
            handleSwitchChar(id);
          }}
          onBackToCharSelect={() => {
            roAudio.playUiClick();
            setSearchingEncounter(null);
            setTravelingState(null);
            closeAllWindows();
            setActiveNpc(null);
            setShowAchievements(false);
            setShowArenaModal(false);
            setTutorialOpen(false);
            setTutorialTargetId(null);
            setCharSelectOpenCreate(false);
            setScreen('CHAR_SELECT');
          }}
          onOpenPvpPoc={handleOpenPvpPoc}
          onOpenTutorial={handleOpenTutorial}
          onOpenAchievements={() => {
            setActiveNpc(null);
            setShowArenaModal(false);
            setShowAchievements(true);
          }}
          onOpenArena={() => {
            setActiveNpc(null);
            setShowAchievements(false);
            setArenaModalInitialMode('pvp');
            setArenaModalInitialTier(null);
            setArenaModalInitialBossId(null);
            setShowArenaModal(true);
          }}
          tutorialOpen={tutorialOpen}
          tutorialTargetId={tutorialTargetId}
        />

        <RpgWindows
          openWindows={openWindows}
          account={account}
          selectedChar={selectedChar}
          adminMode={adminMode}
          onCloseWindow={closeWindow}
          onFocusWindow={focusWindow}
          onOpenWindow={(win) => {
            roAudio.playUiOpen();
            openOrFocusWindow(win);
          }}
          onSwitchChar={(id) => {
            roAudio.playUiTab();
            handleSwitchChar(id);
          }}
          onTogglePartyMember={handleTogglePartyMember}
          onSwitchPartyToChar={handleSwitchPartyToChar}
          onUnlockPartySlot={handleUnlockPartySlot}
          onGoCreateCharacter={() => {
            roAudio.playUiClick();
            closeAllWindows();
            setActiveNpc(null);
            setCharSelectOpenCreate(true);
            setScreen('CHAR_SELECT');
          }}
          onUpgradeStat={handleUpgradeStat}
          onResetStats={handleResetStats}
          onRenameCharacter={handleRenameCharacter}
          onLearnSkill={handleLearnSkill}
          onResetSkills={handleResetSkills}
          onToggleBattleSkill={handleToggleBattleSkill}
          onReorderBattleSkill={handleReorderBattleSkill}
          onSetSkillUseLevel={handleSetSkillUseLevel}
          onSetCombatMode={handleSetCombatMode}
          onSetTacticalMode={handleSetTacticalMode}
          onUseItem={handleUseItem}
          onEquipItem={handleEquipItem}
          onUnequipSlot={handleUnequipSlot}
          onAutoEquipParty={handleAutoEquipParty}
          onSellItem={handleSellItem}
          onCompoundCard={handleCompoundCard}
          onChangeFirstJob={handleChangeFirstJob}
          onOpenJobChange={() => {
            roAudio.playUiOpen();
            openOrFocusWindow('jobChange');
          }}
        />

        <PronteraNpcModal
          npcId={activeNpc}
          account={account}
          selectedChar={selectedChar}
          adminMode={adminMode}
          onClose={() => setActiveNpc(null)}
          onSwitchChar={handleSwitchChar}
          onSaveRespawnPoint={handleSaveRespawnPoint}
          onPayKafraStorage={handlePayKafraStorage}
          onKafraInstantRecovery={handleKafraInstantRecovery}
          onDepositStorage={handleDepositStorage}
          onWithdrawStorage={handleWithdrawStorage}
          onKafraTeleport={handleKafraTeleport}
          onBuyItem={handleBuyItem}
          onBuyAchievementShopItem={handleBuyAchievementShopItem}
          onOpenAchievements={() => {
            setActiveNpc(null);
            setShowAchievements(true);
          }}
          onEquipItem={handleEquipItem}
          onSellItem={handleSellItem}
          onRefineEquipment={handleRefineEquipment}
          onConvertRoughOre={handleConvertRoughOre}
        />

        <AchievementsModal
          open={showAchievements}
          account={account}
          onClose={() => setShowAchievements(false)}
          onClaimAchievement={handleClaimAchievement}
          onClaimAllAchievements={handleClaimAllAchievements}
          onOpenAchievementShop={() => {
            setShowAchievements(false);
            closeAllWindows();
            setActiveNpc('achievement_master');
          }}
        />

        <ArenaModal
          open={showArenaModal}
          account={account}
          partyMembers={partyMembers}
          adminMode={adminMode}
          initialMode={arenaModalInitialMode}
          initialTier={arenaModalInitialTier}
          initialBossMobId={arenaModalInitialBossId}
          onClose={() => setShowArenaModal(false)}
          onStartArenaMatch={handleStartArenaMatch}
          onStartArenaBossMatch={handleStartArenaBossMatch}
          onOpenPartyWindow={() => openOrFocusWindow('party')}
        />

        {rebirthAlert && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Aviso de Renascimento"
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 p-4"
            onClick={() => setRebirthAlert(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-lg border-2 border-fuchsia-400/80 bg-[#1a1122] text-[#f5efe6] shadow-[0_0_40px_rgba(217,70,239,0.35)]"
            >
              <div className="flex items-center justify-between gap-2 border-b border-fuchsia-400/35 bg-gradient-to-r from-[#341448] via-[#2b123b] to-[#1e0f2b] px-4 py-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-300" />
                  <h3 className="font-display text-sm font-extrabold tracking-wider text-fuchsia-100">
                    Renascimento Concluído — Regra de Equipe
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRebirthAlert(null)}
                  aria-label="Fechar aviso"
                  className="rounded border border-fuchsia-400/40 bg-black/30 p-1 text-fuchsia-200 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-3 p-4 text-xs leading-relaxed text-[#e8dcf2]">
                <p>
                  <strong className="text-[#fef08a]">{rebirthAlert.charName}</strong> renasceu como{' '}
                  <strong className="text-sky-300">High Novice</strong> e agora pertence à linhagem{' '}
                  <strong className="text-fuchsia-300">Transcendente</strong>!
                </p>
                <div className="rounded border border-amber-400/50 bg-amber-950/40 p-3 text-amber-100">
                  <strong>Atenção:</strong> Personagens <strong>Transcendentes</strong> e{' '}
                  <strong>Não-Transcendentes</strong> não podem compor a mesma equipe.
                  {rebirthAlert.removedAllies.length > 0 && (
                    <p className="mt-1.5 text-amber-200">
                      Aliados não-transcendentes removidos automaticamente do grupo ativo:{' '}
                      <strong>{rebirthAlert.removedAllies.join(', ')}</strong>.
                    </p>
                  )}
                </div>
                <p className="text-[11px] text-[#bba9c9]">
                  Você pode alternar entre equipes Normais e Transcendentes a qualquer momento na
                  janela de Grupo usando o botão <strong>Trocar Equipe</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setRebirthAlert(null)}
                  className="w-full rounded-md border border-fuchsia-300 bg-gradient-to-b from-fuchsia-600 to-purple-800 py-2 text-xs font-extrabold uppercase tracking-wider text-white transition hover:brightness-110 cursor-pointer"
                >
                  Entendi
                </button>
              </div>
            </div>
          </div>
        )}

        {searchingOverlay}
        {travelingOverlay}
        {openedBoxModal}

        <WorldMapTutorial
          open={tutorialOpen}
          isTown={Boolean(MAPS_DB[account.currentMapId]?.isTown)}
          onStepTargetChange={setTutorialTargetId}
          onFinish={handleCloseTutorial}
          onSkip={handleCloseTutorial}
        />
      </>
    );
  }

  return (
    <>
      <CharacterSelectScreen
        account={account}
        initialCreating={charSelectOpenCreate}
        onSelectCharacter={handleSelectCharacter}
        onTogglePartyMember={handleTogglePartyMember}
        onSwitchPartyToChar={handleSwitchPartyToChar}
        onCreateCharacter={handleCreateCharacter}
        onRenameCharacter={handleRenameCharacter}
        onDeleteCharacter={handleDeleteCharacter}
        onOpenPvpPoc={handleOpenPvpPoc}
      />
      {loadingOverlay}
    </>
  );
}
