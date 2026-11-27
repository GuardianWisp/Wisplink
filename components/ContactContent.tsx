"use client";

import Reveal from "@/components/Reveal";
import CopyEmail from "@/components/CopyEmail";
import { social, email } from "@/data/social";
import { useLocale } from "./LocaleProvider";

export default function ContactContent() {
  const { t } = useLocale();
  const { contact } = t;

  return (
    <div className="container-studio py-16 md:py-24">
      <Reveal>
        <span className="label">{contact.eyebrow}</span>
        <h1 className="heading mt-4 max-w-2xl">
          {contact.heading}
        </h1>
      </Reveal>

      <Reveal delay={0.1} className="pane grad mt-10 rounded-bl-[34px] p-6 md:p-10">
        <span className="font-pixel text-base">{contact.emailLabel}</span>
        <a
          href={`mailto:${email}`}
          className="mt-3 block break-all font-display text-[clamp(1.15rem,4vw,2.75rem)] font-bold leading-tight"
        >
          {email}
        </a>
        <CopyEmail />
      </Reveal>

      <div className="mt-16 grid grid-cols-1 gap-12 border-t border-line pt-12 md:mt-20 md:grid-cols-12 md:gap-12 md:pt-16">
        <Reveal delay={0.05} className="md:col-span-6">
          <span className="label">{contact.detailsLabel}</span>
          <dl className="mt-5 flex flex-col gap-5">
            {contact.details.map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-1 border-t border-line pt-4 first:border-t-0 first:pt-0 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <dt className="label">{item.label}</dt>
                <dd className="text-base text-muted sm:max-w-xs sm:text-right">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={0.1} className="md:col-span-5 md:col-start-8">
          <span className="label">{contact.socialLabel}</span>
          <ul className="mt-5 flex flex-col gap-3">
            {social.map((item) => (
              <li
                key={item.label}
                className="border-t border-line pt-3 first:border-t-0 first:pt-0"
              >
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex justify-between font-pixel text-xl hover:text-wisp"
                >
                  {item.label}
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </div>
  );
}
