"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import Reveal from "./Reveal";
import { useLocale } from "./LocaleProvider";

/** Крупный заголовок. Длинные названия набираются меньшим кеглем. */
export function MegaTitle({ children }: { children: string }) {
  const long = children.length > 12;
  return <h1 className={`mega ${long ? "mega-long" : ""}`}>{children}</h1>;
}

/** Первый экран внутренней страницы: (метка), заголовок, крупный лид. */
export function PageHero({ label, title, lead }: { label: string; title: string; lead?: string }) {
  return (
    <header className="container-studio pt-8 md:pt-14">
      <span className="paren">{label}</span>
      <div className="mt-4">
        <MegaTitle>{title}</MegaTitle>
      </div>
      {lead && <p className="lead mt-6 md:mt-8">{lead}</p>}
    </header>
  );
}

/** Секция «метка слева, содержимое справа». */
export function HalfSection({
  num,
  label,
  id,
  children,
}: {
  num?: number;
  label: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="container-studio sec scroll-mt-24">
      <Reveal className="half">
        <h2 className="paren">
          {num !== undefined && <span>({String(num).padStart(2, "0")}) </span>}
          {label}
        </h2>
        <div className="min-w-0">{children}</div>
      </Reveal>
    </section>
  );
}

/** Нумерованные строки с разделителями. */
export function NumberedRows({ rows }: { rows: { title: string; text: string }[] }) {
  return (
    <ol className="rows">
      {rows.map((row, i) => (
        <li key={`${row.title}-${i}`}>
          <span className="label">{String(i + 1).padStart(2, "0")}</span>
          <h3>{row.title}</h3>
          <p>{row.text}</p>
        </li>
      ))}
    </ol>
  );
}

export function CtaBlock({ question }: { question: string }) {
  const { t } = useLocale();
  return (
    <section className="container-studio sec">
      <Reveal>
        <h2 className="cta-title">{question}</h2>
        <Link href="/contact" className="btn btn-go mt-7">{t.wisp.discuss}</Link>
      </Reveal>
    </section>
  );
}

/** Большая ссылка на следующую страницу в конце. */
export function NextLink({ label, name, href }: { label: string; name: string; href: string }) {
  return (
    <section className="container-studio sec">
      <Link href={href} className="next-link">
        <span className="paren">{label}</span>
        <strong className={name.length > 14 ? "next-long" : ""}>
          {name} <i aria-hidden="true">→</i>
        </strong>
      </Link>
    </section>
  );
}
