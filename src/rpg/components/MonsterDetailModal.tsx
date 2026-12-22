import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { ChevronRight, MapPin, ShieldAlert, X } from 'lucide-react';
import { roAudio } from '../../game/audio';
import {
  ITEMS_DB,
  MAPS_DB,
  MONSTERS_DB,
  getPreRenewalElementMult,
  isEliteOrMvpMonster,
} from '../database';
import {
  MapLevelMatchStatus,
  evaluateMapLevelMatch,
  getExpLevelPenaltyInfo,
} from '../formulas';
import { BestiaryEntry, PlayerCharacter, RoElement } from '../types';
import {
  formatItemName,
  getItemCategoryNameClass,
  getItemCategorySurfaceClass,
} from './itemCategoryStyles';
import { MonsterSpritePreview } from './MonsterSpritePreview';

interface MonsterDetailModalProps {
  mobId: number | null;
  selectedChar: PlayerCharacter;
  expRate: number;
  dropRate: number;
  bestiaryEntry?: BestiaryEntry | null;
  onClose: () => void;
  onSelectItem?: (itemId: number, dropRatePct?: number, extraNote?: string) => void;
  onSelectMap?: (mapId: string) => void;
}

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

const ELEMENTS_ORDER: RoElement[] = [
  'neutral',
  'water',
  'earth',
  'fire',
  'wind',
  'poison',
  'holy',
  'shadow',
  'ghost',
  'undead',
];

function formatPct(pct: number): string {
  if (pct <= 0) return '0%';
  if (pct < 0.1) return `${pct.toFixed(2)}%`;
  if (pct < 1) return `${pct.toFixed(1)}%`;
  if (pct >= 100) return '100%';
  return pct % 1 === 0 ? `${pct.toFixed(0)}%` : `${pct.toFixed(1)}%`;
}

function getLevelBadgeStyle(status: MapLevelMatchStatus): {
  textClass: string;
  borderClass: string;
  bgClass: string;
} {
  switch (status) {
    case 'town':
      return {
        textClass: 'text-sky-300',
        borderClass: 'border-sky-400/40',
        bgClass: 'bg-sky-950/40',
      };
    case 'ideal':
      return {
        textClass: 'text-emerald-300',
        borderClass: 'border-emerald-400/50',
        bgClass: 'bg-emerald-950/40',
      };
    case 'above':
      return {
        textClass: 'text-amber-300',
        borderClass: 'border-amber-400/50',
        bgClass: 'bg-amber-950/40',
      };
    case 'way_above':
      return {
        textClass: 'text-red-300',
        borderClass: 'border-red-500/55',
        bgClass: 'bg-red-950/45',
      };
    case 'below':
      return {
        textClass: 'text-sky-200',
        borderClass: 'border-sky-400/35',
        bgClass: 'bg-sky-950/30',
      };
    case 'way_below':
    default:
      return {
        textClass: 'text-slate-300',
        borderClass: 'border-slate-500/40',
        bgClass: 'bg-slate-900/50',
      };
  }
}

