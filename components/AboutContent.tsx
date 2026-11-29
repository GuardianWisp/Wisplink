"use client";

import RenderPlaceholder from "@/components/RenderPlaceholder";
import Reveal from "@/components/Reveal";
import { CtaBlock, HalfSection, NextLink, NumberedRows, PageHero } from "./PageBlocks";
import { useLocale } from "./LocaleProvider";
import { email, social } from "@/data/social";

const telegram = social.find((item) => item.label === "Telegram");

export default function AboutContent() {
  const { t, locale } = useLocale();
  const { about } = t;
  const cvHref = locale === "en" ? "/cv-en.pdf" : "/cv.pdf";
  const [lead, ...bio] = about.bio;

  return (
    <>
      <PageHero label={`(${about.eyebrow})`} title={about.heading} lead={lead} />

      <div className="container-studio sec">
        <div className="half !border-t-0 !pt-0">
          <Reveal>
            <div className="duotone relative mx-auto max-w-[480px] overflow-hidden md:mx-0">
              <RenderPlaceholder src="/images/portrait.webp" alt={about.portraitAlt} aspect="portrait" priority />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="self-end">
            <div className="big-text">
              {bio.map((paragraph) => (
                <p key={paragraph} className="mt-5 first:mt-0">{paragraph}</p>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href={cvHref} download className="btn btn-go">{about.downloadCv}</a>
              <a href={`mailto:${email}`} className="btn">{t.contact.emailLabel}</a>
              {telegram && (
                <a href={telegram.href} target="_blank" rel="noreferrer noopener" className="btn">
                  {telegram.label} ↗
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </div>

      <HalfSection num={1} label={about.experienceLabel}>
        <ul>
          {about.experience.map((item) => (
            <li key={item.role} className="line-item">
              <span className="text-lg md:text-xl">{item.role}</span>
              <span className="label">{item.years}</span>
            </li>
          ))}
        </ul>
      </HalfSection>

      <section id="services" className="container-studio sec scroll-mt-20">
        <h2 className="paren mb-4">(02) {about.servicesLabel}</h2>
        <Reveal>
          <NumberedRows rows={about.services.map((s) => ({ title: s.title, text: s.description }))} />
        </Reveal>
      </section>

      <HalfSection num={3} label={t.page.experienceAndSkills}>
        {[
          { label: about.skillsLabel, items: about.skills },
          { label: about.softwareLabel, items: about.software },
        ].map((group) => (
          <div key={group.label} className="mt-9 first:mt-0">
            <h3 className="label">{group.label}</h3>
            <ul className="mt-2 grid grid-cols-1 gap-x-5 sm:grid-cols-2">
              {group.items.map((item) => (
                <li key={item} className="line-item">{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </HalfSection>

      <CtaBlock question={t.home.ctaHeading} />
      <NextLink label={`(${t.page.next})`} name={t.nav.contact} href="/contact" />
    </>
  );
}
