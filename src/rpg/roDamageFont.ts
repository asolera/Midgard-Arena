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

// Vertical gradient colors per row (row 0..8) matching classic RO shading
const PALETTE_RAMPS: Record<DamagePalette, [string, string, string]> = {
  // Pure crisp RO white-to-cool-silver gradient (matches 2442 in reference screenshot)
  white: ['#ffffff', '#eef1f6', '#c5ccd8'],
  // Classic RO vivid lemon-yellow-gold (matches 11568 total/skill damage in reference screenshot)
  yellow: ['#ffff54', '#ffe600', '#d4a100'],
  // Classic RO emerald heal numbers
  green: ['#bbf7d0', '#4ade80', '#16a34a'],
  // Classic RO poison violet
  purple: ['#f3e8ff', '#c084fc', '#9333ea'],
  // Monster hit / incoming damage red-orange
  red: ['#fecaca', '#f87171', '#dc2626'],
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
  // 1px solid black pixel outline on all 8 neighbors around each lit pixel
  const cw = gw + 2;
  const chH = gh + 2;
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = chH;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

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

  // Pass 2: Shaded vertical gradient interior pixels
  const [topC, midC, botC] = PALETTE_RAMPS[palette];
  for (let y = 0; y < gh; y++) {
    ctx.fillStyle = y <= 2 ? topC : y <= 5 ? midC : botC;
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

  const glyphW = 9 * pixelScale;
  const glyphH = 11 * pixelScale;
  const spacing = 1.5 * pixelScale;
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
