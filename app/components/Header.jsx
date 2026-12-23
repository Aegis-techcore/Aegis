"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import LogoLink from "./LogoLink";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="aegis-header sticky top-0 z-50 w-full border-b border-brand-border bg-brand-bg/85 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <LogoLink showSlogan />

          <nav aria-label="Huvudmeny" className="aegis-header__nav hidden xl:flex items-center gap-2 text-sm font-bold">
            <a
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              className="rounded-xl px-3 py-2 text-brand-muted transition hover:bg-white/5 hover:text-white"
            >
              Hem
            </a>

            <a
              href="/tjanster"
              aria-current={pathname === "/tjanster" ? "page" : undefined}
              className="rounded-xl px-3 py-2 text-brand-muted transition hover:bg-white/5 hover:text-white"
            >
              Tjänster
            </a>

            <a
              href="/kalkylator"
              aria-current={pathname === "/kalkylator" ? "page" : undefined}
              className="rounded-xl px-3 py-2 text-brand-muted transition hover:bg-white/5 hover:text-white"
            >
              Kalkylator
            </a>

            <a
              href="/abonnemang"
              aria-current={pathname === "/abonnemang" ? "page" : undefined}
              className="rounded-xl px-3 py-2 text-brand-muted transition hover:bg-white/5 hover:text-white"
            >
              Abonnemang
            </a>

            <a
              href="/om-oss"
              aria-current={pathname === "/om-oss" ? "page" : undefined}
              className="rounded-xl px-3 py-2 text-brand-muted transition hover:bg-white/5 hover:text-white"
            >
              Om oss
            </a>

            <a
              href="/kontakt"
              aria-current={pathname === "/kontakt" ? "page" : undefined}
              className="rounded-xl px-4 py-2 text-brand-muted transition hover:bg-white/5 hover:text-white"
            >
              Kontakt
            </a>
          </nav>

          <div className="hidden xl:flex items-center gap-3">
            <a
              href="/bli-medlem"
              aria-current={pathname === "/bli-medlem" ? "page" : undefined}
              className="rounded-xl border border-brand-border px-4 py-2 text-sm font-bold text-white transition hover:border-brand-primary hover:text-brand-primary"
            >
              Bli medlem
            </a>

            <a
              href="/kund"
              aria-current={pathname === "/kund" ? "page" : undefined}
              className="rounded-xl bg-brand-primary px-4 py-2 text-sm font-black text-brand-bg shadow-lg shadow-brand-glow transition hover:bg-brand-primary-hover"
            >
              Kundportal
            </a>
          </div>

          <button
            type="button"
            onClick={() => setIsMenuOpen((current) => !current)}
            aria-expanded={isMenuOpen}
            aria-label="Öppna eller stäng meny"
            className="rounded-xl border border-brand-border px-4 py-3 text-sm font-black text-white transition hover:border-brand-primary hover:text-brand-primary xl:hidden"
          >
            {isMenuOpen ? "Stäng" : "Meny"}
          </button>
        </div>

        {isMenuOpen && (
          <nav aria-label="Mobilmeny" className="aegis-mobile-menu mt-4 rounded-2xl border border-brand-border bg-slate-950/95 p-4 shadow-xl shadow-brand-glow/10 xl:hidden">
            <div className="flex flex-col gap-2 text-sm font-bold">
              {[
                ["/", "Hem"],
                ["/tjanster", "Tjänster"],
                ["/kalkylator", "Projektkalkylator"],
                ["/abonnemang", "Abonnemang"],
                ["/om-oss", "Om oss"],
                ["/kontakt", "Kontakt"],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  onClick={() => setIsMenuOpen(false)}
                  className="rounded-xl px-4 py-3 text-brand-muted transition hover:bg-white/5 hover:text-white"
                >
                  {label}
                </a>
              ))}

              <div className="my-2 border-t border-brand-border" />

              <a
                href="/bli-medlem"
                onClick={() => setIsMenuOpen(false)}
                className="rounded-xl border border-brand-border px-4 py-3 text-center text-white transition hover:border-brand-primary hover:text-brand-primary"
              >
                Bli medlem
              </a>

              <a
                href="/kund"
                onClick={() => setIsMenuOpen(false)}
                className="rounded-xl bg-brand-primary px-4 py-3 text-center font-black text-brand-bg transition hover:bg-brand-primary-hover"
              >
                Kundportal
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}