import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_COOKIE,
  ACCENT_COOKIE,
  DEFAULT_ACCENT,
  isAccent,
  t as translate,
  tv as translateVal,
  type Locale,
  type Accent,
} from "./i18n";

// Server komponentlarida joriy tilni cookie'dan olish
export async function getLocale(): Promise<Locale> {
  const c = await cookies();
  const v = c.get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : DEFAULT_LOCALE;
}

export async function getServerTheme(): Promise<"light" | "dark"> {
  const c = await cookies();
  return c.get("theme")?.value === "dark" ? "dark" : "light";
}

export async function getServerAccent(): Promise<Accent> {
  const c = await cookies();
  const v = c.get(ACCENT_COOKIE)?.value;
  return isAccent(v) ? v : DEFAULT_ACCENT;
}

// Server komponentlari uchun tarjima yordamchilari
export async function getT() {
  const locale = await getLocale();
  return {
    locale,
    t: (key: string) => translate(locale, key),
    tv: (v?: string | null) => translateVal(locale, v),
  };
}
