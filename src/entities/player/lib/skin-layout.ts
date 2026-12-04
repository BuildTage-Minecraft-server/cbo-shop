import type { SkinModel } from "@/shared/lib/skin";

type Face = "front" | "back" | "right" | "left";

type Rect = readonly [x: number, y: number, width: number, height: number];
type Origin = readonly [u: number, v: number];

type Part = {
  x: number;
  y: number;
  width: number;
  height: number;
  depth: number;
  base: Origin;
  outer: Origin | null;
  grow: number;
  mirror: boolean;
  placeholder: string;
};

type Projection = {
  originX: number;
  originY: number;
  scale: number;
  sin: number;
  cos: number;
};

const TEXTURE_SIZE = 64;
const MODEL_HEIGHT = 32;
const HEAD_COLOR = "#46294f";
const BODY_COLOR = "#2e1b38";

export const VIEW_WIDTH = 20;
export const VIEW_HEIGHT = 36;
export const DEFAULT_ANGLE = 0.5;

const FACES: ReadonlyArray<{
  face: Face;
  normal: readonly [x: number, z: number];
  from: readonly [x: number, z: number];
  to: readonly [x: number, z: number];
  shade: number;
}> = [
  { face: "front", normal: [0, 1], from: [-1, 1], to: [1, 1], shade: 1 },
  { face: "back", normal: [0, -1], from: [1, -1], to: [-1, -1], shade: 0.8 },
  { face: "right", normal: [-1, 0], from: [-1, -1], to: [-1, 1], shade: 0.9 },
  { face: "left", normal: [1, 0], from: [1, 1], to: [1, -1], shade: 0.72 },
];

const MIRRORED: Record<Face, Face> = { front: "front", back: "back", right: "left", left: "right" };

function buildParts(model: SkinModel, legacy: boolean): Part[] {
  const arm = model === "slim" ? 3 : 4;
  const armOffset = 4 + arm / 2;
  const outer = (origin: Origin): Origin | null => (legacy ? null : origin);

  return [
    {
      x: -2,
      y: 6,
      width: 4,
      height: 12,
      depth: 4,
      base: [0, 16],
      outer: outer([0, 32]),
      grow: 0.25,
      mirror: false,
      placeholder: BODY_COLOR,
    },
    {
      x: 2,
      y: 6,
      width: 4,
      height: 12,
      depth: 4,
      base: legacy ? [0, 16] : [16, 48],
      outer: outer([0, 48]),
      grow: 0.25,
      mirror: legacy,
      placeholder: BODY_COLOR,
    },
    {
      x: 0,
      y: 18,
      width: 8,
      height: 12,
      depth: 4,
      base: [16, 16],
      outer: outer([16, 32]),
      grow: 0.25,
      mirror: false,
      placeholder: BODY_COLOR,
    },
    {
      x: -armOffset,
      y: 18,
      width: arm,
      height: 12,
      depth: 4,
      base: [40, 16],
      outer: outer([40, 32]),
      grow: 0.25,
      mirror: false,
      placeholder: BODY_COLOR,
    },
    {
      x: armOffset,
      y: 18,
      width: arm,
      height: 12,
      depth: 4,
      base: legacy ? [40, 16] : [32, 48],
      outer: outer([48, 48]),
      grow: 0.25,
      mirror: legacy,
      placeholder: BODY_COLOR,
    },
    {
      x: 0,
      y: 28,
      width: 8,
      height: 8,
      depth: 8,
      base: [0, 0],
      outer: [32, 0],
      grow: 0.5,
      mirror: false,
      placeholder: HEAD_COLOR,
    },
  ];
}

function faceRect([u, v]: Origin, width: number, height: number, depth: number, face: Face): Rect {
  switch (face) {
    case "right":
      return [u, v + depth, depth, height];
    case "front":
      return [u + depth, v + depth, width, height];
    case "left":
      return [u + depth + width, v + depth, depth, height];
    default:
      return [u + depth + width + depth, v + depth, width, height];
  }
}

function paintBox(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement | null,
  unit: number,
  part: Part,
  origin: Origin | null,
  grow: number,
  view: Projection,
): void {
  const halfWidth = part.width / 2 + grow;
  const halfHeight = part.height / 2 + grow;
  const halfDepth = part.depth / 2 + grow;
  const top = Math.round(view.originY - (part.y + halfHeight) * view.scale);
  const bottom = Math.round(view.originY - (part.y - halfHeight) * view.scale);

  for (const entry of FACES) {
    const facing = -entry.normal[0] * view.sin + entry.normal[1] * view.cos;
    if (facing <= 0) continue;

    const fromX = (part.x + entry.from[0] * halfWidth) * view.cos + entry.from[1] * halfDepth * view.sin;
    const toX = (part.x + entry.to[0] * halfWidth) * view.cos + entry.to[1] * halfDepth * view.sin;
    const left = Math.round(view.originX + fromX * view.scale);
    const right = Math.round(view.originX + toX * view.scale);
    if (right <= left || bottom <= top) continue;

    context.filter = entry.shade < 1 ? `brightness(${entry.shade})` : "none";

    if (!image) {
      context.fillStyle = part.placeholder;
      context.fillRect(left, top, right - left, bottom - top);
      continue;
    }

    if (!origin) continue;

    const side = part.mirror ? MIRRORED[entry.face] : entry.face;
    const [sx, sy, sw, sh] = faceRect(origin, part.width, part.height, part.depth, side);

    if (part.mirror) {
      context.save();
      context.translate(left + right, 0);
      context.scale(-1, 1);
      context.drawImage(image, sx * unit, sy * unit, sw * unit, sh * unit, left, top, right - left, bottom - top);
      context.restore();
    } else {
      context.drawImage(image, sx * unit, sy * unit, sw * unit, sh * unit, left, top, right - left, bottom - top);
    }
  }

  context.filter = "none";
}

export function drawSkin(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement | null,
  model: SkinModel,
  angle: number,
): void {
  const context = canvas.getContext("2d");
  if (!context) return;

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingEnabled = false;

  const scale = Math.min(canvas.width / VIEW_WIDTH, canvas.height / VIEW_HEIGHT);
  const view: Projection = {
    originX: canvas.width / 2,
    originY: canvas.height / 2 + (MODEL_HEIGHT / 2) * scale,
    scale,
    sin: Math.sin(angle),
    cos: Math.cos(angle),
  };

  const legacy = image !== null && image.height * 2 === image.width;
  const unit = image ? image.width / TEXTURE_SIZE : 1;
  const parts = buildParts(model, legacy)
    .map((part) => ({ part, depth: -part.x * view.sin }))
    .sort((a, b) => a.depth - b.depth);

  for (const { part } of parts) {
    paintBox(context, image, unit, part, part.base, 0, view);
    if (image && part.outer) paintBox(context, image, unit, part, part.outer, part.grow, view);
  }
}

export function drawHead(canvas: HTMLCanvasElement, image: HTMLImageElement | null): void {
  const context = canvas.getContext("2d");
  if (!context) return;

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingEnabled = false;

  if (!image) {
    context.fillStyle = HEAD_COLOR;
    context.fillRect(0, 0, canvas.width, canvas.height);
    return;
  }

  const unit = image.width / TEXTURE_SIZE;
  context.drawImage(image, 8 * unit, 8 * unit, 8 * unit, 8 * unit, 0, 0, canvas.width, canvas.height);
  context.drawImage(image, 40 * unit, 8 * unit, 8 * unit, 8 * unit, 0, 0, canvas.width, canvas.height);
}
