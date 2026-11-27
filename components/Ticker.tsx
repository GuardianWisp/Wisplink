"use client";

import { usePathname } from "next/navigation";
import { isChromeFreePath } from "@/lib/site";
import { useLocale } from "./LocaleProvider";

export default function Ticker() {
  const pathname = usePathname();
  const { t } = useLocale();
  if (isChromeFreePath(pathname)) return null;
  const line = `WISPLINK ✦ ${t.personName} ✦ 3D ✦ AI ✦ UX/UI ✦ MOTION ✦ `.repeat(8);

  return (
    <div className="ticker" aria-hidden="true">
      <div>
        <span>{line}</span>
        <span>{line}</span>
      </div>
    </div>
  );
}
