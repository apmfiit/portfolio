"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export function VtbPushDemo({ title, poster }: { title: string; poster: string }) {
  const container = useRef<HTMLDivElement>(null);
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

  return (
    <div ref={container} data-vtb-push-demo className="relative aspect-[8/5]">
      <Image src={poster} alt={loaded ? "" : title} fill unoptimized />
      {visible && (
        <iframe
          src="/demos/vtb-push-notifications/index.html?embed"
          title={title}
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 h-full w-full border-0 ${loaded ? "" : "invisible"}`}
        />
      )}
    </div>
  );
}
