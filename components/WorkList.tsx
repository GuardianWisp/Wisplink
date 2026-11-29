"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import WorkCard from "./WorkCard";
import type { Project } from "@/lib/projects";
import { useLocale } from "./LocaleProvider";

type View = "grid" | "list";

export default function WorkList({
  projects,
  initialView = "grid",
}: {
  projects: Project[];
  initialView?: View;
}) {
  const { t } = useLocale();
  const tags = useMemo(() => {
    const all = new Set<string>();
    projects.forEach((p) => p.services.forEach((s) => all.add(s)));
    return Array.from(all).sort((a, b) => (a === "AI" ? -1 : b === "AI" ? 1 : 0));
  }, [projects]);

  const [active, setActive] = useState<string | null>(null);
  const [view, setView] = useState<View>(initialView);
  const [layout, setLayout] = useState(0);
  const filtered = active ? projects.filter((p) => p.services.includes(active)) : projects;

  return (
    <>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tags.length > 1 && (
            <>
              <button type="button" className="chip" aria-pressed={active === null} onClick={() => setActive(null)}>
                {t.blog.all}
              </button>
              {tags.map((tag) => (
                <button key={tag} type="button" className="chip" aria-pressed={active === tag} onClick={() => setActive(tag)}>
                  {tag}
                </button>
              ))}
            </>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {(["list", "grid"] as const).map((option) => (
            <button key={option} type="button" className="chip" aria-pressed={view === option} onClick={() => setView(option)}>
              {option === "list" ? t.page.viewList : t.page.viewGrid}
            </button>
          ))}
          {view === "grid" && (
            // смена ключа пересоздаёт окна и возвращает их на места
            <button type="button" className="chip hidden md:inline-block" onClick={() => setLayout((v) => v + 1)}>
              {t.wisp.resetWindows}
            </button>
          )}
        </div>
      </div>

      {view === "list" ? (
        <ul className="border-t border-line-strong">
          {filtered.map((project) => (
            <li key={project.slug} className="border-b border-line-strong">
              <Link href={`/work/${project.slug}`} className="work-row">
                <h3>{project.title}</h3>
                <p>{project.category}</p>
                <span className="label">({project.year})</span>
                {project.cover && (
                  <span className="work-peek" aria-hidden="true">
                    <Image src={project.cover} alt="" fill sizes="260px" className="object-cover" />
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="desk">
          {filtered.map((project) => (
            <WorkCard key={`${project.slug}-${active}-${layout}`} project={project} />
          ))}
        </div>
      )}
      {filtered.length === 0 && <p className="py-10 text-muted">{t.work.noProjectsForTag}</p>}
    </>
  );
}
