// ============================================================================
// Ragnarok Online Binary .RSW (Resource World) Parser (GRSW v1.2 .. v2.5)
// Extracts official Gravity RO map lighting, water plane animation parameters,
// and 3D .RSM model placements (trees, ruins, torches, buildings, statues).
// ============================================================================

import { RoBinaryReader } from './roBinary';

export interface RoRswWater {
  level: number;
  type: number;
  waveHeight: number;
  waveSpeed: number;
  wavePitch: number;
  animSpeed: number;
}

export interface RoRswLight {
  longitude: number;
  latitude: number;
  diffuse: [number, number, number];
  ambient: [number, number, number];
  opacity: number;
}

export interface RoRswModelPlacement {
  filename: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
}

export interface RoRswFile {
  version: number;
  gndFile: string;
  gatFile: string;
  water: RoRswWater;
  light: RoRswLight;
  models: RoRswModelPlacement[];
}

export function parseRoRsw(buffer: ArrayBuffer): RoRswFile | null {
  const r = new RoBinaryReader(buffer);
  if (r.length < 100) return null;

  const header = r.readAscii(4);
  if (header !== 'GRSW') return null;

  const major = r.readUInt8();
  const minor = r.readUInt8();
  const version = major + minor / 10;

  if (version >= 2.5) {
    // Some modern clients add build number (4 bytes) + unknown byte
    r.skip(4);
  }

  r.skip(40); // iniFile
  const gndFile = r.readLatin1(40);
  const gatFile = version >= 1.4 ? r.readLatin1(40) : '';
  if (version >= 1.4) {
    r.skip(40); // srcFile
  }

  const water: RoRswWater = {
    level: 10000, // default well below terrain if absent
    type: 0,
    waveHeight: 1.0,
    waveSpeed: 2.0,
    wavePitch: 50.0,
    animSpeed: 3,
  };

  if (version >= 1.3 && version < 2.6) {
    water.level = r.readFloat32();
    if (version >= 1.8) {
      water.type = r.readInt32();
      water.waveHeight = r.readFloat32();
      water.waveSpeed = r.readFloat32();
      water.wavePitch = r.readFloat32();
      if (version >= 1.9) {
        water.animSpeed = r.readInt32();
      }
    }
  }

  const light: RoRswLight = {
    longitude: 45,
    latitude: 45,
    diffuse: [1.0, 1.0, 1.0],
    ambient: [0.35, 0.35, 0.35],
    opacity: 0.5,
  };

  if (version >= 1.5) {
    light.longitude = r.readInt32();
    light.latitude = r.readInt32();
    light.diffuse = [r.readFloat32(), r.readFloat32(), r.readFloat32()];
    light.ambient = [r.readFloat32(), r.readFloat32(), r.readFloat32()];
    if (version >= 1.7) {
      light.opacity = r.readFloat32();
    }
  }

  // Ground bounding box (v1.6+)
  if (version >= 1.6) {
    r.skip(16);
  }

  const models: RoRswModelPlacement[] = [];
  if (r.remaining >= 4) {
    const objCount = r.readInt32();
    const safeCount = Math.min(objCount, 20000);
    for (let i = 0; i < safeCount; i++) {
      if (r.remaining < 4) break;
      const type = r.readInt32();
      if (type === 1) {
        // 3D Model (.rsm)
        if (version >= 1.3) {
          r.skip(40 + 4 + 4 + 4); // name, animType, animSpeed, blockType
        }
        const filename = r.readLatin1(80);
        r.skip(80); // nodeName
        const position: [number, number, number] = [r.readFloat32(), r.readFloat32(), r.readFloat32()];
        const rotation: [number, number, number] = [r.readFloat32(), r.readFloat32(), r.readFloat32()];
        const scale: [number, number, number] = [r.readFloat32(), r.readFloat32(), r.readFloat32()];
        if (filename) {
          models.push({ filename, position, rotation, scale });
        }
      } else if (type === 2) {
        // Point Light: name(80) + pos(12) + color(12) + range(4)
        r.skip(80 + 12 + 12 + 4);
      } else if (type === 3) {
        // Ambient Sound: name(80) + wave(80) + pos(12) + vol(4) + width(4) + height(4) + range(4) + cycle(4 if v2.0+)
        r.skip(80 + 80 + 12 + 4 + 4 + 4 + 4 + (version >= 2.0 ? 4 : 0));
      } else if (type === 4) {
        // Effect: name(80) + pos(12) + id(4) + delay(4) + param(16)
        r.skip(80 + 12 + 4 + 4 + 16);
      } else {
        break;
      }
    }
  }

  return {
    version,
    gndFile,
    gatFile,
    water,
    light,
    models,
  };
}
