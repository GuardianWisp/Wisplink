"use client";

import { useEffect, useState } from "react";
import LazyVideo from "../LazyVideo";
import RenderPlaceholder from "../RenderPlaceholder";
import { Shot, SiteMock } from "./Devices";
import type { Project } from "@/lib/projects";
import { useLocale } from "../LocaleProvider";

/** Обложка кейса в окне. Вид зависит от coverType. */
export default function CaseCover({ project }: { project: Project }) {
  const { t } = useLocale();
  const type = project.coverType ?? "image";
  const alt = `${project.title} — ${t.gallery.renderAlt}`;

  // фоновый ролик тяжёлый: на небольших экранах берём лёгкий файл
  const [filmSrc, setFilmSrc] = useState<string | null>(null);
  useEffect(() => {
    if (type !== "film") return;
    const small = window.matchMedia("(max-width: 700px)").matches;
    setFilmSrc((small && project.heroSmall) || project.hero);
  }, [type, project.hero, project.heroSmall]);

  const objects = project.blocks?.find((block) => block.layout === "objects")?.items ?? [];
  const wideVideo = project.thumbFit === "cover";

  let content;
  let empty = false;
  if (type === "video" && project.hero) {
    content = (
      <div className={`cover-seq ${wideVideo ? "cover-seq-wide" : ""}`}>
        <LazyVideo src={project.hero} poster={project.heroPoster} label={alt} />
      </div>
    );
  } else if (type === "film" && project.hero) {
    content = (
      <div className="cover-film">
        {filmSrc && <LazyVideo src={filmSrc} poster={project.heroPoster} label={alt} />}
        {project.mock && (
          <div className="cover-film-text">
            <b>{project.mock.brand}</b>
            <h2>{project.mock.head}</h2>
            <p>{project.mock.sub}</p>
          </div>
        )}
      </div>
    );
  } else if (type === "browser" && project.hero) {
    content = <Shot src={project.hero} domain={project.domain} alt={alt} />;
  } else if (type === "objects" && objects.length) {
    content = (
      <div className="cover-objects">
        {objects.map((item) => (
          <figure key={item.src}>
            <LazyVideo src={item.src!} srcAlt={item.srcAlt} poster={item.poster} label={item.caption} />
            <figcaption>{item.label ?? item.caption}</figcaption>
          </figure>
        ))}
      </div>
    );
  } else if (type === "mock" && project.mock?.rows) {
    content = <SiteMock mock={project.mock} domain={project.domain} />;
  } else if (type === "image" && project.hero) {
    content = (
      // eslint-disable-next-line @next/next/no-img-element -- обложка своей пропорции
      <img src={project.hero} alt={alt} className="cover-img" />
    );
  } else {
    empty = true;
    content = <RenderPlaceholder label={`${project.title} — ${t.renderPlaceholder.comingSoon}`} aspect="landscape" />;
  }

  return (
    <div className="win">
      <div className="bar"><span>{project.slug}.wisp</span></div>
      <div
        className={`case-cover case-cover-${type}`}
        style={project.coverColor && !empty ? { background: project.coverColor } : undefined}
      >
        {content}
      </div>
    </div>
  );
}
