
"use client";

import { useState } from "react";
import Link from "next/link";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Events", href: "/events" },
  { label: "Gallery", href: "/gallery" },
  { label: "Notifications", href: "/notifications" },
  { label: "Join a club", href: "/clubs" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const desktopLink =
    "group relative inline-flex items-center py-2 text-sm font-light !text-white transition-colors duration-300 hover:!text-[#79DDF3] focus-visible:!text-[#79DDF3]";

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
      <nav aria-label="Main navigation" className="mx-auto max-w-6xl">
        <div className="flex min-h-16 items-center justify-between gap-3 px-5 py-3 sm:px-7">
          <Link
            href="/"
            aria-label="IET Clubs home"
            className="shrink-0"
            onClick={() => setMenuOpen(false)}
          >
            <span className="font-display text-xl font-bold tracking-tight text-white">
              IET<span className="text-[#79DDF3]">.</span>
            </span>

            <span className="ml-2 hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-white/75 sm:inline">
              The Living Campus
            </span>
          </Link>

          {/* Desktop navigation */}
          <div className="hidden items-center gap-5 md:flex lg:gap-7">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={desktopLink}
              >
                {item.label}

                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-[2px] origin-left scale-x-0 rounded-full bg-[#79DDF3] shadow-[0_0_8px_#79DDF3,0_0_16px_rgba(121,221,243,0.7)] transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                />
              </Link>
            ))}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/35 bg-transparent text-white transition duration-300 hover:border-[#79DDF3] hover:text-[#AEEFFF] hover:shadow-[0_0_14px_rgba(121,221,243,0.35)] md:hidden"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true" className="text-xl">
              {menuOpen ? "×" : "☰"}
            </span>
          </button>
        </div>

        {/* Mobile navigation */}
        {menuOpen && (
          <div
            id="mobile-navigation"
            className="mt-3 overflow-hidden rounded-2xl border border-white/10 bg-transparent pb-3 pt-2 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-light !text-white transition-colors duration-300 hover:!text-[#79DDF3] focus-visible:!text-[#79DDF3]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
