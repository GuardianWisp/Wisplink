"use client";

import Link from "next/link";
import SectionHead from "./SectionHead";
import Reveal from "./Reveal";
import { useLocale } from "./LocaleProvider";

/** Четыре услуги карточками сразу под первым экраном. */
export function ServiceCards() {
  const { t } = useLocale();
  return (
    <section className="container-studio" aria-label={t.about.servicesLabel}>
      <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {t.about.services.map((service, i) => (
          <li key={service.title} className="flex">
            <Link href="/about#services" className="service-card">
              <span className="label">{String(i + 1).padStart(2, "0")}</span>
              <h2>{service.title}</h2>
              <p>{service.description}</p>
              <i aria-hidden="true">↘</i>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Крупное заявление: первая фраза яркая, продолжение приглушено. Текст — из «Обо мне». */
export function Statement() {
  const { t } = useLocale();
  const text = t.about.bio[t.about.bio.length - 1] ?? "";
  const cut = text.indexOf(". ") + 1;
  const facts = t.contact.details.filter((_, i) => i !== 1);

  return (
    <section className="container-studio sec">
      <Reveal>
        <span className="paren">({t.page.approach})</span>
        <p className="statement mt-4">
          {cut > 0 ? text.slice(0, cut) : text}
          {cut > 0 && <span>{text.slice(cut)}</span>}
        </p>
        <dl className="mt-10 flex flex-wrap gap-x-16 gap-y-6">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col-reverse gap-1">
              <dt className="label">({fact.label})</dt>
              <dd className="text-xl md:text-2xl">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}

export function HomeWorkHead({ count }: { count: number }) {
  const { t } = useLocale();
  return (
    <SectionHead
      num={1}
      title={t.page.worksTitle}
      note={`${count.toString().padStart(2, "0")} ${t.home.projectsSuffix}. ${t.page.worksLead}`}
    />
  );
}

export function AllWorksLink() {
  const { t } = useLocale();
  return <Link href="/work" className="btn mt-7">{t.page.allWorks}</Link>;
}
