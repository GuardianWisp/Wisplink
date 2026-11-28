"use client";

import Link from "next/link";
import SectionHead from "./SectionHead";
import { useLocale } from "./LocaleProvider";

export function WorkSectionHeading({ count, yearRange }: { count: number; yearRange: string }) {
  const { t } = useLocale();
  return (
    <SectionHead
      title={t.home.workHeading}
      note={`${count.toString().padStart(2, "0")} ${t.home.projectsSuffix} — ${yearRange}. ${t.wisp.dragHint}`}
    />
  );
}

export function HomeCta() {
  const { t } = useLocale();
  return (
    <section className="container-studio pt-20">
      <div className="win">
        <div className="bar"><span>contact.wisp</span></div>
        <div className="flex flex-col items-start gap-6 p-7 md:flex-row md:items-end md:justify-between md:p-10">
          <h2 className="heading">{t.home.ctaHeading}</h2>
          <Link href="/contact" className="btn btn-go shrink-0">{t.home.ctaButton}</Link>
        </div>
      </div>
    </section>
  );
}
