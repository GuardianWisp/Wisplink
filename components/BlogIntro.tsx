"use client";

import Reveal from "@/components/Reveal";
import { useLocale } from "./LocaleProvider";

export default function BlogIntro() {
  const { t } = useLocale();
  return (
    <Reveal>
      <span className="label">{t.blog.eyebrow}</span>
      <h1 className="heading mt-4 max-w-2xl">
        {t.blog.heading}
      </h1>
    </Reveal>
  );
}
