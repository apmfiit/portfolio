"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import styles from "./ProjectTypography.module.css";

// Intentionally accepts no value. The shader only sees blank spaces.
export function RedactedMetric({ en }: { en: boolean }) {
  const host = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const node = host.current;
    if (!node || reduce || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let active = true;
    import("x-obscured").then(() => {
      if (!active) return;
      const dust = document.createElement("x-obscured");
      dust.textContent = "\u2003\u2003\u2003";
      dust.setAttribute("density", String(2.4 / (window.devicePixelRatio || 1)));
      dust.setAttribute("expand", "0.1em");
      dust.setAttribute("speed", "0.3");
      node.appendChild(dust);
    }).catch(() => { /* Keep the static mask if loading fails. */ });
    return () => {
      active = false;
      node.replaceChildren();
    };
  }, [reduce]);

  const label = en ? "Exact figure withheld" : "Точное значение скрыто";
  return (
    <span className="whitespace-nowrap" title={label}>
      <span className="sr-only">{label}</span>
      <span ref={host} aria-hidden="true" className={styles.metricMask} />
      <span aria-hidden="true">{en ? "M" : "\u00a0млн"}</span>
    </span>
  );
}
