import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

// Sanani o'zbekcha formatda ko'rsatish (kun.oy.yil)
export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "—";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

// Maydonni (gektar) ko'rsatish. Birlik (ga/га/ha) tilга qarab uzatiladi.
export function formatArea(
  value: number | null | undefined,
  unit = "ga"
): string {
  if (value === null || value === undefined) return "—";
  return `${value.toLocaleString("uz-UZ", { maximumFractionDigits: 4 })} ${unit}`;
}

// Fayl hajmini o'qish uchun qulay formatga o'tkazish
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Yer turlari yig'indisi = amaldagi jami maydon (ga)
export function plotTotalArea(p: {
  areaEkin?: number | null;
  areaDaraxtzor?: number | null;
  areaYaylov?: number | null;
  areaBoshqa?: number | null;
}): number {
  return (
    (p.areaEkin ?? 0) +
    (p.areaDaraxtzor ?? 0) +
    (p.areaYaylov ?? 0) +
    (p.areaBoshqa ?? 0)
  );
}

// Sanani <input type="date"> uchun YYYY-MM-DD formatiga o'tkazish
export function toDateInput(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
