"use client";

import WorkList, { WorkRows } from "./WorkList";
import { CtaBlock, NextLink, PageHero } from "./PageBlocks";
import type { Project } from "@/lib/projects";
import { useLocale } from "./LocaleProvider";

export default function WorksContent({ projects }: { projects: Project[] }) {
  const { t } = useLocale();
  const ready = projects.filter((p) => p.stage !== "soon");
  const soon = projects.filter((p) => p.stage === "soon");
  return (
    <>
      <PageHero label={`(${t.page.worksTitle} · ${ready.length})`} title={t.page.worksTitle} lead={t.page.worksLead} />
      <div className="container-studio pt-12 md:pt-16">
        <WorkList projects={ready} view="grid" />
      </div>
      {soon.length > 0 && (
        <section className="container-studio sec">
          <h2 className="paren mb-4">({t.work.inDev})</h2>
          <WorkRows projects={soon} />
        </section>
      )}
      <CtaBlock question={t.home.ctaHeading} />
      <NextLink label={`(${t.page.next})`} name={t.nav.contact} href="/contact" />
    </>
  );
}
