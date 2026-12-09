import { useEffect, useRef } from 'react';
import { drawHeroPreviewOnCanvas, preloadRpgAssets } from '../rpgSprites';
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

    const draw = () => {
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
      });
      ctx.restore();
    };

    draw();
    // Poll briefly until remote/local sprite sheet & headgear overlays finish decoding
    const timers = [80, 220, 500, 1000].map((ms) => window.setTimeout(draw, ms));
    return () => timers.forEach((id) => window.clearTimeout(id));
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
    width,
    height,
  ]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
