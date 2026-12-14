"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { VtbPushWeb } from "./VtbPushWeb";

const cover = "/images/cases/vtb-push-onboarding/cover";

// Choose a small amount of oversampling for fine UI text without making
// the browser shrink a 4K frame into a small card.
function sourceFor(width: number) {
  const pixels = width * window.devicePixelRatio;
  if (pixels <= 900) return cover + "-960.mp4";
  if (pixels <= 1152) return cover + ".mp4";
  if (pixels <= 1536) return cover + "-1920.mp4";
  return cover + "-2560.mp4";
}

const subscribe = () => () => {};
const videoRequested = () => new URLSearchParams(location.search).get("cover") === "video";
const defaultCover = () => false;

type Props = { label: string; priority?: boolean };

export function VtbPushCover(props: Props) {
  const video = useSyncExternalStore(subscribe, videoRequested, defaultCover);
  return video ? <VideoCover {...props} /> : <VtbPushWeb label={props.label} />;
}

function VideoCover({ label, priority = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!ref.current || !("IntersectionObserver" in window)) return;
    const video = ref.current;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let resizeTimer: number;
    function sync() {
      if (reduced.matches || !visible || document.hidden) {
        video.pause();
        if (reduced.matches) setPlaying(false);
        return;
      }
      const source = sourceFor(video.clientWidth);
      if (video.getAttribute("src") !== source) {
        const time = video.currentTime;
        video.src = source;
        if (time) video.currentTime = time;
      }
      video.play().catch(() => {
        if (video.paused) setPlaying(false);
      });
    }

    function resize() {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(sync, 250);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    window.addEventListener("resize", resize);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", resize);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, []);

  return (
    <div className="relative aspect-[16/10] w-full bg-[#dde5f3]">
      <Image src={cover + ".webp"} alt={label} fill priority={priority} />
      <video
        ref={ref}
        muted
        playsInline
        loop
        preload="none"
        aria-hidden="true"
        onPlaying={() => setPlaying(true)}
        onError={() => setPlaying(false)}
        className={`pointer-events-none absolute inset-0 size-full object-cover motion-reduce:hidden ${playing ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
