"use client";

import { Fragment, useState } from "react";
import { useLang } from "@/components/Providers";
import { formatArea } from "@/lib/utils";

export interface StatRow {
  value: string;
  count: number;
  area: number;
  kind: "done" | "progress" | "none";
}
export interface StatsData {
  totalObjects: number;
  decreeSum: number;
  actualSum: number;
  farqSum: number;
  decisionCount: number;
  docCount: number;
  processes: { titleKey: string; rows: StatRow[] }[];
  landTypes: { label: string; area: number }[];
  preTypes: { label: string; area: number }[];
  districts: {
    district: string;
    region: string;
    count: number;
    area: number;
    decree: number;
  }[];
  detail: {
    district: string;
    region: string;
    decree: number;
    actual: number;
    items: {
      projectName: string;
      landUser: string;
      decree: number;
      actual: number;
      farq: number;
      reserveStatus: string;
      allocationStatus: string;
    }[];
  }[];
}

const PROGRESS_COLORS = ["#3b82f6", "#f59e0b", "#8b5cf6", "#06b6d4"];
function segColor(kind: string, progressIdx: number): string {
  if (kind === "done") return "#10b981";
  if (kind === "none") return "#94a3b8";
  return PROGRESS_COLORS[progressIdx % PROGRESS_COLORS.length];
}

