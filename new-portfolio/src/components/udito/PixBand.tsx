"use client";

import { useEffect, useRef } from "react";
import { pixBand } from "./fx";

/** Pixel dissolve between sections. Plain: blue to ink. rev: ink to blue. wht: blue to white. */
export function PixBand({ variant }: { variant?: "rev" | "wht" }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    return pixBand(ref.current, (bandTop, vh) => bandTop - vh * 0.9);
  }, []);
  return <div ref={ref} className={`pix-band${variant ? ` ${variant}` : ""}`} aria-hidden="true" />;
}
