import React from 'react';
import { Pause, Volume2, VolumeX } from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface TeamHudProps {
  hud: HudSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onSelectUnit: (unitId: string) => void;
}

function formatClock(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const TeamHud: React.FC<TeamHudProps> = ({
  hud,
  muted,
  onToggleMute,
  onPause,
  onSelectUnit,
}) => {
  const t1Pct = hud.team1MaxHp > 0 ? Math.max(0, Math.min(100, (hud.team1Hp / hud.team1MaxHp) * 100)) : 0;
  const t2Pct = hud.team2MaxHp > 0 ? Math.max(0, Math.min(100, (hud.team2Hp / hud.team2MaxHp) * 100)) : 0;

  const team1Units = hud.units.filter((u) => u.team === 1);
  const team2Units = hud.units.filter((u) => u.team === 2);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 px-4 pt-3 sm:px-6">
      <div className="mx-auto flex max-w-[1360px] items-start justify-between gap-4">
        {/* Left + Center + Right Team HP Bars */}
        <div className="flex flex-1 items-start justify-center gap-3 sm:gap-5 pr-24 sm:pr-32">
          {/* TEAM 1 AGGREGATE HP BAR */}
          <div className="pointer-events-auto flex-1 max-w-[460px]">
            <div className="flex items-baseline justify-between mb-1 px-0.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-display text-xs sm:text-sm font-bold tracking-wide text-[#dbeafe] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] whitespace-nowrap">
                  Time 1
                </span>
                <span className="hidden md:inline text-xs text-[#bfdbfe]/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] truncate">
                  Sniper · Paladin · Wizard
                </span>
              </div>
              <span className="font-mono-num text-xs sm:text-sm font-bold text-[#f8fafc] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] whitespace-nowrap">
                {hud.team1Hp.toLocaleString('pt-BR')} / {hud.team1MaxHp.toLocaleString('pt-BR')}
              </span>
            </div>

            {/* Classic Gilded RO Team Bar */}
            <div className="relative h-5 w-full overflow-hidden rounded-sm border border-[#d6b36a]/70 bg-[#181310]/90 shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
              <div
                className="h-full transition-transform duration-150 ease-out origin-left"
                style={{
                  transform: `scaleX(${t1Pct / 100})`,
                  background:
                    t1Pct > 28
                      ? 'linear-gradient(180deg, #60a5fa 0%, #2563eb 55%, #1d4ed8 100%)'
                      : 'linear-gradient(180deg, #f87171 0%, #dc2626 60%, #991b1b 100%)',
                }}
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[40%] bg-white/15" />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-2 text-[11px] font-mono-num font-semibold text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                <span>{Math.round(t1Pct)}%</span>
                <span>{hud.team1Alive}/3 vivos</span>
              </div>
            </div>

            {/* Individual hero compact text selectors */}
            <div className="mt-1.5 flex items-center gap-3 px-0.5 text-[11px] text-[#e7e5e4]">
              {team1Units.map((u) => {
                const pct = Math.round((u.hp / u.maxHp) * 100);
                const selected = hud.selectedUnitId === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => onSelectUnit(u.id)}
                    className={`flex items-center gap-1.5 transition-opacity whitespace-nowrap cursor-pointer ${
                      !u.alive ? 'opacity-45 line-through' : 'opacity-95 hover:opacity-100'
                    } ${selected ? 'text-amber-300 font-semibold underline underline-offset-4' : ''}`}
                    title={`Inspecionar ${u.name} (Lv 99)`}
                  >
                    <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">{u.name}</span>
                    <span className="font-mono-num text-[10px] text-[#93c5fd] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                      {u.alive ? `${pct}%` : 'KO'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CENTER MATCH CLOCK */}
          <div className="flex flex-col items-center shrink-0 pt-1">
            <div className="rounded-sm border border-[#d6b36a]/65 bg-[#1b1511]/92 px-3 py-1 shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
              <div className="font-mono-num text-sm sm:text-base font-bold tracking-wider text-[#fde68a]">
                {formatClock(hud.elapsedTime)}
              </div>
            </div>
            <span className="mt-0.5 font-display text-[10px] font-bold tracking-widest text-[#e7d3a6]/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
              LV 99 · 3v3
            </span>
          </div>

          {/* TEAM 2 AGGREGATE HP BAR */}
          <div className="pointer-events-auto flex-1 max-w-[460px]">
            <div className="flex items-baseline justify-between mb-1 px-0.5">
              <span className="font-mono-num text-xs sm:text-sm font-bold text-[#f8fafc] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] whitespace-nowrap">
                {hud.team2Hp.toLocaleString('pt-BR')} / {hud.team2MaxHp.toLocaleString('pt-BR')}
              </span>
              <div className="flex items-center gap-2 min-w-0">
                <span className="hidden md:inline text-xs text-[#fecaca]/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] truncate">
                  Priest · Assassin · Knight
                </span>
                <span className="font-display text-xs sm:text-sm font-bold tracking-wide text-[#fee2e2] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] whitespace-nowrap">
                  Time 2
                </span>
              </div>
            </div>

            <div className="relative h-5 w-full overflow-hidden rounded-sm border border-[#d6b36a]/70 bg-[#181310]/90 shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
              <div
                className="h-full transition-transform duration-150 ease-out origin-right"
                style={{
                  transform: `scaleX(${t2Pct / 100})`,
                  background:
                    t2Pct > 28
                      ? 'linear-gradient(180deg, #f87171 0%, #dc2626 55%, #991b1b 100%)'
                      : 'linear-gradient(180deg, #fb923c 0%, #b91c1c 60%, #7f1d1d 100%)',
                }}
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[40%] bg-white/15" />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-2 text-[11px] font-mono-num font-semibold text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                <span>{hud.team2Alive}/3 vivos</span>
                <span>{Math.round(t2Pct)}%</span>
              </div>
            </div>

            <div className="mt-1.5 flex items-center justify-end gap-3 px-0.5 text-[11px] text-[#e7e5e4]">
              {team2Units.map((u) => {
                const pct = Math.round((u.hp / u.maxHp) * 100);
                const selected = hud.selectedUnitId === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => onSelectUnit(u.id)}
                    className={`flex items-center gap-1.5 transition-opacity whitespace-nowrap cursor-pointer ${
                      !u.alive ? 'opacity-45 line-through' : 'opacity-95 hover:opacity-100'
                    } ${selected ? 'text-amber-300 font-semibold underline underline-offset-4' : ''}`}
                    title={`Inspecionar ${u.name} (Lv 99)`}
                  >
                    <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">{u.name}</span>
                    <span className="font-mono-num text-[10px] text-[#fca5a5] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                      {u.alive ? `${pct}%` : 'KO'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* TOP-RIGHT CORNER: MUTE + PAUSE BUTTON */}
        <div className="pointer-events-auto fixed right-4 top-3 z-30 flex items-center gap-2 sm:right-6">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Ativar som' : 'Silenciar som'}
            className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#d6b36a]/65 bg-[#1b1511]/92 text-[#f5efe6] shadow-[0_2px_8px_rgba(0,0,0,0.65)] transition-colors hover:border-[#f5d07a] hover:bg-[#2a211b] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            {muted ? <VolumeX className="h-4 w-4 text-[#a8a29e]" /> : <Volume2 className="h-4 w-4 text-[#fde68a]" />}
          </button>

          {hud.phase === 'PLAYING' && (
            <button
              type="button"
              onClick={onPause}
              className="flex h-10 items-center gap-2 rounded-sm border border-[#d6b36a]/75 bg-[#1b1511]/92 px-3.5 text-xs font-semibold text-[#fef3c7] shadow-[0_2px_8px_rgba(0,0,0,0.65)] transition-colors hover:border-[#f5d07a] hover:bg-[#2c221b] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              <Pause className="h-3.5 w-3.5 text-[#fbbf24]" />
              <span>Pausar</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
