import { JobClass, SpritePose, UnitState } from './types';

/**
 * Official Classic Ragnarok Online Multi-Frame Animated Sprite Renderer
 *
 * Loads authentic Gravity Ragnarok Online 2nd/Transcendent class sprite sheets
 * packed locally in /src/assets/sprites/sheet_<job>.png (1024x768, 8 cols x 6 rows, 128x128 cells):
 *   Row 0: Battle Ready / Idle (4 frames)
 *   Row 1: Walk cycle (8 frames)
 *   Row 2: Attack swing / bow draw / slash (4 frames)
 *   Row 3: Skill cast / prayer / spell pose (4 frames)
 *   Row 4: Hurt / damage recoil (3 frames)
 *   Row 5: Defeated / fallen corpse (1 frame)
 *
 * Every frame is chroma-key transparent with feet locked at (x=64, y=100) inside its 128x128 cell.
 */

const CELL_SIZE = 128;
const CELL_FOOT_Y = 100; // pixel Y of character feet inside each 128x128 cell

const SHEET_URLS: Record<JobClass, string> = {
  sniper: './src/assets/sprites/sheet_sniper.png',
  paladin: './src/assets/sprites/sheet_paladin.png',
  wizard: './src/assets/sprites/sheet_wizard.png',
  priest: './src/assets/sprites/sheet_priest.png',
  assassin: './src/assets/sprites/sheet_assassin.png',
  knight: './src/assets/sprites/sheet_knight.png',
};

const POSE_ROW: Record<SpritePose, { row: number; frames: number }> = {
  idle: { row: 0, frames: 4 },
  walk: { row: 1, frames: 8 },
  attack: { row: 2, frames: 4 },
  cast: { row: 3, frames: 4 },
  hurt: { row: 4, frames: 3 },
  dead: { row: 5, frames: 1 },
};

interface AnimatedSheetAsset {
  sheet: HTMLImageElement;
  flashSheet: HTMLCanvasElement;
  deadCell: HTMLCanvasElement;
}

const loadedSheets = new Map<JobClass, AnimatedSheetAsset>();
let spritesBootstrapped = false;

function bakeAnimatedSheet(img: HTMLImageElement): AnimatedSheetAsset {
  const w = img.naturalWidth;
  const h = img.naturalHeight;

  // 1. Silhouette-accurate white hit-flash sheet (same grid as main sheet)
  const flashSheet = document.createElement('canvas');
  flashSheet.width = w;
  flashSheet.height = h;
  const fCtx = flashSheet.getContext('2d')!;
  fCtx.imageSmoothingEnabled = false;
  fCtx.drawImage(img, 0, 0);
  fCtx.globalCompositeOperation = 'source-in';
  fCtx.fillStyle = '#ffffff';
  fCtx.fillRect(0, 0, w, h);

  // 2. Slightly desaturated fallen corpse frame (Row 5, Col 0)
  const deadCell = document.createElement('canvas');
  deadCell.width = CELL_SIZE;
  deadCell.height = CELL_SIZE;
  const dCtx = deadCell.getContext('2d')!;
  dCtx.imageSmoothingEnabled = false;
  dCtx.drawImage(img, 0, POSE_ROW.dead.row * CELL_SIZE, CELL_SIZE, CELL_SIZE, 0, 0, CELL_SIZE, CELL_SIZE);
  try {
    const dImg = dCtx.getImageData(0, 0, CELL_SIZE, CELL_SIZE);
    const dp = dImg.data;
    for (let i = 0; i < dp.length; i += 4) {
      if (dp[i + 3] === 0) continue;
      const lum = dp[i] * 0.299 + dp[i + 1] * 0.587 + dp[i + 2] * 0.114;
      dp[i] = Math.round(dp[i] * 0.45 + lum * 0.35);
      dp[i + 1] = Math.round(dp[i + 1] * 0.42 + lum * 0.35);
      dp[i + 2] = Math.round(dp[i + 2] * 0.48 + lum * 0.35);
    }
    dCtx.putImageData(dImg, 0, 0);
  } catch {
    // Keep original fallen corpse frame if canvas readback is restricted
  }

  return { sheet: img, flashSheet, deadCell };
}

export function preloadOfficialSprites(): void {
  if (spritesBootstrapped || typeof Image === 'undefined') return;
  spritesBootstrapped = true;

  (Object.keys(SHEET_URLS) as JobClass[]).forEach((job) => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        loadedSheets.set(job, bakeAnimatedSheet(img));
      }
    };
    img.src = SHEET_URLS[job];
  });
}

