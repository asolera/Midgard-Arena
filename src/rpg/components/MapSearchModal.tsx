import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownNarrowWide,
  ArrowLeft,
  ArrowRight,
  ArrowUpNarrowWide,
  Building2,
  CheckCircle2,
  Compass,
  DoorOpen,
  Flame,
  Heart,
  History,
  Lock,
  MapPin,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
  Unlock,
  X,
} from 'lucide-react';
import { roAudio } from '../../game/audio';
import {
  INFERNO_DIFFICULTY_ORDER,
  ITEMS_DB,
  MAPS_DB,
  MAP_DIFFICULTY_META,
  MAP_DIFFICULTY_ORDER,
  MONSTERS_DB,
  getMapUnlockCost,
  isEliteOrMvpMonster,
} from '../database';
import {
  MapLevelEvaluation,
  MapLevelMatchStatus,
  evaluateMapLevelMatch,
  getExpLevelPenaltyInfo,
} from '../formulas';
import { AccountState, ItemDef, MapDef, MonsterDef, PlayerCharacter, RoElement } from '../types';
import { ItemDetailModal } from './ItemDetailModal';
import { MonsterDetailModal } from './MonsterDetailModal';
import {
  getItemCategoryNameClass,
  getItemCategorySurfaceClass,
} from './itemCategoryStyles';
import { MonsterSpritePreview } from './MonsterSpritePreview';

interface MapSearchModalProps {
  open: boolean;
  initialMapId?: string | null;
  account: AccountState;
  selectedChar: PlayerCharacter;
  adminMode: boolean;
  isTraveling: boolean;
  expRate: number;
  dropRate: number;
  onClose: () => void;
  onTravelToMap: (mapId: string) => void;
  onUnlockMap: (mapId: string, cost: number) => void;
  onToggleFavoriteMap: (mapId: string) => void;
  onToggleFavoriteItem?: (itemId: number) => void;
}

interface IndexedMapEntry {
  map: MapDef;
  mapSearchText: string;
  mobs: {
    mob: MonsterDef;
    weight: number;
    spawnPct: number;
    nameNorm: string;
  }[];
  drops: {
    item: ItemDef;
    maxBaseRate: number;
    sources: { mobId: number; mobName: string; baseRate: number }[];
    nameNorm: string;
  }[];
}

const PAGE_SIZE = 18;

