import React, { useEffect, useRef } from 'react';
import { ROArenaEngine } from '../game/engine';
import { HudSnapshot } from '../game/types';

interface ArenaCanvasProps {
  engineRef: React.MutableRefObject<ROArenaEngine>;
  onHudUpdate: (snapshot: HudSnapshot) => void;
}

export const ArenaCanvas: React.FC<ArenaCanvasProps> = ({ engineRef, onHudUpdate }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onHudUpdateRef = useRef(onHudUpdate);
  onHudUpdateRef.current = onHudUpdate;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(240, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      try {
        engineRef.current.render(ctx, width, height);
      } catch (err) {
        console.error('ArenaCanvas resize render error:', err);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let hudAccum = 0;
    let lastPhase = engineRef.current.phase;
    let running = true;

    // Push initial HUD snapshot immediately
    onHudUpdateRef.current(engineRef.current.getHudSnapshot());

    const tick = (now: number) => {
      if (!running) return;
      rafId = requestAnimationFrame(tick);

      const rawDt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;

      const engine = engineRef.current;
      try {
        engine.update(rawDt);
        engine.render(ctx, width, height);
      } catch (err) {
        console.error('ArenaCanvas tick error:', err);
      }

      hudAccum += rawDt;
      if (hudAccum >= 0.085 || engine.phase !== lastPhase) {
        hudAccum = 0;
        lastPhase = engine.phase;
        onHudUpdateRef.current(engine.getHudSnapshot());
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [engineRef]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    engineRef.current.selectUnitAtScreen(e.clientX, e.clientY, rect);
    onHudUpdate(engineRef.current.getHudSnapshot());
  };

  return (
    <div ref={containerRef} className="fixed inset-0 w-full h-full overflow-hidden bg-[#16120e]">
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="block w-full h-full cursor-pointer"
        aria-label="Arena PvP de Midgard"
      />
    </div>
  );
};
