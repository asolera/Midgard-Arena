// ============================================================================
// Ragnarok Online Binary .GND (Ground) Parser (GRGN v1.5 .. v1.7)
// Parses official Gravity RO 3D terrain geometry:
//   - Grid dimensions (width x height, zoom=10)
//   - Texture path table (data/texture/...)
//   - 8x8 baked lightmap cells (shadow intensity + RGB baked glow)
//   - Tile surfaces (UVs, textureId, lightmapId, BGRA vertex tint)
//   - Tile cubes (4 corner heights + top / north-cliff / east-cliff surfaces)
// ============================================================================

import { RoBinaryReader } from './roBinary';

export interface RoGndSurface {
  u1: number;
  u2: number;
  u3: number;
  u4: number;
  v1: number;
  v2: number;
  v3: number;
  v4: number;
  textureId: number;
  lightmapId: number;
  color: [number, number, number, number]; // R, G, B, A (0..255)
}

export interface RoGndFile {
  version: number;
  width: number;
  height: number;
  zoom: number;
  textures: string[];
  lightmapCount: number;
  lightmapCellW: number;
  lightmapCellH: number;
  /** Raw lightmap byte buffer: each lightmap is cellW*cellH shadow bytes + cellW*cellH*3 RGB bytes. */
  lightmapData: Uint8Array;
  surfaces: RoGndSurface[];
  /** Packed Float32Array of length width*height*4: [h1, h2, h3, h4] per tile. */
  tileHeights: Float32Array;
  /** Packed Int32Array of length width*height*3: [topSurface, frontSurface, rightSurface] per tile. */
  tileSurfaces: Int32Array;
}

export function parseRoGnd(buffer: ArrayBuffer): RoGndFile | null {
  const r = new RoBinaryReader(buffer);
  if (r.length < 26) return null;

  const header = r.readAscii(4);
  if (header !== 'GRGN') return null;

  const major = r.readUInt8();
  const minor = r.readUInt8();
  const version = major + minor / 10;

  const width = r.readUInt32();
  const height = r.readUInt32();
  const zoom = r.readFloat32();
  const texCount = r.readUInt32();
  const texNameLen = r.readUInt32();

  if (width <= 0 || height <= 0 || width > 1024 || height > 1024) return null;

  // 1. Texture table
  const textures: string[] = new Array(texCount);
  for (let i = 0; i < texCount; i++) {
    textures[i] = r.readLatin1(texNameLen);
  }

  // 2. Lightmaps
  const lightmapCount = r.readUInt32();
  const lightmapCellW = r.readUInt32();
  const lightmapCellH = r.readUInt32();
  const lightmapCells = r.readUInt32(); // usually 1
  const perLmBytes = lightmapCellW * lightmapCellH * lightmapCells * 4;
  const totalLmBytes = lightmapCount * perLmBytes;
  const lightmapData = new Uint8Array(r.readBytes(totalLmBytes));

  // 3. Tile surfaces
  const surfaceCount = r.readUInt32();
  const surfaces: RoGndSurface[] = new Array(surfaceCount);
  for (let i = 0; i < surfaceCount; i++) {
    const u1 = r.readFloat32();
    const u2 = r.readFloat32();
    const u3 = r.readFloat32();
    const u4 = r.readFloat32();
    const v1 = r.readFloat32();
    const v2 = r.readFloat32();
    const v3 = r.readFloat32();
    const v4 = r.readFloat32();
    const textureId = r.readInt16();
    const lightmapId = r.readUInt16();
    const b = r.readUInt8();
    const g = r.readUInt8();
    const red = r.readUInt8();
    const a = r.readUInt8();
    surfaces[i] = {
      u1,
      u2,
      u3,
      u4,
      v1,
      v2,
      v3,
      v4,
      textureId,
      lightmapId,
      color: [red, g, b, a],
    };
  }

  // 4. Tile cubes (width * height)
  const tileCount = width * height;
  const tileHeights = new Float32Array(tileCount * 4);
  const tileSurfaces = new Int32Array(tileCount * 3);

  for (let i = 0; i < tileCount; i++) {
    tileHeights[i * 4 + 0] = r.readFloat32(); // SW (x, y)
    tileHeights[i * 4 + 1] = r.readFloat32(); // SE (x+1, y)
    tileHeights[i * 4 + 2] = r.readFloat32(); // NW (x, y+1)
    tileHeights[i * 4 + 3] = r.readFloat32(); // NE (x+1, y+1)
    if (version >= 1.7) {
      tileSurfaces[i * 3 + 0] = r.readInt32(); // top
      tileSurfaces[i * 3 + 1] = r.readInt32(); // front (north)
      tileSurfaces[i * 3 + 2] = r.readInt32(); // right (east)
    } else {
      tileSurfaces[i * 3 + 0] = r.readInt16();
      tileSurfaces[i * 3 + 1] = r.readInt16();
      tileSurfaces[i * 3 + 2] = r.readInt16();
      r.skip(2);
    }
  }

  return {
    version,
    width,
    height,
    zoom,
    textures,
    lightmapCount,
    lightmapCellW,
    lightmapCellH,
    lightmapData,
    surfaces,
    tileHeights,
    tileSurfaces,
  };
}
