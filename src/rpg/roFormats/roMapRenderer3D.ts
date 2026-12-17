// ============================================================================
// Authentic Ragnarok Online (roBrowser-architecture) WebGL2 3D Map Engine
// Streams and renders real Gravity RO binary maps directly from:
//   - data/{mapId}.rsw (directional sun, ambient, water, 3D prop placements)
//   - data/{mapId}.gnd (3D terrain heightmap, cliff sides, 8x8 baked lightmaps)
//   - data/texture/*.bmp|.jpg|.tga (ground tiles & water textures)
//   - data/model/*.rsm (3D trees, ruins, buildings, fences, pillars, torches)
// Renders onto a dedicated offscreen WebGL2 canvas and composites cleanly
// into the battle canvas with authentic RO isometric camera & horizon fog.
// ============================================================================

import { encodeEucKrBytes, encodeRoLatin1Path, fetchRoBinary, RO_ASSETS_BASE } from './roBinary';
import { parseRoGnd, RoGndFile } from './roGndParser';
import { parseRoRsm, RoRsmModel } from './roRsmParser';
import { parseRoRsw, RoRswFile, RoRswModelPlacement } from './roRswParser';

const KR_WATER = encodeEucKrBytes([0xbf, 0xf6, 0xc5, 0xcd]); // 워터

// ---- Minimal 4x4 Matrix Math (Column-Major WebGL) ----

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1.0 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[10] = (far + near) * nf;
  m[11] = -1;
  m[14] = 2 * far * near * nf;
  return m;
}

function mat4LookAt(
  ex: number,
  ey: number,
  ez: number,
  cx: number,
  cy: number,
  cz: number,
  ux: number,
  uy: number,
  uz: number
): Float32Array {
  let zx = ex - cx;
  let zy = ey - cy;
  let zz = ez - cz;
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len;
  zy /= len;
  zz /= len;

  let xx = uy * zz - uz * zy;
  let xy = uz * zx - ux * zz;
  let xz = ux * zy - uy * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len;
  xy /= len;
  xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const m = new Float32Array(16);
  m[0] = xx;
  m[1] = yx;
  m[2] = zx;
  m[4] = xy;
  m[5] = yy;
  m[6] = zy;
  m[8] = xz;
  m[9] = yz;
  m[10] = zz;
  m[12] = -(xx * ex + xy * ey + xz * ez);
  m[13] = -(yx * ex + yy * ey + yz * ez);
  m[14] = -(zx * ex + zy * ey + zz * ez);
  m[15] = 1;
  return m;
}

function mat4Mul(a: Float32Array, b: Float32Array): Float32Array {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      o[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return o;
}

function buildRswInstanceMatrixRoSpace(inst: RoRswModelPlacement): Float32Array {
  // Exact Gravity RO / roBrowser RSW model matrix in RO space:
  // T(pos) * Rz(rot[2]) * Rx(rot[0]) * Ry(rot[1]) * S(scale)
  const rad = Math.PI / 180;
  const rx = inst.rotation[0] * rad;
  const ry = inst.rotation[1] * rad;
  const rz = inst.rotation[2] * rad;

  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);

  const mT = new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    inst.position[0], inst.position[1], inst.position[2], 1,
  ]);
  const mRz = new Float32Array([
    cz, sz, 0, 0,
    -sz, cz, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ]);
  const mRx = new Float32Array([
    1, 0, 0, 0,
    0, cx, sx, 0,
    0, -sx, cx, 0,
    0, 0, 0, 1,
  ]);
  const mRy = new Float32Array([
    cy, 0, -sy, 0,
    0, 1, 0, 0,
    sy, 0, cy, 0,
    0, 0, 0, 1,
  ]);
  const mS = new Float32Array([
    inst.scale[0], 0, 0, 0,
    0, inst.scale[1], 0, 0,
    0, 0, inst.scale[2], 0,
    0, 0, 0, 1,
  ]);

  return mat4Mul(mat4Mul(mat4Mul(mat4Mul(mT, mRz), mRx), mRy), mS);
}

// ---- Minimal TGA Image Decoder (24-bit & 32-bit Uncompressed + RLE) ----

function decodeTga(buffer: ArrayBuffer): { width: number; height: number; data: Uint8Array } | null {
  if (buffer.byteLength < 18) return null;
  const b = new Uint8Array(buffer);
  const idLen = b[0];
  const imgType = b[2];
  const width = b[12] | (b[13] << 8);
  const height = b[14] | (b[15] << 8);
  const bpp = b[16];
  const descriptor = b[17];
  if (width <= 0 || height <= 0 || width > 2048 || height > 2048) return null;
  if (bpp !== 24 && bpp !== 32) return null;
  if (imgType !== 2 && imgType !== 10) return null;

  const bytesPerPixel = bpp / 8;
  const totalPixels = width * height;
  const raw = new Uint8Array(totalPixels * 4);
  let src = 18 + idLen;
  let dstPx = 0;

  if (imgType === 2) {
    while (dstPx < totalPixels && src + bytesPerPixel <= b.length) {
      raw[dstPx * 4 + 0] = b[src + 2];
      raw[dstPx * 4 + 1] = b[src + 1];
      raw[dstPx * 4 + 2] = b[src + 0];
      raw[dstPx * 4 + 3] = bytesPerPixel === 4 ? b[src + 3] : 255;
      src += bytesPerPixel;
      dstPx++;
    }
  } else {
    while (dstPx < totalPixels && src < b.length) {
      const header = b[src++];
      const count = (header & 0x7f) + 1;
      if (header & 0x80) {
        if (src + bytesPerPixel > b.length) break;
        const r = b[src + 2];
        const g = b[src + 1];
        const bl = b[src + 0];
        const a = bytesPerPixel === 4 ? b[src + 3] : 255;
        src += bytesPerPixel;
        for (let k = 0; k < count && dstPx < totalPixels; k++, dstPx++) {
          raw[dstPx * 4 + 0] = r;
          raw[dstPx * 4 + 1] = g;
          raw[dstPx * 4 + 2] = bl;
          raw[dstPx * 4 + 3] = a;
        }
      } else {
        for (let k = 0; k < count && dstPx < totalPixels && src + bytesPerPixel <= b.length; k++, dstPx++) {
          raw[dstPx * 4 + 0] = b[src + 2];
          raw[dstPx * 4 + 1] = b[src + 1];
          raw[dstPx * 4 + 2] = b[src + 0];
          raw[dstPx * 4 + 3] = bytesPerPixel === 4 ? b[src + 3] : 255;
          src += bytesPerPixel;
        }
      }
    }
  }

  // Flip vertically unless top-origin bit (0x20) is set
  const topOrigin = (descriptor & 0x20) !== 0;
  if (topOrigin) return { width, height, data: raw };

  const flipped = new Uint8Array(totalPixels * 4);
  const rowBytes = width * 4;
  for (let y = 0; y < height; y++) {
    flipped.set(raw.subarray((height - 1 - y) * rowBytes, (height - y) * rowBytes), y * rowBytes);
  }
  return { width, height, data: flipped };
}

/**
 * Strips Gravity RO's #FF00FF magenta transparency key from BMP/TGA textures
 * AND dilates adjacent opaque leaf/wood RGB into the transparent pixels before
 * WebGL mipmap generation — eliminates 100% of pink halos around 3D foliage!
 */
