import { useEffect, useRef } from 'react';
import refineAnvilUrl from '../../assets/vfx/refine_anvil.png';
import refineBrokenBackUrl from '../../assets/vfx/refine_broken_back.png';
import refineBrokenFrontUrl from '../../assets/vfx/refine_broken_front.png';
import refineFailedUrl from '../../assets/vfx/refine_failed.png';
import refineHammerUrl from '../../assets/vfx/refine_hammer.png';
import refineRingUrl from '../../assets/vfx/refine_ring.png';
import refineSparkUrl from '../../assets/vfx/refine_spark.png';
import refineSuccessUrl from '../../assets/vfx/refine_success.png';
import refineSwordUrl from '../../assets/vfx/refine_sword.png';
import {
  REFINE_FAILED_STR,
  REFINE_SUCCESS_STR,
  RefineStrLayer,
  RefineTexId,
} from '../data/refineStrData';

const TEX_URLS: Record<RefineTexId, string> = {
  hammer: refineHammerUrl,
  anvil: refineAnvilUrl,
  sword: refineSwordUrl,
  spark: refineSparkUrl,
  ring: refineRingUrl,
  success: refineSuccessUrl,
  broken_back: refineBrokenBackUrl,
  broken_front: refineBrokenFrontUrl,
  failed: refineFailedUrl,
};

// Module-level image & tinted-canvas cache so consecutive refines play with zero delay
const imageCache: Partial<Record<RefineTexId, HTMLImageElement>> = {};
const tintedCache = new Map<string, HTMLCanvasElement>();

function preloadRefineImages(): Promise<void> {
  const entries = Object.entries(TEX_URLS) as [RefineTexId, string][];
  return Promise.all(
    entries.map(([id, url]) => {
      const existing = imageCache[id];
      if (existing && existing.complete && existing.naturalWidth > 0) {
        return Promise.resolve();
      }
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          imageCache[id] = img;
          resolve();
        };
        img.onerror = () => resolve();
        img.src = url;
      });
    })
  ).then(() => undefined);
}

// Start preloading immediately when module loads
if (typeof window !== 'undefined') {
  void preloadRefineImages();
}

function getTintedAdditiveSprite(
  tex: RefineTexId,
  img: HTMLImageElement,
  r: number,
  g: number,
  b: number
): HTMLImageElement | HTMLCanvasElement {
  const rq = Math.max(0, Math.min(255, Math.round(r)));
  const gq = Math.max(0, Math.min(255, Math.round(g)));
  const bq = Math.max(0, Math.min(255, Math.round(b)));
  if (rq >= 250 && gq >= 250 && bq >= 250) {
    return img;
  }
  const key = `${tex}_${rq}_${gq}_${bq}`;
  const cached = tintedCache.get(key);
  if (cached) return cached;

  const w = img.naturalWidth || 64;
  const h = img.naturalHeight || 64;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return img;

  octx.drawImage(img, 0, 0, w, h);
  // Multiply RGB channels by tint color while preserving black background (for additive 'lighter' blend)
  const imgData = octx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const rf = rq / 255;
  const gf = gq / 255;
  const bf = bq / 255;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.round(data[i] * rf);
    data[i + 1] = Math.round(data[i + 1] * gf);
    data[i + 2] = Math.round(data[i + 2] * bf);
  }
  octx.putImageData(imgData, 0, 0);
  tintedCache.set(key, off);
  return off;
}

interface EvaluatedLayerFrame {
  px: number;
  py: number;
  x0: number;
  x1: number;
  y0: number;
  y2: number;
  angle: number;
  r: number;
  g: number;
  b: number;
  a: number;
}

function evaluateLayerAtFrame(layer: RefineStrLayer, frame: number): EvaluatedLayerFrame | null {
  const keys = layer.keys;
  if (keys.length === 0) return null;

  const firstFrame = keys[0][0];
  const lastFrame = keys[keys.length - 1][0];
  if (frame < firstFrame || frame > lastFrame) return null;

  // Find last absolute (type === 0) keyframe at or before current frame
  let absIdx = -1;
  for (let i = 0; i < keys.length; i++) {
    if (keys[i][0] <= frame && keys[i][1] === 0) {
      absIdx = i;
    } else if (keys[i][0] > frame) {
      break;
    }
  }
  if (absIdx < 0) return null;

  const k0 = keys[absIdx];
  let px = k0[2];
  let py = k0[3];
  let x0 = k0[4];
  let x1 = k0[5];
  let y0 = k0[6];
  let y2 = k0[7];
  let angle = k0[8];
  let r = k0[9];
  let g = k0[10];
  let b = k0[11];
  let a = k0[12];

  // Apply delta (type === 1) morph keyframe if present right after k0 at the same frame
  const nextKey = keys[absIdx + 1];
  if (nextKey && nextKey[1] === 1 && nextKey[0] === k0[0]) {
    const dt = frame - k0[0];
    px += nextKey[2] * dt;
    py += nextKey[3] * dt;
    x0 += nextKey[4] * dt;
    x1 += nextKey[5] * dt;
    y0 += nextKey[6] * dt;
    y2 += nextKey[7] * dt;
    angle += nextKey[8] * dt;
    r += nextKey[9] * dt;
    g += nextKey[10] * dt;
    b += nextKey[11] * dt;
    a += nextKey[12] * dt;
  }

  return {
    px,
    py,
    x0,
    x1,
    y0,
    y2,
    angle,
    r: Math.max(0, Math.min(255, r)),
    g: Math.max(0, Math.min(255, g)),
    b: Math.max(0, Math.min(255, b)),
    a: Math.max(0, Math.min(255, a)),
  };
}

