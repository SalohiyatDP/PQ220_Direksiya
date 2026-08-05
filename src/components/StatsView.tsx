"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { useLang, useTheme } from "@/components/Providers";
import { formatArea } from "@/lib/utils";
import { statusKind } from "@/lib/constants";
import { printHtml } from "@/lib/export";
import { themeIcon, dashboardGrid, processGrid } from "@/lib/theme";
import {
  DEFAULT_STATS_SETTINGS,
  PROCESS_ITEMS,
  LAND_ITEMS,
  basisShown,
  basisItemShown,
  type StatsSettings,
  type StatCard,
} from "@/lib/settings";

export interface StatRow {
  value: string;
  count: number;
  area: number;
  kind: "done" | "progress" | "todo" | "none";
}
export interface ProcessBlock {
  titleKey: string;
  rows: StatRow[];
}
export interface StatsData {
  totalObjects: number;
  decreeSum: number;
  actualSum: number;
  farqSum: number;
  decisionCount: number;
  docCount: number;
  processes: ProcessBlock[];
  landTypes: { label: string; area: number }[];
  preTypes: { label: string; area: number }[];
  ccBreakdown: { toSubmit: number; submitted: number; changed: number };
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
      id: number;
      projectName: string;
      landUser: string;
      decree: number;
      actual: number;
      farq: number;
      reserveStatus: string;
      allocationStatus: string;
    }[];
  }[];
  basisGroups: {
    id: string;
    name: string;
    totalObjects: number;
    decreeSum: number;
    actualSum: number;
    processes: ProcessBlock[];
  }[];
  projects: {
    id: number;
    region: string;
    district: string;
    name: string;
    actualArea: number;
  }[];
  projectsSummary: {
    totalProjects: number;
    totalLots: number;
    placed: number;
    notPlaced: number;
    sold: number;
    sumTotal: number;
    sumExpected: number;
  };
}

// Ranglar: kerak emas=kulrang, kiritish lozim=qizil, kiritildi=sariq, chiqdi=yashil
function segColor(kind: string): string {
  if (kind === "done") return "#10b981";
  if (kind === "todo") return "#ef4444";
  if (kind === "progress") return "#f59e0b";
  return "#94a3b8";
}
function badgeCls(kind: string): string {
  switch (kind) {
    case "done":
      return "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300";
    case "todo":
      return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300";
    case "progress":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";
    default:
      return "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
  }
}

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
      className={`ui-card ui-card-hover border border-slate-200 bg-gradient-to-br ${gradient} p-4 dark:border-slate-800`}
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