function cleanRoMagentaAndBleed(rgba: Uint8Array | Uint8ClampedArray, width: number, height: number): Uint8Array {
  const count = width * height;
  const out = new Uint8Array(rgba.length);
  out.set(rgba);

  let anyTransparent = false;
  for (let i = 0; i < count; i++) {
    const o = i * 4;
    const r = out[o];
    const g = out[o + 1];
    const b = out[o + 2];
    const a = out[o + 3];
    // Catch exact #FF00FF as well as slightly compressed/anti-aliased magenta fringe pixels in RO BMPs
    const isMagenta =
      (r >= 232 && g <= 32 && b >= 232) ||
      (r >= 195 && b >= 195 && g <= 85 && r - g >= 125 && b - g >= 125 && Math.abs(r - b) <= 36);
    if (isMagenta || a < 16) {
      out[o + 3] = 0;
      anyTransparent = true;
    }
  }

  if (!anyTransparent) return out;

  // 2-pass 8-neighbor RGB bleed so LINEAR_MIPMAP_LINEAR never averages leaf colors with magenta!
  const temp = new Uint8Array(out.length);
  for (let pass = 0; pass < 2; pass++) {
    temp.set(out);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        if (out[idx + 3] > 0) continue;

        let sumR = 0;
        let sumG = 0;
        let sumB = 0;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= height) continue;
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= width) continue;
            const nIdx = (ny * width + nx) * 4;
            if (out[nIdx + 3] > 0) {
              sumR += out[nIdx];
              sumG += out[nIdx + 1];
              sumB += out[nIdx + 2];
              n++;
            }
          }
        }
        if (n > 0) {
          temp[idx] = Math.round(sumR / n);
          temp[idx + 1] = Math.round(sumG / n);
          temp[idx + 2] = Math.round(sumB / n);
          // Mark temporarily opaque on pass 0 only for bleed propagation? Keep alpha 0 in final!
          if (pass === 0) temp[idx + 3] = 1;
        }
      }
    }
    out.set(temp);
  }

  // Restore exact alpha=0 for all bled pixels (pass-0 marker was alpha=1)
  for (let i = 0; i < count; i++) {
    const o = i * 4;
    if (out[o + 3] <= 1) {
      out[o + 3] = 0;
    }
  }

  return out;
}

// ---- WebGL2 Shaders ----

const GND_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec2 aLmUv;
layout(location = 4) in vec3 aColor;

uniform mat4 uViewProj;

out vec3 vNormal;
out vec2 vUv;
out vec2 vLmUv;
out vec3 vColor;
out vec3 vWorldPos;

