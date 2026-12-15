// ============================================================================
// Authentic Ragnarok Online (roBrowser-architecture) WebGL2 .STR Skill Renderer
// Renders official Gravity RO binary .STR animations directly with:
//   - Full 4-corner deformed quads & rotation per layer keyframe
//   - Exact type-0/type-1 delta interpolation & texture frame cycling
//   - True DirectX additive (SRC_ALPHA, ONE) + alpha (SRC_ALPHA, INVSRCALPHA)
//     blending composited cleanly onto the 2D battle canvas via premultiplied
//     alpha (zero black boxes, zero magenta fringes!)
//   - Also streams & renders official RO effect textures (magic_target.tga,
//     ring_*.tga, fire.bmp, lightning.bmp, star01.bmp, spark.bmp) for
//     classic RO bolts, cast circles, and hits.
// ============================================================================

import { encodeRoLatin1Path, fetchRoBinary, RO_ASSETS_BASE } from './roBinary';
import { parseRoStr, RoStrFile, RoStrKeyframe, RoStrLayer } from './roStrParser';

// ---- Shaders ----

const STR_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aScreenPos;
layout(location = 1) in vec2 aUv;

uniform vec2 uViewport;

out vec2 vUv;

void main() {
  // Convert screen pixel coords (0..W, 0..H) to NDC (-1..1, 1..-1)
  vec2 ndc = (aScreenPos / uViewport) * 2.0 - 1.0;
  ndc.y = -ndc.y;
  vUv = aUv;
  gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

const STR_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;

uniform sampler2D uTex;
uniform vec4 uColor;
uniform float uAdditive;

out vec4 outColor;

void main() {
  vec4 texel = texture(uTex, vUv);
  if (uAdditive > 0.5) {
    // Additive RO .BMP effect textures use pure black as transparent.
    // Output premultiplied luminous RGB with alpha=0 so canvas source-over adds cleanly!
    vec3 rgb = texel.rgb * uColor.rgb * uColor.a * texel.a;
    // Suppress tiny dark-magenta/near-black noise floor
    float lum = max(rgb.r, max(rgb.g, rgb.b));
    if (lum < 0.015) discard;
    outColor = vec4(rgb, 0.0);
  } else {
    // Alpha-blended RO effect layer (magenta already stripped on load)
    float a = texel.a * uColor.a;
    if (a < 0.01) discard;
    outColor = vec4(texel.rgb * uColor.rgb * a, a);
  }
}
`;

function compileStrProgram(gl: WebGL2RenderingContext): WebGLProgram | null {
  const vs = gl.createShader(gl.VERTEX_SHADER);
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  if (!vs || !fs) return null;
  gl.shaderSource(vs, STR_VERT);
  gl.compileShader(vs);
  if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) return null;
  gl.shaderSource(fs, STR_FRAG);
  gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) return null;
  const p = gl.createProgram();
  if (!p) return null;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  return p;
}

// Minimal TGA decoder for effect .tga files (magic_target.tga, ring_*.tga, etc.)
function decodeEffectTga(buffer: ArrayBuffer): { width: number; height: number; data: Uint8Array } | null {
  if (buffer.byteLength < 18) return null;
  const b = new Uint8Array(buffer);
  const idLen = b[0];
  const imgType = b[2];
  const width = b[12] | (b[13] << 8);
  const height = b[14] | (b[15] << 8);
  const bpp = b[16];
  const descriptor = b[17];
  if (width <= 0 || height <= 0 || width > 1024 || height > 1024) return null;
  if ((bpp !== 24 && bpp !== 32) || (imgType !== 2 && imgType !== 10)) return null;

  const bytesPerPx = bpp / 8;
  const total = width * height;
  const raw = new Uint8Array(total * 4);
  let src = 18 + idLen;
  let dst = 0;

  if (imgType === 2) {
    while (dst < total && src + bytesPerPx <= b.length) {
      raw[dst * 4 + 0] = b[src + 2];
      raw[dst * 4 + 1] = b[src + 1];
      raw[dst * 4 + 2] = b[src + 0];
      raw[dst * 4 + 3] = bytesPerPx === 4 ? b[src + 3] : 255;
      src += bytesPerPx;
      dst++;
    }
  } else {
    while (dst < total && src < b.length) {
      const h = b[src++];
      const count = (h & 0x7f) + 1;
      if (h & 0x80) {
        if (src + bytesPerPx > b.length) break;
        const r = b[src + 2];
        const g = b[src + 1];
        const bl = b[src + 0];
        const a = bytesPerPx === 4 ? b[src + 3] : 255;
        src += bytesPerPx;
        for (let k = 0; k < count && dst < total; k++, dst++) {
          raw[dst * 4 + 0] = r;
          raw[dst * 4 + 1] = g;
          raw[dst * 4 + 2] = bl;
          raw[dst * 4 + 3] = a;
        }
      } else {
        for (let k = 0; k < count && dst < total && src + bytesPerPx <= b.length; k++, dst++) {
          raw[dst * 4 + 0] = b[src + 2];
          raw[dst * 4 + 1] = b[src + 1];
          raw[dst * 4 + 2] = b[src + 0];
          raw[dst * 4 + 3] = bytesPerPx === 4 ? b[src + 3] : 255;
          src += bytesPerPx;
        }
      }
    }
  }

  if ((descriptor & 0x20) !== 0) return { width, height, data: raw };
  const flipped = new Uint8Array(total * 4);
  const rowBytes = width * 4;
  for (let y = 0; y < height; y++) {
    flipped.set(raw.subarray((height - 1 - y) * rowBytes, (height - y) * rowBytes), y * rowBytes);
  }
  return { width, height, data: flipped };
}

function stripEffectMagenta(rgba: Uint8Array, w: number, h: number): Uint8Array {
  const out = new Uint8Array(rgba.length);
  out.set(rgba);
  const count = w * h;
  for (let i = 0; i < count; i++) {
    const o = i * 4;
    const r = out[o];
    const g = out[o + 1];
    const b = out[o + 2];
    if (r >= 235 && g <= 28 && b >= 235) {
      out[o] = 0;
      out[o + 1] = 0;
      out[o + 2] = 0;
      out[o + 3] = 0;
    }
  }
  return out;
}

export interface QueuedStrDraw {
  strName: string;
  x: number;
  y: number;
  /** Normalized progress in [0..1] across the full .STR timeline */
  progress: number;
  /** Scale multiplier (1.0 = classic RO screen scale) */
  scale: number;
  /** Optional overall opacity multiplier */
  alpha?: number;
  /** Optional tint override [r, g, b] in 0..1 */
  tint?: [number, number, number];
}

interface EvaluatedLayerQuad {
  texName: string;
  /** 4 corners in screen space: [x0,y0, x1,y1, x2,y2, x3,y3] */
  corners: [number, number, number, number, number, number, number, number];
  /** 4 UVs matching roBrowser quad order: (0,0), (1,0), (0,1), (1,1) */
  uvs: [number, number, number, number, number, number, number, number];
  color: [number, number, number, number]; // 0..1
  isAdditive: boolean;
}

/**
 * Evaluates one .STR layer at floating-point frame index `frame`, matching
 * roBrowser's exact StrEffect.js keyframe & delta-morph math.
 */
function evaluateStrLayer(
  layer: RoStrLayer,
  frame: number,
  originX: number,
  originY: number,
  scale: number,
  alphaMul: number,
  tint?: [number, number, number]
): EvaluatedLayerQuad | null {
  const keys = layer.keyframes;
  const keyCount = keys.length;
  if (keyCount === 0 || layer.textures.length === 0) return null;

  let fromId = -1;
  let toId = -1;
  let lastKeyFrame = 0;

  for (let i = 0; i < keyCount; i++) {
    const k = keys[i];
    if (k.frame <= frame) {
      if (k.type === 0) {
        fromId = i;
        toId = -1;
      } else if (fromId >= 0) {
        toId = i;
      }
    }
    if (k.frame > lastKeyFrame) lastKeyFrame = k.frame;
  }

  // Layer hasn't started yet or has already finished
  if (fromId < 0) return null;
  const from: RoStrKeyframe = keys[fromId];
  const nextKey: RoStrKeyframe | undefined = keys[fromId + 1];

  // If there is a subsequent type-1 delta keyframe immediately following `from`, apply linear per-frame morph
  const morph: RoStrKeyframe | null =
    toId >= 0 ? keys[toId] : nextKey && nextKey.type === 1 ? nextKey : null;

  // After the layer's last keyframe (when no active morph runs past it), hide
  if (frame > lastKeyFrame && (!morph || morph.anitype !== 1)) {
    return null;
  }

  const delta = Math.max(0, frame - from.frame);

  let px = from.pos[0];
  let py = from.pos[1];
  let angle = from.angle;
  let r = from.color[0];
  let g = from.color[1];
  let b = from.color[2];
  let a = from.color[3];
  const xy: [number, number, number, number, number, number, number, number] = [
    from.xy[0],
    from.xy[1],
    from.xy[2],
    from.xy[3],
    from.xy[4],
    from.xy[5],
    from.xy[6],
    from.xy[7],
  ];
  let aniframe = from.aniframe;

  if (morph && morph.type === 1) {
    const morphDelta = Math.max(0, frame - from.frame);
    px += morph.pos[0] * morphDelta;
    py += morph.pos[1] * morphDelta;
    angle += morph.angle * morphDelta;
    r += morph.color[0] * morphDelta;
    g += morph.color[1] * morphDelta;
    b += morph.color[2] * morphDelta;
    a += morph.color[3] * morphDelta;
    for (let j = 0; j < 8; j++) {
      xy[j] += morph.xy[j] * morphDelta;
    }
    if (morph.aniframe !== 0) {
      aniframe += morph.aniframe * morphDelta;
    } else if (from.anitype === 1 && from.delay > 0) {
      aniframe += delta * from.delay;
    }
  } else if (from.anitype === 1 && from.delay > 0) {
    aniframe += delta * from.delay;
  } else if (from.anitype === 2 && from.delay > 0) {
    aniframe += delta * from.delay;
  } else if (from.anitype === 4 && from.delay > 0) {
    aniframe = Math.min(layer.textures.length - 1, aniframe + delta * from.delay);
  }

  const normA = Math.max(0, Math.min(1, (a / 255) * alphaMul));
  if (normA <= 0.01) return null;

  const texCount = layer.textures.length;
  const texIdx =
    from.anitype === 4
      ? Math.max(0, Math.min(texCount - 1, Math.floor(aniframe)))
      : ((Math.floor(aniframe) % texCount) + texCount) % texCount;
  const texName = layer.textures[texIdx];
  if (!texName) return null;

  // Gravity RO .STR editor origin is (320, 320) at the character's feet
  const baseX = originX + (px - 320) * scale;
  const baseY = originY + (py - 320) * scale;

  // Angle in RO STR: 1024 units = 360 degrees
  const rad = -(angle / (1024 / 360)) * (Math.PI / 180);
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  // Transform the 4 corners: roBrowser corner order [0, 1, 3, 2] -> TL, TR, BL, BR
  const rotCorner = (lx: number, ly: number): [number, number] => [
    baseX + (lx * cos - ly * sin) * scale,
    baseY + (lx * sin + ly * cos) * scale,
  ];

  // RO STR xy layout: x0..x3 = xy[0..3], y0..y3 = xy[4..7]
  // Standard quad corners in STR: 0=TL, 1=TR, 2=BR, 3=BL
  const c0 = rotCorner(xy[0], xy[4]); // TL
  const c1 = rotCorner(xy[1], xy[5]); // TR
  const c2 = rotCorner(xy[3], xy[7]); // BL
  const c3 = rotCorner(xy[2], xy[6]); // BR

  // DirectX D3DBLEND: dstAlpha === 2 (ONE) or dstAlpha === 3 (SRCCOLOR) is additive glow!
  const isAdditive = from.dstAlpha === 2 || from.dstAlpha === 3 || (from.srcAlpha === 5 && from.dstAlpha !== 6);

  const cr = Math.max(0, Math.min(1, (r / 255) * (tint ? tint[0] : 1)));
  const cg = Math.max(0, Math.min(1, (g / 255) * (tint ? tint[1] : 1)));
  const cb = Math.max(0, Math.min(1, (b / 255) * (tint ? tint[2] : 1)));

  return {
    texName,
    corners: [c0[0], c0[1], c1[0], c1[1], c2[0], c2[1], c3[0], c3[1]],
    uvs: [0, 0, 1, 0, 0, 1, 1, 1],
    color: [cr, cg, cb, normA],
    isAdditive,
  };
}

class RoStrWebGlRenderer {
  private canvas: HTMLCanvasElement | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private prog: WebGLProgram | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private vbo: WebGLBuffer | null = null;
  private broken = false;

  private strCache = new Map<string, { status: 'loading' | 'ready' | 'failed'; str: RoStrFile | null }>();
  private texCache = new Map<string, { status: 'loading' | 'ready' | 'failed'; tex: WebGLTexture | null }>();
  private queue: QueuedStrDraw[] = [];

  private quadVerts = new Float32Array(6 * 4); // 6 vertices * (x, y, u, v)

  private ensureGl(): WebGL2RenderingContext | null {
    if (this.broken) return null;
    if (this.gl) return this.gl;
    if (typeof document === 'undefined') return null;

    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 360;
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      depth: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) {
      this.broken = true;
      return null;
    }

    const prog = compileStrProgram(gl);
    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    if (!prog || !vao || !vbo) {
      this.broken = true;
      return null;
    }

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.quadVerts.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 4 * 4, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 4 * 4, 2 * 4);
    gl.bindVertexArray(null);

    this.canvas = canvas;
    this.gl = gl;
    this.prog = prog;
    this.vao = vao;
    this.vbo = vbo;
    return gl;
  }

  public preloadStr(strName: string): void {
    this.getOrLoadStr(strName);
  }

  private getOrLoadStr(strName: string): RoStrFile | null {
    const key = strName.toLowerCase();
    const cached = this.strCache.get(key);
    if (cached) return cached.status === 'ready' ? cached.str : null;

    const rec: { status: 'loading' | 'ready' | 'failed'; str: RoStrFile | null } = {
      status: 'loading',
      str: null,
    };
    this.strCache.set(key, rec);

    const file = key.endsWith('.str') ? key : `${key}.str`;
    fetchRoBinary(`texture/effect/${encodeRoLatin1Path(file)}`)
      .then((buf) => {
        if (!buf) {
          rec.status = 'failed';
          return;
        }
        const parsed = parseRoStr(buf);
        if (!parsed) {
          rec.status = 'failed';
          return;
        }
        rec.str = parsed;
        rec.status = 'ready';
        // Immediately kick off texture downloads for every texture referenced in this .STR!
        for (const layer of parsed.layers) {
          for (const t of layer.textures) {
            this.getOrLoadEffectTexture(t);
          }
        }
      })
      .catch(() => {
        rec.status = 'failed';
      });

    return null;
  }

  private getOrLoadEffectTexture(texName: string): WebGLTexture | null {
    const gl = this.ensureGl();
    if (!gl) return null;

    const key = texName.toLowerCase().replace(/\\/g, '/');
    const cached = this.texCache.get(key);
    if (cached) return cached.status === 'ready' ? cached.tex : null;

    const rec: { status: 'loading' | 'ready' | 'failed'; tex: WebGLTexture | null } = {
      status: 'loading',
      tex: null,
    };
    this.texCache.set(key, rec);

    const rel = key.startsWith('texture/') ? key : `texture/effect/${key}`;
    const url = `${RO_ASSETS_BASE}${encodeRoLatin1Path(rel)}`;

    const upload = (w: number, h: number, data: Uint8Array) => {
      if (!this.gl) return;
      const cleaned = stripEffectMagenta(data, w, h);
      const tex = this.gl.createTexture();
      this.gl.bindTexture(this.gl.TEXTURE_2D, tex);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.CLAMP_TO_EDGE);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
      this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, w, h, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, cleaned);
      rec.tex = tex;
      rec.status = 'ready';
    };

    if (key.endsWith('.tga')) {
      fetchRoBinary(url)
        .then((buf) => {
          if (!buf) {
            rec.status = 'failed';
            return;
          }
          const dec = decodeEffectTga(buf);
          if (!dec) {
            rec.status = 'failed';
            return;
          }
          upload(dec.width, dec.height, dec.data);
        })
        .catch(() => {
          rec.status = 'failed';
        });
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (!this.gl || img.naturalWidth <= 0) {
          rec.status = 'failed';
          return;
        }
        try {
          const c = document.createElement('canvas');
          c.width = img.naturalWidth;
          c.height = img.naturalHeight;
          const cctx = c.getContext('2d');
          if (cctx) {
            cctx.drawImage(img, 0, 0);
            const id = cctx.getImageData(0, 0, c.width, c.height);
            upload(c.width, c.height, new Uint8Array(id.data.buffer));
            return;
          }
        } catch {
          // Fallback to direct upload
        }
        const tex = this.gl.createTexture();
        this.gl.bindTexture(this.gl.TEXTURE_2D, tex);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.CLAMP_TO_EDGE);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
        this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, img);
        rec.tex = tex;
        rec.status = 'ready';
      };
      img.onerror = () => {
        rec.status = 'failed';
      };
      img.src = url;
    }

    return null;
  }

  /**
   * Queues an official RO binary .STR skill animation for the current frame.
   * Returns `true` if the .STR file is loaded and queued (caller can skip fallback),
   * or `false` while streaming so the fallback effect still plays seamlessly.
   */
  public queueEffect(draw: QueuedStrDraw): boolean {
    const str = this.getOrLoadStr(draw.strName);
    if (!str) return false;
    // Check that at least one texture of this .STR is ready
    let anyReady = false;
    for (const layer of str.layers) {
      for (const t of layer.textures) {
        if (this.getOrLoadEffectTexture(t)) {
          anyReady = true;
          break;
        }
      }
      if (anyReady) break;
    }
    if (!anyReady) return false;
    this.queue.push(draw);
    return true;
  }

  /**
   * Flushes all queued .STR effects onto the battle 2D canvas in a single WebGL2 pass!
   */
  public flushToCanvas(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    if (this.queue.length === 0) return;

    const gl = this.ensureGl();
    if (!gl || !this.canvas || !this.prog || !this.vao || !this.vbo) {
      this.queue.length = 0;
      return;
    }

    const cw = Math.max(1, Math.round(w));
    const ch = Math.max(1, Math.round(h));
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }

    gl.viewport(0, 0, cw, ch);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);

    gl.useProgram(this.prog);
    gl.uniform2f(gl.getUniformLocation(this.prog, 'uViewport'), cw, ch);
    gl.uniform1i(gl.getUniformLocation(this.prog, 'uTex'), 0);
    const uColorLoc = gl.getUniformLocation(this.prog, 'uColor');
    const uAddLoc = gl.getUniformLocation(this.prog, 'uAdditive');

    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.activeTexture(gl.TEXTURE0);

    let drewAny = false;

    for (let q = 0; q < this.queue.length; q++) {
      const item = this.queue[q];
      const str = this.getOrLoadStr(item.strName);
      if (!str) continue;

      const t = Math.max(0, Math.min(0.9999, item.progress));
      const frame = t * str.maxKey;
      // Smooth edge fade on the very tail 10% so fast skills never pop off abruptly
      const tailFade = t > 0.88 ? Math.max(0, (1 - t) / 0.12) : 1;
      const alphaMul = (item.alpha ?? 1) * tailFade;

      for (let l = 0; l < str.layers.length; l++) {
        const quad = evaluateStrLayer(
          str.layers[l],
          frame,
          item.x,
          item.y,
          item.scale,
          alphaMul,
          item.tint
        );
        if (!quad) continue;

        const tex = this.getOrLoadEffectTexture(quad.texName);
        if (!tex) continue;

        if (quad.isAdditive) {
          // Premultiplied additive: RGB adds directly, Alpha stays 0 so canvas source-over is true additive!
          gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
        } else {
          // Premultiplied standard alpha blend
          gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        }

        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform4f(uColorLoc, quad.color[0], quad.color[1], quad.color[2], quad.color[3]);
        gl.uniform1f(uAddLoc, quad.isAdditive ? 1.0 : 0.0);

        const c = quad.corners;
        const u = quad.uvs;
        const v = this.quadVerts;
        // Triangle 1: TL(0), TR(1), BL(2)
        v[0] = c[0]; v[1] = c[1]; v[2] = u[0]; v[3] = u[1];
        v[4] = c[2]; v[5] = c[3]; v[6] = u[2]; v[7] = u[3];
        v[8] = c[4]; v[9] = c[5]; v[10] = u[4]; v[11] = u[5];
        // Triangle 2: TR(1), BR(3), BL(2)
        v[12] = c[2]; v[13] = c[3]; v[14] = u[2]; v[15] = u[3];
        v[16] = c[6]; v[17] = c[7]; v[18] = u[6]; v[19] = u[7];
        v[20] = c[4]; v[21] = c[5]; v[22] = u[4]; v[23] = u[5];

        gl.bufferSubData(gl.ARRAY_BUFFER, 0, v);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        drewAny = true;
      }
    }

    gl.bindVertexArray(null);
    this.queue.length = 0;

    if (drewAny) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(this.canvas, 0, 0, cw, ch, 0, 0, w, h);
      ctx.restore();
    }
  }
}

const singletonStrRenderer = new RoStrWebGlRenderer();

/**
 * Queues a real official Gravity RO binary .STR skill animation to render this frame.
 * Returns true if ready and queued; false if still streaming (caller uses fallback).
 */
export function queueRoBinaryStrEffect(draw: QueuedStrDraw): boolean {
  return singletonStrRenderer.queueEffect(draw);
}

/**
 * Composites all queued binary .STR skill effects onto the battle canvas.
 */
export function flushRoBinaryStrEffects(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  singletonStrRenderer.flushToCanvas(ctx, w, h);
}

/**
 * Preloads the most common classic RO .STR skill animations in the background.
 */
export function preloadCommonRoStrEffects(): void {
  const core = [
    'stormgust',
    'lord',
    'meteor1',
    'thunderstorm',
    'firepillar',
    'firepillarbomb',
    'firewall',
    'freeze',
    'stonecurse',
    'holy_cross',
    'bowling',
    'pierce',
    'brandish',
    'twohand',
    'provoke',
    'sonicblow',
    'venomdust',
    'angelus',
    'kyrie',
    'magnificat',
    'gloria',
    'sanctuary',
    'lexaeterna',
    'adrenaline',
    'weaponperfection',
    'maximizepower',
    'cartrevolution',
    'loud',
    'concentration',
    'claymore',
    'fire',
    'lightning',
    'cross',
    'angel',
  ];
  for (const name of core) {
    singletonStrRenderer.preloadStr(name);
  }
}
