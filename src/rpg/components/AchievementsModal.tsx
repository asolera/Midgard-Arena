import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Coins,
  Compass,
  Crown,
  Gift,
  Skull,
  Sparkles,
  Store,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import { roAudio } from '../../game/audio';
import {
  ACHIEVEMENT_CATEGORY_LABELS,
  ACHIEVEMENT_TIER_META,
  AchievementCategory,
  EvaluatedAchievement,
  evaluateAllAchievements,
} from '../achievements';
import { AccountState } from '../types';

interface AchievementsModalProps {
  open: boolean;
  account: AccountState;
  onClose: () => void;
  onClaimAchievement: (achievementId: string) => void;
  onClaimAllAchievements: () => void;
  onOpenAchievementShop?: () => void;
}

type AchievementFilterTab = 'all' | 'claimable' | AchievementCategory;

function formatProgressValue(val: number, unit?: string): string {
  if (unit === 'z') {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(val % 1_000_000 === 0 ? 0 : 1)}M z`;
    if (val >= 1_000) return `${Math.floor(val / 1_000)}k z`;
    return `${val}z`;
  }
  return val.toLocaleString('pt-BR');
}

export function AchievementsModal({
  open,
  account,
  onClose,
  onClaimAchievement,
  onClaimAllAchievements,
  onOpenAchievementShop,
}: AchievementsModalProps) {
  const [activeTab, setActiveTab] = useState<AchievementFilterTab>('all');
  const [hideClaimed, setHideClaimed] = useState(false);

  const summary = useMemo(() => evaluateAllAchievements(account), [account]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        roAudio.playUiClose();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const tabCounts = useMemo(() => {
    const counts: Record<AchievementFilterTab, number> = {
      all: summary.items.length,
      claimable: summary.claimableCount,
      maps: 0,
      bestiary: 0,
      classes: 0,
      collection: 0,
      arena: 0,
    };
    for (const item of summary.items) {
      counts[item.def.category] += 1;
    }
    return counts;
  }, [summary]);

  const filteredItems = useMemo<EvaluatedAchievement[]>(() => {
    const list = summary.items.filter((entry) => {
      if (activeTab === 'claimable') return entry.claimable;
      if (activeTab !== 'all' && entry.def.category !== activeTab) return false;
      if (hideClaimed && entry.claimed) return false;
      return true;
    });
    // Always float claimable achievements to the top, then in-progress by completion %, then claimed
    return [...list].sort((a, b) => {
      const rank = (e: EvaluatedAchievement) => (e.claimable ? 0 : !e.claimed ? 1 : 2);
      const ra = rank(a);
      const rb = rank(b);
      if (ra !== rb) return ra - rb;
      if (ra === 1 && b.pct !== a.pct) return b.pct - a.pct;
      return 0;
    });
  }, [summary.items, activeTab, hideClaimed]);

  if (!open) return null;

  const overallPct =
    summary.items.length > 0
      ? Math.round((summary.unlockedCount / summary.items.length) * 100)
      : 0;
  const currentAp = account.achievementPoints ?? 0;

  const tabs: { id: AchievementFilterTab; label: string }[] = [
    { id: 'all', label: `Todas (${tabCounts.all})` },
    { id: 'claimable', label: `Resgatáveis (${tabCounts.claimable})` },
    { id: 'maps', label: `${ACHIEVEMENT_CATEGORY_LABELS.maps} (${tabCounts.maps})` },
    { id: 'bestiary', label: `${ACHIEVEMENT_CATEGORY_LABELS.bestiary} (${tabCounts.bestiary})` },
    { id: 'classes', label: `${ACHIEVEMENT_CATEGORY_LABELS.classes} (${tabCounts.classes})` },
    {
      id: 'collection',
      label: `${ACHIEVEMENT_CATEGORY_LABELS.collection} (${tabCounts.collection})`,
    },
    { id: 'arena', label: `${ACHIEVEMENT_CATEGORY_LABELS.arena} (${tabCounts.arena})` },
  ];

  const getCategoryIcon = (cat: AchievementCategory) => {
    switch (cat) {
      case 'maps':
        return <Compass className="h-3.5 w-3.5 text-emerald-300" />;
      case 'bestiary':
        return <Skull className="h-3.5 w-3.5 text-rose-300" />;
      case 'classes':
        return <Crown className="h-3.5 w-3.5 text-sky-300" />;
      case 'collection':
        return <Coins className="h-3.5 w-3.5 text-amber-300" />;
      case 'arena':
        return <Swords className="h-3.5 w-3.5 text-orange-300" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Conquistas de Midgard"
      className="fixed inset-0 z-[55] flex items-center justify-center bg-black/80 p-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:p-4"
      onClick={() => {
        roAudio.playUiClose();
        onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[94dvh] max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border-2 border-[#d4b06b] bg-[#16110c] text-[#f5efe6] shadow-2xl sm:h-[90dvh] sm:max-h-[90dvh]"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#c8a15a]/35 bg-gradient-to-r from-[#241b11] via-[#2c2114] to-[#1d150e] px-3 py-2 sm:gap-3 sm:px-4 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#f0c774]/70 bg-gradient-to-b from-[#493414] to-[#281c0c] text-[#fef08a] shadow-inner sm:h-10 sm:w-10">
              <Trophy className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display truncate text-xs font-extrabold tracking-wide text-[#fff4de] sm:text-base">
                Conquistas & Álbum de Midgard
              </h2>
              <p className="hidden text-[11px] text-[#cbb89a] sm:block">
                Complete metas pelo continente para ganhar{' '}
                <strong className="text-[#fef08a]">Pontos de Conquista (AP)</strong> e trocar por
                Headgears, Caixas e Álbum de Cartas!
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* AP Balance Pill */}
            <div className="flex items-center gap-1 rounded-md border border-amber-400/65 bg-[#2a1e0d] px-2 py-1 sm:gap-1.5 sm:px-2.5 sm:py-1.5">
              <Award className="h-3.5 w-3.5 text-amber-300 sm:h-4 sm:w-4" />
              <div className="leading-tight">
                <div className="hidden text-[9px] font-bold uppercase tracking-wider text-amber-200/75 sm:block">
                  Saldo AP
                </div>
                <div className="font-mono-num text-[11px] font-extrabold text-[#fef08a] sm:text-xs">
                  {currentAp.toLocaleString('pt-BR')} AP
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                roAudio.playUiClose();
                onClose();
              }}
              aria-label="Fechar conquistas"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#c8a15a]/40 bg-[#18120c] text-[#d6be93] transition hover:border-[#fef08a] hover:text-white cursor-pointer sm:h-9 sm:w-9"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Summary Progress Strip + Claim All + NPC Shortcut */}
        <div className="shrink-0 space-y-1.5 border-b border-[#c8a15a]/25 bg-[#1b140e] px-3 py-2 sm:space-y-2.5 sm:px-4 sm:py-3">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-2.5">
            <div className="min-w-[160px] flex-1">
              <div className="mb-1 flex items-center justify-between gap-2 text-[10.5px] sm:text-[11px]">
                <span className="truncate font-bold text-[#e5d8c3]">
                  Progresso:{' '}
                  <strong className="font-mono-num text-[#fef08a]">
                    {summary.unlockedCount}/{summary.items.length}
                  </strong>{' '}
                  ({overallPct}%)
                </span>
                <span className="font-mono-num hidden text-[10.5px] text-[#b9a78a] sm:inline">
                  {summary.earnedPointsTotal.toLocaleString('pt-BR')} /{' '}
                  {summary.totalPossiblePoints.toLocaleString('pt-BR')} AP resgatados
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full border border-[#c8a15a]/35 bg-[#100c08] sm:h-2.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-200 transition-all duration-300"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:gap-2">
              {summary.claimableCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    roAudio.playRewardClaim();
                    onClaimAllAchievements();
                  }}
                  className="flex items-center gap-1 rounded-md border border-amber-300 bg-gradient-to-b from-amber-500 to-amber-700 px-2.5 py-1 text-[11px] font-extrabold text-[#160f06] shadow-[0_0_16px_rgba(251,191,36,0.45)] transition hover:brightness-110 active:scale-[0.98] cursor-pointer sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs"
                >
                  <Gift className="h-3.5 w-3.5" />
                  Resgatar (+{summary.claimablePoints} AP)
                </button>
              )}

              {onOpenAchievementShop && (
                <button
                  type="button"
                  onClick={() => {
                    roAudio.playUiOpen();
                    onOpenAchievementShop();
                  }}
                  className="flex items-center gap-1 rounded-md border border-purple-300/80 bg-gradient-to-b from-[#462163] to-[#27113b] px-2.5 py-1 text-[11px] font-extrabold text-purple-100 shadow-[0_0_12px_rgba(168,85,247,0.3)] transition hover:border-purple-200 hover:brightness-115 active:scale-[0.98] cursor-pointer sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs"
                >
                  <Store className="h-3.5 w-3.5 text-amber-300" />
                  Loja AP
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Tabs + Hide Claimed toggle (Single scrollable row on mobile) */}
          <div className="flex items-center justify-between gap-2 border-t border-[#c8a15a]/20 pt-1.5 sm:flex-wrap sm:pt-2">
            <div className="flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                const isClaimTab = tab.id === 'claimable';
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      roAudio.playUiTab();
                      setActiveTab(tab.id);
                    }}
                    className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded border px-2 py-1 text-[10.5px] font-bold transition cursor-pointer sm:px-2.5 sm:text-[11px] ${
                      active
                        ? isClaimTab
                          ? 'border-amber-300 bg-[#3f2c0d] text-amber-100'
                          : 'border-[#fef08a] bg-[#362816] text-[#fef08a]'
                        : isClaimTab && tabCounts.claimable > 0
                          ? 'border-amber-400/60 bg-[#2a1f0c] text-amber-200 hover:border-amber-300'
                          : 'border-[#c8a15a]/30 bg-[#140f0b] text-[#b9a78a] hover:border-[#c8a15a]/70 hover:text-[#fff4de]'
                    }`}
                  >
                    {isClaimTab && tabCounts.claimable > 0 && (
                      <Sparkles className="h-3 w-3 text-amber-300" />
                    )}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {activeTab !== 'claimable' && (
              <label className="flex shrink-0 items-center gap-1 text-[10.5px] font-semibold whitespace-nowrap text-[#cbb89a] cursor-pointer select-none sm:gap-1.5 sm:text-[11px]">
                <input
                  type="checkbox"
                  checked={hideClaimed}
                  onChange={(e) => setHideClaimed(e.target.checked)}
                  className="h-3.5 w-3.5 accent-amber-400 cursor-pointer"
                />
                <span className="sm:hidden">Ocultar</span>
                <span className="hidden sm:inline">Ocultar resgatadas</span>
              </label>
            )}
          </div>
        </div>

        {/* Achievements List */}
        <div className="min-h-0 flex-1 overflow-y-auto p-2.5 pb-6 sm:p-4">
          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-[#c8a15a]/25 bg-[#120e0a] px-6 py-12 text-center">
              <Trophy className="h-8 w-8 text-[#8e7c62]" />
              <p className="mt-2 text-sm font-bold text-[#e5d8c3]">
                {activeTab === 'claimable'
                  ? 'Nenhuma conquista pronta para resgate no momento'
                  : 'Nenhuma conquista neste filtro'}
              </p>
              <p className="mt-1 text-xs text-[#9c8b70]">
                Continue explorando mapas, derrotando MVPs, evoluindo classes e colecionando cartas!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filteredItems.map((entry) => {
                const { def, current, target, pct, claimed, claimable } = entry;
                const tierMeta = ACHIEVEMENT_TIER_META[def.tier];
                return (
                  <div
                    key={def.id}
                    className={`flex flex-col justify-between gap-2.5 rounded-lg border p-3 transition ${
                      claimable
                        ? 'border-amber-300/85 bg-gradient-to-br from-[#2f230e] via-[#221a0f] to-[#17110b] shadow-[0_0_16px_rgba(251,191,36,0.18)]'
                        : claimed
                          ? 'border-emerald-500/35 bg-[#141c15]/90'
                          : `${tierMeta.borderClass} bg-[#1a140f]`
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {getCategoryIcon(def.category)}
                          <h3 className="truncate text-xs font-extrabold text-[#fff4de]">
                            {def.title}
                          </h3>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider ${tierMeta.badgeClass}`}
                          >
                            {tierMeta.label}
                          </span>
                          <span className="font-mono-num rounded border border-amber-400/50 bg-[#2a1e0e] px-1.5 py-0.5 text-[10px] font-extrabold text-[#fef08a]">
                            +{def.points} AP
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] leading-snug text-[#cbb89a]">{def.description}</p>
                    </div>

                    <div className="space-y-1.5">
                      {/* Progress bar */}
                      <div className="flex items-center justify-between text-[10.5px]">
                        <span className="font-mono-num font-bold text-[#e5d8c3]">
                          {formatProgressValue(current, def.unitLabel)} /{' '}
                          {formatProgressValue(target, def.unitLabel)}
                          {def.unitLabel && def.unitLabel !== 'z' ? ` ${def.unitLabel}` : ''}
                        </span>
                        <span
                          className={`font-mono-num font-bold ${
                            claimed
                              ? 'text-emerald-300'
                              : claimable
                                ? 'text-amber-300'
                                : 'text-[#9e8d72]'
                          }`}
                        >
                          {pct}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full border border-[#c8a15a]/25 bg-[#0f0b08]">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            claimed ? 'bg-emerald-500' : tierMeta.barClass
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      {/* Claim / Status Row */}
                      <div className="flex items-center justify-between pt-0.5">
                        <span className="text-[10px] text-[#8f7e64]">
                          {ACHIEVEMENT_CATEGORY_LABELS[def.category]}
                        </span>

                        {claimable ? (
                          <button
                            type="button"
                            onClick={() => {
                              roAudio.playRewardClaim();
                              onClaimAchievement(def.id);
                            }}
                            className="flex items-center gap-1 rounded border border-amber-200 bg-gradient-to-b from-amber-500 to-amber-700 px-2.5 py-1 text-[11px] font-extrabold text-[#160f06] shadow transition hover:brightness-110 active:scale-[0.98] cursor-pointer"
                          >
                            <Sparkles className="h-3 w-3" />
                            Resgatar +{def.points} AP
                          </button>
                        ) : claimed ? (
                          <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 text-[10.5px] font-bold text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            Resgatada
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#9c8b70]">
                            <Check className="h-3 w-3 opacity-30" />
                            Em progresso
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer tip (hidden on mobile so it never overlaps or steals vertical space from items) */}
        <div className="hidden shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#c8a15a]/30 bg-[#1d1610] px-4 py-2 text-[11px] text-[#cbb89a] sm:flex">
          <span>
            💡 Visite o NPC <strong className="text-[#fef08a]">Mestre das Conquistas</strong> em
            qualquer cidade para gastar seus AP em Headgears, Old Blue/Violet Box e Old Card Album.
          </span>
          <span className="font-mono-num text-[10.5px] text-[#9e8d72]">
            {account.characters.length}/15 personagens na conta
          </span>
        </div>
      </div>
    </div>
  );
}
