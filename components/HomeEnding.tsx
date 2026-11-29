"use client";

import { CtaBlock, NextLink } from "./PageBlocks";
import { useLocale } from "./LocaleProvider";

export default function HomeEnding() {
  const { t } = useLocale();
  return (
    <>
      <CtaBlock question={t.home.ctaHeading} />
      <NextLink label={`(${t.page.next})`} name={t.nav.about} href="/about" />
    </>
  );
}
