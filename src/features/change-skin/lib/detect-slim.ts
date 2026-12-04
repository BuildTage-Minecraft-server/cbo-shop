import type { SkinModel } from "@/shared/lib/skin";

type Area = readonly [x: number, y: number, width: number, height: number];

const SLIM_AREAS: readonly Area[] = [
  [50, 16, 2, 4],
  [54, 20, 2, 12],
  [42, 48, 2, 4],
  [46, 52, 2, 12],
];

function isTransparent(context: CanvasRenderingContext2D, unit: number, [x, y, width, height]: Area): boolean {
  const { data } = context.getImageData(x * unit, y * unit, width * unit, height * unit);
  for (let index = 3; index < data.length; index += 4) {
    if (data[index] !== 0) return false;
  }
  return true;
}

export function detectSkinModel(image: HTMLImageElement): SkinModel {
  if (image.naturalWidth !== image.naturalHeight) return "classic";

  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return "classic";

  context.drawImage(image, 0, 0);
  const unit = image.naturalWidth / 64;
  return SLIM_AREAS.every((area) => isTransparent(context, unit, area)) ? "slim" : "classic";
}
