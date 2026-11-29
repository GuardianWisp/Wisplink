"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import ProjectGallery from "./ProjectGallery";
import RenderPlaceholder from "./RenderPlaceholder";
import Reveal from "./Reveal";
import LanguageSwitcher from "./LanguageSwitcher";
import { CtaBlock, HalfSection, NextLink, PageHero } from "./PageBlocks";
import type { Project, ProjectWithContent } from "@/lib/projects";
import { useLocale } from "./LocaleProvider";

export type CaseSection = { title: string; body: ReactNode };

export default function ProjectPageContent({
  project,
  next,
  position,
  total,
  sections,
}: {
  project: ProjectWithContent;
  next: Project;
  position: number;
  total: number;
  sections: CaseSection[];
}) {
  const { t } = useLocale();
  const pad = (n: number) => String(n).padStart(2, "0");

  const meta = [
    { label: t.work.client, value: project.client },
    { label: t.work.services, value: project.services.join(", ") },
    { label: t.work.software, value: project.software.join(", ") },
    { label: t.work.year, value: project.year },
  ].filter((item) => item.value);

  // Порядок как в кейсе: две текстовые секции, кадры, остальной текст, процесс.
  const text = (section: CaseSection, key: string) => ({
    key,
    label: section.title || t.work.aboutCase,
    body: section.body,
    media: null as ReactNode,
  });
  const media = (key: "render" | "process", label: string, images: Project["renders"]) =>
    images.length
      ? [{ key, label, body: null as ReactNode, media: <ProjectGallery title={project.title} images={images} kind={key} /> }]
      : [];
  const blocks = [
    ...sections.slice(0, 2).map((s, i) => text(s, `a${i}`)),
    ...media("render", t.work.renders, project.renders),
    ...sections.slice(2).map((s, i) => text(s, `b${i}`)),
    ...media("process", t.work.processHeading, project.process),
  ];

  return (
    <article>
      <div className="case-bar">
        <div className="container-studio flex items-center justify-between gap-3 py-3">
          <Link href="/work" className="pill pill-solid">{t.work.allWork}</Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="pill">
              <span className="mr-1 max-[400px]:hidden">{t.work.caseLabel}</span> {pad(position)} / {pad(total)}
            </span>
            <span className="pill"><LanguageSwitcher /></span>
          </div>
        </div>
      </div>

      <PageHero
        label={`(${t.work.caseLabel} · ${project.category})`}
        title={project.title}
        lead={project.summary}
      />

      <div className="container-studio mt-10 md:mt-14">
        <dl className="meta-grid">
          {meta.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <Reveal className="container-studio mt-8 md:mt-10" y={28}>
        <div className="case-cover">
          {project.hero ? (
            <RenderPlaceholder
              src={project.hero}
              alt={`${project.title} — ${t.gallery.renderAlt}`}
              aspect="landscape"
              natural
            />
          ) : (
            <RenderPlaceholder label={`${project.title} — ${t.gallery.fullscreenRender}`} aspect="wide" />
          )}
        </div>
      </Reveal>

      {blocks.map((block, i) =>
        block.media ? (
          <section key={block.key} className="container-studio sec">
            <h2 className="paren mb-5">({pad(i + 1)}) {block.label}</h2>
            {block.media}
          </section>
        ) : (
          <HalfSection key={block.key} num={i + 1} label={block.label}>
            {block.body}
          </HalfSection>
        )
      )}

      <CtaBlock question={t.work.ctaQuestion} />
      <NextLink label={`(${t.work.nextProject})`} name={next.title} href={`/work/${next.slug}`} />
    </article>
  );
}
