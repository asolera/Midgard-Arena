// ============================================================================
// RAGNAROK ONLINE (roBrowser-inspired) Isometric Battle Map Stage Renderer
// Streams real Gravity RO 3D binary maps (.gnd + .rsw + .rsm + .bmp textures)
// via WebGL2 with seamless fallback while streaming, plus biome lightmaps,
// animated water caustics / torch glow / sunlit cloud shadows, isometric cell
// highlights, and screen-space spell illumination flashes.
// ============================================================================

import { drawRo3DMapStage } from './roFormats/roMapRenderer3D';

export type RoMapBiome =
  | 'field'
  | 'forest'
  | 'payon'
  | 'desert'
  | 'mjolnir'
  | 'byalan'
  | 'culvert'
  | 'orc_dungeon'
  | 'niflheim'
  | 'volcano'
  | 'ice'
  | 'biolab'
  | 'dungeon';

export interface RoSpellFlash {
  color: string;
  alpha: number;
}

export function classifyRoMapBiome(mapId: string, isDungeon: boolean): RoMapBiome {
  const id = mapId.toLowerCase();
  if (id.includes('nif_') || id === 'niflheim' || id.includes('gl_chyard') || id.includes('nameless') || id.includes('abbey') || id === 'um_dun02') {
    return 'niflheim';
  }
  if (id.includes('mag_dun') || id.includes('thor_v')) return 'volcano';
  if (id.includes('xmas') || id.includes('ice_dun')) return 'ice';
  if (id.includes('lhz_dun') || id.includes('juperos') || id.includes('kh_dun')) return 'biolab';
  if (id.includes('iz_dun') || id.includes('izlu2dun') || id.includes('beach_dun3') || id.includes('abyss_01') || id.includes('abyss_02')) return 'byalan';
  if (id.includes('prt_sewb') || id.includes('alde_dun') || id.includes('treasure')) return 'culvert';
  if (id.includes('orcsdun')) return 'orc_dungeon';
  if (id.includes('moc_fild') || id.includes('morocc') || id.includes('ra_fild') || id.includes('ve_fild') || id.includes('moc_ruins') || id.includes('in_sphinx')) return 'desert';
  if (id.includes('mjolnir') || id.includes('ein_fild') || id.includes('yuno_fild')) return 'mjolnir';
  if (id.includes('pay_fild') || id.includes('payon') || id.includes('ama_fild') || id.includes('lou_fild') || id.includes('gon_')) return 'payon';
  if (id.includes('gef_fild') && !id.includes('orc')) return 'forest';
  if (isDungeon) return 'dungeon';
  return 'field';
}

/**
 * Computes clean overscan framing for fallback RO map backgrounds (1.07x zoom)
 * while enabling gentle dynamic roBrowser camera panning.
 */
export function getRoStageDrawRect(
  imgX: number,
  imgY: number,
  imgW: number,
  imgH: number,
  camOffsetX = 0,
  camOffsetY = 0
): { x: number; y: number; w: number; h: number } {
  const overscan = 1.075;
  const dw = imgW * overscan;
  const dh = imgH * overscan;
  const maxDriftX = Math.max((dw - imgW) * 0.45, imgW * 0.16);
  const maxDriftY = Math.max((dh - imgH) * 0.36, imgH * 0.09);
  const dx = Math.max(-maxDriftX, Math.min(maxDriftX, camOffsetX));
  const dy = Math.max(-maxDriftY, Math.min(maxDriftY, camOffsetY));
  return {
    x: imgX - (dw - imgW) * 0.5 + dx,
    y: imgY - (dh - imgH) * 0.38 + dy,
    w: dw,
    h: dh,
  };
}

/**
 * Renders the authentic 3D Ragnarok Online map (.gnd + .rsw + .rsm via WebGL2)
 * with seamless fallback during initial streaming, plus subtle biome-matched
 * lighting, water caustics, flickering torchlight, or drifting cloud shadows.
 */
