import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Coins,
  Crown,
  Flame,
  Gift,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Skull,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { roAudio } from '../../game/audio';
import { ARENA_TIERS, ArenaRewardBundle, ArenaTierDef } from '../arena';
import { ArenaBattleEngine, ArenaBattleReport, ArenaHudState } from '../arenaEngine';
import { ITEMS_DB, JOB_META, getMapBgmTrack } from '../database';
import { PlayerCharacter } from '../types';
import { HeroSpritePreview } from './HeroSpritePreview';

export interface ArenaCompletionResult {
  firstClearReward: ArenaRewardBundle | null;
  unlockedNextTier: number | null;
}

interface ArenaBattleViewProps {
  partyMembers: PlayerCharacter[];
  tierDef: ArenaTierDef;
  onComplete: (report: ArenaBattleReport) => ArenaCompletionResult;
  onRematch: () => void;
  onChallengeNextTier: (nextTier: number) => void;
  onExitArena: () => void;
}

export function ArenaBattleView({
  partyMembers,
  tierDef,
  onComplete,
  onRematch,
  onChallengeNextTier,
  onExitArena,
}: ArenaBattleViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ArenaBattleEngine | null>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  if (!engineRef.current) {
    engineRef.current = new ArenaBattleEngine(partyMembers, tierDef);
  }

  const [hud, setHud] = useState<ArenaHudState>(() => engineRef.current!.getHudState());
  const [finalReport, setFinalReport] = useState<ArenaBattleReport | null>(null);
  const [completionInfo, setCompletionInfo] = useState<ArenaCompletionResult | null>(null);
  const [audioSnap, setAudioSnap] = useState(() => roAudio.getSettings());

  useEffect(() => {
    roAudio.unlock();
    roAudio.playBgm(getMapBgmTrack(tierDef.arenaMapId));

    let rafId = 0;
    let lastTime = performance.now();
    let hudAccum = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const engine = engineRef.current;
      const canvas = canvasRef.current;
      if (engine && canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        const cw = Math.max(320, Math.floor(rect.width * dpr));
        const ch = Math.max(240, Math.floor(rect.height * dpr));
        if (canvas.width !== cw || canvas.height !== ch) {
          canvas.width = cw;
          canvas.height = ch;
        }

        const report = engine.step(dt);
        if (report && !completedRef.current) {
          completedRef.current = true;
          const result = onCompleteRef.current(report);
          setCompletionInfo(result);
          setFinalReport(report);
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          engine.render(ctx, rect.width, rect.height);
          ctx.restore();
        }

        hudAccum += dt;
        if (hudAccum >= 0.08 || report) {
          hudAccum = 0;
          setHud(engine.getHudState());
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const cycleSpeed = () => {
    const engine = engineRef.current;
    if (!engine) return;
    roAudio.playUiClick();
    const next: 1 | 2 | 3 = engine.speed === 1 ? 2 : engine.speed === 2 ? 3 : 1;
    engine.setSpeed(next);
    setHud(engine.getHudState());
  };

  const togglePause = () => {
    const engine = engineRef.current;
    if (!engine) return;
    roAudio.playUiClick();
    engine.togglePause();
    setHud(engine.getHudState());
  };

  const nextTierDef =
    tierDef.tier < ARENA_TIERS.length
      ? ARENA_TIERS.find((t) => t.tier === tierDef.tier + 1) ?? null
      : null;

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#100c09] text-[#f5efe6] select-none">
      {/* Top 4v4 PvP Scoreboard HUD */}
      <header className="z-20 border-b border-[#c8a15a]/40 bg-[#17110d]/95 px-2.5 py-2 shadow-xl backdrop-blur-sm sm:px-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          {/* Player Team Summary */}
          <div className="flex items-center gap-2 min-w-0">
            <span className="rounded border border-emerald-400/60 bg-emerald-950/75 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-200">
              Seu Time ({hud.playerAlive}/{hud.playerTotal})
            </span>
            <div className="hidden items-center gap-1.5 lg:flex">
              {hud.playerUnits.map((u) => {
                const hpPct = Math.round((u.hp / Math.max(1, u.maxHp)) * 100);
                return (
                  <div
                    key={u.id}
                    className={`w-28 rounded border px-2 py-1 ${
                      u.alive
                        ? 'border-emerald-400/35 bg-[#121a16]'
                        : 'border-rose-500/30 bg-[#1a1010] opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                      <span className="truncate text-[#fff4de]">{u.name}</span>
                      <span className="font-mono-num text-[9px] text-emerald-300">Lv{u.baseLevel}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/60">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-lime-300 transition-all"
                        style={{ width: `${hpPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center VS Clock & Controls */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-md border border-[#d4b06b]/60 bg-[#241a10] px-2.5 py-1 text-center">
              <Swords className="h-3.5 w-3.5 text-amber-300" />
              <div className="leading-tight">
                <div className="text-[10px] font-extrabold text-[#fef08a]">
                  Arena Nv.{tierDef.tier} · Lv {tierDef.level}
                </div>
                <div className="font-mono-num text-[10px] text-[#cbb89a]">
                  {Math.floor(hud.elapsedSec)}s
                  {hud.suddenDeath && (
                    <span className="ml-1 font-extrabold text-rose-300 animate-pulse">
                      Morte Súbita!
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={cycleSpeed}
              className="font-mono-num rounded border border-[#c8a15a]/55 bg-[#221911] px-2.5 py-1 text-[11px] font-extrabold text-[#fef08a] hover:border-[#fef08a] cursor-pointer"
              title="Velocidade da batalha"
            >
              {hud.speed}x
            </button>

            <button
              type="button"
              onClick={togglePause}
              className="flex h-7 w-7 items-center justify-center rounded border border-[#c8a15a]/50 bg-[#221911] text-[#f5efe6] hover:border-[#fef08a] cursor-pointer"
              title={hud.paused ? 'Retomar' : 'Pausar'}
            >
              {hud.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                const isMuted = audioSnap.bgmMuted && audioSnap.sfxMuted;
                roAudio.setMuted(!isMuted);
                setAudioSnap(roAudio.getSettings());
              }}
              className="flex h-7 w-7 items-center justify-center rounded border border-[#c8a15a]/50 bg-[#221911] text-[#f5efe6] hover:border-[#fef08a] cursor-pointer"
              title={audioSnap.bgmMuted && audioSnap.sfxMuted ? 'Ativar som' : 'Silenciar'}
            >
              {audioSnap.bgmMuted && audioSnap.sfxMuted ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                roAudio.playUiClose();
                onExitArena();
              }}
              className="flex items-center gap-1 rounded border border-rose-400/50 bg-[#2b1414] px-2.5 py-1 text-[11px] font-bold text-rose-200 hover:border-rose-300 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>

          {/* CPU Team Summary */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="hidden items-center gap-1.5 lg:flex">
              {hud.cpuUnits.map((u) => {
                const hpPct = Math.round((u.hp / Math.max(1, u.maxHp)) * 100);
                return (
                  <div
                    key={u.id}
                    className={`w-28 rounded border px-2 py-1 ${
                      u.alive
                        ? 'border-rose-400/35 bg-[#1d1213]'
                        : 'border-slate-600/30 bg-[#141010] opacity-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                      <span className="truncate text-rose-100">{u.name}</span>
                      <span className="font-mono-num text-[9px] text-rose-300">Lv{u.baseLevel}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/60">
                      <div
                        className="h-full bg-gradient-to-r from-rose-600 to-orange-400 transition-all"
                        style={{ width: `${hpPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <span className="rounded border border-rose-400/60 bg-rose-950/75 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-200">
              CPU ({hud.cpuAlive}/{hud.cpuTotal})
            </span>
          </div>
        </div>
      </header>

      {/* Main 4v4 Battle Stage Canvas */}
      <div className="relative flex-1 overflow-hidden">
        <canvas ref={canvasRef} className="block h-full w-full" />

        {/* Subtle Bottom Combat Feed */}
        {hud.recentLogs.length > 0 && !finalReport && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 w-[min(92vw,520px)] -translate-x-1/2 rounded-lg border border-[#c8a15a]/35 bg-[#120d09]/80 px-3 py-1.5 text-center text-[11px] text-[#e9dcc4] backdrop-blur-xs">
            {hud.recentLogs[0]}
          </div>
        )}

        {/* Victory / Defeat Result Overlay */}
        {finalReport && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs">
            <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border-2 border-[#d4b06b] bg-[#16110c] shadow-2xl">
              {/* Banner */}
              <div
                className={`flex items-center justify-between border-b px-5 py-3.5 ${
                  finalReport.victory
                    ? 'border-amber-400/45 bg-gradient-to-r from-[#36260c] via-[#4a3410] to-[#281b09]'
                    : 'border-rose-500/45 bg-gradient-to-r from-[#361114] via-[#47161a] to-[#260c0e]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-lg border ${
                      finalReport.victory
                        ? 'border-amber-300 bg-amber-950/80 text-amber-300'
                        : 'border-rose-400 bg-rose-950/80 text-rose-300'
                    }`}
                  >
                    {finalReport.victory ? <Trophy className="h-6 w-6" /> : <Skull className="h-6 w-6" />}
                  </div>
                  <div>
                    <div className="font-display text-lg font-extrabold tracking-wide text-white">
                      {finalReport.victory ? 'VITÓRIA NA ARENA!' : 'DERROTA NA ARENA'}
                    </div>
                    <div className="text-xs text-[#e5d8c3]">
                      Nível {finalReport.tier}: {finalReport.tierTitle} (Lv {finalReport.tierLevel}) ·{' '}
                      <span className="font-mono-num">{finalReport.durationSec.toFixed(1)}s</span>
                    </div>
                  </div>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                    finalReport.victory
                      ? 'border-emerald-300/70 bg-emerald-950/80 text-emerald-200'
                      : 'border-rose-300/70 bg-rose-950/80 text-rose-200'
                  }`}
                >
                  4v4 vs CPU
                </span>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                {/* First Clear Reward Box */}
                {finalReport.victory && completionInfo?.firstClearReward ? (
                  <div className="rounded-lg border border-amber-300/75 bg-gradient-to-r from-[#2e200b] via-[#38270d] to-[#261a0a] p-3.5 shadow-inner">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#fef08a]">
                      <Gift className="h-4 w-4 text-amber-300" />
                      Recompensa de 1ª Vitória Recebida!
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num inline-flex items-center gap-1 rounded border border-amber-400/50 bg-[#1a130a] px-2.5 py-1 text-xs font-bold text-[#fde68a]">
                        <Coins className="h-3.5 w-3.5 text-amber-300" />
                        +{completionInfo.firstClearReward.zeny.toLocaleString('pt-BR')} z
                      </span>
                      <span className="font-mono-num inline-flex items-center gap-1 rounded border border-purple-400/55 bg-[#221230] px-2.5 py-1 text-xs font-bold text-purple-200">
                        <Award className="h-3.5 w-3.5 text-amber-300" />
                        +{completionInfo.firstClearReward.achievementPoints} AP
                      </span>
                      {completionInfo.firstClearReward.items.map((it) => {
                        const def = ITEMS_DB[it.itemId];
                        if (!def) return null;
                        return (
                          <span
                            key={`rew_${it.itemId}`}
                            className="inline-flex items-center gap-1.5 rounded border border-[#c8a15a]/50 bg-[#1a140e] px-2.5 py-1 text-xs font-bold text-[#fff4de]"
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
                    {completionInfo.unlockedNextTier && (
                      <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        Nível {completionInfo.unlockedNextTier} da Arena desbloqueado!
                      </div>
                    )}
                  </div>
                ) : finalReport.victory ? (
                  <div className="rounded-lg border border-emerald-400/35 bg-emerald-950/25 px-3.5 py-2.5 text-xs text-emerald-200">
                    Revanche vencida! A recompensa de 1ª vitória deste nível já foi resgatada anteriormente, mas esta vitória conta para as conquistas da Arena.
                  </div>
                ) : (
                  <div className="rounded-lg border border-rose-400/35 bg-rose-950/25 px-3.5 py-2.5 text-xs text-rose-200">
                    Sem penalidade de EXP ou tempo de espera! Aprimore seus equipamentos, cartas ou composição de grupo e tente novamente.
                  </div>
                )}

                {/* 4v4 Performance Breakdown */}
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {/* Player Team */}
                  <div className="rounded-lg border border-emerald-400/30 bg-[#121814] p-3">
                    <div className="mb-2 flex items-center justify-between text-xs font-extrabold text-emerald-300">
                      <span>Seu Time</span>
                      <span className="font-mono-num text-[10px]">
                        {finalReport.playerUnits.filter((u) => u.alive).length}/
                        {finalReport.playerUnits.length} de pé
                      </span>
                    </div>
                    <div className="space-y-2">
                      {finalReport.playerUnits.map((u) => (
                        <div
                          key={u.id}
                          className={`flex items-center gap-2.5 rounded border p-2 ${
                            u.alive
                              ? 'border-emerald-400/25 bg-[#17211b]'
                              : 'border-rose-500/25 bg-[#1b1212] opacity-70'
                          }`}
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#c8a15a]/30 bg-[#100d0a] overflow-hidden">
                            <HeroSpritePreview
                              job={u.job}
                              gender={u.gender}
                              hairStyle={u.hairStyle}
                              hairColor={u.hairColor}
                              width={42}
                              height={42}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1 text-xs font-bold">
                              <span className="truncate text-[#fff4de]">{u.name}</span>
                              <span className="text-[10px] text-[#cbb89a]">
                                {JOB_META[u.job].name} Lv{u.baseLevel}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 font-mono-num text-[10px] text-[#cbb89a]">
                              <span className="inline-flex items-center gap-0.5 text-amber-300">
                                <Flame className="h-3 w-3" />
                                {u.damageDealt.toLocaleString('pt-BR')} dano
                              </span>
                              {u.healingDone > 0 && (
                                <span className="inline-flex items-center gap-0.5 text-emerald-300">
                                  <Heart className="h-3 w-3" />
                                  {u.healingDone.toLocaleString('pt-BR')} cura
                                </span>
                              )}
                              {u.kills > 0 && (
                                <span className="inline-flex items-center gap-0.5 text-sky-300">
                                  <Crown className="h-3 w-3" />
                                  {u.kills} KO
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CPU Team */}
                  <div className="rounded-lg border border-rose-400/30 bg-[#1a1112] p-3">
                    <div className="mb-2 flex items-center justify-between text-xs font-extrabold text-rose-300">
                      <span>{finalReport.tierTitle} (CPU)</span>
                      <span className="font-mono-num text-[10px]">
                        {finalReport.cpuUnits.filter((u) => u.alive).length}/
                        {finalReport.cpuUnits.length} de pé
                      </span>
                    </div>
                    <div className="space-y-2">
                      {finalReport.cpuUnits.map((u) => (
                        <div
                          key={u.id}
                          className={`flex items-center gap-2.5 rounded border p-2 ${
                            u.alive
                              ? 'border-rose-400/25 bg-[#241516]'
                              : 'border-slate-600/25 bg-[#151111] opacity-70'
                          }`}
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#c8a15a]/30 bg-[#100d0a] overflow-hidden">
                            <HeroSpritePreview
                              job={u.job}
                              gender={u.gender}
                              hairStyle={u.hairStyle}
                              hairColor={u.hairColor}
                              width={42}
                              height={42}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1 text-xs font-bold">
                              <span className="truncate text-rose-100">{u.name}</span>
                              <span className="text-[10px] text-[#cbb89a]">
                                {JOB_META[u.job].name} Lv{u.baseLevel}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 font-mono-num text-[10px] text-[#cbb89a]">
                              <span className="inline-flex items-center gap-0.5 text-orange-300">
                                <Flame className="h-3 w-3" />
                                {u.damageDealt.toLocaleString('pt-BR')} dano
                              </span>
                              {u.healingDone > 0 && (
                                <span className="inline-flex items-center gap-0.5 text-emerald-300">
                                  <Heart className="h-3 w-3" />
                                  {u.healingDone.toLocaleString('pt-BR')} cura
                                </span>
                              )}
                              {u.kills > 0 && (
                                <span className="inline-flex items-center gap-0.5 text-rose-300">
                                  <Skull className="h-3 w-3" />
                                  {u.kills} KO
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c8a15a]/30 bg-[#1d1610] px-4 py-3">
                <button
                  type="button"
                  onClick={() => {
                    roAudio.playUiClose();
                    onExitArena();
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-[#c8a15a]/50 bg-[#231b14] px-4 py-2 text-xs font-bold text-[#e5d8c3] hover:border-[#fef08a] hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Voltar à Arena
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      roAudio.playUiClick();
                      onRematch();
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-sky-400/60 bg-[#142536] px-4 py-2 text-xs font-extrabold text-sky-100 hover:border-sky-300 hover:bg-[#1a3248] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Revanche
                  </button>

                  {finalReport.victory && nextTierDef && (
                    <button
                      type="button"
                      onClick={() => {
                        roAudio.playUiOpen();
                        onChallengeNextTier(nextTierDef.tier);
                      }}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-gradient-to-b from-amber-500 to-amber-700 px-4 py-2 text-xs font-extrabold text-[#160f06] shadow-[0_0_16px_rgba(251,191,36,0.4)] hover:brightness-110 cursor-pointer"
                    >
                      Próximo: Nível {nextTierDef.tier} (Lv {nextTierDef.level})
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
