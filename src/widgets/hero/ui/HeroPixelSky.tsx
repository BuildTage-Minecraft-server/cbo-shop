"use client";

import { useEffect, useRef } from "react";

const CELL = 4;
const FRAME_MS = 1000 / 12;
const PALETTE = [
  "#12060f",
  "#1c0b1b",
  "#2b1027",
  "#3b1a36",
  "#522648",
  "#6b3558",
  "#874c6b",
  "#a65f7d",
  "#c2808a",
];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const TOP = PALETTE.length - 1;

const COLORS = new Uint32Array(
  PALETTE.map((hex) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  }),
);

export function HeroPixelSky() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !host || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cols = 0;
    let rows = 0;
    let image: ImageData | null = null;
    let pixels = new Uint32Array(0);
    let waves = new Float32Array(0);
    let frameId = 0;
    let lastFrame = 0;
    let visible = true;

    const draw = (seconds: number) => {
      if (!image) return;

      for (let x = 0; x < cols; x++) {
        waves[x] =
          Math.sin(x * 0.045 + seconds * 0.3) * 0.4 +
          Math.sin(x * 0.12 - seconds * 0.5) * 0.18 +
          Math.sin(x * 0.02 + seconds * 0.12) * 0.35 +
          (x / cols - 0.35) * 1.1;
      }

      for (let y = 0; y < rows; y++) {
        const base = (1 - y / rows) * TOP * 0.9;
        const bayerRow = (y & 3) * 4;
        const offset = y * cols;

        for (let x = 0; x < cols; x++) {
          const level = Math.min(TOP, Math.max(0, base + waves[x]));
          const floor = Math.floor(level);
          const mix = Math.min(1, Math.max(0, (level - floor - 0.5) * 2.5 + 0.5));
          const index = Math.min(TOP, floor + (mix > BAYER[bayerRow + (x & 3)] ? 1 : 0));
          pixels[offset + x] = COLORS[index];
        }
      }

      ctx.putImageData(image, 0, 0);
    };

    const resize = () => {
      cols = Math.max(1, Math.ceil(host.clientWidth / CELL));
      rows = Math.max(1, Math.ceil(host.clientHeight / CELL));
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = `${cols * CELL}px`;
      canvas.style.height = `${rows * CELL}px`;
      image = ctx.createImageData(cols, rows);
      pixels = new Uint32Array(image.data.buffer);
      waves = new Float32Array(cols);
      draw(performance.now() / 1000);
    };

    const tick = (now: number) => {
      frameId = requestAnimationFrame(tick);
      if (now - lastFrame < FRAME_MS) return;
      lastFrame = now;
      draw(now / 1000);
    };

    const start = () => {
      if (frameId || reduceMotion.matches || !visible) return;
      frameId = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const resizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    const onMotionChange = () => {
      if (reduceMotion.matches) stop();
      else start();
    };

    resize();
    resizeObserver.observe(host);
    visibilityObserver.observe(host);
    reduceMotion.addEventListener("change", onMotionChange);
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      reduceMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden opacity-55">
      <canvas
        ref={canvasRef}
        className="block max-w-none [animation:bt-fade_1.2s_ease_both] [image-rendering:pixelated]"
      />
    </div>
  );
}
