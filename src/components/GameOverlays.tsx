import React from 'react';
import { Play, RotateCcw, X } from 'lucide-react';
import { HudSnapshot, StatusEffectType, UnitHudSummary } from '../game/types';

interface GameOverlaysProps {
  hud: HudSnapshot;
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onCloseInspector: () => void;
}

const STATUS_LABELS: Record<StatusEffectType, string> = {
  freeze: 'Congelado',
  stun: 'Atordoado',
  poison: 'Envenenado',
  lexAeterna: 'Lex Aeterna (2x)',
  kyrie: 'Kyrie Eleison',
  blessing: 'Bênção',
  increaseAgi: 'Aum. Agilidade',
  trueSight: 'Visão Real',
  windWalk: 'Caminho Vento',
  twoHandQuicken: 'Rapidez 2M',
  endure: 'Vigor',
  autoGuard: 'Bloqueio',
  cloaking: 'Furtividade',
  energyCoat: 'Prot. Arcana',
  ankleSnare: 'Preso',
  provoke: 'Provocado',
};

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

const UnitInspectorCard: React.FC<{ unit: UnitHudSummary; onClose: () => void }> = ({
  unit,
  onClose,
}) => {
  const statsList: { label: string; base: number; bonus: number }[] = [
    { label: 'STR', base: unit.baseStats.str, bonus: unit.jobBonuses.str },
    { label: 'AGI', base: unit.baseStats.agi, bonus: unit.jobBonuses.agi },
    { label: 'VIT', base: unit.baseStats.vit, bonus: unit.jobBonuses.vit },
    { label: 'INT', base: unit.baseStats.int, bonus: unit.jobBonuses.int },
    { label: 'DEX', base: unit.baseStats.dex, bonus: unit.jobBonuses.dex },
    { label: 'LUK', base: unit.baseStats.luk, bonus: unit.jobBonuses.luk },
  ];

  return (
    <aside className="pointer-events-auto fixed bottom-4 left-4 z-30 w-[300px] rounded-sm border border-[#d6b36a]/70 bg-[#17120f]/94 p-3.5 text-[#f5efe6] shadow-[0_8px_28px_rgba(0,0,0,0.75)]">
      <div className="flex items-start justify-between gap-2 border-b border-[#d6b36a]/25 pb-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display text-sm font-bold text-[#fef3c7]">{unit.name}</h3>
            <span className={`text-[11px] font-semibold ${unit.team === 1 ? 'text-blue-300' : 'text-red-300'}`}>
              Time {unit.team}
            </span>
          </div>
          <p className="text-[11px] text-[#c7beb4]">
            Lv {unit.baseLevel} / Job {unit.jobLevel} · {unit.roleTag}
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
      <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px] font-mono-num">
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
      <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1 border-t border-[#d6b36a]/20 pt-2 text-[11px] font-mono-num">
        {statsList.map((s) => (
          <div key={s.label} className="flex justify-between">
            <span className="text-[#d6b36a] font-semibold">{s.label}</span>
            <span>
              {s.base}
              <span className="text-[#93c5fd]">+{s.bonus}</span>
            </span>
          </div>
        ))}
      </div>

      {/* Derived Combat Stats */}
      <div className="mt-2 grid grid-cols-3 gap-1 border-t border-[#d6b36a]/20 pt-2 text-[10px] font-mono-num text-[#d6d3d1]">
        <div>ATK {unit.derived.atkMax}</div>
        <div>MATK {unit.derived.matkMax}</div>
        <div>ASPD {unit.derived.aspd}</div>
        <div>DEF {unit.derived.hardDef}+{unit.derived.softDef}</div>
        <div>FLEE {unit.derived.flee}</div>
        <div>CRIT {unit.derived.crit}%</div>
      </div>

      {/* Stat Points Verification & Weapon */}
      <div className="mt-2 flex items-center justify-between border-t border-[#d6b36a]/20 pt-2 text-[10px] text-[#a8a29e]">
        <span className="truncate max-w-[160px]">{unit.weaponName}</span>
        <span className="font-mono-num text-[#fde68a] whitespace-nowrap">
          Pts: {unit.statPointsUsed}/{unit.statPointsBudget}
        </span>
      </div>

      {unit.activeStatuses.length > 0 && (
        <div className="mt-2 border-t border-[#d6b36a]/20 pt-1.5 text-[10px] text-[#fde68a]">
          {unit.activeStatuses.map((s) => STATUS_LABELS[s] ?? s).join(' · ')}
        </div>
      )}
    </aside>
  );
};

