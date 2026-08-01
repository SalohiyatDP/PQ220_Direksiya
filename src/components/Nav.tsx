"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { roleLabel } from "@/lib/constants";
import type { SessionPayload } from "@/lib/session";

export function Nav({ user }: { user: SessionPayload }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const isAdmin = user.role === "ADMIN";

  const links = [
    { href: "/", label: "Statistika" },
    ...(isAdmin ? [{ href: "/plots", label: "Yer uchastkalari" }] : []),
    ...(isAdmin ? [{ href: "/decisions", label: "Qarorlar" }] : []),
    ...(isAdmin ? [{ href: "/users", label: "Foydalanuvchilar" }] : []),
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
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-brand-600 text-sm font-bold text-white">
              YH
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-slate-800">
                Yer uchastkalari hisobi
              </div>
              <div className="text-xs text-slate-500">Namangan direksiyasi</div>
            </div>
          </div>
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive(l.href)
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <div className="text-sm font-medium text-slate-800">
              {user.name}
            </div>
            <div className="text-xs text-slate-500">{roleLabel(user.role)}</div>
          </div>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            {loggingOut ? "Chiqilmoqda..." : "Chiqish"}
          </button>
        </div>
      </div>

      {/* Mobil menyu */}
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 md:hidden">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium",
              isActive(l.href)
                ? "bg-brand-50 text-brand-700"
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
