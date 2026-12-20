"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { getSvgPath } from "@/lib/vendor/figma-squircle.mjs";

export function CoverFrame({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const outline = useRef<SVGPathElement>(null);

  useEffect(() => {
    const node = frame.current;
    const edge = outline.current;
    if (!node || !edge || !window.ResizeObserver ||
        !CSS.supports("clip-path", "path('M 0 0 L 1 1 Z')")) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      const path = getSvgPath({
        width, height,
        cornerRadius: Math.min(20, Math.max(16, width / 30)),
        cornerSmoothing: 0.6,
      });
      // Clip the media and the outer half of the stroke along the same curve.
      node.style.clipPath = `path('${path}')`;
      node.style.borderRadius = "0";
      node.style.outline = "none";
      edge.setAttribute("d", path);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={frame}
      className="relative aspect-[16/10] overflow-hidden rounded-2xl outline outline-1 -outline-offset-1 outline-[color:var(--image-edge)] sm:rounded-[20px]"
    >
      {children}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" fill="none">
        <path ref={outline} stroke="var(--image-edge)" strokeWidth="2" />
      </svg>
    </div>
  );
}
