import { useCallback, useEffect, useRef, useState } from 'react';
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
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { roAudio } from '../../game/audio';
import { ARENA_TIERS, ArenaRewardBundle, ArenaTierDef } from '../arena';
import {
  ArenaBattleEngine,
  ArenaBattleReport,
  ArenaHudState,
  ArenaHudUnit,
} from '../arenaEngine';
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

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

function ArenaUnitInspectorCard({
  unit,
  onClose,
}: {
  unit: ArenaHudUnit;
  onClose: () => void;
}) {
  const statsList = [
    { label: 'STR', val: unit.stats.str },
    { label: 'AGI', val: unit.stats.agi },
    { label: 'VIT', val: unit.stats.vit },
    { label: 'INT', val: unit.stats.int },
    { label: 'DEX', val: unit.stats.dex },
    { label: 'LUK', val: unit.stats.luk },
  ];

  return (
    <aside className="pointer-events-auto fixed bottom-4 right-4 z-30 w-[290px] max-w-[calc(100vw-2rem)] rounded-sm border border-[#d6b36a]/70 bg-[#17120f]/94 p-3.5 text-[#f5efe6] shadow-[0_8px_28px_rgba(0,0,0,0.75)]">
      <div className="flex items-start justify-between gap-2 border-b border-[#d6b36a]/25 pb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-display text-sm font-bold text-[#fef3c7]">
              {unit.name}
            </h3>
            <span
              className={`shrink-0 text-[11px] font-semibold ${
                unit.team === 'player' ? 'text-blue-300' : 'text-red-300'
              }`}
            >
              {unit.team === 'player' ? 'Seu Time' : 'CPU'}
            </span>
          </div>
          <p className="text-[11px] text-[#c7beb4]">
            {JOB_META[unit.job].name} · Lv {unit.baseLevel} / Job {unit.jobLevel}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar atributos"
          className="p-1 text-[#a8a29e] hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* HP / SP Readout */}
      <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] font-mono-num">
        <div>
          <span className="text-[#86efac]">HP </span>
          <span>
            {unit.hp}/{unit.maxHp}
          </span>
        </div>
        <div>
          <span className="text-[#7dd3fc]">SP </span>
          <span>
            {unit.sp}/{unit.maxSp}
          </span>
        </div>
      </div>

      {/* Classic RO Alt+Q 6-Stat Grid */}
      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 border-t border-[#d6b36a]/20 pt-2 text-[11px] font-mono-num">
        {statsList.map((s) => (
          <div key={s.label} className="flex justify-between">
            <span className="font-semibold text-[#d6b36a]">{s.label}</span>
            <span>{s.val}</span>
          </div>
        ))}
      </div>

      {/* Derived Combat Stats */}
      <div className="mt-2 grid grid-cols-3 gap-1 border-t border-[#d6b36a]/20 pt-2 text-[10px] font-mono-num text-[#d6d3d1]">
        <div>ATK {unit.derived.atk}</div>
        <div>MATK {unit.derived.matk}</div>
        <div>ASPD {unit.derived.aspd}</div>
        <div>DEF {unit.derived.def}</div>
        <div>FLEE {unit.derived.flee}</div>
        <div>CRIT {unit.derived.crit}%</div>
      </div>

      {/* Weapon & Match Stats */}
      <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#d6b36a]/20 pt-2 text-[10px] text-[#a8a29e]">
        <span className="truncate">{unit.weaponName}</span>
        <span className="whitespace-nowrap font-mono-num text-[#fde68a]">
          Dano: {unit.damageDealt.toLocaleString('pt-BR')}
        </span>
      </div>

      {unit.activeBuffs.length > 0 && (
        <div className="mt-1.5 border-t border-[#d6b36a]/20 pt-1.5 text-[10px] text-[#fde68a]">
          {unit.activeBuffs.join(' · ')}
        </div>
      )}
    </aside>
  );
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

  const syncHud = useCallback(() => {
    if (engineRef.current) {
      setHud(engineRef.current.getHudState());
    }
  }, []);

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
  }, [tierDef.arenaMapId]);

  const togglePause = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.phase !== 'FIGHTING') return;
    roAudio.playUiClick();
    engine.togglePause();
    syncHud();
  }, [syncHud]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && !finalReport) {
        e.preventDefault();
        togglePause();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finalReport, togglePause]);

  const cycleSpeed = () => {
    const engine = engineRef.current;
    if (!engine) return;
    roAudio.playUiClick();
    const next: 1 | 2 | 3 = engine.speed === 1 ? 2 : engine.speed === 2 ? 3 : 1;
    engine.setSpeed(next);
    syncHud();
  };

  const handleToggleMute = () => {
    const isMuted = audioSnap.bgmMuted && audioSnap.sfxMuted;
    roAudio.setMuted(!isMuted);
    setAudioSnap(roAudio.getSettings());
  };

  const handleSelectUnit = (unitId: string) => {
    const engine = engineRef.current;
    if (!engine) return;
    roAudio.playUiClick();
    engine.selectedUnitId = engine.selectedUnitId === unitId ? null : unitId;
    syncHud();
  };

  const handleCloseInspector = () => {
    if (!engineRef.current) return;
    engineRef.current.selectedUnitId = null;
    syncHud();
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const engine = engineRef.current;
    if (!canvas || !engine || finalReport || hud.paused) return;
    const rect = canvas.getBoundingClientRect();
    engine.selectUnitAtScreen(e.clientX, e.clientY, rect);
    syncHud();
  };

  const isMuted = audioSnap.bgmMuted && audioSnap.sfxMuted;
  const pPct =
    hud.playerTeamMaxHp > 0
      ? Math.max(0, Math.min(100, (hud.playerTeamHp / hud.playerTeamMaxHp) * 100))
      : 0;
  const cPct =
    hud.cpuTeamMaxHp > 0
      ? Math.max(0, Math.min(100, (hud.cpuTeamHp / hud.cpuTeamMaxHp) * 100))
      : 0;

  const selectedUnit = hud.selectedUnitId
    ? [...hud.playerUnits, ...hud.cpuUnits].find((u) => u.id === hud.selectedUnitId) ?? null
    : null;

  const nextTierDef =
    tierDef.tier < ARENA_TIERS.length
      ? ARENA_TIERS.find((t) => t.tier === tierDef.tier + 1) ?? null
      : null;

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-[#14110e] text-[#f5efe6] select-none">
      {/* Full-bleed Arena Battle Canvas (matching PvP Arena PoC) */}
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="fixed inset-0 block h-full w-full cursor-pointer"
        aria-label={`Arena PvP Nível ${tierDef.tier} — ${tierDef.title}`}
      />

      {/* PoC-style Floating Top HUD: Gilded Team HP Bars + Center Match Clock */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 px-3 pt-2.5 sm:px-6 sm:pt-3">
        <div className="mx-auto flex max-w-6xl items-start justify-between gap-2 sm:gap-5 pr-[96px] sm:pr-[120px]">
          {/* PLAYER TEAM (LEFT — ROYAL BLUE) */}
          <div className="pointer-events-auto flex-1 min-w-0 max-w-[430px]">
            <div className="mb-1 flex items-baseline justify-between gap-2 text-xs sm:text-sm font-semibold tracking-wide drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
              <span className="truncate font-display text-[#93c5fd]">Seu Time</span>
              <span className="font-mono-num text-[11px] sm:text-xs text-[#e7e5e4] whitespace-nowrap">
                {hud.playerTeamHp.toLocaleString('pt-BR')} /{' '}
                {hud.playerTeamMaxHp.toLocaleString('pt-BR')}
              </span>
            </div>

            {/* Gilded Aggregate HP Bar */}
            <div className="relative h-5 w-full overflow-hidden rounded-sm border border-[#d6b36a]/70 bg-[#181310]/90 shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
              <div
                className="h-full origin-left transition-transform duration-150 ease-out"
                style={{
                  transform: `scaleX(${pPct / 100})`,
                  background:
                    pPct < 28
                      ? 'linear-gradient(90deg, #dc2626 0%, #ef4444 100%)'
                      : 'linear-gradient(90deg, #60a5fa 0%, #2563eb 65%, #1d4ed8 100%)',
                }}
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[40%] bg-white/15" />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-2 text-[11px] font-bold font-mono-num text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                <span>{Math.round(pPct)}%</span>
                <span className="text-[10px] font-medium opacity-90">
                  {hud.playerAlive}/{hud.playerTotal} vivos
                </span>
              </div>
            </div>

            {/* Compact Clickable Unit Selectors */}
            <div className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] sm:text-[11px]">
              {hud.playerUnits.map((u) => {
                const hpPct = u.maxHp > 0 ? Math.round((u.hp / u.maxHp) * 100) : 0;
                const isSelected = hud.selectedUnitId === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSelectUnit(u.id)}
                    className={`flex items-center gap-1 transition-colors cursor-pointer drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] ${
                      !u.alive
                        ? 'text-stone-400/70 line-through'
                        : isSelected
                          ? 'text-[#fde047] font-semibold'
                          : 'text-[#f5efe6] hover:text-[#fde047]'
                    }`}
                    title={`Inspecionar ${u.name} (${JOB_META[u.job].name} Lv ${u.baseLevel})`}
                  >
                    <span className="max-w-[78px] truncate">{u.name}</span>
                    <span className="font-mono-num text-[10px] text-[#93c5fd]">
                      {u.alive ? `${hpPct}%` : 'KO'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CENTER MATCH CLOCK (GILDED) */}
          <div className="pointer-events-auto flex flex-col items-center shrink-0">
            <div className="rounded-sm border border-[#d6b36a]/65 bg-[#1b1511]/92 px-2.5 py-1 text-center shadow-[0_3px_14px_rgba(0,0,0,0.75)] sm:px-3.5 sm:py-1.5">
              <div className="font-mono-num text-sm sm:text-base font-bold tracking-wider text-[#fde68a]">
                {formatClock(hud.elapsedSec)}
              </div>
              {hud.suddenDeath ? (
                <div className="text-[9px] font-extrabold tracking-wider text-rose-300 uppercase animate-pulse">
                  Morte Súbita
                </div>
              ) : (
                <div className="text-[9px] font-medium tracking-widest text-[#c8a96a] uppercase whitespace-nowrap">
                  NV.{tierDef.tier} · LV {tierDef.level} · 4v4
                </div>
              )}
            </div>
          </div>

          {/* CPU TEAM (RIGHT — CRIMSON RED) */}
          <div className="pointer-events-auto flex-1 min-w-0 max-w-[430px]">
            <div className="mb-1 flex items-baseline justify-between gap-2 text-xs sm:text-sm font-semibold tracking-wide drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
              <span className="font-mono-num text-[11px] sm:text-xs text-[#e7e5e4] whitespace-nowrap">
                {hud.cpuTeamHp.toLocaleString('pt-BR')} /{' '}
                {hud.cpuTeamMaxHp.toLocaleString('pt-BR')}
              </span>
              <span className="truncate font-display text-[#fca5a5] text-right">
                {tierDef.title}
              </span>
            </div>

            {/* Mirrored Gilded Aggregate HP Bar */}
            <div className="relative h-5 w-full overflow-hidden rounded-sm border border-[#d6b36a]/70 bg-[#181310]/90 shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
              <div
                className="h-full origin-right transition-transform duration-150 ease-out"
                style={{
                  transform: `scaleX(${cPct / 100})`,
                  background:
                    cPct < 28
                      ? 'linear-gradient(270deg, #991b1b 0%, #ef4444 100%)'
                      : 'linear-gradient(270deg, #f87171 0%, #dc2626 65%, #991b1b 100%)',
                }}
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[40%] bg-white/15" />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-2 text-[11px] font-bold font-mono-num text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                <span className="text-[10px] font-medium opacity-90">
                  {hud.cpuAlive}/{hud.cpuTotal} vivos
                </span>
                <span>{Math.round(cPct)}%</span>
              </div>
            </div>

            {/* Compact Clickable CPU Unit Selectors */}
            <div className="mt-1.5 flex flex-wrap justify-end gap-x-2.5 gap-y-0.5 text-[10px] sm:text-[11px]">
              {hud.cpuUnits.map((u) => {
                const hpPct = u.maxHp > 0 ? Math.round((u.hp / u.maxHp) * 100) : 0;
                const isSelected = hud.selectedUnitId === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSelectUnit(u.id)}
                    className={`flex items-center gap-1 transition-colors cursor-pointer drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] ${
                      !u.alive
                        ? 'text-stone-400/70 line-through'
                        : isSelected
                          ? 'text-[#fde047] font-semibold'
                          : 'text-[#f5efe6] hover:text-[#fde047]'
                    }`}
                    title={`Inspecionar ${u.name} (${JOB_META[u.job].name} Lv ${u.baseLevel})`}
                  >
                    <span className="font-mono-num text-[10px] text-[#fca5a5]">
                      {u.alive ? `${hpPct}%` : 'KO'}
                    </span>
                    <span className="max-w-[78px] truncate">{u.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Floating Top-Right Compact Controls (Speed / Mute / Pause — matching PoC) */}
        <div className="pointer-events-auto fixed right-3 top-2.5 z-30 flex items-center gap-1.5 sm:right-5 sm:top-3">
          <button
            type="button"
            onClick={cycleSpeed}
            aria-label="Velocidade da batalha"
            title="Velocidade da batalha"
            className="flex h-8 min-w-[34px] items-center justify-center rounded-sm border border-[#d6b36a]/55 bg-[#1b1511]/90 px-1.5 font-mono-num text-[11px] font-extrabold text-[#fde68a] transition-colors hover:border-[#f5d07a] hover:bg-[#2a211b] cursor-pointer"
          >
            {hud.speed}x
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Ativar som' : 'Silenciar'}
            title={isMuted ? 'Ativar som' : 'Silenciar'}
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#d6b36a]/55 bg-[#1b1511]/90 text-[#f5efe6] transition-colors hover:border-[#f5d07a] hover:bg-[#2a211b] cursor-pointer"
          >
            {isMuted ? <VolumeX className="h-4 w-4 text-[#f87171]" /> : <Volume2 className="h-4 w-4" />}
          </button>

          {hud.phase === 'FIGHTING' && (
            <button
              type="button"
              onClick={togglePause}
              aria-label={hud.paused ? 'Continuar combate' : 'Pausar combate'}
              title={hud.paused ? 'Continuar (Esc)' : 'Pausar (Esc)'}
              className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#d6b36a]/55 bg-[#1b1511]/90 text-[#f5efe6] transition-colors hover:border-[#f5d07a] hover:bg-[#2a211b] cursor-pointer"
            >
              {hud.paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
          )}
        </div>
      </header>

      {/* Bottom-Left Floating Return Button (matching PvpPocMode.tsx) */}
      {!finalReport && (
        <button
          type="button"
          onClick={() => {
            roAudio.playUiClose();
            onExitArena();
          }}
          className="fixed bottom-4 left-4 z-30 flex items-center gap-1.5 rounded-sm border border-[#c8a15a]/70 bg-[#1a140f]/95 px-3.5 py-2 text-xs font-bold text-[#f5d999] shadow-xl transition hover:border-[#fef08a] hover:bg-[#2a2016] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar à Arena
        </button>
      )}

      {/* Subtle Bottom Combat Ticker (only when no unit inspector is open) */}
      {hud.recentLogs.length > 0 && !finalReport && !selectedUnit && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 hidden w-[min(60vw,460px)] -translate-x-1/2 rounded-sm border border-[#d6b36a]/35 bg-[#17120f]/82 px-3 py-1.5 text-center text-[11px] text-[#e9dcc4] shadow-lg sm:block">
          {hud.recentLogs[0]}
        </div>
      )}

      {/* Optional Click-to-Inspect Unit Card (matching PoC GameOverlays) */}
      {selectedUnit && !finalReport && !hud.paused && (
        <ArenaUnitInspectorCard unit={selectedUnit} onClose={handleCloseInspector} />
      )}

      {/* PoC-style Pause Modal */}
      {hud.paused && !finalReport && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/62 px-4">
          <div className="w-full max-w-sm rounded-sm border border-[#d6b36a]/80 bg-[#1a1410] p-6 text-center shadow-[0_12px_40px_rgba(0,0,0,0.85)]">
            <h2 className="font-display text-2xl font-bold text-[#fef3c7]">Combate Pausado</h2>
            <p className="mt-1.5 text-sm text-[#c7beb4]">
              Arena Nv.{tierDef.tier} ({tierDef.title}) ·{' '}
              <span className="font-mono-num font-semibold text-[#fde68a]">
                {formatDuration(hud.elapsedSec)}
              </span>
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={togglePause}
                className="flex w-full items-center justify-center gap-2 rounded-sm border border-[#f5d07a] bg-gradient-to-b from-[#b45309] to-[#78350f] px-5 py-2.5 text-sm font-semibold text-[#fef3c7] transition-transform duration-150 hover:brightness-110 active:scale-[0.98] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Continuar Combate</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  roAudio.playUiClick();
                  onRematch();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-sm border border-[#d6b36a]/50 bg-[#29201a] px-5 py-2.5 text-sm font-semibold text-[#f5efe6] transition-colors hover:border-[#f5d07a] hover:bg-[#362a22] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4 text-[#fbbf24]" />
                <span>Reiniciar Combate</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  roAudio.playUiClose();
                  onExitArena();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-sm border border-rose-400/45 bg-[#261414] px-5 py-2.5 text-sm font-semibold text-rose-200 transition-colors hover:border-rose-300 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Voltar à Arena</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory / Defeat Result Overlay */}
      {finalReport && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/72 p-3 backdrop-blur-xs">
          <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-sm border border-[#d6b36a]/85 bg-[#1a1410] shadow-[0_14px_48px_rgba(0,0,0,0.9)]">
            {/* Banner */}
            <div
              className={`flex items-center justify-between border-b px-5 py-3.5 ${
                finalReport.victory
                  ? 'border-[#d6b36a]/45 bg-gradient-to-r from-[#2c200d] via-[#3d2c11] to-[#23190b]'
                  : 'border-rose-500/45 bg-gradient-to-r from-[#301214] via-[#40161a] to-[#240d0f]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-sm border ${
                    finalReport.victory
                      ? 'border-[#f5d07a] bg-amber-950/80 text-[#fde68a]'
                      : 'border-rose-400 bg-rose-950/80 text-rose-300'
                  }`}
                >
                  {finalReport.victory ? <Trophy className="h-6 w-6" /> : <Skull className="h-6 w-6" />}
                </div>
                <div>
                  <div className="font-display text-lg font-extrabold tracking-wide text-[#fef3c7]">
                    {finalReport.victory ? 'VITÓRIA NA ARENA!' : 'DERROTA NA ARENA'}
                  </div>
                  <div className="text-xs text-[#d6cbbe]">
                    Nível {finalReport.tier}: {finalReport.tierTitle} (Lv {finalReport.tierLevel}) ·{' '}
                    <span className="font-mono-num text-[#fde68a]">
                      {formatDuration(finalReport.durationSec)}
                    </span>
                  </div>
                </div>
              </div>
              <span
                className={`rounded-sm border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                  finalReport.victory
                    ? 'border-[#93c5fd]/70 bg-blue-950/75 text-[#93c5fd]'
                    : 'border-rose-300/70 bg-rose-950/75 text-rose-200'
                }`}
              >
                4v4 vs CPU
              </span>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {/* First Clear Reward Box */}
              {finalReport.victory && completionInfo?.firstClearReward ? (
                <div className="rounded-sm border border-[#f5d07a]/75 bg-gradient-to-r from-[#2e200b] via-[#38270d] to-[#261a0a] p-3.5 shadow-inner">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#fef08a]">
                    <Gift className="h-4 w-4 text-amber-300" />
                    Recompensa de 1ª Vitória Recebida!
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num inline-flex items-center gap-1 rounded-sm border border-amber-400/50 bg-[#1a130a] px-2.5 py-1 text-xs font-bold text-[#fde68a]">
                      <Coins className="h-3.5 w-3.5 text-amber-300" />
                      +{completionInfo.firstClearReward.zeny.toLocaleString('pt-BR')} z
                    </span>
                    <span className="font-mono-num inline-flex items-center gap-1 rounded-sm border border-purple-400/55 bg-[#221230] px-2.5 py-1 text-xs font-bold text-purple-200">
                      <Award className="h-3.5 w-3.5 text-amber-300" />
                      +{completionInfo.firstClearReward.achievementPoints} AP
                    </span>
                    {completionInfo.firstClearReward.items.map((it) => {
                      const def = ITEMS_DB[it.itemId];
                      if (!def) return null;
                      return (
                        <span
                          key={`rew_${it.itemId}`}
                          className="inline-flex items-center gap-1.5 rounded-sm border border-[#c8a15a]/50 bg-[#1a140e] px-2.5 py-1 text-xs font-bold text-[#fff4de]"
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
                <div className="rounded-sm border border-blue-400/35 bg-blue-950/25 px-3.5 py-2.5 text-xs text-blue-200">
                  Revanche vencida! A recompensa de 1ª vitória deste nível já foi resgatada anteriormente, mas esta vitória conta para as conquistas da Arena.
                </div>
              ) : (
                <div className="rounded-sm border border-rose-400/35 bg-rose-950/25 px-3.5 py-2.5 text-xs text-rose-200">
                  Sem penalidade de EXP ou tempo de espera! Aprimore seus equipamentos, cartas ou composição de grupo e tente novamente.
                </div>
              )}

              {/* 4v4 Performance Breakdown */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {/* Player Team (Blue) */}
                <div className="rounded-sm border border-blue-400/35 bg-[#12161f] p-3">
                  <div className="mb-2 flex items-center justify-between text-xs font-extrabold text-[#93c5fd]">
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
                        className={`flex items-center gap-2.5 rounded-sm border p-2 ${
                          u.alive
                            ? 'border-blue-400/25 bg-[#161e2b]'
                            : 'border-rose-500/25 bg-[#1b1212] opacity-70'
                        }`}
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#c8a15a]/30 bg-[#100d0a] overflow-hidden">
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

                {/* CPU Team (Red) */}
                <div className="rounded-sm border border-rose-400/35 bg-[#1a1112] p-3">
                  <div className="mb-2 flex items-center justify-between text-xs font-extrabold text-[#fca5a5]">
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
                        className={`flex items-center gap-2.5 rounded-sm border p-2 ${
                          u.alive
                            ? 'border-rose-400/25 bg-[#241516]'
                            : 'border-slate-600/25 bg-[#151111] opacity-70'
                        }`}
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#c8a15a]/30 bg-[#100d0a] overflow-hidden">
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
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#d6b36a]/30 bg-[#1d1610] px-4 py-3">
              <button
                type="button"
                onClick={() => {
                  roAudio.playUiClose();
                  onExitArena();
                }}
                className="flex items-center gap-1.5 rounded-sm border border-[#d6b36a]/55 bg-[#231b14] px-4 py-2 text-xs font-bold text-[#e5d8c3] hover:border-[#f5d07a] hover:text-white cursor-pointer"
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
                  className="flex items-center gap-1.5 rounded-sm border border-[#d6b36a]/60 bg-[#29201a] px-4 py-2 text-xs font-extrabold text-[#fef3c7] hover:border-[#f5d07a] hover:bg-[#362a22] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#fbbf24]" />
                  Revanche
                </button>

                {finalReport.victory && nextTierDef && (
                  <button
                    type="button"
                    onClick={() => {
                      roAudio.playUiOpen();
                      onChallengeNextTier(nextTierDef.tier);
                    }}
                    className="flex items-center gap-1.5 rounded-sm border-2 border-[#f5d07a] bg-gradient-to-b from-[#b45309] to-[#78350f] px-4 py-2 text-xs font-extrabold text-[#fef3c7] shadow-[0_4px_16px_rgba(0,0,0,0.65)] hover:brightness-110 cursor-pointer"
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
    </main>
  );
}
