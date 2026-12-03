import type { SkinModel } from "@/shared/lib/skin";

export type Side = "front" | "back";

type Rect = readonly [x: number, y: number, width: number, height: number];

type Part = {
  target: Rect;
  base: Rect;
  outer?: Rect;
  mirror: boolean;
};

const PIXEL = 8;
const TEXTURE_SIZE = 64;
const HEAD_COLOR = "#46294f";
const BODY_COLOR = "#2e1b38";

export const CANVAS_WIDTH = 16 * PIXEL;
export const CANVAS_HEIGHT = 32 * PIXEL;

function buildParts(side: Side, model: SkinModel, legacy: boolean): Part[] {
  const front = side === "front";
  const arm = model === "slim" ? 3 : 4;

  const rightArm: Rect = front ? [44, 20, arm, 12] : [48 + arm, 20, arm, 12];
  const rightSleeve: Rect = front ? [44, 36, arm, 12] : [48 + arm, 36, arm, 12];
  const leftArm: Rect = front ? [36, 52, arm, 12] : [40 + arm, 52, arm, 12];
  const leftSleeve: Rect = front ? [52, 52, arm, 12] : [56 + arm, 52, arm, 12];

  const rightLeg: Rect = front ? [4, 20, 4, 12] : [12, 20, 4, 12];
  const rightPants: Rect = front ? [4, 36, 4, 12] : [12, 36, 4, 12];
  const leftLeg: Rect = front ? [20, 52, 4, 12] : [28, 52, 4, 12];
  const leftPants: Rect = front ? [4, 52, 4, 12] : [12, 52, 4, 12];

  const playerRightArm = { base: rightArm, outer: legacy ? undefined : rightSleeve, mirror: false };
  const playerLeftArm = legacy
    ? { base: rightArm, outer: undefined, mirror: true }
    : { base: leftArm, outer: leftSleeve, mirror: false };
  const playerRightLeg = { base: rightLeg, outer: legacy ? undefined : rightPants, mirror: false };
  const playerLeftLeg = legacy
    ? { base: rightLeg, outer: undefined, mirror: true }
    : { base: leftLeg, outer: leftPants, mirror: false };

  const jacket: Rect = front ? [20, 36, 8, 12] : [32, 36, 8, 12];

  return [
    { ...(front ? playerRightLeg : playerLeftLeg), target: [4, 20, 4, 12] },
    { ...(front ? playerLeftLeg : playerRightLeg), target: [8, 20, 4, 12] },
    {
      target: [4, 8, 8, 12],
      base: front ? [20, 20, 8, 12] : [32, 20, 8, 12],
      outer: legacy ? undefined : jacket,
      mirror: false,
    },
    { ...(front ? playerRightArm : playerLeftArm), target: [4 - arm, 8, arm, 12] },
    { ...(front ? playerLeftArm : playerRightArm), target: [12, 8, arm, 12] },
    {
      target: [4, 0, 8, 8],
      base: front ? [8, 8, 8, 8] : [24, 8, 8, 8],
      outer: front ? [40, 8, 8, 8] : [56, 8, 8, 8],
      mirror: false,
    },
  ];
}

function paint(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  unit: number,
  source: Rect,
  target: Rect,
  mirror: boolean,
): void {
  const [sx, sy, sw, sh] = source;
  const [tx, ty, tw, th] = target;

  context.save();
  if (mirror) {
    context.translate((tx + tw) * PIXEL, 0);
    context.scale(-1, 1);
    context.drawImage(image, sx * unit, sy * unit, sw * unit, sh * unit, 0, ty * PIXEL, tw * PIXEL, th * PIXEL);
  } else {
    context.drawImage(image, sx * unit, sy * unit, sw * unit, sh * unit, tx * PIXEL, ty * PIXEL, tw * PIXEL, th * PIXEL);
  }
  context.restore();
}

export function drawSkin(canvas: HTMLCanvasElement, image: HTMLImageElement | null, model: SkinModel, side: Side): void {
  const context = canvas.getContext("2d");
  if (!context) return;

  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  context.imageSmoothingEnabled = false;

  const legacy = image !== null && image.height * 2 === image.width;
  const parts = buildParts(side, model, legacy);

  if (!image) {
    for (const { target } of parts) {
      const [x, y, width, height] = target;
      context.fillStyle = y === 0 ? HEAD_COLOR : BODY_COLOR;
      context.fillRect(x * PIXEL, y * PIXEL, width * PIXEL, height * PIXEL);
    }
    return;
  }

  const unit = image.width / TEXTURE_SIZE;
  for (const part of parts) {
    paint(context, image, unit, part.base, part.target, part.mirror);
  }
  for (const part of parts) {
    if (part.outer) paint(context, image, unit, part.outer, part.target, part.mirror);
  }
}
