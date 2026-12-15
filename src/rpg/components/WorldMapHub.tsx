import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Armchair,
  ArrowRight,
  Backpack,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Coins,
  Compass,
  Crown,
  DoorOpen,
  Eye,
  Flame,
  Gift,
  Heart,
  HeartPulse,
  HelpCircle,
  LocateFixed,
  Lock,
  MapPin,
  Music,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  Skull,
  Sparkles,
  Star,
  Swords,
  Trash2,
  Unlock,
  Users,
  Volume2,
  VolumeX,
  Wrench,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { roAudio } from '../../game/audio';
import {
  ALL_MAP_DIFFICULTIES,
  ASPD_POTION_IDS,
  INFERNO_DIFFICULTY_ORDER,
  ITEMS_DB,
  JOB_META,
  MAPS_DB,
  MAP_DIFFICULTY_META,
  MAP_DIFFICULTY_ORDER,
  MAX_PARTY_SLOTS,
  MONSTERS_DB,
  PARTY_SLOT_UNLOCK_COSTS,
  WORLD_MAP_LOCKED_TILES,
  WORLD_MAP_URL,
  getDifficultySpawnWeights,
  getMapDifficultyGoal,
  getMapMasteryReward,
  getMapUnlockCost,
  getPreRenewalElementMult,
  getSkillIconUrl,
  getTownNpcs,
  isEliteOrMvpMonster,
  isInfernoDifficulty,
  isMapDifficultyUnlocked,
  isTranscendentJob,
} from '../database';
import {
  canChangeAnyJob,
  canRebirth,
  canSpendSkillPoints,
  canSpendStatPoints,
  computeRpgDerivedStats,
  computeTotalAccountWeight,
  evaluateMapLevelMatch,
  formatBuffRemaining,
  getActiveAspdPotion,
  getActiveSkillBuffs,
  getArcherArrowStatus,
  getRequiredBaseExp,
  getRequiredJobExp,
} from '../formulas';
import { AccountState, MapDifficulty, PlayerCharacter, PronteraNpcId, RoElement } from '../types';
import { HeroSpritePreview } from './HeroSpritePreview';
import {
  getItemCategoryNameClass,
  getItemCategoryStaticSurfaceClass,
} from './itemCategoryStyles';
import { MapSearchModal } from './MapSearchModal';
import { MonsterSpritePreview } from './MonsterSpritePreview';
import { ActiveRpgWindow } from './RpgWindows';
import { TutorialTargetId } from './WorldMapTutorial';

interface WorldMapHubProps {
  account: AccountState;
  selectedChar: PlayerCharacter;
  partyMembers: PlayerCharacter[];
  isSearching: boolean;
  isTraveling: boolean;
  adminMode: boolean;
  expRate: number;
  dropRate: number;
  onToggleAdminMode: () => void;
  onAdminSetExpRate: (rate: number) => void;
  onAdminSetDropRate: (rate: number) => void;
  onAdminSetZeny: (zeny: number) => void;
  onAdminUnlockAllMaps: () => void;
  onResetAccount: () => void;
  onSelectMapDifficulty: (mapId: string, difficulty: MapDifficulty) => void;
  onClaimMasteryReward: (mapId: string, difficulty: MapDifficulty) => void;
  onExplore: () => void;
  onUnlockPartySlot: () => void;
  onUnlockMap: (mapId: string, cost: number) => void;
  onTravelToMap: (mapId: string) => void;
  onToggleFavoriteMap: (mapId: string) => void;
  onOpenNpc: (npcId: PronteraNpcId) => void;
  onToggleSit: (charId: string) => void;
  onStandAllParty: () => void;
  onUseItem: (charId: string, itemId: number) => void;
  onUseItemOnParty: (itemId: number) => void;
  onSetWorldHotbarSlot: (slotIndex: number, itemId: number | null) => void;
  onOpenWindow: (win: ActiveRpgWindow) => void;
  onSwitchChar: (charId: string) => void;
  onBackToCharSelect: () => void;
  onOpenPvpPoc: () => void;
  onOpenTutorial: () => void;
  tutorialOpen?: boolean;
  tutorialTargetId?: TutorialTargetId | null;
}

const ELEMENTS_ORDER: { id: RoElement; label: string }[] = [
  { id: 'neutral', label: 'Neutral' },
  { id: 'water', label: 'Water' },
  { id: 'earth', label: 'Earth' },
  { id: 'fire', label: 'Fire' },
  { id: 'wind', label: 'Wind' },
  { id: 'poison', label: 'Poison' },
  { id: 'holy', label: 'Holy' },
  { id: 'shadow', label: 'Shadow' },
  { id: 'ghost', label: 'Ghost' },
  { id: 'undead', label: 'Undead' },
];

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatSpawnPct(weight: number, total: number): string {
  if (total <= 0 || weight <= 0) return '0%';
  const raw = (weight / total) * 100;
  if (raw < 1) return `${raw.toFixed(1)}%`;
  return `${Math.round(raw)}%`;
}

