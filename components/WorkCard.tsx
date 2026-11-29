"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type PointerEvent } from "react";
import type { Project } from "@/lib/projects";
import { useLocale } from "./LocaleProvider";

/** Карточка проекта в виде окна. Мышью на широком экране её можно таскать за заголовок. */
export default function WorkCard({ project }: { project: Project }) {
  const { t } = useLocale();
  const ref = useRef<HTMLElement>(null);
  const offset = useRef({ x: 0, y: 0 });
  const start = useRef<{ x: number; y: number; minX: number; maxX: number } | null>(null);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || window.innerWidth <= 760) return;
    const rect = ref.current!.getBoundingClientRect();
    const { x, y } = offset.current;
    start.current = {
      x: e.clientX - x,
      y: e.clientY - y,
      // не даём окну уехать за боковые края страницы
      minX: x - rect.left,
      maxX: x + document.documentElement.clientWidth - rect.right,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    document.querySelectorAll<HTMLElement>(".proj").forEach((el) => (el.style.zIndex = "0"));
    ref.current!.style.zIndex = "5";
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s) return;
    offset.current = {
      x: Math.min(s.maxX, Math.max(s.minX, e.clientX - s.x)),
      y: e.clientY - s.y,
    };
    ref.current!.style.transform = `translate(${offset.current.x}px, ${offset.current.y}px)`;
  };
  const up = () => { start.current = null; };

  return (
    <article className="win proj" ref={ref}>
      <div className="bar bar-drag" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <span>{project.slug}.wisp</span>
      </div>
      <Link href={`/work/${project.slug}`} className="block">
        <div className="shot">
          <div className="relative aspect-[4/3] overflow-hidden bg-panel">
            {project.cover ? (
              <Image src={project.cover} alt={`${project.title} — ${t.work.coverAlt}`} fill sizes="(max-width: 760px) 100vw, 700px" className="object-cover" />
            ) : (
              <span className="label absolute inset-0 flex items-center justify-center">{t.renderPlaceholder.comingSoon}</span>
            )}
          </div>
          <em>{t.work.viewCursor}</em>
        </div>
        <div className="px-3.5 pb-4 pt-3">
          <h3 className="flex items-baseline justify-between gap-3 font-display text-2xl font-semibold leading-snug">
            {project.title}
            <i aria-hidden="true" className="not-italic text-wisp">→</i>
          </h3>
          <p className="mt-1.5 text-[15px] text-muted">{project.summary}</p>
          <span className="mt-2 block text-[13px] font-medium text-wisp">{project.year} · {project.services.join(" / ")}</span>
        </div>
      </Link>
    </article>
  );
}
