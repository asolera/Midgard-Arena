/**
 * Authentic Ragnarok Online Mage & Wizard Spell Effect Sprite Sheets
 * Extracted from official RO client .str/.spr effects and rendered with additive/screen
 * compositing exactly like the classic Ragnarok Online renderer.
 */

export type RoVfxKey =
  | 'fireBolt'
  | 'coldBolt'
  | 'lightningBolt'
  | 'soulStrike'
  | 'napalmBeat'
  | 'fireBall'
  | 'frostDiver'
  | 'thunderstorm'
  | 'stoneCurse'
  | 'jupitel'
  | 'waterBall'
  | 'earthSpike'
  | 'heavenDrive'
  | 'firePillar'
  | 'stormGust'
  | 'meteorStorm'
  | 'vermilion';

export interface RoVfxSheetSpec {
  frames: number;
  frameW: number;
  frameH: number;
  /** Default visual scale multiplier relative to battle cell scale */
  scale: number;
  /** Vertical anchor fraction (0 = top, 1 = bottom at entity feet) */
  anchorY: number;
  /** Additive blend mode: 'screen' preserves rich colors while keeping pure black transparent */
  blend: GlobalCompositeOperation;
}

export const RO_VFX_SPECS: Record<RoVfxKey, RoVfxSheetSpec> = {
  fireBolt: { frames: 11, frameW: 117, frameH: 91, scale: 1.05, anchorY: 0.78, blend: 'screen' },
  coldBolt: { frames: 15, frameW: 126, frameH: 99, scale: 1.05, anchorY: 0.78, blend: 'screen' },
  lightningBolt: { frames: 18, frameW: 99, frameH: 113, scale: 1.2, anchorY: 0.88, blend: 'screen' },
  soulStrike: { frames: 13, frameW: 132, frameH: 130, scale: 0.85, anchorY: 0.65, blend: 'screen' },
  napalmBeat: { frames: 12, frameW: 94, frameH: 80, scale: 1.35, anchorY: 0.75, blend: 'screen' },
  fireBall: { frames: 3, frameW: 123, frameH: 132, scale: 1.55, anchorY: 0.76, blend: 'screen' },
  frostDiver: { frames: 15, frameW: 89, frameH: 74, scale: 1.35, anchorY: 0.8, blend: 'screen' },
  thunderstorm: { frames: 18, frameW: 132, frameH: 160, scale: 1.45, anchorY: 0.86, blend: 'screen' },
  stoneCurse: { frames: 18, frameW: 167, frameH: 150, scale: 1.05, anchorY: 0.78, blend: 'screen' },
  jupitel: { frames: 18, frameW: 155, frameH: 126, scale: 1.15, anchorY: 0.68, blend: 'screen' },
  waterBall: { frames: 18, frameW: 74, frameH: 190, scale: 0.95, anchorY: 0.85, blend: 'screen' },
  earthSpike: { frames: 8, frameW: 137, frameH: 106, scale: 1.15, anchorY: 0.82, blend: 'screen' },
  heavenDrive: { frames: 18, frameW: 273, frameH: 190, scale: 1.18, anchorY: 0.76, blend: 'screen' },
  firePillar: { frames: 18, frameW: 124, frameH: 204, scale: 1.25, anchorY: 0.88, blend: 'screen' },
  stormGust: { frames: 18, frameW: 212, frameH: 189, scale: 1.85, anchorY: 0.78, blend: 'screen' },
  meteorStorm: { frames: 18, frameW: 260, frameH: 167, scale: 1.15, anchorY: 0.8, blend: 'screen' },
  vermilion: { frames: 18, frameW: 192, frameH: 190, scale: 1.9, anchorY: 0.8, blend: 'screen' },
};

const vfxImageCache = new Map<RoVfxKey, HTMLImageElement>();

export function preloadRoVfxSprites(): void {
  if (typeof Image === 'undefined') return;
  (Object.keys(RO_VFX_SPECS) as RoVfxKey[]).forEach((key) => {
    if (vfxImageCache.has(key)) return;
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = `./src/assets/vfx/vfx_${key}.png`;
    vfxImageCache.set(key, img);
  });
}

/**
 * Draws an official Ragnarok Online spell effect sprite frame at (x, y) synced to normalized progress t in [0..1].
 * Returns true if the sprite was ready and drawn, or false so callers can fall back cleanly.
 */
export function drawRoVfxSprite(
  ctx: CanvasRenderingContext2D,
  key: RoVfxKey,
  x: number,
  y: number,
  t: number,
  worldScale: number,
  extraScale = 1,
  alpha = 1
): boolean {
  preloadRoVfxSprites();
  const img = vfxImageCache.get(key);
  if (!img || !img.complete || img.naturalWidth <= 0) return false;

  const spec = RO_VFX_SPECS[key];
  const clampedT = Math.max(0, Math.min(0.9999, t));
  const exactFrame = clampedT * spec.frames;
  const frameIdx = Math.floor(exactFrame);
  const nextFrameIdx = Math.min(spec.frames - 1, frameIdx + 1);
  const frac = exactFrame - frameIdx;

  // Crisp subtle scale-in at spawn for juicy RO spell punch
  const introScale = clampedT < 0.12 ? 0.86 + (clampedT / 0.12) * 0.14 : 1;
  const dw = spec.frameW * spec.scale * worldScale * extraScale * introScale;
  const dh = spec.frameH * spec.scale * worldScale * extraScale * introScale;

  // Smooth fade-in and tail fade-out
  const headFade = clampedT < 0.06 ? clampedT / 0.06 : 1;
  const tailFade = clampedT > 0.82 ? Math.max(0, 1 - (clampedT - 0.82) / 0.18) : 1;
  const finalAlpha = Math.max(0, Math.min(1, alpha * headFade * tailFade));

  ctx.save();
  ctx.globalCompositeOperation = spec.blend;
  ctx.imageSmoothingEnabled = true;

  // Base frame
  ctx.globalAlpha = finalAlpha * (nextFrameIdx !== frameIdx ? 1 - frac * 0.45 : 1);
  ctx.drawImage(
    img,
    frameIdx * spec.frameW,
    0,
    spec.frameW,
    spec.frameH,
    x - dw * 0.5,
    y - dh * spec.anchorY,
    dw,
    dh
  );

  // Subtle cross-frame blend to smooth low-frame-count STR animations (e.g. Fire Ball / Earth Spike)
  if (nextFrameIdx !== frameIdx && frac > 0.15) {
    ctx.globalAlpha = finalAlpha * frac * 0.55;
    ctx.drawImage(
      img,
      nextFrameIdx * spec.frameW,
      0,
      spec.frameW,
      spec.frameH,
      x - dw * 0.5,
      y - dh * spec.anchorY,
      dw,
      dh
    );
  }
  ctx.restore();
  return true;
}
