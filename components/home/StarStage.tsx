"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Hero stage. The HTML wordmark and a still of the star are always there;
 * the WebGL scene replaces them once it has rendered. If three.js or WebGL
 * fails, the still version simply stays.
 */
export default function StarStage({ label, hint }: { label: string; hint: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const labelRef = useRef(label);

  /* a language switch only renames the canvas, the scene keeps running */
  useEffect(() => {
    labelRef.current = label;
    ref.current?.querySelector("canvas")?.setAttribute("aria-label", label);
  }, [label]);

  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      try {
        const [THREE, { mountGlassStar }] = await Promise.all([import("three"), import("./glassStar")]);
        await document.fonts.load("500 200px 'WL Golos'", "Wisplink").catch(() => undefined);
        if (cancelled) return;
        cleanup = mountGlassStar(THREE, stage, labelRef.current, () => setLive(false));
        setLive(true);
      } catch {
        setLive(false);
      }
    })();

    return () => {
      cancelled = true;
      cleanup?.();
      setLive(false);
    };
  }, []);

  return (
    <div ref={ref} className={`wl-stage${live ? " is-live" : ""}`}>
      <div className="wl-still">
        <h1 className="wl-word">
          <svg viewBox="-3 0 1010 190" role="img" aria-label="Wisplink">
            <text x="0" y="166" textLength="1000" lengthAdjust="spacingAndGlyphs">Wisplink</text>
          </svg>
        </h1>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="wl-poster" src="/images/home/star-poster.webp" alt="" width={900} height={900} />
      </div>
      {live && <span className="wl-hint" aria-hidden="true">{hint}</span>}
    </div>
  );
}