function ProcessDonut({ rows }: { rows: StatRow[] }) {
  const { t, tv } = useLang();
  const fa = (v: number) => formatArea(v, t("unit.ha"));
  const [hovered, setHovered] = useState<number | null>(null);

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
  const segs = rows.map((row) => ({ ...row, color: segColor(row.kind) }));
  let offset = 0;

  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none"
            className="stroke-slate-100 dark:stroke-slate-800" strokeWidth={stroke} />
          {total > 0 &&
            segs.map((seg, i) => {
              const len = (segValue(seg) / total) * C;
              const el = (
                <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none"
                  stroke={seg.color}
                  strokeWidth={hovered === i ? stroke + 4 : stroke}
                  strokeDasharray={`${len} ${C - len}`}
                  strokeDashoffset={-offset}
                  opacity={hovered === null || hovered === i ? 1 : 0.35}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  style={{ transition: "opacity .15s, stroke-width .15s", cursor: "pointer" }} />
              );
              offset += len;
              return el;
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-800 dark:text-white">{pct}%</span>
          <span className="text-[10px] text-slate-400">
            {byArea ? fa(areaTotal) : total}
          </span>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-1.5">
        {segs.map((seg, i) => (
          <li key={i}
            className={`flex items-center justify-between gap-2 rounded-md px-2 py-1 text-sm transition-colors ${hovered === i ? "bg-slate-100 dark:bg-slate-800" : ""}`}
            onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: seg.color }} />
              <span className="truncate text-slate-700 dark:text-slate-200">{tv(seg.value)}</span>
            </span>
            <span className="shrink-0 whitespace-nowrap font-medium text-slate-800 dark:text-slate-100">
              {seg.count} · {fa(seg.area)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HBarList({ items }: { items: { label: string; value: number; sub?: string }[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="space-y-2.5">
      {items.map((it, i) => (
        <div key={i} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
          <div className="mb-1 flex items-center justify-between gap-2 text-sm">
            <span className="truncate text-slate-700 dark:text-slate-200">{it.label}</span>
            <span className="shrink-0 whitespace-nowrap font-medium text-slate-800 dark:text-slate-100">{it.sub}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-400 transition-all duration-500"
              style={{ width: `${(it.value / max) * 100}%`, opacity: hovered === null || hovered === i ? 1 : 0.5 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="ui-card border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</h3>
      {children}
    </div>
  );
}

export function StatsView({
  data,
  settings = DEFAULT_STATS_SETTINGS,
}: {
  data: StatsData;
  settings?: StatsSettings;
}) {
  const { t, tv } = useLang();
  const { accent } = useTheme();
  const fa = (v: number) => formatArea(v, t("unit.ha"));
  const visibility = settings.sections;
  const dc = settings.detailItems; // batafsil jadval ustunlari
  const detailColSpan =
    1 +
    (dc.user ? 1 : 0) +
    (dc.decree ? 1 : 0) +
    (dc.actual ? 1 : 0) +
    (dc.diff ? 1 : 0) +
    (dc.reserve ? 1 : 0) +
    (dc.allocation ? 1 : 0);
  const [tab, setTab] = useState<"general" | "basis" | "projects">("general");

  // Uch ustunli tahlil qatoridan nechta panel ko'rinishini hisoblaymiz
  const analyticsShown =
    (visibility.landTypes ? 1 : 0) +
    (visibility.preReserve ? 1 : 0) +
    (visibility.byDistrict ? 1 : 0);
  const analyticsGrid =
    analyticsShown >= 3
      ? "lg:grid-cols-3"
      : analyticsShown === 2
      ? "lg:grid-cols-2"
      : "lg:grid-cols-1";

  // Faol bo'lmagan tab tanlangan bo'lsa, umumiy tabga qaytamiz
  const activeTab =
    (tab === "basis" && !visibility.basisTab) ||
    (tab === "projects" && !visibility.projectsTab)
      ? "general"
      : tab;

  const allCards: { key: StatCard; icon: string; label: string; value: React.ReactNode; gradient: string }[] = [
    { key: "totalObjects", icon: "🏗️", label: t("stats.totalObjects"), value: data.totalObjects, gradient: "from-blue-50 to-white dark:from-slate-800 dark:to-slate-900" },
    { key: "decreeArea", icon: "📜", label: t("stats.decreeArea"), value: fa(data.decreeSum), gradient: "from-emerald-50 to-white dark:from-slate-800 dark:to-slate-900" },
    { key: "actualArea", icon: "📐", label: t("stats.actualArea"), value: fa(data.actualSum), gradient: "from-teal-50 to-white dark:from-slate-800 dark:to-slate-900" },
    { key: "diff", icon: "⚖️", label: t("stats.diff"), value: fa(data.farqSum), gradient: "from-amber-50 to-white dark:from-slate-800 dark:to-slate-900" },
    { key: "decisions", icon: "📋", label: t("stats.decisions"), value: data.decisionCount, gradient: "from-violet-50 to-white dark:from-slate-800 dark:to-slate-900" },
    { key: "documents", icon: "📎", label: t("stats.documents"), value: data.docCount, gradient: "from-sky-50 to-white dark:from-slate-800 dark:to-slate-900" },
  ];
  const cards = allCards.filter((c) => settings.cards[c.key]);

  const ccNotes: string[] = [];
  if (data.ccBreakdown.toSubmit > 0)
    ccNotes.push(`${fa(data.ccBreakdown.toSubmit)} ${t("stats.ccToSubmit")}`);
  if (data.ccBreakdown.submitted > 0)
    ccNotes.push(`${fa(data.ccBreakdown.submitted)} ${t("stats.ccSubmitted")}`);
  if (data.ccBreakdown.changed > 0)
    ccNotes.push(`${fa(data.ccBreakdown.changed)} ${t("stats.ccChanged")}`);

  function onExportPdf() {
    const esc = (v: unknown) =>
      String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const cardsHtml = `<div class="cards">${cards
      .map((c) => `<div class="card"><div class="l">${esc(c.label)}</div><div class="v">${esc(c.value)}</div></div>`)
      .join("")}</div>`;
    const procTable = (block: ProcessBlock) =>
      `<h2>${esc(t(block.titleKey))}</h2><table><tr><th>${esc(t("col.status"))}</th><th class="r">${esc(
        t("common.pieces")
      )}</th><th class="r">${esc(t("unit.ha"))}</th></tr>${block.rows
        .map(
          (r) =>
            `<tr><td><span class="dot" style="background:${segColor(
              r.kind
            )}"></span>${esc(tv(r.value))}</td><td class="r">${r.count}</td><td class="r">${esc(
              fa(r.area)
            )}</td></tr>`
        )
        .join("")}</table>`;
    const H = (s: string) => `<h2>${esc(s)}</h2>`;
    const cardsPart = visibility.cards ? cardsHtml : "";

    // Loyihalar bo'yicha umumiy hisobot
    const ps = data.projectsSummary;
    const sumCols = [
      { k: "projects", l: t("stats.sumProjects"), v: String(ps.totalProjects), r: false },
      { k: "lots", l: t("stats.sumLots"), v: String(ps.totalLots), r: false },
      { k: "placed", l: t("stats.sumPlaced"), v: String(ps.placed), r: false },
      { k: "notPlaced", l: t("stats.sumNotPlaced"), v: String(ps.notPlaced), r: false },
      { k: "sold", l: t("stats.sumSold"), v: String(ps.sold), r: false },
      { k: "total", l: t("stats.sumTotal"), v: ps.sumTotal.toLocaleString("ru-RU"), r: true },
      { k: "expected", l: t("stats.sumExpected"), v: ps.sumExpected.toLocaleString("ru-RU"), r: true },
    ].filter((c) => settings.summaryItems[c.k as keyof typeof settings.summaryItems]);
    const summaryPart =
      visibility.projectsTab && visibility.projSummary && sumCols.length
        ? `${H(t("stats.projSummary"))}<table><tr>${sumCols
            .map((c) => `<th${c.r ? ' class="r"' : ""}>${esc(c.l)}</th>`)
            .join("")}</tr><tr>${sumCols
            .map((c) => `<td${c.r ? ' class="r"' : ""}>${esc(c.v)}</td>`)
            .join("")}</tr></table>`
        : "";

    // Jarayon bosqichlari
    const generalProc = visibility.processes
      ? data.processes.filter((_, i) => settings.processes[PROCESS_ITEMS[i]]).map(procTable).join("")
      : "";

    // Yer turlari / avvaldan zaxirada
    const typesTable = (title: string, items: { label: string; area: number }[]) =>
      `${H(title)}<table><tr><th>${esc(t("col.category"))}</th><th class="r">${esc(t("unit.ha"))}</th></tr>${items
        .map((x) => `<tr><td>${esc(tv(x.label))}</td><td class="r">${esc(fa(x.area))}</td></tr>`)
        .join("")}</table>`;
    const landPart = visibility.landTypes
      ? typesTable(t("stats.landTypesArea"), data.landTypes.filter((_, i) => settings.landTypes[LAND_ITEMS[i]]))
      : "";
    const prePart = visibility.preReserve
      ? typesTable(t("stats.preReserve"), data.preTypes.filter((_, i) => settings.preReserve[LAND_ITEMS[i]])) +
        (ccNotes.length ? `<div class="muted">${esc(t("stats.ofWhich"))}: ${ccNotes.map(esc).join("; ")}</div>` : "")
      : "";

    // Hududlar kesimida
    const dCount = settings.districtItems.count;
    const dArea = settings.districtItems.area;
    const districtsHtml = visibility.byDistrict
      ? `${H(t("stats.byDistrict"))}<table><tr><th>${esc(t("col.district"))}</th>${dCount ? `<th class="r">${esc(t("col.count"))}</th>` : ""}${dArea ? `<th class="r">${esc(t("col.area"))}</th>` : ""}</tr>${data.districts
          .map((d) => `<tr><td>${esc(`${d.region ? tv(d.region) + " " : ""}${tv(d.district)}`)}</td>${dCount ? `<td class="r">${d.count}</td>` : ""}${dArea ? `<td class="r">${esc(fa(d.area))}</td>` : ""}</tr>`)
          .join("")}</table>`
      : "";

    // Batafsil jadval (hududlar bo'yicha guruhlangan)
    const detailPart = visibility.detail
      ? (() => {
          const th =
            `<th>${esc(t("col.object"))}</th>` +
            (dc.user ? `<th>${esc(t("col.user"))}</th>` : "") +
            (dc.decree ? `<th class="r">${esc(t("col.decreeArea"))}</th>` : "") +
            (dc.actual ? `<th class="r">${esc(t("col.actualArea"))}</th>` : "") +
            (dc.diff ? `<th class="r">${esc(t("col.diff"))}</th>` : "") +
            (dc.reserve ? `<th>${esc(t("col.reserve"))}</th>` : "") +
            (dc.allocation ? `<th>${esc(t("col.allocation"))}</th>` : "");
          const body = data.detail
            .map((g) => {
              const head = `<tr class="grp"><td colspan="${detailColSpan}"><b>${esc(`${g.region ? tv(g.region) + " — " : ""}${tv(g.district)}`)}</b> (${g.items.length})</td></tr>`;
              const rows = g.items
                .map(
                  (it) =>
                    `<tr><td>${esc(it.projectName)}</td>` +
                    (dc.user ? `<td>${esc(it.landUser)}</td>` : "") +
                    (dc.decree ? `<td class="r">${esc(fa(it.decree))}</td>` : "") +
                    (dc.actual ? `<td class="r">${esc(fa(it.actual))}</td>` : "") +
                    (dc.diff ? `<td class="r">${esc(fa(it.farq))}</td>` : "") +
                    (dc.reserve ? `<td>${esc(tv(it.reserveStatus))}</td>` : "") +
                    (dc.allocation ? `<td>${esc(tv(it.allocationStatus))}</td>` : "") +
                    `</tr>`
                )
                .join("");
              const tot =
                `<tr class="tot"><td><b>${esc(t("plots.jami"))}</b></td>` +
                (dc.user ? `<td></td>` : "") +
                (dc.decree ? `<td class="r"><b>${esc(fa(g.decree))}</b></td>` : "") +
                (dc.actual ? `<td class="r"><b>${esc(fa(g.actual))}</b></td>` : "") +
                (dc.diff ? `<td class="r"><b>${esc(fa(g.actual - g.decree))}</b></td>` : "") +
                (dc.reserve ? `<td></td>` : "") +
                (dc.allocation ? `<td></td>` : "") +
                `</tr>`;
              return head + rows + tot;
            })
            .join("");
          return `${H(t("stats.detailTitle"))}<table><tr>${th}</tr>${body}</table>`;
        })()
      : "";

    // Asoslar bo'yicha
    const basisPart = visibility.basisTab
      ? `${H(t("stats.tabBasis"))}<table><tr><th>${esc(t("col.basis"))}</th><th class="r">${esc(t("stats.totalObjects"))}</th><th class="r">${esc(t("stats.decreeArea"))}</th><th class="r">${esc(t("stats.actualArea"))}</th></tr>${data.basisGroups
          .filter((b) => basisShown(settings, b.id))
          .map((b) => `<tr><td>${esc(b.name)}</td><td class="r">${b.totalObjects}</td><td class="r">${esc(fa(b.decreeSum))}</td><td class="r">${esc(fa(b.actualSum))}</td></tr>`)
          .join("")}</table>`
      : "";

    // Loyihalar ro'yxati
    const projListPart = visibility.projectsTab
      ? `${H(t("proj.title"))}<table><tr><th>#</th><th>${esc(t("col.region"))}</th><th>${esc(t("col.district"))}</th><th>${esc(t("proj.name"))}</th><th class="r">${esc(t("proj.area"))}</th></tr>${data.projects
          .map((p, i) => `<tr><td>${i + 1}</td><td>${esc(tv(p.region))}</td><td>${esc(tv(p.district))}</td><td>${esc(p.name)}</td><td class="r">${esc(fa(p.actualArea))}</td></tr>`)
          .join("")}</table>`
      : "";

    const html =
      `<h1>${esc(t("stats.title"))}</h1><div class="muted">${esc(t("stats.subtitle"))} · ${new Date().toLocaleDateString()}</div>` +
      cardsPart +
      summaryPart +
      generalProc +
      landPart +
      prePart +
      districtsHtml +
      detailPart +
      basisPart +
      projListPart;
    printHtml(t("stats.title"), html);
  }

  const tabBtn = (key: "general" | "basis" | "projects", label: string) => (
    <button
      onClick={() => setTab(key)}
      className={`ui-tab px-4 py-2 text-sm font-medium transition-colors ${
        tab === key
          ? "bg-brand-600 text-white"
          : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{t("stats.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t("stats.subtitle")}</p>
        </div>
        <button
          onClick={onExportPdf}
          className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300"
        >
          ⬇ {t("stats.exportPdf")}
        </button>
      </div>

      {visibility.basisTab || visibility.projectsTab ? (
        <div className="flex flex-wrap gap-2">
          {tabBtn("general", t("stats.tabGeneral"))}
          {visibility.projectsTab ? tabBtn("projects", t("proj.title")) : null}
          {visibility.basisTab ? tabBtn("basis", t("stats.tabBasis")) : null}
        </div>
      ) : null}

      {activeTab === "general" ? (
        <div className="space-y-6">
          {visibility.cards ? (
            <div className={`grid gap-3 ${dashboardGrid(accent)}`}>
              {cards.map((c, i) => (
                <StatCard key={i} {...c} icon={themeIcon(accent, c.key)} />
              ))}
            </div>
          ) : null}

          {visibility.processes ? (
            <div>
              <h2 className="mb-1 text-base font-semibold text-slate-700 dark:text-slate-200">
                {t("stats.processStages")}
              </h2>
              <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">{t("stats.processHint")}</p>
              <div className={`grid grid-cols-1 gap-4 ${processGrid(accent)}`}>
                {data.processes
                  .filter((_, i) => settings.processes[PROCESS_ITEMS[i]])
                  .map((p, i) => (
                    <Panel key={i} title={t(p.titleKey)}>
                      {p.rows.length === 0 ? (
                        <div className="py-6 text-center text-sm text-slate-400">{t("common.noData")}</div>
                      ) : (
                        <ProcessDonut rows={p.rows} />
                      )}
                    </Panel>
                  ))}
              </div>
            </div>
          ) : null}

          {analyticsShown > 0 ? (
            <div className={`grid grid-cols-1 gap-4 ${analyticsGrid}`}>
              {visibility.landTypes ? (
                <Panel title={t("stats.landTypesArea")}>
                  <HBarList items={data.landTypes.filter((_, i) => settings.landTypes[LAND_ITEMS[i]]).map((x) => ({ label: tv(x.label), value: x.area, sub: fa(x.area) }))} />
                </Panel>
              ) : null}
              {visibility.preReserve ? (
                <Panel title={t("stats.preReserve")}>
                  <HBarList items={data.preTypes.filter((_, i) => settings.preReserve[LAND_ITEMS[i]]).map((x) => ({ label: tv(x.label), value: x.area, sub: fa(x.area) }))} />
                  {ccNotes.length > 0 ? (
                    <div className="mt-3 border-t border-slate-100 pt-2 dark:border-slate-800">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {t("stats.ofWhich")}:
                      </span>
                      <ul className="mt-1 space-y-0.5">
                        {ccNotes.map((n, i) => (
                          <li key={i} className="text-xs text-slate-500 dark:text-slate-400">• {n}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </Panel>
              ) : null}
              {visibility.byDistrict ? (
                <Panel title={t("stats.byDistrict")}>
                  <HBarList items={data.districts.map((x) => ({
                    label: `${x.region ? tv(x.region) + " " : ""}${tv(x.district)}`,
                    value: x.area,
                    sub: [
                      settings.districtItems.count ? `${x.count} ${t("common.pieces")}` : "",
                      settings.districtItems.area ? fa(x.area) : "",
                    ].filter(Boolean).join(" · "),
                  }))} />
                </Panel>
              ) : null}
            </div>
          ) : null}

          {visibility.detail ? (
          <div className="overflow-hidden ui-card border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t("stats.detailTitle")}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-800/60">
                  <tr>
                    <th className="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">{t("col.object")}</th>
                    {dc.user ? <th className="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">{t("col.user")}</th> : null}
                    {dc.decree ? <th className="px-3 py-2.5 text-right font-semibold text-slate-600 dark:text-slate-300">{t("col.decreeArea")}</th> : null}
                    {dc.actual ? <th className="px-3 py-2.5 text-right font-semibold text-slate-600 dark:text-slate-300">{t("col.actualArea")}</th> : null}
                    {dc.diff ? <th className="px-3 py-2.5 text-right font-semibold text-slate-600 dark:text-slate-300">{t("col.diff")}</th> : null}
                    {dc.reserve ? <th className="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">{t("col.reserve")}</th> : null}
                    {dc.allocation ? <th className="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">{t("col.allocation")}</th> : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.detail.length === 0 ? (
                    <tr><td colSpan={detailColSpan} className="px-4 py-8 text-center text-slate-400">{t("common.noData")}</td></tr>
                  ) : (
                    data.detail.map((g) => (
                      <Fragment key={g.district}>
                        <tr className="bg-brand-50 dark:bg-slate-800">
                          <td colSpan={detailColSpan} className="px-3 py-2 text-sm font-semibold text-brand-800 dark:text-brand-300">
                            {g.region ? `${tv(g.region)} — ` : ""}{tv(g.district)} ({g.items.length} {t("common.pieces")})
                          </td>
                        </tr>
                        {g.items.map((it, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="px-3 py-2">
                              <Link
                                href={`/plots/${it.id}`}
                                className="font-medium text-brand-700 hover:underline dark:text-brand-300"
                              >
                                {it.projectName}
                              </Link>
                            </td>
                            {dc.user ? <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{it.landUser}</td> : null}
                            {dc.decree ? <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-200">{fa(it.decree)}</td> : null}
                            {dc.actual ? <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-200">{fa(it.actual)}</td> : null}
                            {dc.diff ? <td className={`px-3 py-2 text-right ${it.farq !== 0 ? "text-amber-600 dark:text-amber-400" : "text-slate-400"}`}>{fa(it.farq)}</td> : null}
                            {dc.reserve ? <td className="px-3 py-2"><span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${badgeCls(statusKind(it.reserveStatus))}`}>{tv(it.reserveStatus)}</span></td> : null}
                            {dc.allocation ? <td className="px-3 py-2"><span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${badgeCls(statusKind(it.allocationStatus))}`}>{tv(it.allocationStatus)}</span></td> : null}
                          </tr>
                        ))}
                        <tr className="bg-slate-50 font-medium text-slate-700 dark:bg-slate-800/40 dark:text-slate-200">
                          <td className="px-3 py-2">{t("plots.jami")} ({g.district})</td>
                          {dc.user ? <td className="px-3 py-2"></td> : null}
                          {dc.decree ? <td className="px-3 py-2 text-right">{fa(g.decree)}</td> : null}
                          {dc.actual ? <td className="px-3 py-2 text-right">{fa(g.actual)}</td> : null}
                          {dc.diff ? <td className="px-3 py-2 text-right">{fa(g.actual - g.decree)}</td> : null}
                          {dc.reserve ? <td className="px-3 py-2"></td> : null}
                          {dc.allocation ? <td className="px-3 py-2"></td> : null}
                        </tr>
                      </Fragment>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          ) : null}
        </div>
      ) : activeTab === "projects" ? (
        <div className="space-y-4">
        {/* Loyihalar bo'yicha umumiy hisobot */}
        {visibility.projSummary ? (
          <div className="ui-card grid grid-cols-2 gap-3 border border-slate-200 bg-white p-4 sm:grid-cols-4 lg:grid-cols-7 dark:border-slate-800 dark:bg-slate-900">
            {[
              { k: "projects", l: t("stats.sumProjects"), v: data.projectsSummary.totalProjects },
              { k: "lots", l: t("stats.sumLots"), v: data.projectsSummary.totalLots },
              { k: "placed", l: t("stats.sumPlaced"), v: data.projectsSummary.placed },
              { k: "notPlaced", l: t("stats.sumNotPlaced"), v: data.projectsSummary.notPlaced },
              { k: "sold", l: t("stats.sumSold"), v: data.projectsSummary.sold },
              { k: "total", l: t("stats.sumTotal"), v: data.projectsSummary.sumTotal.toLocaleString("ru-RU") },
              { k: "expected", l: t("stats.sumExpected"), v: data.projectsSummary.sumExpected.toLocaleString("ru-RU") },
            ]
              .filter((c) => settings.summaryItems[c.k as keyof typeof settings.summaryItems])
              .map((c, i) => (
                <div key={i} className="text-center">
                  <div className="text-xl font-bold text-slate-800 dark:text-white">{c.v}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{c.l}</div>
                </div>
              ))}
          </div>
        ) : null}
        {/* Loyihalar ro'yxati (ommaviy statistika) */}
        <div className="overflow-hidden ui-card ui-table border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {t("proj.title")}
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t("plots.total")}: {data.projects.length} {t("common.pieces")} ·{" "}
              {fa(data.projects.reduce((s, p) => s + p.actualArea, 0))}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr>
                  <th className="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">№</th>
                  <th className="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">{t("col.region")}</th>
                  <th className="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">{t("col.district")}</th>
                  <th className="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">{t("proj.name")}</th>
                  <th className="px-3 py-2.5 text-right font-semibold text-slate-600 dark:text-slate-300">{t("proj.area")}</th>
                  <th className="px-3 py-2.5 text-right font-semibold text-slate-600 dark:text-slate-300">{t("col.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.projects.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">{t("common.noData")}</td></tr>
                ) : (
                  data.projects.map((p, i) => (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="px-3 py-2 text-slate-400">{i + 1}</td>
                      <td className="px-3 py-2 text-slate-700 dark:text-slate-200">{tv(p.region) || "—"}</td>
                      <td className="px-3 py-2 text-slate-700 dark:text-slate-200">{tv(p.district) || "—"}</td>
                      <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-100">{p.name}</td>
                      <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-200">{fa(p.actualArea)}</td>
                      <td className="px-3 py-2 text-right">
                        <Link
                          href={`/projects/${p.id}/stats`}
                          className="rounded bg-brand-600 px-3 py-1 text-xs font-medium text-white hover:bg-brand-700"
                        >
                          {t("common.view")}
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        </div>
      ) : (
        /* Asoslar bo'yicha tahlil */
        <div className="space-y-5">
          {data.basisGroups.length === 0 ? (
            <div className="ui-card border border-slate-200 bg-white p-8 text-center text-sm text-slate-400 dark:border-slate-800 dark:bg-slate-900">
              {t("common.noData")}
            </div>
          ) : (
            data.basisGroups.filter((b) => basisShown(settings, b.id)).map((b, bi) => (
              <div key={bi} className="ui-card border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-800 dark:text-white">{b.name}</h3>
                  <div className="flex flex-wrap gap-4 text-sm">
                    {basisItemShown(settings, b.id, "objects") ? <span className="text-slate-500 dark:text-slate-400">{t("stats.totalObjects")}: <b className="text-slate-800 dark:text-slate-100">{b.totalObjects}</b></span> : null}
                    {basisItemShown(settings, b.id, "decree") ? <span className="text-slate-500 dark:text-slate-400">{t("stats.decreeArea")}: <b className="text-slate-800 dark:text-slate-100">{fa(b.decreeSum)}</b></span> : null}
                    {basisItemShown(settings, b.id, "actual") ? <span className="text-slate-500 dark:text-slate-400">{t("stats.actualArea")}: <b className="text-slate-800 dark:text-slate-100">{fa(b.actualSum)}</b></span> : null}
                  </div>
                </div>
                {basisItemShown(settings, b.id, "processes") ? (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {b.processes
                    .filter((_, i) => settings.processes[PROCESS_ITEMS[i]])
                    .map((p, i) => (
                    <div key={i} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                      <h4 className="mb-2 text-sm font-medium text-slate-600 dark:text-slate-300">{t(p.titleKey)}</h4>
                      {p.rows.length === 0 ? (
                        <div className="py-4 text-center text-xs text-slate-400">{t("common.noData")}</div>
                      ) : (
                        <ProcessDonut rows={p.rows} />
                      )}
                    </div>
                  ))}
                </div>
                ) : null}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