/* ------------------------------- Stat card ------------------------------- */
function StatCard({
  icon,
  label,
  value,
  gradient,
}: {
  icon: string;
  label: string;
  value: string | number;
  gradient: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-gradient-to-br ${gradient} p-4 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800`}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/70 text-xl shadow-sm dark:bg-slate-900/50">
          <span aria-hidden>{icon}</span>
        </div>
        <div className="min-w-0">
          <div className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">
            {label}
          </div>
          <div className="truncate text-xl font-bold text-slate-900 dark:text-white">
            {value}
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Donut --------------------------------- */
function ProcessDonut({
  rows,
}: {
  rows: StatRow[];
}) {
  const { tv } = useLang();
  const [hovered, setHovered] = useState<number | null>(null);

  // Foiz va segmentlar gektar (maydon) bo'yicha hisoblanadi.
  // Agar umumiy maydon 0 bo'lsa, obyektlar soniga qaytamiz.
  const areaTotal = rows.reduce((s, r) => s + r.area, 0);
  const byArea = areaTotal > 0;
  const total = byArea ? areaTotal : rows.reduce((s, r) => s + r.count, 0);
  const doneVal = rows
    .filter((r) => r.kind === "done")
    .reduce((s, r) => s + (byArea ? r.area : r.count), 0);
  const pct = total > 0 ? Math.round((doneVal / total) * 100) : 0;
  const segValue = (r: StatRow) => (byArea ? r.area : r.count);

  const size = 132;
  const stroke = 16;
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;

  let progressIdx = -1;
  const segs = rows.map((row) => {
    if (row.kind === "progress") progressIdx += 1;
    return { ...row, color: segColor(row.kind, progressIdx) };
  });

  let offset = 0;

  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            className="stroke-slate-100 dark:stroke-slate-800"
            strokeWidth={stroke}
          />
          {total > 0 &&
            segs.map((seg, i) => {
              const len = (segValue(seg) / total) * C;
              const el = (
                <circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={hovered === i ? stroke + 4 : stroke}
                  strokeDasharray={`${len} ${C - len}`}
                  strokeDashoffset={-offset}
                  opacity={hovered === null || hovered === i ? 1 : 0.35}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  style={{ transition: "opacity .15s, stroke-width .15s", cursor: "pointer" }}
                />
              );
              offset += len;
              return el;
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-800 dark:text-white">
            {pct}%
          </span>
          <span className="text-[10px] text-slate-400">
            {byArea ? formatArea(areaTotal) : total}
          </span>
        </div>
      </div>

      <ul className="min-w-0 flex-1 space-y-1.5">
        {segs.map((seg, i) => (
          <li
            key={i}
            className={`flex items-center justify-between gap-2 rounded-md px-2 py-1 text-sm transition-colors ${
              hovered === i ? "bg-slate-100 dark:bg-slate-800" : ""
            }`}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: seg.color }}
              />
              <span className="truncate text-slate-700 dark:text-slate-200">
                {tv(seg.value)}
              </span>
            </span>
            <span className="shrink-0 whitespace-nowrap font-medium text-slate-800 dark:text-slate-100">
              {seg.count} · {formatArea(seg.area)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------------- HBar list ------------------------------- */
function HBarList({
  items,
}: {
  items: { label: string; value: number; sub?: string }[];
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="space-y-2.5">
      {items.length === 0 ? (
        <div className="py-4 text-center text-sm text-slate-400">—</div>
      ) : (
        items.map((it, i) => (
          <div
            key={i}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <div className="mb-1 flex items-center justify-between gap-2 text-sm">
              <span className="truncate text-slate-700 dark:text-slate-200">
                {it.label}
              </span>
              <span className="shrink-0 whitespace-nowrap font-medium text-slate-800 dark:text-slate-100">
                {it.sub}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-400 transition-all duration-500"
                style={{
                  width: `${(it.value / max) * 100}%`,
                  opacity: hovered === null || hovered === i ? 1 : 0.5,
                }}
              />
            </div>
          </div>
        ))
      )}
    </div>
  );
}

/* --------------------------------- Panel ---------------------------------- */
function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
        {title}
      </h3>
      {children}
    </div>
  );
}

/* --------------------------------- Main ----------------------------------- */
export function StatsView({ data }: { data: StatsData }) {
  const { t, tv } = useLang();

  const cards = [
    { icon: "🏗️", label: t("stats.totalObjects"), value: data.totalObjects, gradient: "from-blue-50 to-white dark:from-slate-800 dark:to-slate-900" },
    { icon: "📜", label: t("stats.decreeArea"), value: formatArea(data.decreeSum), gradient: "from-emerald-50 to-white dark:from-slate-800 dark:to-slate-900" },
    { icon: "📐", label: t("stats.actualArea"), value: formatArea(data.actualSum), gradient: "from-teal-50 to-white dark:from-slate-800 dark:to-slate-900" },
    { icon: "⚖️", label: t("stats.diff"), value: formatArea(data.farqSum), gradient: "from-amber-50 to-white dark:from-slate-800 dark:to-slate-900" },
    { icon: "📋", label: t("stats.decisions"), value: data.decisionCount, gradient: "from-violet-50 to-white dark:from-slate-800 dark:to-slate-900" },
    { icon: "📎", label: t("stats.documents"), value: data.docCount, gradient: "from-sky-50 to-white dark:from-slate-800 dark:to-slate-900" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          {t("stats.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("stats.subtitle")}
        </p>
      </div>

      {/* Ko'rsatkich kartalari */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((c, i) => (
          <StatCard key={i} {...c} />
        ))}
      </div>

      {/* Jarayon bosqichlari - doiraviy grafiklar */}
      <div>
        <h2 className="mb-1 text-base font-semibold text-slate-700 dark:text-slate-200">
          {t("stats.processStages")}
        </h2>
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
          {t("stats.processHint")}
        </p>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {data.processes.map((p, i) => (
            <Panel key={i} title={t(p.titleKey)}>
              {p.rows.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-400">
                  {t("common.noData")}
                </div>
              ) : (
                <ProcessDonut rows={p.rows} />
              )}
            </Panel>
          ))}
        </div>
      </div>

      {/* Yer turlari, avvaldan zaxirada, tumanlar */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel title={t("stats.landTypesArea")}>
          <HBarList
            items={data.landTypes.map((x) => ({
              label: tv(x.label),
              value: x.area,
              sub: formatArea(x.area),
            }))}
          />
        </Panel>
        <Panel title={t("stats.preReserve")}>
          <HBarList
            items={data.preTypes.map((x) => ({
              label: tv(x.label),
              value: x.area,
              sub: formatArea(x.area),
            }))}
          />
        </Panel>
        <Panel title={t("stats.byDistrict")}>
          <HBarList
            items={data.districts.map((x) => ({
              label: x.district,
              value: x.area,
              sub: `${x.count} ${t("common.pieces")} · ${formatArea(x.area)}`,
            }))}
          />
        </Panel>
      </div>

      {/* Batafsil jadval */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {t("stats.detailTitle")}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-800/60">
              <tr>
                {[
                  t("col.object"),
                  t("col.user"),
                  t("col.decreeArea"),
                  t("col.actualArea"),
                  t("col.diff"),
                  t("col.reserve"),
                  t("col.allocation"),
                ].map((h, i) => (
                  <th
                    key={i}
                    className={`px-3 py-2.5 font-semibold text-slate-600 dark:text-slate-300 ${
                      i >= 2 && i <= 4 ? "text-right" : "text-left"
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.detail.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    {t("common.noData")}
                  </td>
                </tr>
              ) : (
                data.detail.map((g) => (
                  <Fragment key={g.district}>
                    <tr className="bg-brand-50 dark:bg-slate-800">
                      <td
                        colSpan={7}
                        className="px-3 py-2 text-sm font-semibold text-brand-800 dark:text-brand-300"
                      >
                        {g.region ? `${g.region} — ` : ""}
                        {g.district} ({g.items.length} {t("common.pieces")})
                      </td>
                    </tr>
                    {g.items.map((it, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      >
                        <td className="px-3 py-2 text-slate-800 dark:text-slate-100">
                          {it.projectName}
                        </td>
                        <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                          {it.landUser}
                        </td>
                        <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-200">
                          {formatArea(it.decree)}
                        </td>
                        <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-200">
                          {formatArea(it.actual)}
                        </td>
                        <td
                          className={`px-3 py-2 text-right ${
                            it.farq !== 0
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-slate-400"
                          }`}
                        >
                          {formatArea(it.farq)}
                        </td>
                        <td className="px-3 py-2">
                          <span className="inline-flex rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">
                            {tv(it.reserveStatus)}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <span className="inline-flex rounded-full bg-teal-100 px-2 py-0.5 text-xs font-medium text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
                            {tv(it.allocationStatus)}
                          </span>
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-medium text-slate-700 dark:bg-slate-800/40 dark:text-slate-200">
                      <td className="px-3 py-2" colSpan={2}>
                        {t("plots.jami")} ({g.district})
                      </td>
                      <td className="px-3 py-2 text-right">{formatArea(g.decree)}</td>
                      <td className="px-3 py-2 text-right">{formatArea(g.actual)}</td>
                      <td className="px-3 py-2 text-right">
                        {formatArea(g.decree - g.actual)}
                      </td>
                      <td className="px-3 py-2" colSpan={2}></td>
                    </tr>
                  </Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