export const GameOverlays: React.FC<GameOverlaysProps> = ({
  hud,
  onStart,
  onResume,
  onRestart,
  onCloseInspector,
}) => {
  const selectedUnit = hud.selectedUnitId
    ? hud.units.find((u) => u.id === hud.selectedUnitId) ?? null
    : null;

  return (
    <>
      {/* Optional Unit Build Inspector */}
      {selectedUnit && hud.phase !== 'TITLE' && hud.phase !== 'VICTORY' && (
        <UnitInspectorCard unit={selectedUnit} onClose={onCloseInspector} />
      )}

      {/* TITLE SCREEN OVERLAY — staged cleanly over the live breathing arena */}
      {hud.phase === 'TITLE' && (
        <div className="fixed inset-0 z-30 flex flex-col items-center justify-between bg-gradient-to-b from-[#0e0b08]/78 via-[#0e0b08]/28 to-[#0e0b08]/86 px-6 py-8 sm:py-10">
          {/* Bespoke SVG Title Lockup in calm upper-center space */}
          <div className="flex flex-col items-center text-center mt-2">
            <svg
              width="68"
              height="44"
              viewBox="0 0 68 44"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="mb-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
              aria-hidden="true"
            >
              {/* Crossed Midgard Blades & Golden Crest */}
              <path
                d="M14 36L52 8M54 36L16 8"
                stroke="#e2e8f0"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M12 31L19 38M56 31L49 38"
                stroke="#d6b36a"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M34 5L44 13L40 31L34 37L28 31L24 13L34 5Z"
                fill="#1e293b"
                stroke="#f5d07a"
                strokeWidth="2"
              />
              <path d="M34 11V29M28 18H40" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
            </svg>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-wide text-[#fef3c7] drop-shadow-[0_3px_14px_rgba(0,0,0,0.95)] [text-wrap:balance]">
              Midgard Arena
            </h1>
            <p className="mt-1.5 text-sm sm:text-base font-medium text-[#e7d7bd] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
              Combate Automático 3v3 · Clássico Lv 99
            </p>
          </div>

          {/* Bottom Matchup & Primary Start CTA (keeps center arena & Lv99 heroes clearly visible!) */}
          <div className="flex flex-col items-center gap-4 w-full max-w-2xl">
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-center text-sm text-[#f5efe6] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
              <div>
                <span className="font-display font-bold text-[#93c5fd]">Time 1</span>
                <span className="mx-2 text-[#d6b36a]">—</span>
                <span>Sniper · Paladin · Wizard</span>
              </div>
              <span className="font-display text-xs font-bold text-[#f5d07a]">VS</span>
              <div>
                <span className="font-display font-bold text-[#fca5a5]">Time 2</span>
                <span className="mx-2 text-[#d6b36a]">—</span>
                <span>Priest · Assassin · Knight</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onStart}
              className="group flex items-center gap-2.5 rounded-sm border-2 border-[#f5d07a] bg-gradient-to-b from-[#b45309] to-[#78350f] px-10 py-3 font-display text-lg font-bold tracking-wider text-[#fef3c7] shadow-[0_6px_24px_rgba(0,0,0,0.75)] transition-transform duration-150 hover:scale-[1.03] hover:brightness-110 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <Play className="h-5 w-5 fill-[#fef3c7] text-[#fef3c7]" />
              <span>Start</span>
            </button>

            <p className="text-xs text-[#d6cbbe]/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] text-center">
              Espaço Iniciar · Esc Pausar · Clique em qualquer personagem para ver build Lv 99
            </p>
          </div>
        </div>
      )}

      {/* PAUSE MODAL */}
      {hud.phase === 'PAUSED' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/62 px-4">
          <div className="w-full max-w-sm rounded-sm border border-[#d6b36a]/80 bg-[#1a1410] p-6 text-center shadow-[0_12px_40px_rgba(0,0,0,0.85)]">
            <h2 className="font-display text-2xl font-bold text-[#fef3c7]">Combate Pausado</h2>
            <p className="mt-1.5 text-sm text-[#c7beb4]">
              Tempo decorrido:{' '}
              <span className="font-mono-num font-semibold text-[#fde68a]">
                {formatDuration(hud.elapsedTime)}
              </span>
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={onResume}
                className="flex w-full items-center justify-center gap-2 rounded-sm border border-[#f5d07a] bg-gradient-to-b from-[#b45309] to-[#78350f] px-5 py-2.5 text-sm font-semibold text-[#fef3c7] transition-transform duration-150 hover:brightness-110 active:scale-[0.98] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Continuar Combate</span>
              </button>

              <button
                type="button"
                onClick={onRestart}
                className="flex w-full items-center justify-center gap-2 rounded-sm border border-[#d6b36a]/50 bg-[#29201a] px-5 py-2.5 text-sm font-semibold text-[#f5efe6] transition-colors hover:border-[#f5d07a] hover:bg-[#362a22] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4 text-[#fbbf24]" />
                <span>Reiniciar Combate</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY MODAL */}
      {hud.phase === 'VICTORY' && hud.winner && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/68 px-4 py-6">
          <div className="w-full max-w-2xl rounded-sm border border-[#d6b36a]/85 bg-[#1a1410] p-6 shadow-[0_14px_48px_rgba(0,0,0,0.9)]">
            <div className="text-center border-b border-[#d6b36a]/25 pb-4">
              <p
                className={`text-xs font-semibold tracking-widest ${
                  hud.winner === 1 ? 'text-[#93c5fd]' : 'text-[#fca5a5]'
                }`}
              >
                FIM DE COMBATE · {formatDuration(hud.elapsedTime)}
              </p>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-[#fef3c7]">
                Vitória do Time {hud.winner}
              </h2>
              <p className="mt-1 text-sm text-[#c7beb4]">
                {hud.winner === 1
                  ? 'Sniper, Paladin e Wizard dominaram a arena de Izlude.'
                  : 'Priest, Assassin e Knight dominaram a arena de Izlude.'}
              </p>
            </div>

            {/* Clean Combat Summary Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#d6b36a]/20 text-[11px] text-[#a8a29e]">
                    <th className="py-2 font-medium">Classe (Lv 99)</th>
                    <th className="py-2 font-medium">Time</th>
                    <th className="py-2 font-medium text-right">Dano</th>
                    <th className="py-2 font-medium text-right">Cura</th>
                    <th className="py-2 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d6b36a]/10">
                  {hud.units.map((u) => (
                    <tr key={u.id} className="text-[#f5efe6]">
                      <td className="py-2 font-semibold">
                        {u.name}
                        <span className="ml-1.5 text-[11px] font-normal text-[#a8a29e]">
                          {u.kills > 0 ? `(${u.kills} KO)` : ''}
                        </span>
                      </td>
                      <td
                        className={`py-2 text-xs font-semibold ${
                          u.team === 1 ? 'text-[#93c5fd]' : 'text-[#fca5a5]'
                        }`}
                      >
                        Time {u.team}
                      </td>
                      <td className="py-2 text-right font-mono-num text-[#fde68a]">
                        {u.damageDealt.toLocaleString('pt-BR')}
                      </td>
                      <td className="py-2 text-right font-mono-num text-[#86efac]">
                        {u.healingDone > 0 ? u.healingDone.toLocaleString('pt-BR') : '—'}
                      </td>
                      <td className="py-2 text-right text-xs">
                        {u.alive ? (
                          <span className="text-[#86efac] font-medium">Vivo</span>
                        ) : (
                          <span className="text-[#a8a29e]">Derrotado</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={onRestart}
                className="flex items-center gap-2 rounded-sm border-2 border-[#f5d07a] bg-gradient-to-b from-[#b45309] to-[#78350f] px-8 py-2.5 font-display text-sm font-bold tracking-wider text-[#fef3c7] shadow-[0_4px_16px_rgba(0,0,0,0.65)] transition-transform duration-150 hover:scale-[1.02] hover:brightness-110 active:scale-[0.98] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reiniciar Combate</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
