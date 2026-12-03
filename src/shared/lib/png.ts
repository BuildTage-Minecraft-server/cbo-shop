const SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const HEADER_END = 24;

export type ImageSize = { width: number; height: number };

export function readPngSize(bytes: Uint8Array): ImageSize | null {
  if (bytes.length < HEADER_END) return null;
  if (SIGNATURE.some((value, index) => bytes[index] !== value)) return null;

  const chunkType = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]);
  if (chunkType !== "IHDR") return null;

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}
