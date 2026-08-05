"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { roleLabel } from "@/lib/constants";
import { LOCALES, ACCENT_META, type Locale } from "@/lib/i18n";
import { useLang, useTheme } from "@/components/Providers";
import type { SessionPayload } from "@/lib/session";

export function Nav({ user }: { user: SessionPayload | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t, tv, locale, setLocale } = useLang();
  const { theme, toggleTheme, accent, setAccent } = useTheme();
  const [loggingOut, setLoggingOut] = useState(false);

  const isAdmin = user?.role === "ADMIN";

  const links = [
    { href: "/", label: t("nav.statistics") },
    ...(isAdmin ? [{ href: "/projects", label: t("nav.projects") }] : []),
    ...(isAdmin ? [{ href: "/plots", label: t("nav.plots") }] : []),
    ...(isAdmin ? [{ href: "/decisions", label: t("nav.land") }] : []),
    ...(isAdmin ? [{ href: "/users", label: t("nav.users") }] : []),
    ...(isAdmin ? [{ href: "/settings", label: t("nav.settings") }] : []),
  ];

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="ui-logo flex h-9 w-9 items-center justify-center bg-brand-600 text-sm font-bold text-white">
              YH
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {t("app.title")}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t("app.subtitle")}
              </div>
            </div>
          </div>
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "ui-navlink px-3 py-2 text-sm font-medium transition-colors",
                  isActive(l.href)
                    ? "bg-brand-600 text-white shadow-sm dark:bg-brand-500"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {/* Til tanlash */}
          <select
            aria-label={t("lang.label")}
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {LOCALES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.short}
              </option>
            ))}
          </select>

          {/* Rang temasi (palitra) tanlash */}
          <div
            className="hidden items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 sm:flex dark:border-slate-700 dark:bg-slate-800"
            title={t("accent.label")}
          >
            {ACCENT_META.map((a) => (
              <button
                key={a.code}
                onClick={() => setAccent(a.code)}
                title={t(a.labelKey)}
                aria-label={t(a.labelKey)}
                className={cn(
                  "h-5 w-5 rounded-full ring-offset-1 transition dark:ring-offset-slate-800",
                  accent === a.code
                    ? "ring-2 ring-slate-700 dark:ring-white"
                    : "ring-0 hover:scale-110"
                )}
                style={{ backgroundColor: a.swatch }}
              />
            ))}
          </div>

          {/* Tema tugmasi */}
          <button
            onClick={toggleTheme}
            title={theme === "dark" ? t("theme.toLight") : t("theme.toDark")}
            aria-label="theme"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 bg-white text-lg hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            <span aria-hidden>{theme === "dark" ? "☀️" : "🌙"}</span>
          </button>

          {user ? (
            <>
              <div className="hidden text-right sm:block">
                <div className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  {user.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {tv(roleLabel(user.role))}
                </div>
              </div>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {loggingOut ? t("nav.loggingOut") : t("nav.logout")}
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700"
            >
              {t("nav.login")}
            </Link>
          )}
        </div>
      </div>

      {/* Mobil menyu */}
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 dark:border-slate-800 md:hidden">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "ui-navlink whitespace-nowrap px-3 py-1.5 text-sm font-medium",
              isActive(l.href)
                ? "bg-brand-600 text-white dark:bg-brand-500"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            )}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
