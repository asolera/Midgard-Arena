// ============================================================================
// RAGNAROK ONLINE (roBrowser-architecture) Authentic Binary .STR & Effect VFX
// Priority order for every skill:
//   1. Official Gravity RO binary .STR WebGL2 animations (stormgust.str,
//      lord.str, meteor1.str, firepillarbomb.str, holy_cross.str, bowling.str,
//      pierce.str, brandish.str, sonicblow.str, venomdust.str, freeze.str,
//      lightning.str, fire.str, angelus.str, cure.str, concentration.str, ...)
//   2. Official Gravity RO effect textures (ring_*.tga, fire.bmp, lightning.bmp,
//      star01.bmp, star02.bmp, spark.bmp, light.bmp) + particle1..7.spr
//   3. Seamless local sprite-sheet fallback while assets stream on frame 1.
// ============================================================================

import { drawRoVfxSprite } from './roVfxSprites';
import {
  drawRoOfficialEffectTex,
  drawRoOfficialRing,
  drawRoParticle2Frame,
  preloadRoOfficialEffectTextures,
} from './roFormats/roEffectSprites';
import { queueRoBinaryStrEffect } from './roFormats/roStrRenderer';

type StrTexKey = 'ring' | 'spark';

const rawStrTextures: Partial<Record<StrTexKey, HTMLImageElement>> = {};
const tintedTexCache = new Map<string, HTMLCanvasElement>();

export function preloadRoStrTextures(): void {
  preloadRoOfficialEffectTextures();
  if (typeof Image === 'undefined') return;
  if (!rawStrTextures.ring) {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = './src/assets/vfx/refine_ring.png';
    rawStrTextures.ring = img;
  }
  if (!rawStrTextures.spark) {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = './src/assets/vfx/refine_spark.png';
    rawStrTextures.spark = img;
  }
}

function getTintedStrTexture(key: StrTexKey, tint: string): HTMLCanvasElement | HTMLImageElement | null {
  preloadRoStrTextures();
  const base = rawStrTextures[key];
  if (!base || !base.complete || base.naturalWidth <= 0) return null;
  if (tint === '#ffffff' || tint === 'white') return base;

  const cacheKey = `${key}:${tint}`;
  const cached = tintedTexCache.get(cacheKey);
  if (cached) return cached;

  if (typeof document === 'undefined') return base;
  const c = document.createElement('canvas');
  c.width = base.naturalWidth;
  c.height = base.naturalHeight;
  const cctx = c.getContext('2d');
  if (!cctx) return base;

  cctx.drawImage(base, 0, 0);
  cctx.globalCompositeOperation = 'multiply';
  cctx.fillStyle = tint;
  cctx.fillRect(0, 0, c.width, c.height);

  tintedTexCache.set(cacheKey, c);
  return c;
}

/**
 * Draws an official RO radial textured glow ring — prefers real Gravity RO
 * `texture/effect/ring_*.tga`, falling back to `refine_ring.png` while loading.
 */
