"use client";

import { useEffect, useRef } from "react";
import { mountDust } from "../lib/metricDust";
import styles from "./ProjectTypography.module.css";

// Intentionally accepts no value. The canvas contains only particles.
export function RedactedMetric({ en }: { en: boolean }) {
  const host = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = host.current;
    if (node) return mountDust(node);
  }, []);

  const label = en ? "Exact figure withheld" : "Точное значение скрыто";
  return (
    <span className="whitespace-nowrap" title={label}>
      <span className="sr-only">{label}</span>
      <span ref={host} aria-hidden="true" className={styles.metricMask} />
      <span aria-hidden="true">{en ? "M" : "\u00a0млн"}</span>
    </span>
  );
}
