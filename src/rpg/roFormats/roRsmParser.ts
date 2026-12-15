// ============================================================================
// Ragnarok Online Binary .RSM (Resource Model) Parser (GRSM v1.1 .. v1.5)
// Decodes Gravity RO 3D map props (trees, stone ruins, houses, bridges,
// torches, dungeon pillars, statues) into flat triangle buffers grouped by
// texture index in the model's centered RO coordinate space.
// ============================================================================

import { RoBinaryReader } from './roBinary';

export interface RoRsmTextureBatch {
  textureIndex: number;
  /** Interleaved float data: [x, y, z, nx, ny, nz, u, v] per vertex (8 floats / vertex). */
  vertices: Float32Array;
  vertexCount: number;
}

export interface RoRsmModel {
  version: number;
  alpha: number;
  shadeType: number;
  textures: string[];
  batches: RoRsmTextureBatch[];
  boxMin: [number, number, number];
  boxMax: [number, number, number];
}

interface RawRsmNode {
  name: string;
  parentName: string;
  texIds: number[];
  mat3: Float32Array; // 9 floats (3x3 row/col transform)
  offset: [number, number, number];
  pos: [number, number, number];
  rotAngle: number;
  rotAxis: [number, number, number];
  scale: [number, number, number];
  vertices: Float32Array; // 3 * vCount
  tverts: Float32Array; // 2 * tvCount (u, v)
  faces: {
    v: [number, number, number];
    tv: [number, number, number];
    texLocalId: number;
    twoSide: number;
  }[];
  isMain: boolean;
}

// Minimal column-major 4x4 matrix helpers for RSM hierarchy transforms
function mat4Identity(): Float32Array {
  const m = new Float32Array(16);
  m[0] = 1;
  m[5] = 1;
  m[10] = 1;
  m[15] = 1;
  return m;
}

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
  const o = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      o[col * 4 + row] =
        a[0 * 4 + row] * b[col * 4 + 0] +
        a[1 * 4 + row] * b[col * 4 + 1] +
        a[2 * 4 + row] * b[col * 4 + 2] +
        a[3 * 4 + row] * b[col * 4 + 3];
    }
  }
  return o;
}

function mat4Translate(x: number, y: number, z: number): Float32Array {
  const m = mat4Identity();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}

function mat4Scale(x: number, y: number, z: number): Float32Array {
  const m = mat4Identity();
  m[0] = x;
  m[5] = y;
  m[10] = z;
  return m;
}

function mat4RotateAxis(angle: number, ax: number, ay: number, az: number): Float32Array {
  const len = Math.hypot(ax, ay, az);
  if (len < 1e-6 || Math.abs(angle) < 1e-6) return mat4Identity();
  const x = ax / len;
  const y = ay / len;
  const z = az / len;
  const s = Math.sin(angle);
  const c = Math.cos(angle);
  const t = 1 - c;
  const m = mat4Identity();
  m[0] = x * x * t + c;
  m[1] = y * x * t + z * s;
  m[2] = z * x * t - y * s;
  m[4] = x * y * t - z * s;
  m[5] = y * y * t + c;
  m[6] = z * y * t + x * s;
  m[8] = x * z * t + y * s;
  m[9] = y * z * t - x * s;
  m[10] = z * z * t + c;
  return m;
}

function mat4FromMat3(m3: Float32Array): Float32Array {
  const m = mat4Identity();
  m[0] = m3[0];
  m[1] = m3[1];
  m[2] = m3[2];
  m[4] = m3[3];
  m[5] = m3[4];
  m[6] = m3[5];
  m[8] = m3[6];
  m[9] = m3[7];
  m[10] = m3[8];
  return m;
}

function transformPoint(m: Float32Array, x: number, y: number, z: number): [number, number, number] {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
  ];
}

