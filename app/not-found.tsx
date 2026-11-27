"use client";

import Link from "next/link";
import { useLocale } from "@/components/LocaleProvider";

export default function NotFound() {
  const { t } = useLocale();

  return (
    <div className="container-studio flex min-h-[70vh] flex-col justify-center py-24">
      <span className="label">404</span>
      <h1 className="heading mt-4 ">
        {t.notFound.heading}
      </h1>
      <p className="mt-6 max-w-md text-lg text-muted">{t.notFound.body}</p>
      <div className="mt-10 flex gap-6">
        <Link
          href="/"
          className="btn"
        >
          {t.notFound.backHome}
        </Link>
      </div>
    </div>
  );
}
