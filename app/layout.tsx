import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/tektur/500.css";
import "@fontsource/tektur/600.css";
import "@fontsource/tektur/700.css";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { LocaleProvider } from "@/components/LocaleProvider";
import SkipLink from "@/components/SkipLink";
import { siteUrl } from "@/lib/site";
import { personJsonLd, websiteJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Wisplink — AI-дизайнер, фриланс",
    template: "%s — Wisplink",
  },
  description:
    "Wisplink — портфолио AI-дизайнера на фрилансе. AI-ускоренный процесс, 3D-дизайн и интерфейсы для клиентов, которые ценят точность и сдержанность.",
  keywords: [
    "AI дизайнер",
    "AI дизайн",
    "3D графика",
    "UX/UI дизайн",
    "фрилансер AI",
    "генеративный дизайн",
  ],
  openGraph: {
    title: "Wisplink — AI-дизайнер, фриланс",
    description:
      "Фрилансер, держащий AI в центре процесса. Избранные работы по UX/UI и 3D.",
    url: siteUrl,
    siteName: "Wisplink",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Wisplink — AI-дизайнер, фриланс",
    description:
      "Фрилансер, держащий AI в центре процесса. Избранные работы по UX/UI и 3D.",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className="flex min-h-screen flex-col bg-paper text-ink antialiased font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([personJsonLd(), websiteJsonLd()]),
          }}
        />
          <LocaleProvider>
            <SkipLink />
            <Nav />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer />
          </LocaleProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
