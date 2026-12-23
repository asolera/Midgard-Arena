import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Coins,
  Crown,
  Flame,
  Gift,
  Lock,
  MapPin,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { roAudio } from '../../game/audio';
import {
  ARENA_BOSS_DROP_RATE,
  ARENA_TIERS,
  ArenaBossEntry,
  ArenaMode,
  ArenaTierDef,
  getArenaBossesByCategory,
  getNextRecommendedArenaTier,
  isArenaBossUnlocked,
  isArenaTierUnlocked,
} from '../arena';
import { EXP_RATE_MULTIPLIER, ITEMS_DB, JOB_META, MAPS_DB } from '../database';
import { computeRpgDerivedStats, formatItemWithRefine } from '../formulas';
import { AccountState, EquipSlot, PlayerCharacter } from '../types';
import { HeroSpritePreview } from './HeroSpritePreview';
import { MonsterSpritePreview } from './MonsterSpritePreview';
import {
  getItemCategoryNameClass,
  getItemCategorySurfaceClass,
} from './itemCategoryStyles';

interface ArenaModalProps {
  open: boolean;
  account: AccountState;
  partyMembers: PlayerCharacter[];
  adminMode?: boolean;
  initialMode?: ArenaMode;
  initialTier?: number | null;
  initialBossMobId?: number | null;
  onClose: () => void;
  onStartArenaMatch: (tier: number) => void;
  onStartArenaBossMatch: (mobId: number) => void;
  onOpenPartyWindow?: () => void;
}