export function MonsterDetailModal({
  mobId,
  selectedChar,
  expRate,
  dropRate,
  bestiaryEntry,
  onClose,
  onSelectItem,
  onSelectMap,
}: MonsterDetailModalProps) {
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (mobId === null) return;
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
  }, [mobId]);

  useEffect(() => {
    if (mobId === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        roAudio.playUiClose();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobId, onClose]);

  const mob = mobId !== null ? MONSTERS_DB[mobId] : null;

  const foundInMaps = useMemo(() => {
    if (mobId === null) return [];
    const results: {
      mapId: string;
      mapName: string;
      minimapUrl: string;
      isDungeon: boolean;
      spawnPct: number;
      avgMobLevel: number;
      minMobLevel: number;
      maxMobLevel: number;
      evalInfo: ReturnType<typeof evaluateMapLevelMatch>;
    }[] = [];

    for (const map of Object.values(MAPS_DB)) {
      if (!map.spawns || map.spawns.length === 0) continue;
      const totalWeight = map.spawns.reduce((acc, sp) => acc + Math.max(0, sp.weight), 0);
      if (totalWeight <= 0) continue;

      let mobWeight = 0;
      for (const sp of map.spawns) {
        if (sp.mobId === mobId) mobWeight += sp.weight;
      }
      if (mobWeight <= 0) continue;

      const evalInfo = evaluateMapLevelMatch(map.id, selectedChar.baseLevel);
      results.push({
        mapId: map.id,
        mapName: map.name,
        minimapUrl: map.minimapUrl,
        isDungeon: Boolean(map.isDungeon),
        spawnPct: (mobWeight / totalWeight) * 100,
        avgMobLevel: Math.round(evalInfo.avgMobLevel),
        minMobLevel: evalInfo.minMobLevel,
        maxMobLevel: evalInfo.maxMobLevel,
        evalInfo,
      });
    }

    return results.sort((a, b) => b.spawnPct - a.spawnPct || a.avgMobLevel - b.avgMobLevel);
  }, [mobId, selectedChar.baseLevel]);

  if (!mob) return null;

  const isMvp = mob.behavior.includes('MVP Boss');
  const isElite = isEliteOrMvpMonster(mob);
  const expPen = getExpLevelPenaltyInfo(selectedChar.baseLevel, mob.level);
  const rawBaseExp = Math.round(mob.baseExp * expRate);
  const rawJobExp = Math.round(mob.jobExp * expRate);
  const effBaseExp = Math.max(1, Math.round(rawBaseExp * expPen.mult));
  const effJobExp = Math.max(1, Math.round(rawJobExp * expPen.mult));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detalhes de ${mob.name}`}
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/75 p-3 sm:p-4"
      onClick={() => {
        roAudio.playUiClose();
        onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-lg border-2 bg-[#18130e] text-[#f5efe6] shadow-2xl ${
          isElite ? 'border-red-500/75' : 'border-[#d4b06b]'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-start justify-between gap-3 border-b px-4 py-3 ${
            isElite
              ? 'border-red-500/40 bg-gradient-to-r from-[#2c1215] via-[#211312] to-[#1a120e]'
              : 'border-[#c8a15a]/35 bg-[#221a12]'
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded border ${
                isElite
                  ? 'border-red-500/50 bg-[#1a0b0d]'
                  : 'border-[#c8a15a]/45 bg-[#120e0b]'
              }`}
            >
              <MonsterSpritePreview mobId={mob.id} size={60} animated />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3
                  className={`font-display text-base font-extrabold ${
                    isElite ? 'text-red-300' : 'text-[#fff4de]'
                  }`}
                >
                  {mob.name}
                </h3>
                {isMvp && (
                  <span className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                    MVP
                  </span>
                )}
                {!isMvp && isElite && (
                  <span className="rounded bg-red-700/90 px-1.5 py-0.5 text-[10px] font-black text-red-100">
                    MINI-BOSS
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-xs text-[#cbb89a]">
                Lv <span className="font-mono-num font-bold text-[#fef08a]">{mob.level}</span> ·{' '}
                {mob.size} · {mob.race} · {ELEMENT_LABELS[mob.element]} {mob.elementLevel}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-[#a89578]">
                {bestiaryEntry && (
                  <span className="font-mono-num font-bold text-[#fde68a]">
                    Derrotados: {bestiaryEntry.defeatedCount}
                  </span>
                )}
                {mob.behavior.length > 0 && (
                  <span>
                    {bestiaryEntry ? '· ' : ''}
                    {mob.behavior.join(' · ')}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              roAudio.playUiClose();
              onClose();
            }}
            aria-label="Fechar detalhes do monstro"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#c8a15a]/40 bg-[#18120c] text-[#d6be93] transition hover:border-[#fef08a] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div
          ref={bodyScrollRef}
          key={mob.id}
          className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 text-xs"
        >
          {/* Combat Stats */}
          <dl className="grid grid-cols-3 gap-2 font-mono-num">
            <div className="rounded border border-[#c8a15a]/25 bg-[#120e0a] px-2.5 py-2">
              <dt className="font-sans text-[10px] text-[#9c8b70]">HP</dt>
              <dd className="text-sm font-extrabold text-emerald-300">
                {mob.hp.toLocaleString()}
              </dd>
            </div>
            <div className="rounded border border-[#c8a15a]/25 bg-[#120e0a] px-2.5 py-2">
              <dt className="font-sans text-[10px] text-[#9c8b70]">ATK</dt>
              <dd className="text-sm font-extrabold text-rose-300">
                {mob.atkMin}–{mob.atkMax}
              </dd>
            </div>
            <div className="rounded border border-[#c8a15a]/25 bg-[#120e0a] px-2.5 py-2">
              <dt className="font-sans text-[10px] text-[#9c8b70]">DEF / MDEF</dt>
              <dd className="text-sm font-extrabold text-sky-300">
                {mob.def} / {mob.mdef}
              </dd>
            </div>
            <div className="rounded border border-[#c8a15a]/20 bg-[#120e0a] px-2.5 py-1.5">
              <dt className="font-sans text-[10px] text-[#9c8b70]">100% HIT</dt>
              <dd className="text-xs font-bold text-[#fff4de]">
                {mob.level + mob.stats.agi + 20}
              </dd>
            </div>
            <div className="rounded border border-[#c8a15a]/20 bg-[#120e0a] px-2.5 py-1.5">
              <dt className="font-sans text-[10px] text-[#9c8b70]">95% FLEE</dt>
              <dd className="text-xs font-bold text-[#fff4de]">
                {mob.level + mob.stats.dex + 75}
              </dd>
            </div>
            <div className="rounded border border-[#c8a15a]/20 bg-[#120e0a] px-2.5 py-1.5">
              <dt className="font-sans text-[10px] text-[#9c8b70]">ID</dt>
              <dd className="text-xs font-bold text-[#cbb89a]">#{mob.id}</dd>
            </div>
          </dl>

          {/* EXP vs Selected Character */}
          <div className="rounded border border-[#c8a15a]/25 bg-[#1e1711] px-3 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-[#f0c774]">
                EXP contra {selectedChar.name} (Lv {selectedChar.baseLevel})
              </span>
              <span
                className={`font-mono-num font-extrabold ${
                  expPen.mult >= 1
                    ? 'text-emerald-300'
                    : expPen.mult >= 0.7
                      ? 'text-amber-300'
                      : 'text-red-300'
                }`}
              >
                {expPen.pct}% EXP
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-num text-xs">
              <span className="text-[#fde68a]">
                Base: +{effBaseExp.toLocaleString()}
                {expPen.hasPenalty && (
                  <span className="ml-1 text-[10px] text-[#9c8b70] line-through">
                    {rawBaseExp.toLocaleString()}
                  </span>
                )}
              </span>
              <span className="text-sky-300">
                Job: +{effJobExp.toLocaleString()}
                {expPen.hasPenalty && (
                  <span className="ml-1 text-[10px] text-[#9c8b70] line-through">
                    {rawJobExp.toLocaleString()}
                  </span>
                )}
              </span>
            </div>
            {expPen.label && (
              <div className="mt-1 text-[10.5px] text-[#b9a78a]">{expPen.label}</div>
            )}
          </div>

          {/* Compact Elemental Table */}
          <div>
            <div className="mb-1.5 text-[11px] font-bold text-[#f0c774]">
              Tabela Elemental ({ELEMENT_LABELS[mob.element]} {mob.elementLevel})
            </div>
            <div className="grid grid-cols-5 gap-1 text-center text-[10px]">
              {ELEMENTS_ORDER.map((el) => {
                const pct = Math.round(
                  getPreRenewalElementMult(el, mob.element, mob.elementLevel) * 100
                );
                const cls =
                  pct > 100
                    ? 'text-emerald-400 font-extrabold'
                    : pct < 100
                      ? 'text-red-400 font-bold'
                      : 'text-[#d5c4a7]';
                return (
                  <div
                    key={el}
                    className="rounded border border-[#c8a15a]/20 bg-[#120e0a] px-1 py-1"
                  >
                    <div className="truncate text-[9px] text-[#9b896f]">{ELEMENT_LABELS[el]}</div>
                    <div className={`font-mono-num ${cls}`}>{pct}%</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Clickable Drops List */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#f0c774]">
                Drops ({mob.drops.length}) · Drop {dropRate}x
              </span>
              {onSelectItem && (
                <span className="text-[10px] text-[#a89578]">Clique no item para detalhes</span>
              )}
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {[...mob.drops]
                .sort((a, b) => {
                  if (b.baseRate !== a.baseRate) return b.baseRate - a.baseRate;
                  return (ITEMS_DB[a.itemId]?.name ?? '').localeCompare(
                    ITEMS_DB[b.itemId]?.name ?? ''
                  );
                })
                .map((d, idx) => {
                  const it = ITEMS_DB[d.itemId];
                  if (!it) return null;
                  const effRate = Math.min(100, d.baseRate * dropRate);
                  const discovered =
                    !bestiaryEntry || bestiaryEntry.discoveredDrops.includes(d.itemId);
                  return (
                    <button
                      key={`${d.itemId}-${idx}`}
                      type="button"
                      onClick={() => {
                        if (!onSelectItem) return;
                        roAudio.playUiOpen();
                        onSelectItem(d.itemId, effRate, `Drop de ${mob.name} (Lv ${mob.level}).`);
                      }}
                      className={`group flex items-center gap-2 rounded border px-2 py-1.5 text-left transition ${
                        onSelectItem ? 'cursor-pointer hover:brightness-115' : 'cursor-default'
                      } ${getItemCategorySurfaceClass(it.category)}`}
                    >
                      <img
                        src={it.icon}
                        alt={it.name}
                        referrerPolicy="no-referrer"
                        className="h-6 w-6 shrink-0 object-contain [image-rendering:pixelated]"
                      />
                      <div className="min-w-0 flex-1">
                        <div
                          className={`truncate text-[11px] font-bold ${
                            onSelectItem ? 'group-hover:underline' : ''
                          } ${getItemCategoryNameClass(it.category)}`}
                        >
                          {formatItemName(it)}
                        </div>
                        <div className="flex items-center gap-1.5 font-mono-num text-[10px] text-[#b9a78a]">
                          <span>{formatPct(effRate)}</span>
                          {bestiaryEntry && discovered && (
                            <span className="text-emerald-400">· Obtido</span>
                          )}
                        </div>
                      </div>
                      {onSelectItem && (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#9c8b70] group-hover:text-[#fef08a]" />
                      )}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* NEW: Maps Where This Monster Spawns (Clickable!) */}
          <div className="border-t border-[#c8a15a]/25 pt-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#f0c774]">
                <MapPin className="h-3.5 w-3.5" />
                <span>Mapas onde é encontrado ({foundInMaps.length})</span>
              </div>
              {onSelectMap && foundInMaps.length > 0 && (
                <span className="text-[10px] text-[#a89578]">Clique para abrir mapa</span>
              )}
            </div>

            {foundInMaps.length === 0 ? (
              <div className="flex items-center gap-2 rounded border border-[#c8a15a]/20 bg-[#120e0a] px-3 py-2 text-[11px] text-[#9c8b70]">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                <span>Este monstro não possui spawn registrado em mapas comuns.</span>
              </div>
            ) : (
              <div className="space-y-1.5">
                {foundInMaps.map((entry) => {
                  const statusStyle = getLevelBadgeStyle(entry.evalInfo.status);
                  const isIdeal = entry.evalInfo.status === 'ideal';
                  const rowInner = (
                    <>
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded border border-[#c8a15a]/40 bg-[#0d0a08]">
                        <img
                          src={entry.minimapUrl}
                          alt={entry.mapName}
                          className="h-full w-full object-cover [image-rendering:pixelated]"
                        />
                      </div>
                      <div className="min-w-0 flex-1 text-left">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-xs font-extrabold text-[#fff4de] group-hover:text-[#fef08a]">
                            {entry.mapName}
                          </span>
                          <span className="font-mono-num text-[10px] text-[#9c8b70]">
                            ({entry.mapId})
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                          <span className="font-mono-num rounded border border-[#c8a15a]/30 bg-[#140f0b] px-1.5 py-0.5 font-bold text-[#fde68a]">
                            Chance {formatPct(entry.spawnPct)}
                          </span>
                          <span className="font-mono-num rounded border border-[#c8a15a]/25 bg-[#140f0b] px-1.5 py-0.5 text-[#d6c7ad]">
                            Média Lv {entry.avgMobLevel}
                            {entry.minMobLevel !== entry.maxMobLevel
                              ? ` (${entry.minMobLevel}–${entry.maxMobLevel})`
                              : ''}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 font-bold ${statusStyle.borderClass} ${statusStyle.bgClass} ${statusStyle.textClass}`}
                          >
                            {isIdeal ? '★ Ideal' : entry.evalInfo.shortLabel}
                          </span>
                        </div>
                      </div>
                      {onSelectMap && (
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#b9a78a] group-hover:text-[#fef08a]" />
                      )}
                    </>
                  );

                  if (onSelectMap) {
                    return (
                      <button
                        key={entry.mapId}
                        type="button"
                        onClick={() => {
                          roAudio.playUiOpen();
                          onSelectMap(entry.mapId);
                        }}
                        className="group flex w-full items-center gap-2.5 rounded border border-[#c8a15a]/30 bg-[#1e1711] px-2.5 py-2 transition hover:border-[#f0c774] hover:bg-[#2a2017] cursor-pointer"
                      >
                        {rowInner}
                      </button>
                    );
                  }

                  return (
                    <div
                      key={entry.mapId}
                      className="flex items-center gap-2.5 rounded border border-[#c8a15a]/30 bg-[#1e1711] px-2.5 py-2"
                    >
                      {rowInner}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
