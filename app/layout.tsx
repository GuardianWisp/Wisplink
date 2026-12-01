import type { Metadata } from "next";
import "./globals.css";
import { siteUrl } from "@/lib/site";

/*
 * Публичные страницы отдаются как готовый HTML из lib/web и этот layout не используют.
 * Он нужен только админке /admin и странице 404.
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Никита Исаев", template: "%s — Никита Исаев" },
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
