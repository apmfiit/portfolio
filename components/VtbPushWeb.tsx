import { useEffect, useRef } from "react";
import { inView } from "motion";
import { AndroidScreen, HelpSheet, MenuScreen, MethodsScreen, StatusBar } from "./VtbPushScreens";
import { createTimeline, taps } from "./vtbPushTimeline";
import styles from "./VtbPushWeb.module.css";

export function VtbPushWeb({ label }: { label: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element || !window.IntersectionObserver || !element.animate) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timeline: Animation[] = [];
    function sync() {
      if (reduced.matches) {
        timeline.forEach(a => a.cancel());
        timeline = [];
      } else if (visible && !document.hidden) {
        if (!timeline.length) timeline = createTimeline(element!);
        else timeline.forEach(a => a.play());
      } else {
        timeline.forEach(a => a.pause());
      }
    }
    const stop = inView(element, () => {
      visible = true;
      sync();
      return () => { visible = false; sync(); };
    });
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      stop();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      timeline.forEach(a => a.cancel());
    };
  }, []);

  return (
    <div ref={root} className={styles.cover} role="img" aria-label={label} data-push-cover="web">
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.phone} data-part="phone">
          <div className={styles.bezel} />
          <div className={styles.display}>
            <div className={styles.layer} data-part="menu"><MenuScreen /></div>
            <div className={styles.dim} data-part="dim" />
            <div className={styles.page} data-part="methods">
              <div className={styles.edge} data-part="edge" />
              <div className={styles.layer} data-part="off"><MethodsScreen enabled={false} /></div>
              <div className={styles.hidden} data-part="on"><MethodsScreen enabled /></div>
            </div>
            <StatusBar />
            <div className={styles.transition} data-part="transition" />
            <div className={styles.hidden} data-part="android"><AndroidScreen /></div>
            <div className={styles.shade} data-part="shade" />
            <div className={styles.sheet} data-part="sheet"><HelpSheet /></div>
          </div>
          <div className={styles.lens} />
          {taps.map(([time, x, y]) => (
            <i key={time} data-part="tap" className={styles.tap} style={{ left: x, top: y + 12.03 }} />
          ))}
        </div>
      </div>
    </div>
  );
}
