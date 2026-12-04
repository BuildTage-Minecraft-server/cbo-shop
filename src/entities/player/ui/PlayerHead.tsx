"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/shared/lib";
import { drawHead } from "../lib/skin-layout";
import { useSkinImage } from "../lib/use-skin-image";

const SIZE = 64;

export function PlayerHead({ src, name, className }: { src: string | null; name: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { image } = useSkinImage(src);

  useEffect(() => {
    if (canvasRef.current) drawHead(canvasRef.current, image);
  }, [image]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Голова игрока ${name}`}
      width={SIZE}
      height={SIZE}
      className={cn("border border-line-strong bg-ink", className)}
      style={{ imageRendering: "pixelated" }}
    />
  );
}