const ELEMENT_LABELS: Record<RoElement, string> = {
  neutral: 'Neutro',
  water: 'Água',
  earth: 'Terra',
  fire: 'Fogo',
  wind: 'Vento',
  poison: 'Veneno',
  holy: 'Sagrado',
  shadow: 'Sombrio',
  ghost: 'Fantasma',
  undead: 'Morto-Vivo',
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function formatPct(pct: number): string {
  if (pct <= 0) return '0%';
  if (pct < 0.1) return `${pct.toFixed(2)}%`;
  if (pct < 1) return `${pct.toFixed(1)}%`;
  if (pct >= 100) return '100%';
  return pct % 1 === 0 ? `${pct.toFixed(0)}%` : `${pct.toFixed(1)}%`;
}

function getLevelStatusStyle(status: MapLevelMatchStatus): {
  textClass: string;
  borderClass: string;
  bgClass: string;
} {
  switch (status) {
    case 'town':
      return {
        textClass: 'text-sky-300',
        borderClass: 'border-sky-400/40',
        bgClass: 'bg-sky-950/35',
      };
    case 'ideal':
      return {
        textClass: 'text-emerald-300',
        borderClass: 'border-emerald-400/45',
        bgClass: 'bg-emerald-950/35',
      };
    case 'above':
      return {
        textClass: 'text-amber-300',
        borderClass: 'border-amber-400/45',
        bgClass: 'bg-amber-950/35',
      };
    case 'way_above':
      return {
        textClass: 'text-red-300',
        borderClass: 'border-red-500/50',
        bgClass: 'bg-red-950/40',
      };
    case 'below':
      return {
        textClass: 'text-amber-200',
        borderClass: 'border-amber-500/35',
        bgClass: 'bg-amber-950/25',
      };
    case 'way_below':
      return {
        textClass: 'text-[#b5a48b]',
        borderClass: 'border-[#8f7e65]/40',
        bgClass: 'bg-[#1f1914]',
      };
  }
}

function getLevelGroupRank(status: MapLevelMatchStatus): number {
  switch (status) {
    case 'ideal':
      return 0;
    case 'below':
      return 1;
    case 'above':
      return 2;
    case 'way_below':
      return 3;
    case 'way_above':
      return 4;
    case 'town':
      return 5;
  }
}

// Precompute static map search index once at module level so opening the modal is instant on mobile
let cachedMapIndex: IndexedMapEntry[] | null = null;

function getMapSearchIndex(): IndexedMapEntry[] {
  if (cachedMapIndex) return cachedMapIndex;

  const entries: IndexedMapEntry[] = [];
  for (const map of Object.values(MAPS_DB)) {
    const totalWeight = map.spawns.reduce((acc, s) => acc + Math.max(0, s.weight), 0);
    const mobs: IndexedMapEntry['mobs'] = [];
    const dropMap = new Map<
      number,
      {
        item: ItemDef;
        maxBaseRate: number;
        sources: { mobId: number; mobName: string; baseRate: number }[];
      }
    >();

    for (const sp of map.spawns) {
      const mob = MONSTERS_DB[sp.mobId];
      if (!mob) continue;
      const spawnPct = totalWeight > 0 ? (sp.weight / totalWeight) * 100 : 0;
      mobs.push({
        mob,
        weight: sp.weight,
        spawnPct,
        nameNorm: normalizeText(mob.name),
      });

      for (const drop of mob.drops) {
        const item = ITEMS_DB[drop.itemId];
        if (!item) continue;
        const prev = dropMap.get(item.id);
        if (prev) {
          prev.maxBaseRate = Math.max(prev.maxBaseRate, drop.baseRate);
          if (!prev.sources.some((s) => s.mobId === mob.id)) {
            prev.sources.push({ mobId: mob.id, mobName: mob.name, baseRate: drop.baseRate });
          }
        } else {
          dropMap.set(item.id, {
            item,
            maxBaseRate: drop.baseRate,
            sources: [{ mobId: mob.id, mobName: mob.name, baseRate: drop.baseRate }],
          });
        }
      }
    }

    mobs.sort((a, b) => b.spawnPct - a.spawnPct || b.mob.level - a.mob.level);

    const drops: IndexedMapEntry['drops'] = Array.from(dropMap.values())
      .map((d) => ({
        ...d,
        sources: d.sources.sort((a, b) => b.baseRate - a.baseRate),
        nameNorm: normalizeText(d.item.name),
      }))
      .sort((a, b) => b.maxBaseRate - a.maxBaseRate || a.item.name.localeCompare(b.item.name));

    entries.push({
      map,
      mapSearchText: normalizeText(`${map.name} ${map.id} ${map.subtitle}`),
      mobs,
      drops,
    });
  }

  cachedMapIndex = entries;
  return entries;
}

export function MapSearchModal({
  open,
  initialMapId = null,
  account,
  selectedChar,
  adminMode,
  isTraveling,
  expRate,
  dropRate,
  onClose,
  onTravelToMap,
  onUnlockMap,
  onToggleFavoriteMap,
  onToggleFavoriteItem,
}: MapSearchModalProps) {
  const [query, setQuery] = useState('');
  const [listFilter, setListFilter] = useState<'all' | 'favorites' | 'unlocked'>('all');
  const [mapSort, setMapSort] = useState<'recommended' | 'level_asc' | 'level_desc'>('recommended');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedMapId, setSelectedMapId] = useState<string | null>(null);
  const [inspectedMobId, setInspectedMobId] = useState<number | null>(null);
  const [inspectedItem, setInspectedItem] = useState<{
    itemId: number;
    dropRatePct?: number;
    extraNote?: string;
  } | null>(null);
  const [dropFilter, setDropFilter] = useState<'all' | 'card' | 'equip' | 'usable' | 'etc'>('all');

  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const detailScrollRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const favoriteSet = useMemo(
    () => new Set(account.favoriteMaps ?? []),
    [account.favoriteMaps]
  );
  const favoriteItemsSet = useMemo(
    () => new Set(account.favoriteItems ?? []),
    [account.favoriteItems]
  );
  const unlockedSet = useMemo(
    () => new Set(account.unlockedMaps),
    [account.unlockedMaps]
  );

  // Reset pagination when query/filter/sort changes or modal opens
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    if (listScrollRef.current) {
      listScrollRef.current.scrollTop = 0;
    }
  }, [query, listFilter, mapSort, open]);

  // Sync initialMapId & reset nested modals when opening/closing
  useEffect(() => {
    if (!open) {
      setSelectedMapId(null);
      setInspectedMobId(null);
      setInspectedItem(null);
      setDropFilter('all');
    } else {
      if (initialMapId && MAPS_DB[initialMapId]) {
        setSelectedMapId(initialMapId);
        setDropFilter('all');
      } else {
        setSelectedMapId(null);
        window.setTimeout(() => {
          searchInputRef.current?.focus();
        }, 60);
      }
    }
  }, [open, initialMapId]);

  // Always open map detail view at the top with no animation
  useLayoutEffect(() => {
    if (!open || !selectedMapId) return;
    if (detailScrollRef.current) {
      detailScrollRef.current.scrollTop = 0;
    }
  }, [open, selectedMapId]);

  // Escape key steps back through layers cleanly
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (inspectedItem) {
        roAudio.playUiClose();
        setInspectedItem(null);
      } else if (inspectedMobId !== null) {
        roAudio.playUiClose();
        setInspectedMobId(null);
      } else if (selectedMapId) {
        roAudio.playUiClick();
        setSelectedMapId(null);
        setDropFilter('all');
      } else {
        roAudio.playUiClose();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, inspectedItem, inspectedMobId, selectedMapId, onClose]);

  const mapIndex = useMemo(() => getMapSearchIndex(), []);

  const evaluatedAndFiltered = useMemo(() => {
    const q = normalizeText(query);
    const charLv = selectedChar.baseLevel;

    const list: {
      entry: IndexedMapEntry;
      evalInfo: MapLevelEvaluation;
      isUnlocked: boolean;
      isFavorite: boolean;
      matchedMobs: string[];
      matchRank: number;
    }[] = [];

    for (const entry of mapIndex) {
      const isUnlocked = unlockedSet.has(entry.map.id);
      const isFavorite = favoriteSet.has(entry.map.id);

      if (listFilter === 'favorites' && !isFavorite) continue;
      if (listFilter === 'unlocked' && !isUnlocked) continue;

      const evalInfo = evaluateMapLevelMatch(entry.map.id, charLv);

      if (!q) {
        list.push({
          entry,
          evalInfo,
          isUnlocked,
          isFavorite,
          matchedMobs: [],
          matchRank: 0,
        });
        continue;
      }

      const mapHit = entry.mapSearchText.includes(q);
      const matchedMobs = entry.mobs
        .filter((m) => m.nameNorm.includes(q))
        .map((m) => m.mob.name);

      if (mapHit || matchedMobs.length > 0) {
        const exactMap =
          normalizeText(entry.map.id) === q || normalizeText(entry.map.name) === q;
        const matchRank = exactMap ? 3 : mapHit ? 2 : 1;
        list.push({
          entry,
          evalInfo,
          isUnlocked,
          isFavorite,
          matchedMobs,
          matchRank,
        });
      }
    }

    list.sort((a, b) => {
      // Explicit level sorting modes (combat maps ordered by level; towns placed cleanly after)
      if (mapSort === 'level_asc' || mapSort === 'level_desc') {
        const aTown = a.entry.map.isTown ? 1 : 0;
        const bTown = b.entry.map.isTown ? 1 : 0;
        if (aTown !== bTown) return aTown - bTown;
        if (aTown === 1 && bTown === 1) {
          return a.entry.map.name.localeCompare(b.entry.map.name);
        }
        const dir = mapSort === 'level_asc' ? 1 : -1;
        if (a.evalInfo.avgMobLevel !== b.evalInfo.avgMobLevel) {
          return (a.evalInfo.avgMobLevel - b.evalInfo.avgMobLevel) * dir;
        }
        if (a.evalInfo.minMobLevel !== b.evalInfo.minMobLevel) {
          return (a.evalInfo.minMobLevel - b.evalInfo.minMobLevel) * dir;
        }
        if (a.evalInfo.maxMobLevel !== b.evalInfo.maxMobLevel) {
          return (a.evalInfo.maxMobLevel - b.evalInfo.maxMobLevel) * dir;
        }
        return a.entry.map.name.localeCompare(b.entry.map.name);
      }

      // Default ('recommended'): When searching, prioritize direct matches first
      if (q && a.matchRank !== b.matchRank) {
        return b.matchRank - a.matchRank;
      }

      // 1. Compatibility group (Ideal -> Below -> Above -> Way Below -> Way Above -> Town)
      const groupA = getLevelGroupRank(a.evalInfo.status);
      const groupB = getLevelGroupRank(b.evalInfo.status);
      if (groupA !== groupB) {
        return groupA - groupB;
      }

      // 2. Within the same group (e.g., Ideal), prioritize ALREADY UNLOCKED maps first
      if (a.isUnlocked !== b.isUnlocked) {
        return a.isUnlocked ? -1 : 1;
      }

      // 3. Highest effective EXP % within the group
      if (a.evalInfo.weightedExpPct !== b.evalInfo.weightedExpPct) {
        return b.evalInfo.weightedExpPct - a.evalInfo.weightedExpPct;
      }

      // 4. Closest to realistic comfortable farming sweet spot (~20% below player level, capped at -10)
      const targetDiff = -Math.min(10, Math.floor(charLv * 0.2));
      const distA = Math.abs(a.evalInfo.avgDiff - targetDiff);
      const distB = Math.abs(b.evalInfo.avgDiff - targetDiff);
      if (distA !== distB) return distA - distB;

      // 5. Higher mob level down to lower
      if (a.evalInfo.avgMobLevel !== b.evalInfo.avgMobLevel) {
        return b.evalInfo.avgMobLevel - a.evalInfo.avgMobLevel;
      }
      return a.entry.map.name.localeCompare(b.entry.map.name);
    });

    return list;
  }, [mapIndex, query, listFilter, mapSort, selectedChar.baseLevel, unlockedSet, favoriteSet]);

  // Infinite scroll via IntersectionObserver
  useEffect(() => {
    if (!open || selectedMapId) return;
    const sentinel = sentinelRef.current;
    const root = listScrollRef.current;
    if (!sentinel || !root || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) =>
            prev < evaluatedAndFiltered.length ? prev + PAGE_SIZE : prev
          );
        }
      },
      { root, rootMargin: '160px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [open, selectedMapId, evaluatedAndFiltered.length]);

  const selectedEntry = useMemo(
    () => (selectedMapId ? mapIndex.find((e) => e.map.id === selectedMapId) ?? null : null),
    [selectedMapId, mapIndex]
  );

  const selectedEval = useMemo(
    () => (selectedEntry ? evaluateMapLevelMatch(selectedEntry.map.id, selectedChar.baseLevel) : null),
    [selectedEntry, selectedChar.baseLevel]
  );

  if (!open) return null;

  const visibleMaps = evaluatedAndFiltered.slice(0, visibleCount);
  const favCount = (account.favoriteMaps ?? []).filter((id) => Boolean(MAPS_DB[id])).length;

  // Determine travel / direct unlock action for ANY map in Details View (no adjacency requirement!)
  const renderTravelButton = (map: MapDef) => {
    const isHere = account.currentMapId === map.id;
    const isUnlocked = unlockedSet.has(map.id);
    const unlockCost = adminMode ? 0 : getMapUnlockCost(map.id);
    const canAffordUnlock = adminMode || account.explorationPoints >= unlockCost;

    if (isHere) {
      return (
        <button
          type="button"
          disabled
          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-emerald-400/45 bg-emerald-950/60 px-4 py-2 text-xs font-extrabold text-emerald-200 whitespace-nowrap"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Você está aqui</span>
        </button>
      );
    }

    if (isUnlocked) {
      return (
        <button
          type="button"
          disabled={isTraveling}
          onClick={() => {
            roAudio.playUiClick();
            onTravelToMap(map.id);
            onClose();
          }}
          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border-2 border-[#f7dfa4] bg-gradient-to-b from-[#c48b2d] to-[#875816] px-4 py-2 text-xs font-extrabold tracking-wide text-[#fff9eb] shadow-lg transition hover:brightness-110 disabled:opacity-50 whitespace-nowrap cursor-pointer"
        >
          <ArrowRight className="h-4 w-4 shrink-0" />
          <span>Ir ao Mapa</span>
        </button>
      );
    }

    return (
      <div className="flex flex-col items-stretch sm:items-end">
        <button
          type="button"
          disabled={isTraveling || !canAffordUnlock}
          onClick={() => {
            roAudio.playUiClick();
            onUnlockMap(map.id, unlockCost);
            onClose();
          }}
          title={
            adminMode
              ? 'Liberar e viajar imediatamente (Modo Admin)'
              : canAffordUnlock
                ? `Liberar por ${unlockCost} pts de exploração e viajar`
                : `Necessário ${unlockCost} pts de exploração (você tem ${account.explorationPoints})`
          }
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border px-4 py-2 text-xs font-extrabold shadow transition whitespace-nowrap ${
            canAffordUnlock
              ? 'border-emerald-300/80 bg-gradient-to-b from-emerald-700 to-emerald-900 text-white hover:brightness-110 cursor-pointer'
              : 'border-[#8f7e65]/45 bg-[#1c1611] text-[#9b896e] cursor-not-allowed'
          } disabled:opacity-65`}
        >
          {canAffordUnlock ? (
            <Unlock className="h-4 w-4 shrink-0" />
          ) : (
            <Lock className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>
            {adminMode ? 'Desbloquear e Ir' : `Liberar e Ir (${unlockCost} pts)`}
          </span>
        </button>
        {!adminMode && !canAffordUnlock && (
          <span className="mt-1 font-mono-num text-right text-[10px] text-amber-300/90">
            Faltam {(unlockCost - account.explorationPoints).toLocaleString()} pts (você tem{' '}
            {account.explorationPoints.toLocaleString()})
          </span>
        )}
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={selectedEntry ? `Detalhes de ${selectedEntry.map.name}` : 'Pesquisar Mapas'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4"
      onClick={() => {
        roAudio.playUiClose();
        onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[92dvh] max-h-[820px] w-full max-w-4xl flex-col overflow-hidden rounded-xl border-2 border-[#d4b06b] bg-[#17120e] text-[#f5efe6] shadow-2xl"
      >
        {/* ==================== VIEW 1: MAP SEARCH & INFINITE SCROLL LIST ==================== */}
        {!selectedEntry ? (
          <>
            {/* Top Bar */}
            <div className="shrink-0 border-b border-[#c8a15a]/35 bg-[#201811] px-4 py-3 sm:px-5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-base font-extrabold tracking-wide text-[#fef08a] sm:text-lg">
                    Explorar & Pesquisar Mapas
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#cbb89a]">
                    <span>
                      Ref: <strong className="text-[#fff4de]">{selectedChar.name}</strong> (Lv{' '}
                      <span className="font-mono-num font-bold text-[#fde68a]">
                        {selectedChar.baseLevel}
                      </span>
                      )
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono-num font-bold text-emerald-300">
                      <Compass className="h-3 w-3 shrink-0" />
                      {account.explorationPoints.toLocaleString()} pts
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {evaluatedAndFiltered.length}{' '}
                      {evaluatedAndFiltered.length === 1 ? 'mapa' : 'mapas'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    roAudio.playUiClose();
                    onClose();
                  }}
                  aria-label="Fechar pesquisa de mapas"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#c8a15a]/45 bg-[#16110c] text-[#d6be93] transition hover:border-[#fef08a] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Unified Search Input */}
              <div className="relative mt-3">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#b9a78a]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar por mapa ou monstro (ex: Poring, Payon, Glast Heim, prt_fild08...)"
                  className="min-h-[44px] w-full rounded-lg border border-[#c8a15a]/50 bg-[#110d09] py-2.5 pr-10 pl-10 text-sm text-[#fff5e2] placeholder-[#8c7b62] transition focus:border-[#fef08a] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Limpar busca"
                    className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-[#a59378] hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Segmented Filter Tabs + Sort Hint */}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 rounded-md bg-[#110d09] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      roAudio.playUiTab();
                      setListFilter('all');
                    }}
                    className={`rounded px-2.5 py-1 font-bold transition cursor-pointer ${
                      listFilter === 'all'
                        ? 'bg-[#2c2216] text-[#fef08a]'
                        : 'text-[#a59378] hover:text-[#e6d5b8]'
                    }`}
                  >
                    Todos
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      roAudio.playUiTab();
                      setListFilter('favorites');
                    }}
                    className={`flex items-center gap-1 rounded px-2.5 py-1 font-bold transition cursor-pointer ${
                      listFilter === 'favorites'
                        ? 'bg-[#351822] text-rose-200'
                        : 'text-[#a59378] hover:text-rose-200'
                    }`}
                  >
                    <Heart
                      className={`h-3 w-3 ${
                        listFilter === 'favorites' || favCount > 0
                          ? 'fill-rose-400 text-rose-300'
                          : ''
                      }`}
                    />
                    <span>Favoritos ({favCount})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      roAudio.playUiTab();
                      setListFilter('unlocked');
                    }}
                    className={`rounded px-2.5 py-1 font-bold transition cursor-pointer ${
                      listFilter === 'unlocked'
                        ? 'bg-emerald-950/80 text-emerald-200'
                        : 'text-[#a59378] hover:text-emerald-200'
                    }`}
                  >
                    Liberados ({account.unlockedMaps.length})
                  </button>
                </div>

                {/* Sort Controls */}
                <div className="flex flex-wrap items-center gap-1 rounded-md bg-[#110d09] p-0.5 text-[11px]">
                  <span className="px-1.5 text-[10px] font-bold text-[#8f7e65]">Ordenar:</span>
                  <button
                    type="button"
                    onClick={() => {
                      roAudio.playUiTab();
                      setMapSort('recommended');
                    }}
                    className={`rounded px-2 py-1 font-bold transition cursor-pointer ${
                      mapSort === 'recommended'
                        ? 'bg-[#2c2216] text-[#fef08a]'
                        : 'text-[#a59378] hover:text-[#e6d5b8]'
                    }`}
                  >
                    Mais Adequado
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      roAudio.playUiTab();
                      setMapSort('level_asc');
                    }}
                    className={`inline-flex items-center gap-1 rounded px-2 py-1 font-bold transition cursor-pointer ${
                      mapSort === 'level_asc'
                        ? 'bg-[#2c2216] text-[#fef08a]'
                        : 'text-[#a59378] hover:text-[#e6d5b8]'
                    }`}
                  >
                    <ArrowUpNarrowWide className="h-3 w-3" />
                    <span>Nível ↑</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      roAudio.playUiTab();
                      setMapSort('level_desc');
                    }}
                    className={`inline-flex items-center gap-1 rounded px-2 py-1 font-bold transition cursor-pointer ${
                      mapSort === 'level_desc'
                        ? 'bg-[#2c2216] text-[#fef08a]'
                        : 'text-[#a59378] hover:text-[#e6d5b8]'
                    }`}
                  >
                    <ArrowDownNarrowWide className="h-3 w-3" />
                    <span>Nível ↓</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Map Results List (Infinite Scroll) */}
            <div
              key="map-search-list"
              ref={listScrollRef}
              onScroll={(e) => {
                const el = e.currentTarget;
                if (
                  el.scrollHeight - el.scrollTop - el.clientHeight < 220 &&
                  visibleCount < evaluatedAndFiltered.length
                ) {
                  setVisibleCount((prev) =>
                    Math.min(evaluatedAndFiltered.length, prev + PAGE_SIZE)
                  );
                }
              }}
              className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4"
            >
              {/* Last Visited Map Pinned Banner (shown at top when opening Map Search) */}
              {!query.trim() && (() => {
                const lastMapId =
                  account.lastVisitedMapId && MAPS_DB[account.lastVisitedMapId]
                    ? account.lastVisitedMapId
                    : account.currentMapId && MAPS_DB[account.currentMapId]
                      ? account.currentMapId
                      : null;
                if (!lastMapId) return null;
                const lastEntry = mapIndex.find((e) => e.map.id === lastMapId);
                if (!lastEntry) return null;
                const lastMap = lastEntry.map;
                const lastIsHere = account.currentMapId === lastMap.id;
                const lastIsUnlocked = account.unlockedMaps.includes(lastMap.id);
                const lastEval = evaluateMapLevelMatch(lastMap.id, selectedChar.baseLevel);
                const lastSt = getLevelStatusStyle(lastEval.status);

                return (
                  <div className="mb-3 rounded-lg border border-sky-400/45 bg-gradient-to-r from-[#131d2b] via-[#151822] to-[#17120e] p-2.5 shadow-[0_0_16px_rgba(56,189,248,0.12)]">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-sky-300">
                        <History className="h-3.5 w-3.5" />
                        {account.lastVisitedMapId && MAPS_DB[account.lastVisitedMapId]
                          ? 'Último Mapa Visitado'
                          : 'Mapa Atual'}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[9.5px] font-bold ${lastSt.borderClass} ${lastSt.bgClass} ${lastSt.textClass}`}
                      >
                        {lastEval.shortLabel}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          roAudio.playUiClick();
                          setSelectedMapId(lastMap.id);
                          setDropFilter('all');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            roAudio.playUiClick();
                            setSelectedMapId(lastMap.id);
                            setDropFilter('all');
                          }
                        }}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
                      >
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded border border-sky-400/50 bg-[#0a0806]">
                          <img
                            src={lastMap.minimapUrl}
                            alt={`Minimapa ${lastMap.name}`}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-extrabold text-[#fff4de]">
                              {lastMap.name}
                            </span>
                            <span className="font-mono-num shrink-0 rounded bg-[#231b14] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#cbb89a]">
                              {lastMap.id}
                            </span>
                          </div>
                          <div className="mt-0.5 truncate text-[11px] text-[#b4c4d8]">
                            {lastMap.isTown
                              ? 'Cidade Segura'
                              : lastEntry.mobs.length > 0
                                ? `Nv. ${lastEval.minMobLevel}${
                                    lastEval.maxMobLevel !== lastEval.minMobLevel
                                      ? `–${lastEval.maxMobLevel}`
                                      : ''
                                  } · ${lastEntry.mobs
                                    .slice(0, 3)
                                    .map((m) => m.mob.name)
                                    .join(', ')}`
                                : lastMap.subtitle}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            roAudio.playUiClick();
                            setSelectedMapId(lastMap.id);
                            setDropFilter('all');
                          }}
                          className="rounded border border-[#c8a15a]/45 bg-[#201912] px-2.5 py-1.5 text-[11px] font-bold text-[#f3e1bd] transition hover:border-[#f0c774] cursor-pointer"
                        >
                          Detalhes
                        </button>
                        {lastIsHere ? (
                          <span className="inline-flex items-center gap-1 rounded border border-[#fde047]/60 bg-[#2e2411] px-2.5 py-1.5 text-[11px] font-extrabold text-[#fef08a]">
                            <MapPin className="h-3.5 w-3.5" />
                            Você está aqui
                          </span>
                        ) : lastIsUnlocked ? (
                          <button
                            type="button"
                            disabled={isTraveling}
                            onClick={() => {
                              onTravelToMap(lastMap.id);
                              onClose();
                            }}
                            className="inline-flex items-center gap-1 rounded border border-sky-400/75 bg-gradient-to-b from-sky-600 to-sky-800 px-3 py-1.5 text-[11px] font-extrabold text-white shadow transition hover:brightness-110 disabled:opacity-50 cursor-pointer"
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                            Voltar ao Mapa
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {visibleMaps.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  {listFilter === 'favorites' && !query ? (
                    <>
                      <Heart className="h-8 w-8 text-[#7c6d58]" />
                      <p className="mt-3 text-sm font-bold text-[#e6d5b8]">
                        Nenhum mapa favoritado ainda
                      </p>
                      <p className="mt-1 text-xs text-[#9b896e]">
                        Toque no ícone de coração em qualquer mapa para acessá-lo rapidamente.
                      </p>
                    </>
                  ) : (
                    <>
                      <Search className="h-8 w-8 text-[#7c6d58]" />
                      <p className="mt-3 text-sm font-bold text-[#e6d5b8]">
                        Nenhum mapa encontrado para "{query}"
                      </p>
                      <p className="mt-1 text-xs text-[#9b896e]">
                        Tente buscar pelo nome de um mapa, código (ex: prt_fild08) ou monstro.
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {visibleMaps.map(({ entry, evalInfo, isUnlocked, isFavorite, matchedMobs }) => {
                    const { map } = entry;
                    const isHere = account.currentMapId === map.id;
                    const st = getLevelStatusStyle(evalInfo.status);
                    const unlockCost = adminMode ? 0 : getMapUnlockCost(map.id);
                    const mapCompleted = account.mapCompletedDifficulties[map.id] ?? [];
                    const stdStars = map.isTown
                      ? 0
                      : MAP_DIFFICULTY_ORDER.filter((d) => mapCompleted.includes(d)).length;
                    const infernoStars = map.isTown
                      ? 0
                      : INFERNO_DIFFICULTY_ORDER.filter((d) => mapCompleted.includes(d)).length;

                    return (
                      <div
                        key={map.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          roAudio.playUiClick();
                          setSelectedMapId(map.id);
                          setDropFilter('all');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            roAudio.playUiClick();
                            setSelectedMapId(map.id);
                            setDropFilter('all');
                          }
                        }}
                        className={`group flex w-full items-start gap-3 rounded-lg border p-3 text-left transition cursor-pointer ${
                          isHere
                            ? 'border-[#fde047]/70 bg-[#221b11] hover:border-[#fef08a]'
                            : 'border-[#c8a15a]/30 bg-[#120e0b] hover:border-[#f0c774]/75 hover:bg-[#1a140f]'
                        }`}
                      >
                        {/* Official Minimap Thumbnail */}
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded border border-[#c8a15a]/45 bg-[#0a0806] sm:h-[72px] sm:w-[72px]">
                          <img
                            src={map.minimapUrl}
                            alt={`Minimapa ${map.name}`}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                          {!isUnlocked && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/55">
                              <Lock className="h-4 w-4 text-[#e2cfa9]" />
                            </div>
                          )}
                          {!map.isTown && (stdStars > 0 || infernoStars > 0) && (
                            <div
                              title={`Maestria: ${stdStars}/${MAP_DIFFICULTY_ORDER.length} estrelas${
                                infernoStars > 0 ? ` + Inferno Fase ${infernoStars}` : ''
                              }`}
                              className="pointer-events-none absolute top-0.5 left-0.5 flex items-center gap-[1px] rounded bg-black/82 px-1 py-0.5 shadow"
                            >
                              {Array.from({ length: stdStars }).map((_, si) => (
                                <Star
                                  key={si}
                                  className="h-2.5 w-2.5 fill-[#fde047] text-[#fef08a]"
                                />
                              ))}
                              {Array.from({ length: infernoStars }).map((_, fi) => (
                                <Flame
                                  key={`f_${fi}`}
                                  className="h-2.5 w-2.5 fill-orange-400 text-red-400"
                                />
                              ))}
                            </div>
                          )}
                          {isHere && (
                            <span className="absolute right-0 bottom-0 left-0 bg-[#fde047]/90 py-0.5 text-center text-[8.5px] font-black uppercase text-[#1b1407]">
                              Atual
                            </span>
                          )}
                        </div>

                        {/* Map Info */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                {map.isTown ? (
                                  <Building2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                                ) : map.isDungeon ? (
                                  <DoorOpen className="h-3.5 w-3.5 shrink-0 text-purple-300" />
                                ) : (
                                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#f0c774]" />
                                )}
                                <span className="truncate text-sm font-extrabold text-[#fff4de] group-hover:text-[#fef08a]">
                                  {map.name}
                                </span>
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#a8967a]">
                                <span className="font-mono-num font-bold text-[#d6be93]">{map.id}</span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {map.isTown ? 'Cidade' : map.isDungeon ? 'Dungeon' : 'Campo'}
                                </span>
                                {!map.isTown && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono-num">
                                      Lv {evalInfo.minMobLevel}
                                      {evalInfo.maxMobLevel !== evalInfo.minMobLevel
                                        ? `–${evalInfo.maxMobLevel}`
                                        : ''}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span
                                      title={`Maestria: ${stdStars}/${MAP_DIFFICULTY_ORDER.length} dificuldades concluídas${
                                        infernoStars > 0 ? ` + Inferno Fase ${infernoStars}` : ''
                                      }`}
                                      className="inline-flex items-center gap-0.5"
                                    >
                                      {MAP_DIFFICULTY_ORDER.map((diff) => {
                                        const earned = mapCompleted.includes(diff);
                                        return (
                                          <Star
                                            key={diff}
                                            className={`h-3 w-3 ${
                                              earned
                                                ? 'fill-[#fde047] text-[#fef08a]'
                                                : 'text-[#5a4e3e]'
                                            }`}
                                          />
                                        );
                                      })}
                                      {Array.from({ length: infernoStars }).map((_, fi) => (
                                        <Flame
                                          key={`if_${fi}`}
                                          className="ml-0.5 h-3 w-3 fill-orange-400 text-red-400"
                                        />
                                      ))}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleFavoriteMap(map.id);
                                }}
                                aria-label={
                                  isFavorite
                                    ? `Remover ${map.name} dos favoritos`
                                    : `Favoritar ${map.name}`
                                }
                                title={isFavorite ? 'Remover dos favoritos' : 'Favoritar mapa'}
                                className={`flex h-8 w-8 items-center justify-center rounded-md border transition cursor-pointer ${
                                  isFavorite
                                    ? 'border-rose-400/55 bg-rose-950/60 text-rose-300 hover:bg-rose-900/70'
                                    : 'border-transparent bg-transparent text-[#7c6d58] hover:border-[#c8a15a]/35 hover:bg-[#1e1711] hover:text-rose-300'
                                }`}
                              >
                                <Heart
                                  className={`h-3.5 w-3.5 ${isFavorite ? 'fill-rose-400 text-rose-300' : ''}`}
                                />
                              </button>
                              <ArrowRight className="h-4 w-4 shrink-0 text-[#8f7e65] transition group-hover:translate-x-0.5 group-hover:text-[#fef08a]" />
                            </div>
                          </div>

                          {/* Level Compatibility & EXP Penalty Summary */}
                          {!map.isTown ? (
                            <div className={`mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold ${st.textClass}`}>
                              <span>{evalInfo.shortLabel}</span>
                              <span className="text-[#786853]" aria-hidden="true">·</span>
                              <span className="font-mono-num">
                                {evalInfo.weightedExpPct >= 100
                                  ? '100% EXP (sem penalidade)'
                                  : `~${evalInfo.weightedExpPct}% EXP (penalidade)`}
                              </span>
                            </div>
                          ) : (
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 text-[11px] font-semibold text-sky-300">
                              <span>Cidade Segura · NPCs & Kafra</span>
                              {!isUnlocked && (
                                <>
                                  <span className="text-[#786853]" aria-hidden="true">·</span>
                                  <span className="font-mono-num text-[#d6be93]">
                                    {adminMode ? 'Grátis (Admin)' : `${unlockCost} pts`}
                                  </span>
                                </>
                              )}
                            </div>
                          )}

                          {/* Contextual Search Matches OR Quick Monster/Drop Count */}
                          {query ? (
                            <div className="mt-1.5 space-y-0.5 text-[10.5px] text-[#cbb89a]">
                              {matchedMobs.length > 0 && (
                                <div className="truncate">
                                  <span className="text-[#9b896e]">Monstros: </span>
                                  <span className="font-semibold text-[#fef08a]">
                                    {matchedMobs.slice(0, 3).join(', ')}
                                    {matchedMobs.length > 3 ? ` +${matchedMobs.length - 3}` : ''}
                                  </span>
                                </div>
                              )}
                            </div>
                          ) : (
                            !map.isTown && (
                              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-[#9b896e]">
                                <span>
                                  {entry.mobs.length} {entry.mobs.length === 1 ? 'monstro' : 'monstros'}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{entry.drops.length} drops</span>
                                <span aria-hidden="true">·</span>
                                {isUnlocked ? (
                                  <span className="font-semibold text-emerald-400/90">Liberado</span>
                                ) : (
                                  <span className="font-mono-num text-[#c8a15a]">
                                    {adminMode ? 'Grátis (Admin)' : `${unlockCost} pts`}
                                  </span>
                                )}
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Infinite scroll sentinel */}
              {visibleCount < evaluatedAndFiltered.length && (
                <div
                  ref={sentinelRef}
                  className="flex items-center justify-center py-4 text-xs text-[#9b896e]"
                >
                  Carregando mais mapas ({visibleCount}/{evaluatedAndFiltered.length})...
                </div>
              )}
            </div>
          </>
        ) : (
          /* ==================== VIEW 2: SELECTED MAP DETAILS SCREEN ==================== */
          <>
            {/* Top Navigation Bar */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#c8a15a]/35 bg-[#201811] px-3 py-2.5 sm:px-5 sm:py-3">
              <button
                type="button"
                onClick={() => {
                  roAudio.playUiClick();
                  setSelectedMapId(null);
                  setDropFilter('all');
                }}
                className="flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#c8a15a]/45 bg-[#16110c] px-3 py-1.5 text-xs font-bold text-[#f3e1be] transition hover:border-[#fef08a] hover:text-white cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>Voltar</span>
              </button>

              <div className="min-w-0 flex-1 text-center">
                <div className="truncate font-display text-sm font-extrabold text-[#fef08a] sm:text-base">
                  {selectedEntry.map.name}
                </div>
                <div className="font-mono-num text-[10.5px] text-[#cbb89a]">
                  {selectedEntry.map.id} · {selectedEntry.map.isTown ? 'Cidade' : selectedEntry.map.isDungeon ? 'Dungeon' : 'Campo'}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleFavoriteMap(selectedEntry.map.id)}
                  aria-label={
                    favoriteSet.has(selectedEntry.map.id)
                      ? `Remover ${selectedEntry.map.name} dos favoritos`
                      : `Favoritar ${selectedEntry.map.name}`
                  }
                  title={
                    favoriteSet.has(selectedEntry.map.id)
                      ? 'Remover dos favoritos'
                      : 'Favoritar mapa para acesso rápido'
                  }
                  className={`flex h-10 items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs font-bold transition cursor-pointer ${
                    favoriteSet.has(selectedEntry.map.id)
                      ? 'border-rose-400/65 bg-rose-950/65 text-rose-200 hover:bg-rose-900/75'
                      : 'border-[#c8a15a]/45 bg-[#16110c] text-[#d6be93] hover:border-rose-300/70 hover:text-rose-200'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 shrink-0 ${
                      favoriteSet.has(selectedEntry.map.id) ? 'fill-rose-400 text-rose-300' : ''
                    }`}
                  />
                  <span className="hidden sm:inline">
                    {favoriteSet.has(selectedEntry.map.id) ? 'Favorito' : 'Favoritar'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    roAudio.playUiClose();
                    onClose();
                  }}
                  aria-label="Fechar"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#c8a15a]/45 bg-[#16110c] text-[#d6be93] transition hover:border-[#fef08a] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Map Details Content */}
            <div
              key={`map-detail-${selectedEntry.map.id}`}
              ref={detailScrollRef}
              className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3.5 sm:p-5"
            >
              {/* Hero Summary Row: Minimap + Info + Go To Map CTA */}
              {(() => {
                const selCompleted = account.mapCompletedDifficulties[selectedEntry.map.id] ?? [];
                const selStdStars = selectedEntry.map.isTown
                  ? 0
                  : MAP_DIFFICULTY_ORDER.filter((d) => selCompleted.includes(d)).length;
                const selInfStars = selectedEntry.map.isTown
                  ? 0
                  : INFERNO_DIFFICULTY_ORDER.filter((d) => selCompleted.includes(d)).length;
                return (
                  <div className="flex flex-col gap-3.5 rounded-lg border border-[#c8a15a]/35 bg-[#120e0b] p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border-2 border-[#c8a15a]/55 bg-[#090705] sm:h-24 sm:w-24">
                        <img
                          src={selectedEntry.map.minimapUrl}
                          alt={`Minimapa ${selectedEntry.map.name}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                        {!selectedEntry.map.isTown && (
                          <div
                            title={`Maestria: ${selStdStars}/${MAP_DIFFICULTY_ORDER.length} dificuldades concluídas${
                              selInfStars > 0 ? ` + Inferno Fase ${selInfStars}` : ''
                            }`}
                            className="pointer-events-none absolute top-1 left-1 flex items-center gap-0.5 rounded bg-black/82 px-1 py-0.5 shadow"
                          >
                            {MAP_DIFFICULTY_ORDER.map((diff) => {
                              const earned = selCompleted.includes(diff);
                              return (
                                <Star
                                  key={diff}
                                  className={`h-2.5 w-2.5 ${
                                    earned
                                      ? 'fill-[#fde047] text-[#fef08a]'
                                      : 'text-[#625442]'
                                  }`}
                                />
                              );
                            })}
                            {Array.from({ length: selInfStars }).map((_, fi) => (
                              <Flame
                                key={`det_inf_${fi}`}
                                className="ml-0.5 h-2.5 w-2.5 fill-orange-400 text-red-400"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-extrabold leading-tight text-[#fff4de]">
                          {selectedEntry.map.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#cbb89a]">
                          {selectedEntry.map.subtitle}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#d6be93]">
                          <span className="font-mono-num font-bold text-[#f0c774]">
                            {selectedEntry.map.id}
                          </span>
                          {!selectedEntry.map.isTown && selectedEval && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-num">
                                Monstros Lv {selectedEval.minMobLevel}
                                {selectedEval.maxMobLevel !== selectedEval.minMobLevel
                                  ? `–${selectedEval.maxMobLevel}`
                                  : ''}{' '}
                                (média Lv {selectedEval.avgMobLevel})
                              </span>
                            </>
                          )}
                        </div>
                        {!selectedEntry.map.isTown && (
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            {MAP_DIFFICULTY_ORDER.map((diff) => {
                              const earned = selCompleted.includes(diff);
                              return (
                                <span
                                  key={diff}
                                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                                    earned
                                      ? 'border-[#fde047]/65 bg-amber-950/70 text-[#fef08a]'
                                      : 'border-[#c8a15a]/20 bg-[#18130e] text-[#7a6b56]'
                                  }`}
                                >
                                  <Star
                                    className={`h-2.5 w-2.5 ${
                                      earned ? 'fill-[#fde047] text-[#fef08a]' : 'text-[#5e5140]'
                                    }`}
                                  />
                                  {MAP_DIFFICULTY_META[diff].shortLabel}
                                </span>
                              );
                            })}
                            {selInfStars > 0 && (
                              <span className="inline-flex items-center gap-1 rounded border border-orange-400/65 bg-red-950/75 px-1.5 py-0.5 text-[10px] font-extrabold text-orange-200">
                                <Flame className="h-2.5 w-2.5 fill-orange-400 text-red-400" />
                                Inferno {selInfStars === 2 ? 'I & II' : 'I'}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 sm:self-center">
                      {renderTravelButton(selectedEntry.map)}
                    </div>
                  </div>
                );
              })()}

              {/* Level Evaluation & EXP Penalty Assessment Banner */}
              {selectedEval && !selectedEntry.map.isTown && (() => {
                const st = getLevelStatusStyle(selectedEval.status);
                const diffStr =
                  selectedEval.avgDiff > 0
                    ? `+${selectedEval.avgDiff} níveis acima`
                    : selectedEval.avgDiff < 0
                      ? `${Math.abs(selectedEval.avgDiff)} níveis abaixo`
                      : 'mesmo nível';

                return (
                  <div className={`rounded-lg border p-3.5 ${st.borderClass} ${st.bgClass}`}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        {selectedEval.status === 'ideal' ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                        ) : selectedEval.status === 'way_above' ? (
                          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-300" />
                        ) : selectedEval.status === 'above' ? (
                          <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                        ) : (
                          <TrendingDown className="mt-0.5 h-5 w-5 shrink-0 text-amber-200" />
                        )}
                        <div>
                          <div className={`text-sm font-extrabold ${st.textClass}`}>
                            {selectedEval.statusLabel}
                          </div>
                          <p className="mt-0.5 text-xs text-[#e5d8c3]">
                            Para <strong className="text-white">{selectedChar.name}</strong> (Base Lv{' '}
                            <span className="font-mono-num font-bold">{selectedChar.baseLevel}</span>):
                            média do mapa é Lv{' '}
                            <span className="font-mono-num font-bold">{selectedEval.avgMobLevel}</span>{' '}
                            ({diffStr}).
                          </p>
                        </div>
                      </div>

                      <div className="font-mono-num text-right">
                        <div
                          className={`text-sm font-extrabold ${
                            selectedEval.hasPenalty ? 'text-amber-300' : 'text-emerald-300'
                          }`}
                        >
                          {selectedEval.hasPenalty
                            ? `~${selectedEval.weightedExpPct}% EXP`
                            : '100% EXP'}
                        </div>
                        <div className="text-[10.5px] text-[#cbb89a]">
                          {selectedEval.hasPenalty
                            ? 'Com penalidade de nível'
                            : 'Sem penalidade de EXP'}
                        </div>
                      </div>
                    </div>

                    <p className="mt-2 border-t border-white/10 pt-2 text-[11px] text-[#b9a78a]">
                      Regra de EXP por nível: até 10 níveis de diferença = 100% EXP · até 15 = 90% · até 20 = 80% (-10% a cada 5 níveis extras, mínimo 10%).
                    </p>
                  </div>
                );
              })()}

              {/* Monsters Section */}
              {!selectedEntry.map.isTown && (
                <section>
                  <div className="mb-2.5 flex items-baseline justify-between gap-2">
                    <h4 className="font-display text-sm font-extrabold tracking-wide text-[#f0c774]">
                      Monstros do Mapa ({selectedEntry.mobs.length})
                    </h4>
                    <span className="text-[11px] text-[#9b896e]">
                      Toque em um monstro para ver detalhes e drops
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {selectedEntry.mobs.map(({ mob, spawnPct }) => {
                      const pen = getExpLevelPenaltyInfo(selectedChar.baseLevel, mob.level);
                      const effBaseExp = Math.round(mob.baseExp * expRate * pen.mult);
                      const effJobExp = Math.round(mob.jobExp * expRate * pen.mult);
                      const isBoss = isEliteOrMvpMonster(mob);
                      const isMvp = mob.behavior.includes('MVP Boss') || mob.behavior.includes('MVP');

                      return (
                        <button
                          key={mob.id}
                          type="button"
                          onClick={() => {
                            roAudio.playUiOpen();
                            setInspectedMobId(mob.id);
                          }}
                          className={`group flex min-h-[68px] w-full items-center gap-3 rounded-lg border p-2.5 text-left transition cursor-pointer ${
                            isBoss
                              ? 'border-red-500/55 bg-[#201011] hover:border-red-400'
                              : 'border-[#c8a15a]/30 bg-[#120e0b] hover:border-[#fef08a] hover:bg-[#1a140f]'
                          }`}
                        >
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded border border-[#c8a15a]/30 bg-[#0d0a08]">
                            <MonsterSpritePreview
                              mobId={mob.id}
                              animated={false}
                              size={46}
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`truncate text-xs font-extrabold ${
                                  isBoss ? 'text-red-300' : 'text-[#fff4de] group-hover:text-[#fef08a]'
                                }`}
                              >
                                {isMvp ? '[MVP] ' : isBoss ? '[ELITE] ' : ''}
                                {mob.name}
                              </span>
                              <span className="font-mono-num shrink-0 text-xs font-extrabold text-[#f0c774]">
                                {formatPct(spawnPct)}
                              </span>
                            </div>

                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-num text-[11px] text-[#cbb89a]">
                              <span>Lv {mob.level}</span>
                              <span className="text-[#6d5f4a]" aria-hidden="true">·</span>
                              <span className="text-emerald-300">Base {effBaseExp.toLocaleString()}</span>
                              <span className="text-[#6d5f4a]" aria-hidden="true">·</span>
                              <span className="text-sky-300">Job {effJobExp.toLocaleString()}</span>
                            </div>

                            <div className="mt-0.5 flex items-center gap-2 text-[10.5px]">
                              <span
                                className={`font-mono-num font-semibold ${
                                  pen.hasPenalty ? 'text-amber-300' : 'text-emerald-400/90'
                                }`}
                              >
                                {pen.hasPenalty ? `${pen.pct}% EXP` : '100% EXP'}
                              </span>
                              <span className="text-[#6d5f4a]" aria-hidden="true">·</span>
                              <span className="text-[#9b896e]">
                                {mob.drops.length} {mob.drops.length === 1 ? 'drop' : 'drops'}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* All Possible Drops Section */}
              {!selectedEntry.map.isTown && (
                <section>
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-sm font-extrabold tracking-wide text-[#f0c774]">
                      Drops Possíveis no Mapa ({selectedEntry.drops.length})
                    </h4>

                    {/* Interactive Filter Tabs */}
                    <div className="flex flex-wrap items-center gap-1 rounded-md bg-[#110d09] p-0.5 text-[11px]">
                      {(
                        [
                          ['all', 'Todos'],
                          ['card', 'Cartas'],
                          ['equip', 'Equips'],
                          ['usable', 'Consumíveis'],
                          ['etc', 'Diversos'],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setDropFilter(id)}
                          className={`rounded px-2.5 py-1 font-bold transition cursor-pointer ${
                            dropFilter === id
                              ? 'bg-[#2c2216] text-[#fef08a]'
                              : 'text-[#a59378] hover:text-[#e6d5b8]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(() => {
                    const filteredDrops = selectedEntry.drops.filter((d) => {
                      if (dropFilter === 'all') return true;
                      return d.item.category === dropFilter;
                    });

                    if (filteredDrops.length === 0) {
                      return (
                        <p className="py-4 text-xs text-[#9b896e]">
                          Nenhum drop nesta categoria neste mapa.
                        </p>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {filteredDrops.map((d) => {
                          const effectiveRate = Math.min(100, d.maxBaseRate * dropRate);
                          const isCard = d.item.category === 'card';
                          const sourceText =
                            d.sources.length === 1
                              ? d.sources[0].mobName
                              : `${d.sources[0].mobName} +${d.sources.length - 1}`;
                          return (
                            <button
                              key={d.item.id}
                              type="button"
                              onClick={() => {
                                roAudio.playUiOpen();
                                setInspectedItem({
                                  itemId: d.item.id,
                                  dropRatePct: effectiveRate,
                                  extraNote: `Dropado neste mapa por: ${d.sources
                                    .map((s) => `${s.mobName} (${formatPct(Math.min(100, s.baseRate * dropRate))})`)
                                    .join(', ')}`,
                                });
                              }}
                              className={`flex min-h-[46px] w-full items-center justify-between gap-2.5 rounded-md border px-3 py-2 text-left transition cursor-pointer ${getItemCategorySurfaceClass(
                                d.item.category
                              )}`}
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <img
                                  src={d.item.icon}
                                  alt={d.item.name}
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                  className="h-6 w-6 shrink-0 object-contain [image-rendering:pixelated]"
                                />
                                <div className="min-w-0">
                                  <div
                                    className={`truncate text-xs font-bold ${getItemCategoryNameClass(
                                      d.item.category
                                    )}`}
                                  >
                                    {isCard && <Sparkles className="mr-1 inline h-3 w-3 text-fuchsia-300" />}
                                    {d.item.name}
                                  </div>
                                  <div className="truncate text-[10.5px] text-[#9b896e]">
                                    {sourceText}
                                  </div>
                                </div>
                              </div>
                              <span className="font-mono-num shrink-0 text-xs font-extrabold text-[#fde68a]">
                                {formatPct(effectiveRate)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}
                </section>
              )}

              {selectedEntry.map.isTown && (
                <div className="rounded-lg border border-sky-400/35 bg-sky-950/25 p-4 text-xs text-sky-100">
                  Esta é uma cidade segura de Rune-Midgarts com NPCs, serviço Kafra e lojas de equipamentos e consumíveis. Não há monstros agressivos nesta área.
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* ==================== POPUP: MONSTER DETAILS, DROPS & MAPS ==================== */}
      <MonsterDetailModal
        mobId={inspectedMobId}
        selectedChar={selectedChar}
        expRate={expRate}
        dropRate={dropRate}
        bestiaryEntry={inspectedMobId !== null ? account.bestiary[inspectedMobId] : null}
        onSelectItem={(itemId, effRate, extraNote) => {
          setInspectedMobId(null);
          setInspectedItem({
            itemId,
            dropRatePct: effRate,
            extraNote,
          });
        }}
        onSelectMap={(mapId) => {
          setInspectedMobId(null);
          setInspectedItem(null);
          setSelectedMapId(mapId);
          setDropFilter('all');
        }}
        onClose={() => setInspectedMobId(null)}
      />

      {/* ==================== POPUP: ITEM DETAILS ==================== */}
      <ItemDetailModal
        itemId={inspectedItem?.itemId ?? null}
        dropRatePct={inspectedItem?.dropRatePct}
        dropRate={dropRate}
        extraNote={inspectedItem?.extraNote}
        isFavorite={inspectedItem ? favoriteItemsSet.has(inspectedItem.itemId) : false}
        onToggleFavorite={onToggleFavoriteItem}
        currentMapId={account.currentMapId}
        unlockedMaps={account.unlockedMaps}
        isTraveling={isTraveling}
        onTravelToMap={(mapId) => {
          setInspectedItem(null);
          setInspectedMobId(null);
          onTravelToMap(mapId);
          onClose();
        }}
        onSelectMap={(mapId) => {
          setInspectedItem(null);
          setInspectedMobId(null);
          setSelectedMapId(mapId);
          setDropFilter('all');
        }}
        onSelectMonster={(mobId) => {
          setInspectedItem(null);
          setInspectedMobId(mobId);
        }}
        onClose={() => setInspectedItem(null)}
      />
    </div>
  );
}
