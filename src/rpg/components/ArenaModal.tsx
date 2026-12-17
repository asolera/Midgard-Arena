import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Coins,
  Crown,
  Gift,
  Lock,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { roAudio } from '../../game/audio';
import {
  ARENA_TIERS,
  ArenaTierDef,
  getNextRecommendedArenaTier,
  isArenaTierUnlocked,
} from '../arena';
import { ITEMS_DB, JOB_META, MAPS_DB } from '../database';
import { computeRpgDerivedStats, formatItemWithRefine } from '../formulas';
import { AccountState, EquipSlot, PlayerCharacter } from '../types';
import { HeroSpritePreview } from './HeroSpritePreview';

interface ArenaModalProps {
  open: boolean;
  account: AccountState;
  partyMembers: PlayerCharacter[];
  adminMode?: boolean;
  initialTier?: number | null;
  onClose: () => void;
  onStartArenaMatch: (tier: number) => void;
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

export function ArenaModal({
  open,
  account,
  partyMembers,
  adminMode = false,
  initialTier = null,
  onClose,
  onStartArenaMatch,
  onOpenPartyWindow,
}: ArenaModalProps) {
  const clearedTiers = account.arenaClearedTiers ?? [];
  const clearedSet = useMemo(() => new Set(clearedTiers), [clearedTiers]);

  const [selectedTier, setSelectedTier] = useState<number>(() =>
    initialTier ?? getNextRecommendedArenaTier(clearedTiers)
  );

  useEffect(() => {
    if (!open) return;
    setSelectedTier(initialTier ?? getNextRecommendedArenaTier(account.arenaClearedTiers));
  }, [open, initialTier, account.arenaClearedTiers]);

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
  const isUnlocked = isArenaTierUnlocked(activeTierDef.tier, clearedTiers, adminMode);
  const isCleared = clearedSet.has(activeTierDef.tier);
  const arenaMapName = MAPS_DB[activeTierDef.arenaMapId]?.name ?? activeTierDef.arenaMapId;
  const totalWins = account.arenaTotalWins ?? 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Arena PvP vs CPU"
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
              <Swords className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-sm font-extrabold tracking-wide text-[#fff4de] sm:text-base">
                  Arena PvP — Desafios 4v4 vs CPU
                </h2>
                <span className="rounded border border-orange-400/55 bg-orange-950/70 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-200">
                  Modo Solo (CPU)
                </span>
              </div>
              <p className="text-[11px] text-[#cbb89a]">
                Enfrente 10 equipes fixas do Nível 10 ao 99 Transcendente. Vença cada nível para
                desbloquear o próximo e resgatar recompensas únicas!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-md border border-amber-400/55 bg-[#24190d] px-2.5 py-1.5">
              <Trophy className="h-4 w-4 text-amber-300" />
              <div className="leading-tight">
                <div className="text-[9px] font-bold uppercase tracking-wider text-amber-200/75">
                  Progresso
                </div>
                <div className="font-mono-num text-xs font-extrabold text-[#fef08a]">
                  {clearedTiers.length}/{ARENA_TIERS.length} · {totalWins} vit.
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

        {/* Main Split Layout */}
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
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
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

                  {isCleared && (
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
                  isCleared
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
                      isCleared ? 'text-emerald-300' : 'text-amber-200/85'
                    }`}
                  >
                    {isCleared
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
                              <span>HP {Math.round(derived.maxHp * 1.25).toLocaleString('pt-BR')}</span>
                              <span>ATK {derived.statusAtk + derived.weaponAtkMax}</span>
                              <span>MATK {derived.matkMax}</span>
                              <span>DEF {derived.hardDef}</span>
                            </div>
                          </div>
                        </div>

                        {/* Equipped Gear Strip */}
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
                                <span className="font-mono-num font-bold text-amber-300">+{ref}</span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Your Active Party Strip */}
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
                        <div className="truncate text-[11px] font-extrabold text-[#fff4de]">
                          {m.name}
                        </div>
                        <div className="truncate text-[10px] text-emerald-200/80">
                          {JOB_META[m.job].name} Lv{m.baseLevel}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {partyMembers.length < 4 && (
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-200/90">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                    Você está com {partyMembers.length} herói(s) no grupo contra 4 da CPU. Ainda
                    pode lutar, ou libere/adicione mais slots de grupo!
                  </div>
                )}
                <div className="mt-1.5 text-[10.5px] text-[#9eb8a8]">
                  Regras da Arena: todos entram com 100% de HP/SP, sem perda de EXP nem consumo de
                  poções em caso de derrota.
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c8a15a]/30 bg-[#1d1610] px-4 py-3">
              <div className="text-[11px] text-[#cbb89a]">
                {!isUnlocked ? (
                  <span className="inline-flex items-center gap-1.5 font-bold text-rose-300">
                    <Lock className="h-3.5 w-3.5" />
                    Derrote o Nível {activeTierDef.tier - 1} primeiro para desbloquear este desafio!
                  </span>
                ) : isCleared ? (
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
                disabled={!isUnlocked || partyMembers.length === 0}
                onClick={() => {
                  roAudio.playUiOpen();
                  onStartArenaMatch(activeTierDef.tier);
                }}
                className={`flex items-center gap-2 rounded-lg border px-5 py-2.5 text-xs font-extrabold transition active:scale-[0.98] ${
                  isUnlocked && partyMembers.length > 0
                    ? isCleared
                      ? 'border-sky-300/80 bg-gradient-to-b from-sky-600 to-sky-800 text-white shadow-[0_0_14px_rgba(56,189,248,0.3)] hover:brightness-110 cursor-pointer'
                      : 'border-amber-300 bg-gradient-to-b from-amber-500 to-orange-700 text-[#160f06] shadow-[0_0_18px_rgba(251,191,36,0.4)] hover:brightness-110 cursor-pointer'
                    : 'border-[#c8a15a]/25 bg-[#1b1612] text-[#7a6d5a] cursor-not-allowed'
                }`}
              >
                {!isUnlocked ? (
                  <>
                    <Lock className="h-4 w-4" />
                    Bloqueado
                  </>
                ) : isCleared ? (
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
      </div>
    </div>
  );
}
