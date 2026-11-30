"use client";

import { useEffect, useRef } from "react";

/**
 * Зацикленное беззвучное видео, которое грузится и играет только на экране.
 * При «уменьшить движение» остаётся постер.
 */
export default function LazyVideo({
  src,
  srcAlt,
  poster,
  label,
  className,
}: {
  src: string;
  /** HEVC с прозрачностью для Safari; тип quicktime не даёт Chrome взять этот файл. */
  srcAlt?: string;
  poster?: string;
  label?: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.muted = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry!.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: "150px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [src]);

  const type = (file: string) => (/\.webm$/i.test(file) ? "video/webm" : "video/mp4");

  return (
    <video
      key={src}
      ref={ref}
      className={className}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
    >
      {srcAlt && <source src={srcAlt} type='video/quicktime; codecs="hvc1"' />}
      <source src={src} type={type(src)} />
    </video>
  );
}