void main() {
  vNormal = aNormal;
  vUv = aUv;
  vLmUv = aLmUv;
  vColor = aColor;
  vWorldPos = aPos;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`;

const GND_FRAG = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec2 vUv;
in vec2 vLmUv;
in vec3 vColor;
in vec3 vWorldPos;

uniform sampler2D uDiffuseTex;
uniform sampler2D uLightmapTex;
uniform vec3 uLightDir;
uniform vec3 uDiffuseColor;
uniform vec3 uAmbientColor;
uniform vec3 uFogColor;
uniform vec3 uCamTarget;

out vec4 outColor;

void main() {
  vec4 texel = texture(uDiffuseTex, vUv);
  if (texel.a < 0.45) {
    discard;
  }
  vec4 lm = texture(uLightmapTex, vLmUv);
  float ndl = max(dot(normalize(vNormal), uLightDir), 0.0);
  vec3 sun = uAmbientColor + uDiffuseColor * (0.48 + 0.52 * ndl);
  // Official Gravity RO lightmap blend: shadow factor (lm.a) + baked RGB glow (lm.rgb)
  vec3 lit = texel.rgb * vColor * (sun * mix(0.42, 1.0, lm.a) + lm.rgb * 0.85);
  // Subtle atmospheric RO horizon depth fog
  float dist = length(vWorldPos.xz - uCamTarget.xz);
  float fogF = smoothstep(42.0, 74.0, dist);
  vec3 finalCol = mix(lit, uFogColor, fogF * 0.72);
  outColor = vec4(finalCol, 1.0);
}
`;

const RSM_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;

uniform mat4 uViewProj;

out vec3 vNormal;
out vec2 vUv;
out vec3 vWorldPos;

void main() {
  vNormal = aNormal;
  vUv = aUv;
  vWorldPos = aPos;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`;

const RSM_FRAG = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec2 vUv;
in vec3 vWorldPos;

uniform sampler2D uDiffuseTex;
uniform vec3 uLightDir;
uniform vec3 uDiffuseColor;
uniform vec3 uAmbientColor;
uniform vec3 uFogColor;
uniform vec3 uCamTarget;
uniform float uAlpha;

out vec4 outColor;

void main() {
  vec4 texel = texture(uDiffuseTex, vUv);
  if (texel.a < 0.52 || (texel.r > 0.85 && texel.b > 0.85 && texel.g < 0.25)) {
    discard;
  }
  float ndl = abs(dot(normalize(vNormal), uLightDir));
  vec3 sun = uAmbientColor + uDiffuseColor * (0.42 + 0.58 * ndl);
  vec3 lit = texel.rgb * sun;
  float dist = length(vWorldPos.xz - uCamTarget.xz);
  float fogF = smoothstep(42.0, 74.0, dist);
  vec3 finalCol = mix(lit, uFogColor, fogF * 0.72);
  outColor = vec4(finalCol, texel.a * uAlpha);
}
`;

const WATER_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec2 aUv;

uniform mat4 uViewProj;
uniform float uTime;
uniform float uWaveHeight;
uniform float uWaveSpeed;

out vec2 vUv;
out vec3 vWorldPos;

void main() {
  vec3 p = aPos;
  p.y += sin(p.x * 0.45 + uTime * uWaveSpeed) * cos(p.z * 0.45 + uTime * uWaveSpeed * 0.8) * uWaveHeight;
  vUv = aUv + vec2(uTime * 0.035, uTime * 0.02);
  vWorldPos = p;
  gl_Position = uViewProj * vec4(p, 1.0);
}
`;

const WATER_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
in vec3 vWorldPos;

uniform sampler2D uWaterTex;
uniform vec3 uFogColor;
uniform vec3 uCamTarget;

out vec4 outColor;

void main() {
  vec4 texel = texture(uWaterTex, vUv);
  float dist = length(vWorldPos.xz - uCamTarget.xz);
  float fogF = smoothstep(32.0, 62.0, dist);
  vec3 col = mix(texel.rgb * 0.95, uFogColor, fogF * 0.72);
  outColor = vec4(col, 0.74);
}
`;

// ---- GPU Batch Types ----

interface GpuGroundBatch {
  texIndex: number;
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
  vertexCount: number;
}

interface GpuRsmBatch {
  texPath: string;
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
  vertexCount: number;
  alpha: number;
}

interface LoadedRoMapGpu {
  mapId: string;
  status: 'loading' | 'ready' | 'failed';
  centerX: number;
  centerY: number; // world Y of battle clearing floor
  centerZ: number;
  lightDir: [number, number, number];
  diffuse: [number, number, number];
  ambient: [number, number, number];
  fogColor: [number, number, number];
  gndBatches: GpuGroundBatch[];
  gndTexPaths: string[];
  gndTexturesReady: number;
  gndTexturesTotal: number;
  lightmapTex: WebGLTexture | null;
  rsmBatches: GpuRsmBatch[];
  waterVao: WebGLVertexArrayObject | null;
  waterVbo: WebGLBuffer | null;
  waterVertexCount: number;
  waterTexPath: string | null;
  waveHeight: number;
  waveSpeed: number;
  lastUsedMs: number;
}

function compileProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = gl.createShader(gl.VERTEX_SHADER);
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  if (!vs || !fs) return null;
  gl.shaderSource(vs, vsSrc);
  gl.compileShader(vs);
  if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.shaderSource(fs, fsSrc);
  gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

// Normalize occasional typo map IDs
function normalizeRoMapFileId(mapId: string): string {
  const id = mapId.toLowerCase().trim();
  if (id === 'gef_filed11') return 'gef_fild11';
  return id;
}

function getBiomeFogColor(mapId: string, isDungeon: boolean): [number, number, number] {
  const id = mapId.toLowerCase();
  if (id.includes('nif_') || id === 'niflheim' || id.includes('gl_chyard') || id.includes('abbey') || id.includes('nameless')) {
    return [0.13, 0.08, 0.21];
  }
  if (id.includes('mag_dun') || id.includes('thor_v')) return [0.22, 0.07, 0.04];
  if (id.includes('xmas') || id.includes('ice_dun')) return [0.76, 0.88, 0.96];
  if (id.includes('lhz_dun') || id.includes('juperos') || id.includes('kh_dun')) return [0.06, 0.14, 0.19];
  if (id.includes('iz_dun') || id.includes('beach_dun3')) return [0.06, 0.18, 0.34];
  if (id.includes('moc_fild') || id.includes('morocc') || id.includes('ra_fild') || id.includes('ve_fild')) {
    return [0.78, 0.67, 0.48];
  }
  if (isDungeon) return [0.07, 0.08, 0.12];
  return [0.46, 0.62, 0.72];
}

/**
 * Picks the most scenic flat playable arena center on a RO .GND map:
 * - Requires a solid textured clearing (no void tiles, low height variance)
 * - Prefers dry ground above water level
 * - Rewards having real .RSM trees/ruins/buildings framing the perimeter
 */
function pickScenicArenaCenter(
  gnd: RoGndFile,
  rsw: RoRswFile
): { tileX: number; tileY: number; groundY: number } {
  const W = gnd.width;
  const H = gnd.height;
  const waterWorldY = -rsw.water.level / 5;

  // Build quick spatial count of RSM models per 8x8 tile bucket
  const bucketW = Math.ceil(W / 8);
  const bucketH = Math.ceil(H / 8);
  const modelBuckets = new Uint16Array(bucketW * bucketH);
  for (const m of rsw.models) {
    const tx = Math.floor(m.position[0] / 10 + W * 0.5);
    const ty = Math.floor(m.position[2] / 10 + H * 0.5);
    if (tx >= 0 && tx < W && ty >= 0 && ty < H) {
      modelBuckets[Math.floor(ty / 8) * bucketW + Math.floor(tx / 8)]++;
    }
  }

  // Identify any BACKSIDE texture index to avoid void/border tiles
  const backsideIdx = gnd.textures.findIndex((t) => t.toLowerCase().includes('backside'));

  const margin = Math.min(22, Math.floor(Math.min(W, H) * 0.18));
  const step = Math.max(4, Math.floor(Math.min(W, H) / 28));

  let bestScore = -1e9;
  let bestX = Math.floor(W * 0.5);
  let bestY = Math.floor(H * 0.5);
  let bestGroundY = 0;

  for (let cy = margin; cy < H - margin; cy += step) {
    for (let cx = margin; cx < W - margin; cx += step) {
      let validTiles = 0;
      let totalChecked = 0;
      let sumH = 0;
      let minH = Infinity;
      let maxH = -Infinity;
      let underwaterTiles = 0;
      const texSet = new Set<number>();

      // Evaluate inner 14x10 battle clearing
      for (let dy = -5; dy <= 5; dy += 2) {
        for (let dx = -7; dx <= 7; dx += 2) {
          const tx = cx + dx;
          const ty = cy + dy;
          if (tx < 0 || tx >= W || ty < 0 || ty >= H) continue;
          totalChecked++;
          const idx = ty * W + tx;
          const topSurf = gnd.tileSurfaces[idx * 3];
          if (topSurf < 0 || topSurf >= gnd.surfaces.length) continue;
          const surf = gnd.surfaces[topSurf];
          if (surf.textureId < 0 || surf.textureId === backsideIdx) continue;

          validTiles++;
          texSet.add(surf.textureId);
          const h =
            (gnd.tileHeights[idx * 4 + 0] +
              gnd.tileHeights[idx * 4 + 1] +
              gnd.tileHeights[idx * 4 + 2] +
              gnd.tileHeights[idx * 4 + 3]) *
            0.25;
          sumH += h;
          if (h < minH) minH = h;
          if (h > maxH) maxH = h;
          const wy = -h / 5;
          if (wy < waterWorldY - 0.15) underwaterTiles++;
        }
      }

      if (validTiles < totalChecked * 0.88) continue;

      const avgH = sumH / validTiles;
      const heightSpread = maxH - minH;
      const worldY = -avgH / 5;

      // Count nearby RSM models in perimeter buckets
      const bx = Math.floor(cx / 8);
      const by = Math.floor(cy / 8);
      let nearModels = 0;
      let centerModels = modelBuckets[by * bucketW + bx];
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (ox === 0 && oy === 0) continue;
          const nbx = bx + ox;
          const nby = by + oy;
          if (nbx >= 0 && nbx < bucketW && nby >= 0 && nby < bucketH) {
            nearModels += modelBuckets[nby * bucketW + nbx];
          }
        }
      }

      // Score: flat clearing + dry ground + scenic perimeter props + texture variety + slight center preference
      const distFromMapMid = Math.hypot(cx - W * 0.5, cy - H * 0.5) / Math.max(W, H);
      let score =
        100 -
        Math.min(70, heightSpread * 1.4) -
        underwaterTiles * 6 +
        Math.min(35, nearModels * 1.6) -
        Math.max(0, centerModels - 2) * 3.5 +
        Math.min(18, texSet.size * 5) -
        distFromMapMid * 15;

      if (score > bestScore) {
        bestScore = score;
        bestX = cx;
        bestY = cy;
        bestGroundY = worldY;
      }
    }
  }

  return { tileX: bestX, tileY: bestY, groundY: bestGroundY };
}

class RoMapRenderer3DEngine {
  private canvas: HTMLCanvasElement | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private isSoftwareGl = false;
  private gndProg: WebGLProgram | null = null;
  private rsmProg: WebGLProgram | null = null;
  private waterProg: WebGLProgram | null = null;
  private fallbackWhiteTex: WebGLTexture | null = null;

  private texCache = new Map<string, { tex: WebGLTexture | null; status: 'loading' | 'ready' | 'failed' }>();
  private rsmCache = new Map<string, Promise<RoRsmModel | null>>();
  private maps = new Map<string, LoadedRoMapGpu>();

  private lastDrawMapId = '';
  private lastDrawCamX = 99999;
  private lastDrawCamY = 99999;
  private lastDrawZoom = 1;
  private lastDrawW = 0;
  private lastDrawH = 0;
  private lastDrawTime = -1;
  private initialized = false;
  private webglBroken = false;

  private ensureGl(): WebGL2RenderingContext | null {
    if (this.webglBroken) return null;
    if (this.gl) return this.gl;
    if (typeof document === 'undefined') return null;

    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 360;
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      depth: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    if (!gl) {
      this.webglBroken = true;
      return null;
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
    this.isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

    const gndProg = compileProgram(gl, GND_VERT, GND_FRAG);
    const rsmProg = compileProgram(gl, RSM_VERT, RSM_FRAG);
    const waterProg = compileProgram(gl, WATER_VERT, WATER_FRAG);
    if (!gndProg || !rsmProg || !waterProg) {
      this.webglBroken = true;
      return null;
    }

    // 1x1 neutral fallback texture while streaming
    const white = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, white);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([140, 145, 138, 255]));