export function drawRoStrRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rotation: number,
  tint: string,
  alpha: number
): void {
  if (alpha <= 0.01 || rx <= 1 || ry <= 1) return;
  if (drawRoOfficialRing(ctx, x, y, rx, ry, rotation, tint, alpha)) {
    return;
  }

  const tex = getTintedStrTexture('ring', tint);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(x, y);
  if (tex) {
    ctx.scale(1, ry / Math.max(1, rx));
    if (Math.abs(rotation) > 0.001) ctx.rotate(rotation);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(tex, -rx, -rx, rx * 2, rx * 2);
  } else {
    ctx.strokeStyle = tint;
    ctx.lineWidth = Math.max(2, rx * 0.12);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws an official RO starburst impact flash — prefers real Gravity RO
 * `star01.bmp` / `spark.bmp` + binary `particle2.spr` frames!
 */
export function drawRoStrSpark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  tint: string,
  alpha: number,
  squashY = 1
): void {
  if (alpha <= 0.01 || size <= 1) return;

  const drewOfficial = drawRoOfficialEffectTex(
    ctx,
    'star01.bmp',
    x,
    y,
    size * 2,
    size * 2,
    rotation,
    alpha * 0.92,
    true,
    tint,
    squashY
  );

  if (!drewOfficial) {
    const tex = getTintedStrTexture('spark', tint);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(x, y);
    if (squashY !== 1) ctx.scale(1, squashY);
    if (Math.abs(rotation) > 0.001) ctx.rotate(rotation);
    if (tex) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(tex, -size, -size, size * 2, size * 2);
    } else {
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Crisp official Gravity RO binary particle2.spr glint core
  drawRoParticle2Frame(ctx, x, y, size * 0.58, -rotation * 0.6, Math.abs(Math.round(rotation * 5)), alpha * 0.62, squashY, 2);
}

/** Authentic Classic RO Melee Impact Hit Effect (official ring_white.tga + spark.bmp + particle2.spr) */
export function drawRoMeleeHitStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  sizeMult = 1,
  seed = 0.4
): void {
  const cx = x;
  const cy = y - 28 * scale;
  const ease = 1 - (1 - t) * (1 - t);
  const outerR = (14 + 34 * ease) * scale * sizeMult;
  const ringAlpha = t < 0.14 ? (t / 0.14) * 0.92 : Math.max(0, (1 - (t - 0.14) / 0.86) * 0.92);

  // 1. Official RO textured halo ring expansion
  drawRoStrRing(ctx, cx, cy, outerR, outerR * 0.94, seed + t * 0.7, '#fff9db', ringAlpha * 0.84);

  // 2. Crisp initial impact flash starburst (official spark.bmp + star01.bmp)
  if (t < 0.55) {
    const flashT = t / 0.55;
    const sparkAlpha = Math.sin((1 - flashT) * Math.PI * 0.5) * 0.95;
    const sparkSize = (22 + flashT * 18) * scale * sizeMult;
    const drewSpark = drawRoOfficialEffectTex(
      ctx,
      'spark.bmp',
      cx,
      cy,
      sparkSize * 2,
      sparkSize * 2,
      seed * 2.1 + flashT * 0.35,
      sparkAlpha,
      true
    );
    if (!drewSpark) {
      drawRoStrSpark(ctx, cx, cy, sparkSize, seed * 2.1 + flashT * 0.35, '#fffbeb', sparkAlpha);
    }
  }

  // 3. Official RO particle2.spr / particle1.spr outward hit motes
  for (let oi = 0; oi < 4; oi++) {
    const ang = seed + (oi / 4) * Math.PI * 2 + 0.25;
    const orbDist = outerR * (0.76 + (oi % 2) * 0.18);
    const ox = cx + Math.cos(ang) * orbDist;
    const oy = cy + Math.sin(ang) * orbDist * 0.9;
    const orbR = (6 + (oi % 2) * 2.5) * scale * sizeMult * (1 - t * 0.4);
    if (!drawRoParticle2Frame(ctx, ox, oy, orbR, ang, oi + 1, ringAlpha * 0.85, 1, 2)) {
      drawRoOfficialEffectTex(ctx, 'light.bmp', ox, oy, orbR * 2.4, orbR * 2.4, 0, ringAlpha * 0.8, true);
    }
  }
}

/** Authentic Classic RO Archer Double Strafe Starburst (official star01.bmp + star02.bmp + ring_yellow.tga) */
export function drawRoDoubleStrafeStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  sizeMult = 1,
  seed = 0.3
): void {
  const cx = x;
  const cy = y - 32 * scale;
  const burst = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8);
  const expand = 0.48 + 0.72 * (1 - (1 - t) * (1 - t));

  drawRoStrSpark(ctx, cx, cy, 44 * scale * sizeMult * expand, seed, '#fffbeb', burst * 0.96);
  drawRoOfficialEffectTex(
    ctx,
    'star02.bmp',
    cx,
    cy,
    68 * scale * sizeMult * expand,
    68 * scale * sizeMult * expand,
    seed + Math.PI / 8 + t * 0.45,
    burst * 0.88,
    true,
    '#fef08a'
  );
  drawRoStrRing(ctx, cx, cy, 24 * scale * sizeMult * expand, 22 * scale * sizeMult * expand, seed, '#fef9c3', burst * 0.65);
}

/**
 * Authentic Classic RO Fire Bolt:
 * Phase 1 (0..0.36): Diagonal blazing fire.bmp lance plunging from sky onto target (impacts at t = 0.34!).
 * Phase 2 (0.28..1.0): Official RO binary `fire.str` detonation + ring_red.tga shockwave!
 */
export function drawRoFireBoltStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  seed = 0
): void {
  const skyDx = (52 + ((seed % 3) - 1) * 14) * scale;
  const skyDy = -215 * scale;
  const targetY = y - 24 * scale;

  // Phase 1: Descending diagonal flaming bolt spear (official fire.bmp flame trail + lance head)
  if (t < 0.40) {
    const fallT = Math.min(1, t / 0.34);
    const headX = x + skyDx * (1 - fallT);
    const headY = targetY + skyDy * (1 - fallT);
    const ang = Math.atan2(targetY - (targetY + skyDy), x - (x + skyDx));
    const fade = t < 0.34 ? 1 : Math.max(0, 1 - (t - 0.34) / 0.06);

    // Trail of official fire.bmp plumes behind the lance tip
    for (let k = 0; k < 3; k++) {
      const trailFrac = k * 0.14;
      const tx = headX - Math.cos(ang) * (24 + k * 24) * scale;
      const ty = headY - Math.sin(ang) * (24 + k * 24) * scale;
      const s = (36 - k * 6) * scale;
      drawRoOfficialEffectTex(ctx, 'fire.bmp', tx, ty, s, s * 1.45, ang + Math.PI * 0.5, fade * (0.9 - trailFrac), true);
    }

    // Incandescent lance tip
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = fade * 0.95;
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 4.2 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(headX - Math.cos(ang) * 44 * scale, headY - Math.sin(ang) * 44 * scale);
    ctx.lineTo(headX, headY);
    ctx.stroke();
    ctx.restore();

    drawRoStrSpark(ctx, headX, headY, 22 * scale, t * 8, '#fb923c', fade * 0.92);
  }

  // Phase 2: Official RO binary `fire.str` impact detonation + ring_red.tga
  if (t >= 0.28) {
    const expT = Math.min(1, (t - 0.28) / 0.72);
    const queuedStr = queueRoBinaryStrEffect({
      strName: 'fire',
      x,
      y: y + 4 * scale,
      progress: expT,
      scale: scale * 0.62,
      alpha: 0.96,
    });
    drawRoStrRing(
      ctx,
      x,
      y + 2 * scale,
      (16 + expT * 34) * scale,
      (7 + expT * 15) * scale,
      seed + expT,
      '#f97316',
      (1 - expT) * 0.68
    );
    if (!queuedStr) {
      const drawn = drawRoVfxSprite(ctx, 'fireBolt', x, y + 6 * scale, expT, scale, 1.12, 0.98);
      if (!drawn) {
        drawRoOfficialEffectTex(ctx, 'fire.bmp', x, targetY, (44 + expT * 42) * scale, (48 + expT * 44) * scale, seed, (1 - expT) * 0.95, true);
      }
    }
    if (expT < 0.34) {
      drawRoStrSpark(ctx, x, targetY, (30 + expT * 18) * scale, seed, '#fef08a', (1 - expT / 0.34) * 0.85);
    }
  }
}

