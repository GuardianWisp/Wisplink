"use client";

import { useMemo, useState } from "react";
import WorkCard from "./WorkCard";
import type { Project } from "@/lib/projects";
import { useLocale } from "./LocaleProvider";

export default function WorkList({ projects }: { projects: Project[] }) {
  const { t } = useLocale();
  const tags = useMemo(() => {
    const all = new Set<string>();
    projects.forEach((p) => p.services.forEach((s) => all.add(s)));
    return Array.from(all).sort((a, b) => (a === "AI" ? -1 : b === "AI" ? 1 : 0));
  }, [projects]);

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
        {/* смена ключа пересоздаёт окна и возвращает их на места */}
        <button type="button" className="chip hidden md:inline-block" onClick={() => setLayout((v) => v + 1)}>
          {t.wisp.resetWindows}
        </button>
      </div>

      <div className="desk">
        {filtered.map((project) => (
          <WorkCard key={`${project.slug}-${active}-${layout}`} project={project} />
        ))}
      </div>
      {filtered.length === 0 && <p className="py-10 text-muted">{t.work.noProjectsForTag}</p>}
    </>
  );
}
