"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cvHref, type Locale } from "@/content";
import { MorphIcon } from "./MorphIcon";

export function CvLink({ locale, className, children, onClick }: {
  locale: Locale;
  className: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  const [requested, setRequested] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <a href={cvHref(locale)} download data-cv={locale} className={className}
      onClick={() => {
        setRequested(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setRequested(false), 1400);
        onClick?.();
      }}>
      {children}
      <MorphIcon name={requested ? "check" : "download"} />
    </a>
  );
}
