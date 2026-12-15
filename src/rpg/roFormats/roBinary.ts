// ============================================================================
// Ragnarok Online Binary Asset Transport & EUC-KR Path Encoding
// Matches roBrowser's exact remote-client URL format (Latin-1 percent-encoded
// EUC-KR paths against assets.roclassicidle.com.br/data/).
// ============================================================================

export const RO_ASSETS_BASE = 'https://assets.roclassicidle.com.br/data/';

/**
 * Encodes an array of EUC-KR bytes into roBrowser's UTF-8-of-Latin1 URL segment.
 * Example: [0xb3, 0xb2] (남) -> "%C2%B3%C2%B2"
 */
export function encodeEucKrBytes(bytes: readonly number[]): string {
  let latin1 = '';
  for (let i = 0; i < bytes.length; i++) {
    latin1 += String.fromCharCode(bytes[i]);
  }
  return encodeURIComponent(latin1);
}

/**
 * Encodes a raw Latin-1 path string extracted directly from a RO binary file
 * (.gnd texture path, .rsw model path, .rsm texture path) into a clean URL path.
 */
export function encodeRoLatin1Path(rawPath: string): string {
  const normalized = rawPath.replace(/\\/g, '/').replace(/^\/+/, '');
  return normalized
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

/**
 * Lightweight binary cursor over ArrayBuffer (little-endian, matching RO GRF formats).
 */
export class RoBinaryReader {
  public readonly view: DataView;
  public readonly bytes: Uint8Array;
  public offset = 0;

  constructor(buffer: ArrayBuffer) {
    this.view = new DataView(buffer);
    this.bytes = new Uint8Array(buffer);
  }

  public get length(): number {
    return this.bytes.byteLength;
  }

  public get remaining(): number {
    return this.bytes.byteLength - this.offset;
  }

  public skip(n: number): void {
    this.offset += n;
  }

  public seek(pos: number): void {
    this.offset = pos;
  }

  public readUInt8(): number {
    return this.bytes[this.offset++];
  }

  public readInt8(): number {
    const v = this.view.getInt8(this.offset);
    this.offset += 1;
    return v;
  }

  public readUInt16(): number {
    const v = this.view.getUint16(this.offset, true);
    this.offset += 2;
    return v;
  }

  public readInt16(): number {
    const v = this.view.getInt16(this.offset, true);
    this.offset += 2;
    return v;
  }

  public readUInt32(): number {
    const v = this.view.getUint32(this.offset, true);
    this.offset += 4;
    return v;
  }

  public readInt32(): number {
    const v = this.view.getInt32(this.offset, true);
    this.offset += 4;
    return v;
  }

  public readFloat32(): number {
    const v = this.view.getFloat32(this.offset, true);
    this.offset += 4;
    return v;
  }

  public readBytes(len: number): Uint8Array {
    const slice = this.bytes.subarray(this.offset, this.offset + len);
    this.offset += len;
    return slice;
  }

  public readAscii(len: number): string {
    let out = '';
    const end = Math.min(this.bytes.length, this.offset + len);
    for (let i = this.offset; i < end; i++) {
      const c = this.bytes[i];
      if (c === 0) break;
      out += String.fromCharCode(c);
    }
    this.offset += len;
    return out;
  }

  /**
   * Reads a null-terminated Latin-1 string preserving raw EUC-KR bytes 0x80..0xFF
   * so encodeRoLatin1Path() produces the exact roBrowser URL.
   */
  public readLatin1(len: number): string {
    let out = '';
    const end = Math.min(this.bytes.length, this.offset + len);
    for (let i = this.offset; i < end; i++) {
      const c = this.bytes[i];
      if (c === 0) break;
      out += String.fromCharCode(c);
    }
    this.offset += len;
    return out;
  }
}

// Shared fetch deduplication & failure memory so missing files never spam requests
const binaryCache = new Map<string, Promise<ArrayBuffer | null>>();

export function fetchRoBinary(relativePath: string): Promise<ArrayBuffer | null> {
  const existing = binaryCache.get(relativePath);
  if (existing) return existing;

  const url = relativePath.startsWith('http') ? relativePath : `${RO_ASSETS_BASE}${relativePath}`;
  const promise = fetch(url, { mode: 'cors', credentials: 'omit' })
    .then((res) => {
      if (!res.ok) return null;
      return res.arrayBuffer();
    })
    .catch(() => null);

  binaryCache.set(relativePath, promise);
  return promise;
}
