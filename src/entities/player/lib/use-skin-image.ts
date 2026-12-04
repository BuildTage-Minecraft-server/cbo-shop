import { useEffect, useState } from "react";

type Loaded = { src: string; image: HTMLImageElement };

export function useSkinImage(src: string | null): { image: HTMLImageElement | null; failed: boolean } {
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

  return {
    image: src !== null && loaded?.src === src ? loaded.image : null,
    failed: src !== null && failedSrc === src,
  };
}