/**
 * Authentic Classic RO Cold Bolt:
 * Phase 1 (0..0.38): Descending crystalline blue-white ice spear plunging from sky (impacts at t = 0.34!).
 * Phase 2 (0.28..1.0): Official RO binary `freeze.str` shatter burst + ring_blue.tga!
 */
export function drawRoColdBoltStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  seed = 0
): void {
  const skyDx = (42 + ((seed % 3) - 1) * 12) * scale;
  const skyDy = -210 * scale;
  const targetY = y - 24 * scale;

  if (t < 0.40) {
    const fallT = Math.min(1, t / 0.34);
    const headX = x + skyDx * (1 - fallT);
    const headY = targetY + skyDy * (1 - fallT);
    const ang = Math.atan2(targetY - (targetY + skyDy), x - (x + skyDx));
    const fade = t < 0.34 ? 1 : Math.max(0, 1 - (t - 0.34) / 0.06);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = fade * 0.96;
    ctx.translate(headX, headY);
    ctx.rotate(ang);

    const lanceGrad = ctx.createLinearGradient(-74 * scale, 0, 8 * scale, 0);
    lanceGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    lanceGrad.addColorStop(0.5, 'rgba(125, 211, 252, 0.85)');
    lanceGrad.addColorStop(1, 'rgba(240, 249, 255, 0.98)');
    ctx.fillStyle = lanceGrad;
    ctx.beginPath();
    ctx.moveTo(10 * scale, 0);
    ctx.lineTo(-14 * scale, -6.5 * scale);
    ctx.lineTo(-76 * scale, 0);
    ctx.lineTo(-14 * scale, 6.5 * scale);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.moveTo(-48 * scale, 0);
    ctx.lineTo(9 * scale, 0);
    ctx.stroke();
    ctx.restore();

    drawRoStrSpark(ctx, headX, headY, 20 * scale, t * 6, '#bae6fd', fade * 0.92);
  }

  if (t >= 0.28) {
    const expT = Math.min(1, (t - 0.28) / 0.72);
    const queuedStr = queueRoBinaryStrEffect({
      strName: 'freeze',
      x,
      y: y + 2 * scale,
      progress: expT,
      scale: scale * 0.56,
      alpha: 0.94,
    });
    drawRoStrRing(
      ctx,
      x,
      y + 2 * scale,
      (14 + expT * 34) * scale,
      (6 + expT * 15) * scale,
      -expT * 1.4,
      '#38bdf8',
      (1 - expT) * 0.78
    );
    if (!queuedStr) {
      const drawn = drawRoVfxSprite(ctx, 'coldBolt', x, y + 6 * scale, expT, scale, 1.12, 0.98);
      if (!drawn) {
        drawRoStrSpark(ctx, x, targetY, (24 + expT * 30) * scale, expT * 2, '#7dd3fc', (1 - expT) * 0.9);
      }
    }
    if (expT < 0.36) {
      drawRoStrSpark(ctx, x, targetY, (28 + expT * 18) * scale, seed + 0.5, '#e0f2fe', (1 - expT / 0.36) * 0.88);
    }
  }
}

/** Authentic Classic RO Lightning Bolt (official binary `lightning.str` + `lightning.bmp` + ring_yellow.tga) */
export function drawRoLightningBoltStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number
): void {
  const shockAlpha = t < 0.18 ? t / 0.18 : Math.max(0, 1 - (t - 0.18) / 0.82);

  const queuedStr = queueRoBinaryStrEffect({
    strName: 'lightning',
    x,
    y: y + 4 * scale,
    progress: t,
    scale: scale * 0.76,
    alpha: 0.98,
  });

  drawRoStrRing(
    ctx,
    x,
    y + 3 * scale,
    (18 + t * 44) * scale,
    (8 + t * 19) * scale,
    t * 3,
    '#fde047',
    shockAlpha * 0.78
  );

  if (t < 0.52) {
    const boltFade = Math.max(0, 1 - t / 0.52);
    const drewTex = drawRoOfficialEffectTex(
      ctx,
      'lightning.bmp',
      x,
      y - 98 * scale,
      54 * scale,
      210 * scale,
      0,
      boltFade * 0.96,
      true
    );
    if (!drewTex && !queuedStr) {
      drawRoVfxSprite(ctx, 'lightningBolt', x, y + 6 * scale, t, scale, 1.22, 1);
    }
  } else if (!queuedStr) {
    drawRoVfxSprite(ctx, 'lightningBolt', x, y + 6 * scale, t, scale, 1.22, 1);
  }

  if (t < 0.45) {
    drawRoStrSpark(ctx, x, y - 16 * scale, (34 + t * 22) * scale, t * 5, '#fef08a', (1 - t / 0.45) * 0.92);
  }
}

/**
 * Authentic Classic RO Fire Ball:
 * Phase 1 (0..0.33): Blazing `fire.bmp` projectile streaking from caster to target.
 * Phase 2 (0.33..1.0): Official binary `firepillarbomb.str` + `fire.str` explosion!
 */
