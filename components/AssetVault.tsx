"use client";

import { useEffect, useRef, useState } from "react";
import { renderMesh, shapes } from "@/lib/wisp/shapes";
import { useLocale } from "./LocaleProvider";
import SectionHead from "./SectionHead";

/** На главной — раздел с номером; на /assets (num не задан) заголовком служит PageHero. */
export default function AssetVault({ num }: { num?: number }) {
  const { t } = useLocale();
  const a = t.assets;
  const [current, setCurrent] = useState(0);
  const [mode, setMode] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angle = useRef({ rx: -0.5, ry: 0.6 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let visible = false;
    let raf = 0;
    const draw = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width) return;
      if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
      if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      renderMesh(ctx, shapes[current]![1], { width, height, mode, ...angle.current });
    };
    redraw.current = draw;
    const intersection = new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting; });
    intersection.observe(canvas);
    const resize = new ResizeObserver(draw);
    resize.observe(canvas);
    draw();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const spin = () => {
        if (visible && !drag.current) { angle.current.ry += 0.006; draw(); }
        raf = requestAnimationFrame(spin);
      };
      raf = requestAnimationFrame(spin);
    }
    return () => {
      cancelAnimationFrame(raf);
      intersection.disconnect();
      resize.disconnect();
    };
  }, [current, mode]);

  const [id, mesh] = shapes[current]!;

  return (
    <section id="assets" className={`container-studio scroll-mt-24 ${num ? "sec" : "pt-10"}`}>
      {num && <SectionHead num={num} title={a.heading} note={a.note} />}
      <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="pane relative min-h-[420px]">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={a.previewLabel}
            className="absolute inset-0 h-full w-full cursor-grab touch-none"
            onPointerDown={(e) => {
              drag.current = { x: e.clientX, y: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!drag.current) return;
              angle.current.ry += (e.clientX - drag.current.x) * 0.01;
              angle.current.rx = Math.max(-1.4, Math.min(1.4, angle.current.rx + (e.clientY - drag.current.y) * 0.01));
              drag.current = { x: e.clientX, y: e.clientY };
              redraw.current();
            }}
            onPointerUp={() => { drag.current = null; }}
            onPointerCancel={() => { drag.current = null; }}
          />
          <span className="pointer-events-none absolute left-3.5 top-3 text-[13px] font-medium text-chrome">
            {a.placeholder} · {a.shapes[id]} · {mesh.F.length} {a.faces}
          </span>
          <div className="absolute bottom-3 left-3 flex flex-wrap gap-2">
            {a.modes.map((label, i) => (
              <button key={label} type="button" className="chip" aria-pressed={mode === i} onClick={() => setMode(i)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {shapes.map(([shapeId], i) => (
            <button key={shapeId} type="button" className="slot" aria-pressed={current === i} onClick={() => setCurrent(i)}>
              <small>{a.slot} {i + 1} · {a.placeholder}</small>
              <b>{a.shapes[shapeId]}</b>
            </button>
          ))}
          <div className="win col-span-2">
            <div className="bar"><span>{a.soonTitle}</span></div>
            <p className="p-4 text-sm text-muted">{a.soonText}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
