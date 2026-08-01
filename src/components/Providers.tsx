"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  t as translate,
  tv as translateVal,
  type Locale,
} from "@/lib/i18n";

type Theme = "light" | "dark";

interface ThemeCtx {
  theme: Theme;
  toggleTheme: () => void;
}
interface LangCtx {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
  tv: (value?: string | null) => string;
}

const ThemeContext = createContext<ThemeCtx>({
  theme: "light",
  toggleTheme: () => {},
});
const LangContext = createContext<LangCtx>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: (k) => k,
  tv: (v) => v ?? "",
});

export function useTheme() {
  return useContext(ThemeContext);
}
export function useLang() {
  return useContext(LangContext);
}

function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function Providers({
  children,
  initialLocale,
  initialTheme,
}: {
  children: React.ReactNode;
  initialLocale: Locale;
  initialTheme: Theme;
}) {
  const router = useRouter();
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem("theme", theme);
    } catch {}
    document.cookie = `theme=${theme}; path=/; max-age=31536000`;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  const setLocale = useCallback(
    (l: Locale) => {
      setLocaleState(l);
      try {
        localStorage.setItem(LOCALE_COOKIE, l);
      } catch {}
      document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000`;
      if (typeof document !== "undefined") {
        document.documentElement.lang = l === "ru" ? "ru" : l === "en" ? "en" : "uz";
      }
      // Server komponentlari (statistika va h.k.) yangi tilda qayta render bo'lishi uchun
      router.refresh();
    },
    [router]
  );

  const t = useCallback((key: string) => translate(locale, key), [locale]);
  const tv = useCallback(
    (value?: string | null) => translateVal(locale, value),
    [locale]
  );

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <LangContext.Provider value={{ locale, setLocale, t, tv }}>
        {children}
      </LangContext.Provider>
    </ThemeContext.Provider>
  );
}
