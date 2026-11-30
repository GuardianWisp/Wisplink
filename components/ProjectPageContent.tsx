"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import ProjectGallery from "./ProjectGallery";
import Reveal from "./Reveal";
import LanguageSwitcher from "./LanguageSwitcher";
import CaseCover from "./case/CaseCover";
import CaseBlockView from "./case/CaseBlockView";
import { HalfSection, NextLink, NumberedRows, PageHero } from "./PageBlocks";
import type { Project, ProjectWithContent } from "@/lib/projects";
import { useLocale } from "./LocaleProvider";

export type CaseSection = { title: string; body: ReactNode };

type Block =
  | { kind: "half"; label: string; body: ReactNode }
  | { kind: "full"; label: string; body: ReactNode };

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
  const w = t.work;

  const stageLabel = { soon: w.soonCase, concept: w.concept, demo: w.demo, done: w.caseLabel }[project.stage ?? "done"];
  const note =
    project.note ??
    (project.stage === "concept" ? w.conceptNote : project.stage === "soon" ? w.soonNote : project.stage === "demo" ? w.demoNote : "");

  // у кейсов с новой структурой мета как в макете, у остальных прежняя
  const meta = (
    project.work
      ? [
          { label: w.niche, value: project.category },
          { label: w.what, value: project.work },
          { label: w.city, value: project.city },
          { label: w.status, value: project.status },
        ]
      : [
          { label: w.client, value: project.client },
          { label: w.services, value: project.services.join(", ") },
          { label: w.software, value: project.software.join(", ") },
          { label: w.year, value: project.year },
        ]
  ).filter((item) => item.value);

  // Порядок: две текстовые секции, медиа, остальной текст, было → стало, что это даёт.
  const textBlock = (section: CaseSection, withChips: boolean): Block => ({
    kind: "half",
    label: section.title || w.aboutCase,
    body: (
      <>
        {section.body}
        {withChips && project.chips && (
          <ul className="case-chips">
            {project.chips.map((chip) => <li key={chip}>{chip}</li>)}
          </ul>
        )}
      </>
    ),
  });

  const media: Block[] = (project.blocks ?? []).map((block) => ({
    kind: "full",
    label: block.title,
    body: <CaseBlockView block={block} project={project} />,
  }));
  const gallery = (kind: "render" | "process", label: string, images: Project["renders"]): Block[] =>
    images.length
      ? [{ kind: "full", label, body: <ProjectGallery title={project.title} images={images} kind={kind} /> }]
      : [];

  const blocks: Block[] = [
    ...sections.slice(0, 2).map((s, i) => textBlock(s, i === 1)),
    ...media,
    ...gallery("render", w.renders, project.renders),
    ...sections.slice(2).map((s) => textBlock(s, false)),
    ...gallery("process", w.processHeading, project.process),
  ];
  if (project.was && project.now) {
    blocks.push({
      kind: "half",
      label: w.wasNow,
      body: (
        <div className="was-now">
          <p><b>({w.was})</b>{project.was}</p>
          <p><b>({w.now})</b>{project.now}</p>
        </div>
      ),
    });
  }
  if (project.gives?.length) {
    blocks.push({
      kind: "full",
      label: w.gives,
      body: <NumberedRows rows={project.gives} />,
    });
  }

  const isSite = project.coverType === "browser";
  const question =
    project.stage === "soon" || project.stage === "concept" || project.stage === "demo"
      ? w.ctaDemo
      : isSite ? w.ctaSite : w.ctaQuestion;

  return (
    <article>
      <div className="case-bar">
        <div className="container-studio flex items-center justify-between gap-3 py-3">
          <Link href="/work" className="pill pill-solid">{w.allWork}</Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="pill">
              <span className="mr-1 max-[400px]:hidden">{w.caseLabel}</span> {pad(position)} / {pad(total)}
            </span>
            <span className="pill"><LanguageSwitcher /></span>
          </div>
        </div>
      </div>

      <PageHero label={`(${stageLabel} · ${project.category})`} title={project.title} lead={project.summary} />
      {note && (
        <p className="container-studio mt-4">
          <span className="case-note">{note}</span>
        </p>
      )}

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
        <CaseCover project={project} />
      </Reveal>

      {/* номер идёт по порядку; повторные медиаблоки одного кейса тоже нумеруются */}
      {blocks.map((block, i) =>
        block.kind === "full" ? (
          <section key={`${i}-${block.label}`} className="container-studio sec">
            <h2 className="paren mb-5">({pad(i + 1)}) {block.label}</h2>
            {block.body}
          </section>
        ) : (
          <HalfSection key={`${i}-${block.label}`} num={i + 1} label={block.label}>
            {block.body}
          </HalfSection>
        )
      )}

      <section className="container-studio sec">
        <h2 className="cta-title">{question}</h2>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/contact" className="btn btn-go">{t.wisp.discuss}</Link>
          {project.url && (
            <a href={project.url} target="_blank" rel="noreferrer noopener" className="btn">{w.openSite}</a>
          )}
        </div>
      </section>

      <NextLink label={`(${w.nextProject})`} name={next.title} href={`/work/${next.slug}`} />
    </article>
  );
}
