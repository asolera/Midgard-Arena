import { useEffect, useRef } from 'react';
import { MONSTERS_DB } from '../database';
import { classifyMonsterArchetype, getMonsterActMotion } from '../roSpriteAnim';

interface MonsterSpritePreviewProps {
  mobId: number;
  silhouette?: boolean;
  animated?: boolean;
  size?: number;
  className?: string;
}

const sharedMobPreviewImgs = new Map<number, HTMLImageElement>();

function getSharedMobPreviewImage(mobId: number, sheetUrl: string): HTMLImageElement {
  const existing = sharedMobPreviewImgs.get(mobId);
  if (existing) return existing;
  const img = new Image();
  img.referrerPolicy = 'no-referrer';
  img.decoding = 'async';
  img.src = sheetUrl;
  sharedMobPreviewImgs.set(mobId, img);
  return img;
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

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldAnimate = animated && !prefersReduced;
    const archetype = classifyMonsterArchetype(mob);

    const img = getSharedMobPreviewImage(mob.id, mob.sheetUrl);

    let rafId = 0;
    let lastDraw = 0;
    let startTime = performance.now();
    let cancelled = false;
    let isVisible = true;
    let observer: IntersectionObserver | null = null;

    const drawCurrentFrame = (now: number) => {
      if (cancelled || !img.complete || img.naturalWidth <= 0) return;
      const elapsed = shouldAnimate ? Math.max(0, (now - startTime) / 1000) : 0;
      const fps = mobId === 1063 ? 10 : mobId === 1008 ? 5 : 6.2;
      const frame = shouldAnimate ? Math.floor(elapsed * fps) % mob.sheetFrames : 0;
      const motion = shouldAnimate
        ? getMonsterActMotion('idle', 0, elapsed, -1, archetype)
        : { offsetX: 0, offsetY: 0, scaleX: 1, scaleY: 1, tiltRad: 0, shadowScale: 1, hoverLift: 0 };

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.imageSmoothingEnabled = false;

      const maxDim = Math.max(mob.cellW, mob.cellH);
      const drawScale = (size * 0.74) / maxDim;
      const dw = Math.round(mob.cellW * drawScale);
      const dh = Math.round(mob.cellH * drawScale);
      const footX = Math.round(size / 2);
      const footY = Math.round(size * 0.84);
      const motionScale = size / 80;

      // Subtle grounded contact shadow (reactive to hover/slime bounce)
      if (!silhouette && size >= 40) {
        const shRx = Math.max(8, dw * 0.34) * motion.shadowScale;
        const shRy = Math.max(3, shRx * 0.34);
        const shGrad = ctx.createRadialGradient(footX, footY, shRx * 0.15, footX, footY, shRx);
        shGrad.addColorStop(0, 'rgba(6, 8, 12, 0.45)');
        shGrad.addColorStop(0.65, 'rgba(6, 8, 12, 0.18)');
        shGrad.addColorStop(1, 'rgba(6, 8, 12, 0)');
        ctx.fillStyle = shGrad;
        ctx.beginPath();
        ctx.ellipse(footX, footY, shRx, shRy, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(
        Math.round(footX + motion.offsetX * motionScale),
        Math.round(footY + motion.offsetY * motionScale)
      );
      if (Math.abs(motion.tiltRad) > 0.003) ctx.rotate(motion.tiltRad);
      ctx.scale(motion.scaleX, motion.scaleY);

      ctx.drawImage(
        img,
        frame * mob.cellW,
        0,
        mob.cellW,
        mob.cellH,
        Math.round(-dw / 2),
        Math.round(-dh),
        dw,
        dh
      );
      ctx.restore();

      if (silhouette) {
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = '#09090b';
        ctx.fillRect(0, 0, size, size);
      }
      ctx.restore();
    };

    const renderFrame = (now: number) => {
      if (cancelled) return;
      if (!isVisible || (typeof document !== 'undefined' && document.hidden)) {
        rafId = 0;
        return;
      }
      if (img.complete && img.naturalWidth > 0) {
        if (!shouldAnimate || now - lastDraw >= 40) {
          lastDraw = now;
          drawCurrentFrame(now);
        }
        if (!shouldAnimate) {
          rafId = 0;
          return;
        }
      }
      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (cancelled || rafId !== 0) return;
      rafId = requestAnimationFrame(renderFrame);
    };

    const onImgLoad = () => {
      if (cancelled) return;
      startTime = performance.now();
      lastDraw = 0;
      drawCurrentFrame(startTime);
      if (shouldAnimate && isVisible) startLoop();
    };

    if (!img.complete) {
      img.addEventListener('load', onImgLoad);
    } else {
      drawCurrentFrame(performance.now());
    }

    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isVisible = Boolean(entry?.isIntersecting);
          if (isVisible) {
            lastDraw = 0;
            if (!shouldAnimate) {
              drawCurrentFrame(performance.now());
            } else {
              startLoop();
            }
          } else if (rafId !== 0) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { threshold: 0.01 }
      );
      observer.observe(canvas);
    }

    if (shouldAnimate || !img.complete) {
      startLoop();
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      img.removeEventListener('load', onImgLoad);
      if (rafId !== 0) cancelAnimationFrame(rafId);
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
