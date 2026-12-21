"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { icons, rotateLine } from "@/public/demos/vtb-push-notifications/icon-shapes";

type Frame = { lines: number[][]; angle: number };

export function MorphIcon({ name }: { name: keyof typeof icons }) {
  const target: Frame = icons[name];
  const [initial] = useState(target);
  const group = useRef<SVGGElement>(null);
  const current = useRef(initial);
  const family = useRef(initial.lines);
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const node = group.current!;
    const start = current.current;
    const rotate = family.current === target.lines;
    family.current = target.lines;
    const angle = rotate ? start.angle : target.angle;
    const lines = rotate ? start.lines : start.lines.map(line => rotateLine(line, start.angle - angle));
    const turn = ((target.angle - angle + 540) % 360 + 360) % 360 - 180;
    function draw(frame: Frame) {
      current.current = frame;
      node.setAttribute("transform", "rotate(" + frame.angle + " 7 7)");
      frame.lines.forEach((line, i) => {
        ["x1", "y1", "x2", "y2", "opacity"].forEach((key, j) =>
          node.children[i].setAttribute(key, String(line[j])));
      });
    }
    if (start === target || reduce) {
      draw(target);
      return;
    }
    const tween = animate(0, 1, {
      type: "tween", duration: 0.24, ease: t => t * t * (3 - 2 * t),
      onUpdate: t => draw({
        angle: angle + turn * t,
        lines: lines.map((line, i) => line.map((v, j) => v + (target.lines[i][j] - v) * t)),
      }),
      onComplete: () => draw(target),
    });
    return () => tween.stop();
  }, [target, reduce]);

  return (
    <svg aria-hidden="true" viewBox="0 0 14 14" className="h-3.5 w-3.5 shrink-0"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none">
      <g ref={group} transform={`rotate(${initial.angle} 7 7)`}>
        {initial.lines.map(([x1, y1, x2, y2, opacity], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} opacity={opacity} />
        ))}
      </g>
    </svg>
  );
}
