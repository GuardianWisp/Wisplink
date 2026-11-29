"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { isChromeFreePath, showJournal } from "@/lib/site";
import { social, email } from "@/data/social";
import { useLocale } from "./LocaleProvider";
import LanguageSwitcher from "./LanguageSwitcher";

/** Плавающая шапка: логотип слева, язык и кнопка меню справа. Меню — на весь экран. */
export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { t } = useLocale();

  const links = [
    { href: "/work", label: t.nav.work },
    { href: "/assets", label: t.nav.assets },
    ...(showJournal ? [{ href: "/blog", label: t.nav.blog }] : []),
    { href: "/about", label: t.nav.about },
    { href: "/contact", label: t.nav.contact },
  ];

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // /links и /admin живут без шапки; у страницы кейса своя верхняя панель.
  if (isChromeFreePath(pathname) || pathname?.startsWith("/work/")) return null;

  return (
    <>
      <header className="pointer-events-none sticky top-0 z-[70]">
        <div className="container-studio flex items-center justify-between py-3">
          <Link href="/" className="pill pill-solid pointer-events-auto font-display !text-base font-bold" aria-label="Wisplink">
            <span>
              WISP<span className="text-[#04704a]">LINK</span>
            </span>
          </Link>
          <div className="pointer-events-auto flex items-center gap-2">
            <span className="pill"><LanguageSwitcher /></span>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? t.nav.menuCloseLabel : t.nav.menuOpenLabel}
              className="pill pill-solid gap-3"
            >
              {open ? t.nav.menuCloseText : t.nav.menuOpenText}
              <span className={`burger ${open ? "burger-open" : ""}`} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="site-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] overflow-y-auto bg-paper pt-20"
          >
            <div className="container-studio flex min-h-full flex-col justify-between gap-10 pb-8">
              <ul>
                {links.map((link, i) => (
                  <li key={link.href} className="border-b border-line-strong">
                    <Link href={link.href} onClick={() => setOpen(false)} className="menu-link">
                      <span className="label">{String(i + 1).padStart(2, "0")}</span>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-x-7 gap-y-2 text-sm text-muted">
                <a href={`mailto:${email}`} className="hover:text-wisp">{email}</a>
                {social.map((item) => (
                  <a key={item.label} href={item.href} target="_blank" rel="noreferrer noopener" className="hover:text-wisp">
                    {item.label} ↗
                  </a>
                ))}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
