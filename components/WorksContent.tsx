"use client";

import WorkList from "./WorkList";
import { CtaBlock, NextLink, PageHero } from "./PageBlocks";
import type { Project } from "@/lib/projects";
import { useLocale } from "./LocaleProvider";

export default function WorksContent({ projects }: { projects: Project[] }) {
  const { t } = useLocale();
  return (
    <>
      <PageHero label="(Wisplink)" title={t.page.worksTitle} lead={t.page.worksLead} />
      <div className="container-studio pt-12 md:pt-16">
        <WorkList projects={projects} initialView="list" />
      </div>
      <CtaBlock question={t.home.ctaHeading} />
      <NextLink label={`(${t.page.next})`} name={t.nav.contact} href="/contact" />
    </>
  );
}
