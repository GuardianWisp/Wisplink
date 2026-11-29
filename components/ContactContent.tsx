"use client";

import Reveal from "@/components/Reveal";
import CopyEmail from "@/components/CopyEmail";
import { HalfSection, NextLink, PageHero } from "./PageBlocks";
import { social, email } from "@/data/social";
import { useLocale } from "./LocaleProvider";

export default function ContactContent() {
  const { t } = useLocale();
  const { contact } = t;

  return (
    <>
      <PageHero label={`(${contact.eyebrow})`} title={contact.heading} />

      <div className="container-studio mt-10 md:mt-14">
        <dl className="meta-grid md:!grid-cols-3">
          {contact.details.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>

        <Reveal delay={0.1} className="win mt-8 md:mt-10">
          <div className="bar"><span>{contact.emailLabel}</span></div>
          <div className="p-6 md:p-10">
            <a
              href={`mailto:${email}`}
              className="block break-all font-display text-[clamp(1.25rem,4.5vw,3rem)] font-semibold leading-tight hover:text-wisp"
            >
              {email}
            </a>
            <CopyEmail />
          </div>
        </Reveal>
      </div>

      <HalfSection num={1} label={contact.socialLabel}>
        <ul>
          {social.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                target="_blank"
                rel="noreferrer noopener"
                className="line-item text-2xl hover:text-wisp md:text-4xl"
              >
                {item.label}
                <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </HalfSection>

      <NextLink label={`(${t.page.next})`} name={t.page.worksTitle} href="/work" />
    </>
  );
}
