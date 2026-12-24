import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Crown,
  HelpCircle,
  MapPin,
  Search,
  Skull,
  Sparkles,
  X,
} from 'lucide-react';
import { roAudio } from '../../game/audio';
import {
  ITEMS_DB,
  MAPS_DB,
  MONSTERS_DB,
  isMiniBossMonster,
  isMvpMonster,
} from '../database';
import { getExpLevelPenaltyInfo } from '../formulas';
import {
  AccountState,
  MonsterDef,
  MonsterRace,
  PlayerCharacter,
  RoElement,
} from '../types';
import { ItemDetailModal } from './ItemDetailModal';
import { MonsterDetailModal } from './MonsterDetailModal';
import { MonsterSpritePreview } from './MonsterSpritePreview';

interface MonsterSearchModalProps {
  open: boolean;
  account: AccountState;
  selectedChar: PlayerCharacter;
  expRate: number;
  dropRate: number;
  isTraveling?: boolean;
  onClose: () => void;
  onToggleFavoriteItem?: (itemId: number) => void;
  onOpenMapDetail: (mapId: string) => void;
  onTravelToMap?: (mapId: string) => void;
}

type BestiaryStatusFilter = 'all' | 'defeated' | 'missing';
type MonsterTierFilter = 'all' | 'normal' | 'elite' | 'mvp';
type MonsterSortBy = 'level_asc' | 'level_desc' | 'defeated_desc' | 'hp_desc' | 'exp_desc' | 'name_asc';

interface IndexedMonsterEntry {
  mob: MonsterDef;
  isMvp: boolean;
  isElite: boolean;
  tier: 'normal' | 'elite' | 'mvp';
  searchNorm: string;
  maps: { mapId: string; mapName: string }[];
  dropCount: number;
  hasCardDrop: boolean;
}

const PAGE_SIZE = 24;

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

const ELEMENT_BADGE_CLASSES: Record<RoElement, string> = {
  neutral: 'border-stone-500/45 bg-stone-900/75 text-stone-200',
  water: 'border-sky-400/50 bg-sky-950/75 text-sky-200',
  earth: 'border-amber-600/50 bg-amber-950/75 text-amber-200',
  fire: 'border-orange-500/55 bg-orange-950/80 text-orange-200',
  wind: 'border-teal-400/50 bg-teal-950/75 text-teal-200',
  poison: 'border-purple-400/50 bg-purple-950/75 text-purple-200',
  holy: 'border-yellow-300/55 bg-yellow-950/70 text-yellow-100',
  shadow: 'border-violet-500/55 bg-violet-950/80 text-violet-200',
  ghost: 'border-indigo-400/50 bg-indigo-950/75 text-indigo-200',
  undead: 'border-emerald-500/50 bg-emerald-950/75 text-emerald-200',
};

const RACE_LABELS: Record<MonsterRace, string> = {
  Formless: 'Amorfo',
  Undead: 'Morto-Vivo',
  Brute: 'Bruto',
  Plant: 'Planta',
  Insect: 'Inseto',
  Fish: 'Peixe',
  Demon: 'Demônio',
  'Demi-Human': 'Humanoide',
  Angel: 'Anjo',
  Dragon: 'Dragão',
};

