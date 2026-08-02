// Tema (palitra) bo'yicha vizual "shaxsiyat": ikonka to'plami va dashboard joylashuvi.
// Toza modul — client komponentlarda ishlatiladi.
import type { Accent } from "./i18n";

// Statistika kartochkalari uchun har bir temaning o'ziga xos ikonka to'plami.
// Kalitlar StatCard'lar (STAT_CARDS) bilan mos.
export const THEME_ICONS: Record<Accent, Record<string, string>> = {
  blue: {
    totalObjects: "🏗️",
    decreeArea: "📜",
    actualArea: "📐",
    diff: "⚖️",
    decisions: "📋",
    documents: "📎",
  },
  emerald: {
    totalObjects: "🌱",
    decreeArea: "📗",
    actualArea: "🗺️",
    diff: "➗",
    decisions: "✅",
    documents: "🗂️",
  },
  violet: {
    totalObjects: "🏛️",
    decreeArea: "📕",
    actualArea: "📊",
    diff: "🔀",
    decisions: "⚜️",
    documents: "📁",
  },
  rose: {
    totalObjects: "🏢",
    decreeArea: "📄",
    actualArea: "📏",
    diff: "🔻",
    decisions: "☑️",
    documents: "📃",
  },
};

export function themeIcon(accent: Accent, key: string): string {
  return THEME_ICONS[accent]?.[key] ?? THEME_ICONS.blue[key] ?? "•";
}

// Dashboard (statistika kartochkalari) joylashuvi — har temada boshqacha.
export const DASHBOARD_GRID: Record<Accent, string> = {
  blue: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
  emerald: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  violet: "grid-cols-2 lg:grid-cols-3",
  rose: "grid-cols-3 lg:grid-cols-6",
};

export function dashboardGrid(accent: Accent): string {
  return DASHBOARD_GRID[accent] ?? DASHBOARD_GRID.blue;
}

// Jarayon diagrammalari joylashuvi (panel gridi)
export const PROCESS_GRID: Record<Accent, string> = {
  blue: "lg:grid-cols-2",
  emerald: "lg:grid-cols-3",
  violet: "lg:grid-cols-2",
  rose: "lg:grid-cols-4",
};

export function processGrid(accent: Accent): string {
  return PROCESS_GRID[accent] ?? PROCESS_GRID.blue;
}