export function drawRoFireBallStr(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  t: number,
  startScale: number,
  endScale: number
): void {
  if (t < 0.33) {
    const fT = t / 0.33;
    const cx = startX + (endX - startX) * fT;
    const cy =
      startY - 30 * startScale + (endY - 22 * endScale - (startY - 30 * startScale)) * fT -
      Math.sin(fT * Math.PI) * 18 * endScale;
    const prevT = Math.max(0, fT - 0.22);
    const px = startX + (endX - startX) * prevT;
    const py =
      startY - 30 * startScale + (endY - 22 * endScale - (startY - 30 * startScale)) * prevT -
      Math.sin(prevT * Math.PI) * 18 * endScale;
    const ang = Math.atan2(cy - py, cx - px);

    // Official fire.bmp comet plume + trail
    for (let k = 0; k < 3; k++) {
      const tx = cx - Math.cos(ang) * k * 18 * endScale;
      const ty = cy - Math.sin(ang) * k * 18 * endScale;
      const sz = (46 - k * 8) * endScale;
      drawRoOfficialEffectTex(ctx, 'fire.bmp', tx, ty, sz, sz, ang + k, 0.95 - k * 0.22, true);
    }
    drawRoStrSpark(ctx, cx, cy, 26 * endScale, fT * 7, '#fb923c', 0.95);
  } else {
    const expT = (t - 0.33) / 0.67;
    const fade = Math.max(0, 1 - expT);

    const queuedBomb = queueRoBinaryStrEffect({
      strName: 'firepillarbomb',
      x: endX,
      y: endY + 4 * endScale,
      progress: expT,
      scale: endScale * 0.72,
      alpha: 0.98,
    });
    queueRoBinaryStrEffect({
      strName: 'fire',
      x: endX,
      y: endY + 2 * endScale,
      progress: expT,
      scale: endScale * 0.85,
      alpha: 0.9,
    });

    drawRoStrRing(
      ctx,
      endX,
      endY + 4 * endScale,
      (26 + expT * 74) * endScale,
      (12 + expT * 34) * endScale,
      expT * 1.8,
      '#f97316',
      fade * 0.82
    );

    if (!queuedBomb) {
      drawRoVfxSprite(ctx, 'firePillar', endX, endY + 12 * endScale, expT, endScale, 0.86, 0.82);
      drawRoVfxSprite(ctx, 'fireBolt', endX, endY + 10 * endScale, expT, endScale, 1.55, 0.98);
    }

    if (expT < 0.4) {
      drawRoStrSpark(
        ctx,
        endX,
        endY - 22 * endScale,
        (46 + expT * 34) * endScale,
        expT * 2.5,
        '#fef08a',
        (1 - expT / 0.4) * 0.92
      );
    }
  }
}

/**
 * Authentic Classic RO Magnum Break:
 * Official binary `firepillarbomb.str` + `fire.str` + expanding `ring_red.tga` & `ring_yellow.tga`!
 */
export function drawRoMagnumBreakStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  radiusCells = 3.4,
  seed = 0.4
): void {
  const ease = 1 - (1 - t) * (1 - t);
  const fade = t < 0.16 ? t / 0.16 : Math.max(0, 1 - (t - 0.16) / 0.84);
  const maxR = radiusCells * 35 * scale;
  const ringR = maxR * (0.24 + ease * 0.86);

  const queuedBomb = queueRoBinaryStrEffect({
    strName: 'firepillarbomb',
    x,
    y: y + 4 * scale,
    progress: t,
    scale: scale * 0.88,
    alpha: 0.98,
  });
  queueRoBinaryStrEffect({
    strName: 'fire',
    x,
    y: y + 4 * scale,
    progress: Math.min(0.99, t * 1.08),
    scale: scale * 0.95,
    alpha: 0.88,
  });

  drawRoStrRing(ctx, x, y + 2 * scale, ringR, ringR * 0.44, seed + t * 1.4, '#f97316', fade * 0.88);
  drawRoStrRing(ctx, x, y + 2 * scale, ringR * 0.72, ringR * 0.32, -seed - t * 2.1, '#fde047', fade * 0.76);

  if (!queuedBomb) {
    drawRoVfxSprite(ctx, 'firePillar', x, y + 10 * scale, Math.min(0.99, t * 1.05), scale, 1.25, 0.95);
    drawRoVfxSprite(ctx, 'fireBolt', x, y + 6 * scale, Math.min(0.99, t * 1.1), scale, 1.75, 0.96);
  }

  if (t < 0.42) {
    drawRoStrSpark(ctx, x, y - 24 * scale, (54 + t * 40) * scale, seed + t * 2, '#fef08a', (1 - t / 0.42) * 0.92);
  }
}

/**
 * Authentic Classic RO Meteor Storm:
 * 3 staggered real official Gravity RO `meteor1.str` animations (falling meteor + fiery crater)!
 */
