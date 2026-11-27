"use client";

import { useState } from "react";
import { email } from "@/data/social";
import { useLocale } from "./LocaleProvider";

export default function CopyEmail() {
  const { t } = useLocale();
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const text = { idle: t.wisp.copyEmail, copied: t.wisp.copied, failed: t.wisp.copyFailed }[status];

  return (
    <button
      type="button"
      className="btn btn-dark mt-5"
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setStatus("copied");
        } catch {
          setStatus("failed");
        }
      }}
    >
      {text}
    </button>
  );
}