export function parseRoRsm(buffer: ArrayBuffer): RoRsmModel | null {
  const r = new RoBinaryReader(buffer);
  if (r.length < 32) return null;

  const header = r.readAscii(4);
  if (header !== 'GRSM') return null;

  const major = r.readUInt8();
  const minor = r.readUInt8();
  const version = major + minor / 10;

  // Currently support classic GRSM v1.1 .. v1.5 (all classic RO & Episode 11 maps)
  if (major !== 1) return null;

  r.skip(4); // animLen
  const shadeType = r.readInt32();
  const alpha = version >= 1.4 ? r.readUInt8() / 255 : 1.0;
  r.skip(16); // reserved

  // Textures
  const texCount = r.readInt32();
  if (texCount < 0 || texCount > 512) return null;
  const textures: string[] = new Array(texCount);
  for (let i = 0; i < texCount; i++) {
    textures[i] = r.readLatin1(40);
  }

  const mainNodeName = r.readLatin1(40);
  const nodeCount = r.readInt32();
  if (nodeCount <= 0 || nodeCount > 128) return null;

  const nodes: RawRsmNode[] = [];
  const nodeMap = new Map<string, RawRsmNode>();

  for (let n = 0; n < nodeCount; n++) {
    if (r.remaining < 84) break;
    const name = r.readLatin1(40);
    const parentName = r.readLatin1(40);

    const localTexCount = r.readInt32();
    const texIds: number[] = [];
    for (let i = 0; i < localTexCount; i++) {
      texIds.push(r.readInt32());
    }

    const mat3 = new Float32Array(9);
    for (let i = 0; i < 9; i++) mat3[i] = r.readFloat32();

    const offset: [number, number, number] = [r.readFloat32(), r.readFloat32(), r.readFloat32()];
    const pos: [number, number, number] = [r.readFloat32(), r.readFloat32(), r.readFloat32()];
    const rotAngle = r.readFloat32();
    const rotAxis: [number, number, number] = [r.readFloat32(), r.readFloat32(), r.readFloat32()];
    const scale: [number, number, number] = [r.readFloat32(), r.readFloat32(), r.readFloat32()];

    const vertCount = r.readInt32();
    const vertices = new Float32Array(vertCount * 3);
    for (let i = 0; i < vertCount * 3; i++) {
      vertices[i] = r.readFloat32();
    }

    const tvertCount = r.readInt32();
    const tverts = new Float32Array(tvertCount * 2);
    for (let i = 0; i < tvertCount; i++) {
      if (version >= 1.2) {
        r.skip(4); // color
      }
      tverts[i * 2 + 0] = r.readFloat32();
      tverts[i * 2 + 1] = r.readFloat32();
    }

    const faceCount = r.readInt32();
    const faces: RawRsmNode['faces'] = [];
    for (let i = 0; i < faceCount; i++) {
      const v0 = r.readUInt16();
      const v1 = r.readUInt16();
      const v2 = r.readUInt16();
      const tv0 = r.readUInt16();
      const tv1 = r.readUInt16();
      const tv2 = r.readUInt16();
      const texLocalId = r.readUInt16();
      r.skip(2); // padding
      const twoSide = r.readInt32();
      if (version >= 1.2) {
        r.skip(4); // smoothGroup
      }
      faces.push({ v: [v0, v1, v2], tv: [tv0, tv1, tv2], texLocalId, twoSide });
    }

    // Position keyframes (v1.5+)
    if (version >= 1.5 && r.remaining >= 4) {
      const posKeyCount = r.readInt32();
      r.skip(posKeyCount * 16);
    }

    // Rotation keyframes
    let firstRotQuat: [number, number, number, number] | null = null;
    if (r.remaining >= 4) {
      const rotKeyCount = r.readInt32();
      for (let k = 0; k < rotKeyCount; k++) {
        r.skip(4); // frame
        const qx = r.readFloat32();
        const qy = r.readFloat32();
        const qz = r.readFloat32();
        const qw = r.readFloat32();
        if (k === 0) firstRotQuat = [qx, qy, qz, qw];
      }
    }

    const node: RawRsmNode = {
      name,
      parentName,
      texIds,
      mat3,
      offset,
      pos,
      rotAngle: firstRotQuat ? 0 : rotAngle,
      rotAxis,
      scale,
      vertices,
      tverts,
      faces,
      isMain: name === mainNodeName || (n === 0 && !mainNodeName),
    };
    nodes.push(node);
    nodeMap.set(name, node);
  }

  // Compute node hierarchy transforms matching roBrowser Model.js
  const isSingleNode = nodes.length === 1;
  const nodeMatrixCache = new Map<string, Float32Array>();

  const getNodeHierarchyMatrix = (node: RawRsmNode, depth = 0): Float32Array => {
    const cached = nodeMatrixCache.get(node.name);
    if (cached) return cached;
    if (depth > 16) return mat4Identity();

    let local = mat4Identity();
    if (!node.isMain) {
      local = mat4Multiply(local, mat4Translate(node.pos[0], node.pos[1], node.pos[2]));
    }
    if (Math.abs(node.rotAngle) > 1e-5) {
      local = mat4Multiply(local, mat4RotateAxis(node.rotAngle, node.rotAxis[0], node.rotAxis[1], node.rotAxis[2]));
    }
    local = mat4Multiply(local, mat4Scale(node.scale[0], node.scale[1], node.scale[2]));

    let world = local;
    if (node.parentName && node.parentName !== node.name) {
      const parent = nodeMap.get(node.parentName);
      if (parent) {
        world = mat4Multiply(getNodeHierarchyMatrix(parent, depth + 1), local);
      }
    }
    nodeMatrixCache.set(node.name, world);
    return world;
  };

  // First pass: transform all vertices into model space & compute bounding box for RO centering!
  const boxMin: [number, number, number] = [Infinity, Infinity, Infinity];
  const boxMax: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  const transformedNodes: { node: RawRsmNode; verts: Float32Array }[] = [];

  for (const node of nodes) {
    const hier = getNodeHierarchyMatrix(node);
    const meshMat = mat4Multiply(
      mat4Multiply(hier, isSingleNode ? mat4Identity() : mat4Translate(node.offset[0], node.offset[1], node.offset[2])),
      mat4FromMat3(node.mat3)
    );
    const vCount = node.vertices.length / 3;
    const outVerts = new Float32Array(node.vertices.length);

    for (let i = 0; i < vCount; i++) {
      const [tx, ty, tz] = transformPoint(
        meshMat,
        node.vertices[i * 3 + 0],
        node.vertices[i * 3 + 1],
        node.vertices[i * 3 + 2]
      );
      outVerts[i * 3 + 0] = tx;
      outVerts[i * 3 + 1] = ty;
      outVerts[i * 3 + 2] = tz;
      if (tx < boxMin[0]) boxMin[0] = tx;
      if (ty < boxMin[1]) boxMin[1] = ty;
      if (tz < boxMin[2]) boxMin[2] = tz;
      if (tx > boxMax[0]) boxMax[0] = tx;
      if (ty > boxMax[1]) boxMax[1] = ty;
      if (tz > boxMax[2]) boxMax[2] = tz;
    }
    transformedNodes.push({ node, verts: outVerts });
  }

  if (!Number.isFinite(boxMin[0])) return null;

  // Classic Gravity RO RSM pivot centering: X/Z centered on bbox, Y anchored at boxMax[1] (bottom in Y-down RO space!)
  const cx = (boxMin[0] + boxMax[0]) * 0.5;
  const cy = boxMax[1];
  const cz = (boxMin[2] + boxMax[2]) * 0.5;

  // Second pass: group triangles by global textureIndex with flat face normals
  const perTex = new Map<number, number[]>();

  for (const { node, verts } of transformedNodes) {
    const tvCount = node.tverts.length / 2;
    const vCount = verts.length / 3;
    for (const f of node.faces) {
      const [i0, i1, i2] = f.v;
      if (i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;

      const x0 = verts[i0 * 3 + 0] - cx;
      const y0 = verts[i0 * 3 + 1] - cy;
      const z0 = verts[i0 * 3 + 2] - cz;

      const x1 = verts[i1 * 3 + 0] - cx;
      const y1 = verts[i1 * 3 + 1] - cy;
      const z1 = verts[i1 * 3 + 2] - cz;

      const x2 = verts[i2 * 3 + 0] - cx;
      const y2 = verts[i2 * 3 + 1] - cy;
      const z2 = verts[i2 * 3 + 2] - cz;

      // Face normal in RO space
      const e1x = x1 - x0;
      const e1y = y1 - y0;
      const e1z = z1 - z0;
      const e2x = x2 - x0;
      const e2y = y2 - y0;
      const e2z = z2 - z0;
      let nx = e1y * e2z - e1z * e2y;
      let ny = e1z * e2x - e1x * e2z;
      let nz = e1x * e2y - e1y * e2x;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      nx /= nLen;
      ny /= nLen;
      nz /= nLen;

      const [t0, t1, t2] = f.tv;
      const u0 = t0 < tvCount ? node.tverts[t0 * 2 + 0] : 0;
      const v0 = t0 < tvCount ? node.tverts[t0 * 2 + 1] : 0;
      const u1 = t1 < tvCount ? node.tverts[t1 * 2 + 0] : 0;
      const v1 = t1 < tvCount ? node.tverts[t1 * 2 + 1] : 0;
      const u2 = t2 < tvCount ? node.tverts[t2 * 2 + 0] : 0;
      const v2 = t2 < tvCount ? node.tverts[t2 * 2 + 1] : 0;

      const globalTexIdx = node.texIds[f.texLocalId] ?? 0;
      let list = perTex.get(globalTexIdx);
      if (!list) {
        list = [];
        perTex.set(globalTexIdx, list);
      }

      list.push(
        x0, y0, z0, nx, ny, nz, u0, v0,
        x1, y1, z1, nx, ny, nz, u1, v1,
        x2, y2, z2, nx, ny, nz, u2, v2
      );
    }
  }

  const batches: RoRsmTextureBatch[] = [];
  for (const [textureIndex, arr] of perTex.entries()) {
    if (arr.length === 0) continue;
    batches.push({
      textureIndex,
      vertices: new Float32Array(arr),
      vertexCount: arr.length / 8,
    });
  }

  return {
    version,
    alpha,
    shadeType,
    textures,
    batches,
    boxMin: [boxMin[0] - cx, boxMin[1] - cy, boxMin[2] - cz],
    boxMax: [boxMax[0] - cx, boxMax[1] - cy, boxMax[2] - cz],
  };
}