export function drawRoMeteorStormStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  radiusCells = 3.3
): void {
  const rad = radiusCells * 24 * scale;
  const drops = [
    { dx: 0, dy: 0, delay: 0.0 },
    { dx: -rad * 0.66, dy: -rad * 0.16, delay: 0.16 },
    { dx: rad * 0.64, dy: rad * 0.14, delay: 0.32 },
  ];

  for (let i = 0; i < drops.length; i++) {
    const d = drops[i];
    const lt = (t - d.delay) / 0.68;
    if (lt < 0 || lt > 1) continue;
    const tx = x + d.dx;
    const ty = y + d.dy;

    const queued = queueRoBinaryStrEffect({
      strName: 'meteor1',
      x: tx,
      y: ty + 4 * scale,
      progress: lt,
      scale: scale * 0.74,
      alpha: 0.98,
    });

    if (queued) continue;

    // Seamless fallback while meteor1.str streams
    if (lt < 0.36) {
      const fT = Math.min(1, lt / 0.32);
      const mx = tx + 110 * scale * (1 - fT);
      const my = ty - 250 * scale * (1 - fT) - 18 * scale;
      drawRoOfficialEffectTex(ctx, 'fire.bmp', mx, my, 52 * scale, 68 * scale, 0.4, 0.95, true);
      drawRoStrSpark(ctx, mx, my, 32 * scale, lt * 12 + i, '#fb923c', 0.95);
    }
    if (lt >= 0.22) {
      const expT = Math.min(1, (lt - 0.22) / 0.78);
      drawRoStrRing(ctx, tx, ty + 4 * scale, (24 + expT * 62) * scale, (10 + expT * 28) * scale, i + expT, '#f97316', (1 - expT) * 0.82);
      drawRoVfxSprite(ctx, 'meteorStorm', tx, ty + 8 * scale, expT, scale, 0.88, 0.98);
    }
  }
}

/** Authentic Classic RO Storm Gust (real official Gravity RO `stormgust.str` 41-layer blizzard!) */
export function drawRoStormGustStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  radiusCells = 5.5
): void {
  const rad = radiusCells * 24 * scale;
  const fade = t < 0.14 ? t / 0.14 : Math.max(0, 1 - (t - 0.14) / 0.86);

  const queued = queueRoBinaryStrEffect({
    strName: 'stormgust',
    x,
    y: y + 6 * scale,
    progress: t,
    scale: scale * 0.76,
    alpha: 0.98,
  });

  drawRoStrRing(ctx, x, y + 6 * scale, rad * 0.82, rad * 0.35, t * 2.2, '#38bdf8', fade * 0.56);

  if (!queued) {
    drawRoStrRing(ctx, x, y + 6 * scale, rad * 0.56, rad * 0.24, -t * 3.6, '#e0f2fe', fade * 0.65);
    const drawn = drawRoVfxSprite(ctx, 'stormGust', x, y + 10 * scale, t, scale, 1.08, 0.98);
    if (!drawn) {
      drawRoStrSpark(ctx, x, y - 24 * scale, rad * 0.7, t * 3, '#bae6fd', fade * 0.8);
    }
  }
}

/** Authentic Classic RO Lord of Vermilion (real official Gravity RO `lord.str` 35-layer tempest!) */
export function drawRoVermilionStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number
): void {
  const fade = t < 0.14 ? t / 0.14 : Math.max(0, 1 - (t - 0.14) / 0.86);

  const queued = queueRoBinaryStrEffect({
    strName: 'lord',
    x,
    y: y + 8 * scale,
    progress: t,
    scale: scale * 0.76,
    alpha: 0.98,
  });

  drawRoStrRing(ctx, x, y + 6 * scale, (65 + t * 82) * scale, (28 + t * 36) * scale, t * 2, '#fde047', fade * 0.55);

  if (!queued) {
    drawRoStrRing(ctx, x, y + 6 * scale, (46 + t * 62) * scale, (20 + t * 27) * scale, -t * 3, '#93c5fd', fade * 0.72);
    drawRoVfxSprite(ctx, 'vermilion', x, y + 10 * scale, t, scale, 1.08, 0.98);
    if (t < 0.35) {
      drawRoStrSpark(ctx, x, y - 40 * scale, 64 * scale, t * 6, '#fef08a', (1 - t / 0.35) * 0.85);
    }
  }
}

/** Authentic Classic RO Bash (Swordman) & Pierce / Brandish / Bowling (.STR) heavy slashes */
export function drawRoBashSlashStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  dir: number,
  color: string,
  strName?: string
): void {
  const cx = x;
  const cy = y - 28 * scale;
  const fade = Math.max(0, 1 - t);

  // Only queue Knight-class .STR files (bowling, pierce, brandish) when explicitly requested — NEVER for Swordman Bash!
  if (strName && strName !== 'bash' && strName !== 'double') {
    const queued = queueRoBinaryStrEffect({
      strName,
      x,
      y: y + 2 * scale,
      progress: t,
      scale: scale * 0.86,
      alpha: 0.98,
    });
    if (queued) {
      if (t < 0.42) {
        drawRoStrSpark(ctx, cx, cy, (30 + t * 18) * scale, 0.4 + t * 0.5, '#fffbeb', (1 - t / 0.42) * 0.75);
      }
      return;
    }
  }

  if (strName === 'double') {
    // Crisp Thief Double Attack dagger slash flash (compact, sharp diagonal cut)
    const slashFade = Math.max(0, 1 - t * 1.15);
    drawRoStrSpark(ctx, cx, cy, (22 + t * 14) * scale, dir * 0.8 + t * 1.4, '#fef08a', slashFade * 0.9);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = slashFade;
    ctx.translate(cx, cy);
    ctx.scale(dir >= 0 ? 1 : -1, 1);
    ctx.strokeStyle = color || '#fde047';
    ctx.lineWidth = Math.max(2, (7 - t * 5) * scale);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-20 * scale, -18 * scale);
    ctx.quadraticCurveTo(4 * scale, -2 * scale, 22 * scale, 18 * scale);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.2, (3 - t * 2) * scale);
    ctx.beginPath();
    ctx.moveTo(-16 * scale, -15 * scale);
    ctx.quadraticCurveTo(4 * scale, -2 * scale, 18 * scale, 15 * scale);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Authentic Swordman Bash: heavy crimson-gold overhead sword cleave + radiant impact burst
  const ease = 1 - (1 - t) * (1 - t);
  const slashAlpha = t < 0.15 ? t / 0.15 : Math.max(0, 1 - (t - 0.15) / 0.85);
  const mainColor = color || '#f97316';

  drawRoStrRing(ctx, cx, cy + 4 * scale, (16 + ease * 36) * scale, (12 + ease * 26) * scale, dir * t * 1.4, mainColor, slashAlpha * 0.72);
  drawRoStrSpark(ctx, cx, cy, (36 + ease * 24) * scale, 0.35 + t * 0.6, '#fffbeb', slashAlpha * 0.98);
  drawRoOfficialEffectTex(ctx, 'star01.bmp', cx, cy, (42 + ease * 28) * scale, (42 + ease * 28) * scale, dir * (0.4 + t * 1.2), slashAlpha * 0.86, true, '#fde047');

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = slashAlpha;
  ctx.translate(cx, cy);
  ctx.scale(dir >= 0 ? 1 : -1, 1);

  // Outer fiery crimson-amber cleave arc
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = Math.max(3, (15 - t * 10) * scale);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-10 * scale, 4 * scale, 38 * scale, -1.45, 0.92);
  ctx.stroke();

  // Mid golden crescent arc
  ctx.strokeStyle = mainColor;
  ctx.lineWidth = Math.max(2.2, (10 - t * 6.8) * scale);
  ctx.beginPath();
  ctx.arc(-8 * scale, 4 * scale, 36 * scale, -1.35, 0.82);
  ctx.stroke();

  // White-hot sword edge highlight
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.5, (4.8 - t * 3.4) * scale);
  ctx.beginPath();
  ctx.arc(-7 * scale, 4 * scale, 35 * scale, -1.18, 0.68);
  ctx.stroke();

  // Heavy downward slash cross-flash on impact
  if (t < 0.45) {
    const impA = (1 - t / 0.45) * 0.95;
    ctx.globalAlpha = impA;
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = Math.max(2, (5.5 - t * 8) * scale);
    ctx.beginPath();
    ctx.moveTo(-24 * scale, -26 * scale);
    ctx.lineTo(24 * scale, 22 * scale);
    ctx.stroke();
  }
  ctx.restore();
}

