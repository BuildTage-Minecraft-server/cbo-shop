export type SkinModel = "classic" | "slim";

export const SKIN_MAX_BYTES = 128 * 1024;

export function isSkinSize(width: number, height: number): boolean {
  return width === 64 && (height === 64 || height === 32);
}
