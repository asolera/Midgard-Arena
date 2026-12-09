import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { roAudio } from '../game/audio';
import { ROArenaEngine } from '../game/engine';
import { HudSnapshot } from '../game/types';
import { ArenaCanvas } from './ArenaCanvas';
import { GameOverlays } from './GameOverlays';
import { TeamHud } from './TeamHud';

interface PvpPocModeProps {
  onBackToRpg: () => void;
}

export function PvpPocMode({ onBackToRpg }: PvpPocModeProps) {
  const engineRef = useRef<ROArenaEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new ROArenaEngine();
  }

  const [hud, setHud] = useState<HudSnapshot>(() => engineRef.current!.getHudSnapshot());
  const [muted, setMuted] = useState(false);

  const syncHud = useCallback(() => {
    if (engineRef.current) {
      setHud(engineRef.current.getHudSnapshot());
    }
  }, []);

  const handleStart = useCallback(() => {
    engineRef.current?.startMatch();
    syncHud();
  }, [syncHud]);

  const handlePause = useCallback(() => {
    engineRef.current?.setPaused(true);
    syncHud();
  }, [syncHud]);

  const handleResume = useCallback(() => {
    engineRef.current?.setPaused(false);
    syncHud();
  }, [syncHud]);

  const handleRestart = useCallback(() => {
    engineRef.current?.restartMatch();
    syncHud();
  }, [syncHud]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      roAudio.setMuted(next);
      return next;
    });
  }, []);

  const handleSelectUnit = useCallback(
    (unitId: string) => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.selectedUnitId = engine.selectedUnitId === unitId ? null : unitId;
      syncHud();
    },
    [syncHud]
  );

  const handleCloseInspector = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.selectedUnitId = null;
      syncHud();
    }
  }, [syncHud]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (engine.phase === 'TITLE' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        handleStart();
      } else if (e.code === 'Escape') {
        if (engine.phase === 'PLAYING') {
          e.preventDefault();
          handlePause();
        } else if (engine.phase === 'PAUSED') {
          e.preventDefault();
          handleResume();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStart, handlePause, handleResume]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#14110e]">
      <ArenaCanvas
        engineRef={engineRef as React.MutableRefObject<ROArenaEngine>}
        onHudUpdate={setHud}
      />

      <button
        onClick={onBackToRpg}
        className="fixed bottom-4 left-4 z-40 flex items-center gap-1.5 rounded border border-[#c8a15a]/70 bg-[#1a140f]/95 px-3.5 py-2 text-xs font-bold text-[#f5d999] shadow-xl transition hover:border-[#fef08a] hover:bg-[#2a2016] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Voltar ao RPG
      </button>

      {hud.phase !== 'TITLE' && (
        <TeamHud
          hud={hud}
          muted={muted}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onSelectUnit={handleSelectUnit}
        />
      )}

      <GameOverlays
        hud={hud}
        onStart={handleStart}
        onResume={handleResume}
        onRestart={handleRestart}
        onCloseInspector={handleCloseInspector}
      />
    </main>
  );
}