/** Authentic Classic RO Holy Light / Holy Cross (real official Gravity RO `holy_cross.str` + `cross.str`!) */
export function drawRoHolyLightStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number
): void {
  const cx = x;
  const cy = y - 28 * scale;
  const fade = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8);

  const queued = queueRoBinaryStrEffect({
    strName: 'holy_cross',
    x,
    y: y + 4 * scale,
    progress: t,
    scale: scale * 0.85,
    alpha: 0.98,
  });

  drawRoStrRing(ctx, cx, y + 2 * scale, (18 + t * 34) * scale, (8 + t * 15) * scale, t * 2, '#fde047', fade * 0.72);

  if (queued) {
    if (t < 0.45) {
      drawRoStrSpark(ctx, cx, cy - 8 * scale, (36 + t * 16) * scale, 0, '#fef08a', (1 - t / 0.45) * 0.78);
    }
    return;
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = fade;
  const bW = 30 * scale * (1.15 - t * 0.4);
  const bGrad = ctx.createLinearGradient(cx, y - 245 * scale, cx, y + 6 * scale);
  bGrad.addColorStop(0, 'rgba(254, 240, 138, 0)');
  bGrad.addColorStop(0.5, 'rgba(254, 240, 138, 0.72)');
  bGrad.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
  ctx.fillStyle = bGrad;
  ctx.fillRect(cx - bW / 2, y - 245 * scale, bW, 252 * scale);
  ctx.restore();
  drawRoStrSpark(ctx, cx, cy - 12 * scale, (44 + t * 18) * scale, 0, '#fef08a', fade * 0.95);
}

/**
 * Authentic Classic RO Grand Cross / Magnus Exorcismus:
 * Real official Gravity RO `magnus.str` / `sanctuary.str` + `holy_cross.str`!
 */
export function drawRoGrandCrossStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  radiusCells = 4.8,
  color = '#fef08a'
): void {
  const rad = radiusCells * 30 * scale;
  const fade = t < 0.16 ? t / 0.16 : Math.max(0, 1 - (t - 0.16) / 0.84);
  const expand = 0.65 + 0.35 * Math.min(1, t * 2.2);

  const queuedSanct = queueRoBinaryStrEffect({
    strName: 'sanctuary',
    x,
    y: y + 4 * scale,
    progress: t,
    scale: scale * 0.86,
    alpha: 0.95,
  });
  const queuedCross = queueRoBinaryStrEffect({
    strName: 'holy_cross',
    x,
    y: y + 4 * scale,
    progress: t,
    scale: scale * 1.08,
    alpha: 0.98,
  });

  drawRoStrRing(ctx, x, y, rad * expand, rad * 0.44 * expand, t * 1.4, color, fade * 0.75);

  if (queuedSanct || queuedCross) {
    drawRoStrSpark(ctx, x, y - 24 * scale, 48 * scale * expand, t * 0.8, '#fef08a', fade * 0.78);
    return;
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = fade * 0.92;
  ctx.translate(x, y);
  ctx.scale(1, 0.44);
  const armLen = rad * 0.94 * expand;
  const armW = 24 * scale;
  for (const ang of [0, Math.PI / 2]) {
    ctx.save();
    ctx.rotate(ang);
    const armGrad = ctx.createLinearGradient(-armLen, 0, armLen, 0);
    armGrad.addColorStop(0, 'rgba(254, 240, 138, 0)');
    armGrad.addColorStop(0.2, 'rgba(253, 224, 71, 0.82)');
    armGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)');
    armGrad.addColorStop(0.8, 'rgba(253, 224, 71, 0.82)');
    armGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = armGrad;
    ctx.fillRect(-armLen, -armW * 0.5, armLen * 2, armW);
    ctx.restore();
  }
  ctx.restore();
  drawRoStrSpark(ctx, x, y - 24 * scale, 56 * scale * expand, t * 0.8, '#fef08a', fade * 0.95);
}

