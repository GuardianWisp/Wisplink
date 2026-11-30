"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import WorkCard from "./WorkCard";
import WorkThumb from "./WorkThumb";
import type { Project } from "@/lib/projects";
import { useLocale } from "./LocaleProvider";

export function WorkRows({ projects }: { projects: Project[] }) {
  const { t } = useLocale();
  return (
    <ul className="border-t border-line-strong">
      {projects.map((project) => (
        <li key={project.slug} className="border-b border-line-strong">
          <Link href={`/work/${project.slug}`} className={`work-row ${project.stage === "soon" ? "is-soon" : ""}`}>
            <h3>{project.title}</h3>
            <p>{[project.category, project.work].filter(Boolean).join(" · ")}</p>
            <span className="label">{project.status || project.year ? `(${project.status || project.year})` : ""}</span>
            <span className="work-peek" aria-hidden="true">
              <WorkThumb project={project} soonLabel={t.renderPlaceholder.comingSoon} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Готовые работы с фильтром: строками (главная) или окнами в две колонки (страница проектов). */
export default function WorkList({ projects, view }: { projects: Project[]; view: "rows" | "grid" }) {
  const { t } = useLocale();
  const tags = useMemo(
    () => Array.from(new Set(projects.flatMap((p) => p.services))),
    [projects]
  );
  const [active, setActive] = useState<string | null>(null);
  const [layout, setLayout] = useState(0);
  const filtered = active ? projects.filter((p) => p.services.includes(active)) : projects;

  return (
    <>
      <div className="mb-7 flex flex-wrap gap-2">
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
        {view === "grid" && (
          // смена ключа пересоздаёт окна и возвращает их на места
          <button type="button" className="chip ml-auto hidden md:inline-block" onClick={() => setLayout((v) => v + 1)}>
            {t.wisp.resetWindows}
          </button>
        )}
      </div>

      {view === "rows" ? (
        <WorkRows projects={filtered} />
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
