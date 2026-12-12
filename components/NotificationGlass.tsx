"use client";

import { useEffect, useRef } from "react";
import { getSvgPath } from "figma-squircle";
import styles from "./NotificationPipeline.module.css";

function drawGlass(canvas: HTMLCanvasElement, preview: HTMLElement) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;

  const scale = Math.min(window.devicePixelRatio, 2);
  const surface = document.createElement("canvas");
  surface.width = Math.round(width * scale);
  surface.height = Math.round(height * scale);
  const source = surface.getContext("2d");
  const output = canvas.getContext("2d");
  if (!source || !output) return;

  // Sample the same layered gradients as the preview, cropped to the card.
  const w = preview.clientWidth;
  const h = preview.clientHeight;
  source.scale(scale, scale);
  source.translate((width - w) / 2, (height - h) / 2);
  const angle = 20 * Math.PI / 180;
  const length = (w * Math.cos(angle) + h * Math.sin(angle)) / 2;
  const x = length * Math.cos(angle);
  const y = length * Math.sin(angle);
  const base = source.createLinearGradient(w / 2 - x, h / 2 - y, w / 2 + x, h / 2 + y);
  base.addColorStop(0, "#c4e9f5");
  base.addColorStop(0.55, "#85c9ef");
  base.addColorStop(1, "#bde9f6");
  source.fillStyle = base;
  source.fillRect(0, 0, w, h);
  for (const [cx, cy, stop, color] of [
    [0.30, 1, 0.60, "#76b8f5"],
    [0.75, 1, 0.65, "#36a7df"],
    [0.52, 0, 0.65, "#305e9f"],
  ] as const) {
    source.save();
    source.translate(w * cx, h * cy);
    source.scale(w * Math.max(cx, 1 - cx), h);
    const gradient = source.createRadialGradient(0, 0, 0, 0, 0, Math.SQRT2 * stop);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color + "00");
    source.fillStyle = gradient;
    source.fillRect(-2, -1, 4, 2);
    source.restore();
  }
  const pixels = source.getImageData(0, 0, surface.width, surface.height).data;
  const glass = source.createImageData(surface.width, surface.height);
  const radius = parseFloat(getComputedStyle(canvas).borderTopLeftRadius);

  // The rounded bevel bends the gradient inward and catches light from above.
  for (let y = 0; y < surface.height; y++) {
    for (let x = 0; x < surface.width; x++) {
      const dx = (x + 0.5) / scale - width / 2;
      const dy = (y + 0.5) / scale - height / 2;
      const nx = Math.sign(dx) * Math.max(0, Math.abs(dx) - width / 2 + radius);
      const ny = Math.sign(dy) * Math.max(0, Math.abs(dy) - height / 2 + radius);
      const distance = Math.hypot(nx, ny);
      const depth = Math.max(0, radius - distance);
      const bevel = Math.max(0, 1 - depth / 10) ** 2;
      const bend = 16 * bevel / (distance || 1);
      const sx = Math.round(x - scale * (nx * bend + dx * 0.035));
      const sy = Math.round(y - scale * (ny * bend + dy * 0.035));
      const sample = (sy * surface.width + sx) * 4;
      const index = (y * surface.width + x) * 4;
      const light = Math.abs((nx * 0.55 + ny * 0.83) / (distance || 1));
      const shine = (20 * Math.exp(-depth / 0.8) + 5 * bevel) * light ** 2;
      for (let channel = 0; channel < 3; channel++) {
        glass.data[index + channel] = pixels[sample + channel] * 0.61 + shine;
      }
      glass.data[index + 3] = 255;
    }
  }
  canvas.width = surface.width;
  canvas.height = surface.height;
  output.putImageData(glass, 0, 0);
}

export function NotificationGlass() {
  const ref = useRef<HTMLCanvasElement>(null);
  const edge = useRef<SVGPathElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const card = canvas?.parentElement;
    const preview = card?.parentElement;
    if (!canvas || !card || !preview) return;
    const observer = new ResizeObserver(() => {
      const bounds = getComputedStyle(card);
      const path = getSvgPath({
        width: parseFloat(bounds.width),
        height: parseFloat(bounds.height),
        cornerRadius: parseFloat(bounds.borderTopLeftRadius),
        cornerSmoothing: 0.65,
      });
      card.style.clipPath = `path('${path}')`;
      edge.current?.setAttribute("d", path);
      drawGlass(canvas, preview);
    });
    observer.observe(canvas);
    observer.observe(preview);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <canvas ref={ref} className={styles.glass} aria-hidden />
      <svg className={styles.edge} aria-hidden>
        <path ref={edge} fill="none" stroke="rgba(215, 245, 255, 0.4)" strokeWidth="1" />
      </svg>
    </>
  );
}
