"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/shared/lib";
import type { SkinModel } from "@/shared/lib/skin";
import { CANVAS_HEIGHT, CANVAS_WIDTH, drawSkin } from "../lib/skin-layout";

type Props = {
  src: string | null;
  model: SkinModel;
  name: string;
  className?: string;
};

type Loaded = { src: string; image: HTMLImageElement };

const canvasClass = "h-auto w-28 sm:w-32";

export function SkinPreview({ src, model, name, className }: Props) {
  const frontRef = useRef<HTMLCanvasElement>(null);
  const backRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!src) return;

    let active = true;
    const image = new Image();
    image.onload = () => {
      if (active) setLoaded({ src, image });
    };
    image.onerror = () => {
      if (active) setFailedSrc(src);
    };
    image.src = src;

    return () => {
      active = false;
    };
  }, [src]);

  const image = src !== null && loaded?.src === src ? loaded.image : null;
  const failed = src !== null && failedSrc === src;

  useEffect(() => {
    if (frontRef.current) drawSkin(frontRef.current, image, model, "front");
    if (backRef.current) drawSkin(backRef.current, image, model, "back");
  }, [image, model]);

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div className="flex items-end justify-center gap-4 sm:gap-6">
        <canvas
          ref={frontRef}
          role="img"
          aria-label={`Скин ${name}, вид спереди`}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className={canvasClass}
          style={{ imageRendering: "pixelated" }}
        />
        <canvas
          ref={backRef}
          role="img"
          aria-label={`Скин ${name}, вид сзади`}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className={canvasClass}
          style={{ imageRendering: "pixelated" }}
        />
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-hud-red">
          Не удалось загрузить скин.
        </p>
      ) : null}
    </div>
  );
}