export function drawRoBattleStageBackground(
  ctx: CanvasRenderingContext2D,
  bgImg: HTMLImageElement | null,
  bgLoaded: boolean,
  mapId: string,
  isDungeon: boolean,
  w: number,
  h: number,
  rect: { x: number; y: number; w: number; h: number },
  visualTime: number,
  camOffsetX = 0,
  camOffsetY = 0,
  camZoom = 1
): void {
  const biome = classifyRoMapBiome(mapId, isDungeon);

  // Primary path: Real Gravity RO 3D binary .GND + .RSW + .RSM isometric map!
  const drew3D = drawRo3DMapStage(ctx, mapId, isDungeon, w, h, camOffsetX, camOffsetY, visualTime, camZoom);

  if (!drew3D) {
    if (bgLoaded && bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      const coverScale = Math.max(1, w / Math.max(1, rect.w), h / Math.max(1, rect.h));
      const fbW = rect.w * coverScale;
      const fbH = rect.h * coverScale;
      const fbCx = rect.x + rect.w * 0.5;
      const fbCy = rect.y + rect.h * 0.5;
      const fbX = Math.min(0, Math.max(w - fbW, fbCx - fbW * 0.5));
      const fbY = Math.min(0, Math.max(h - fbH, fbCy - fbH * 0.5));
      ctx.drawImage(bgImg, fbX, fbY, fbW, fbH);
      ctx.restore();
    } else {
      const fallbackGrad = ctx.createLinearGradient(0, 0, 0, h);
      if (biome === 'byalan') {
        fallbackGrad.addColorStop(0, '#0f2744');
        fallbackGrad.addColorStop(1, '#1e3a5f');
      } else if (biome === 'niflheim') {
        fallbackGrad.addColorStop(0, '#1a1128');
        fallbackGrad.addColorStop(1, '#2b1b3e');
      } else if (biome === 'volcano') {
        fallbackGrad.addColorStop(0, '#2a120d');
        fallbackGrad.addColorStop(1, '#4a1c11');
      } else if (biome === 'ice') {
        fallbackGrad.addColorStop(0, '#a5d8f3');
        fallbackGrad.addColorStop(1, '#dbeafe');
      } else if (biome === 'biolab') {
        fallbackGrad.addColorStop(0, '#10212b');
        fallbackGrad.addColorStop(1, '#1a3340');
      } else if (biome === 'desert') {
        fallbackGrad.addColorStop(0, '#c8a96e');
        fallbackGrad.addColorStop(1, '#a9854c');
      } else if (isDungeon) {
        fallbackGrad.addColorStop(0, '#181c24');
        fallbackGrad.addColorStop(1, '#262b38');
      } else {
        fallbackGrad.addColorStop(0, '#4f7a38');
        fallbackGrad.addColorStop(1, '#688f47');
      }
      ctx.fillStyle = fallbackGrad;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Biome-specific roBrowser Ground Lightmap & Environmental Effects (drawn BELOW entities!)
  // Slightly lighter tint when the real 3D .GND lightmap & .RSW sun are active
  ctx.save();
  if (drew3D) {
    ctx.globalAlpha = 0.55;
  }
  if (biome === 'niflheim') {
    // Haunted Niflheim / Cursed Abbey violet twilight & drifting ground fog
    const duskGrad = ctx.createLinearGradient(0, 0, 0, h);
    duskGrad.addColorStop(0, 'rgba(38, 16, 68, 0.34)');
    duskGrad.addColorStop(0.55, 'rgba(67, 24, 96, 0.16)');
    duskGrad.addColorStop(1, 'rgba(15, 8, 30, 0.42)');
    ctx.fillStyle = duskGrad;
    ctx.fillRect(0, 0, w, h);

    const fogShift = Math.sin(visualTime * 0.45) * w * 0.08;
    const fogGrad = ctx.createRadialGradient(w * 0.5 + fogShift, h * 0.72, 16, w * 0.5 + fogShift, h * 0.72, w * 0.52);
    fogGrad.addColorStop(0, 'rgba(192, 132, 252, 0.12)');
    fogGrad.addColorStop(1, 'rgba(15, 8, 30, 0)');
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, 0, w, h);
  } else if (biome === 'volcano') {
    // Thor Volcano / Magma Dungeon molten underglow + pulsating heat
    const pulse = 0.85 + Math.sin(visualTime * 4.5) * 0.15;
    const magmaGrad = ctx.createLinearGradient(0, 0, 0, h);
    magmaGrad.addColorStop(0, 'rgba(42, 10, 6, 0.32)');
    magmaGrad.addColorStop(0.55, 'rgba(154, 52, 18, 0.18)');
    magmaGrad.addColorStop(1, 'rgba(220, 38, 38, 0.28)');
    ctx.fillStyle = magmaGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = pulse;
    const lavaPool = ctx.createRadialGradient(w * 0.5, h * 0.82, 18, w * 0.5, h * 0.82, w * 0.48);
    lavaPool.addColorStop(0, 'rgba(251, 146, 60, 0.22)');
    lavaPool.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lavaPool;
    ctx.fillRect(0, 0, w, h);
  } else if (biome === 'ice') {
    // Crisp Lutie / Ice Dungeon arctic glacial lightmap
    const frostGrad = ctx.createLinearGradient(0, 0, 0, h);
    frostGrad.addColorStop(0, 'rgba(186, 230, 253, 0.18)');
    frostGrad.addColorStop(0.6, 'rgba(224, 242, 254, 0.06)');
    frostGrad.addColorStop(1, 'rgba(30, 58, 138, 0.18)');
    ctx.fillStyle = frostGrad;
    ctx.fillRect(0, 0, w, h);
  } else if (biome === 'biolab') {
    // Cold sterile Rekenber Somatology Lab / Juperos steel-cyan tint + overhead fluorescent glow
    const labGrad = ctx.createLinearGradient(0, 0, 0, h);
    labGrad.addColorStop(0, 'rgba(12, 54, 68, 0.34)');
    labGrad.addColorStop(0.5, 'rgba(20, 83, 100, 0.16)');
    labGrad.addColorStop(1, 'rgba(6, 18, 28, 0.44)');
    ctx.fillStyle = labGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'lighter';
    const lamp = ctx.createRadialGradient(w * 0.5, h * 0.45, 16, w * 0.5, h * 0.45, w * 0.42);
    lamp.addColorStop(0, 'rgba(103, 232, 249, 0.14)');
    lamp.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, w, h);
  } else if (biome === 'byalan') {
    // Deep oceanic blue tint + animated shimmering underwater caustic light bands
    const seaGrad = ctx.createLinearGradient(0, 0, 0, h);
    seaGrad.addColorStop(0, 'rgba(14, 65, 118, 0.24)');
    seaGrad.addColorStop(0.5, 'rgba(18, 88, 145, 0.08)');
    seaGrad.addColorStop(1, 'rgba(6, 26, 56, 0.34)');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const sway = Math.sin(visualTime * 0.9 + i * 1.7) * w * 0.06;
      const cx = w * (0.16 + i * 0.23) + sway;
      const cy = h * (0.48 + (i % 2) * 0.14);
      const rx = w * 0.19;
      const ry = h * 0.09;
      const caust = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      caust.addColorStop(0, 'rgba(125, 211, 252, 0.13)');
      caust.addColorStop(0.6, 'rgba(56, 189, 248, 0.05)');
      caust.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = caust;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, -0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (biome === 'culvert' || biome === 'orc_dungeon' || biome === 'dungeon') {
    // Authentic RO flickering warm brazier/torch light pools + subterranean edge falloff
    const flicker = 0.85 + Math.sin(visualTime * 7.3) * 0.08 + Math.sin(visualTime * 13.7) * 0.07;
    const warmTint = biome === 'orc_dungeon' ? 'rgba(234, 88, 12, 0.14)' : 'rgba(251, 146, 60, 0.13)';
    ctx.globalCompositeOperation = 'lighter';
    const torchGrad = ctx.createRadialGradient(w * 0.52, h * 0.56, 12, w * 0.52, h * 0.56, w * 0.42);
    torchGrad.addColorStop(0, warmTint);
    torchGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = flicker;
    ctx.fillStyle = torchGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.54, w * 0.2, w * 0.5, h * 0.54, w * 0.74);
    vig.addColorStop(0, 'rgba(8, 10, 18, 0.03)');
    vig.addColorStop(1, 'rgba(5, 7, 14, 0.46)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  } else if (biome === 'desert') {
    // Warm Sograt Desert directional sun lightmap & horizon warmth
    const sunGrad = ctx.createLinearGradient(0, 0, w, h);
    sunGrad.addColorStop(0, 'rgba(254, 240, 138, 0.12)');
    sunGrad.addColorStop(0.55, 'rgba(245, 158, 11, 0.03)');
    sunGrad.addColorStop(1, 'rgba(120, 53, 15, 0.14)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);
  } else {
    // Classic RO sunny outdoor field/forest/Payon/Mjolnir directional warmth + gentle drifting cloud shadow
    const sunGrad = ctx.createLinearGradient(0, 0, w * 0.85, h);
    sunGrad.addColorStop(0, 'rgba(255, 250, 210, 0.1)');
    sunGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0)');
    sunGrad.addColorStop(1, 'rgba(18, 32, 16, 0.16)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle rolling cloud-shadow band across the grass (authentic RO outdoor depth!)
    const cloudOffset = ((visualTime * 16) % (w * 1.8)) - w * 0.4;
    const cloudGrad = ctx.createRadialGradient(
      cloudOffset,
      h * 0.62,
      w * 0.06,
      cloudOffset,
      h * 0.62,
      w * 0.34
    );
    cloudGrad.addColorStop(0, 'rgba(14, 28, 18, 0.11)');
    cloudGrad.addColorStop(1, 'rgba(14, 28, 18, 0)');
    ctx.fillStyle = cloudGrad;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

/**
 * Draws the iconic Ragnarok Online isometric diamond ground tile cursor/highlight
 * underneath targeted enemies or active casting units — anchors entities to the RO terrain!
 */
export function drawRoIsometricCellHighlight(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  scale: number,
  color: string,
  alpha = 0.55
): void {
  if (alpha <= 0.02) return;
  const rx = 26 * scale;
  const ry = 11.5 * scale;
  ctx.save();
  ctx.translate(sx, sy + 1 * scale);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -ry);
  ctx.lineTo(rx, 0);
  ctx.lineTo(0, ry);
  ctx.lineTo(-rx, 0);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = Math.min(1, alpha * 1.7);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, 1.8 * scale);
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders biome-matched RO foreground atmosphere particles (Byalan rising bubbles,
 * Payon floating petals, Desert wind dust, Volcano embers, Ice snow, Niflheim wisps,
 * Dungeon embers, Field pollen) and brief roBrowser screen-space spell illumination flashes.
 */
export function drawRoBattleStageAtmosphere(
  ctx: CanvasRenderingContext2D,
  mapId: string,
  isDungeon: boolean,
  w: number,
  h: number,
  visualTime: number,
  spellFlash?: RoSpellFlash | null
): void {
  const biome = classifyRoMapBiome(mapId, isDungeon);

  ctx.save();
  if (biome === 'niflheim') {
    // Floating ghostly violet/cyan spirit wisps
    for (let i = 0; i < 16; i++) {
      const phase = (visualTime * 0.11 + i * 0.187) % 1;
      const wx = ((i * 173 + Math.sin(visualTime * 1.1 + i * 2.3) * 32) % (w - 30)) + 15;
      const wy = h * (0.92 - phase * 0.78);
      ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.45;
      ctx.fillStyle = i % 2 === 0 ? '#d8b4fe' : '#67e8f9';
      ctx.beginPath();
      ctx.arc(wx, wy, 2.2 + (i % 3) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (biome === 'volcano') {
    // Rising fiery lava embers & glowing ash sparks
    for (let i = 0; i < 22; i++) {
      const phase = (visualTime * 0.22 + i * 0.143) % 1;
      const ex = ((i * 151 + Math.sin(visualTime * 2.4 + i) * 26) % (w - 24)) + 12;
      const ey = h * (0.98 - phase * 0.94);
      ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.65;
      ctx.fillStyle = i % 3 === 0 ? '#fef08a' : i % 3 === 1 ? '#fb923c' : '#ef4444';
      ctx.beginPath();
      ctx.arc(ex, ey, 1.5 + (i % 3) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (biome === 'ice') {
    // Gentle falling Lutie snowflakes
    for (let i = 0; i < 24; i++) {
      const phase = (visualTime * 0.13 + i * 0.151) % 1;
      const sx = ((i * 139 + Math.sin(visualTime * 1.2 + i) * 24 + visualTime * 14) % (w + 30)) - 15;
      const sy = h * (0.02 + phase * 0.95);
      ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.58;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(sx, sy, 1.6 + (i % 3) * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (biome === 'biolab') {
    // Subtle sterile lab floating dust / cyan electric motes
    for (let i = 0; i < 14; i++) {
      const phase = (visualTime * 0.14 + i * 0.19) % 1;
      const bx = ((i * 167 + visualTime * 12) % (w - 20)) + 10;
      const by = h * (0.85 - phase * 0.68);
      ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.36;
      ctx.fillStyle = i % 2 === 0 ? '#67e8f9' : '#cbd5e1';
      ctx.beginPath();
      ctx.arc(bx, by, 1.4 + (i % 2) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (biome === 'byalan') {
    // Classic RO Byalan rising translucent underwater air bubbles!
    for (let i = 0; i < 16; i++) {
      const phase = (visualTime * 0.14 + i * 0.193) % 1;
      const bx = ((i * 157.3) % (w - 40)) + 20 + Math.sin(visualTime * 1.8 + i * 2.1) * 14;
      const by = h * (0.98 - phase * 0.92);
      const r = 2.6 + (i % 4) * 1.7;
      const a = Math.sin(phase * Math.PI) * 0.44;
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath();
      ctx.arc(bx - r * 0.32, by - r * 0.32, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (biome === 'payon') {
    // Floating Payon bamboo leaves & pink blossom petals
    for (let i = 0; i < 16; i++) {
      const phase = (visualTime * 0.11 + i * 0.171) % 1;
      const px = ((i * 181 + visualTime * 22 + Math.sin(visualTime * 1.4 + i) * 28) % (w + 40)) - 20;
      const py = h * (0.04 + phase * 0.92);
      const a = Math.sin(phase * Math.PI) * 0.46;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(px, py);
      ctx.rotate(visualTime * 1.8 + i * 1.3);
      ctx.fillStyle = i % 3 === 0 ? '#fbcfe8' : i % 3 === 1 ? '#fde68a' : '#86efac';
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.6, 1.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (biome === 'desert') {
    // Blowing golden desert sand grains
    for (let i = 0; i < 18; i++) {
      const phase = (visualTime * 0.24 + i * 0.137) % 1;
      const sx = ((i * 143 + visualTime * 68) % (w + 60)) - 30;
      const sy = h * (0.22 + ((i * 0.23 + phase * 0.25) % 0.72));
      ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.34;
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(sx, sy, 6 + (i % 3) * 4, 1.3);
    }
  } else {
    // Classic RO sunlit pollen motes (outdoor) or rising dungeon torch embers/mist
    const isDark = biome === 'culvert' || biome === 'orc_dungeon' || biome === 'dungeon';
    for (let i = 0; i < 16; i++) {
      const phase = (visualTime * (isDark ? 0.15 : 0.1) + i * 0.173) % 1;
      const mx =
        ((i * 197.3 + Math.sin(visualTime * 0.7 + i * 1.9) * 34 + visualTime * (isDark ? 5 : 13)) %
          (w + 40)) -
        20;
      const my = isDark
        ? h * (0.94 - phase * 0.78)
        : h * (0.14 + ((i * 0.29 + phase * 0.45) % 0.76));
      ctx.globalAlpha = Math.sin(phase * Math.PI) * (isDark ? 0.38 : 0.3);
      ctx.fillStyle = isDark
        ? i % 3 === 0
          ? '#fb923c'
          : '#93c5fd'
        : i % 2 === 0
          ? '#fef9c3'
          : '#dcfce7';
      ctx.beginPath();
      ctx.arc(mx, my, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Brief roBrowser Screen-Space Spell Illumination Flash (Meteor Storm, Vermilion, Storm Gust, Grand Cross, Asura)
  if (spellFlash && spellFlash.alpha > 0.01) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(0.28, spellFlash.alpha);
    ctx.fillStyle = spellFlash.color;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}
