import { useEffect, useRef } from 'react';
import { RpgSpritePose, drawHeroPreviewOnCanvas, preloadRpgAssets } from '../rpgSprites';
import { Gender, HairColorId, RpgJobClass, WeaponType } from '../types';

interface HeroSpritePreviewProps {
  job: RpgJobClass;
  gender: Gender;
  hairStyle: number;
  hairColor: HairColorId;
  weaponType?: WeaponType;
  hasShield?: boolean;
  headTopId?: number;
  headMidId?: number;
  headLowId?: number;
  useHairStylePreview?: boolean;
  pose?: RpgSpritePose;
  sitting?: boolean;
  animated?: boolean;
  showShadow?: boolean;
  showAura?: boolean;
  width?: number;
  height?: number;
  className?: string;
}

export function HeroSpritePreview({
  job,
  gender,
  hairStyle,
  hairColor,
  weaponType,
  hasShield = false,
  headTopId,
  headMidId,
  headLowId,
  useHairStylePreview = false,
  pose = 'idle',
  sitting = false,
  animated = true,
  showShadow = true,
  showAura,
  width = 112,
  height = 112,
  className = '',
}: HeroSpritePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    preloadRpgAssets();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldAnimate = animated && !prefersReduced && pose !== 'dead';

    // Deterministic slight phase offset so party members don't breathe in eerie lockstep
    const phaseSeed = ((job.length * 1.37 + hairStyle * 0.71) % 3.14);
    let rafId = 0;
    let lastDraw = 0;
    const startTime = performance.now();
    let cancelled = false;

    const drawFrame = (animTime: number) => {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawHeroPreviewOnCanvas(ctx, width, height, {
        job,
        gender,
        hairStyle,
        hairColor,
        weaponType,
        hasShield,
        headTopId,
        headMidId,
        headLowId,
        useHairStylePreview,
        animTime,
        pose,
        sitting,
        showShadow,
        showAura,
      });
      ctx.restore();
    };

    if (!shouldAnimate) {
      drawFrame(0);
      const timers = [80, 220, 500, 1000].map((ms) => window.setTimeout(() => drawFrame(0), ms));
      return () => timers.forEach((id) => window.clearTimeout(id));
    }

    const tick = (now: number) => {
      if (cancelled) return;
      // Throttle preview canvas to ~30fps for buttery smoothness with minimal CPU overhead
      if (now - lastDraw >= 32) {
        lastDraw = now;
        const elapsed = (now - startTime) / 1000 + phaseSeed;
        drawFrame(elapsed);
      }
      rafId = requestAnimationFrame(tick);
    };

    drawFrame(phaseSeed);
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [
    job,
    gender,
    hairStyle,
    hairColor,
    weaponType,
    hasShield,
    headTopId,
    headMidId,
    headLowId,
    useHairStylePreview,
    pose,
    sitting,
    animated,
    showShadow,
    showAura,
    width,
    height,
  ]);

  if (!sitting || pose === 'dead') {
    return (
      <canvas
        ref={canvasRef}
        style={{ width, height }}
        className={`pointer-events-none select-none ${className}`}
      />
    );
  }

  return (
    <div
      style={{ width, height }}
      className={`relative inline-flex shrink-0 items-center justify-center pointer-events-none select-none ${className}`}
    >
      <canvas ref={canvasRef} style={{ width, height }} className="block" />
      <span
        aria-hidden="true"
        className="ro-zzz-glyph absolute top-0.5 right-1 font-extrabold text-[10px] leading-none text-sky-200"
      >
        Z
      </span>
      <span
        aria-hidden="true"
        style={{ animationDelay: '0.7s' }}
        className="ro-zzz-glyph absolute top-1.5 right-2.5 font-extrabold text-[8px] leading-none text-sky-300"
      >
        z
      </span>
    </div>
  );
}