export function WorldMapHub({
  account,
  selectedChar,
  partyMembers,
  isSearching,
  isTraveling,
  adminMode,
  expRate,
  dropRate,
  onToggleAdminMode,
  onAdminSetExpRate,
  onAdminSetDropRate,
  onAdminSetZeny,
  onAdminUnlockAllMaps,
  onResetAccount,
  onSelectMapDifficulty,
  onClaimMasteryReward,
  onExplore,
  onUnlockPartySlot,
  onUnlockMap,
  onTravelToMap,
  onToggleFavoriteMap,
  onOpenNpc,
  onToggleSit,
  onStandAllParty,
  onUseItem,
  onUseItemOnParty,
  onSetWorldHotbarSlot,
  onOpenWindow,
  onSwitchChar,
  onBackToCharSelect,
  onOpenPvpPoc,
  onOpenTutorial,
  tutorialOpen = false,
  tutorialTargetId = null,
}: WorldMapHubProps) {
  const [inspectMobId, setInspectMobId] = useState<number | null>(null);
  const [showAspdPotionsModal, setShowAspdPotionsModal] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [hotbarConfigSlot, setHotbarConfigSlot] = useState<number | null>(null);
  const [hotbarToast, setHotbarToast] = useState<string | null>(null);
  const hotbarToastTimerRef = useRef<number | null>(null);
  const [claimRewardModal, setClaimRewardModal] = useState<{
    mapId: string;
    difficulty: MapDifficulty;
  } | null>(null);
  const [audioSnap, setAudioSnap] = useState(() => roAudio.getSettings());
  const [showMapSearch, setShowMapSearch] = useState(false);
  const [mapSearchInitialId, setMapSearchInitialId] = useState<string | null>(null);
  const [showFavoritesPopover, setShowFavoritesPopover] = useState(false);
  const [mobileTab, setMobileTab] = useState<'map' | 'info' | 'shop'>('map');
  const [showMonsters, setShowMonsters] = useState(true);
  const [showNpcs, setShowNpcs] = useState(true);
  const [showShop, setShowShop] = useState(true);
  const [adminZenyInput, setAdminZenyInput] = useState<string>(() => String(account.zeny));
  const [mapZoom, setMapZoom] = useState(1);
  const [mapPan, setMapPan] = useState({ x: 0, y: 0 });
  const [isDraggingMap, setIsDraggingMap] = useState(false);
  const mapViewportRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, origPanX: 0, origPanY: 0 });
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => roAudio.subscribe(() => setAudioSnap(roAudio.getSettings())), []);

  useEffect(() => {
    setAdminZenyInput(String(account.zeny));
  }, [account.zeny]);

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, []);

  // Ensure collapsible sidebar panels and active mobile tab match the highlighted tutorial target
  useEffect(() => {
    if (!tutorialOpen || !tutorialTargetId) return;
    if (
      tutorialTargetId === 'world-map' ||
      tutorialTargetId === 'explore-action' ||
      tutorialTargetId === 'consumable-hotbar'
    ) {
      setMobileTab('map');
    } else if (tutorialTargetId === 'map-panel' || tutorialTargetId === 'bestiary-or-npcs') {
      setMobileTab('info');
      setShowMonsters(true);
      setShowNpcs(true);
    } else if (tutorialTargetId === 'exploration-shop') {
      setMobileTab('shop');
      setShowShop(true);
    }
  }, [tutorialOpen, tutorialTargetId]);

  const showHotbarNotice = (msg: string) => {
    setHotbarToast(msg);
    if (hotbarToastTimerRef.current) window.clearTimeout(hotbarToastTimerRef.current);
    hotbarToastTimerRef.current = window.setTimeout(() => {
      setHotbarToast(null);
      hotbarToastTimerRef.current = null;
    }, 2200);
  };

  useEffect(() => {
    return () => {
      if (hotbarToastTimerRef.current) window.clearTimeout(hotbarToastTimerRef.current);
    };
  }, []);

  const worldHotbar = Array.from({ length: 10 }, (_, i) => account.worldHotbar?.[i] ?? null);

  const handleActivateHotbarSlot = (slotIdx: number) => {
    const itemId = worldHotbar[slotIdx];
    if (itemId === null) {
      roAudio.playUiOpen();
      setHotbarConfigSlot(slotIdx);
      return;
    }
    const item = ITEMS_DB[itemId];
    if (!item || item.category !== 'usable') return;
    const qty = account.inventory.find((e) => e.itemId === itemId)?.quantity ?? 0;
    if (qty <= 0) {
      showHotbarNotice(`Sem estoque de ${item.name} no inventário!`);
      return;
    }
    const targetDead = Boolean(selectedChar.deadUntil && selectedChar.deadUntil > Date.now());
    if (itemId !== 602 && targetDead) {
      showHotbarNotice(`${selectedChar.name} está incapacitado!`);
      return;
    }
    onUseItem(selectedChar.id, itemId);
    if (itemId === 602) {
      showHotbarNotice(`${item.name} usada — teleportando ao ponto salvo!`);
    } else if (item.aspdBonusPct) {
      showHotbarNotice(`${item.name} ativada em ${selectedChar.name} (+${item.aspdBonusPct}% ASPD)!`);
    } else {
      showHotbarNotice(`${item.name} usada em ${selectedChar.name}!`);
    }
  };

  // ESC closes open inner modals (Reset Confirm, Hotbar Config, ASPD Potions, Mastery Reward Claim, or Monster Inspector)
  useEffect(() => {
    if (
      !confirmResetOpen &&
      hotbarConfigSlot === null &&
      !showAspdPotionsModal &&
      !claimRewardModal &&
      inspectMobId === null
    )
      return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      roAudio.playUiClose();
      if (confirmResetOpen) {
        setConfirmResetOpen(false);
      } else if (hotbarConfigSlot !== null) {
        setHotbarConfigSlot(null);
      } else if (showAspdPotionsModal) {
        setShowAspdPotionsModal(false);
      } else if (claimRewardModal) {
        setClaimRewardModal(null);
      } else if (inspectMobId !== null) {
        setInspectMobId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmResetOpen, hotbarConfigSlot, showAspdPotionsModal, claimRewardModal, inspectMobId]);

  // Number keys 1-9 & 0 trigger World Map consumable hotbar shortcuts when idle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (
        confirmResetOpen ||
        hotbarConfigSlot !== null ||
        showAspdPotionsModal ||
        claimRewardModal !== null ||
        inspectMobId !== null ||
        tutorialOpen ||
        isTraveling ||
        isSearching
      ) {
        return;
      }
      if (!/^[0-9]$/.test(e.key)) return;
      const slotIdx = e.key === '0' ? 9 : Number(e.key) - 1;
      if (worldHotbar[slotIdx] === null) return;
      e.preventDefault();
      handleActivateHotbarSlot(slotIdx);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const clampPan = (x: number, y: number, zoom: number) => {
    const el = mapViewportRef.current;
    if (!el || zoom <= 1) return { x: 0, y: 0 };
    const maxX = ((zoom - 1) * el.clientWidth) / 2;
    const maxY = ((zoom - 1) * el.clientHeight) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  };

  const applyZoom = (nextZoomRaw: number) => {
    const nextZoom = Math.max(1, Math.min(3.2, Math.round(nextZoomRaw * 100) / 100));
    setMapZoom(nextZoom);
    if (nextZoom <= 1) {
      setMapPan({ x: 0, y: 0 });
    } else {
      setMapPan((prev) => clampPan(prev.x, prev.y, nextZoom));
    }
  };

  const handleResetMapZoom = () => {
    setMapZoom(1);
    setMapPan({ x: 0, y: 0 });
  };

  const currentMap = MAPS_DB[account.currentMapId] ?? MAPS_DB.prt_fild08;
  const isTown = Boolean(currentMap.isTown);
  const isDungeon = Boolean(currentMap.isDungeon);
  const effectiveWorldMapId = currentMap.parentMapId ?? currentMap.id;
  const effectiveWorldMap = MAPS_DB[effectiveWorldMapId] ?? currentMap;

  const handleFocusCurrentMap = () => {
    const el = mapViewportRef.current;
    const targetZoom = mapZoom < 1.8 ? 2.1 : mapZoom;
    setMapZoom(targetZoom);
    if (!el) {
      setMapPan({ x: 0, y: 0 });
      return;
    }
    const cx = (0.5 - effectiveWorldMap.worldMapPos.xPct / 100) * el.clientWidth * targetZoom;
    const cy = (0.5 - effectiveWorldMap.worldMapPos.yPct / 100) * el.clientHeight * targetZoom;
    setMapPan(clampPan(cx, cy, targetZoom));
  };

  const completedDiffs = account.mapCompletedDifficulties[currentMap.id] ?? [];
  const standardCompletedCount = MAP_DIFFICULTY_ORDER.filter((d) =>
    completedDiffs.includes(d)
  ).length;
  const isInsaneCompleted = completedDiffs.includes('insane');
  const infernoCompletedCount = INFERNO_DIFFICULTY_ORDER.filter((d) =>
    completedDiffs.includes(d)
  ).length;
  const claimedDiffs = account.mapClaimedMasteryRewards[currentMap.id] ?? [];
  const rawSelectedDiff = account.selectedMapDifficulty[currentMap.id] ?? 'easy';
  const activeDifficulty: MapDifficulty = isMapDifficultyUnlocked(completedDiffs, rawSelectedDiff)
    ? rawSelectedDiff
    : 'easy';
  const isActiveInferno = isInfernoDifficulty(activeDifficulty);
  const activeDiffGoal = getMapDifficultyGoal(currentMap.id, activeDifficulty);
  const activeDiffProgress =
    account.mapDifficultyProgress[currentMap.id]?.[activeDifficulty] ?? 0;
  const activeDiffPct =
    activeDiffGoal > 0
      ? Math.min(100, Math.round((activeDiffProgress / activeDiffGoal) * 100))
      : 100;
  const isActiveDiffCompleted = completedDiffs.includes(activeDifficulty);
  const isActiveDiffClaimed = claimedDiffs.includes(activeDifficulty);
  const isActiveInfernoLockedDone = isActiveInferno && isActiveDiffCompleted;
  const unclaimedCurrentMapDiffs = ALL_MAP_DIFFICULTIES.filter(
    (d) => completedDiffs.includes(d) && !claimedDiffs.includes(d)
  );
  const activeMasteryReward = getMapMasteryReward(currentMap.id, activeDifficulty);
  const activeSpawnWeights = getDifficultySpawnWeights(currentMap.id, activeDifficulty);
  const totalSpawnWeight = activeSpawnWeights.reduce((acc, s) => acc + s.weight, 0);

  // Dynamic Minimap Card & Frame border colors reflecting the active map difficulty!
  const minimapSectionBorderClass = isTown
    ? 'border-sky-400/50 shadow-[0_0_14px_rgba(56,189,248,0.12)]'
    : isActiveInferno
      ? 'border-2 border-red-500 shadow-[0_0_28px_rgba(220,38,38,0.55)] ring-1 ring-orange-400/50'
      : activeDifficulty === 'insane'
        ? 'border-2 border-rose-500 shadow-[0_0_24px_rgba(244,63,94,0.42)] ring-1 ring-fuchsia-400/40'
        : activeDifficulty === 'hard'
          ? 'border-2 border-orange-500/85 shadow-[0_0_18px_rgba(249,115,22,0.28)]'
          : activeDifficulty === 'medium'
            ? 'border-2 border-amber-400/80 shadow-[0_0_16px_rgba(251,191,36,0.22)]'
            : 'border-2 border-emerald-400/70 shadow-[0_0_14px_rgba(52,211,153,0.18)]';

  const minimapFrameBorderClass = isTown
    ? 'border-sky-400/60'
    : isActiveInferno
      ? 'border-red-500 shadow-[0_0_18px_rgba(239,68,68,0.7)]'
      : activeDifficulty === 'insane'
        ? 'border-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.55)]'
        : activeDifficulty === 'hard'
          ? 'border-orange-400/90 shadow-[0_0_12px_rgba(249,115,22,0.35)]'
          : activeDifficulty === 'medium'
            ? 'border-amber-400/85 shadow-[0_0_10px_rgba(251,191,36,0.28)]'
            : 'border-emerald-400/80 shadow-[0_0_10px_rgba(52,211,153,0.25)]';

  const townNpcs = getTownNpcs(currentMap.id);
  const defaultTownExit =
    currentMap.adjacentMaps.find((a) => account.unlockedMaps.includes(a.id) && MAPS_DB[a.id]) ??
    currentMap.adjacentMaps.find((a) => Boolean(MAPS_DB[a.id])) ?? {
      id: 'prt_fild08',
      name: 'Prontera Field 08',
      explorationCost: 0,
    };

  // Dungeon entrances or adjacent dungeon floors available directly from this map (e.g. prt_sewb1..4)
  const dungeonEntrances = currentMap.adjacentMaps.filter((adj) =>
    Boolean(MAPS_DB[adj.id]?.isDungeon)
  );

  // Check if any Archer / Bow user in the active party lacks equipped arrows
  const archersMissingArrows = partyMembers
    .map((member) => ({
      member,
      status: getArcherArrowStatus(member, account.inventory),
    }))
    .filter((x) => x.status.needsArrows && !x.status.hasArrows);
  const hasAnyArrowsInBag = account.inventory.some(
    (e) => e.quantity > 0 && ITEMS_DB[e.itemId]?.equipSlot === 'ammo'
  );

  // Party readiness checks
  const sittingMembers = partyMembers.filter((c) => c.sitting);
  const anySitting = sittingMembers.length > 0;
  const aliveParty = partyMembers.filter((c) => !(c.deadUntil && c.deadUntil > now));
  const allDead = aliveParty.length === 0;
  const recoveringChars = account.characters.filter((c) => Boolean(c.deadUntil && c.deadUntil > now));
  const anyRecovering = recoveringChars.length > 0;
  const minDeathRemainingMs = allDead
    ? Math.min(
        ...partyMembers.map((c) => (c.deadUntil && c.deadUntil > now ? c.deadUntil - now : 0))
      )
    : anyRecovering
      ? Math.min(
          ...recoveringChars.map((c) => (c.deadUntil && c.deadUntil > now ? c.deadUntil - now : 0))
        )
      : 0;

  const jobChangeReadyChar =
    partyMembers.find((c) => canChangeAnyJob(c)) ??
    (canChangeAnyJob(selectedChar) ? selectedChar : null) ??
    account.characters.find((c) => canChangeAnyJob(c)) ??
    null;

  // Aggregate SPENDABLE Stat & Skill points (never show red dot if points cannot be spent!)
  const selectedCanSpendStats = canSpendStatPoints(selectedChar);
  const selectedCanSpendSkills = canSpendSkillPoints(selectedChar);
  const anyPartyStatPts =
    partyMembers.some((c) => canSpendStatPoints(c)) || selectedCanSpendStats;
  const anyPartySkillPts =
    partyMembers.some((c) => canSpendSkillPoints(c)) || selectedCanSpendSkills;

  const weightInfo = computeTotalAccountWeight(account);
  const weightPct =
    weightInfo.maxWeight > 0
      ? Math.min(100, Math.round((weightInfo.currentWeight / weightInfo.maxWeight) * 100))
      : 0;
  const isInventoryFull = weightPct >= 95 || weightInfo.remainingWeight === 0;

  const inspectedMob = inspectMobId ? MONSTERS_DB[inspectMobId] : null;
  const inspectedEntry = inspectMobId
    ? (account.bestiary[inspectMobId] ?? {
        mobId: inspectMobId,
        encountered: false,
        defeatedCount: 0,
        discoveredDrops: [],
      })
    : null;
  const inspectedSpawnWeight = inspectMobId
    ? activeSpawnWeights.find((s) => s.mobId === inspectMobId)?.weight ?? 0
    : 0;
  const inspectedSpawnLabel = formatSpawnPct(inspectedSpawnWeight, totalSpawnWeight);

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#0e0c0a] text-[#f5efe6]">
      {/* ==================== TOP MULTI-CHAR PARTY HEADER (1-4 HEROES) ==================== */}
      <header className="z-20 flex flex-col gap-1.5 border-b border-[#c8a15a]/45 bg-gradient-to-b from-[#231b14] to-[#17120e] px-2.5 py-1.5 shadow-lg lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-2.5 lg:px-3.5 lg:py-2">
        {/* Left & Center: Active Party Cards Strip */}
        <div
          data-tutorial-id="party-header"
          className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-0.5 lg:gap-2"
        >
          {partyMembers.map((member) => {
            const d = computeRpgDerivedStats(member);
            const reqBase = getRequiredBaseExp(member.baseLevel, isTranscendentJob(member.job));
            const reqJob = getRequiredJobExp(member.job, member.jobLevel);
            const hpPct = Math.max(0, Math.min(100, (member.hp / Math.max(1, d.maxHp)) * 100));
            const spPct = Math.max(0, Math.min(100, (member.sp / Math.max(1, d.maxSp)) * 100));
            const baseExpPct = reqBase > 0 ? Math.min(100, (member.baseExp / reqBase) * 100) : 100;
            const jobExpPct = reqJob > 0 ? Math.min(100, (member.jobExp / reqJob) * 100) : 100;
            const isSelected = member.id === selectedChar.id;
            const isMemberDead = Boolean(member.deadUntil && member.deadUntil > now);
            const memberDeadRemainingMs =
              isMemberDead && member.deadUntil ? Math.max(0, member.deadUntil - now) : 0;
            const hasUnspentPts = canSpendStatPoints(member) || canSpendSkillPoints(member);
            const arrowStatus = getArcherArrowStatus(member, account.inventory);
            const missingArrows = arrowStatus.needsArrows && !arrowStatus.hasArrows;
            const activePot = getActiveAspdPotion(member, now);
            const activePotDef = activePot ? ITEMS_DB[activePot.itemId] : null;
            const activeSkillBuffs = getActiveSkillBuffs(member, now);

            return (
              <div
                key={member.id}
                onClick={() => onSwitchChar(member.id)}
                className={`relative flex shrink-0 cursor-pointer items-center gap-2 rounded-md border px-2 py-1 transition sm:gap-2.5 sm:px-2.5 sm:py-1.5 ${
                  isMemberDead
                    ? isSelected
                      ? 'border-red-400/90 bg-gradient-to-b from-[#2f1515] to-[#1b0d0d] shadow-[0_0_12px_rgba(239,68,68,0.28)]'
                      : 'border-red-500/50 bg-[#1e1010] hover:border-red-400/80'
                    : isSelected
                      ? 'border-[#f5d999] bg-gradient-to-b from-[#312519] to-[#211811] shadow-[0_0_12px_rgba(245,217,153,0.18)]'
                      : 'border-[#c8a15a]/30 bg-[#17120d] hover:border-[#c8a15a]/65'
                }`}
              >
                {/* Sprite Avatar */}
                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded border border-[#c8a15a]/45 bg-[#120e0b] sm:h-11 sm:w-11">
                  <HeroSpritePreview
                    job={member.job}
                    gender={member.gender}
                    hairStyle={member.hairStyle}
                    hairColor={member.hairColor}
                    weaponType={d.weaponType}
                    hasShield={Boolean(member.equipment.shield)}
                    headTopId={member.equipment.headTop}
                    headMidId={member.equipment.headMid}
                    headLowId={member.equipment.headLow}
                    pose={isMemberDead ? 'dead' : 'idle'}
                    sitting={Boolean(member.sitting && !isMemberDead)}
                    width={48}
                    height={48}
                  />
                  {member.sitting && !isMemberDead && (
                    <span className="absolute right-0 bottom-0 left-0 bg-emerald-900/90 text-center text-[8px] font-black uppercase tracking-wider text-emerald-200">
                      Sentado
                    </span>
                  )}
                  {isMemberDead && (
                    <span className="font-mono-num absolute right-0 bottom-0 left-0 bg-red-900/95 text-center text-[8px] font-black tracking-tight text-red-100">
                      KO {formatCountdown(memberDeadRemainingMs)}
                    </span>
                  )}
                  {!isMemberDead && !member.sitting && missingArrows && (
                    <span
                      title="Arqueiro sem flechas equipadas!"
                      className="absolute right-0 bottom-0 left-0 bg-amber-600/95 text-center text-[7.5px] font-black uppercase tracking-tight text-white"
                    >
                      Sem Flecha
                    </span>
                  )}
                </div>

                {/* Member Info & Bars */}
                <div className="w-[144px] sm:w-[172px]">
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="truncate text-xs font-extrabold text-[#fff5e2]">
                        {member.name}
                      </span>
                      {hasUnspentPts && (
                        <span
                          title={`${member.statPoints} Status Pts • ${member.skillPoints} Skill Pts`}
                          className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.95)]"
                        />
                      )}
                      {missingArrows && (
                        <span
                          title="Sem flechas equipadas — não atacará com arco!"
                          className="inline-flex shrink-0"
                        >
                          <AlertTriangle className="h-3 w-3 animate-pulse text-amber-400" />
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 font-mono-num text-[10px] font-bold text-[#f0c774]">
                      {JOB_META[member.job].name.slice(0, 3)} {member.baseLevel}/{member.jobLevel}
                    </span>
                  </div>

                  {/* HP & SP Compact Bars */}
                  <div className="mt-1 grid grid-cols-2 gap-1.5">
                    <div>
                      <div className="flex justify-between font-mono-num text-[9px] text-[#d6f5df]">
                        <span>HP</span>
                        <span>
                          {member.hp}/{d.maxHp}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-sm bg-[#2c1212]">
                        <div
                          className={`h-full transition-all duration-300 ${
                            hpPct > 25 ? 'bg-emerald-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between font-mono-num text-[9px] text-[#bae6fd]">
                        <span>SP</span>
                        <span>
                          {member.sp}/{d.maxSp}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-sm bg-[#101c33]">
                        <div
                          className="h-full bg-sky-400 transition-all duration-300"
                          style={{ width: `${spPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Thin Base / Job EXP Bars */}
                  <div className="mt-1 grid grid-cols-2 gap-1.5">
                    <div className="h-1 w-full overflow-hidden rounded-full bg-[#2a2118]">
                      <div className="h-full bg-[#f59e0b]" style={{ width: `${baseExpPct}%` }} />
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-[#101c30]">
                      <div className="h-full bg-[#38bdf8]" style={{ width: `${jobExpPct}%` }} />
                    </div>
                  </div>

                  {/* Individual Resurrection Countdown Strip when dead */}
                  {isMemberDead && (
                    <div
                      title={`${member.name} está incapacitado — ressuscita em ${formatCountdown(memberDeadRemainingMs)}`}
                      className="mt-1 flex items-center justify-between gap-1 rounded border border-red-500/65 bg-red-950/90 px-1.5 py-0.5 text-[9.5px] font-extrabold text-red-100"
                    >
                      <span className="flex items-center gap-1 text-red-200">
                        <Clock className="h-3 w-3 animate-pulse text-red-400" />
                        Ressuscita em
                      </span>
                      <span className="font-mono-num text-red-100">
                        {formatCountdown(memberDeadRemainingMs)}
                      </span>
                    </div>
                  )}

                  {/* Live ASPD Potion Timer Strip */}
                  {activePot && activePotDef && (
                    <div
                      title={`${activePot.name} (+${activePot.bonusPct}% ASPD) — ${formatBuffRemaining(activePot.expiresAt, now)} restantes`}
                      className="mt-1 flex items-center justify-between gap-1 rounded border border-amber-400/45 bg-amber-950/60 px-1.5 py-0.5 text-[9px]"
                    >
                      <span className="flex items-center gap-1 truncate font-bold text-[#fef08a]">
                        <img
                          src={activePotDef.icon}
                          alt={activePot.name}
                          className="h-3.5 w-3.5 shrink-0 [image-rendering:pixelated]"
                        />
                        <span>+{activePot.bonusPct}% ASPD</span>
                      </span>
                      <span className="font-mono-num shrink-0 font-extrabold text-amber-200">
                        {formatBuffRemaining(activePot.expiresAt, now)}
                      </span>
                    </div>
                  )}

                  {/* Active Persistent Battle Skill Buffs Strip */}
                  {activeSkillBuffs.length > 0 && (
                    <div className="mt-1 flex flex-wrap items-center gap-1">
                      {activeSkillBuffs.map((buff) => (
                        <span
                          key={`${member.id}_sb_${buff.id}`}
                          title={`${buff.name} — ${formatBuffRemaining(buff.expiresAt, now)} restantes`}
                          className="inline-flex items-center gap-0.5 rounded border border-sky-400/45 bg-[#101c2c] px-1 py-0.5 text-[8.5px] font-bold text-sky-100"
                        >
                          <img
                            src={buff.icon || getSkillIconUrl(buff.skillId)}
                            alt={buff.name}
                            className="h-3.5 w-3.5 shrink-0 [image-rendering:pixelated]"
                          />
                          <span className="font-mono-num text-[8.5px] font-extrabold text-[#fef08a]">
                            {formatBuffRemaining(buff.expiresAt, now)}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Per-Character Sit/Stand Toggle */}
                <button
                  disabled={isMemberDead}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSit(member.id);
                  }}
                  title={
                    member.sitting
                      ? 'Levantar (habilita exploração)'
                      : 'Sentar (2x recuperação natural; bloqueia exploração)'
                  }
                  className={`flex h-8 w-8 shrink-0 flex-col items-center justify-center rounded border text-[9px] font-bold transition cursor-pointer disabled:opacity-35 sm:h-9 sm:w-9 ${
                    member.sitting
                      ? 'border-emerald-400/80 bg-emerald-950/85 text-emerald-200'
                      : 'border-[#c8a15a]/30 bg-[#1c1611] text-[#cbb89a] hover:border-[#f0c774] hover:text-white'
                  }`}
                >
                  <Armchair className="h-3.5 w-3.5" />
                  <span>{member.sitting ? '2x' : 'Sit'}</span>
                </button>
              </div>
            );
          })}

          {/* Manage Team Quick Button */}
          <button
            onClick={() => onOpenWindow('party')}
            aria-label={`Gerenciar Equipe (${partyMembers.length}/${account.unlockedPartySlots})`}
            title={`Gerenciar Equipe (${partyMembers.length}/${account.unlockedPartySlots})`}
            className="flex h-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-md border border-dashed border-[#c8a15a]/50 bg-[#19130e] px-2.5 text-[10.5px] font-bold text-[#f0c774] transition hover:border-[#fef08a] hover:bg-[#261d14] cursor-pointer sm:h-[68px] sm:gap-1 sm:px-3 sm:text-[11px]"
          >
            <Users className="h-4 w-4" />
            <span className="font-mono-num">
              <span className="hidden sm:inline">Equipe </span>
              ({partyMembers.length}/{account.unlockedPartySlots})
            </span>
          </button>

          {/* Quick ASPD Potions Button */}
          {(() => {
            const totalAspdPots = ASPD_POTION_IDS.reduce(
              (acc, id) => acc + (account.inventory.find((e) => e.itemId === id)?.quantity ?? 0),
              0
            );
            const activeBuffCount = partyMembers.filter((m) =>
              Boolean(getActiveAspdPotion(m, now))
            ).length;
            return (
              <button
                type="button"
                onClick={() => {
                  roAudio.playUiOpen();
                  setShowAspdPotionsModal(true);
                }}
                aria-label="Poções ASPD"
                title="Ativar Poções de Velocidade de Ataque (Concentration, Awakening, Berserk)"
                className={`relative flex h-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-md border px-2.5 text-[10.5px] font-bold transition cursor-pointer sm:h-[68px] sm:gap-1 sm:px-3 sm:text-[11px] ${
                  activeBuffCount > 0
                    ? 'border-amber-400/80 bg-gradient-to-b from-[#332411] to-[#1e150b] text-[#fef08a] shadow-[0_0_12px_rgba(251,191,36,0.22)] hover:border-amber-200'
                    : totalAspdPots > 0
                      ? 'border-[#c8a15a]/55 bg-[#1b150f] text-[#f0c774] hover:border-[#fef08a] hover:bg-[#281f15]'
                      : 'border-[#c8a15a]/30 bg-[#15110d] text-[#a59275] hover:border-[#c8a15a]/65 hover:text-[#e6d5b8]'
                }`}
              >
                <Zap
                  className={`h-4 w-4 ${
                    activeBuffCount > 0 ? 'text-amber-300' : 'text-[#f0c774]'
                  }`}
                />
                <span className="hidden sm:inline">Poções ASPD</span>
                <span className="font-mono-num text-[9.5px] font-extrabold text-[#d6c29f]">
                  {activeBuffCount > 0 ? (
                    <>
                      {activeBuffCount}/{partyMembers.length}
                      <span className="hidden sm:inline">
                        {' '}ativo{activeBuffCount > 1 ? 's' : ''}
                      </span>
                    </>
                  ) : (
                    <>
                      ×{totalAspdPots}
                      <span className="hidden sm:inline"> na bolsa</span>
                    </>
                  )}
                </span>
              </button>
            );
          })()}
        </div>

        {/* Right: Job Change Alert + Zeny + Audio + Admin + Reset */}
        <div className="flex shrink-0 items-center justify-between gap-1.5 overflow-x-auto lg:justify-end lg:gap-2">
          {jobChangeReadyChar && (
            <button
              onClick={() => {
                onSwitchChar(jobChangeReadyChar.id);
                onOpenWindow('jobChange');
              }}
              aria-label={
                canRebirth(jobChangeReadyChar)
                  ? `Transcender (${jobChangeReadyChar.name})`
                  : `Mudar Classe (${jobChangeReadyChar.name})`
              }
              title={
                canRebirth(jobChangeReadyChar)
                  ? `Transcender (${jobChangeReadyChar.name})`
                  : `Mudar Classe (${jobChangeReadyChar.name})`
              }
              className={`flex shrink-0 animate-pulse items-center gap-1 rounded border-2 px-2 py-1 text-[11px] font-extrabold text-white whitespace-nowrap cursor-pointer sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs ${
                canRebirth(jobChangeReadyChar)
                  ? 'border-fuchsia-200 bg-gradient-to-b from-violet-600 to-purple-900 shadow-[0_0_18px_rgba(217,70,239,0.55)]'
                  : 'border-[#fef08a] bg-gradient-to-b from-[#ca8a04] to-[#854d0e] shadow-[0_0_16px_rgba(254,240,138,0.45)]'
              }`}
            >
              <Crown className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">
                {canRebirth(jobChangeReadyChar)
                  ? `Transcender (${jobChangeReadyChar.name})`
                  : `Mudar Classe (${jobChangeReadyChar.name})`}
              </span>
            </button>
          )}

          {/* Quick Map Search (Lupa) & Quick Favorites Popover — accessible from any mobile tab or desktop */}
          <div className="relative flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => {
                roAudio.playUiOpen();
                setShowFavoritesPopover(false);
                setMapSearchInitialId(null);
                setShowMapSearch(true);
              }}
              aria-label="Pesquisar mapas, monstros e drops"
              title="Pesquisar mapas, monstros ou itens dropados"
              className="flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md border border-[#f0c774]/65 bg-[#261d13] px-2 text-[11px] font-extrabold text-[#fef08a] transition hover:border-[#fef08a] hover:bg-[#342718] cursor-pointer sm:h-auto sm:px-2.5 sm:py-1.5"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden md:inline">Mapas</span>
            </button>

            {(() => {
              const favIds = (account.favoriteMaps ?? []).filter((id) => Boolean(MAPS_DB[id]));
              return (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      roAudio.playUiClick();
                      setShowFavoritesPopover((v) => !v);
                    }}
                    aria-label={`Mapas favoritos (${favIds.length})`}
                    title="Acesso rápido aos mapas favoritos"
                    className={`flex h-8 shrink-0 items-center justify-center gap-1 rounded-md border px-2 text-[11px] font-extrabold transition cursor-pointer sm:h-auto sm:px-2.5 sm:py-1.5 ${
                      showFavoritesPopover || favIds.length > 0
                        ? 'border-rose-400/60 bg-[#2a151c] text-rose-200 hover:border-rose-300 hover:bg-[#381b25]'
                        : 'border-[#c8a15a]/40 bg-[#1a140f] text-[#b9a78a] hover:border-rose-300/60 hover:text-rose-200'
                    }`}
                  >
                    <Heart
                      className={`h-3.5 w-3.5 shrink-0 ${
                        favIds.length > 0 ? 'fill-rose-400 text-rose-300' : ''
                      }`}
                    />
                    {favIds.length > 0 && (
                      <span className="font-mono-num text-[10.5px]">{favIds.length}</span>
                    )}
                  </button>

                  {showFavoritesPopover && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowFavoritesPopover(false)}
                      />
                      <div className="absolute top-[calc(100%+6px)] right-0 z-50 w-72 overflow-hidden rounded-lg border-2 border-[#d4b06b] bg-[#18120e] shadow-2xl sm:w-80">
                        <div className="flex items-center justify-between border-b border-[#c8a15a]/30 bg-[#221a12] px-3 py-2">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-rose-200">
                            <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-300" />
                            <span>Mapas Favoritos ({favIds.length})</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowFavoritesPopover(false)}
                            aria-label="Fechar favoritos"
                            className="rounded p-1 text-[#cbb89a] hover:text-white cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {favIds.length === 0 ? (
                          <div className="p-4 text-center text-xs text-[#a8967a]">
                            <p className="font-bold text-[#e6d5b8]">Nenhum favorito salvo</p>
                            <p className="mt-1 text-[11px]">
                              Toque no coração no painel do mapa ou na busca de mapas para acesso rápido.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setShowFavoritesPopover(false);
                                setMapSearchInitialId(null);
                                setShowMapSearch(true);
                              }}
                              className="mt-2.5 inline-flex items-center gap-1.5 rounded border border-[#f0c774]/60 bg-[#2c2115] px-3 py-1.5 text-[11px] font-bold text-[#fef08a] hover:bg-[#3a2b1b] cursor-pointer"
                            >
                              <Search className="h-3.5 w-3.5" />
                              Explorar Mapas
                            </button>
                          </div>
                        ) : (
                          <div className="max-h-72 divide-y divide-[#c8a15a]/15 overflow-y-auto">
                            {favIds.map((favId) => {
                              const fMap = MAPS_DB[favId];
                              if (!fMap) return null;
                              const isHere = account.currentMapId === favId;
                              const isUnlocked = account.unlockedMaps.includes(favId);
                              const fEval = !fMap.isTown
                                ? evaluateMapLevelMatch(favId, selectedChar.baseLevel)
                                : null;
                              const cost = adminMode ? 0 : getMapUnlockCost(favId);
                              return (
                                <div
                                  key={`fav_pop_${favId}`}
                                  className="flex items-center justify-between gap-2 px-2.5 py-2 hover:bg-[#221a12]"
                                >
                                  <button
                                    type="button"
                                    disabled={isHere || (isUnlocked && isTraveling)}
                                    onClick={() => {
                                      setShowFavoritesPopover(false);
                                      if (isUnlocked) {
                                        onTravelToMap(favId);
                                      } else {
                                        setMapSearchInitialId(favId);
                                        setShowMapSearch(true);
                                      }
                                    }}
                                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left disabled:cursor-default cursor-pointer"
                                  >
                                    <img
                                      src={fMap.minimapUrl}
                                      alt=""
                                      referrerPolicy="no-referrer"
                                      className="h-9 w-9 shrink-0 rounded border border-[#c8a15a]/40 object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-1 truncate text-xs font-extrabold text-[#fff4de]">
                                        {!isUnlocked && <Lock className="h-3 w-3 shrink-0 text-[#c8a15a]" />}
                                        <span className="truncate">{fMap.name}</span>
                                      </div>
                                      <div className="flex items-center gap-1.5 text-[10px] text-[#a8967a]">
                                        <span className="font-mono-num text-[#d6be93]">{fMap.id}</span>
                                        {isHere ? (
                                          <span className="font-bold text-emerald-300">· Atual</span>
                                        ) : !isUnlocked ? (
                                          <span className="font-mono-num text-amber-300">
                                            · {adminMode ? 'Grátis' : `${cost} pts`}
                                          </span>
                                        ) : fEval ? (
                                          <span
                                            className={`font-mono-num font-semibold ${
                                              fEval.hasPenalty ? 'text-amber-300' : 'text-emerald-300'
                                            }`}
                                          >
                                            · {fEval.hasPenalty ? `~${fEval.weightedExpPct}% EXP` : '100% EXP'}
                                          </span>
                                        ) : (
                                          <span className="text-sky-300">· Cidade</span>
                                        )}
                                      </div>
                                    </div>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onToggleFavoriteMap(favId)}
                                    aria-label={`Remover ${fMap.name} dos favoritos`}
                                    title="Remover dos favoritos"
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-rose-300 hover:bg-rose-950/60 hover:text-rose-200 cursor-pointer"
                                  >
                                    <Heart className="h-3.5 w-3.5 fill-rose-400" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </>
              );
            })()}
          </div>

          <div className="font-mono-num shrink-0 rounded border border-[#c8a15a]/40 bg-[#14100c] px-2.5 py-1 text-[11px] font-bold text-[#fde68a] sm:px-3 sm:py-1.5 sm:text-xs">
            {account.zeny.toLocaleString()} z
          </div>

          {/* Audio BGM & SFX Controls */}
          <div className="flex items-center gap-1 rounded-md border border-[#c8a15a]/35 bg-[#14100c] p-0.5">
            <button
              type="button"
              onClick={() => {
                roAudio.unlock();
                roAudio.toggleBgmMuted();
              }}
              title={audioSnap.bgmMuted ? 'Ativar Música (BGM)' : 'Silenciar Música (BGM)'}
              className={`flex items-center gap-1 rounded px-2 py-1 text-[10px] font-extrabold transition cursor-pointer ${
                audioSnap.bgmMuted
                  ? 'bg-[#1c1611] text-[#7a6b56] hover:text-[#cbb89a]'
                  : 'bg-[#2c2116] text-[#fef08a] hover:bg-[#3a2b1c]'
              }`}
            >
              <Music className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{audioSnap.bgmMuted ? 'BGM Off' : 'BGM'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                roAudio.unlock();
                roAudio.toggleSfxMuted();
                roAudio.playUiClick();
              }}
              title={audioSnap.sfxMuted ? 'Ativar Efeitos Sonoros (SFX)' : 'Silenciar Efeitos Sonoros (SFX)'}
              className={`flex items-center gap-1 rounded px-2 py-1 text-[10px] font-extrabold transition cursor-pointer ${
                audioSnap.sfxMuted
                  ? 'bg-[#1c1611] text-[#7a6b56] hover:text-[#cbb89a]'
                  : 'bg-[#2c2116] text-emerald-300 hover:bg-[#3a2b1c]'
              }`}
            >
              {audioSnap.sfxMuted ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden xl:inline">{audioSnap.sfxMuted ? 'SFX Off' : 'SFX'}</span>
            </button>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={adminMode}
            onClick={onToggleAdminMode}
            title="Modo Admin (temporário para testes): cura total da equipe, remove penalidade de incapacitado e zera tempo de viagem e busca de batalhas"
            className={`flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 text-[10.5px] font-extrabold uppercase tracking-wider transition cursor-pointer sm:gap-2 sm:px-2.5 sm:py-1.5 sm:text-[11px] ${
              adminMode
                ? 'border-emerald-400/90 bg-emerald-950/90 text-emerald-200 shadow-[0_0_14px_rgba(52,211,153,0.35)]'
                : 'border-[#c8a15a]/35 bg-[#16110d] text-[#a79578] hover:border-[#f0c774]/70 hover:text-[#f5e7cc]'
            }`}
          >
            <Wrench
              className={`h-3.5 w-3.5 ${adminMode ? 'text-emerald-300' : 'text-[#9e8c70]'}`}
            />
            <span className="hidden sm:inline">Admin</span>
            <span
              className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                adminMode ? 'bg-emerald-500' : 'bg-[#362c22]'
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform ${
                  adminMode ? 'translate-x-3.5' : 'translate-x-0.5'
                }`}
              />
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              roAudio.playUiOpen();
              setConfirmResetOpen(true);
            }}
            title="Resetar toda a conta (apaga personagens, itens, cartas, Zeny e progresso dos mapas)"
            className="flex shrink-0 items-center gap-1 rounded-md border border-red-500/55 bg-red-950/65 px-2 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-red-200 transition hover:border-red-400 hover:bg-red-900/85 hover:text-white cursor-pointer sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-[11px]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-red-300" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </header>

      {/* ==================== ADMIN TESTING TOOLBAR (EXP RATE, DROP RATE, ZENY & BESTIARY REVEAL) ==================== */}
      {adminMode && (
        <div className="z-20 flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/40 bg-gradient-to-r from-[#0c1d15] via-[#10261b] to-[#0c1d15] px-3.5 py-1.5 text-[11px]">
          <div className="flex items-center gap-2 text-emerald-200">
            <span className="flex items-center gap-1 rounded border border-emerald-400/60 bg-emerald-950/90 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-200">
              <Eye className="h-3 w-3 text-emerald-300" />
              Modo Admin Ativo
            </span>
            <span className="hidden text-[10px] text-emerald-300/80 xl:inline">
              Bestiário e drops revelados • Viagem e busca instantâneas
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* EXP Rate Control */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                EXP
              </span>
              <input
                type="number"
                min={1}
                max={1000}
                step={1}
                value={expRate}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v) && v >= 1) onAdminSetExpRate(v);
                }}
                className="font-mono-num w-14 rounded border border-emerald-500/45 bg-[#09140f] px-1.5 py-0.5 text-center text-[11px] font-bold text-[#fef08a] focus:border-emerald-300 focus:outline-none"
              />
              <div className="flex items-center gap-0.5">
                {[1, 10, 50, 100].map((preset) => (
                  <button
                    key={`exp_${preset}`}
                    type="button"
                    onClick={() => onAdminSetExpRate(preset)}
                    className={`font-mono-num rounded border px-1.5 py-0.5 text-[10px] font-bold transition cursor-pointer ${
                      expRate === preset
                        ? 'border-amber-300 bg-amber-600/35 text-[#fef08a]'
                        : 'border-emerald-500/25 bg-[#0c1a13] text-emerald-200/75 hover:border-emerald-400 hover:text-white'
                    }`}
                  >
                    {preset}x
                  </button>
                ))}
              </div>
            </div>

            {/* Drop Rate Control */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
                Drop
              </span>
              <input
                type="number"
                min={1}
                max={1000}
                step={1}
                value={dropRate}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v) && v >= 1) onAdminSetDropRate(v);
                }}
                className="font-mono-num w-14 rounded border border-emerald-500/45 bg-[#09140f] px-1.5 py-0.5 text-center text-[11px] font-bold text-sky-200 focus:border-emerald-300 focus:outline-none"
              />
              <div className="flex items-center gap-0.5">
                {[3, 10, 50, 100].map((preset) => (
                  <button
                    key={`drop_${preset}`}
                    type="button"
                    onClick={() => onAdminSetDropRate(preset)}
                    className={`font-mono-num rounded border px-1.5 py-0.5 text-[10px] font-bold transition cursor-pointer ${
                      dropRate === preset
                        ? 'border-sky-300 bg-sky-600/35 text-sky-100'
                        : 'border-emerald-500/25 bg-[#0c1a13] text-emerald-200/75 hover:border-emerald-400 hover:text-white'
                    }`}
                  >
                    {preset}x
                  </button>
                ))}
              </div>
            </div>

            {/* Zeny Editor Control */}
            <div className="flex items-center gap-1.5">
              <Coins className="h-3.5 w-3.5 text-[#fde047]" />
              <input
                type="number"
                min={0}
                max={999999999}
                value={adminZenyInput}
                onChange={(e) => setAdminZenyInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const parsed = Number(adminZenyInput);
                    if (Number.isFinite(parsed)) onAdminSetZeny(parsed);
                  }
                }}
                className="font-mono-num w-24 rounded border border-emerald-500/45 bg-[#09140f] px-1.5 py-0.5 text-right text-[11px] font-bold text-[#fde68a] focus:border-emerald-300 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const parsed = Number(adminZenyInput);
                  if (Number.isFinite(parsed)) onAdminSetZeny(parsed);
                }}
                className="rounded border border-emerald-400/60 bg-emerald-800/70 px-2 py-0.5 text-[10px] font-extrabold text-emerald-50 transition hover:bg-emerald-700 cursor-pointer"
              >
                Definir
              </button>
              <button
                type="button"
                onClick={() => onAdminSetZeny(account.zeny + 10000)}
                className="font-mono-num rounded border border-amber-400/45 bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-bold text-amber-200 transition hover:bg-amber-900/70 cursor-pointer"
              >
                +10k
              </button>
              <button
                type="button"
                onClick={() => onAdminSetZeny(account.zeny + 100000)}
                className="font-mono-num rounded border border-amber-400/45 bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-bold text-amber-200 transition hover:bg-amber-900/70 cursor-pointer"
              >
                +100k
              </button>
            </div>

            {/* Unlock All Maps Control */}
            {(() => {
              const allMapIds = Object.keys(MAPS_DB);
              const lockedCount = allMapIds.filter((id) => !account.unlockedMaps.includes(id)).length;
              const allUnlocked = lockedCount === 0;
              return (
                <button
                  type="button"
                  disabled={allUnlocked}
                  onClick={onAdminUnlockAllMaps}
                  title={
                    allUnlocked
                      ? 'Todos os mapas do mundo já estão liberados'
                      : 'Liberar todos os mapas e calabouços sem gastar Pontos de Exploração'
                  }
                  className={`flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-extrabold transition ${
                    allUnlocked
                      ? 'border-emerald-500/35 bg-emerald-950/50 text-emerald-300/80 cursor-default'
                      : 'border-emerald-300/70 bg-emerald-700/80 text-emerald-50 hover:bg-emerald-600 cursor-pointer'
                  }`}
                >
                  {allUnlocked ? (
                    <>
                      <CheckCircle2 className="h-3 w-3 text-emerald-300" />
                      Todos os Mapas Liberados
                    </>
                  ) : (
                    <>
                      <Unlock className="h-3 w-3 text-[#fef08a]" />
                      Liberar Todos os Mapas ({lockedCount})
                    </>
                  )}
                </button>
              );
            })()}
          </div>
        </div>
      )}

      {/* ==================== MOBILE WORKSPACE TAB BAR (< lg ONLY) ==================== */}
      <nav
        aria-label="Navegação de painéis"
        className="z-20 grid shrink-0 grid-cols-3 border-b border-[#c8a15a]/40 bg-[#14100c] lg:hidden"
      >
        <button
          type="button"
          onClick={() => setMobileTab('map')}
          className={`flex min-h-[40px] items-center justify-center gap-1.5 border-b-2 px-2 py-2 text-[11px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
            mobileTab === 'map'
              ? 'border-[#f5d999] bg-[#241b13] text-[#fef08a]'
              : 'border-transparent text-[#a59378] hover:text-[#e6d5b8]'
          }`}
        >
          <Compass className="h-3.5 w-3.5 shrink-0" />
          <span>Mapa</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('info')}
          aria-label={isTown ? 'Cidade e NPCs' : 'Local e Monstros'}
          className={`relative flex min-h-[40px] items-center justify-center gap-1.5 border-b-2 px-2 py-2 text-[11px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
            mobileTab === 'info'
              ? 'border-[#f5d999] bg-[#241b13] text-[#fef08a]'
              : 'border-transparent text-[#a59378] hover:text-[#e6d5b8]'
          }`}
        >
          {isTown ? (
            <Building2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
          ) : (
            <MapPin className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="truncate">{isTown ? 'Cidade' : 'Local'}</span>
          {!isTown && unclaimedCurrentMapDiffs.length > 0 && (
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500 text-[#1a1208]">
              <Gift className="h-2.5 w-2.5" />
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('shop')}
          aria-label="Loja e Rotas"
          className={`flex min-h-[40px] items-center justify-center gap-1.5 border-b-2 px-2 py-2 text-[11px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
            mobileTab === 'shop'
              ? 'border-[#f5d999] bg-[#241b13] text-[#fef08a]'
              : 'border-transparent text-[#a59378] hover:text-[#e6d5b8]'
          }`}
        >
          <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Loja</span>
          <span className="font-mono-num rounded bg-[#261d14] px-1 py-0.2 text-[9px] font-bold text-[#86efac]">
            {account.explorationPoints}
          </span>
        </button>
      </nav>

      {/* ==================== MAIN SPLIT: HOTBAR SIDEBAR + WORLD MAP (LEFT) + MAP INFO & BESTIARY (RIGHT) ==================== */}
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
        {/* LEFT SIDEBAR: 10-Slot Configurable Consumable Hotbar */}
        <aside
          data-tutorial-id="consumable-hotbar"
          aria-label="Atalhos de Consumíveis"
          className={`${
            mobileTab === 'map' ? 'flex' : 'hidden'
          } z-10 shrink-0 flex-row items-center gap-1.5 overflow-x-auto border-b border-[#c8a15a]/35 bg-gradient-to-b from-[#1a140f] to-[#120e0b] px-2 py-1.5 lg:flex lg:w-[68px] lg:flex-col lg:justify-start lg:overflow-x-visible lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-1.5 lg:py-2`}
        >
          <div className="hidden shrink-0 flex-col items-center text-center lg:flex">
            <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#d6be93]">
              Atalhos
            </span>
            <span className="max-w-[58px] truncate text-[8px] font-semibold text-[#9b896e]">
              {selectedChar.name}
            </span>
          </div>

          <div className="flex flex-row items-center gap-1 lg:flex-col">
            {worldHotbar.map((itemId, idx) => {
              const keyLabel = idx < 9 ? String(idx + 1) : '0';
              const item = itemId !== null ? ITEMS_DB[itemId] : null;
              const qty =
                itemId !== null
                  ? (account.inventory.find((e) => e.itemId === itemId)?.quantity ?? 0)
                  : 0;
              const hasStock = qty > 0;

              return (
                <div
                  key={`hb_${idx}`}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    roAudio.playUiOpen();
                    setHotbarConfigSlot(idx);
                  }}
                  className="group relative h-11 w-11 shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => handleActivateHotbarSlot(idx)}
                    title={
                      item
                        ? `[Tecla ${keyLabel}] ${item.name} (x${qty}) — Clique para usar em ${selectedChar.name} • Botão direito ou engrenagem para configurar`
                        : `[Tecla ${keyLabel}] Atalho vazio — Clique para configurar consumível`
                    }
                    className={`relative flex h-full w-full items-center justify-center rounded border transition cursor-pointer ${
                      item
                        ? hasStock
                          ? 'border-[#c8a15a]/65 bg-gradient-to-b from-[#281f16] to-[#17120d] shadow hover:border-[#fef08a] hover:brightness-115 active:scale-95'
                          : 'border-red-500/35 bg-[#15100d] opacity-60 hover:border-red-400/60'
                        : 'border-dashed border-[#c8a15a]/25 bg-[#110d0a] text-[#6d5f4a] hover:border-[#f0c774]/60 hover:text-[#f0c774]'
                    }`}
                  >
                    {/* Hotkey Number */}
                    <span className="font-mono-num pointer-events-none absolute top-0.5 left-1 text-[8.5px] leading-none font-black text-[#cbb89a]">
                      {keyLabel}
                    </span>

                    {item ? (
                      <>
                        <img
                          src={item.icon}
                          alt={item.name}
                          className={`h-6 w-6 [image-rendering:pixelated] ${
                            hasStock ? '' : 'grayscale opacity-50'
                          }`}
                        />
                        <span
                          className={`font-mono-num pointer-events-none absolute right-0.5 bottom-0.5 rounded bg-black/80 px-1 text-[8.5px] leading-tight font-extrabold ${
                            hasStock ? 'text-[#fef08a]' : 'text-red-300'
                          }`}
                        >
                          {qty}
                        </span>
                      </>
                    ) : (
                      <Plus className="h-3.5 w-3.5 opacity-60" />
                    )}
                  </button>

                  {/* Discrete Configure Slot Button (always reachable on touch screens, hover-reveal on desktop) */}
                  {item && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        roAudio.playUiOpen();
                        setHotbarConfigSlot(idx);
                      }}
                      title={`Configurar atalho ${keyLabel}`}
                      className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border border-[#c8a15a]/70 bg-[#1a140e] text-[#f0c774] shadow transition hover:border-[#fef08a] hover:text-white lg:hidden lg:group-hover:flex cursor-pointer"
                    >
                      <Settings className="h-2.5 w-2.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* CENTER: Interactive Midgard World Map + Explore Action Bar Below */}
        <div
          className={`${
            mobileTab === 'map' ? 'flex' : 'hidden'
          } relative min-h-0 flex-1 flex-col items-center justify-between gap-2 overflow-hidden bg-[#0b0a08] p-2 sm:p-3 lg:flex lg:gap-2.5`}
        >
          {hotbarToast && (
            <div className="pointer-events-none absolute top-4 left-1/2 z-40 -translate-x-1/2 rounded-md border border-[#f5d999]/80 bg-[#1c150e]/95 px-3.5 py-1.5 text-xs font-extrabold text-[#fef08a] shadow-[0_8px_24px_rgba(0,0,0,0.85)]">
              {hotbarToast}
            </div>
          )}
          <div className="flex flex-1 min-h-0 w-full items-center justify-center">
            <div
              ref={mapViewportRef}
              data-tutorial-id="world-map"
              onWheel={(e) => {
                e.preventDefault();
                const delta = e.deltaY < 0 ? 0.3 : -0.3;
                applyZoom(mapZoom + delta);
              }}
              onPointerDown={(e) => {
                if (mapZoom <= 1) return;
                if ((e.target as HTMLElement).closest('button[data-map-control="true"]')) return;
                dragRef.current = {
                  active: true,
                  moved: false,
                  startX: e.clientX,
                  startY: e.clientY,
                  origPanX: mapPan.x,
                  origPanY: mapPan.y,
                };
                setIsDraggingMap(true);
              }}
              onPointerMove={(e) => {
                if (!dragRef.current.active) return;
                const dx = e.clientX - dragRef.current.startX;
                const dy = e.clientY - dragRef.current.startY;
                if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
                  dragRef.current.moved = true;
                }
                setMapPan(
                  clampPan(dragRef.current.origPanX + dx, dragRef.current.origPanY + dy, mapZoom)
                );
              }}
              onPointerUp={() => {
                dragRef.current.active = false;
                setIsDraggingMap(false);
              }}
              onPointerLeave={() => {
                dragRef.current.active = false;
                setIsDraggingMap(false);
              }}
              className={`relative max-h-full max-w-full overflow-hidden rounded-lg border border-[#c8a15a]/45 bg-[#080706] shadow-2xl ${
                mapZoom > 1 ? (isDraggingMap ? 'cursor-grabbing' : 'cursor-grab') : ''
              }`}
            >
              {/* Zoomable & Pannable World Map Surface */}
              <div
                style={{
                  transform: `translate(${mapPan.x}px, ${mapPan.y}px) scale(${mapZoom})`,
                  transformOrigin: 'center center',
                }}
                className={`relative ${isDraggingMap ? '' : 'transition-transform duration-150 ease-out'}`}
              >
                {/* Base World Map rendered dimmed to represent Unvisited regions */}
                <img
                  src={WORLD_MAP_URL}
                  alt="Rune-Midgarts World Map"
                  className="block max-h-[calc(100dvh-318px)] w-auto object-contain select-none brightness-[0.5] saturate-[0.62] lg:max-h-[calc(100vh-252px)]"
                  draggable={false}
                />

                {/* 1. Unvisited Neighboring Locked Tiles (Dimmed Dark Fog Tone; Blue tint for Towns!) */}
                {Object.values(WORLD_MAP_LOCKED_TILES).map((lt) => {
                  const r = lt.rect;
                  const lockedTown = Boolean(lt.isTown);
                  return (
                    <div
                      key={`locked_${lt.id}`}
                      title={`${lockedTown ? 'Cidade: ' : ''}${lt.name} (${lt.id}) — Mapa ainda não visitado`}
                      style={{
                        left: `${r.xPct}%`,
                        top: `${r.yPct}%`,
                        width: `${r.wPct}%`,
                        height: `${r.hPct}%`,
                      }}
                      className={`group absolute z-10 border transition hover:z-20 ${
                        lockedTown
                          ? 'border-sky-400/70 bg-sky-950/50 hover:border-sky-300'
                          : 'border-[#7c6d58]/40 bg-[#070605]/45 hover:border-[#c8a15a]/70'
                      }`}
                    >
                      <div
                        className={`pointer-events-none absolute bottom-[calc(100%+5px)] left-1/2 z-30 hidden -translate-x-1/2 items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold shadow-lg whitespace-nowrap group-hover:flex ${
                          lockedTown
                            ? 'border-sky-400/75 bg-[#0b1929]/95 text-sky-200'
                            : 'border-[#7c6d58]/70 bg-[#13100d]/95 text-[#b9a78a]'
                        }`}
                      >
                        {lockedTown ? (
                          <Building2 className="h-2.5 w-2.5 text-sky-300" />
                        ) : (
                          <Lock className="h-2.5 w-2.5 text-[#9b896e]" />
                        )}
                        {lockedTown ? 'Cidade • ' : ''}
                        {lt.name} ({lt.id})
                      </div>
                    </div>
                  );
                })}

                {/* 2. Implemented Playable Surface Maps: Dynamic Rendering (Blue for Towns, Purple Beacon when inside a Dungeon!) */}
                {Object.values(MAPS_DB)
                  .filter((m) => !m.isDungeon)
                  .map((m) => {
                    const isHere = m.id === effectiveWorldMapId;
                    const isHereInsideDungeon = isHere && isDungeon;
                    const isUnlocked = account.unlockedMaps.includes(m.id);
                    const isTileTown = Boolean(m.isTown);
                    const tileStars = isTileTown
                      ? 0
                      : MAP_DIFFICULTY_ORDER.filter((d) =>
                          (account.mapCompletedDifficulties[m.id] ?? []).includes(d)
                        ).length;
                    const r = m.worldMapRect;
                    const bgSizeX = (100 / r.wPct) * 100;
                    const bgSizeY = (100 / r.hPct) * 100;
                    const bgPosX = (r.xPct / (100 - r.wPct)) * 100;
                    const bgPosY = (r.yPct / (100 - r.hPct)) * 100;

                    // Tone A: Unvisited / Locked Playable Map (Blue accent for Towns!)
                    if (!isUnlocked && !isHere) {
                      const lockedCost = adminMode ? 0 : getMapUnlockCost(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            if (dragRef.current.moved) return;
                            roAudio.playUiOpen();
                            setMapSearchInitialId(m.id);
                            setShowMapSearch(true);
                          }}
                          title={`${isTileTown ? 'Cidade: ' : ''}${m.name} (${m.id}) — Clique para ver detalhes e liberar (${adminMode ? 'Grátis' : `${lockedCost} pts`})`}
                          style={{
                            left: `${r.xPct}%`,
                            top: `${r.yPct}%`,
                            width: `${r.wPct}%`,
                            height: `${r.hPct}%`,
                          }}
                          className={`group absolute z-10 cursor-pointer border transition hover:z-20 ${
                            isTileTown
                              ? 'border-sky-400/80 bg-sky-950/55 hover:border-sky-300'
                              : 'border-[#9b896e]/55 bg-[#090807]/50 hover:border-[#f0c774]/85 hover:bg-[#1a140d]/60'
                          }`}
                        >
                          <div className="pointer-events-none flex h-full w-full items-center justify-center">
                            {isTileTown ? (
                              <Building2 className="h-3 w-3 text-sky-300/90 drop-shadow" />
                            ) : (
                              <Lock className="h-3 w-3 text-[#b9a78a]/75 drop-shadow group-hover:text-[#fef08a]" />
                            )}
                          </div>
                          <div
                            className={`pointer-events-none absolute bottom-[calc(100%+5px)] left-1/2 z-30 hidden -translate-x-1/2 items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-bold shadow-lg whitespace-nowrap group-hover:flex ${
                              isTileTown
                                ? 'border-sky-400/75 bg-[#0b1929]/95 text-sky-100'
                                : 'border-[#c8a15a]/65 bg-[#16110d]/95 text-[#e2cfa9]'
                            }`}
                          >
                            <Lock
                              className={`h-2.5 w-2.5 ${
                                isTileTown ? 'text-sky-300' : 'text-[#f0c774]'
                              }`}
                            />
                            {isTileTown ? 'Cidade: ' : ''}
                            {m.name} ({m.id}) • {adminMode ? 'Liberar Grátis' : `${lockedCost} pts`}
                          </div>
                        </button>
                      );
                    }

                    // Tone B: Visited / Unlocked but Inactive Map (Blue for Towns, Emerald for Fields!)
                    if (!isHere) {
                      const tileEval = !isTileTown
                        ? evaluateMapLevelMatch(m.id, selectedChar.baseLevel)
                        : null;
                      return (
                        <button
                          key={m.id}
                          disabled={isTraveling}
                          onClick={() => {
                            if (dragRef.current.moved) return;
                            onTravelToMap(m.id);
                          }}
                          title={`Viajar para ${isTileTown ? 'Cidade: ' : ''}${m.name} (${m.id})${
                            tileEval
                              ? ` • Lv ${tileEval.minMobLevel}-${tileEval.maxMobLevel} • ${
                                  tileEval.hasPenalty
                                    ? `Penalidade ~${tileEval.weightedExpPct}% EXP`
                                    : '100% EXP (sem penalidade)'
                                }`
                              : ''
                          }${tileStars > 0 ? ` — ${tileStars}/${MAP_DIFFICULTY_ORDER.length} ★` : ''}`}
                          style={{
                            left: `${r.xPct}%`,
                            top: `${r.yPct}%`,
                            width: `${r.wPct}%`,
                            height: `${r.hPct}%`,
                          }}
                          className={`group absolute z-20 cursor-pointer border-2 transition hover:z-30 disabled:cursor-wait disabled:opacity-65 ${
                            isTileTown
                              ? 'border-sky-400/95 shadow-[0_0_12px_rgba(56,189,248,0.55)] hover:border-sky-200 hover:shadow-[0_0_18px_rgba(125,211,252,0.85)]'
                              : 'border-emerald-400/90 shadow-[0_0_10px_rgba(52,211,153,0.45)] hover:border-emerald-200 hover:shadow-[0_0_16px_rgba(110,231,183,0.75)]'
                          }`}
                        >
                          <div
                            className="h-full w-full brightness-[1.18] saturate-[1.08] transition group-hover:brightness-[1.32]"
                            style={{
                              backgroundImage: `url(${WORLD_MAP_URL})`,
                              backgroundSize: `${bgSizeX}% ${bgSizeY}%`,
                              backgroundPosition: `${bgPosX}% ${bgPosY}%`,
                            }}
                          />
                          <div
                            className={`pointer-events-none absolute inset-0 ${
                              isTileTown
                                ? 'bg-sky-500/22 group-hover:bg-sky-400/28'
                                : 'bg-emerald-400/14 group-hover:bg-emerald-300/20'
                            }`}
                          />
                          {tileStars > 0 ? (
                            <div className="pointer-events-none absolute bottom-0.5 left-1/2 flex -translate-x-1/2 items-center gap-[1px] rounded-xs bg-black/75 px-1 py-[1px] shadow">
                              {Array.from({ length: tileStars }).map((_, si) => (
                                <Star
                                  key={si}
                                  className="h-2 w-2 fill-[#fde047] text-[#fef08a] drop-shadow-[0_0_3px_rgba(250,204,21,0.95)]"
                                />
                              ))}
                            </div>
                          ) : (
                            <div
                              className={`pointer-events-none absolute right-0.5 bottom-0.5 h-2 w-2 rounded-full shadow ${
                                isTileTown
                                  ? 'border border-sky-100 bg-sky-400'
                                  : 'border border-emerald-100 bg-emerald-400'
                              }`}
                            />
                          )}
                          <div
                            className={`pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 z-40 hidden -translate-x-1/2 rounded border px-2 py-0.5 text-[10px] font-extrabold shadow-lg whitespace-nowrap group-hover:block ${
                              isTileTown
                                ? 'border-sky-300/90 bg-[#0b1c2e]/95 text-sky-100'
                                : 'border-emerald-300/90 bg-[#0d1f16]/95 text-emerald-100'
                            }`}
                          >
                            Viajar • {isTileTown ? 'Cidade: ' : ''}
                            {m.name} ({m.id})
                            {tileEval && (
                              <span
                                className={`ml-1 font-mono-num ${
                                  tileEval.hasPenalty ? 'text-amber-300' : 'text-emerald-300'
                                }`}
                              >
                                • {tileEval.hasPenalty ? `~${tileEval.weightedExpPct}% EXP` : '100% EXP'}
                              </span>
                            )}
                            {tileStars > 0 && ` • ${'★'.repeat(tileStars)}`}
                          </div>
                        </button>
                      );
                    }

                    // Tone C: Active Current Map (Blue if Town, Purple Dungeon beacon if inside Dungeon, Golden if Field!)
                    return (
                      <div
                        key={m.id}
                        style={{
                          left: `${r.xPct}%`,
                          top: `${r.yPct}%`,
                          width: `${r.wPct}%`,
                          height: `${r.hPct}%`,
                        }}
                        className={`pointer-events-none absolute z-30 border-2 border-dashed ${
                          isHereInsideDungeon
                            ? 'border-purple-300 shadow-[0_0_20px_rgba(192,132,252,0.88)]'
                            : isTileTown
                              ? 'border-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.88)]'
                              : 'border-[#fde047] shadow-[0_0_18px_rgba(253,224,71,0.8)]'
                        }`}
                      >
                        <div
                          className="h-full w-full brightness-[1.52] saturate-[1.28] contrast-[1.06]"
                          style={{
                            backgroundImage: `url(${WORLD_MAP_URL})`,
                            backgroundSize: `${bgSizeX}% ${bgSizeY}%`,
                            backgroundPosition: `${bgPosX}% ${bgPosY}%`,
                          }}
                        />
                        <div
                          className={`absolute inset-0 ${
                            isHereInsideDungeon
                              ? 'bg-purple-500/28'
                              : isTileTown
                                ? 'bg-sky-400/24'
                                : 'bg-amber-300/14'
                          }`}
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span
                            className={`h-3 w-3 animate-ping rounded-full ${
                              isHereInsideDungeon
                                ? 'bg-purple-300/85'
                                : isTileTown
                                  ? 'bg-sky-300/85'
                                  : 'bg-amber-300/75'
                            }`}
                          />
                        </div>
                        {!isHereInsideDungeon && tileStars > 0 && (
                          <div className="pointer-events-none absolute bottom-0.5 left-1/2 flex -translate-x-1/2 items-center gap-[1px] rounded-xs bg-black/80 px-1 py-[1px] shadow">
                            {Array.from({ length: tileStars }).map((_, si) => (
                              <Star
                                key={si}
                                className="h-2 w-2 fill-[#fde047] text-[#fef08a] drop-shadow-[0_0_3px_rgba(250,204,21,0.95)]"
                              />
                            ))}
                          </div>
                        )}
                        <div
                          style={{
                            transform: `translateX(-50%) scale(${1 / Math.sqrt(mapZoom)})`,
                            transformOrigin: 'bottom center',
                          }}
                          className={`absolute bottom-[calc(100%+7px)] left-1/2 flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-extrabold tracking-wide shadow-lg whitespace-nowrap ${
                            isHereInsideDungeon
                              ? 'border-purple-300 bg-[#1a0d26]/95 text-purple-200'
                              : isTileTown
                                ? 'border-sky-300 bg-[#0a1a2c]/95 text-sky-200'
                                : 'border-[#fef08a] bg-[#1a130b]/95 text-[#fef08a]'
                          }`}
                        >
                          {isHereInsideDungeon ? (
                            <>
                              <DoorOpen className="h-3 w-3 text-purple-300" />
                              Dungeon • {currentMap.id} (em {m.id})
                            </>
                          ) : isTileTown ? (
                            <>
                              <Building2 className="h-3 w-3 text-sky-300" />
                              Você está aqui • Cidade: {m.id}
                            </>
                          ) : (
                            <>Você está aqui • {m.id}</>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>

              {/* Fixed Subtle Map Title Overlay (unscaled) */}
              <div className="pointer-events-none absolute top-2 left-2 z-30 max-w-[54%] rounded border border-[#c8a15a]/40 bg-[#14100c]/88 px-2 py-1 sm:top-3 sm:left-3 sm:max-w-none sm:px-3 sm:py-1.5">
                <div className="flex flex-wrap items-center gap-1 font-display text-[10px] font-bold tracking-wider text-[#f5d999] sm:gap-1.5 sm:text-xs sm:tracking-widest">
                  <span className="truncate">RUNE-MIDGARTS</span>
                  {isDungeon && (
                    <span className="rounded border border-purple-400/60 bg-purple-950/90 px-1.5 py-0.2 font-sans text-[8.5px] font-extrabold tracking-normal text-purple-200 sm:text-[9px]">
                      DUNGEON
                    </span>
                  )}
                  {isTown && (
                    <span className="rounded border border-sky-400/60 bg-sky-950/90 px-1.5 py-0.2 font-sans text-[8.5px] font-extrabold tracking-normal text-sky-200 sm:text-[9px]">
                      CIDADE
                    </span>
                  )}
                </div>
                <div className="truncate text-[10px] text-[#cbb89a] sm:text-[11px]">
                  {currentMap.name} ({currentMap.id})
                  <span className="hidden sm:inline">
                    {isDungeon ? ` • Dungeon de ${effectiveWorldMap.id}` : ''} — {currentMap.subtitle}
                  </span>
                </div>
              </div>

              {/* Fixed World Map Search, Zoom & Focus Controls (top-right) */}
              <div className="absolute top-2 right-2 z-30 flex items-center gap-1 rounded border border-[#c8a15a]/45 bg-[#14100c]/92 p-1 shadow-lg sm:top-3 sm:right-3">
                <button
                  type="button"
                  data-map-control="true"
                  onClick={() => {
                    roAudio.playUiOpen();
                    setMapSearchInitialId(null);
                    setShowMapSearch(true);
                  }}
                  aria-label="Pesquisar mapas, monstros ou itens"
                  title="Pesquisar mapas, monstros ou itens"
                  className="flex h-7 items-center justify-center gap-1 rounded border border-[#f5d999]/75 bg-[#312415] px-2 text-[10px] font-extrabold text-[#fef08a] transition hover:border-[#fef08a] hover:bg-[#42301b] cursor-pointer"
                >
                  <Search className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden sm:inline">Buscar</span>
                </button>
                <button
                  type="button"
                  data-map-control="true"
                  disabled={mapZoom <= 1}
                  onClick={() => applyZoom(mapZoom - 0.35)}
                  title="Diminuir zoom"
                  className="flex h-7 w-7 items-center justify-center rounded border border-[#c8a15a]/30 bg-[#221a13] text-[#f5d999] transition hover:border-[#fef08a] hover:bg-[#302419] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  data-map-control="true"
                  onClick={handleResetMapZoom}
                  title="Resetar zoom (100%)"
                  className="font-mono-num hidden min-w-[46px] rounded border border-[#c8a15a]/25 bg-[#19130e] px-1.5 py-1 text-[10px] font-extrabold text-[#fef08a] transition hover:border-[#f5d999] sm:inline-block cursor-pointer"
                >
                  {Math.round(mapZoom * 100)}%
                </button>
                <button
                  type="button"
                  data-map-control="true"
                  disabled={mapZoom >= 3.2}
                  onClick={() => applyZoom(mapZoom + 0.35)}
                  title="Aumentar zoom"
                  className="flex h-7 w-7 items-center justify-center rounded border border-[#c8a15a]/30 bg-[#221a13] text-[#f5d999] transition hover:border-[#fef08a] hover:bg-[#302419] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  data-map-control="true"
                  onClick={handleFocusCurrentMap}
                  title="Centralizar e aproximar na posição atual"
                  className="flex h-7 w-7 items-center justify-center rounded border border-amber-400/40 bg-[#2a2013] text-[#fde047] transition hover:border-[#fef08a] hover:bg-[#3d2e18] cursor-pointer"
                >
                  <LocateFixed className="h-3.5 w-3.5" />
                </button>
                {mapZoom > 1 && (
                  <button
                    type="button"
                    data-map-control="true"
                    onClick={handleResetMapZoom}
                    title="Resetar visualização"
                    className="flex h-7 w-7 items-center justify-center rounded border border-[#c8a15a]/30 bg-[#221a13] text-[#cbb89a] transition hover:border-[#f5d999] hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Fixed Map State Legend (Fields / Towns in Blue / Dungeons in Purple) */}
              <div className="pointer-events-none absolute right-2 bottom-2 left-2 z-30 hidden flex-wrap items-center gap-2 rounded border border-[#c8a15a]/35 bg-[#120e0b]/90 px-2.5 py-1.5 text-[10px] font-semibold text-[#d5c3a4] sm:right-auto sm:bottom-3 sm:left-3 sm:flex sm:gap-3">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs border border-dashed border-[#fde047] bg-amber-300/80 shadow-[0_0_6px_rgba(253,224,71,0.8)]" />
                  Mapa Ativo
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs border border-sky-400 bg-sky-500/55 shadow-[0_0_6px_rgba(56,189,248,0.65)]" />
                  Cidade
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs border border-dashed border-purple-300 bg-purple-500/60" />
                  Dungeon
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs border border-emerald-400 bg-emerald-500/45" />
                  Visitado
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs border border-[#7c6d58]/60 bg-[#0d0b09]" />
                  Não visitado
                </span>
                <span className="flex items-center gap-1">
                  <Star className="h-2.5 w-2.5 fill-[#fde047] text-[#fef08a]" />
                  Maestria
                </span>
                {mapZoom > 1 && (
                  <span className="text-[#9b896e]">• Arraste para mover</span>
                )}
              </div>
            </div>
          </div>

          {/* BELOW WORLD MAP: Archer Missing-Arrows Alert + Primary Exploration / Town Exit Action Bar */}
          <div
            data-tutorial-id="explore-action"
            className="w-full max-w-4xl shrink-0 space-y-2 rounded-lg border border-[#c8a15a]/40 bg-[#17120e] px-3.5 py-2.5 shadow-lg"
          >
            {/* Quick-Access Favorite Maps Strip (1-tap jump!) */}
            {(() => {
              const favMaps = (account.favoriteMaps ?? [])
                .map((id) => MAPS_DB[id])
                .filter((m): m is NonNullable<typeof m> => Boolean(m));
              if (favMaps.length === 0) return null;
              return (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  <span className="flex shrink-0 items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-rose-300">
                    <Heart className="h-3 w-3 fill-rose-400 text-rose-300" />
                    <span className="hidden sm:inline">Favoritos:</span>
                  </span>
                  {favMaps.map((fm) => {
                    const isHere = account.currentMapId === fm.id;
                    const isUnlocked = account.unlockedMaps.includes(fm.id);
                    return (
                      <button
                        key={`fav_chip_${fm.id}`}
                        type="button"
                        disabled={isHere || (isUnlocked && isTraveling)}
                        onClick={() => {
                          if (isUnlocked) {
                            onTravelToMap(fm.id);
                          } else {
                            roAudio.playUiOpen();
                            setMapSearchInitialId(fm.id);
                            setShowMapSearch(true);
                          }
                        }}
                        title={
                          isHere
                            ? `Você já está em ${fm.name}`
                            : isUnlocked
                              ? `Viajar rapidamente para ${fm.name} (${fm.id})`
                              : `Abrir detalhes e liberar ${fm.name} (${fm.id})`
                        }
                        className={`flex shrink-0 items-center gap-1 rounded border px-2 py-1 text-[11px] font-bold transition whitespace-nowrap ${
                          isHere
                            ? 'border-[#fde047]/65 bg-[#2a2112] text-[#fef08a] cursor-default'
                            : isUnlocked
                              ? 'border-[#c8a15a]/40 bg-[#120e0b] text-[#f3e1be] hover:border-rose-300/70 hover:bg-[#241819] hover:text-white cursor-pointer'
                              : 'border-[#8f7e65]/40 bg-[#120e0b] text-[#a8967a] hover:border-[#f0c774] hover:text-[#fef08a] cursor-pointer'
                        }`}
                      >
                        {!isUnlocked && <Lock className="h-2.5 w-2.5 shrink-0 text-[#c8a15a]" />}
                        <span>{fm.name}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })()}
            {archersMissingArrows.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-400/75 bg-gradient-to-r from-[#3a1f0b] via-[#4a260d] to-[#3a1f0b] px-3 py-2 text-xs text-amber-100 shadow">
                <div className="flex items-center gap-2 min-w-0">
                  <AlertTriangle className="h-4 w-4 shrink-0 animate-pulse text-amber-300" />
                  <span>
                    <strong className="text-[#fef08a]">Arqueiro sem flechas equipadas:</strong>{' '}
                    {archersMissingArrows.map((x) => x.member.name).join(', ')} não conseguirá
                    atacar nem usar skills de arco!{' '}
                    {hasAnyArrowsInBag
                      ? 'Equipe flechas no menu de Equipamentos.'
                      : 'Compre flechas no Weapon Dealer em Prontera ou Izlude.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSwitchChar(archersMissingArrows[0].member.id);
                    onOpenWindow('equipment');
                  }}
                  className="shrink-0 rounded border border-amber-300/80 bg-amber-700/80 px-2.5 py-1 text-[11px] font-extrabold text-white transition hover:bg-amber-600 cursor-pointer"
                >
                  Equipar Flechas
                </button>
              </div>
            )}
            <div className="flex items-center gap-2">
              {isTown ? (
                <>
                  {anyRecovering && (
                    <button
                      onClick={() => onOpenNpc('kafra')}
                      title={`Em Recuperação (${formatCountdown(minDeathRemainingMs)}) — Kafra (5.000z)`}
                      className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md border border-rose-400/75 bg-gradient-to-b from-rose-900/90 to-rose-950/95 px-2.5 py-2 text-xs font-extrabold text-rose-100 shadow-lg transition hover:brightness-110 cursor-pointer sm:gap-2 sm:px-3 sm:py-3"
                    >
                      <HeartPulse className="h-4 w-4 shrink-0 animate-pulse text-rose-300" />
                      <span className="font-mono-num sm:hidden">
                        {formatCountdown(minDeathRemainingMs)}
                      </span>
                      <span className="hidden sm:inline">
                        Em Recuperação ({formatCountdown(minDeathRemainingMs)}) — Kafra (5.000z)
                      </span>
                    </button>
                  )}
                  <button
                    disabled={isTraveling}
                    onClick={() => onTravelToMap(defaultTownExit.id)}
                    title={`Sair para ${defaultTownExit.name} (${defaultTownExit.id})`}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md border border-emerald-400/70 bg-gradient-to-b from-[#166534] to-[#14532d] px-3 py-2 text-emerald-50 shadow-lg transition hover:brightness-110 disabled:opacity-50 cursor-pointer sm:py-3"
                  >
                    <Compass className="h-5 w-5 shrink-0 sm:h-4 sm:w-4" />
                    {isTraveling ? (
                      <span className="text-xs font-extrabold uppercase tracking-widest">
                        Viajando...
                      </span>
                    ) : (
                      <span className="flex flex-wrap items-baseline justify-center gap-1.5">
                        <span className="text-xs font-extrabold uppercase tracking-wider sm:hidden">
                          {defaultTownExit.name}
                        </span>
                        <span className="hidden text-xs font-extrabold uppercase tracking-wider sm:inline sm:text-sm">
                          Sair para {defaultTownExit.name}
                        </span>
                        <span className="hidden font-mono-num text-[10px] font-semibold tracking-normal text-emerald-200/70 sm:inline">
                          ({defaultTownExit.id})
                        </span>
                      </span>
                    )}
                  </button>
                </>
              ) : allDead ? (
                <div className="flex flex-1 items-center justify-between gap-2 rounded-md border border-red-500/50 bg-red-950/55 px-3 py-2 sm:px-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-200">
                    <Skull className="h-4 w-4 shrink-0 text-red-400" />
                    <span className="sm:hidden">Recuperando...</span>
                    <span className="hidden sm:inline">
                      Equipe Incapacitada — aguarde 1 herói se recuperar para explorar
                    </span>
                  </div>
                  <div className="font-mono-num text-base font-extrabold text-red-100 sm:text-lg">
                    {formatCountdown(minDeathRemainingMs)}
                  </div>
                </div>
              ) : anySitting ? (
                <div className="flex flex-1 items-center gap-2">
                  <button
                    disabled
                    title="Sentado — Levante para Explorar"
                    className="flex min-h-[44px] flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-md border border-[#c8a15a]/30 bg-[#231c16] px-2.5 py-2 text-xs font-extrabold uppercase tracking-wider text-[#8f7e65] sm:py-2.5"
                  >
                    <Armchair className="h-4 w-4 shrink-0" />
                    <span className="sm:hidden">Sentado</span>
                    <span className="hidden sm:inline">Sentado — Levante para Explorar</span>
                  </button>
                  <button
                    onClick={onStandAllParty}
                    title={`Levantar Equipe (${sittingMembers.map((m) => m.name).join(', ')})`}
                    className="flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-md border border-emerald-400/60 bg-emerald-950/75 px-3 py-2 text-xs font-bold text-emerald-200 transition hover:bg-emerald-900/80 cursor-pointer sm:px-4 sm:py-2.5"
                  >
                    <span className="sm:hidden">Levantar</span>
                    <span className="hidden sm:inline">
                      Levantar Equipe ({sittingMembers.map((m) => m.name).join(', ')})
                    </span>
                  </button>
                </div>
              ) : isActiveInfernoLockedDone ? (
                <div className="flex flex-1 flex-wrap items-center justify-between gap-2 rounded-md border-2 border-red-500/55 bg-gradient-to-r from-[#280d0f] via-[#1c0c0e] to-[#280d0f] px-3 py-2 sm:px-4 sm:py-2.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-red-100">
                    <Flame className="h-4 w-4 shrink-0 text-orange-400" />
                    <span>
                      {MAP_DIFFICULTY_META[activeDifficulty].label} ✓{' '}
                      <span className="hidden font-normal text-red-200/80 sm:inline">
                        (Desafio Único — não pode ser repetido)
                      </span>
                    </span>
                  </div>
                  {activeDifficulty === 'inferno1' && !completedDiffs.includes('inferno2') ? (
                    <button
                      type="button"
                      onClick={() => onSelectMapDifficulty(currentMap.id, 'inferno2')}
                      className="rounded border border-orange-400/85 bg-gradient-to-r from-red-800 to-orange-800 px-3 py-1.5 text-[11px] font-extrabold text-orange-50 transition hover:brightness-110 cursor-pointer"
                    >
                      Fase 2
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectMapDifficulty(currentMap.id, 'insane')}
                      className="rounded border border-rose-400/75 bg-rose-950/90 px-3 py-1.5 text-[11px] font-extrabold text-rose-100 transition hover:bg-rose-900 cursor-pointer"
                    >
                      Insano
                    </button>
                  )}
                </div>
              ) : (
                <button
                  onClick={onExplore}
                  disabled={isSearching || isTraveling}
                  title={
                    isActiveInferno
                      ? `Desafiar ${currentMap.name} (${MAP_DIFFICULTY_META[activeDifficulty].label})`
                      : `Explorar ${currentMap.name} (${currentMap.id})`
                  }
                  className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md border-2 px-3 py-2 text-[#fff9eb] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-wait disabled:opacity-75 cursor-pointer sm:gap-2.5 sm:py-3 ${
                    isActiveInferno
                      ? 'border-red-400 bg-gradient-to-b from-red-700 via-red-800 to-[#4a0808] shadow-[0_8px_28px_rgba(220,38,38,0.5)]'
                      : 'border-[#f7dfa4] bg-gradient-to-b from-[#c48b2d] to-[#875816] shadow-[0_8px_24px_rgba(180,120,30,0.35)]'
                  }`}
                >
                  {isActiveInferno ? (
                    <Flame className={`h-5 w-5 shrink-0 text-orange-300 ${isSearching ? 'animate-pulse' : ''}`} />
                  ) : (
                    <Compass className={`h-5 w-5 shrink-0 ${isSearching ? 'animate-spin' : ''}`} />
                  )}
                  {isSearching ? (
                    <span className="text-xs font-extrabold uppercase tracking-wider sm:text-sm sm:tracking-widest">
                      {isActiveInferno ? 'Invocando...' : 'Procurando...'}
                    </span>
                  ) : isTraveling ? (
                    <span className="text-xs font-extrabold uppercase tracking-wider sm:text-sm sm:tracking-widest">
                      Viajando...
                    </span>
                  ) : isActiveInferno ? (
                    <span className="flex flex-wrap items-baseline justify-center gap-x-2 gap-y-0.5">
                      <span className="text-xs font-extrabold uppercase tracking-wider sm:hidden">
                        Desafiar
                      </span>
                      <span className="hidden text-sm font-extrabold uppercase tracking-wider sm:inline">
                        Desafiar {currentMap.name}
                      </span>
                      <span className="rounded bg-black/35 px-1.5 py-0.5 text-[10px] font-extrabold tracking-normal text-orange-200 sm:text-[10.5px]">
                        {MAP_DIFFICULTY_META[activeDifficulty].label}
                        <span className="hidden sm:inline">
                          {' '}• {MAP_DIFFICULTY_META[activeDifficulty].mobRangeLabel} • {aliveParty.length}{' '}
                          {aliveParty.length === 1 ? 'Herói' : 'Heróis'}
                        </span>
                      </span>
                    </span>
                  ) : account.firstBattleCompleted ? (
                    <span className="flex flex-wrap items-baseline justify-center gap-x-2 gap-y-0.5">
                      <span className="text-xs font-extrabold uppercase tracking-wider sm:hidden">
                        Explorar
                      </span>
                      <span className="hidden text-sm font-extrabold uppercase tracking-wider sm:inline">
                        Explorar {currentMap.name}
                      </span>
                      <span className="hidden font-mono-num text-[10.5px] font-semibold text-[#fde68a]/75 sm:inline">
                        ({currentMap.id})
                      </span>
                      <span className="rounded bg-black/25 px-1.5 py-0.5 text-[10px] font-bold tracking-normal text-[#fff3d1] sm:text-[10.5px]">
                        {MAP_DIFFICULTY_META[activeDifficulty].label}
                        <span className="hidden sm:inline">
                          {' '}• {aliveParty.length}{' '}
                          {aliveParty.length === 1 ? 'Herói' : 'Heróis'}
                        </span>
                      </span>
                    </span>
                  ) : (
                    <span className="text-xs font-extrabold uppercase tracking-wider sm:text-sm sm:tracking-widest">
                      <span className="sm:hidden">Explorar</span>
                      <span className="hidden sm:inline">Explorar (Primeiro Encontro: Poring)</span>
                    </span>
                  )}
                </button>
              )}

              {isDungeon && currentMap.parentMapId && (() => {
                const parentMapDef = MAPS_DB[currentMap.parentMapId];
                return (
                  <button
                    disabled={isTraveling}
                    onClick={() => onTravelToMap(currentMap.parentMapId!)}
                    aria-label={`Sair para ${parentMapDef?.name ?? currentMap.parentMapId}`}
                    title={`Sair para ${parentMapDef?.name ?? currentMap.parentMapId} (${currentMap.parentMapId})`}
                    className="flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-md border border-purple-400/75 bg-purple-950/85 px-3 py-2 text-purple-100 transition hover:bg-purple-900/85 disabled:opacity-50 cursor-pointer sm:px-4 sm:py-3"
                  >
                    <DoorOpen className="h-5 w-5 shrink-0 text-purple-300 sm:h-4 sm:w-4" />
                    <span className="hidden flex-wrap items-baseline justify-center gap-1 sm:flex">
                      <span className="text-xs font-extrabold uppercase tracking-wider">
                        Sair para {parentMapDef?.name ?? currentMap.parentMapId}
                      </span>
                      <span className="font-mono-num text-[9.5px] font-normal text-purple-300/75">
                        ({currentMap.parentMapId})
                      </span>
                    </span>
                  </button>
                );
              })()}

              {jobChangeReadyChar && (
                <button
                  onClick={() => {
                    onSwitchChar(jobChangeReadyChar.id);
                    onOpenWindow('jobChange');
                  }}
                  aria-label={
                    canRebirth(jobChangeReadyChar)
                      ? `Transcender — ${jobChangeReadyChar.name}`
                      : `Mudar Classe — ${jobChangeReadyChar.name}`
                  }
                  title={
                    canRebirth(jobChangeReadyChar)
                      ? `Transcender — ${jobChangeReadyChar.name}`
                      : `Mudar Classe — ${jobChangeReadyChar.name}`
                  }
                  className={`flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-extrabold uppercase tracking-wider transition cursor-pointer sm:px-4 sm:py-3 ${
                    canRebirth(jobChangeReadyChar)
                      ? 'border-fuchsia-300 bg-violet-950/90 text-fuchsia-200 hover:bg-violet-900'
                      : 'border-[#fef08a] bg-[#3e2c11] text-[#fef08a] hover:bg-[#523a16]'
                  }`}
                >
                  <Sparkles className="h-5 w-5 shrink-0 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">
                    {canRebirth(jobChangeReadyChar)
                      ? `Transcender — ${jobChangeReadyChar.name}`
                      : `Mudar Classe — ${jobChangeReadyChar.name}`}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Current Map Panel, Minimap, Collapsible Town NPCs / Field Bestiary & Collapsible Exploration Shop */}
        <aside
          className={`${
            mobileTab !== 'map' ? 'flex' : 'hidden'
          } min-h-0 w-full flex-1 flex-col overflow-y-auto bg-[#17120e] p-3 sm:p-4 lg:flex lg:w-[395px] lg:flex-none lg:shrink-0 lg:border-l lg:border-[#c8a15a]/40`}
        >
          <div className="space-y-3.5 pb-2 lg:pb-0">
            <div className={`${mobileTab === 'info' ? 'block' : 'hidden'} space-y-3.5 lg:block`}>
            {/* Current Map Header, Official Minimap & Progress / Town Status (Dynamic Border Color by Difficulty!) */}
            <div
              data-tutorial-id="map-panel"
              className={`rounded bg-[#120e0b] p-3.5 transition-all duration-300 ${minimapSectionBorderClass}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-display text-base font-bold text-[#f8e4bc]">
                    {isTown && <Building2 className="h-4 w-4 shrink-0 text-sky-400" />}
                    {isDungeon && <DoorOpen className="h-4 w-4 shrink-0 text-purple-300" />}
                    <span className="truncate">{currentMap.name}</span>
                  </div>
                  <div className="text-xs text-[#cbb89a]">
                    <span className="font-mono-num font-bold text-[#f0c774]">{currentMap.id}</span>{' '}
                    • {currentMap.subtitle}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {(() => {
                    const isCurrentFav = (account.favoriteMaps ?? []).includes(currentMap.id);
                    return (
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteMap(currentMap.id)}
                        aria-label={
                          isCurrentFav
                            ? `Remover ${currentMap.name} dos favoritos`
                            : `Favoritar ${currentMap.name}`
                        }
                        title={
                          isCurrentFav
                            ? 'Remover mapa atual dos favoritos'
                            : 'Favoritar mapa atual para acesso rápido'
                        }
                        className={`flex h-7 w-7 items-center justify-center rounded border transition cursor-pointer ${
                          isCurrentFav
                            ? 'border-rose-400/65 bg-rose-950/65 text-rose-300 hover:bg-rose-900/75'
                            : 'border-[#c8a15a]/35 bg-[#1b140e] text-[#9b896e] hover:border-rose-300/65 hover:text-rose-200'
                        }`}
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${
                            isCurrentFav ? 'fill-rose-400 text-rose-300' : ''
                          }`}
                        />
                      </button>
                    );
                  })()}
                  {isTown ? (
                    <span className="shrink-0 rounded border border-sky-400/55 bg-sky-950/75 px-2 py-0.5 text-[10px] font-bold text-sky-200">
                      Cidade Segura
                    </span>
                  ) : isDungeon ? (
                    <span className="shrink-0 rounded border border-purple-400/60 bg-purple-950/75 px-2 py-0.5 text-[10px] font-bold text-purple-200">
                      Dungeon • EXP {expRate}x / Drop {dropRate}x
                    </span>
                  ) : (
                    <span className="shrink-0 rounded border border-emerald-500/35 bg-emerald-950/50 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      EXP {expRate}x • Drops {dropRate}x
                    </span>
                  )}
                </div>
              </div>

              {/* Official RO Minimap (with Golden Mastery Stars & Difficulty-Colored Border!) */}
              <div className="mt-3 flex justify-center">
                <div
                  className={`relative overflow-hidden rounded border-2 bg-[#0b0907] transition-all duration-300 ${minimapFrameBorderClass}`}
                >
                  <img
                    src={currentMap.minimapUrl}
                    alt={`Minimap ${currentMap.id}`}
                    className="block h-36 w-36 object-cover select-none"
                    draggable={false}
                  />
                  {!isTown && (
                    <div
                      title={`Maestria de ${currentMap.id}: ${standardCompletedCount}/${MAP_DIFFICULTY_ORDER.length} dificuldades concluídas${infernoCompletedCount > 0 ? ` + Inferno Fase ${infernoCompletedCount} Concluída!` : ''}`}
                      className="pointer-events-none absolute top-1 left-1 flex items-center gap-0.5 rounded bg-black/80 px-1.5 py-0.5 shadow"
                    >
                      {MAP_DIFFICULTY_ORDER.map((diff) => {
                        const earned = completedDiffs.includes(diff);
                        return (
                          <Star
                            key={`mm_star_${diff}`}
                            className={`h-3 w-3 ${
                              earned
                                ? 'fill-[#fde047] text-[#fef08a] drop-shadow-[0_0_4px_rgba(250,204,21,0.95)]'
                                : 'text-[#6e604b]'
                            }`}
                          />
                        );
                      })}
                      {Array.from({ length: infernoCompletedCount }).map((_, fi) => (
                        <Flame
                          key={`mm_inf_${fi}`}
                          className="ml-0.5 h-3 w-3 fill-orange-400 text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.95)]"
                        />
                      ))}
                    </div>
                  )}
                  {!isTown && unclaimedCurrentMapDiffs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        roAudio.playUiOpen();
                        setClaimRewardModal({
                          mapId: currentMap.id,
                          difficulty: unclaimedCurrentMapDiffs[0],
                        });
                      }}
                      title="Recompensa de maestria pronta para coletar!"
                      className="absolute top-1 right-1 flex animate-bounce items-center justify-center rounded border border-[#fef08a] bg-gradient-to-b from-amber-500 to-amber-700 p-1 text-white shadow-[0_0_12px_rgba(250,204,21,0.85)] cursor-pointer"
                    >
                      <Gift className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <span className="pointer-events-none absolute right-1 bottom-1 rounded bg-black/75 px-1.5 py-0.5 font-mono-num text-[9px] font-bold text-[#f5d999]">
                    {currentMap.id}
                  </span>
                </div>
              </div>

              {isTown ? (
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between rounded border border-[#c8a15a]/25 bg-[#19140f] px-2.5 py-1.5 text-[11px]">
                    <span className="text-[#cbb89a]">Ponto de Retorno</span>
                    <span className="font-mono-num font-bold text-sky-300">
                      {account.savedMapId === currentMap.id
                        ? 'Salvo aqui ✓'
                        : account.savedMapId}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded border border-[#c8a15a]/25 bg-[#19140f] px-2.5 py-1 text-[11px]">
                    <span className="text-[#cbb89a]">Pontos de Exploração</span>
                    <span className="font-mono-num font-extrabold text-[#86efac]">
                      {account.explorationPoints} pts
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {/* Level Compatibility & EXP Penalty Status for Selected Map */}
                  {(() => {
                    const mapEval = evaluateMapLevelMatch(
                      currentMap.id,
                      selectedChar.baseLevel,
                      activeDifficulty
                    );
                    const statusColor =
                      mapEval.status === 'ideal'
                        ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                        : mapEval.status === 'way_above'
                          ? 'border-red-500/45 bg-red-950/35 text-red-200'
                          : 'border-amber-500/40 bg-amber-950/30 text-amber-200';
                    return (
                      <div className={`rounded border px-2.5 py-2 text-[11px] ${statusColor}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold">
                            {mapEval.statusLabel}
                          </span>
                          <span className="font-mono-num shrink-0 font-extrabold">
                            {mapEval.hasPenalty
                              ? `~${mapEval.weightedExpPct}% EXP`
                              : '100% EXP'}
                          </span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center justify-between gap-1 text-[10px] text-[#cbb89a]">
                          <span className="font-mono-num">
                            Monstros Lv {mapEval.minMobLevel}
                            {mapEval.maxMobLevel !== mapEval.minMobLevel
                              ? `–${mapEval.maxMobLevel}`
                              : ''}{' '}
                            · {selectedChar.name} Lv {selectedChar.baseLevel}
                          </span>
                          <span>
                            {mapEval.hasPenalty ? 'Penalidade de nível ativa' : 'Sem penalidade'}
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* 4-Tier Map Difficulty Selector (Fácil / Médio / Difícil / Insano) */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-[10px]">
                      <span className="font-bold uppercase tracking-wider text-[#d6be93]">
                        Dificuldade do Mapa
                      </span>
                      <span className="font-mono-num flex items-center gap-1 font-bold text-[#fde68a]">
                        <span>
                          {standardCompletedCount}/{MAP_DIFFICULTY_ORDER.length} ★
                        </span>
                        {infernoCompletedCount > 0 && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-red-950/90 px-1 py-0.2 text-[9px] text-orange-300">
                            <Flame className="h-2.5 w-2.5 fill-orange-400 text-red-400" />
                            {infernoCompletedCount === 2 ? 'II' : 'I'}
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {MAP_DIFFICULTY_ORDER.map((diff) => {
                        const unlocked = isMapDifficultyUnlocked(completedDiffs, diff);
                        const completed = completedDiffs.includes(diff);
                        const unclaimed = completed && !claimedDiffs.includes(diff);
                        const selected = activeDifficulty === diff;
                        const meta = MAP_DIFFICULTY_META[diff];
                        const activeColors =
                          diff === 'easy'
                            ? 'border-emerald-400/90 bg-emerald-950/75 text-emerald-100 shadow-[0_0_10px_rgba(52,211,153,0.22)]'
                            : diff === 'medium'
                              ? 'border-amber-400/90 bg-amber-950/75 text-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.25)]'
                              : diff === 'hard'
                                ? 'border-orange-400/90 bg-orange-950/75 text-orange-100 shadow-[0_0_10px_rgba(249,115,22,0.28)]'
                                : 'border-rose-400 bg-gradient-to-b from-rose-950/95 to-fuchsia-950/90 text-rose-100 shadow-[0_0_14px_rgba(244,63,94,0.45)]';

                        return (
                          <button
                            key={diff}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => unlocked && onSelectMapDifficulty(currentMap.id, diff)}
                            title={
                              unlocked
                                ? `${meta.label}: ${meta.description}${
                                    unclaimed ? ' (Recompensa pronta para coletar!)' : ''
                                  }`
                                : `Conclua a dificuldade anterior em ${currentMap.id} para liberar`
                            }
                            className={`relative flex flex-col items-center rounded border px-1 py-1.5 text-center transition ${
                              selected
                                ? activeColors
                                : unlocked
                                  ? 'border-[#c8a15a]/35 bg-[#19130e] text-[#e6d7bd] hover:border-[#f0c774] cursor-pointer'
                                  : 'border-[#c8a15a]/15 bg-[#120e0b] text-[#6d5f4c] cursor-not-allowed opacity-70'
                            }`}
                          >
                            {unclaimed && (
                              <span
                                title="Recompensa pronta para coleta!"
                                className="absolute -top-1.5 -right-1 flex h-4 w-4 animate-bounce items-center justify-center rounded-full border border-[#fef08a] bg-amber-600 text-white shadow"
                              >
                                <Gift className="h-2.5 w-2.5" />
                              </span>
                            )}
                            <div className="flex items-center gap-0.5 text-[10.5px] font-extrabold">
                              {!unlocked ? (
                                <Lock className="h-2.5 w-2.5 shrink-0" />
                              ) : completed ? (
                                <Star className="h-2.5 w-2.5 shrink-0 fill-[#fde047] text-[#fef08a]" />
                              ) : null}
                              <span>{meta.shortLabel}</span>
                            </div>
                            <span className="font-mono-num text-[8.5px] opacity-80">
                              {meta.mobRangeLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* MODO INFERNO ROW — ONLY VISIBLE AFTER CLEARING INSANO ON THIS MAP! */}
                    {isInsaneCompleted && (
                      <div className="mt-2 space-y-1.5">
                        {INFERNO_DIFFICULTY_ORDER.map((infDiff) => {
                          const unlocked = isMapDifficultyUnlocked(completedDiffs, infDiff);
                          const completed = completedDiffs.includes(infDiff);
                          const unclaimed = completed && !claimedDiffs.includes(infDiff);
                          const selected = activeDifficulty === infDiff;
                          const meta = MAP_DIFFICULTY_META[infDiff];
                          return (
                            <button
                              key={infDiff}
                              type="button"
                              disabled={!unlocked}
                              onClick={() => unlocked && onSelectMapDifficulty(currentMap.id, infDiff)}
                              title={
                                unlocked
                                  ? `${meta.label}: ${meta.description}`
                                  : `Conclua Inferno — Fase 1 neste mapa para desbloquear ${meta.label}`
                              }
                              className={`relative flex w-full items-center justify-between gap-2 rounded border-2 px-2.5 py-2 text-left transition ${
                                !unlocked
                                  ? 'border-red-900/40 bg-[#150b0c] text-[#7c6161] opacity-65 cursor-not-allowed'
                                  : selected
                                    ? 'border-red-400 bg-gradient-to-r from-[#450a0a] via-[#5c1111] to-[#3a0909] text-red-50 shadow-[0_0_16px_rgba(239,68,68,0.5)] cursor-pointer'
                                    : completed
                                      ? 'border-red-500/45 bg-[#200c0d] text-red-100/90 hover:border-red-400/80 cursor-pointer'
                                      : 'border-red-500/70 bg-gradient-to-r from-[#2c090b] to-[#1e0809] text-red-100 hover:border-orange-400 hover:brightness-110 cursor-pointer'
                              }`}
                            >
                              {unclaimed && (
                                <span
                                  title="Recompensa do Modo Inferno pronta para coleta!"
                                  className="absolute -top-1.5 -right-1 flex h-4 w-4 animate-bounce items-center justify-center rounded-full border border-[#fef08a] bg-amber-600 text-white shadow"
                                >
                                  <Gift className="h-2.5 w-2.5" />
                                </span>
                              )}
                              <div className="flex items-center gap-2 min-w-0">
                                <div
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border ${
                                    unlocked
                                      ? 'border-red-400/60 bg-red-950/90'
                                      : 'border-red-900/40 bg-[#1a0d0e]'
                                  }`}
                                >
                                  {unlocked ? (
                                    <Flame className="h-3.5 w-3.5 fill-orange-400 text-red-400" />
                                  ) : (
                                    <Lock className="h-3 w-3 text-[#7c6161]" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-orange-100">
                                    <span>{meta.shortLabel}</span>
                                    <span className="rounded bg-black/40 px-1 py-0.2 text-[8.5px] font-bold text-red-200">
                                      1x Único
                                    </span>
                                  </div>
                                  <div className="font-mono-num text-[9px] text-red-200/80">
                                    {unlocked
                                      ? `${meta.mobRangeLabel} • Bordas 360°`
                                      : 'Conclua Inferno • Fase 1 para liberar'}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase ${
                                  !unlocked
                                    ? 'border border-red-900/40 bg-[#1b0e0f] text-[#8a6d6d]'
                                    : completed
                                      ? 'border border-emerald-400/50 bg-emerald-950/85 text-emerald-300'
                                      : 'border border-orange-400/60 bg-red-950/90 text-orange-200'
                                }`}
                              >
                                {!unlocked ? 'Bloqueado' : completed ? 'Concluído ✓' : 'Desafio'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Per-Difficulty Progress Bar + Manual Gift Box Reward Collector */}
                  <div
                    className={`rounded border p-2.5 ${
                      isActiveInferno
                        ? 'border-red-500/45 bg-[#1b0d0e]'
                        : 'border-[#c8a15a]/25 bg-[#18130e]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#cbb89a]">
                        {isActiveInferno
                          ? `Desafio (${MAP_DIFFICULTY_META[activeDifficulty].label})`
                          : `Progresso (${MAP_DIFFICULTY_META[activeDifficulty].label})`}
                      </span>
                      <span
                        className={`font-mono-num font-bold ${
                          isActiveDiffCompleted
                            ? 'text-emerald-300'
                            : isActiveInferno
                              ? 'text-orange-300'
                              : 'text-[#fef08a]'
                        }`}
                      >
                        {isActiveInferno
                          ? isActiveDiffCompleted
                            ? 'Concluído ✓ (1/1)'
                            : '0 / 1 Vitória (Única)'
                          : isActiveDiffCompleted
                            ? `Concluído ★ (${activeDiffGoal}/${activeDiffGoal})`
                            : `${activeDiffProgress} / ${activeDiffGoal} (${activeDiffPct}%)`}
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded bg-[#251d16]">
                      <div
                        className={`h-full transition-all duration-500 ${
                          isActiveDiffCompleted
                            ? 'bg-gradient-to-r from-emerald-500 to-[#fde047]'
                            : isActiveInferno
                              ? 'bg-gradient-to-r from-red-600 via-orange-500 to-amber-300'
                              : activeDifficulty === 'insane'
                                ? 'bg-gradient-to-r from-fuchsia-600 via-rose-500 to-amber-300'
                                : activeDifficulty === 'hard'
                                  ? 'bg-gradient-to-r from-orange-600 to-amber-400'
                                  : activeDifficulty === 'medium'
                                    ? 'bg-gradient-to-r from-amber-600 to-[#fde047]'
                                    : 'bg-gradient-to-r from-emerald-600 to-[#86efac]'
                        }`}
                        style={{ width: `${isActiveDiffCompleted ? 100 : activeDiffPct}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[10px] leading-snug text-[#a5947a]">
                      {MAP_DIFFICULTY_META[activeDifficulty].description}
                    </p>

                    {/* Manual Gift Box Reward Collection Section */}
                    <div className="mt-2 border-t border-[#c8a15a]/15 pt-2">
                      {isActiveDiffCompleted && !isActiveDiffClaimed ? (
                        <button
                          type="button"
                          onClick={() => {
                            roAudio.playUiOpen();
                            setClaimRewardModal({
                              mapId: currentMap.id,
                              difficulty: activeDifficulty,
                            });
                          }}
                          className="flex w-full items-center justify-center gap-2 rounded-md border-2 border-[#fef08a] bg-gradient-to-r from-[#a16207] via-[#ca8a04] to-[#a16207] px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_0_18px_rgba(250,204,21,0.45)] transition hover:brightness-115 active:scale-[0.98] cursor-pointer"
                        >
                          <Gift className="h-4 w-4 animate-bounce text-[#fef08a]" />
                          Abrir Caixa de Recompensa!
                        </button>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-1 text-[10px]">
                            <span className="flex items-center gap-1 font-bold uppercase tracking-wider text-[#f0c774]">
                              <Gift className="h-3 w-3 text-[#fde047]" />
                              Recompensa 1ª Conclusão
                            </span>
                            {isActiveDiffCompleted && isActiveDiffClaimed && (
                              <span className="flex items-center gap-0.5 font-bold text-emerald-300">
                                <CheckCircle2 className="h-3 w-3" />
                                Coletada
                              </span>
                            )}
                          </div>
                          <div
                            className={`mt-1.5 flex flex-wrap items-center gap-1.5 ${
                              isActiveDiffCompleted && isActiveDiffClaimed ? 'opacity-65' : ''
                            }`}
                          >
                            <span className="font-mono-num rounded border border-amber-400/35 bg-[#120e0b] px-1.5 py-0.5 text-[10px] font-bold text-[#fde68a]">
                              +{activeMasteryReward.zeny.toLocaleString()}z
                            </span>
                            {activeMasteryReward.items.map((rw) => {
                              const item = ITEMS_DB[rw.itemId];
                              if (!item) return null;
                              return (
                                <span
                                  key={`rw_${rw.itemId}`}
                                  title={item.description}
                                  className="inline-flex items-center gap-1 rounded border border-[#c8a15a]/25 bg-[#120e0b] px-1.5 py-0.5 text-[10px] text-[#f3e1be]"
                                >
                                  <img
                                    src={item.icon}
                                    alt={item.name}
                                    className="h-3.5 w-3.5 [image-rendering:pixelated]"
                                  />
                                  <span className="font-semibold">{item.name}</span>
                                  <span className="font-mono-num font-bold text-[#f0c774]">
                                    x{rw.quantity}
                                  </span>
                                </span>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Global Spendable Exploration Points */}
                  <div className="flex items-center justify-between rounded border border-[#c8a15a]/25 bg-[#19140f] px-2.5 py-1 text-[11px]">
                    <span className="text-[#cbb89a]">Pontos de Exploração (Global)</span>
                    <span className="font-mono-num font-extrabold text-[#86efac]">
                      {account.explorationPoints} pts
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* DUNGEON ENTRANCE CALLOUT CARD (e.g. Prontera Culvert F1 inside prt_fild05!) */}
            {dungeonEntrances.length > 0 && (
              <div className="rounded border-2 border-purple-400/60 bg-gradient-to-br from-[#231433] via-[#1a1026] to-[#120c1a] p-3 shadow-[0_0_16px_rgba(168,85,247,0.2)]">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-purple-200">
                  <DoorOpen className="h-4 w-4 text-purple-300" />
                  {isDungeon ? 'Andares Adjacentes da Dungeon' : 'Entrada de Dungeon neste Mapa'}
                </div>
                <div className="space-y-2">
                  {dungeonEntrances.map((dg) => {
                    const isUnlocked = account.unlockedMaps.includes(dg.id);
                    const canAfford = account.explorationPoints >= dg.explorationCost;
                    const dgStars = MAP_DIFFICULTY_ORDER.filter((d) =>
                      (account.mapCompletedDifficulties[dg.id] ?? []).includes(d)
                    ).length;
                    return (
                      <div
                        key={`dg_${dg.id}`}
                        className="flex items-center justify-between gap-2 rounded border border-purple-400/35 bg-[#120b1a]/85 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-extrabold text-purple-100">
                              {dg.name}
                            </span>
                            {dgStars > 0 && (
                              <span className="flex shrink-0 items-center gap-[1px]">
                                {Array.from({ length: dgStars }).map((_, si) => (
                                  <Star
                                    key={si}
                                    className="h-2.5 w-2.5 fill-[#fde047] text-[#fef08a]"
                                  />
                                ))}
                              </span>
                            )}
                          </div>
                          <div className="font-mono-num text-[10px] text-purple-300/80">
                            {dg.id}
                            {!isUnlocked && ` • Custo: ${dg.explorationCost} pts`}
                          </div>
                        </div>
                        {isUnlocked ? (
                          <button
                            disabled={isTraveling}
                            onClick={() => onTravelToMap(dg.id)}
                            className="flex shrink-0 items-center gap-1 rounded border border-purple-300 bg-gradient-to-b from-purple-600 to-purple-800 px-3 py-1.5 text-[11px] font-extrabold text-white transition hover:brightness-110 disabled:opacity-50 cursor-pointer"
                          >
                            {isDungeon ? 'Ir' : 'Entrar'}
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        ) : (
                          <button
                            disabled={!canAfford || isTraveling}
                            onClick={() => onUnlockMap(dg.id, dg.explorationCost)}
                            className={`flex shrink-0 items-center gap-1 rounded border px-3 py-1.5 text-[11px] font-extrabold transition ${
                              canAfford && !isTraveling
                                ? 'border-purple-300 bg-gradient-to-b from-purple-600 to-purple-800 text-white hover:brightness-110 cursor-pointer'
                                : 'border-purple-400/25 bg-[#1c1326] text-purple-300/50 cursor-not-allowed'
                            }`}
                          >
                            <Unlock className="h-3 w-3" />
                            {canAfford ? `Liberar (${dg.explorationCost} pts)` : `${dg.explorationCost} pts`}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TOWN MODE: Collapsible Town Interactive NPCs List! */}
            {isTown ? (
              <div
                data-tutorial-id="bestiary-or-npcs"
                className="rounded border border-[#c8a15a]/35 bg-[#120e0b] p-3"
              >
                <button
                  type="button"
                  onClick={() => setShowNpcs((v) => !v)}
                  className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#f0c774]">
                      NPCs de {currentMap.name}
                    </h3>
                    <span className="font-mono-num rounded bg-[#231b14] px-1.5 py-0.5 text-[10px] font-bold text-[#d5c3a4]">
                      {townNpcs.length}
                    </span>
                  </div>
                  {showNpcs ? (
                    <ChevronUp className="h-4 w-4 text-[#cbb89a]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#cbb89a]" />
                  )}
                </button>

                {showNpcs && (
                  <div className="mt-2.5 space-y-2 border-t border-[#c8a15a]/20 pt-2.5">
                    {townNpcs.map((npc) => (
                      <button
                        key={npc.id}
                        onClick={() => onOpenNpc(npc.id)}
                        className="group flex w-full items-center justify-between gap-3 rounded-md border border-[#c8a15a]/45 bg-gradient-to-r from-[#211912] to-[#17120d] p-2.5 text-left transition hover:border-[#fef08a] hover:bg-[#2b2117] cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded border border-[#c8a15a]/45 bg-[#120e0b] p-1">
                            <img
                              src={npc.spriteUrl}
                              alt={npc.name}
                              className="max-h-10 w-auto object-contain transition group-hover:scale-110 [image-rendering:pixelated]"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-[#fff5e2] group-hover:text-[#fef08a]">
                              {npc.name}
                            </div>
                            <div className="truncate text-[10px] text-[#b9a78a]">{npc.role}</div>
                          </div>
                        </div>
                        <span className="shrink-0 rounded border border-[#f0c774]/45 bg-[#2d2115] px-2.5 py-1 text-[10px] font-bold text-[#fde68a] group-hover:border-[#fef08a]">
                          Falar
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* FIELD MODE: Collapsible Monster Bestiary (Expanded by default; silhouetted until encountered!) */
              <div
                data-tutorial-id="bestiary-or-npcs"
                className="rounded border border-[#c8a15a]/35 bg-[#120e0b] p-3"
              >
                <button
                  type="button"
                  onClick={() => setShowMonsters((v) => !v)}
                  className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#f0c774]">
                      Monstros de {currentMap.id}
                    </h3>
                    <span className="font-mono-num rounded bg-[#231b14] px-1.5 py-0.5 text-[10px] font-bold text-[#d5c3a4]">
                      {currentMap.spawns.filter((s) => account.bestiary[s.mobId]?.encountered).length}/
                      {currentMap.spawns.length}
                    </span>
                  </div>
                  {showMonsters ? (
                    <ChevronUp className="h-4 w-4 text-[#cbb89a]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#cbb89a]" />
                  )}
                </button>

                {showMonsters && (
                  <div className="mt-2.5 border-t border-[#c8a15a]/20 pt-2.5">
                    <div className="mb-2 flex items-center justify-between gap-2 text-[10px] text-[#9b896e]">
                      <span>
                        Chances no modo{' '}
                        <strong className="text-[#f0c774]">
                          {MAP_DIFFICULTY_META[activeDifficulty].label}
                        </strong>
                      </span>
                      {adminMode && (
                        <span className="rounded bg-emerald-950/90 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                          Admin: Todos Revelados
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {activeSpawnWeights.map((sp) => {
                        const mob = MONSTERS_DB[sp.mobId];
                        if (!mob) return null;
                        const entry = account.bestiary[sp.mobId];
                        const naturallyUnlocked = Boolean(entry?.encountered);
                        const unlocked = naturallyUnlocked || adminMode;
                        const chanceLabel = formatSpawnPct(sp.weight, totalSpawnWeight);
                        const isBossMob = isEliteOrMvpMonster(mob);
                        const isMvpMob = mob.behavior.includes('MVP');

                        return (
                          <button
                            key={sp.mobId}
                            disabled={!unlocked}
                            onClick={() => {
                              if (!unlocked) return;
                              roAudio.playUiOpen();
                              setInspectMobId(sp.mobId);
                            }}
                            className={`group relative flex flex-col items-center rounded border p-2.5 text-center transition ${
                              unlocked
                                ? isBossMob
                                  ? 'border-red-500/80 bg-[#231011] hover:border-red-400 hover:bg-[#2d1416] cursor-pointer shadow-[0_0_12px_rgba(239,68,68,0.2)]'
                                  : !naturallyUnlocked && adminMode
                                    ? 'border-emerald-500/45 bg-[#141f19] hover:border-emerald-300 hover:bg-[#1a2b22] cursor-pointer'
                                    : 'border-[#c8a15a]/45 bg-[#1e1712] hover:border-[#f5d999] hover:bg-[#281f17] cursor-pointer'
                                : 'border-[#c8a15a]/15 bg-[#16110d] opacity-80 cursor-default'
                            }`}
                          >
                            {unlocked && isBossMob && (
                              <span className="absolute top-1.5 left-1.5 rounded bg-red-600 px-1 py-0.2 text-[8px] font-black uppercase tracking-wider text-white shadow">
                                {isMvpMob ? 'MVP' : 'ELITE'}
                              </span>
                            )}
                            {unlocked && (
                              <span className="font-mono-num absolute top-1.5 right-1.5 rounded bg-[#14100c] px-1.5 py-0.5 text-[9px] font-bold text-[#f0c774]">
                                {chanceLabel}
                              </span>
                            )}

                            <div className="relative flex h-14 w-14 items-center justify-center">
                              <MonsterSpritePreview
                                mobId={mob.id}
                                silhouette={!unlocked}
                                animated={unlocked}
                                size={56}
                              />
                              {!unlocked && (
                                <span className="absolute inset-0 flex items-center justify-center text-lg font-extrabold text-[#c8a15a]/60">
                                  ?
                                </span>
                              )}
                            </div>

                            <div
                              className={`mt-1 text-xs ${
                                unlocked && isBossMob
                                  ? 'font-black text-[#ff2d2d] drop-shadow-[0_0_6px_rgba(255,36,36,0.55)]'
                                  : 'font-bold text-[#fff4de]'
                              }`}
                            >
                              {unlocked ? mob.name : '???'}
                            </div>

                            {unlocked ? (
                              <div className="font-mono-num text-[10px] text-[#b9a78a]">
                                Lv {mob.level} • HP {mob.hp} • {entry?.defeatedCount ?? 0}x
                              </div>
                            ) : (
                              <div className="text-[10px] text-[#786853]">Não encontrado</div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
            </div>

            {/* Collapsible Exploration Shop & Adjacent Maps Travel (Expanded by default!) */}
            <div className={`${mobileTab === 'shop' ? 'block' : 'hidden'} lg:block`}>
            <div
              data-tutorial-id="exploration-shop"
              className="rounded border border-[#c8a15a]/35 bg-[#120e0b] p-3"
            >
              <button
                type="button"
                onClick={() => setShowShop((v) => !v)}
                className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#f5d999]">
                  <ShoppingBag className="h-3.5 w-3.5 text-[#f0c774]" />
                  Loja de Exploração & Viagem
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-num rounded bg-[#261d14] px-2 py-0.5 text-[10px] font-extrabold text-[#86efac]">
                    {account.explorationPoints} pts
                  </span>
                  {showShop ? (
                    <ChevronUp className="h-4 w-4 text-[#cbb89a]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#cbb89a]" />
                  )}
                </div>
              </button>

              {showShop && (
                <div className="mt-2.5 space-y-2 border-t border-[#c8a15a]/20 pt-2.5">
                {/* Party Slot Unlock Shop Item */}
                {account.unlockedPartySlots < MAX_PARTY_SLOTS ? (
                  (() => {
                    const nextSlot = account.unlockedPartySlots + 1;
                    const cost = adminMode ? 0 : (PARTY_SLOT_UNLOCK_COSTS[nextSlot] ?? 100);
                    const canBuy = adminMode || account.explorationPoints >= cost;
                    return (
                      <div className="flex items-center justify-between gap-2 rounded border border-[#f0c774]/40 bg-gradient-to-r from-[#241b12] to-[#19130d] px-2.5 py-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#f0c774]/45 bg-[#2e2214]">
                            <Users className="h-3.5 w-3.5 text-[#fef08a]" />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-[11px] font-extrabold text-[#fff4de]">
                              Slot #{nextSlot} da Equipe
                            </div>
                            <div className="font-mono-num text-[10px] text-[#cbb89a]">
                              {account.unlockedPartySlots}/{MAX_PARTY_SLOTS} liberados •{' '}
                              {adminMode ? (
                                <span className="font-bold text-emerald-300">Grátis (Admin)</span>
                              ) : (
                                <span className="font-bold text-[#fef08a]">{cost} pts</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <button
                          disabled={!canBuy}
                          onClick={onUnlockPartySlot}
                          className={`flex shrink-0 items-center gap-1 rounded border px-2.5 py-1 text-[10px] font-extrabold transition ${
                            canBuy
                              ? 'border-[#fef08a] bg-gradient-to-b from-[#b9822d] to-[#865817] text-[#fff8e7] hover:brightness-110 cursor-pointer'
                              : 'border-[#c8a15a]/25 bg-[#1a140f] text-[#7c6d58] cursor-not-allowed'
                          }`}
                        >
                          <Unlock className="h-3 w-3" />
                          {adminMode ? 'Liberar (Grátis)' : canBuy ? 'Liberar' : `${cost} pts`}
                        </button>
                      </div>
                    );
                  })()
                ) : (
                  <div className="flex items-center justify-between rounded border border-emerald-500/35 bg-emerald-950/30 px-2.5 py-1.5 text-[10px] font-bold text-emerald-300">
                    <span className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      Slots da Equipe (4/4)
                    </span>
                    <span>Máximo Liberado ✓</span>
                  </div>
                )}

                {/* Adjacent Maps (Prontera is unlockable/travelable; others stay locked!) */}
                <div className="pt-1">
                  <div className="mb-1.5 text-[9px] font-bold uppercase tracking-wider text-[#97856b]">
                    Mapas Adjacentes
                  </div>
                  <div className="space-y-1.5">
                    {currentMap.adjacentMaps.map((adj) => {
                      const adjMap = MAPS_DB[adj.id];
                      const isImplemented = Boolean(adjMap);
                      const isAdjTown = Boolean(adjMap?.isTown || WORLD_MAP_LOCKED_TILES[adj.id]?.isTown);
                      const isAdjDungeon = Boolean(adjMap?.isDungeon);
                      const isUnlocked = account.unlockedMaps.includes(adj.id);
                      const canAfford = account.explorationPoints >= adj.explorationCost;

                      return (
                        <div
                          key={adj.id}
                          className={`flex items-center justify-between gap-2 rounded border px-2.5 py-1.5 ${
                            isAdjDungeon
                              ? 'border-purple-400/50 bg-[#1e122b]'
                              : isAdjTown && isUnlocked
                                ? 'border-sky-400/50 bg-[#101c29]'
                                : isUnlocked
                                  ? 'border-emerald-500/40 bg-[#142018]'
                                  : isImplemented
                                    ? 'border-[#f0c774]/40 bg-[#1f1710]'
                                    : 'border-[#c8a15a]/20 bg-[#17120d] opacity-80'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {isAdjDungeon ? (
                              <DoorOpen className="h-3.5 w-3.5 shrink-0 text-purple-300" />
                            ) : isAdjTown ? (
                              <Building2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                            ) : (
                              <MapPin
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  isUnlocked
                                    ? 'text-emerald-400'
                                    : isImplemented
                                      ? 'text-[#f0c774]'
                                      : 'text-[#9b896e]'
                                }`}
                              />
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate text-[11px] font-bold text-[#fff4de]">
                                  {adj.name}
                                </span>
                                {(() => {
                                  const adjCompleted = account.mapCompletedDifficulties[adj.id] ?? [];
                                  const adjStdStars = MAP_DIFFICULTY_ORDER.filter((d) =>
                                    adjCompleted.includes(d)
                                  ).length;
                                  const adjInfCount = INFERNO_DIFFICULTY_ORDER.filter((d) =>
                                    adjCompleted.includes(d)
                                  ).length;
                                  if (adjStdStars === 0 && adjInfCount === 0) return null;
                                  return (
                                    <span className="flex shrink-0 items-center gap-[1px]">
                                      {Array.from({ length: adjStdStars }).map((_, si) => (
                                        <Star
                                          key={si}
                                          className="h-2.5 w-2.5 fill-[#fde047] text-[#fef08a]"
                                        />
                                      ))}
                                      {adjInfCount > 0 && (
                                        <span
                                          title={`Inferno Fase ${adjInfCount} Concluída`}
                                          className="inline-flex items-center"
                                        >
                                          {Array.from({ length: adjInfCount }).map((_, fi) => (
                                            <Flame
                                              key={fi}
                                              className="ml-0.5 h-2.5 w-2.5 fill-rose-500 text-amber-300"
                                            />
                                          ))}
                                        </span>
                                      )}
                                    </span>
                                  );
                                })()}
                                {isAdjDungeon && (
                                  <span className="shrink-0 rounded bg-purple-900/80 px-1 py-0.2 text-[8.5px] font-extrabold uppercase text-purple-200">
                                    Dungeon
                                  </span>
                                )}
                                {isAdjTown && (
                                  <span className="shrink-0 rounded bg-sky-900/80 px-1 py-0.2 text-[8.5px] font-extrabold uppercase text-sky-200">
                                    Cidade
                                  </span>
                                )}
                              </div>
                              <div className="font-mono-num text-[9px] text-[#8f7e65]">
                                {adj.id}
                                {!isUnlocked && (
                                  <>
                                    {' '}
                                    • Custo:{' '}
                                    <span className="font-bold text-[#f0c774]">
                                      {adj.explorationCost} pts
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {isUnlocked ? (
                            <button
                              disabled={isTraveling}
                              onClick={() => onTravelToMap(adj.id)}
                              className={`flex shrink-0 items-center gap-1 rounded border px-2.5 py-1 text-[10px] font-extrabold transition disabled:opacity-50 cursor-pointer ${
                                isAdjDungeon
                                  ? 'border-purple-300/80 bg-purple-800/85 text-purple-50 hover:bg-purple-700'
                                  : isAdjTown
                                    ? 'border-sky-400/75 bg-sky-900/85 text-sky-100 hover:bg-sky-800'
                                    : 'border-emerald-400/70 bg-emerald-900/80 text-emerald-100 hover:bg-emerald-800'
                              }`}
                            >
                              {isTraveling
                                ? 'Viajando...'
                                : isAdjDungeon
                                  ? 'Entrar'
                                  : isDungeon && adj.id === currentMap.parentMapId
                                    ? 'Sair'
                                    : 'Viajar'}
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          ) : isImplemented ? (
                            <button
                              disabled={!canAfford || isTraveling}
                              onClick={() => onUnlockMap(adj.id, adj.explorationCost)}
                              className={`flex shrink-0 items-center gap-1 rounded border px-2.5 py-1 text-[10px] font-extrabold transition ${
                                canAfford && !isTraveling
                                  ? isAdjDungeon
                                    ? 'border-purple-300 bg-gradient-to-b from-purple-600 to-purple-800 text-white hover:brightness-110 cursor-pointer'
                                    : 'border-[#fef08a] bg-gradient-to-b from-[#b9822d] to-[#865817] text-[#fff8e7] hover:brightness-110 cursor-pointer'
                                  : 'border-[#c8a15a]/25 bg-[#1a140f] text-[#7c6d58] cursor-not-allowed'
                              }`}
                            >
                              <Unlock className="h-3 w-3" />
                              {canAfford ? `Liberar (${adj.explorationCost} pts)` : `${adj.explorationCost} pts`}
                            </button>
                          ) : (
                            <span
                              title="Disponível em breve!"
                              className="flex shrink-0 items-center gap-1 rounded border border-[#c8a15a]/20 bg-[#120e0b] px-2 py-1 text-[9px] font-bold text-[#8a7961]"
                            >
                              <Lock className="h-2.5 w-2.5" />
                              Em breve
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              )}
            </div>
            </div>
          </div>
        </aside>
      </div>

      {/* ==================== BOTTOM CLASSIC RO ACTION BAR (ICON-FIRST THUMB DOCK ON MOBILE) ==================== */}
      <footer className="z-20 flex shrink-0 items-center justify-between gap-1 overflow-x-auto border-t border-[#c8a15a]/45 bg-[#16110d] px-1.5 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] sm:gap-1.5 sm:px-2 lg:flex-wrap lg:gap-2 lg:overflow-x-visible lg:px-4 lg:py-2">
        <div
          data-tutorial-id="footer-actions"
          className="flex shrink-0 items-center gap-1 sm:gap-1.5 lg:flex-wrap lg:gap-2"
        >
          <button
            onClick={() => onOpenWindow('party')}
            aria-label={`Equipe (${partyMembers.length}/${account.unlockedPartySlots})`}
            title={`Equipe (${partyMembers.length}/${account.unlockedPartySlots})`}
            className="relative flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1 rounded border border-[#c8a15a]/45 bg-[#241c14] px-2 py-1.5 text-xs font-bold whitespace-nowrap text-[#f4e4c6] transition hover:border-[#f5d999] hover:bg-[#31261b] cursor-pointer sm:min-h-[38px] sm:gap-1.5 sm:px-2.5 lg:px-3.5 lg:py-2"
          >
            <Users className="h-4 w-4 text-emerald-400 sm:h-3.5 sm:w-3.5" />
            <span className="hidden sm:inline">Equipe</span>
            <span className="font-mono-num rounded bg-[#14100c] px-1 py-0.2 text-[9.5px] font-extrabold text-[#f0c774] sm:ml-0.5 sm:px-1.5 sm:text-[10px]">
              {partyMembers.length}/{account.unlockedPartySlots}
            </span>
          </button>

          <button
            onClick={() => onOpenWindow('status')}
            aria-label="Atributos"
            title="Atributos do Personagem"
            className="relative flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1 rounded border border-[#c8a15a]/45 bg-[#241c14] px-2 py-1.5 text-xs font-bold whitespace-nowrap text-[#f4e4c6] transition hover:border-[#f5d999] hover:bg-[#31261b] cursor-pointer sm:min-h-[38px] sm:gap-1.5 sm:px-2.5 lg:px-3.5 lg:py-2"
          >
            <Swords className="h-4 w-4 text-[#f0c774] sm:h-3.5 sm:w-3.5" />
            <span className="hidden sm:inline">Atributos</span>
            {selectedCanSpendStats && (
              <span className="font-mono-num rounded bg-amber-500 px-1 py-0.2 text-[9.5px] font-extrabold text-[#1a1208] sm:ml-1 sm:px-1.5 sm:text-[10px]">
                +{selectedChar.statPoints}
              </span>
            )}
            {anyPartyStatPts && (
              <span
                title="Pontos de Atributo disponíveis para distribuir!"
                className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5 items-center justify-center"
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-[#16110d]" />
              </span>
            )}
          </button>

          <button
            onClick={() => onOpenWindow('skills')}
            aria-label="Habilidades"
            title="Árvore de Habilidades"
            className="relative flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1 rounded border border-[#c8a15a]/45 bg-[#241c14] px-2 py-1.5 text-xs font-bold whitespace-nowrap text-[#f4e4c6] transition hover:border-[#f5d999] hover:bg-[#31261b] cursor-pointer sm:min-h-[38px] sm:gap-1.5 sm:px-2.5 lg:px-3.5 lg:py-2"
          >
            <BookOpen className="h-4 w-4 text-[#7dd3fc] sm:h-3.5 sm:w-3.5" />
            <span className="hidden sm:inline">Habilidades</span>
            {selectedCanSpendSkills && (
              <span className="font-mono-num rounded bg-sky-400 px-1 py-0.2 text-[9.5px] font-extrabold text-[#0c1a2a] sm:ml-1 sm:px-1.5 sm:text-[10px]">
                +{selectedChar.skillPoints}
              </span>
            )}
            {anyPartySkillPts && (
              <span
                title="Pontos de Habilidade disponíveis para distribuir!"
                className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5 items-center justify-center"
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-[#16110d]" />
              </span>
            )}
          </button>

          <button
            onClick={() => onOpenWindow('equipment')}
            aria-label="Equipamentos"
            title="Equipamentos"
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 rounded border border-[#c8a15a]/45 bg-[#241c14] px-2 py-1.5 text-xs font-bold whitespace-nowrap text-[#f4e4c6] transition hover:border-[#f5d999] hover:bg-[#31261b] cursor-pointer sm:min-h-[38px] sm:px-2.5 lg:px-3.5 lg:py-2"
          >
            <Shield className="h-4 w-4 text-[#cbd5e1] sm:h-3.5 sm:w-3.5" />
            <span className="hidden sm:inline">Equipamentos</span>
          </button>

          <button
            onClick={() => onOpenWindow('inventory')}
            aria-label={`Inventário (${weightPct}% peso)`}
            title={`Inventário (${weightPct}% peso)`}
            className={`relative flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1 rounded border px-2 py-1.5 text-xs font-bold whitespace-nowrap transition cursor-pointer sm:min-h-[38px] sm:gap-1.5 sm:px-2.5 lg:px-3.5 lg:py-2 ${
              isInventoryFull
                ? 'border-red-400/75 bg-[#2d1414] text-red-100 hover:border-red-300'
                : 'border-[#c8a15a]/45 bg-[#241c14] text-[#f4e4c6] hover:border-[#f5d999] hover:bg-[#31261b]'
            }`}
          >
            <Backpack className={`h-4 w-4 sm:h-3.5 sm:w-3.5 ${isInventoryFull ? 'text-red-400' : 'text-[#4ade80]'}`} />
            <span className="hidden sm:inline">Inventário</span>
            <span
              className={`font-mono-num rounded px-1 py-0.2 text-[9.5px] font-bold sm:ml-0.5 sm:px-1.5 sm:text-[10px] ${
                isInventoryFull
                  ? 'bg-red-600 text-white'
                  : weightPct >= 50
                    ? 'bg-amber-900/70 text-amber-200'
                    : 'bg-[#14100c] text-[#cbb89a]'
              }`}
            >
              {weightPct}%
            </span>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 lg:gap-2">
          <button
            onClick={onBackToCharSelect}
            aria-label="Personagens"
            title="Seleção de Personagens"
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 rounded border border-[#c8a15a]/30 bg-[#1b1510] px-2 py-1.5 text-xs font-semibold whitespace-nowrap text-[#cbb89a] transition hover:border-[#f0c774] hover:text-white cursor-pointer sm:min-h-[38px] sm:px-2.5 lg:px-3 lg:py-2"
          >
            <Users className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
            <span className="hidden sm:inline">Personagens</span>
          </button>

          <button
            onClick={onOpenPvpPoc}
            aria-label="Arena PvP"
            title="Arena PvP (PoC)"
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 rounded border border-[#c8a15a]/30 bg-[#1b1510] px-2 py-1.5 text-xs font-semibold whitespace-nowrap text-[#f0c774] transition hover:border-[#f5d999] cursor-pointer sm:min-h-[38px] sm:px-2.5 lg:px-3 lg:py-2"
          >
            <Swords className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
            <span className="hidden sm:inline">Arena PvP (PoC)</span>
          </button>

          <button
            type="button"
            data-tutorial-id="tutorial-trigger"
            onClick={onOpenTutorial}
            aria-label="Tutorial"
            title="Abrir tutorial interativo de como jogar"
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 rounded border border-[#d4ae64]/65 bg-gradient-to-b from-[#2b2116] to-[#1c150e] px-2 py-1.5 text-xs font-bold whitespace-nowrap text-[#fef08a] transition hover:border-[#fef08a] hover:brightness-110 cursor-pointer sm:min-h-[38px] sm:px-2.5 lg:px-3 lg:py-2"
          >
            <HelpCircle className="h-4 w-4 text-[#fde047] sm:h-3.5 sm:w-3.5" />
            <span className="hidden sm:inline">Tutorial</span>
          </button>
        </div>
      </footer>

      {/* ==================== MONSTER INFO MODAL (WITH MAP SPAWN PROBABILITY!) ==================== */}
      {inspectedMob && inspectedEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2 sm:p-4"
          onClick={() => setInspectMobId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-lg border-2 border-[#c8a15a]/80 bg-[#1a1511] shadow-2xl sm:max-h-[86vh]"
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between border-b px-5 py-3 ${
                isEliteOrMvpMonster(inspectedMob)
                  ? 'border-red-500/55 bg-gradient-to-r from-[#341114] to-[#1d0c0e]'
                  : 'border-[#c8a15a]/40 bg-gradient-to-r from-[#2e2318] to-[#1f1710]'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3
                    className={`font-display text-lg font-extrabold ${
                      isEliteOrMvpMonster(inspectedMob)
                        ? 'text-[#ff2d2d] drop-shadow-[0_0_8px_rgba(255,36,36,0.6)]'
                        : 'text-[#fff4de]'
                    }`}
                  >
                    {inspectedMob.name}
                  </h3>
                  {isEliteOrMvpMonster(inspectedMob) && (
                    <span className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow">
                      {inspectedMob.behavior.includes('MVP') ? 'MVP' : 'ELITE / MINI-BOSS'}
                    </span>
                  )}
                </div>
                <div className="font-mono-num text-[11px] text-[#bfa986]">
                  ID {inspectedMob.id} • {inspectedMob.element.toUpperCase()} {inspectedMob.elementLevel} •{' '}
                  {inspectedMob.race} • {inspectedMob.size}
                </div>
              </div>
              <button
                onClick={() => {
                  roAudio.playUiClose();
                  setInspectMobId(null);
                }}
                className="rounded border border-[#c8a15a]/40 bg-[#251c14] p-1 text-[#e2cfa9] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              {/* Top: Sprite + Core Stats + Map Spawn Probability */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="flex flex-col items-center justify-center rounded border border-[#c8a15a]/30 bg-[#130f0c] p-3 sm:col-span-4">
                  <MonsterSpritePreview mobId={inspectedMob.id} size={82} animated />
                  <div className="mt-2 w-full rounded bg-emerald-600 py-0.5 text-center font-mono-num text-xs font-extrabold text-white">
                    HP {inspectedMob.hp}
                  </div>
                  <div className="mt-1.5 text-[11px] text-[#a79579]">
                    Derrotados: <strong className="text-white">{inspectedEntry.defeatedCount}</strong>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 rounded border border-[#c8a15a]/25 bg-[#130f0c] p-3.5 text-xs sm:col-span-8">
                  <div className="flex justify-between border-b border-[#c8a15a]/15 pb-1">
                    <span className="text-[#9e8c70]">Level</span>
                    <span className="font-mono-num font-bold text-white">{inspectedMob.level}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#c8a15a]/15 pb-1">
                    <span className="text-[#9e8c70]">
                      Chance ({MAP_DIFFICULTY_META[activeDifficulty].label})
                    </span>
                    <span className="font-mono-num font-extrabold text-emerald-400">
                      {inspectedSpawnLabel}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#c8a15a]/15 pb-1">
                    <span className="text-[#9e8c70]">ATK</span>
                    <span className="font-mono-num font-bold text-white">
                      {inspectedMob.atkMin} ~ {inspectedMob.atkMax}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#c8a15a]/15 pb-1">
                    <span className="text-[#9e8c70]">DEF / MDEF</span>
                    <span className="font-mono-num font-bold text-white">
                      {inspectedMob.def} / {inspectedMob.mdef}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#c8a15a]/15 pb-1">
                    <span className="text-[#9e8c70]">EXP ({expRate}x)</span>
                    <span className="font-mono-num font-bold text-[#fde68a]">
                      {Math.round(inspectedMob.baseExp * expRate)} Base /{' '}
                      {Math.round(inspectedMob.jobExp * expRate)} Job
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#c8a15a]/15 pb-1">
                    <span className="text-[#9e8c70]">100% HIT Req</span>
                    <span className="font-mono-num font-bold text-white">
                      {inspectedMob.level + inspectedMob.stats.agi + 20}
                    </span>
                  </div>
                  <div className="col-span-2 flex justify-between border-b border-[#c8a15a]/15 pb-1">
                    <span className="text-[#9e8c70]">95% FLEE Req</span>
                    <span className="font-mono-num font-bold text-white">
                      {inspectedMob.level + inspectedMob.stats.dex + 75}
                    </span>
                  </div>
                  <div className="col-span-2 pt-1 text-[11px] text-[#c7b597]">
                    AI: <span className="text-[#f0c774]">{inspectedMob.behavior.join(', ')}</span> •{' '}
                    STR {inspectedMob.stats.str} AGI {inspectedMob.stats.agi} VIT{' '}
                    {inspectedMob.stats.vit} INT {inspectedMob.stats.int} DEX{' '}
                    {inspectedMob.stats.dex} LUK {inspectedMob.stats.luk}
                  </div>
                </div>
              </div>

              {/* Elemental Damage Table */}
              <div>
                <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#d6be93]">
                  Tabela Elemental ({inspectedMob.element.toUpperCase()} {inspectedMob.elementLevel})
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-center text-[11px] sm:grid-cols-5">
                  {ELEMENTS_ORDER.map((el) => {
                    const pct = Math.round(
                      getPreRenewalElementMult(el.id, inspectedMob.element, inspectedMob.elementLevel) *
                        100
                    );
                    const color =
                      pct > 100
                        ? 'text-emerald-400 font-extrabold'
                        : pct < 100
                          ? 'text-red-400 font-bold'
                          : 'text-[#d5c4a7]';
                    return (
                      <div
                        key={el.id}
                        className="rounded border border-[#c8a15a]/20 bg-[#130f0c] px-2 py-1.5"
                      >
                        <div className="text-[10px] text-[#9b896f]">{el.label}</div>
                        <div className={`font-mono-num ${color}`}>{pct}%</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Drops Table (Uses live effective dropRate; all revealed when Admin Mode is ON!) */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#d6be93]">
                    Drops (Rate {dropRate}x Ativo)
                  </span>
                  <span className="text-[10px] text-[#97856b]">
                    {adminMode
                      ? `${inspectedMob.drops.length}/${inspectedMob.drops.length} revelados (Admin)`
                      : `${inspectedEntry.discoveredDrops.length}/${inspectedMob.drops.length} revelados`}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {[...inspectedMob.drops]
                    .sort((a, b) => {
                      if (b.baseRate !== a.baseRate) return b.baseRate - a.baseRate;
                      return (ITEMS_DB[a.itemId]?.name ?? '').localeCompare(
                        ITEMS_DB[b.itemId]?.name ?? ''
                      );
                    })
                    .map((d) => {
                      const item = ITEMS_DB[d.itemId];
                      const revealed = adminMode || inspectedEntry.discoveredDrops.includes(d.itemId);
                      const effectiveRate = Math.min(100, d.baseRate * dropRate);
                      const surfaceCls =
                        revealed && item
                          ? getItemCategoryStaticSurfaceClass(item.category)
                          : 'border-[#c8a15a]/25 bg-[#130f0c]';
                      const nameCls =
                        revealed && item
                          ? getItemCategoryNameClass(item.category)
                          : 'text-[#fff4de]';

                      return (
                        <div
                          key={d.itemId}
                          className={`flex items-center justify-between rounded border px-3 py-2 ${surfaceCls}`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {revealed && item ? (
                              <img
                                src={item.icon}
                                alt={item.name}
                                className="h-5 w-5 shrink-0 [image-rendering:pixelated]"
                              />
                            ) : (
                              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#221b14] text-[10px] font-bold text-[#7c6c56]">
                                ?
                              </div>
                            )}
                            <span className={`truncate text-xs font-bold ${nameCls}`}>
                              {revealed && item ? item.name : 'Item Desconhecido'}
                            </span>
                          </div>
                          <span className="font-mono-num ml-2 shrink-0 text-[11px] font-semibold text-[#f0c774]">
                            {effectiveRate < 1 ? effectiveRate.toFixed(2) : effectiveRate.toFixed(1)}%
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== QUICK ASPD POTIONS MODAL (CONCENTRATION / AWAKENING / BERSERK) ==================== */}
      {showAspdPotionsModal && (() => {
        const targetChar = selectedChar;
        const targetIsDead = Boolean(targetChar.deadUntil && targetChar.deadUntil > now);
        const targetActivePot = getActiveAspdPotion(targetChar, now);
        const targetBaseStats = computeRpgDerivedStats(targetChar, { aspdPotionPct: 0 });
        const targetCurStats = computeRpgDerivedStats(targetChar);
        const alivePartyCount = partyMembers.filter(
          (m) => !(m.deadUntil && m.deadUntil > now)
        ).length;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-2 sm:p-4"
            onClick={() => {
              roAudio.playUiClose();
              setShowAspdPotionsModal(false);
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-lg border-2 border-[#c8a15a]/85 bg-[#1a1511] shadow-[0_24px_64px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-center justify-between border-b border-[#c8a15a]/45 bg-gradient-to-r from-[#2e2318] via-[#403020] to-[#2e2318] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-[#fde047]" />
                  <h3 className="font-display text-sm font-bold tracking-widest text-[#f8ead0]">
                    POÇÕES DE VELOCIDADE DE ATAQUE (ASPD)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    roAudio.playUiClose();
                    setShowAspdPotionsModal(false);
                  }}
                  title="Fechar (ESC)"
                  className="rounded border border-[#c8a15a]/40 bg-[#241b13] p-1 text-[#e2cfa9] transition hover:border-[#f5d999] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 p-5">
                {/* Party Target Selector */}
                <div>
                  <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#b9a78a]">
                    Personagem Alvo (clique para alternar)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {partyMembers.map((m) => {
                      const active = m.id === targetChar.id;
                      const mPot = getActiveAspdPotion(m, now);
                      const mStats = computeRpgDerivedStats(m);
                      const mDead = Boolean(m.deadUntil && m.deadUntil > now);
                      return (
                        <button
                          key={`pot_target_${m.id}`}
                          type="button"
                          onClick={() => onSwitchChar(m.id)}
                          className={`flex items-center gap-2 rounded border px-3 py-1.5 text-xs transition cursor-pointer ${
                            active
                              ? 'border-[#fef08a] bg-[#36281a] text-[#fff6e5] shadow-[0_0_10px_rgba(254,240,138,0.18)]'
                              : 'border-[#c8a15a]/30 bg-[#15110d] text-[#cbb89a] hover:border-[#c8a15a]/65'
                          } ${mDead ? 'opacity-55' : ''}`}
                        >
                          <span className="font-extrabold">{m.name}</span>
                          <span className="font-mono-num text-[10px] text-emerald-300">
                            ASPD {mStats.aspd}
                          </span>
                          {mPot && (
                            <span className="font-mono-num rounded bg-amber-950/90 px-1.5 py-0.2 text-[9.5px] font-bold text-[#fde047]">
                              +{mPot.bonusPct}% ({formatBuffRemaining(mPot.expiresAt, now)})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Char Active Buff Summary */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#c8a15a]/30 bg-[#130f0c] px-3.5 py-2.5 text-xs">
                  <div>
                    <span className="text-[#a79579]">ASPD Atual de </span>
                    <strong className="text-[#fff4de]">{targetChar.name}</strong>:{' '}
                    <span className="font-mono-num font-extrabold text-[#86efac]">
                      {targetCurStats.aspd}
                    </span>
                    {targetActivePot && (
                      <span className="ml-2 text-[11px] text-[#fde68a]">
                        (Base {targetBaseStats.aspd} + {targetActivePot.name} •{' '}
                        {formatBuffRemaining(targetActivePot.expiresAt, now)})
                      </span>
                    )}
                  </div>
                  <span className="text-[10.5px] text-[#9b896e]">
                    Não acumula entre si • Duração: 30 min
                  </span>
                </div>

                {/* 3 Classic RO ASPD Potions */}
                <div className="space-y-2.5">
                  {ASPD_POTION_IDS.map((potId) => {
                    const pot = ITEMS_DB[potId];
                    if (!pot || !pot.aspdBonusPct) return null;
                    const qty = account.inventory.find((e) => e.itemId === potId)?.quantity ?? 0;
                    const previewStats = computeRpgDerivedStats(targetChar, {
                      aspdPotionPct: pot.aspdBonusPct,
                    });
                    const isSameActive = targetActivePot?.itemId === potId;
                    const deltaFromBase = previewStats.aspd - targetBaseStats.aspd;

                    return (
                      <div
                        key={`aspd_pot_${potId}`}
                        className={`flex flex-wrap items-center justify-between gap-3 rounded-md border p-3 transition ${
                          isSameActive
                            ? 'border-amber-400/75 bg-gradient-to-r from-[#2c2112] to-[#1a140d]'
                            : qty > 0
                              ? 'border-[#c8a15a]/40 bg-[#15110d]'
                              : 'border-[#c8a15a]/20 bg-[#120e0b] opacity-75'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded border border-[#c8a15a]/40 bg-[#1d1610]">
                            <img
                              src={pot.icon}
                              alt={pot.name}
                              className="h-7 w-7 [image-rendering:pixelated]"
                            />
                            <span
                              className={`font-mono-num absolute -right-1.5 -bottom-1.5 rounded px-1 text-[10px] font-extrabold ${
                                qty > 0
                                  ? 'bg-[#0e0b09] text-[#fde68a]'
                                  : 'bg-red-950/90 text-red-300'
                              }`}
                            >
                              x{qty}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-extrabold text-[#fff4de]">
                                {pot.name}
                              </span>
                              <span className="font-mono-num rounded bg-amber-950/85 px-1.5 py-0.5 text-[10px] font-extrabold text-[#fde047]">
                                +{pot.aspdBonusPct}% ASPD • 30 min
                              </span>
                              {isSameActive && (
                                <span className="rounded bg-emerald-950/85 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-300">
                                  Ativo
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 font-mono-num text-[11px] text-[#cbb89a]">
                              {targetChar.name}: ASPD {targetBaseStats.aspd} →{' '}
                              <strong className="text-[#86efac]">{previewStats.aspd}</strong>
                              {deltaFromBase > 0 && (
                                <span className="text-emerald-300"> (+{deltaFromBase})</span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            disabled={qty <= 0 || targetIsDead}
                            onClick={() => onUseItem(targetChar.id, pot.id)}
                            className="rounded border border-emerald-400/75 bg-emerald-800 px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                          >
                            {isSameActive ? `Renovar (${targetChar.name})` : `Ativar (${targetChar.name})`}
                          </button>
                          {partyMembers.length > 1 && (
                            <button
                              type="button"
                              disabled={qty <= 0 || alivePartyCount <= 0}
                              onClick={() => onUseItemOnParty(pot.id)}
                              title={`Consome até ${Math.min(qty, alivePartyCount)} poção(ões) para ativar na equipe inteira`}
                              className="rounded border border-[#f5d999]/75 bg-gradient-to-b from-[#b9822d] to-[#865817] px-3 py-1.5 text-xs font-extrabold text-[#fff8e7] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                            >
                              Equipe ({Math.min(qty, alivePartyCount)})
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c8a15a]/25 pt-2.5 text-[11px] text-[#9b896e]">
                  <span>
                    Compre Concentration e Awakening no <strong className="text-[#e6d5b8]">Tool Dealer</strong> de Prontera, e Berserk Potion em <strong className="text-[#e6d5b8]">Izlude</strong>.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      roAudio.playUiClose();
                      setShowAspdPotionsModal(false);
                    }}
                    className="rounded border border-[#c8a15a]/40 bg-[#241b13] px-3 py-1 text-xs font-bold text-[#e2cfa9] hover:text-white cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================== CELEBRATORY MANUAL MASTERY REWARD CLAIM MODAL ==================== */}
      {claimRewardModal && (() => {
        const modalMap = MAPS_DB[claimRewardModal.mapId];
        if (!modalMap) return null;
        const diffMeta = MAP_DIFFICULTY_META[claimRewardModal.difficulty];
        const reward = getMapMasteryReward(claimRewardModal.mapId, claimRewardModal.difficulty);
        const alreadyClaimed = (account.mapClaimedMasteryRewards[claimRewardModal.mapId] ?? []).includes(
          claimRewardModal.difficulty
        );
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            onClick={() => {
              roAudio.playUiClose();
              setClaimRewardModal(null);
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-xl border-2 border-[#fde047] bg-[#1a140d] shadow-[0_0_50px_rgba(250,204,21,0.35)]"
            >
              <div className="relative border-b border-[#fde047]/40 bg-gradient-to-r from-[#3a290b] via-[#5c4110] to-[#3a290b] px-5 py-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    roAudio.playUiClose();
                    setClaimRewardModal(null);
                  }}
                  className="absolute top-3 right-3 rounded border border-[#f5d999]/40 bg-[#23190c] p-1 text-[#f0d8a8] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#fef08a] bg-gradient-to-b from-amber-500 to-amber-800 shadow-[0_0_24px_rgba(250,204,21,0.65)]">
                  <Gift className="h-7 w-7 animate-bounce text-white" />
                </div>
                <div className="mt-2.5 flex items-center justify-center gap-1.5">
                  <Star className="h-4 w-4 fill-[#fde047] text-[#fef08a]" />
                  <h3 className="font-display text-base font-extrabold tracking-widest text-[#fef08a]">
                    RECOMPENSA DE MAESTRIA
                  </h3>
                  <Star className="h-4 w-4 fill-[#fde047] text-[#fef08a]" />
                </div>
                <p className="mt-1 text-xs font-semibold text-[#f3dfb6]">
                  {modalMap.name} ({modalMap.id}) — Modo{' '}
                  <strong className="text-[#fef08a]">{diffMeta.label}</strong>
                </p>
              </div>

              <div className="space-y-4 p-5">
                <p className="text-center text-xs text-[#cbb89a]">
                  {isInfernoDifficulty(claimRewardModal.difficulty)
                    ? 'Parabéns por sobreviver à horda de 30 monstros do Modo Inferno! Reivindique seus prêmios exclusivos abaixo:'
                    : 'Parabéns por concluir 100% da exploração neste modo! Reivindique seus prêmios abaixo:'}
                </p>

                {/* Zeny Box */}
                <div className="flex items-center justify-between rounded-md border border-amber-400/50 bg-[#241b0f] px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <Coins className="h-5 w-5 text-[#fde047]" />
                    <span className="text-xs font-bold text-[#f3e1be]">Zeny de Conquista</span>
                  </div>
                  <span className="font-mono-num text-base font-extrabold text-[#fef08a]">
                    +{reward.zeny.toLocaleString()} z
                  </span>
                </div>

                {/* Reward Items */}
                <div className="space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#b9a78a]">
                    Itens da Caixa ({reward.items.length})
                  </div>
                  {reward.items.map((rw) => {
                    const item = ITEMS_DB[rw.itemId];
                    if (!item) return null;
                    return (
                      <div
                        key={`claim_rw_${rw.itemId}`}
                        className="flex items-center justify-between gap-3 rounded-md border border-[#c8a15a]/40 bg-[#14100b] px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#f0c774]/45 bg-[#221a11]">
                            <img
                              src={item.icon}
                              alt={item.name}
                              className="h-6 w-6 [image-rendering:pixelated]"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-extrabold text-[#fff4de]">
                              {item.name}
                            </div>
                            <div className="truncate text-[10px] text-[#a5947a]">
                              {item.description}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-num shrink-0 rounded bg-amber-950/80 px-2 py-0.5 text-xs font-extrabold text-[#fef08a]">
                          x{rw.quantity}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={alreadyClaimed}
                  onClick={() => {
                    onClaimMasteryReward(claimRewardModal.mapId, claimRewardModal.difficulty);
                    setClaimRewardModal(null);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-md border-2 border-[#fef08a] bg-gradient-to-b from-amber-500 to-amber-700 py-3 text-xs font-extrabold uppercase tracking-widest text-white shadow-[0_0_24px_rgba(250,204,21,0.45)] transition hover:brightness-110 active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  {alreadyClaimed ? 'Recompensa Já Coletada' : 'Coletar Recompensa Agora!'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {confirmResetOpen && (
        <div
          onClick={() => setConfirmResetOpen(false)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-lg border-2 border-red-500/85 bg-[#1a1211] shadow-[0_24px_64px_rgba(0,0,0,0.92)]"
          >
            <div className="flex items-center justify-between border-b border-red-500/45 bg-gradient-to-r from-[#3a1515] via-[#4f1b1b] to-[#3a1515] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-300" />
                <h3 className="font-display text-xs font-bold tracking-widest text-red-100">
                  RESETAR CONTA COMPLETA
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded border border-red-400/40 bg-[#2a1515] p-1 text-red-200 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="space-y-4 p-4">
              <p className="text-xs leading-relaxed text-[#f2dede]">
                Tem certeza que deseja <strong className="text-red-300">resetar toda a conta</strong>?
                Todos os personagens, equipamentos, cartas, Zeny, Armazém da Kafra, Bestiário e
                progresso de mapas serão apagados permanentemente.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(false)}
                  className="rounded-md border border-[#c8a15a]/45 bg-[#231b14] py-2 text-xs font-bold text-[#d5c3a4] transition hover:border-[#f0c774] hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmResetOpen(false);
                    onResetAccount();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-md border-2 border-red-300 bg-gradient-to-b from-red-600 to-red-800 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow transition hover:brightness-110 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Confirmar Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== WORLD MAP HOTBAR SLOT CONFIG MODAL ==================== */}
      {hotbarConfigSlot !== null && (() => {
        const slotKeyLabel = hotbarConfigSlot < 9 ? String(hotbarConfigSlot + 1) : '0';
        const currentAssignedId = worldHotbar[hotbarConfigSlot];
        const qtyMap = new Map<number, number>();
        for (const e of account.inventory) {
          if (e.quantity > 0) qtyMap.set(e.itemId, (qtyMap.get(e.itemId) ?? 0) + e.quantity);
        }
        const allUsables = Object.values(ITEMS_DB)
          .filter(
            (it) =>
              it.category === 'usable' &&
              (it.healHpMin !== undefined ||
                it.healSpMin !== undefined ||
                it.aspdBonusPct !== undefined ||
                it.id === 602 ||
                qtyMap.has(it.id))
          )
          .sort((a, b) => {
            const qa = qtyMap.get(a.id) ?? 0;
            const qb = qtyMap.get(b.id) ?? 0;
            if ((qa > 0) !== (qb > 0)) return qb > 0 ? 1 : -1;
            if (qa !== qb) return qb - qa;
            return a.id - b.id;
          });

        return (
          <div
            onClick={() => setHotbarConfigSlot(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-lg border-2 border-[#c8a15a]/85 bg-[#1a1511] shadow-[0_24px_64px_rgba(0,0,0,0.92)] sm:max-h-[82vh]"
            >
              <div className="flex items-center justify-between border-b border-[#c8a15a]/40 bg-gradient-to-r from-[#2c2116] via-[#3a2b1c] to-[#2c2116] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4 text-[#fef08a]" />
                  <h3 className="font-display text-xs font-bold tracking-widest text-[#fef08a]">
                    CONFIGURAR ATALHO #{slotKeyLabel}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setHotbarConfigSlot(null)}
                  className="rounded border border-[#c8a15a]/40 bg-[#221a13] p-1 text-[#cbb89a] hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 border-b border-[#c8a15a]/20 bg-[#14100c] px-4 py-2 text-[11px] text-[#cbb89a]">
                <span>
                  Escolha um consumível para o atalho{' '}
                  <strong className="font-mono-num text-[#fef08a]">[{slotKeyLabel}]</strong> (clique
                  ou pressione a tecla para usar em{' '}
                  <strong className="text-white">{selectedChar.name}</strong>).
                </span>
                {currentAssignedId !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      onSetWorldHotbarSlot(hotbarConfigSlot, null);
                      setHotbarConfigSlot(null);
                    }}
                    className="flex shrink-0 items-center gap-1 rounded border border-red-500/55 bg-red-950/60 px-2.5 py-1 text-[10px] font-bold text-red-200 hover:bg-red-900/75 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    Limpar
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-3">
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {allUsables.map((it) => {
                    const qty = qtyMap.get(it.id) ?? 0;
                    const isAssignedHere = currentAssignedId === it.id;
                    const effectHint = it.aspdBonusPct
                      ? `+${it.aspdBonusPct}% ASPD (${Math.round((it.buffDurationSec ?? 1800) / 60)}m)`
                      : it.id === 602
                        ? 'Teleporte para cidade salva'
                        : [
                            it.healHpMin !== undefined
                              ? `HP +${it.healHpMin}${it.healHpMax && it.healHpMax !== it.healHpMin ? `~${it.healHpMax}` : ''}`
                              : null,
                            it.healSpMin !== undefined
                              ? `SP +${it.healSpMin}${it.healSpMax && it.healSpMax !== it.healSpMin ? `~${it.healSpMax}` : ''}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(' • ') || it.description;

                    return (
                      <button
                        key={`hb_pick_${it.id}`}
                        type="button"
                        onClick={() => {
                          onSetWorldHotbarSlot(hotbarConfigSlot, it.id);
                          setHotbarConfigSlot(null);
                        }}
                        className={`flex items-center justify-between gap-2 rounded border px-2.5 py-2 text-left transition cursor-pointer ${
                          isAssignedHere
                            ? 'border-[#fef08a] bg-[#302415] shadow-[0_0_10px_rgba(250,204,21,0.22)]'
                            : qty > 0
                              ? 'border-[#c8a15a]/35 bg-[#16110d] hover:border-[#f0c774] hover:bg-[#231b13]'
                              : 'border-[#c8a15a]/15 bg-[#120e0b] opacity-65 hover:border-[#c8a15a]/45 hover:opacity-90'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={it.icon}
                            alt={it.name}
                            className="h-6 w-6 shrink-0 [image-rendering:pixelated]"
                          />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-[#fff4de]">
                              {it.name}
                            </div>
                            <div className="truncate text-[9.5px] text-[#a59377]">{effectHint}</div>
                          </div>
                        </div>
                        <span
                          className={`font-mono-num shrink-0 rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                            qty > 0
                              ? 'bg-emerald-950/80 text-emerald-200'
                              : 'bg-[#1d1712] text-[#7c6d58]'
                          }`}
                        >
                          x{qty}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      <MapSearchModal
        open={showMapSearch}
        initialMapId={mapSearchInitialId}
        account={account}
        selectedChar={selectedChar}
        adminMode={adminMode}
        isTraveling={isTraveling}
        expRate={expRate}
        dropRate={dropRate}
        onClose={() => {
          setShowMapSearch(false);
          setMapSearchInitialId(null);
        }}
        onTravelToMap={onTravelToMap}
        onUnlockMap={onUnlockMap}
        onToggleFavoriteMap={onToggleFavoriteMap}
      />
    </div>
  );
}
