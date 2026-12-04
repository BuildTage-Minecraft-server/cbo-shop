"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { cn } from "@/shared/lib";
import type { SkinModel } from "@/shared/lib/skin";
import { useSkinImage } from "../lib/use-skin-image";
import { DEFAULT_ANGLE, drawSkin, VIEW_HEIGHT, VIEW_WIDTH } from "../lib/skin-layout";

type Props = {
  src: string | null;
  model: SkinModel;
  name: string;
  className?: string;
};

const DRAG_SPEED = 0.012;
const KEY_STEP = 0.2;
const SPIN_SPEED = 0.0006;

export function SkinPreview({ src, model, name, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef(DEFAULT_ANGLE);
  const dragRef = useRef<{ id: number; x: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const { image, failed } = useSkinImage(src);

  const paint = useCallback(() => {
    if (canvasRef.current) drawSkin(canvasRef.current, image, model, angleRef.current);
  }, [image, model]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const fit = () => {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      paint();
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [paint]);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const elapsed = Math.min(now - last, 100);
      last = now;
      if (!dragRef.current) {
        angleRef.current += elapsed * SPIN_SPEED;
        paint();
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paint]);

  function onPointerDown(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { id: event.pointerId, x: event.clientX };
    setDragging(true);
  }

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;

    angleRef.current += (event.clientX - drag.x) * DRAG_SPEED;
    drag.x = event.clientX;
    paint();
  }

  function onPointerEnd(event: PointerEvent<HTMLCanvasElement>) {
    if (dragRef.current?.id !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLCanvasElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    angleRef.current += event.key === "ArrowLeft" ? -KEY_STEP : KEY_STEP;
    paint();
  }

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <canvas
        ref={canvasRef}
        role="img"
        tabIndex={0}
        aria-label={`Скин ${name}. Перетащите мышью или нажмите стрелки влево и вправо, чтобы повернуть модель.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
        className={cn(
          "w-full max-w-52 touch-pan-y select-none outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          dragging ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{ aspectRatio: `${VIEW_WIDTH} / ${VIEW_HEIGHT}`, imageRendering: "pixelated" }}
      />
      {failed ? (
        <p role="alert" className="text-sm text-hud-red">
          Не удалось загрузить скин.
        </p>
      ) : null}
    </div>
  );
}
