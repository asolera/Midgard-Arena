/**
 * Authentic classic Ragnarok Online pixel-art bitmap damage number renderer.
 * Reproduces the iconic chunky 1px-black-outlined white/silver & yellow-gold RO digits.
 */

type DamagePalette = 'white' | 'yellow' | 'green' | 'purple' | 'red';

// 7x9 chunky pixel-art bitmap glyphs modeled directly after classic RO damage digits
const DIGIT_GLYPHS: Record<string, string[]> = {
  '0': [
    '..XXX..',
    '.XX.XX.',
    'XX...XX',
    'XX...XX',
    'XX...XX',
    'XX...XX',
    'XX...XX',
    '.XX.XX.',
    '..XXX..',
  ],
  '1': [
    '...XX..',
    '..XXX..',
    '.XXXX..',
    '...XX..',
    '...XX..',
    '...XX..',
    '...XX..',
    '...XX..',
    '.XXXXXX',
  ],
  '2': [
    '.XXXXX.',
    'XX...XX',
    '.....XX',
    '....XX.',
    '...XX..',
    '..XX...',
    '.XX....',
    'XX...XX',
    'XXXXXXX',
  ],
  '3': [
    '.XXXXX.',
    'XX...XX',
    '.....XX',
    '..XXXX.',
    '.....XX',
    '.....XX',
    '.....XX',
    'XX...XX',
    '.XXXXX.',
  ],
  '4': [
    '....XX.',
    '...XXX.',
    '..XXXX.',
    '.XX.XX.',
    'XX..XX.',
    'XXXXXXX',
    '....XX.',
    '....XX.',
    '....XX.',
  ],
  '5': [
    'XXXXXXX',
    'XX.....',
    'XX.....',
    'XXXXXX.',
    '.....XX',
    '.....XX',
    '.....XX',
    'XX...XX',
    '.XXXXX.',
  ],
  '6': [
    '..XXXX.',
    '.XX....',
    'XX.....',
    'XXXXXX.',
    'XX...XX',
    'XX...XX',
    'XX...XX',
    'XX...XX',
    '.XXXXX.',
  ],
  '7': [
    'XXXXXXX',
    'XX...XX',
    '.....XX',
    '....XX.',
    '...XX..',
    '..XX...',
    '..XX...',
    '..XX...',
    '..XX...',
  ],
  '8': [
    '.XXXXX.',
    'XX...XX',
    'XX...XX',
    '.XXXXX.',
    'XX...XX',
    'XX...XX',
    'XX...XX',
    'XX...XX',
    '.XXXXX.',
  ],
  '9': [
    '.XXXXX.',
    'XX...XX',
    'XX...XX',
    'XX...XX',
    '.XXXXXX',
    '.....XX',
    '....XX.',
    '.XXXX..',
    '..XX...',
  ],
  '+': [
    '.......',
    '...X...',
    '...X...',
    '...X...',
    'XXXXXXX',
    '...X...',
    '...X...',
    '...X...',
    '.......',
  ],
};

// Vertical gradient colors per row (row 0..8) matching classic RO / roBrowser bevel shading
const PALETTE_RAMPS: Record<DamagePalette, [string, string, string, string]> = {
  // Pure crisp RO white-to-cool-silver gradient with bright specular top
  white: ['#ffffff', '#f8fafc', '#dce2ec', '#aeb7c7'],
  // Classic RO vivid lemon-yellow-gold (crits & skill combos)
  yellow: ['#ffff8a', '#ffe600', '#f5b800', '#c47b00'],
  // Classic RO emerald heal numbers
  green: ['#dcfce7', '#86efac', '#22c55e', '#15803d'],
  // Classic RO poison violet
  purple: ['#faf5ff', '#d8b4fe', '#a855f7', '#7e22ce'],
  // Monster hit / incoming damage red-orange
  red: ['#fee2e2', '#fca5a5', '#ef4444', '#b91c1c'],
};

const glyphCache = new Map<string, HTMLCanvasElement>();

function getGlyphCanvas(ch: string, palette: DamagePalette): HTMLCanvasElement | null {
  const rows = DIGIT_GLYPHS[ch];
  if (!rows) return null;
  const key = `${ch}_${palette}`;
  const cached = glyphCache.get(key);
  if (cached) return cached;

  const gw = rows[0].length;
  const gh = rows.length;
  // 1px solid black pixel outline + 1px bottom-right drop shadow for extra readability on bright spells
  const cw = gw + 3;
  const chH = gh + 3;
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = chH;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Pass 0: Subtle 1px bottom-right drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      if (rows[y][x] === 'X') {
        ctx.fillRect(x + 2, y + 2, 1, 1);
      }
    }
  }

  // Pass 1: 8-direction solid black outline
  ctx.fillStyle = '#09090b';
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      if (rows[y][x] !== 'X') continue;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          ctx.fillRect(x + 1 + dx, y + 1 + dy, 1, 1);
        }
      }
    }
  }

  // Pass 2: 4-band shaded vertical gradient interior pixels
  const [specC, topC, midC, botC] = PALETTE_RAMPS[palette];
  for (let y = 0; y < gh; y++) {
    ctx.fillStyle = y <= 1 ? specC : y <= 3 ? topC : y <= 6 ? midC : botC;
    for (let x = 0; x < gw; x++) {
      if (rows[y][x] === 'X') {
        ctx.fillRect(x + 1, y + 1, 1, 1);
      }
    }
  }

  glyphCache.set(key, c);
  return c;
}

/**
 * Draws the iconic Ragnarok Online jagged crimson-orange critical starburst behind crit numbers.
 */
export function drawRoCritStarburst(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  radius: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  const spikes = 10;
  const outerR = radius * scale;
  const innerR = outerR * 0.56;

  // Outer jagged crimson burst
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR * (i % 4 === 0 ? 1.12 : 0.94) : innerR;
    const a = (i * Math.PI) / spikes - Math.PI / 2;
    const px = Math.cos(a) * r * 1.28;
    const py = Math.sin(a) * r * 0.84;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  const grad = ctx.createRadialGradient(0, 0, innerR * 0.15, 0, 0, outerR * 1.2);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.45, '#f97316');
  grad.addColorStop(1, '#dc2626');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = Math.max(1.2, 1.8 * scale);
  ctx.strokeStyle = '#7f1d1d';
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a crisp Ragnarok Online pixel-bitmap number string centered at (sx, sy).
 * Returns true if rendered with bitmap digits, false if string contains non-digit text.
 */
export function drawRoBitmapNumber(
  ctx: CanvasRenderingContext2D,
  text: string,
  sx: number,
  sy: number,
  pixelScale: number,
  palette: DamagePalette
): boolean {
  if (typeof document === 'undefined') return false;
  for (let i = 0; i < text.length; i++) {
    if (!DIGIT_GLYPHS[text[i]]) return false;
  }

  const glyphW = 10 * pixelScale;
  const glyphH = 12 * pixelScale;
  const spacing = 0.6 * pixelScale;
  const totalW = text.length * glyphW + Math.max(0, text.length - 1) * spacing;
  const startX = Math.round(sx - totalW / 2);
  const startY = Math.round(sy - glyphH / 2);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < text.length; i++) {
    const g = getGlyphCanvas(text[i], palette);
    if (!g) continue;
    ctx.drawImage(
      g,
      Math.round(startX + i * (glyphW + spacing)),
      startY,
      Math.round(glyphW),
      Math.round(glyphH)
    );
  }
  ctx.restore();
  return true;
}
