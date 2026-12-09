import { useEffect, useRef } from 'react';
import { MONSTERS_DB } from '../database';

interface MonsterSpritePreviewProps {
  mobId: number;
  silhouette?: boolean;
  animated?: boolean;
  size?: number;
  className?: string;
}

export function MonsterSpritePreview({
  mobId,
  silhouette = false,
  animated = true,
  size = 64,
  className = '',
}: MonsterSpritePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const mob = MONSTERS_DB[mobId];
    const canvas = canvasRef.current;
    if (!mob || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = mob.sheetUrl;

    let rafId = 0;
    let startTime = performance.now();
    let cancelled = false;

    const renderFrame = (now: number) => {
      if (cancelled) return;
      if (img.complete && img.naturalWidth > 0) {
        const elapsed = Math.max(0, (now - startTime) / 1000);
        const fps = mobId === 1063 ? 10 : mobId === 1008 ? 5 : 6;
        const frame = animated ? Math.floor(elapsed * fps) % mob.sheetFrames : 0;

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);
        ctx.imageSmoothingEnabled = false;

        const maxDim = Math.max(mob.cellW, mob.cellH);
        const drawScale = (size * 0.78) / maxDim;
        const dw = mob.cellW * drawScale;
        const dh = mob.cellH * drawScale;
        const dx = (size - dw) / 2;
        const dy = (size - dh) / 2 + 2;

        ctx.drawImage(img, frame * mob.cellW, 0, mob.cellW, mob.cellH, dx, dy, dw, dh);

        if (silhouette) {
          ctx.globalCompositeOperation = 'source-in';
          ctx.fillStyle = '#09090b';
          ctx.fillRect(0, 0, size, size);
        }
        ctx.restore();
      }
      if (animated || !img.complete) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    img.onload = () => {
      startTime = performance.now();
      renderFrame(startTime);
    };
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [mobId, silhouette, animated, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
