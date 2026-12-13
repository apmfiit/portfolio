"use client";

import Image from "next/image";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

export function VtbPushDemo({ title, poster }: { title: string; poster: string }) {
  const container = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setVisible(true);
    }, { threshold: 0.25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function mountDemo() {
    const target = mount.current;
    if (!target || target.firstChild) return;
    const demo = document.createElement("vtb-push-embed");
    demo.setAttribute("role", "group");
    demo.setAttribute("aria-label", title);
    demo.addEventListener("demo-ready", () => setLoaded(true), { once: true });
    target.appendChild(demo);
  }

  return (
    <div ref={container} data-vtb-push-demo className="relative aspect-[8/5]">
      <Image src={poster} alt={loaded ? "" : title} fill unoptimized />
      {visible && (
        <Script type="module" src="/demos/vtb-push-notifications/embed.js?v=2" onReady={mountDemo} />
      )}
      <div ref={mount} className={`absolute inset-0 ${loaded ? "" : "invisible"}`} />
    </div>
  );
}