    this.canvas = canvas;
    this.gl = gl;
    this.gndProg = gndProg;
    this.rsmProg = rsmProg;
    this.waterProg = waterProg;
    this.fallbackWhiteTex = white;
    this.initialized = true;
    return gl;
  }

  private getOrLoadTexture(texPath: string, onReady?: () => void): WebGLTexture | null {
    const gl = this.gl;
    if (!gl) return null;

    const entry = this.texCache.get(texPath);
    if (entry) {
      return entry.status === 'ready' ? entry.tex : null;
    }

    const record: { tex: WebGLTexture | null; status: 'loading' | 'ready' | 'failed' } = {
      tex: null,
      status: 'loading',
    };
    this.texCache.set(texPath, record);

    const encoded = encodeRoLatin1Path(texPath);
    const url = `${RO_ASSETS_BASE}texture/${encoded}`;
    const isTga = texPath.toLowerCase().endsWith('.tga');

    const uploadRgba = (w: number, h: number, data: Uint8Array) => {
      if (!this.gl) return;
      const cleaned = cleanRoMagentaAndBleed(data, w, h);
      const tex = this.gl.createTexture();
      this.gl.bindTexture(this.gl.TEXTURE_2D, tex);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.REPEAT);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.REPEAT);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR_MIPMAP_LINEAR);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
      this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, w, h, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, cleaned);
      this.gl.generateMipmap(this.gl.TEXTURE_2D);
      record.tex = tex;
      record.status = 'ready';
      this.lastDrawTime = -1; // Force refresh on next frame
      onReady?.();
    };

    if (isTga) {
      fetchRoBinary(url)
        .then((buf) => {
          if (!buf) {
            record.status = 'failed';
            onReady?.();
            return;
          }
          const decoded = decodeTga(buf);
          if (!decoded) {
            record.status = 'failed';
            onReady?.();
            return;
          }
          uploadRgba(decoded.width, decoded.height, decoded.data);
        })
        .catch(() => {
          record.status = 'failed';
          onReady?.();
        });
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (!this.gl || img.naturalWidth <= 0) {
          record.status = 'failed';
          onReady?.();
          return;
        }
        // Strip RO #FF00FF magenta background & color-bleed edges before mipmap generation!
        const lower = texPath.toLowerCase();
        if (lower.endsWith('.bmp') || lower.endsWith('.png')) {
          try {
            const c = document.createElement('canvas');
            c.width = img.naturalWidth;
            c.height = img.naturalHeight;
            const cctx = c.getContext('2d');
            if (cctx) {
              cctx.drawImage(img, 0, 0);
              const imgData = cctx.getImageData(0, 0, c.width, c.height);
              uploadRgba(c.width, c.height, new Uint8Array(imgData.data.buffer));
              return;
            }
          } catch {
            // Fall through to direct upload if canvas readback fails
          }
        }
        const tex = this.gl.createTexture();
        this.gl.bindTexture(this.gl.TEXTURE_2D, tex);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.REPEAT);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.REPEAT);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR_MIPMAP_LINEAR);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
        this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, img);
        this.gl.generateMipmap(this.gl.TEXTURE_2D);
        record.tex = tex;
        record.status = 'ready';
        this.lastDrawTime = -1;
        onReady?.();
      };
      img.onerror = () => {
        record.status = 'failed';
        onReady?.();
      };
      img.src = url;
    }

    return null;
  }

  private getOrLoadRsm(modelPath: string): Promise<RoRsmModel | null> {
    const existing = this.rsmCache.get(modelPath);
    if (existing) return existing;
    const encoded = encodeRoLatin1Path(modelPath);
    const p = fetchRoBinary(`${RO_ASSETS_BASE}model/${encoded}`)
      .then((buf) => (buf ? parseRoRsm(buf) : null))
      .catch(() => null);
    this.rsmCache.set(modelPath, p);
    return p;
  }

  private evictOldMaps(keepMapId: string): void {
    const gl = this.gl;
    if (!gl || this.maps.size <= 3) return;
    let oldestKey: string | null = null;
    let oldestTs = Infinity;
    for (const [k, m] of this.maps.entries()) {
      if (k === keepMapId || m.status === 'loading') continue;
      if (m.lastUsedMs < oldestTs) {
        oldestTs = m.lastUsedMs;
        oldestKey = k;
      }
    }
    if (!oldestKey) return;
    const victim = this.maps.get(oldestKey);
    if (victim) {
      for (const b of victim.gndBatches) {
        gl.deleteBuffer(b.vbo);
        gl.deleteVertexArray(b.vao);
      }
      for (const b of victim.rsmBatches) {
        gl.deleteBuffer(b.vbo);
        gl.deleteVertexArray(b.vao);
      }
      if (victim.lightmapTex) gl.deleteTexture(victim.lightmapTex);
      if (victim.waterVbo) gl.deleteBuffer(victim.waterVbo);
      if (victim.waterVao) gl.deleteVertexArray(victim.waterVao);
      this.maps.delete(oldestKey);
    }
  }

  private startMapLoad(rawMapId: string, isDungeon: boolean): LoadedRoMapGpu {
    const mapId = normalizeRoMapFileId(rawMapId);
    const gpuMap: LoadedRoMapGpu = {
      mapId,
      status: 'loading',
      centerX: 0,
      centerY: 0,
      centerZ: 0,
      lightDir: [0.45, 0.78, 0.42],
      diffuse: [0.95, 0.94, 0.9],
      ambient: [0.42, 0.43, 0.46],
      fogColor: getBiomeFogColor(mapId, isDungeon),
      gndBatches: [],
      gndTexPaths: [],
      gndTexturesReady: 0,
      gndTexturesTotal: 0,
      lightmapTex: null,
      rsmBatches: [],
      waterVao: null,
      waterVbo: null,
      waterVertexCount: 0,
      waterTexPath: null,
      waveHeight: 0.12,
      waveSpeed: 2.0,
      lastUsedMs: performance.now(),
    };
    this.maps.set(mapId, gpuMap);

    Promise.all([fetchRoBinary(`${mapId}.rsw`), fetchRoBinary(`${mapId}.gnd`)])
      .then(([rswBuf, gndBuf]) => {
        if (!rswBuf || !gndBuf || !this.gl) {
          gpuMap.status = 'failed';
          return;
        }
        const rsw = parseRoRsw(rswBuf);
        const gnd = parseRoGnd(gndBuf);
        if (!rsw || !gnd) {
          gpuMap.status = 'failed';
          return;
        }
        this.buildMapGpuGeometry(gpuMap, gnd, rsw, isDungeon);
      })
      .catch(() => {
        gpuMap.status = 'failed';
      });

    return gpuMap;
  }

  private buildMapGpuGeometry(
    gpuMap: LoadedRoMapGpu,
    gnd: RoGndFile,
    rsw: RoRswFile,
    isDungeon: boolean
  ): void {
    const gl = this.gl;
    if (!gl) return;

    const W = gnd.width;
    const H = gnd.height;
    const { tileX, tileY, groundY } = pickScenicArenaCenter(gnd, rsw);

    // Camera target in WebGL Y-up coordinates: wx = tileX * 2, wy = -h / 5, wz = -tileY * 2
    gpuMap.centerX = (tileX + 0.5) * 2;
    gpuMap.centerY = groundY;
    gpuMap.centerZ = -(tileY + 0.5) * 2;

    // Directional lighting from RSW
    const lon = (rsw.light.longitude * Math.PI) / 180;
    const lat = (rsw.light.latitude * Math.PI) / 180;
    const lx = Math.cos(lon) * Math.sin(lat);
    const ly = Math.max(0.35, Math.cos(lat));
    const lz = Math.sin(lon) * Math.sin(lat);
    const lLen = Math.hypot(lx, ly, lz) || 1;
    gpuMap.lightDir = [lx / lLen, ly / lLen, lz / lLen];

    // Lift very dark dungeon ambient slightly so characters & terrain read crisply
    const minAmb = isDungeon ? 0.28 : 0.36;
    gpuMap.diffuse = [
      Math.max(0.45, Math.min(1.15, rsw.light.diffuse[0])),
      Math.max(0.45, Math.min(1.15, rsw.light.diffuse[1])),
      Math.max(0.45, Math.min(1.15, rsw.light.diffuse[2])),
    ];
    gpuMap.ambient = [
      Math.max(minAmb, Math.min(0.85, rsw.light.ambient[0])),
      Math.max(minAmb, Math.min(0.85, rsw.light.ambient[1])),
      Math.max(minAmb, Math.min(0.85, rsw.light.ambient[2])),
    ];

    // Extract a generous 64x64 tile 3D terrain window centered around the arena clearing
    const halfPatch = 32;
    const minX = Math.max(0, tileX - halfPatch);
    const maxX = Math.min(W - 1, tileX + halfPatch);
    const minY = Math.max(0, tileY - halfPatch);
    const maxY = Math.min(H - 1, tileY + halfPatch);

    // 1. Collect unique lightmap IDs used in this patch and pack them into a compact RGBA atlas!
    const lmRemap = new Map<number, number>();
    const lmIds: number[] = [];
    const registerLm = (lmId: number): number => {
      const clamped = lmId < gnd.lightmapCount ? lmId : 0;
      let idx = lmRemap.get(clamped);
      if (idx === undefined) {
        idx = lmIds.length;
        lmRemap.set(clamped, idx);
        lmIds.push(clamped);
      }
      return idx;
    };

    const perTexVerts = new Map<number, number[]>();
    const usedTexIndices = new Set<number>();

    const pushQuad = (
      surfIdx: number,
      p0: [number, number, number],
      p1: [number, number, number],
      p2: [number, number, number],
      p3: [number, number, number],
      normal: [number, number, number]
    ) => {
      if (surfIdx < 0 || surfIdx >= gnd.surfaces.length) return;
      const s = gnd.surfaces[surfIdx];
      if (s.textureId < 0 || s.textureId >= gnd.textures.length) return;
      usedTexIndices.add(s.textureId);

      const lmSlot = registerLm(s.lightmapId);
      const r = s.color[0] / 255;
      const g = s.color[1] / 255;
      const b = s.color[2] / 255;

      let list = perTexVerts.get(s.textureId);
      if (!list) {
        list = [];
        perTexVerts.set(s.textureId, list);
      }

      // Store temporary lmSlot in lmU/lmV; we'll convert to atlas UVs right after packing
      // Layout per vertex (13 floats): x, y, z, nx, ny, nz, u, v, lmSlot, lmCorner(0..3), r, g, b
      const pushV = (p: [number, number, number], u: number, v: number, corner: number) => {
        list!.push(p[0], p[1], p[2], normal[0], normal[1], normal[2], u, v, lmSlot, corner, r, g, b);
      };

      // Two triangles: (p0, p1, p2) & (p1, p3, p2)
      pushV(p0, s.u1, s.v1, 0);
      pushV(p1, s.u2, s.v2, 1);
      pushV(p2, s.u3, s.v3, 2);

      pushV(p1, s.u2, s.v2, 1);
      pushV(p3, s.u4, s.v4, 3);
      pushV(p2, s.u3, s.v3, 2);
    };

    let hasWaterVisible = false;
    const waterWorldY = -rsw.water.level / 5;

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * W + x;
        const h1 = -gnd.tileHeights[i * 4 + 0] / 5;
        const h2 = -gnd.tileHeights[i * 4 + 1] / 5;
        const h3 = -gnd.tileHeights[i * 4 + 2] / 5;
        const h4 = -gnd.tileHeights[i * 4 + 3] / 5;

        if (Math.min(h1, h2, h3, h4) < waterWorldY - 0.05 && waterWorldY > groundY - 12 && waterWorldY < groundY + 4) {
          hasWaterVisible = true;
        }

        const x0 = x * 2;
        const x1 = (x + 1) * 2;
        const z0 = -y * 2;
        const z1 = -(y + 1) * 2;

        const topSurf = gnd.tileSurfaces[i * 3 + 0];
        if (topSurf >= 0) {
          // Compute smooth tile normal from corner heights
          const dxSlope = ((h2 + h4) - (h1 + h3)) * 0.5;
          const dzSlope = ((h3 + h4) - (h1 + h2)) * 0.5;
          let nx = -dxSlope;
          let ny = 2.0;
          let nz = dzSlope;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          nx /= nLen;
          ny /= nLen;
          nz /= nLen;

          pushQuad(topSurf, [x0, h1, z0], [x1, h2, z0], [x0, h3, z1], [x1, h4, z1], [nx, ny, nz]);
        }

        // North cliff wall (frontSurface)
        const frontSurf = gnd.tileSurfaces[i * 3 + 1];
        if (frontSurf >= 0 && y + 1 < H) {
          const ni = (y + 1) * W + x;
          const nh1 = -gnd.tileHeights[ni * 4 + 0] / 5;
          const nh2 = -gnd.tileHeights[ni * 4 + 1] / 5;
          if (Math.abs(h3 - nh1) > 0.01 || Math.abs(h4 - nh2) > 0.01) {
            pushQuad(frontSurf, [x0, h3, z1], [x1, h4, z1], [x0, nh1, z1], [x1, nh2, z1], [0, 0, 1]);
          }
        }

        // East cliff wall (rightSurface)
        const rightSurf = gnd.tileSurfaces[i * 3 + 2];
        if (rightSurf >= 0 && x + 1 < W) {
          const ni = y * W + (x + 1);
          const nh1 = -gnd.tileHeights[ni * 4 + 0] / 5;
          const nh3 = -gnd.tileHeights[ni * 4 + 2] / 5;
          if (Math.abs(h2 - nh1) > 0.01 || Math.abs(h4 - nh3) > 0.01) {
            pushQuad(rightSurf, [x1, h2, z0], [x1, h4, z1], [x1, nh1, z0], [x1, nh3, z1], [1, 0, 0]);
          }
        }
      }
    }

    // 2. Pack used 8x8 lightmaps into a single RGBA WebGL2 texture atlas
    const cellW = gnd.lightmapCellW || 8;
    const cellH = gnd.lightmapCellH || 8;
    const perCellPx = cellW * cellH;
    const perCellBytes = perCellPx * 4;
    const cols = Math.max(1, Math.ceil(Math.sqrt(Math.max(1, lmIds.length))));
    const rows = Math.max(1, Math.ceil(Math.max(1, lmIds.length) / cols));
    const atlasW = cols * cellW;
    const atlasH = rows * cellH;
    const atlasBuf = new Uint8Array(atlasW * atlasH * 4);

    for (let slot = 0; slot < lmIds.length; slot++) {
      const lmId = lmIds[slot];
      const base = lmId * perCellBytes;
      const gx = (slot % cols) * cellW;
      const gy = Math.floor(slot / cols) * cellH;
      for (let py = 0; py < cellH; py++) {
        for (let px = 0; px < cellW; px++) {
          const pIdx = py * cellW + px;
          const dst = ((gy + py) * atlasW + (gx + px)) * 4;
          if (base + perCellBytes <= gnd.lightmapData.length) {
            const shadow = gnd.lightmapData[base + pIdx];
            const rgbOff = base + perCellPx + pIdx * 3;
            atlasBuf[dst + 0] = gnd.lightmapData[rgbOff + 0];
            atlasBuf[dst + 1] = gnd.lightmapData[rgbOff + 1];
            atlasBuf[dst + 2] = gnd.lightmapData[rgbOff + 2];
            atlasBuf[dst + 3] = shadow;
          } else {
            atlasBuf[dst + 0] = 0;
            atlasBuf[dst + 1] = 0;
            atlasBuf[dst + 2] = 0;
            atlasBuf[dst + 3] = 255;
          }
        }
      }
    }

    const lmTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, lmTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, atlasW, atlasH, 0, gl.RGBA, gl.UNSIGNED_BYTE, atlasBuf);
    gpuMap.lightmapTex = lmTex;

    // 3. Finalize lightmap UVs (inset by 1px inside each 8x8 cell just like roBrowser to avoid bleed!) and upload VBOs
    const stride = 13 * 4;
    for (const [texIndex, arr] of perTexVerts.entries()) {
      const vCount = arr.length / 13;
      const verts = new Float32Array(arr);
      for (let v = 0; v < vCount; v++) {
        const off = v * 13;
        const slot = verts[off + 8];
        const corner = verts[off + 9];
        const col = slot % cols;
        const row = Math.floor(slot / cols);
        const uMin = (col * cellW + 1.0) / atlasW;
        const uMax = ((col + 1) * cellW - 1.0) / atlasW;
        const vMin = (row * cellH + 1.0) / atlasH;
        const vMax = ((row + 1) * cellH - 1.0) / atlasH;
        verts[off + 8] = corner === 1 || corner === 3 ? uMax : uMin;
        verts[off + 9] = corner === 2 || corner === 3 ? vMax : vMin;
      }

      const vao = gl.createVertexArray();
      const vbo = gl.createBuffer();
      if (!vao || !vbo) continue;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 6 * 4);
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 2, gl.FLOAT, false, stride, 8 * 4);
      gl.enableVertexAttribArray(4);
      gl.vertexAttribPointer(4, 3, gl.FLOAT, false, stride, 10 * 4);

      gl.bindVertexArray(null);
      gpuMap.gndBatches.push({ texIndex, vao, vbo, vertexCount: vCount });
    }

    // Kick off async texture loads ONLY for textures actually used in this 56x56 patch
    gpuMap.gndTexPaths = gnd.textures;
    gpuMap.gndTexturesTotal = usedTexIndices.size;
    gpuMap.gndTexturesReady = 0;
    for (const texIdx of usedTexIndices) {
      const path = gnd.textures[texIdx];
      const existing = this.getOrLoadTexture(path, () => {
        gpuMap.gndTexturesReady++;
      });
      if (existing) gpuMap.gndTexturesReady++;
    }

    // 4. Optional animated RO Water Plane if visible inside the patch
    if (hasWaterVisible) {
      const wx0 = minX * 2;
      const wx1 = (maxX + 1) * 2;
      const wz0 = -minY * 2;
      const wz1 = -(maxY + 1) * 2;
      const subdiv = 24;
      const wVerts: number[] = [];
      for (let gz = 0; gz < subdiv; gz++) {
        const tz0 = gz / subdiv;
        const tz1 = (gz + 1) / subdiv;
        const zA = wz0 + (wz1 - wz0) * tz0;
        const zB = wz0 + (wz1 - wz0) * tz1;
        for (let gx = 0; gx < subdiv; gx++) {
          const tx0 = gx / subdiv;
          const tx1 = (gx + 1) / subdiv;
          const xA = wx0 + (wx1 - wx0) * tx0;
          const xB = wx0 + (wx1 - wx0) * tx1;
          const uA = tx0 * 10;
          const uB = tx1 * 10;
          const vA = tz0 * 10;
          const vB = tz1 * 10;
          wVerts.push(
            xA, waterWorldY, zA, uA, vA,
            xB, waterWorldY, zA, uB, vA,
            xA, waterWorldY, zB, uA, vB,
            xB, waterWorldY, zA, uB, vA,
            xB, waterWorldY, zB, uB, vB,
            xA, waterWorldY, zB, uA, vB
          );
        }
      }
      const wVao = gl.createVertexArray();
      const wVbo = gl.createBuffer();
      if (wVao && wVbo) {
        gl.bindVertexArray(wVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, wVbo);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(wVerts), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 5 * 4, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 5 * 4, 3 * 4);
        gl.bindVertexArray(null);
        gpuMap.waterVao = wVao;
        gpuMap.waterVbo = wVbo;
        gpuMap.waterVertexCount = wVerts.length / 5;
        gpuMap.waveHeight = Math.max(0.05, Math.min(0.35, rsw.water.waveHeight * 0.22));
        gpuMap.waveSpeed = Math.max(0.8, Math.min(4.0, rsw.water.waveSpeed * 0.65));
        const wType = Math.max(0, Math.min(6, rsw.water.type));
        gpuMap.waterTexPath = `${String.fromCharCode(0xbf, 0xf6, 0xc5, 0xcd)}/water${wType}00.jpg`;
        // Preload water texture cleanly via KR_WATER fallback
        const waterUrl = `${RO_ASSETS_BASE}texture/${KR_WATER}/water${wType}00.jpg`;
        const rec: { tex: WebGLTexture | null; status: 'loading' | 'ready' | 'failed' } = {
          tex: null,
          status: 'loading',
        };
        this.texCache.set(gpuMap.waterTexPath, rec);
        const wImg = new Image();
        wImg.crossOrigin = 'anonymous';
        wImg.referrerPolicy = 'no-referrer';
        wImg.onload = () => {
          if (!this.gl || wImg.naturalWidth <= 0) return;
          const tex = this.gl.createTexture();
          this.gl.bindTexture(this.gl.TEXTURE_2D, tex);
          this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.REPEAT);
          this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.REPEAT);
          this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR_MIPMAP_LINEAR);
          this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
          this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, wImg);
          this.gl.generateMipmap(this.gl.TEXTURE_2D);
          rec.tex = tex;
          rec.status = 'ready';
          this.lastDrawTime = -1;
        };
        wImg.src = waterUrl;
      }
    }

    gpuMap.status = 'ready';
    this.lastDrawTime = -1;

    // 5. Stream real 3D .RSM models (trees, houses, pillars, ruins, lamps) positioned inside the 56x56 patch!
    this.streamNearbyRsmModels(gpuMap, gnd, rsw, minX, maxX, minY, maxY, tileX, tileY);
  }

  private streamNearbyRsmModels(
    gpuMap: LoadedRoMapGpu,
    gnd: RoGndFile,
    rsw: RoRswFile,
    minX: number,
    maxX: number,
    minY: number,
    maxY: number,
    centerTileX: number,
    centerTileY: number
  ): void {
    const W = gnd.width;
    const H = gnd.height;

    // Group nearby instances by .rsm filename, skipping props that directly block the camera-to-hero sightline!
    const grouped = new Map<string, RoRswModelPlacement[]>();
    let totalInstances = 0;

    for (const inst of rsw.models) {
      const tx = inst.position[0] / 10 + W * 0.5;
      const ty = inst.position[2] / 10 + H * 0.5;
      if (tx < minX - 2 || tx > maxX + 2 || ty < minY - 2 || ty > maxY + 2) continue;

      // Avoid tall trees/walls directly in front of the camera blocking heroes in the south foreground
      const dx = tx - centerTileX;
      const dy = ty - centerTileY;
      if (Math.abs(dx) < 5.5 && dy < -1.5 && dy > -10.5) continue;

      let list = grouped.get(inst.filename);
      if (!list) {
        if (grouped.size >= 22) continue; // Cap unique RSM downloads per map for snappy streaming
        list = [];
        grouped.set(inst.filename, list);
      }
      if (totalInstances < 90) {
        list.push(inst);
        totalInstances++;
      }
    }

    // Fetch each unique RSM and bake all its instances into WebGL2 batches
    for (const [filename, instances] of grouped.entries()) {
      this.getOrLoadRsm(filename).then((model) => {
        if (!model || !this.gl || this.maps.get(gpuMap.mapId) !== gpuMap) return;
        const gl = this.gl;

        // Pre-request model textures
        for (const tPath of model.textures) {
          this.getOrLoadTexture(tPath);
        }

        // Merge all instances of each texture batch into world-space Y-up triangles
        for (const batch of model.batches) {
          const texPath = model.textures[batch.textureIndex];
          if (!texPath) continue;
          const src = batch.vertices;
          const vPerInst = batch.vertexCount;
          const merged = new Float32Array(vPerInst * instances.length * 8);
          let outOff = 0;

          for (const inst of instances) {
            const m = buildRswInstanceMatrixRoSpace(inst);
            for (let i = 0; i < vPerInst; i++) {
              const s = i * 8;
              const vx = src[s + 0];
              const vy = src[s + 1];
              const vz = src[s + 2];
              const nx = src[s + 3];
              const ny = src[s + 4];
              const nz = src[s + 5];

              // Transform in native RO space
              const rx = m[0] * vx + m[4] * vy + m[8] * vz + m[12];
              const ry = m[1] * vx + m[5] * vy + m[9] * vz + m[13];
              const rz = m[2] * vx + m[6] * vy + m[10] * vz + m[14];

              const rnx = m[0] * nx + m[4] * ny + m[8] * nz;
              const rny = m[1] * nx + m[5] * ny + m[9] * nz;
              const rnz = m[2] * nx + m[6] * ny + m[10] * nz;
              const nLen = Math.hypot(rnx, rny, rnz) || 1;

              // Convert RO space -> WebGL Y-up world space matching GND tiles!
              merged[outOff + 0] = rx / 5 + W;
              merged[outOff + 1] = -ry / 5;
              merged[outOff + 2] = -(rz / 5 + H);
              merged[outOff + 3] = rnx / nLen;
              merged[outOff + 4] = -rny / nLen;
              merged[outOff + 5] = -rnz / nLen;
              merged[outOff + 6] = src[s + 6];
              merged[outOff + 7] = src[s + 7];
              outOff += 8;
            }
          }

          const vao = gl.createVertexArray();
          const vbo = gl.createBuffer();
          if (!vao || !vbo) continue;
          gl.bindVertexArray(vao);
          gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
          gl.bufferData(gl.ARRAY_BUFFER, merged, gl.STATIC_DRAW);
          const stride = 8 * 4;
          gl.enableVertexAttribArray(0);
          gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
          gl.enableVertexAttribArray(1);
          gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
          gl.enableVertexAttribArray(2);
          gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 6 * 4);
          gl.bindVertexArray(null);

          gpuMap.rsmBatches.push({
            texPath,
            vao,
            vbo,
            vertexCount: vPerInst * instances.length,
            alpha: model.alpha,
          });
        }
        this.lastDrawTime = -1;
      });
    }
  }

  /**
   * Renders the real 3D Ragnarok Online map (.gnd + .rsw + .rsm) onto the battle 2D canvas.
   * Returns `true` when the 3D map is ready & drawn, or `false` while still streaming.
   */
  public drawMap(
    ctx: CanvasRenderingContext2D,
    rawMapId: string,
    isDungeon: boolean,
    w: number,
    h: number,
    camOffsetX: number,
    camOffsetY: number,
    visualTime: number,
    camZoom = 1
  ): boolean {
    const gl = this.ensureGl();
    if (!gl || !this.canvas || !this.gndProg || !this.rsmProg || !this.waterProg) {
      return false;
    }

    const mapId = normalizeRoMapFileId(rawMapId);
    let gpuMap = this.maps.get(mapId);
    if (!gpuMap) {
      this.evictOldMaps(mapId);
      gpuMap = this.startMapLoad(mapId, isDungeon);
    }
    gpuMap.lastUsedMs = performance.now();

    if (gpuMap.status !== 'ready') return false;
    // Wait until at least 60% of the patch's ground textures are decoded so we never flash blank clay
    if (gpuMap.gndTexturesTotal > 0 && gpuMap.gndTexturesReady < Math.ceil(gpuMap.gndTexturesTotal * 0.6)) {
      return false;
    }

    // Resize WebGL backing canvas cleanly (1x DPR on software GL, capped 1.25x on GPU for sharp 60fps blit)
    const scale = this.isSoftwareGl ? 0.85 : Math.min(window.devicePixelRatio || 1, 1.25);
    const targetW = Math.max(320, Math.round(w * scale));
    const targetH = Math.max(200, Math.round(h * scale));
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
      this.lastDrawTime = -1;
    }

    // Smart dirty/throttle check using monotonic wall clock (never resets to 0 between battles!)
    const nowSec = performance.now() / 1000;
    const camThreshold = this.isSoftwareGl ? 0.35 : 0.08;
    const camMoved =
      Math.abs(camOffsetX - this.lastDrawCamX) > camThreshold ||
      Math.abs(camOffsetY - this.lastDrawCamY) > camThreshold ||
      Math.abs(camZoom - this.lastDrawZoom) > 0.005;
    const waterActive = gpuMap.waterVertexCount > 0;
    const waterInterval = this.isSoftwareGl ? 0.08 : 0.016;
    const camInterval = this.isSoftwareGl ? 0.032 : 0;
    const elapsedSinceDraw = nowSec - this.lastDrawTime;
    const needsRedraw =
      this.lastDrawTime < 0 ||
      this.lastDrawMapId !== mapId ||
      this.lastDrawW !== targetW ||
      this.lastDrawH !== targetH ||
      (camMoved && elapsedSinceDraw >= camInterval) ||
      (waterActive && elapsedSinceDraw >= waterInterval);

    if (needsRedraw) {
      this.renderWebGlFrame(gl, gpuMap, targetW, targetH, h, camOffsetX, camOffsetY, visualTime, camZoom);
      this.lastDrawMapId = mapId;
      this.lastDrawCamX = camOffsetX;
      this.lastDrawCamY = camOffsetY;
      this.lastDrawZoom = camZoom;
      this.lastDrawW = targetW;
      this.lastDrawH = targetH;
      this.lastDrawTime = nowSec;
    }

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.canvas, 0, 0, targetW, targetH, 0, 0, w, h);
    ctx.restore();
    return true;
  }

  private renderWebGlFrame(
    gl: WebGL2RenderingContext,
    gpuMap: LoadedRoMapGpu,
    w: number,
    h: number,
    cssH: number,
    camOffsetX: number,
    camOffsetY: number,
    visualTime: number,
    camZoom = 1
  ): void {
    gl.viewport(0, 0, w, h);
    gl.clearColor(gpuMap.fogColor[0], gpuMap.fogColor[1], gpuMap.fogColor[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE); // RO terrain sides & RSM foliage are often double-sided
    gl.disable(gl.BLEND);

    // Classic Gravity RO / roBrowser telephoto-isometric perspective camera!
    // Pitch ~44 deg, exact 1:1 CSS-pixel pan projection so 3D terrain moves in lockstep
    // with 2D sprites on any DPR during both combat focus tracking and mobile horizontal swiping!
    const safeZoom = Math.max(0.45, Math.min(1.5, camZoom));
    const camDist = 54.0 / safeZoom;
    const fovY = (22 * Math.PI) / 180;
    const pitch = (44 * Math.PI) / 180;
    const yaw = 0.07; // slight isometric angle for 3D depth on cliffs & buildings
    const worldUnitsPerPx = (2 * camDist * Math.tan(fovY * 0.5)) / Math.max(1, cssH);
    const panRight = -camOffsetX * worldUnitsPerPx;
    const panUp = (camOffsetY * worldUnitsPerPx) / Math.max(0.35, Math.sin(pitch));

    const tx = gpuMap.centerX + panRight * Math.cos(yaw) - panUp * Math.sin(yaw);
    const ty = gpuMap.centerY;
    const tz = gpuMap.centerZ - panRight * Math.sin(yaw) - panUp * Math.cos(yaw);

    const horiz = camDist * Math.cos(pitch);
    const ex = tx + Math.sin(yaw) * horiz;
    const ey = ty + Math.sin(pitch) * camDist;
    const ez = tz + Math.cos(yaw) * horiz;

    const farPlane = Math.max(260.0, 260.0 / safeZoom);
    const proj = mat4Perspective(fovY, w / Math.max(1, h), 1.0, farPlane);
    const view = mat4LookAt(ex, ey, ez, tx, ty, tz, 0, 1, 0);
    const viewProj = mat4Mul(proj, view);

    // ---- Pass 1: Real .GND 3D Terrain Mesh + 8x8 Baked Lightmaps ----
    const gndProg = this.gndProg!;
    gl.useProgram(gndProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(gndProg, 'uViewProj'), false, viewProj);
    gl.uniform3fv(gl.getUniformLocation(gndProg, 'uLightDir'), gpuMap.lightDir);
    gl.uniform3fv(gl.getUniformLocation(gndProg, 'uDiffuseColor'), gpuMap.diffuse);
    gl.uniform3fv(gl.getUniformLocation(gndProg, 'uAmbientColor'), gpuMap.ambient);
    gl.uniform3fv(gl.getUniformLocation(gndProg, 'uFogColor'), gpuMap.fogColor);
    gl.uniform3f(gl.getUniformLocation(gndProg, 'uCamTarget'), tx, ty, tz);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, gpuMap.lightmapTex ?? this.fallbackWhiteTex);
    gl.uniform1i(gl.getUniformLocation(gndProg, 'uLightmapTex'), 1);
    gl.uniform1i(gl.getUniformLocation(gndProg, 'uDiffuseTex'), 0);

    gl.activeTexture(gl.TEXTURE0);
    for (const batch of gpuMap.gndBatches) {
      const tPath = gpuMap.gndTexPaths[batch.texIndex];
      const tex = (tPath ? this.texCache.get(tPath)?.tex : null) ?? this.fallbackWhiteTex;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.bindVertexArray(batch.vao);
      gl.drawArrays(gl.TRIANGLES, 0, batch.vertexCount);
    }

    // ---- Pass 2: Real .RSM 3D Props (Trees, Ruins, Houses, Pillars, Torches) ----
    if (gpuMap.rsmBatches.length > 0) {
      const rsmProg = this.rsmProg!;
      gl.useProgram(rsmProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(rsmProg, 'uViewProj'), false, viewProj);
      gl.uniform3fv(gl.getUniformLocation(rsmProg, 'uLightDir'), gpuMap.lightDir);
      gl.uniform3fv(gl.getUniformLocation(rsmProg, 'uDiffuseColor'), gpuMap.diffuse);
      gl.uniform3fv(gl.getUniformLocation(rsmProg, 'uAmbientColor'), gpuMap.ambient);
      gl.uniform3fv(gl.getUniformLocation(rsmProg, 'uFogColor'), gpuMap.fogColor);
      gl.uniform3f(gl.getUniformLocation(rsmProg, 'uCamTarget'), tx, ty, tz);
      gl.uniform1i(gl.getUniformLocation(rsmProg, 'uDiffuseTex'), 0);
      const uAlphaLoc = gl.getUniformLocation(rsmProg, 'uAlpha');

      gl.activeTexture(gl.TEXTURE0);
      for (const batch of gpuMap.rsmBatches) {
        const tex = this.texCache.get(batch.texPath)?.tex;
        if (!tex) continue; // Only draw RSM batch once its real texture is loaded (avoids magenta/white boxes!)
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1f(uAlphaLoc, batch.alpha);
        gl.bindVertexArray(batch.vao);
        gl.drawArrays(gl.TRIANGLES, 0, batch.vertexCount);
      }
    }

    // ---- Pass 3: Animated RO Water Surface ----
    if (gpuMap.waterVao && gpuMap.waterVertexCount > 0 && gpuMap.waterTexPath) {
      const waterTex = this.texCache.get(gpuMap.waterTexPath)?.tex;
      if (waterTex) {
        const wProg = this.waterProg!;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);

        gl.useProgram(wProg);
        gl.uniformMatrix4fv(gl.getUniformLocation(wProg, 'uViewProj'), false, viewProj);
        gl.uniform1f(gl.getUniformLocation(wProg, 'uTime'), visualTime);
        gl.uniform1f(gl.getUniformLocation(wProg, 'uWaveHeight'), gpuMap.waveHeight);
        gl.uniform1f(gl.getUniformLocation(wProg, 'uWaveSpeed'), gpuMap.waveSpeed);
        gl.uniform3fv(gl.getUniformLocation(wProg, 'uFogColor'), gpuMap.fogColor);
        gl.uniform3f(gl.getUniformLocation(wProg, 'uCamTarget'), tx, ty, tz);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, waterTex);
        gl.uniform1i(gl.getUniformLocation(wProg, 'uWaterTex'), 0);
        gl.bindVertexArray(gpuMap.waterVao);
        gl.drawArrays(gl.TRIANGLES, 0, gpuMap.waterVertexCount);

        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
    }

    gl.bindVertexArray(null);
  }
}

const singletonRoMap3D = new RoMapRenderer3DEngine();

/**
 * Draws the real Ragnarok Online 3D map (.gnd + .rsw + .rsm) into the battle 2D canvas.
 * Returns true if the real 3D map rendered, or false while streaming (caller draws fallback).
 */
export function drawRo3DMapStage(
  ctx: CanvasRenderingContext2D,
  mapId: string,
  isDungeon: boolean,
  w: number,
  h: number,
  camOffsetX: number,
  camOffsetY: number,
  visualTime: number,
  camZoom = 1
): boolean {
  return singletonRoMap3D.drawMap(ctx, mapId, isDungeon, w, h, camOffsetX, camOffsetY, visualTime, camZoom);
}