/** Authentic Classic RO Heal / First Aid (real official Gravity RO `cure.str` + emerald rising rings!) */
export function drawRoHealStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number
): void {
  const fade = t < 0.18 ? t / 0.18 : Math.max(0, 1 - (t - 0.18) / 0.82);

  const queued = queueRoBinaryStrEffect({
    strName: 'cure',
    x,
    y: y + 2 * scale,
    progress: t,
    scale: scale * 0.85,
    alpha: 0.96,
    tint: [0.65, 1.0, 0.72],
  });

  drawRoStrRing(ctx, x, y + 2 * scale, (22 + t * 20) * scale, (10 + t * 9) * scale, t * 2.6, '#4ade80', fade * 0.85);
  drawRoStrRing(ctx, x, y - t * 48 * scale, 22 * scale, 9 * scale, -t * 3.5, '#bbf7d0', fade * 0.72);

  // Rising glowing emerald-white '+' healing crosses
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = fade * (queued ? 0.85 : 1);
  for (let hi = 0; hi < 5; hi++) {
    const hx = x + Math.sin(hi * 1.9 + t * 3.2) * 18 * scale;
    const hy = y - (14 + hi * 13 + t * 58) * scale;
    const arm = (4.4 + (hi % 2) * 1.1) * scale;
    ctx.fillStyle = hi % 2 === 0 ? '#f0fdf4' : '#86efac';
    ctx.fillRect(hx - arm, hy - 1.5 * scale, arm * 2, 3 * scale);
    ctx.fillRect(hx - 1.5 * scale, hy - arm, 3 * scale, arm * 2);
  }
  ctx.restore();

  drawRoStrSpark(ctx, x, y - 34 * scale - t * 26 * scale, 22 * scale, t * 2, '#bbf7d0', fade * 0.72);
}

/** Authentic Classic RO Buff Auras routed to exact Gravity RO binary .STR animations! */
export function drawRoBuffAuraStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  variant = 'blessing',
  explicitStrName?: string
): void {
  const fade = t < 0.16 ? t / 0.16 : Math.max(0, 1 - (t - 0.16) / 0.84);

  const strMap: Record<string, string> = {
    blessing: 'angel',
    agi: 'twohand',
    angelus: 'angelus',
    focus: 'concentration',
    uproar: 'loud',
    endure: 'adrenaline',
  };
  const strName = explicitStrName ?? strMap[variant] ?? 'angel';

  const queued = queueRoBinaryStrEffect({
    strName,
    x,
    y: y + 4 * scale,
    progress: t,
    scale: scale * 0.82,
    alpha: 0.96,
  });

  if (queued) {
    const ringColor =
      variant === 'agi'
        ? '#38bdf8'
        : variant === 'uproar'
          ? '#fb923c'
          : variant === 'endure'
            ? '#f59e0b'
            : '#fde047';
    drawRoStrRing(ctx, x, y + 2 * scale, (24 + t * 14) * scale, (10 + t * 6) * scale, t * 2, ringColor, fade * 0.52);
    return;
  }

  // Fallback while .STR streams
  if (variant === 'blessing') {
    const haloY = y - (94 - t * 22) * scale;
    drawRoStrRing(ctx, x, haloY, 24 * scale, 8.5 * scale, t * 2, '#fef08a', fade * 0.96);
    drawRoStrRing(ctx, x, y + 2 * scale, 28 * scale, 12 * scale, -t * 1.8, '#fde047', fade * 0.72);
    drawRoStrSpark(ctx, x, haloY, 22 * scale, t * 3, '#fffbeb', fade * 0.9);
  } else if (variant === 'agi') {
    drawRoStrRing(ctx, x, y + 2 * scale, (26 + t * 14) * scale, (11 + t * 5) * scale, t * 5, '#38bdf8', fade * 0.88);
    drawRoStrRing(ctx, x, y - t * 62 * scale, 24 * scale, 9 * scale, -t * 6, '#bae6fd', fade * 0.82);
    drawRoStrSpark(ctx, x, y - 42 * scale - t * 24 * scale, 20 * scale, t * 4, '#e0f2fe', fade * 0.82);
  } else if (variant === 'angelus') {
    const dR = (32 + 10 * Math.sin(t * Math.PI)) * scale;
    drawRoStrRing(ctx, x, y - 30 * scale, dR, dR, t * 1.6, '#fef08a', fade * 0.92);
    drawRoStrRing(ctx, x, y + 2 * scale, dR * 1.05, dR * 0.42, -t * 2, '#fde047', fade * 0.72);
    drawRoStrSpark(ctx, x, y - 62 * scale, 28 * scale, t * 1.2, '#fffbeb', fade * 0.9);
  } else if (variant === 'focus') {
    const r1 = 44 * (1 - t * 0.62) * scale;
    drawRoStrRing(ctx, x, y - 32 * scale, r1, r1, t * 3, '#fbbf24', fade * 0.92);
    drawRoStrSpark(ctx, x, y - 32 * scale, (18 + t * 18) * scale, 0, '#fef9c3', fade * 0.95);
  } else if (variant === 'uproar') {
    drawRoStrRing(ctx, x, y - 24 * scale, (18 + t * 52) * scale, (14 + t * 42) * scale, t * 2, '#fb923c', fade * 0.92);
    drawRoStrRing(ctx, x, y + 2 * scale, (22 + t * 54) * scale, (10 + t * 24) * scale, -t * 2.5, '#fde047', fade * 0.85);
    drawRoStrSpark(ctx, x, y - 36 * scale, 32 * scale, t * 4, '#fef08a', fade * 0.9);
  } else {
    for (let e = 0; e < 3; e++) {
      const ey = y - (8 + e * 22 + t * 42) * scale;
      drawRoStrRing(ctx, x, ey, 26 * scale, 10 * scale, (e % 2 === 0 ? 1 : -1) * t * 3, '#f59e0b', fade * 0.86);
    }
    drawRoStrSpark(ctx, x, y - 36 * scale, 26 * scale, t * 2, '#fde68a', fade * 0.82);
  }
}

