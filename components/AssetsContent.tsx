"use client";

import AssetVault from "./AssetVault";
import { CtaBlock, NextLink, PageHero } from "./PageBlocks";
import { useLocale } from "./LocaleProvider";

export default function AssetsContent() {
  const { t } = useLocale();
  return (
    <>
      <PageHero label={`(${t.nav.assets})`} title={t.assets.heading} lead={t.assets.note} />
      <AssetVault />
      <CtaBlock question={t.home.ctaHeading} />
      <NextLink label={`(${t.page.next})`} name={t.nav.about} href="/about" />
    </>
  );
}