interface RefineEffectOverlayProps {
  outcome: 'success' | 'destroyed';
  nonce: number;
  onComplete?: () => void;
}

/**
 * Plays the authentic Gravity Ragnarok Online blacksmith refine effect
 * (bs_refinesuccess.str / bs_refinefailed.str) with official RO sprites.
 */
export function RefineEffectOverlay({
  outcome,
  nonce,
  onComplete,
}: RefineEffectOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let rafId = 0;
    let cancelled = false;

    const anim = outcome === 'success' ? REFINE_SUCCESS_STR : REFINE_FAILED_STR;
    // Play at ~48fps so the hammer strikes, sparkles, and Success/Failed sprites read super clearly
    const playbackFps = 48;
    const endFrame = outcome === 'success' ? 86 : 80;

    void preloadRefineImages().then(() => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const startTime = performance.now();

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsedSec = (now - startTime) / 1000;
        const frame = elapsedSec * playbackFps;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (frame > endFrame) {
          onCompleteRef.current?.();
          return;
        }

        // Subtle dark radial forge aura behind the effect for crisp sprite contrast
        const auraAlpha =
          frame < 8
            ? (frame / 8) * 0.65
            : frame > endFrame - 12
              ? Math.max(0, ((endFrame - frame) / 12) * 0.65)
              : 0.65;
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 165);
        if (outcome === 'success') {
          grad.addColorStop(0, `rgba(28, 42, 72, ${auraAlpha})`);
          grad.addColorStop(0.65, `rgba(14, 18, 30, ${auraAlpha * 0.8})`);
          grad.addColorStop(1, 'rgba(10, 10, 14, 0)');
        } else {
          grad.addColorStop(0, `rgba(62, 18, 18, ${auraAlpha})`);
          grad.addColorStop(0.65, `rgba(24, 10, 12, ${auraAlpha * 0.8})`);
          grad.addColorStop(1, 'rgba(10, 10, 14, 0)');
        }
        ctx.save();
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();

        // Map Gravity's .str coordinate space (origin 320, 215) to canvas center (scale 1.25x)
        const scale = 1.25;
        const originX = 320;
        const originY = 215;

        for (const layer of anim.layers) {
          const st = evaluateLayerAtFrame(layer, frame);
          if (!st || st.a <= 1) continue;

          const img = imageCache[layer.tex];
          if (!img || !img.complete || img.naturalWidth === 0) continue;

          const drawX = cx + (st.px - originX) * scale;
          const drawY = cy + (st.py - originY) * scale;
          const rad = (st.angle / 1024) * Math.PI * 2;

          ctx.save();
          ctx.translate(drawX, drawY);
          ctx.rotate(rad);
          ctx.imageSmoothingEnabled = layer.additive;

          if (layer.additive) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = Math.min(1, (st.a / 255) * 1.25);
          } else {
            ctx.globalCompositeOperation = 'source-over';
            // RO .str uses 192 or 128 alpha on standard layers; lift slightly for crispness on dark UI
            ctx.globalAlpha = Math.min(1, (st.a / 255) * 1.35);
          }

          const spriteToDraw = layer.additive
            ? getTintedAdditiveSprite(layer.tex, img, st.r, st.g, st.b)
            : img;

          const sx0 = st.x0 * scale;
          const sx1 = st.x1 * scale;
          const sy0 = st.y0 * scale;
          const sy2 = st.y2 * scale;
          const h = sy2 - sy0;

          if (sx1 < sx0) {
            // Horizontal mirror (used by left-side blacksmith hammer L02)
            ctx.scale(-1, 1);
            ctx.drawImage(spriteToDraw, -sx0, sy0, sx0 - sx1, h);
          } else {
            ctx.drawImage(spriteToDraw, sx0, sy0, sx1 - sx0, h);
          }

          ctx.restore();
        }

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    });

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [outcome, nonce]);

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={380}
        height={300}
        className="h-[300px] w-[380px] max-w-full drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]"
      />
    </div>
  );
}