/** Authentic Classic RO Guillotine Fist / Asura Strike cataclysmic detonation (`brandish.str` + `firepillarbomb.str`) */
export function drawRoAsuraBlastStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number
): void {
  const fade = t < 0.12 ? t / 0.12 : Math.max(0, 1 - (t - 0.12) / 0.88);
  const blastR = (38 + t * 124) * scale;

  const q1 = queueRoBinaryStrEffect({
    strName: 'firepillarbomb',
    x,
    y: y + 4 * scale,
    progress: t,
    scale: scale * 1.05,
    alpha: 1.0,
  });
  queueRoBinaryStrEffect({
    strName: 'brandish',
    x,
    y: y + 4 * scale,
    progress: t,
    scale: scale * 1.02,
    alpha: 0.95,
  });

  drawRoStrRing(ctx, x, y + 4 * scale, blastR * 1.12, blastR * 0.44, t * 2.2, '#ef4444', fade * 0.92);
  drawRoStrRing(ctx, x, y + 4 * scale, blastR * 0.78, blastR * 0.32, -t * 3.1, '#fef08a', fade * 0.88);
  if (!q1) {
    drawRoVfxSprite(ctx, 'firePillar', x, y + 12 * scale, Math.min(0.99, t * 1.05), scale, 1.48, 0.98);
    drawRoVfxSprite(ctx, 'fireBolt', x, y + 6 * scale, Math.min(0.99, t * 1.15), scale, 1.9, 0.98);
  }
  drawRoStrSpark(ctx, x, y - 32 * scale, (62 + t * 42) * scale, t * 2, '#fffbeb', fade * 0.96);
}

/** Authentic Classic RO Envenom / Sonic Blow (`venomdust.str` / `sonicblow.str`!) */
export function drawRoEnvenomSlashStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  seed = 0,
  strName: string = 'venomdust'
): void {
  const cx = x;
  const cy = y - 28 * scale;
  const fade = Math.max(0, 1 - t);

  const queued = queueRoBinaryStrEffect({
    strName,
    x,
    y: y + 4 * scale,
    progress: t,
    scale: scale * 0.82,
    alpha: 0.98,
  });

  if (queued) {
    drawRoStrRing(ctx, cx, cy, (14 + t * 26) * scale, (14 + t * 26) * scale, seed, '#a855f7', fade * 0.55);
    return;
  }

  const r = 30 * scale;
  drawRoStrSpark(ctx, cx, cy, (30 + t * 20) * scale, seed + t, '#c084fc', fade * 0.9);
  drawRoStrRing(ctx, cx, cy, (14 + t * 26) * scale, (14 + t * 26) * scale, seed, '#4ade80', fade * 0.68);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = fade;
  ctx.strokeStyle = '#a855f7';
  ctx.lineWidth = Math.max(2, 6.5 * scale * (1 - t * 0.5));
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy - r * 0.7);
  ctx.lineTo(cx + r, cy + r * 0.65);
  ctx.moveTo(cx + r * 0.85, cy - r * 0.6);
  ctx.lineTo(cx - r * 0.85, cy + r * 0.7);
  ctx.stroke();
  ctx.restore();
}

/** Authentic Classic RO Mammonite golden impact smash + spinning metallic Zeny coins */
export function drawRoMammoniteStr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  scale: number,
  seed = 0.5
): void {
  const cx = x;
  const cy = y - 28 * scale;
  const fade = Math.max(0, 1 - t);

  queueRoBinaryStrEffect({
    strName: 'bowling',
    x,
    y: y + 2 * scale,
    progress: t,
    scale: scale * 0.72,
    alpha: 0.86,
    tint: [1.0, 0.88, 0.35],
  });

  drawRoStrRing(ctx, cx, cy, (20 + t * 42) * scale, (18 + t * 38) * scale, seed + t * 2, '#fde047', fade * 0.88);
  drawRoStrSpark(ctx, cx, cy, (42 + t * 24) * scale, seed, '#fffbeb', fade * 0.96);

  ctx.save();
  ctx.globalAlpha = fade;
  for (let ci = 0; ci < 9; ci++) {
    const ang = -Math.PI * 0.9 + (ci / 8) * Math.PI * 0.8 + Math.sin(seed + ci) * 0.15;
    const speed = (40 + (ci % 3) * 18) * scale;
    const coinX = cx + Math.cos(ang) * speed * t;
    const coinY = cy + Math.sin(ang) * speed * t + 60 * scale * t * t;
    const spinW = Math.max(1.5, Math.abs(Math.cos(t * 15 + ci)) * 5.2) * scale;
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.2 * scale;
    ctx.beginPath();
    ctx.ellipse(coinX, coinY, spinW, 5.2 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