const INSPECT_EQUIP_SLOTS: EquipSlot[] = [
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

function formatDropChance(baseRate: number, multiplier: number): string {
  const eff = Math.min(100, baseRate * multiplier);
  if (eff >= 100) return '100%';
  if (eff >= 10) return `${eff.toFixed(1).replace(/\.0$/, '')}%`;
  return `${eff.toFixed(2).replace(/0$/, '').replace(/\.$/, '')}%`;
}

export function ArenaModal({
  open,
  account,
  partyMembers,
  adminMode = false,
  initialMode = 'pvp',
  initialTier = null,
  initialBossMobId = null,
  onClose,
  onStartArenaMatch,
  onStartArenaBossMatch,
  onOpenPartyWindow,
}: ArenaModalProps) {
  const clearedTiers = account.arenaClearedTiers ?? [];
  const clearedSet = useMemo(() => new Set(clearedTiers), [clearedTiers]);
  const defeatedBossSet = useMemo(
    () => new Set(account.arenaDefeatedBossIds ?? []),
    [account.arenaDefeatedBossIds]
  );

  const minibossList = useMemo(() => getArenaBossesByCategory('miniboss'), []);
  const mvpList = useMemo(() => getArenaBossesByCategory('mvp'), []);

  const [mode, setMode] = useState<ArenaMode>(initialMode);
  const [selectedTier, setSelectedTier] = useState<number>(() =>
    initialTier ?? getNextRecommendedArenaTier(clearedTiers)
  );
  const [selectedMinibossId, setSelectedMinibossId] = useState<number>(
    () => minibossList[0]?.mobId ?? 0
  );
  const [selectedMvpId, setSelectedMvpId] = useState<number>(
    () => mvpList[0]?.mobId ?? 0
  );

  const detailScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    setSelectedTier(initialTier ?? getNextRecommendedArenaTier(account.arenaClearedTiers));
    if (initialBossMobId) {
      if (minibossList.some((b) => b.mobId === initialBossMobId)) {
        setSelectedMinibossId(initialBossMobId);
      } else if (mvpList.some((b) => b.mobId === initialBossMobId)) {
        setSelectedMvpId(initialBossMobId);
      }
    } else {
      // Pick first unlocked & unclaimed boss if available
      const firstRecMini =
        minibossList.find(
          (b) =>
            isArenaBossUnlocked(b, account.mapCompletedDifficulties, adminMode) &&
            !defeatedBossSet.has(b.mobId)
        ) ??
        minibossList.find((b) =>
          isArenaBossUnlocked(b, account.mapCompletedDifficulties, adminMode)
        ) ??
        minibossList[0];
      if (firstRecMini) setSelectedMinibossId(firstRecMini.mobId);

      const firstRecMvp =
        mvpList.find(
          (b) =>
            isArenaBossUnlocked(b, account.mapCompletedDifficulties, adminMode) &&
            !defeatedBossSet.has(b.mobId)
        ) ??
        mvpList.find((b) =>
          isArenaBossUnlocked(b, account.mapCompletedDifficulties, adminMode)
        ) ??
        mvpList[0];
      if (firstRecMvp) setSelectedMvpId(firstRecMvp.mobId);
    }
  }, [
    open,
    initialMode,
    initialTier,
    initialBossMobId,
    account.arenaClearedTiers,
    account.mapCompletedDifficulties,
    adminMode,
    defeatedBossSet,
    minibossList,
    mvpList,
  ]);

  // Scroll right detail panel to top instantaneously when switching mode or selection
  useEffect(() => {
    if (detailScrollRef.current) {
      detailScrollRef.current.scrollTop = 0;
    }
  }, [mode, selectedTier, selectedMinibossId, selectedMvpId, open]);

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

  if (!open) return null;

  const activeTierDef: ArenaTierDef =
    ARENA_TIERS.find((t) => t.tier === selectedTier) ?? ARENA_TIERS[0];
  const isPvpUnlocked = isArenaTierUnlocked(activeTierDef.tier, clearedTiers, adminMode);
  const isPvpCleared = clearedSet.has(activeTierDef.tier);
  const arenaMapName = MAPS_DB[activeTierDef.arenaMapId]?.name ?? activeTierDef.arenaMapId;
  const totalPvpWins = account.arenaTotalWins ?? 0;

  const minibossDefeatedCount = minibossList.filter((b) => defeatedBossSet.has(b.mobId)).length;
  const mvpDefeatedCount = mvpList.filter((b) => defeatedBossSet.has(b.mobId)).length;
  const minibossUnlockedCount = minibossList.filter((b) =>
    isArenaBossUnlocked(b, account.mapCompletedDifficulties, adminMode)
  ).length;
  const mvpUnlockedCount = mvpList.filter((b) =>
    isArenaBossUnlocked(b, account.mapCompletedDifficulties, adminMode)
  ).length;

  const activeBossList: ArenaBossEntry[] = mode === 'mvp' ? mvpList : minibossList;
  const activeBossId = mode === 'mvp' ? selectedMvpId : selectedMinibossId;
  const activeBossEntry: ArenaBossEntry | undefined =
    activeBossList.find((b) => b.mobId === activeBossId) ?? activeBossList[0];
  const isBossUnlocked = activeBossEntry
    ? isArenaBossUnlocked(activeBossEntry, account.mapCompletedDifficulties, adminMode)
    : false;
  const isBossClaimed = activeBossEntry ? defeatedBossSet.has(activeBossEntry.mobId) : false;

  const partyStrip = (
    <div className="rounded-lg border border-emerald-400/35 bg-[#111914] p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
          <Users className="h-3.5 w-3.5" />
          Seu Time na Arena ({partyMembers.length}/4 heróis)
        </span>
        {onOpenPartyWindow && (
          <button
            type="button"
            onClick={() => {
              roAudio.playUiOpen();
              onClose();
              onOpenPartyWindow();
            }}
            className="rounded border border-emerald-400/45 bg-[#16261d] px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-200 hover:border-emerald-300 cursor-pointer"
          >
            Gerenciar Grupo
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {partyMembers.map((m) => (
          <div
            key={m.id}
            className="flex items-center gap-2 rounded border border-emerald-400/25 bg-[#17231b] px-2 py-1.5"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#c8a15a]/30 bg-[#100d0a] overflow-hidden">
              <HeroSpritePreview
                job={m.job}
                gender={m.gender}
                hairStyle={m.hairStyle}
                hairColor={m.hairColor}
                headTopId={m.equipment.headTop}
                headMidId={m.equipment.headMid}
                headLowId={m.equipment.headLow}
                width={38}
                height={38}
              />
            </div>
            <div className="min-w-0">
              <div className="truncate text-[11px] font-extrabold text-[#fff4de]">{m.name}</div>
              <div className="truncate text-[10px] text-emerald-200/80">
                {JOB_META[m.job].name} Lv{m.baseLevel}
              </div>
            </div>
          </div>
        ))}
      </div>

      {mode === 'pvp' && partyMembers.length < 4 && (
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-200/90">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          Você está com {partyMembers.length} herói(s) no grupo contra 4 da CPU. Ainda pode lutar,
          ou libere/adicione mais slots de grupo!
        </div>
      )}
      <div className="mt-1.5 text-[10.5px] text-[#9eb8a8]">
        Regras da Arena: todos entram com 100% de HP/SP, sem perda de EXP nem tempo de espera em
        caso de derrota.
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Arena de Combate"
      className="fixed inset-0 z-[55] flex items-center justify-center bg-black/80 p-2 sm:p-4"
      onClick={() => {
        roAudio.playUiClose();
        onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border-2 border-[#d4b06b] bg-[#16110c] text-[#f5efe6] shadow-2xl"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c8a15a]/35 bg-gradient-to-r from-[#2c1512] via-[#341a14] to-[#1e130e] px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-orange-400/75 bg-gradient-to-b from-[#5c2414] to-[#2e100a] text-amber-300 shadow-inner">
              {mode === 'mvp' ? (
                <Crown className="h-5 w-5" />
              ) : mode === 'miniboss' ? (
                <Flame className="h-5 w-5" />
              ) : (
                <Swords className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-sm font-extrabold tracking-wide text-[#fff4de] sm:text-base">
                  {mode === 'pvp'
                    ? 'Arena — Modo PvP (4v4 vs CPU)'
                    : mode === 'miniboss'
                      ? 'Arena — Modo Miniboss (Drop 20x)'
                      : 'Arena — Modo MVP (Drop 20x)'}
                </h2>
                {mode !== 'pvp' && (
                  <span className="rounded border border-amber-400/60 bg-amber-950/75 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
                    Drop {ARENA_BOSS_DROP_RATE}x • Recompensa Única
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#cbb89a]">
                {mode === 'pvp'
                  ? 'Enfrente 10 equipes fixas do Nível 10 ao 99 Transcendente e resgate recompensas únicas por nível.'
                  : mode === 'miniboss'
                    ? 'Conclua o modo Insano de um mapa onde o Miniboss aparece para liberá-lo aqui. 1ª vitória garante EXP + Drops 20x!'
                    : 'Conclua o modo Insano de um mapa onde o MVP aparece para liberá-lo aqui. 1ª vitória garante EXP + Drops 20x!'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-md border border-amber-400/55 bg-[#24190d] px-2.5 py-1.5">
              <Trophy className="h-4 w-4 text-amber-300" />
              <div className="leading-tight">
                <div className="text-[9px] font-bold uppercase tracking-wider text-amber-200/75">
                  {mode === 'pvp' ? 'PvP' : mode === 'miniboss' ? 'Minibosses' : 'MVPs'}
                </div>
                <div className="font-mono-num text-xs font-extrabold text-[#fef08a]">
                  {mode === 'pvp'
                    ? `${clearedTiers.length}/${ARENA_TIERS.length} · ${totalPvpWins} vit.`
                    : mode === 'miniboss'
                      ? `${minibossDefeatedCount}/${minibossList.length} venc.`
                      : `${mvpDefeatedCount}/${mvpList.length} venc.`}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                roAudio.playUiClose();
                onClose();
              }}
              aria-label="Fechar Arena"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#c8a15a]/40 bg-[#18120c] text-[#d6be93] transition hover:border-[#fef08a] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mode Selector Tabs: PvP | Miniboss | MVP */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-[#c8a15a]/30 bg-[#140f0b] px-3 py-2">
          <button
            type="button"
            onClick={() => {
              roAudio.playUiTab();
              setMode('pvp');
            }}
            className={`flex items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs font-extrabold transition cursor-pointer ${
              mode === 'pvp'
                ? 'border-amber-300 bg-gradient-to-b from-[#4a2b14] to-[#2d180b] text-[#fef08a] shadow-[0_0_12px_rgba(251,191,36,0.2)]'
                : 'border-[#c8a15a]/25 bg-[#1b140e] text-[#cbb89a] hover:border-[#f0c774]/60 hover:text-white'
            }`}
          >
            <Swords className="h-3.5 w-3.5 shrink-0" />
            <span>PvP</span>
            <span className="font-mono-num hidden rounded bg-black/45 px-1.5 py-0.2 text-[10px] sm:inline">
              {clearedTiers.length}/{ARENA_TIERS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              roAudio.playUiTab();
              setMode('miniboss');
            }}
            className={`flex items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs font-extrabold transition cursor-pointer ${
              mode === 'miniboss'
                ? 'border-orange-400 bg-gradient-to-b from-[#4d1f14] to-[#2c110b] text-orange-100 shadow-[0_0_12px_rgba(249,115,22,0.25)]'
                : 'border-[#c8a15a]/25 bg-[#1b140e] text-[#cbb89a] hover:border-orange-400/60 hover:text-white'
            }`}
          >
            <Flame className="h-3.5 w-3.5 shrink-0 text-orange-400" />
            <span>Miniboss</span>
            <span className="font-mono-num hidden rounded bg-black/45 px-1.5 py-0.2 text-[10px] sm:inline">
              {minibossDefeatedCount}/{minibossList.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              roAudio.playUiTab();
              setMode('mvp');
            }}
            className={`flex items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs font-extrabold transition cursor-pointer ${
              mode === 'mvp'
                ? 'border-red-400 bg-gradient-to-b from-[#54141a] to-[#2f0b10] text-red-100 shadow-[0_0_14px_rgba(239,68,68,0.3)]'
                : 'border-[#c8a15a]/25 bg-[#1b140e] text-[#cbb89a] hover:border-red-400/60 hover:text-white'
            }`}
          >
            <Crown className="h-3.5 w-3.5 shrink-0 text-red-400" />
            <span>MVP</span>
            <span className="font-mono-num hidden rounded bg-black/45 px-1.5 py-0.2 text-[10px] sm:inline">
              {mvpDefeatedCount}/{mvpList.length}
            </span>
          </button>
        </div>

        {/* ==================== PVP MODE ==================== */}
        {mode === 'pvp' ? (
          <div className="flex min-h-0 flex-1 flex-col md:flex-row">
            {/* Left Column: 10 Opponent Tiers */}
            <div className="flex max-h-[34dvh] shrink-0 flex-col border-b border-[#c8a15a]/25 bg-[#120e0a] md:max-h-none md:w-80 md:border-r md:border-b-0">
              <div className="border-b border-[#c8a15a]/20 bg-[#1a140e] px-3 py-2 text-[10.5px] font-extrabold uppercase tracking-wider text-[#d6be93]">
                Escada de Adversários (10 Níveis)
              </div>
              <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
                {ARENA_TIERS.map((tier) => {
                  const unlocked = isArenaTierUnlocked(tier.tier, clearedTiers, adminMode);
                  const cleared = clearedSet.has(tier.tier);
                  const isSelected = tier.tier === activeTierDef.tier;
                  return (
                    <button
                      key={tier.tier}
                      type="button"
                      onClick={() => {
                        roAudio.playUiTab();
                        setSelectedTier(tier.tier);
                      }}
                      className={`w-full rounded-lg border px-2.5 py-2 text-left transition cursor-pointer ${
                        isSelected
                          ? 'border-amber-300 bg-gradient-to-r from-[#342312] to-[#23180e] shadow-[0_0_12px_rgba(251,191,36,0.2)]'
                          : unlocked
                            ? 'border-[#c8a15a]/30 bg-[#19130e] hover:border-[#f0c774]/70 hover:bg-[#221912]'
                            : 'border-[#c8a15a]/15 bg-[#14100c] opacity-65 hover:opacity-85'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={`font-mono-num flex h-5 min-w-[1.5rem] items-center justify-center rounded border px-1 text-[10px] font-extrabold ${tier.accentClass}`}
                          >
                            #{tier.tier}
                          </span>
                          <span className="truncate text-xs font-extrabold text-[#fff4de]">
                            {tier.title}
                          </span>
                        </div>
                        <span className="font-mono-num shrink-0 rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-bold text-[#fde68a]">
                          Lv {tier.level}
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px]">
                        <span className="truncate text-[#a8967a]">
                          {tier.team.map((h) => JOB_META[h.job].name).join(' · ')}
                        </span>
                        {cleared ? (
                          <span className="inline-flex shrink-0 items-center gap-0.5 font-bold text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            Vencido
                          </span>
                        ) : unlocked ? (
                          <span className="inline-flex shrink-0 items-center gap-0.5 font-bold text-amber-300">
                            <Sparkles className="h-3 w-3" />
                            Livre
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-0.5 font-bold text-[#948369]">
                            <Lock className="h-3 w-3" />
                            Nv.{tier.tier - 1}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Selected Tier Detail + Squads + Start Button */}
            <div className="flex min-h-0 flex-1 flex-col bg-[#16110c]">
              <div ref={detailScrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
                {/* Tier Banner */}
                <div className="rounded-lg border border-[#c8a15a]/40 bg-gradient-to-r from-[#241911] via-[#2c1e13] to-[#1c140e] p-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${activeTierDef.accentClass}`}
                        >
                          Nível {activeTierDef.tier} · {activeTierDef.rankLabel}
                        </span>
                        <span className="font-mono-num rounded border border-amber-400/45 bg-[#1a130b] px-2 py-0.5 text-[10.5px] font-bold text-[#fef08a]">
                          Time CPU Lv {activeTierDef.level}
                        </span>
                        <span className="text-[10.5px] text-[#b9a78a]">
                          Arena: <strong className="text-[#e5d8c3]">{arenaMapName}</strong>
                        </span>
                      </div>
                      <h3 className="font-display mt-1.5 text-base font-extrabold text-[#fff4de] sm:text-lg">
                        {activeTierDef.title} — {activeTierDef.subtitle}
                      </h3>
                    </div>

                    {isPvpCleared && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/60 bg-emerald-950/70 px-2.5 py-1 text-[10.5px] font-extrabold text-emerald-200">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Derrotado · Revanche Livre
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#d6c6ac]">
                    {activeTierDef.strategyNote}
                  </p>
                </div>

                {/* First Clear Rewards */}
                <div
                  className={`rounded-lg border p-3 ${
                    isPvpCleared
                      ? 'border-emerald-400/30 bg-[#121a15]'
                      : 'border-amber-400/50 bg-[#22190d]'
                  }`}
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#fef08a]">
                      <Gift className="h-3.5 w-3.5 text-amber-300" />
                      Recompensa de 1ª Vitória (Única)
                    </span>
                    <span
                      className={`text-[10.5px] font-bold ${
                        isPvpCleared ? 'text-emerald-300' : 'text-amber-200/85'
                      }`}
                    >
                      {isPvpCleared
                        ? 'Já resgatada! Você pode repetir este nível quantas vezes quiser.'
                        : 'Vença este nível pela 1ª vez para receber tudo abaixo!'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num inline-flex items-center gap-1 rounded border border-amber-400/45 bg-[#171109] px-2.5 py-1 text-xs font-bold text-[#fde68a]">
                      <Coins className="h-3.5 w-3.5 text-amber-300" />
                      {activeTierDef.rewards.zeny.toLocaleString('pt-BR')} z
                    </span>
                    <span className="font-mono-num inline-flex items-center gap-1 rounded border border-purple-400/45 bg-[#1e122b] px-2.5 py-1 text-xs font-bold text-purple-200">
                      <Award className="h-3.5 w-3.5 text-amber-300" />
                      +{activeTierDef.rewards.achievementPoints} AP
                    </span>
                    {activeTierDef.rewards.items.map((it) => {
                      const def = ITEMS_DB[it.itemId];
                      if (!def) return null;
                      return (
                        <span
                          key={`tier_rew_${it.itemId}`}
                          className="inline-flex items-center gap-1.5 rounded border border-[#c8a15a]/45 bg-[#18120c] px-2.5 py-1 text-xs font-bold text-[#fff4de]"
                        >
                          <img
                            src={def.icon}
                            alt={def.name}
                            className="h-4 w-4 [image-rendering:pixelated]"
                          />
                          {def.name} ×{it.quantity}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* CPU 4-Hero Formation Scout */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-300">
                      <Shield className="h-3.5 w-3.5" />
                      Formação Adversária (4 Heróis CPU)
                    </h4>
                    <span className="text-[10.5px] text-[#a8967a]">
                      Equipamentos balanceados ao nível
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {activeTierDef.team.map((hero) => {
                      const derived = computeRpgDerivedStats(hero);
                      const eqIcons = INSPECT_EQUIP_SLOTS.map((slot) => {
                        const itemId = hero.equipment[slot];
                        if (!itemId) return null;
                        const def = ITEMS_DB[itemId];
                        if (!def) return null;
                        const ref = hero.equippedRefines?.[slot] ?? 0;
                        return { slot, def, ref };
                      }).filter((x): x is NonNullable<typeof x> => Boolean(x));

                      return (
                        <div
                          key={hero.id}
                          className="rounded-lg border border-rose-400/30 bg-[#1b1212] p-2.5"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-[#c8a15a]/35 bg-[#110d0a] overflow-hidden">
                              <HeroSpritePreview
                                job={hero.job}
                                gender={hero.gender}
                                hairStyle={hero.hairStyle}
                                hairColor={hero.hairColor}
                                headTopId={hero.equipment.headTop}
                                headMidId={hero.equipment.headMid}
                                headLowId={hero.equipment.headLow}
                                width={48}
                                height={48}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="truncate text-xs font-extrabold text-[#fff4de]">
                                  {hero.name}
                                </span>
                                <span className="font-mono-num shrink-0 rounded bg-rose-950/80 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                                  Lv {hero.baseLevel}
                                </span>
                              </div>
                              <div className="text-[11px] font-semibold text-amber-200/90">
                                {JOB_META[hero.job].name}
                              </div>
                              <div className="mt-0.5 flex flex-wrap gap-2 font-mono-num text-[10px] text-[#cbb89a]">
                                <span>
                                  HP {Math.round(derived.maxHp * 1.25).toLocaleString('pt-BR')}
                                </span>
                                <span>ATK {derived.statusAtk + derived.weaponAtkMax}</span>
                                <span>MATK {derived.matkMax}</span>
                                <span>DEF {derived.hardDef}</span>
                              </div>
                            </div>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-rose-400/15 pt-2">
                            {eqIcons.map(({ slot, def, ref }) => (
                              <span
                                key={`${hero.id}_${slot}`}
                                title={formatItemWithRefine(def.name, ref)}
                                className="inline-flex items-center gap-0.5 rounded border border-[#c8a15a]/30 bg-[#120e0b] px-1 py-0.5 text-[9.5px] text-[#e5d8c3]"
                              >
                                <img
                                  src={def.icon}
                                  alt={def.name}
                                  className="h-3.5 w-3.5 [image-rendering:pixelated]"
                                />
                                {ref > 0 && (
                                  <span className="font-mono-num font-bold text-amber-300">
                                    +{ref}
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {partyStrip}
              </div>

              {/* PvP Action Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c8a15a]/30 bg-[#1d1610] px-4 py-3">
                <div className="text-[11px] text-[#cbb89a]">
                  {!isPvpUnlocked ? (
                    <span className="inline-flex items-center gap-1.5 font-bold text-rose-300">
                      <Lock className="h-3.5 w-3.5" />
                      Derrote o Nível {activeTierDef.tier - 1} primeiro para desbloquear este
                      desafio!
                    </span>
                  ) : isPvpCleared ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-300">
                      <Crown className="h-3.5 w-3.5" />
                      Nível já concluído — revanches ilimitadas disponíveis!
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-amber-200">
                      <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                      Pronto para o combate 4v4!
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!isPvpUnlocked || partyMembers.length === 0}
                  onClick={() => {
                    roAudio.playUiOpen();
                    onStartArenaMatch(activeTierDef.tier);
                  }}
                  className={`flex items-center gap-2 rounded-lg border px-5 py-2.5 text-xs font-extrabold transition active:scale-[0.98] ${
                    isPvpUnlocked && partyMembers.length > 0
                      ? isPvpCleared
                        ? 'border-sky-300/80 bg-gradient-to-b from-sky-600 to-sky-800 text-white shadow-[0_0_14px_rgba(56,189,248,0.3)] hover:brightness-110 cursor-pointer'
                        : 'border-amber-300 bg-gradient-to-b from-amber-500 to-orange-700 text-[#160f06] shadow-[0_0_18px_rgba(251,191,36,0.4)] hover:brightness-110 cursor-pointer'
                      : 'border-[#c8a15a]/25 bg-[#1b1612] text-[#7a6d5a] cursor-not-allowed'
                  }`}
                >
                  {!isPvpUnlocked ? (
                    <>
                      <Lock className="h-4 w-4" />
                      Bloqueado
                    </>
                  ) : isPvpCleared ? (
                    <>
                      <RotateCcw className="h-4 w-4" />
                      Revanche Nível {activeTierDef.tier} (Lv {activeTierDef.level})
                    </>
                  ) : (
                    <>
                      <Swords className="h-4 w-4" />
                      Desafiar Nível {activeTierDef.tier} (Lv {activeTierDef.level})
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ==================== MINIBOSS & MVP MODES ==================== */
          <div className="flex min-h-0 flex-1 flex-col md:flex-row">
            {/* Left Column: Boss Catalog */}
            <div className="flex max-h-[34dvh] shrink-0 flex-col border-b border-[#c8a15a]/25 bg-[#120e0a] md:max-h-none md:w-80 md:border-r md:border-b-0">
              <div className="flex items-center justify-between border-b border-[#c8a15a]/20 bg-[#1a140e] px-3 py-2 text-[10.5px] font-extrabold uppercase tracking-wider text-[#d6be93]">
                <span>
                  {mode === 'mvp' ? 'Lista de MVPs' : 'Lista de Minibosses'} ({activeBossList.length})
                </span>
                <span className="font-mono-num text-[10px] text-amber-300">
                  {mode === 'mvp' ? mvpUnlockedCount : minibossUnlockedCount} liberados
                </span>
              </div>
              <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
                {activeBossList.map((entry) => {
                  const unlocked = isArenaBossUnlocked(
                    entry,
                    account.mapCompletedDifficulties,
                    adminMode
                  );
                  const claimed = defeatedBossSet.has(entry.mobId);
                  const isSelected = activeBossEntry?.mobId === entry.mobId;

                  return (
                    <button
                      key={entry.mobId}
                      type="button"
                      onClick={() => {
                        roAudio.playUiTab();
                        if (mode === 'mvp') setSelectedMvpId(entry.mobId);
                        else setSelectedMinibossId(entry.mobId);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition cursor-pointer ${
                        isSelected
                          ? mode === 'mvp'
                            ? 'border-red-400 bg-gradient-to-r from-[#3a1418] to-[#231012] shadow-[0_0_12px_rgba(239,68,68,0.25)]'
                            : 'border-orange-400 bg-gradient-to-r from-[#381d12] to-[#22140e] shadow-[0_0_12px_rgba(249,115,22,0.2)]'
                          : unlocked
                            ? 'border-[#c8a15a]/30 bg-[#19130e] hover:border-[#f0c774]/70 hover:bg-[#221912]'
                            : 'border-[#c8a15a]/15 bg-[#14100c] opacity-65 hover:opacity-90'
                      }`}
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-[#c8a15a]/30 bg-[#0f0c09]">
                        <MonsterSpritePreview mobId={entry.mobId} size={42} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`truncate text-xs font-extrabold ${
                              mode === 'mvp' ? 'text-red-200' : 'text-orange-100'
                            }`}
                          >
                            {entry.mob.name}
                          </span>
                          <span className="font-mono-num shrink-0 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-bold text-[#fde68a]">
                            Lv {entry.mob.level}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-1 text-[10px]">
                          <span className="truncate text-[#a8967a]">
                            HP {entry.mob.hp.toLocaleString('pt-BR')} · {entry.mob.element}
                          </span>
                          {claimed ? (
                            <span className="inline-flex shrink-0 items-center gap-0.5 font-bold text-emerald-300">
                              <CheckCircle2 className="h-3 w-3" />
                              Vencido
                            </span>
                          ) : unlocked ? (
                            <span className="inline-flex shrink-0 items-center gap-0.5 font-bold text-amber-300">
                              <Sparkles className="h-3 w-3" />
                              Drop 20x
                            </span>
                          ) : (
                            <span className="inline-flex shrink-0 items-center gap-0.5 font-bold text-[#948369]">
                              <Lock className="h-3 w-3" />
                              Insano
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Selected Boss Detail */}
            {activeBossEntry && (
              <div className="flex min-h-0 flex-1 flex-col bg-[#16110c]">
                <div ref={detailScrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
                  {/* Boss Hero Card */}
                  <div
                    className={`rounded-lg border p-3.5 ${
                      mode === 'mvp'
                        ? 'border-red-500/55 bg-gradient-to-r from-[#2c1014] via-[#261113] to-[#1a100e]'
                        : 'border-orange-500/50 bg-gradient-to-r from-[#2b180f] via-[#26160f] to-[#1a120d]'
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg border border-[#c8a15a]/40 bg-[#100c09]">
                        <MonsterSpritePreview mobId={activeBossEntry.mobId} animated size={84} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white ${
                              mode === 'mvp' ? 'bg-red-600' : 'bg-orange-600'
                            }`}
                          >
                            {mode === 'mvp' ? 'MVP' : 'MINIBOSS'}
                          </span>
                          <span className="font-mono-num rounded border border-amber-400/45 bg-[#1a130b] px-2 py-0.5 text-[10.5px] font-bold text-[#fef08a]">
                            Lv {activeBossEntry.mob.level}
                          </span>
                          <span className="rounded border border-[#c8a15a]/30 bg-[#14100c] px-2 py-0.5 text-[10px] font-semibold text-[#d5c3a4]">
                            {activeBossEntry.mob.race} · {activeBossEntry.mob.element} ·{' '}
                            {activeBossEntry.mob.size}
                          </span>
                          {isBossClaimed && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/60 bg-emerald-950/75 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-200">
                              <CheckCircle2 className="h-3 w-3" />
                              Recompensa Resgatada · Treino Livre
                            </span>
                          )}
                        </div>

                        <h3 className="font-display mt-1.5 text-lg font-extrabold text-[#fff4de]">
                          {activeBossEntry.mob.name}
                        </h3>

                        <div className="mt-2 grid grid-cols-2 gap-1.5 font-mono-num text-[11px] sm:grid-cols-4">
                          <div className="rounded bg-black/40 px-2 py-1">
                            <span className="text-[#9e8c72]">HP </span>
                            <strong className="text-red-300">
                              {activeBossEntry.mob.hp.toLocaleString('pt-BR')}
                            </strong>
                          </div>
                          <div className="rounded bg-black/40 px-2 py-1">
                            <span className="text-[#9e8c72]">ATK </span>
                            <strong className="text-amber-200">
                              {activeBossEntry.mob.atkMin}~{activeBossEntry.mob.atkMax}
                            </strong>
                          </div>
                          <div className="rounded bg-black/40 px-2 py-1">
                            <span className="text-[#9e8c72]">DEF/MDEF </span>
                            <strong className="text-sky-200">
                              {activeBossEntry.mob.def}/{activeBossEntry.mob.mdef}
                            </strong>
                          </div>
                          <div className="rounded bg-black/40 px-2 py-1">
                            <span className="text-[#9e8c72]">EXP </span>
                            <strong className="text-emerald-300">
                              {(activeBossEntry.mob.baseExp * EXP_RATE_MULTIPLIER).toLocaleString(
                                'pt-BR'
                              )}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Unlock Condition: Insane Mode of Any Spawn Map */}
                  <div
                    className={`rounded-lg border p-3 ${
                      isBossUnlocked
                        ? 'border-emerald-400/40 bg-[#111c16]'
                        : 'border-rose-400/45 bg-[#221214]'
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#fff4de]">
                        <MapPin className="h-3.5 w-3.5 text-amber-300" />
                        Requisito de Desbloqueio (Modo Insano)
                      </span>
                      <span
                        className={`text-[10.5px] font-bold ${
                          isBossUnlocked ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {isBossUnlocked
                          ? 'Desbloqueado!'
                          : 'Finalize o Insano de 1 dos mapas abaixo'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeBossEntry.mapIds.map((mId) => {
                        const mapDef = MAPS_DB[mId];
                        const clearedInsane = (
                          account.mapCompletedDifficulties[mId] ?? []
                        ).includes('insane');
                        return (
                          <span
                            key={mId}
                            className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-bold ${
                              clearedInsane
                                ? 'border-emerald-400/60 bg-emerald-950/75 text-emerald-200'
                                : 'border-[#c8a15a]/30 bg-[#17120d] text-[#cbb89a]'
                            }`}
                          >
                            {clearedInsane ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Lock className="h-3 w-3 text-[#8f7e65]" />
                            )}
                            <span>{mapDef?.name ?? mId}</span>
                            <span className="font-mono-num text-[10px] opacity-75">({mId})</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* One-Time Reward + 20x Drop Table */}
                  <div
                    className={`rounded-lg border p-3 ${
                      isBossClaimed
                        ? 'border-sky-400/35 bg-[#101820]'
                        : 'border-amber-400/55 bg-[#22190d]'
                    }`}
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#fef08a]">
                        <Gift className="h-3.5 w-3.5 text-amber-300" />
                        Recompensa de 1ª Vitória — EXP + Drops {ARENA_BOSS_DROP_RATE}x
                      </span>
                      <span
                        className={`text-[10.5px] font-bold ${
                          isBossClaimed ? 'text-sky-300' : 'text-amber-200'
                        }`}
                      >
                        {isBossClaimed
                          ? 'Já obtida! Revanches são livres para treino (sem EXP ou drops).'
                          : 'Válido 1 única vez por chefe (1ª vitória)!'}
                      </span>
                    </div>

                    <div className="mb-2.5 flex flex-wrap gap-2 font-mono-num text-[11px]">
                      <span className="rounded border border-emerald-400/40 bg-emerald-950/50 px-2 py-0.5 font-bold text-emerald-200">
                        Base EXP:{' '}
                        {(activeBossEntry.mob.baseExp * EXP_RATE_MULTIPLIER).toLocaleString(
                          'pt-BR'
                        )}
                      </span>
                      <span className="rounded border border-sky-400/40 bg-sky-950/50 px-2 py-0.5 font-bold text-sky-200">
                        Job EXP:{' '}
                        {(activeBossEntry.mob.jobExp * EXP_RATE_MULTIPLIER).toLocaleString('pt-BR')}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {activeBossEntry.mob.drops.map((drop) => {
                        const item = ITEMS_DB[drop.itemId];
                        if (!item) return null;
                        return (
                          <div
                            key={`${activeBossEntry.mobId}_drop_${drop.itemId}`}
                            className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] ${
                              isBossClaimed
                                ? 'border-[#c8a15a]/20 bg-[#14110d] opacity-60'
                                : getItemCategorySurfaceClass(item.category)
                            }`}
                          >
                            <img
                              src={item.icon}
                              alt={item.name}
                              className="h-4 w-4 [image-rendering:pixelated]"
                            />
                            <span
                              className={`font-bold ${
                                isBossClaimed
                                  ? 'text-[#a8967a]'
                                  : getItemCategoryNameClass(item.category)
                              }`}
                            >
                              {item.name}
                            </span>
                            <span className="font-mono-num font-extrabold text-[#fef08a]">
                              {formatDropChance(drop.baseRate, ARENA_BOSS_DROP_RATE)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {partyStrip}
                </div>

                {/* Boss Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c8a15a]/30 bg-[#1d1610] px-4 py-3">
                  <div className="text-[11px] text-[#cbb89a]">
                    {!isBossUnlocked ? (
                      <span className="inline-flex items-center gap-1.5 font-bold text-rose-300">
                        <Lock className="h-3.5 w-3.5" />
                        Conclua o modo Insano em um dos mapas deste chefe para liberá-lo!
                      </span>
                    ) : isBossClaimed ? (
                      <span className="inline-flex items-center gap-1.5 text-sky-300">
                        <RotateCcw className="h-3.5 w-3.5" />
                        Recompensa já resgatada — revanche liberada em modo treino!
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-amber-200">
                        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                        Recompensa única ativa: EXP + Drops {ARENA_BOSS_DROP_RATE}x na 1ª vitória!
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!isBossUnlocked || partyMembers.length === 0}
                    onClick={() => {
                      roAudio.playUiOpen();
                      onStartArenaBossMatch(activeBossEntry.mobId);
                    }}
                    className={`flex items-center gap-2 rounded-lg border px-5 py-2.5 text-xs font-extrabold transition active:scale-[0.98] ${
                      isBossUnlocked && partyMembers.length > 0
                        ? isBossClaimed
                          ? 'border-sky-300/80 bg-gradient-to-b from-sky-600 to-sky-800 text-white shadow-[0_0_14px_rgba(56,189,248,0.3)] hover:brightness-110 cursor-pointer'
                          : mode === 'mvp'
                            ? 'border-red-300 bg-gradient-to-b from-red-600 to-red-900 text-white shadow-[0_0_18px_rgba(239,68,68,0.45)] hover:brightness-110 cursor-pointer'
                            : 'border-amber-300 bg-gradient-to-b from-amber-500 to-orange-700 text-[#160f06] shadow-[0_0_18px_rgba(251,191,36,0.4)] hover:brightness-110 cursor-pointer'
                        : 'border-[#c8a15a]/25 bg-[#1b1612] text-[#7a6d5a] cursor-not-allowed'
                    }`}
                  >
                    {!isBossUnlocked ? (
                      <>
                        <Lock className="h-4 w-4" />
                        Bloqueado (Requer Insano)
                      </>
                    ) : isBossClaimed ? (
                      <>
                        <RotateCcw className="h-4 w-4" />
                        Treinar contra {activeBossEntry.mob.name}
                      </>
                    ) : (
                      <>
                        {mode === 'mvp' ? (
                          <Skull className="h-4 w-4" />
                        ) : (
                          <Swords className="h-4 w-4" />
                        )}
                        Desafiar {activeBossEntry.mob.name} (20x)
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