function safeMod(n: number, len: number): number {
  const idx = Number.isFinite(n) ? Math.floor(n) : 0;
  return ((idx % len) + len) % len;
}

function resolveAnimationFrame(unit: UnitState): { row: number; col: number } {
  if (!unit.alive) {
    return { row: POSE_ROW.dead.row, col: 0 };
  }

  const spec = POSE_ROW[unit.pose] ?? POSE_ROW.idle;

  switch (unit.pose) {
    case 'walk': {
      // Smooth classic 8-frame RO stride synced to movement
      const speedFactor = Math.max(0.8, Math.min(1.6, unit.derived.moveSpeed / 4.2));
      const col = safeMod(unit.animTime * 11.5 * speedFactor, spec.frames);
      return { row: spec.row, col };
    }
    case 'attack': {
      // One-shot full 4-frame attack swing / bow shot from start to finish
      const progress =
        unit.poseDuration > 0
          ? Math.max(0, Math.min(0.999, 1 - unit.poseTimer / unit.poseDuration))
          : ((unit.animTime * 10) % 1 + 1) % 1;
      return { row: spec.row, col: safeMod(progress * spec.frames, spec.frames) };
    }
    case 'cast': {
      if (unit.casting) {
        // Rhythmic casting animation while the green cast bar charges
        const col = safeMod(unit.casting.elapsed * 7.5, spec.frames);
        return { row: spec.row, col };
      }
      const progress =
        unit.poseDuration > 0
          ? Math.max(0, Math.min(0.999, 1 - unit.poseTimer / unit.poseDuration))
          : ((unit.animTime * 7.5) % 1 + 1) % 1;
      return { row: spec.row, col: safeMod(progress * spec.frames, spec.frames) };
    }
    case 'hurt': {
      // If frozen, lock in mid-recoil; if stunned, stagger; if taking hit damage, play 0 -> 1 -> 2
      if (unit.statuses.freeze) {
        return { row: spec.row, col: 1 };
      }
      if (unit.statuses.stun) {
        return { row: spec.row, col: safeMod(unit.animTime * 5, spec.frames) };
      }
      const progress =
        unit.poseDuration > 0
          ? Math.max(0, Math.min(0.999, 1 - unit.poseTimer / unit.poseDuration))
          : 0.5;
      return { row: spec.row, col: safeMod(progress * spec.frames, spec.frames) };
    }
    case 'idle':
    default: {
      const col = safeMod(unit.animTime * 4.2, spec.frames);
      return { row: spec.row, col };
    }
  }
}

// Crisp pixel-art White Falcon for Sniper's Blitz Beat
let falconFrames: HTMLCanvasElement[] | null = null;

function createPixelCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function applyOutline(canvas: HTMLCanvasElement, hex = '#1e293b'): void {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  const img = ctx.getImageData(0, 0, w, h);
  const src = new Uint8ClampedArray(img.data);
  const dst = img.data;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      if (src[idx + 3] > 0) continue;
      if (
        src[((y - 1) * w + x) * 4 + 3] > 180 ||
        src[((y + 1) * w + x) * 4 + 3] > 180 ||
        src[(y * w + (x - 1)) * 4 + 3] > 180 ||
        src[(y * w + (x + 1)) * 4 + 3] > 180
      ) {
        dst[idx] = r;
        dst[idx + 1] = g;
        dst[idx + 2] = b;
        dst[idx + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function getFalconSprite(frame: number): HTMLCanvasElement {
  if (!falconFrames) {
    falconFrames = [0, 1].map((f) => {
      const [c, ctx] = createPixelCanvas(26, 20);
      px(ctx, 9, 9, 9, 5, '#f8fafc');
      px(ctx, 10, 10, 6, 3, '#cbd5e1');
      px(ctx, 16, 8, 4, 4, '#ffffff');
      px(ctx, 19, 9, 3, 2, '#f59e0b');
      px(ctx, 17, 9, 1, 1, '#0f172a');
      if (f === 0) {
        px(ctx, 5, 3, 7, 6, '#ffffff');
        px(ctx, 3, 2, 5, 4, '#e2e8f0');
        px(ctx, 12, 4, 5, 5, '#f1f5f9');
      } else {
        px(ctx, 5, 11, 7, 6, '#e2e8f0');
        px(ctx, 3, 13, 5, 4, '#cbd5e1');
        px(ctx, 12, 11, 5, 5, '#f1f5f9');
      }
      applyOutline(c, '#1e293b');
      return c;
    });
  }
  return falconFrames[safeMod(frame, falconFrames.length)];
}

/**
 * Draws the unmistakable Classic Ragnarok Online Level 99 Swirling Blue Aura under feet!
 */
export function drawLevel99Aura(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  scale: number,
  time: number,
  team: 1 | 2
): void {
  ctx.save();
  ctx.translate(sx, sy);

  const rx = 30 * scale;
  const ry = 13.5 * scale;

  const grad = ctx.createRadialGradient(0, 0, rx * 0.22, 0, 0, rx * 1.18);
  grad.addColorStop(0, 'rgba(96, 210, 255, 0.04)');
  grad.addColorStop(0.65, 'rgba(56, 189, 248, 0.4)');
  grad.addColorStop(0.88, 'rgba(186, 230, 253, 0.58)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx * 1.18, ry * 1.18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle team-colored ring so Time 1 (Azul) vs Time 2 (Vermelho) reads immediately
  ctx.strokeStyle = team === 1 ? 'rgba(59, 130, 246, 0.88)' : 'rgba(239, 68, 68, 0.88)';
  ctx.lineWidth = 2.2 * scale;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx * 0.82, ry * 0.82, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Rotating Lv99 cyan energy wisps
  for (let i = 0; i < 4; i++) {
    const angle = time * 2.6 + (i * Math.PI) / 2;
    const wx = Math.cos(angle) * rx * 0.9;
    const wy = Math.sin(angle) * ry * 0.9;
    const lift = ((time * 18 + i * 7) % 14) * scale;
    ctx.fillStyle = 'rgba(186, 230, 253, 0.82)';
    ctx.beginPath();
    ctx.ellipse(wx, wy - lift * 0.45, 3.2 * scale, 1.6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws an animated official Ragnarok Online character sprite with Lv99 aura,
 * authentic frame-by-frame walk/attack/cast/hurt/KO poses, status VFX,
 * overhead green Cast Bar, and classic RO under-foot HP/SP bars.
 */
export function drawROUnit(
  ctx: CanvasRenderingContext2D,
  unit: UnitState,
  sx: number,
  sy: number,
  scale: number,
  time: number,
  isSelected: boolean
): void {
  preloadOfficialSprites();
  const asset = loadedSheets.get(unit.job);

  ctx.save();

  // 1. Ground shadow
  ctx.fillStyle = 'rgba(15, 10, 8, 0.36)';
  ctx.beginPath();
  ctx.ellipse(
    sx,
    sy + 2 * scale,
    (unit.alive ? 20 : 28) * scale,
    (unit.alive ? 8.5 : 10) * scale,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // 2. Classic RO Lv99 Aura (only while alive)
  if (unit.alive) {
    drawLevel99Aura(ctx, sx, sy, scale, time, unit.team);
  }

  // Selection dashed ring when inspecting Lv99 build
  if (isSelected) {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5 * scale;
    ctx.setLineDash([5 * scale, 3 * scale]);
    ctx.beginPath();
    ctx.ellipse(sx, sy, 36 * scale, 16 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 3. Classic RO Ground Casting Circle under caster
  if (unit.alive && unit.casting && unit.casting.duration > 0.35) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.strokeStyle = unit.team === 1 ? 'rgba(125, 211, 252, 0.88)' : 'rgba(253, 224, 71, 0.88)';
    ctx.lineWidth = 1.8 * scale;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34 * scale, 15 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = time * 3 + (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 14 * scale, Math.sin(a) * 6 * scale);
      ctx.lineTo(Math.cos(a) * 34 * scale, Math.sin(a) * 15 * scale);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Official Multi-Frame Animated RO Sprite
  const drawCellSize = 142 * scale; // standing character inside cell is ~104px tall at scale=1
  const visualHeight = 104 * scale;

  ctx.save();
  ctx.translate(sx, sy);

  if (unit.alive && unit.statuses.cloaking) {
    ctx.globalAlpha = 0.36;
  }

  // Subtle knock-back micro-jitter only during active damage flash so hits feel weighty
  if (unit.alive && unit.pose === 'hurt' && unit.hitFlash > 0) {
    ctx.translate(-unit.facing * 2.5 * scale, 0);
  }

  if (asset && asset.sheet.complete && asset.sheet.naturalWidth > 0) {
    // All packed RO frames naturally face front-right (+1); mirror horizontally for left (-1)
    if (unit.facing === -1) {
      ctx.scale(-1, 1);
    }

    const drawX = -drawCellSize / 2;
    const drawY = -drawCellSize * (CELL_FOOT_Y / CELL_SIZE);

    ctx.imageSmoothingEnabled = false;

    if (!unit.alive) {
      // Authentic RO fallen corpse frame lying flat on the arena tiles
      ctx.drawImage(asset.deadCell, 0, 0, CELL_SIZE, CELL_SIZE, drawX, drawY, drawCellSize, drawCellSize);
    } else {
      const { row, col } = resolveAnimationFrame(unit);
      const srcX = col * CELL_SIZE;
      const srcY = row * CELL_SIZE;

      ctx.drawImage(
        asset.sheet,
        srcX,
        srcY,
        CELL_SIZE,
        CELL_SIZE,
        drawX,
        drawY,
        drawCellSize,
        drawCellSize
      );

      // Silhouette-accurate white hit flash matched to the exact current animation frame
      if (unit.hitFlash > 0) {
        ctx.globalAlpha = Math.min(0.68, unit.hitFlash * 4.2);
        ctx.drawImage(
          asset.flashSheet,
          srcX,
          srcY,
          CELL_SIZE,
          CELL_SIZE,
          drawX,
          drawY,
          drawCellSize,
          drawCellSize
        );
      }
    }
  } else {
    // Instant lightweight silhouette while sprite sheet finishes loading (<30ms)
    ctx.fillStyle = unit.team === 1 ? '#3b82f6' : '#ef4444';
    ctx.beginPath();
    ctx.ellipse(0, -42 * scale, 18 * scale, 38 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // 5. Status Effect Visuals around the animated RO sprite
  if (unit.alive) {
    const headTopY = sy - visualHeight;

    // Frozen (Classic RO translucent blue ice crystal encasement!)
    if (unit.statuses.freeze) {
      ctx.save();
      ctx.fillStyle = 'rgba(125, 211, 252, 0.48)';
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.92)';
      ctx.lineWidth = 2 * scale;
      const bw = 46 * scale;
      const bh = 88 * scale;
      ctx.beginPath();
      ctx.moveTo(sx - bw * 0.5, sy - bh * 0.08);
      ctx.lineTo(sx - bw * 0.42, sy - bh * 0.92);
      ctx.lineTo(sx + bw * 0.08, sy - bh);
      ctx.lineTo(sx + bw * 0.5, sy - bh * 0.86);
      ctx.lineTo(sx + bw * 0.46, sy - bh * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Kyrie Eleison translucent golden barrier sphere
    if (unit.statuses.kyrie) {
      ctx.save();
      const midY = sy - visualHeight * 0.48;
      const grad = ctx.createRadialGradient(sx, midY, 10 * scale, sx, midY, 44 * scale);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.03)');
      grad.addColorStop(0.78, 'rgba(250, 204, 21, 0.22)');
      grad.addColorStop(1, 'rgba(254, 249, 195, 0.58)');
      ctx.fillStyle = grad;
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
      ctx.lineWidth = 1.6 * scale;
      ctx.beginPath();
      ctx.ellipse(sx, midY, 34 * scale, 48 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Two-Hand Quicken fiery golden speed aura (Knight)
    if (unit.statuses.twoHandQuicken) {
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.68)';
      ctx.lineWidth = 1.8 * scale;
      const pulse = 1 + Math.sin(time * 12) * 0.07;
      ctx.beginPath();
      ctx.ellipse(
        sx,
        sy - visualHeight * 0.46,
        30 * scale * pulse,
        46 * scale * pulse,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
      ctx.restore();
    }

    // Poison purple droplets
    if (unit.statuses.poison) {
      for (let i = 0; i < 3; i++) {
        const py = sy - ((time * 32 + i * 24) % 72) * scale;
        const pxPos = sx + Math.sin(time * 4 + i * 2.1) * 18 * scale;
        ctx.fillStyle = 'rgba(192, 132, 252, 0.88)';
        ctx.beginPath();
        ctx.arc(pxPos, py, 3 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Ankle Snare metal jaws around feet
    if (unit.statuses.ankleSnare) {
      ctx.save();
      ctx.strokeStyle = '#cbd5e1';
      ctx.fillStyle = '#475569';
      ctx.lineWidth = 1.6 * scale;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 1 * scale, 18 * scale, 7.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Stun orbiting yellow stars cleanly above head
    if (unit.statuses.stun) {
      for (let i = 0; i < 3; i++) {
        const a = time * 6.5 + (i * Math.PI * 2) / 3;
        const starX = sx + Math.cos(a) * 18 * scale;
        const starY = headTopY - 8 * scale + Math.sin(a) * 4.5 * scale;
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(starX, starY, 3.8 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Lex Aeterna glowing violet cross cleanly above head
    if (unit.statuses.lexAeterna) {
      const ly = headTopY - 22 * scale + Math.sin(time * 6) * 3 * scale;
      ctx.save();
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#e879f9';
      ctx.strokeStyle = '#3b0764';
      ctx.lineWidth = 1.5;
      ctx.fillRect(sx - 3 * scale, ly - 10 * scale, 6 * scale, 20 * scale);
      ctx.strokeRect(sx - 3 * scale, ly - 10 * scale, 6 * scale, 20 * scale);
      ctx.fillRect(sx - 9 * scale, ly - 5 * scale, 18 * scale, 5 * scale);
      ctx.strokeRect(sx - 9 * scale, ly - 5 * scale, 18 * scale, 5 * scale);
      ctx.restore();
    }

    // True Sight golden eye glint cleanly above Sniper
    if (unit.statuses.trueSight) {
      const ty = headTopY - 12 * scale;
      ctx.fillStyle = 'rgba(253, 224, 71, 0.88)';
      ctx.beginPath();
      ctx.ellipse(sx, ty, 6.5 * scale, 3.2 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(sx, ty, 1.9 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Classic RO Green Cast Bar cleanly above the sprite's head
    if (unit.casting && unit.casting.duration > 0) {
      const pct = Math.min(1, unit.casting.elapsed / unit.casting.duration);
      const cw = 58 * scale;
      const ch = 6.5 * scale;
      const cxPos = sx - cw / 2;
      const cyPos = headTopY - 14 * scale;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cxPos - 1, cyPos - 1, cw + 2, ch + 2);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(cxPos, cyPos, cw * pct, ch);
      ctx.fillStyle = '#bbf7d0';
      ctx.fillRect(cxPos, cyPos, cw * pct, ch * 0.35);
    }

    // 7. Classic RO Under-Foot HP (green/red) & SP (blue) Twin Mini-Bars + Nameplate
    const bw = 58 * scale;
    const hpH = 5.2 * scale;
    const spH = 3.5 * scale;
    const bx = sx - bw / 2;
    const by = sy + 11 * scale;

    const hpRatio = Math.max(0, Math.min(1, unit.hp / unit.maxHp));
    const spRatio = Math.max(0, Math.min(1, unit.sp / unit.maxSp));

    ctx.fillStyle = '#111827';
    ctx.fillRect(bx - 1, by - 1, bw + 2, hpH + spH + 3);

    ctx.fillStyle = '#450a0a';
    ctx.fillRect(bx, by, bw, hpH);
    ctx.fillStyle = hpRatio > 0.25 ? '#22c55e' : '#ef4444';
    ctx.fillRect(bx, by, bw * hpRatio, hpH);

    ctx.fillStyle = '#172554';
    ctx.fillRect(bx, by + hpH + 1, bw, spH);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(bx, by + hpH + 1, bw * spRatio, spH);

    ctx.font = `700 ${Math.round(11.5 * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(12, 10, 9, 0.92)';
    ctx.strokeText(unit.name, sx, by + hpH + spH + 13.5 * scale);
    ctx.fillStyle = unit.team === 1 ? '#bfdbfe' : '#fecaca';
    ctx.fillText(unit.name, sx, by + hpH + spH + 13.5 * scale);
  } else {
    ctx.font = `600 ${Math.round(10.5 * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(12, 10, 9, 0.85)';
    ctx.strokeText(`${unit.name} (KO)`, sx, sy + 18 * scale);
    ctx.fillStyle = '#9ca3af';
    ctx.fillText(`${unit.name} (KO)`, sx, sy + 18 * scale);
  }

  ctx.restore();
}