const SIZE_LABELS: Record<MonsterDef['size'], string> = {
  Small: 'Pequeno',
  Medium: 'Médio',
  Large: 'Grande',
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

let cachedMonsterIndex: IndexedMonsterEntry[] | null = null;

function getMonsterIndex(): IndexedMonsterEntry[] {
  if (cachedMonsterIndex) return cachedMonsterIndex;

  const mapsByMobId = new Map<number, { mapId: string; mapName: string }[]>();
  for (const map of Object.values(MAPS_DB)) {
    if (map.isTown || !map.spawns) continue;
    for (const sp of map.spawns) {
      let arr = mapsByMobId.get(sp.mobId);
      if (!arr) {
        arr = [];
        mapsByMobId.set(sp.mobId, arr);
      }
      if (!arr.some((m) => m.mapId === map.id)) {
        arr.push({ mapId: map.id, mapName: map.name });
      }
    }
  }

  const entries: IndexedMonsterEntry[] = [];
  for (const mob of Object.values(MONSTERS_DB)) {
    const isMvp = isMvpMonster(mob);
    const isElite = isMiniBossMonster(mob);
    const tier: 'normal' | 'elite' | 'mvp' = isMvp ? 'mvp' : isElite ? 'elite' : 'normal';
    const maps = mapsByMobId.get(mob.id) ?? [];
    const dropNames = mob.drops
      .map((d) => ITEMS_DB[d.itemId]?.name ?? '')
      .filter(Boolean);
    const hasCardDrop = mob.drops.some((d) => ITEMS_DB[d.itemId]?.category === 'card');

    const searchTokens = [
      mob.name,
      String(mob.id),
      mob.element,
      ELEMENT_LABELS[mob.element],
      mob.race,
      RACE_LABELS[mob.race],
      mob.size,
      SIZE_LABELS[mob.size],
      tier === 'mvp' ? 'mvp chefe boss' : tier === 'elite' ? 'elite miniboss mini-boss' : 'comum normal',
      ...maps.flatMap((m) => [m.mapId, m.mapName]),
      ...dropNames,
    ];

    entries.push({
      mob,
      isMvp,
      isElite,
      tier,
      searchNorm: normalizeText(searchTokens.join(' ')),
      maps,
      dropCount: mob.drops.length,
      hasCardDrop,
    });
  }

  entries.sort((a, b) => a.mob.level - b.mob.level || a.mob.name.localeCompare(b.mob.name));
  cachedMonsterIndex = entries;
  return entries;
}

export function MonsterSearchModal({
  open,
  account,
  selectedChar,
  expRate,
  dropRate,
  isTraveling = false,
  onClose,
  onToggleFavoriteItem,
  onOpenMapDetail,
  onTravelToMap,
}: MonsterSearchModalProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<BestiaryStatusFilter>('all');
  const [tierFilter, setTierFilter] = useState<MonsterTierFilter>('all');
  const [elementFilter, setElementFilter] = useState<'all' | RoElement>('all');
  const [raceFilter, setRaceFilter] = useState<'all' | MonsterRace>('all');
  const [sortBy, setSortBy] = useState<MonsterSortBy>('level_asc');
  const [page, setPage] = useState(1);

  const [detailMobId, setDetailMobId] = useState<number | null>(null);
  const [detailItemId, setDetailItemId] = useState<number | null>(null);
  const [detailItemDropPct, setDetailItemDropPct] = useState<number | undefined>(undefined);

  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allMonsters = useMemo(() => getMonsterIndex(), []);
  const favoriteItemSet = useMemo(
    () => new Set(account.favoriteItems ?? []),
    [account.favoriteItems]
  );

  // Bestiary completion summary across the entire Monster DB
  const bestiaryStats = useMemo(() => {
    let total = 0;
    let defeated = 0;
    let normalTotal = 0;
    let normalDefeated = 0;
    let eliteTotal = 0;
    let eliteDefeated = 0;
    let mvpTotal = 0;
    let mvpDefeated = 0;

    for (const entry of allMonsters) {
      total += 1;
      const isDef = (account.bestiary[entry.mob.id]?.defeatedCount ?? 0) > 0;
      if (isDef) defeated += 1;

      if (entry.tier === 'mvp') {
        mvpTotal += 1;
        if (isDef) mvpDefeated += 1;
      } else if (entry.tier === 'elite') {
        eliteTotal += 1;
        if (isDef) eliteDefeated += 1;
      } else {
        normalTotal += 1;
        if (isDef) normalDefeated += 1;
      }
    }

    const pct = total > 0 ? Math.round((defeated / total) * 100) : 0;
    return {
      total,
      defeated,
      missing: total - defeated,
      pct,
      normalTotal,
      normalDefeated,
      eliteTotal,
      eliteDefeated,
      mvpTotal,
      mvpDefeated,
    };
  }, [allMonsters, account.bestiary]);

  const filtered = useMemo(() => {
    const qNorm = normalizeText(query);
    const terms = qNorm ? qNorm.split(/\s+/).filter(Boolean) : [];

    const out = allMonsters.filter((entry) => {
      const defCount = account.bestiary[entry.mob.id]?.defeatedCount ?? 0;
      if (statusFilter === 'defeated' && defCount <= 0) return false;
      if (statusFilter === 'missing' && defCount > 0) return false;
      if (tierFilter !== 'all' && entry.tier !== tierFilter) return false;
      if (elementFilter !== 'all' && entry.mob.element !== elementFilter) return false;
      if (raceFilter !== 'all' && entry.mob.race !== raceFilter) return false;

      if (terms.length > 0) {
        for (const t of terms) {
          if (!entry.searchNorm.includes(t)) return false;
        }
      }
      return true;
    });

    out.sort((a, b) => {
      const da = account.bestiary[a.mob.id]?.defeatedCount ?? 0;
      const db = account.bestiary[b.mob.id]?.defeatedCount ?? 0;
      if (sortBy === 'level_asc') {
        return a.mob.level - b.mob.level || a.mob.name.localeCompare(b.mob.name);
      }
      if (sortBy === 'level_desc') {
        return b.mob.level - a.mob.level || a.mob.name.localeCompare(b.mob.name);
      }
      if (sortBy === 'defeated_desc') {
        return db - da || a.mob.level - b.mob.level;
      }
      if (sortBy === 'hp_desc') {
        return b.mob.hp - a.mob.hp || b.mob.level - a.mob.level;
      }
      if (sortBy === 'exp_desc') {
        return b.mob.baseExp - a.mob.baseExp || b.mob.level - a.mob.level;
      }
      return a.mob.name.localeCompare(b.mob.name);
    });

    return out;
  }, [allMonsters, account.bestiary, query, statusFilter, tierFilter, elementFilter, raceFilter, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [query, statusFilter, tierFilter, elementFilter, raceFilter, sortBy]);

  useLayoutEffect(() => {
    if (listScrollRef.current) {
      listScrollRef.current.scrollTop = 0;
    }
  }, [open, page, statusFilter, tierFilter, elementFilter, raceFilter, sortBy]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && detailMobId === null && detailItemId === null) {
        roAudio.playUiClose();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, detailMobId, detailItemId, onClose]);

  if (!open) return null;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 backdrop-blur-xs sm:p-4"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            roAudio.playUiClose();
            onClose();
          }
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pesquisar Monstros e Bestiário"
          className="flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border-2 border-[#c8a15a] bg-[#16110d] text-[#f3e7cf] shadow-[0_24px_80px_rgba(0,0,0,0.88)]"
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#c8a15a]/40 bg-gradient-to-r from-[#231911] via-[#1c150f] to-[#1a140f] px-3.5 py-2.5 sm:px-5 sm:py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-emerald-400/55 bg-emerald-950/60 text-emerald-300 shadow-inner">
                <BookOpen className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <h2 className="truncate font-display text-sm font-extrabold text-[#fef08a] sm:text-base">
                  Bestiário &amp; Pesquisa de Monstros
                </h2>
                <p className="truncate text-[10.5px] text-[#cbb89a]">
                  Consulte monstros, drops e acompanhe quem você já derrotou em Midgard
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                roAudio.playUiClose();
                onClose();
              }}
              aria-label="Fechar bestiário"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#c8a15a]/45 bg-[#120e0b] text-[#d6be93] transition hover:border-[#fef08a] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Bestiary Completion Summary Bar */}
          <div className="shrink-0 border-b border-[#c8a15a]/25 bg-[#120e0b] px-3.5 py-2.5 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-bold text-emerald-300">
                  Bestiário: <span className="font-mono-num">{bestiaryStats.defeated}/{bestiaryStats.total}</span>{' '}
                  <span className="font-mono-num text-emerald-200/80">({bestiaryStats.pct}%)</span>
                </span>
                <span className="text-[#6f604b]" aria-hidden="true">|</span>
                <span className="text-[#cbb89a]">
                  Comuns: <strong className="font-mono-num text-[#fff4de]">{bestiaryStats.normalDefeated}/{bestiaryStats.normalTotal}</strong>
                </span>
                <span className="text-amber-300">
                  Elite: <strong className="font-mono-num">{bestiaryStats.eliteDefeated}/{bestiaryStats.eliteTotal}</strong>
                </span>
                <span className="text-rose-300">
                  MVP: <strong className="font-mono-num">{bestiaryStats.mvpDefeated}/{bestiaryStats.mvpTotal}</strong>
                </span>
              </div>
              <span className="font-mono-num text-[10.5px] text-[#a8967a]">
                {bestiaryStats.missing > 0
                  ? `Faltam ${bestiaryStats.missing} monstros`
                  : 'Bestiário 100% Completo!'}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#241c15]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-[#fde047] transition-all duration-300"
                style={{ width: `${bestiaryStats.pct}%` }}
              />
            </div>
          </div>

          {/* Search & Filters */}
          <div className="shrink-0 space-y-2.5 border-b border-[#c8a15a]/25 bg-[#19130e] px-3.5 py-2.5 sm:px-5 sm:py-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#b89f74]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por nome do monstro, ID, mapa, elemento, raça ou item dropado..."
                className="w-full rounded-md border border-[#c8a15a]/45 bg-[#100c09] py-2 pr-9 pl-9 text-xs text-[#fff4de] placeholder-[#7e6f59] focus:border-[#fef08a] focus:outline-none sm:text-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Limpar busca"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#9e8c72] hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Status Tabs (Todos | Derrotados | Faltam) + Tier Chips */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {([
                  { id: 'all', label: `Todos (${bestiaryStats.total})` },
                  { id: 'defeated', label: `Derrotados (${bestiaryStats.defeated})` },
                  { id: 'missing', label: `Faltam (${bestiaryStats.missing})` },
                ] as { id: BestiaryStatusFilter; label: string }[]).map((tab) => {
                  const active = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        roAudio.playUiClick();
                        setStatusFilter(tab.id);
                      }}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                        active
                          ? tab.id === 'defeated'
                            ? 'border-emerald-400/80 bg-emerald-950/80 text-emerald-200'
                            : tab.id === 'missing'
                              ? 'border-amber-400/75 bg-amber-950/75 text-amber-200'
                              : 'border-[#fef08a]/80 bg-[#322515] text-[#fef08a]'
                          : 'border-[#c8a15a]/25 bg-[#120e0b] text-[#b4a186] hover:border-[#c8a15a]/55 hover:text-[#fff4de]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {([
                  { id: 'all', label: 'Todos Tipos' },
                  { id: 'normal', label: 'Comuns' },
                  { id: 'elite', label: 'Elite' },
                  { id: 'mvp', label: 'MVP' },
                ] as { id: MonsterTierFilter; label: string }[]).map((t) => {
                  const active = tierFilter === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        roAudio.playUiClick();
                        setTierFilter(t.id);
                      }}
                      className={`rounded border px-2 py-1 text-[10.5px] font-bold transition cursor-pointer ${
                        active
                          ? t.id === 'mvp'
                            ? 'border-rose-400/80 bg-rose-950/85 text-rose-200'
                            : t.id === 'elite'
                              ? 'border-amber-400/80 bg-amber-950/85 text-amber-200'
                              : 'border-[#f0c774]/75 bg-[#2d2214] text-[#fef08a]'
                          : 'border-[#c8a15a]/20 bg-[#120e0b] text-[#9c8a71] hover:border-[#c8a15a]/50 hover:text-[#f3e7cf]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Secondary Selects: Element, Race, Sort */}
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <select
                value={elementFilter}
                onChange={(e) => setElementFilter(e.target.value as 'all' | RoElement)}
                aria-label="Filtrar por elemento"
                className="rounded border border-[#c8a15a]/35 bg-[#110d0a] px-2 py-1 text-[11px] font-semibold text-[#e6d5b8] focus:border-[#fef08a] focus:outline-none"
              >
                <option value="all">Elemento: Todos</option>
                {(Object.keys(ELEMENT_LABELS) as RoElement[]).map((el) => (
                  <option key={el} value={el}>
                    {ELEMENT_LABELS[el]}
                  </option>
                ))}
              </select>

              <select
                value={raceFilter}
                onChange={(e) => setRaceFilter(e.target.value as 'all' | MonsterRace)}
                aria-label="Filtrar por raça"
                className="rounded border border-[#c8a15a]/35 bg-[#110d0a] px-2 py-1 text-[11px] font-semibold text-[#e6d5b8] focus:border-[#fef08a] focus:outline-none"
              >
                <option value="all">Raça: Todas</option>
                {(Object.keys(RACE_LABELS) as MonsterRace[]).map((r) => (
                  <option key={r} value={r}>
                    {RACE_LABELS[r]}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as MonsterSortBy)}
                aria-label="Ordenar monstros"
                className="rounded border border-[#c8a15a]/35 bg-[#110d0a] px-2 py-1 text-[11px] font-semibold text-[#e6d5b8] focus:border-[#fef08a] focus:outline-none"
              >
                <option value="level_asc">Ordem: Nível ↑</option>
                <option value="level_desc">Ordem: Nível ↓</option>
                <option value="defeated_desc">Ordem: Mais Derrotados</option>
                <option value="hp_desc">Ordem: Maior HP</option>
                <option value="exp_desc">Ordem: Maior EXP</option>
                <option value="name_asc">Ordem: Nome A–Z</option>
              </select>

              <span className="ml-auto font-mono-num text-[10.5px] text-[#9b896e]">
                {filtered.length} {filtered.length === 1 ? 'monstro' : 'monstros'}
              </span>
            </div>
          </div>

          {/* Monster Cards Grid */}
          <div
            ref={listScrollRef}
            className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4"
          >
            {pageItems.length === 0 ? (
              <div className="flex h-48 flex-col items-center justify-center gap-2 text-center text-sm text-[#9b896e]">
                <Skull className="h-8 w-8 opacity-45" />
                <span>Nenhum monstro encontrado com os filtros atuais.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {pageItems.map((entry) => {
                  const { mob, isMvp, isElite, maps, dropCount, hasCardDrop } = entry;
                  const bestiaryEntry = account.bestiary[mob.id];
                  const defeatedCount = bestiaryEntry?.defeatedCount ?? 0;
                  const isDefeated = defeatedCount > 0;
                  const pen = getExpLevelPenaltyInfo(selectedChar.baseLevel, mob.level);
                  const effBaseExp = Math.round(mob.baseExp * expRate * pen.mult);

                  return (
                    <button
                      key={mob.id}
                      type="button"
                      onClick={() => {
                        roAudio.playUiOpen();
                        setDetailMobId(mob.id);
                      }}
                      className={`group relative flex w-full items-center gap-3 rounded-lg border p-2.5 text-left transition cursor-pointer ${
                        isDefeated
                          ? isMvp
                            ? 'border-rose-400/65 bg-gradient-to-r from-[#241114] to-[#170e0f] hover:border-rose-300'
                            : isElite
                              ? 'border-amber-400/60 bg-gradient-to-r from-[#241a10] to-[#16110c] hover:border-amber-300'
                              : 'border-emerald-500/45 bg-gradient-to-r from-[#121e17] to-[#111511] hover:border-emerald-400/80'
                          : isMvp
                            ? 'border-rose-900/55 border-dashed bg-[#140d0e]/90 opacity-85 hover:border-rose-500/60 hover:opacity-100'
                            : isElite
                              ? 'border-amber-900/55 border-dashed bg-[#15110c]/90 opacity-85 hover:border-amber-500/60 hover:opacity-100'
                              : 'border-[#c8a15a]/22 border-dashed bg-[#100d0a]/85 opacity-80 hover:border-[#c8a15a]/55 hover:opacity-100'
                      }`}
                    >
                      {/* Sprite Preview Box with Clear Defeated vs Missing Styling */}
                      <div
                        className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-md border ${
                          isDefeated
                            ? isMvp
                              ? 'border-rose-400/55 bg-[#1b0c0f]'
                              : isElite
                                ? 'border-amber-400/55 bg-[#1d150c]'
                                : 'border-emerald-400/45 bg-[#0e1912]'
                            : 'border-[#6d5f4a]/35 bg-[#0a0807]'
                        }`}
                      >
                        <div
                          className={
                            isDefeated
                              ? ''
                              : 'brightness-70 contrast-90 grayscale-[65%] transition group-hover:grayscale-[25%]'
                          }
                        >
                          <MonsterSpritePreview mobId={mob.id} animated={isDefeated} size={56} />
                        </div>

                        {/* Tier tag (MVP / ELITE) */}
                        {(isMvp || isElite) && (
                          <span
                            className={`absolute -top-1.5 -left-1.5 inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[8px] font-black uppercase tracking-wider text-white shadow ${
                              isMvp ? 'bg-rose-600' : 'bg-amber-600'
                            }`}
                          >
                            {isMvp && <Crown className="h-2.5 w-2.5" />}
                            {isMvp ? 'MVP' : 'ELITE'}
                          </span>
                        )}

                        {/* Defeated vs Missing Corner Mark */}
                        {isDefeated ? (
                          <span
                            title={`Derrotado ${defeatedCount}x`}
                            className="absolute -right-1.5 -bottom-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-emerald-300 bg-emerald-700 text-white shadow"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span
                            title="Ainda não derrotado"
                            className="absolute -right-1.5 -bottom-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#8e7d63] bg-[#211b14] text-[#cbb89a] shadow"
                          >
                            <HelpCircle className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>

                      {/* Monster Details */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span
                              className={`truncate text-xs font-extrabold sm:text-sm ${
                                isDefeated
                                  ? isMvp
                                    ? 'text-rose-200'
                                    : isElite
                                      ? 'text-amber-200'
                                      : 'text-[#fff4de] group-hover:text-[#fef08a]'
                                  : 'text-[#bfb097] group-hover:text-[#f3e7cf]'
                              }`}
                            >
                              {mob.name}
                            </span>
                            <span className="font-mono-num shrink-0 text-[10px] font-bold text-[#a8967a]">
                              Lv.{mob.level}
                            </span>
                          </div>

                          {isDefeated ? (
                            <span className="font-mono-num shrink-0 rounded border border-emerald-400/50 bg-emerald-950/75 px-1.5 py-0.5 text-[9.5px] font-extrabold text-emerald-300">
                              ✓ {defeatedCount.toLocaleString('pt-BR')}x
                            </span>
                          ) : (
                            <span className="shrink-0 rounded border border-amber-500/35 bg-[#1d1610] px-1.5 py-0.5 text-[9.5px] font-bold text-amber-300/85">
                              Falta
                            </span>
                          )}
                        </div>

                        {/* Element / Race / Size + HP */}
                        <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px]">
                          <span
                            className={`rounded border px-1.5 py-0.2 font-bold ${ELEMENT_BADGE_CLASSES[mob.element]}`}
                          >
                            {ELEMENT_LABELS[mob.element]} {mob.elementLevel}
                          </span>
                          <span className="rounded border border-[#c8a15a]/25 bg-[#18130e] px-1.5 py-0.2 text-[#cbb89a]">
                            {RACE_LABELS[mob.race]}
                          </span>
                          <span className="font-mono-num text-[#a8967a]">
                            HP {mob.hp.toLocaleString('pt-BR')}
                          </span>
                        </div>

                        {/* Location + EXP + Drops */}
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-[#9b896e]">
                          <span className="font-mono-num text-[#fde68a]">
                            EXP {effBaseExp.toLocaleString('pt-BR')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {dropCount} drops{hasCardDrop ? ' (Carta)' : ''}
                          </span>
                          {maps.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex min-w-0 items-center gap-0.5 truncate text-[#cbb89a]">
                                <MapPin className="h-2.5 w-2.5 shrink-0 text-[#f0c774]" />
                                <span className="truncate">
                                  {maps[0].mapName}
                                  {maps.length > 1 ? ` +${maps.length - 1}` : ''}
                                </span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <ChevronRight className="h-4 w-4 shrink-0 text-[#7d6d57] transition group-hover:translate-x-0.5 group-hover:text-[#fef08a]" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pagination Footer */}
          {totalPages > 1 && (
            <div className="flex shrink-0 items-center justify-between border-t border-[#c8a15a]/30 bg-[#1a140f] px-4 py-2 text-xs">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  roAudio.playUiClick();
                  setPage((p) => Math.max(1, p - 1));
                }}
                className="rounded border border-[#c8a15a]/40 bg-[#140f0b] px-3 py-1 font-bold text-[#e5d8c3] transition hover:border-[#fef08a] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
              >
                ← Anterior
              </button>
              <span className="font-mono-num text-[11px] font-bold text-[#cbb89a]">
                Página {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  roAudio.playUiClick();
                  setPage((p) => Math.min(totalPages, p + 1));
                }}
                className="rounded border border-[#c8a15a]/40 bg-[#140f0b] px-3 py-1 font-bold text-[#e5d8c3] transition hover:border-[#fef08a] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
              >
                Próxima →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Linked Monster Detail Modal */}
      <MonsterDetailModal
        mobId={detailMobId}
        selectedChar={selectedChar}
        expRate={expRate}
        dropRate={dropRate}
        bestiaryEntry={detailMobId !== null ? account.bestiary[detailMobId] : null}
        onSelectItem={(itemId, effRate) => {
          setDetailMobId(null);
          setDetailItemDropPct(effRate);
          setDetailItemId(itemId);
        }}
        onSelectMap={(mapId) => {
          setDetailMobId(null);
          setDetailItemId(null);
          onClose();
          onOpenMapDetail(mapId);
        }}
        onClose={() => setDetailMobId(null)}
      />

      {/* Linked Item Detail Modal */}
      <ItemDetailModal
        itemId={detailItemId}
        dropRatePct={detailItemDropPct}
        dropRate={dropRate}
        isFavorite={detailItemId !== null && favoriteItemSet.has(detailItemId)}
        onToggleFavorite={onToggleFavoriteItem}
        currentMapId={account.currentMapId}
        unlockedMaps={account.unlockedMaps}
        isTraveling={isTraveling}
        onTravelToMap={
          onTravelToMap
            ? (mapId) => {
                setDetailItemId(null);
                setDetailMobId(null);
                onTravelToMap(mapId);
                onClose();
              }
            : undefined
        }
        onSelectMap={(mapId) => {
          setDetailItemId(null);
          setDetailMobId(null);
          onClose();
          onOpenMapDetail(mapId);
        }}
        onSelectMonster={(mobId) => {
          setDetailItemId(null);
          setDetailMobId(mobId);
        }}
        onClose={() => {
          setDetailItemId(null);
          setDetailItemDropPct(undefined);
        }}
      />
    </>
  );
}
