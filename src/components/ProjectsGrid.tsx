"use client";

import { useState } from "react";
import Link from "next/link";
import { MASTER_PLAN_STATUSES } from "@/lib/constants";
import { formatArea } from "@/lib/utils";
import { useLang } from "@/components/Providers";

export interface ProjectRow {
  id: number;
  region: string;
  district: string;
  name: string;
  actualArea: number | null;
  masterPlan: string;
  lotsCount: number;
  notPlaced: number;
  inAuction: number;
  winner: number;
  dirty?: boolean;
  saving?: boolean;
}

const cellSelect =
  "w-full border-0 bg-transparent px-1 py-1.5 text-sm text-slate-800 focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400 dark:text-slate-100 dark:bg-slate-900 dark:focus:bg-slate-700";
const td = "border border-slate-200 px-2 py-1.5 align-middle dark:border-slate-700";
const th =
  "border border-slate-300 bg-slate-100 px-2 py-2 text-left text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";

export function ProjectsGrid({ initialRows }: { initialRows: ProjectRow[] }) {
  const { t, tv } = useLang();
  const fa = (v: number | null) => formatArea(v, t("unit.ha"));
  const [rows, setRows] = useState<ProjectRow[]>(initialRows);
  const [error, setError] = useState<string | null>(null);

  async function saveRow(id: number) {
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    setError(null);
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, saving: true } : r)));
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masterPlan: row.masterPlan }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || t("common.save"));
        setRows((rs) => rs.map((r) => (r.id === id ? { ...r, saving: false } : r)));
        return;
      }
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, dirty: false, saving: false } : r)));
    } catch {
      setError("Server error");
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, saving: false } : r)));
    }
  }

  const totalArea = rows.reduce((s, r) => s + (r.actualArea ?? 0), 0);

  return (
    <div className="space-y-3">
      <div>
        <h1 className="text-xl font-semibold text-slate-800 dark:text-white">
          {t("proj.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("plots.total")}: {rows.length} {t("common.pieces")} · {fa(totalArea)}
        </p>
      </div>

      {error ? (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className={th}>№</th>
              <th className={`${th} min-w-[130px]`}>{t("col.region")}</th>
              <th className={`${th} min-w-[150px]`}>{t("col.district")}</th>
              <th className={`${th} min-w-[240px]`}>{t("proj.name")}</th>
              <th className={`${th} min-w-[120px] text-right`}>{t("proj.area")}</th>
              <th className={`${th} min-w-[160px]`}>{t("proj.masterPlan")}</th>
              <th className={`${th} text-center`}>{t("proj.lots")}</th>
              <th className={`${th} min-w-[200px]`}>{t("proj.auction")}</th>
              <th className={`${th} min-w-[150px] text-right`}>{t("col.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-slate-400">
                  {t("common.noData")}
                </td>
              </tr>
            ) : (
              rows.map((r, i) => (
                <tr
                  key={r.id}
                  className={r.dirty ? "bg-amber-50/60 dark:bg-amber-900/20" : "hover:bg-slate-50 dark:hover:bg-slate-800/50"}
                >
                  <td className={`${td} text-center text-slate-400`}>{i + 1}</td>
                  <td className={`${td} text-slate-700 dark:text-slate-200`}>{tv(r.region) || "—"}</td>
                  <td className={`${td} text-slate-700 dark:text-slate-200`}>{tv(r.district) || "—"}</td>
                  <td className={`${td} font-medium text-slate-800 dark:text-slate-100`}>{r.name}</td>
                  <td className={`${td} text-right text-slate-700 dark:text-slate-200`}>{fa(r.actualArea)}</td>
                  <td className="border border-slate-200 p-0 align-middle dark:border-slate-700">
                    <select
                      className={cellSelect}
                      value={r.masterPlan}
                      onChange={(e) =>
                        setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, masterPlan: e.target.value, dirty: true } : x)))
                      }
                    >
                      {MASTER_PLAN_STATUSES.map((s) => (
                        <option key={s} value={s}>{tv(s)}</option>
                      ))}
                    </select>
                  </td>
                  <td className={`${td} text-center font-medium text-slate-700 dark:text-slate-200`}>{r.lotsCount}</td>
                  <td className={`${td} text-xs text-slate-600 dark:text-slate-300`}>
                    <div className="space-y-0.5">
                      <div>{r.notPlaced} {t("proj.notPlaced")}</div>
                      <div>{r.inAuction} {t("proj.inAuction")}</div>
                      <div>{r.winner} {t("proj.winner")}</div>
                    </div>
                  </td>
                  <td className={td}>
                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                      {r.dirty ? (
                        <button onClick={() => saveRow(r.id)} disabled={r.saving}
                          className="rounded bg-green-600 px-2 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-40">
                          {r.saving ? t("common.loading") : t("common.save")}
                        </button>
                      ) : null}
                      <Link href={`/projects/${r.id}`}
                        className="rounded bg-brand-600 px-3 py-1 text-xs font-medium text-white hover:bg-brand-700">
                        {t("common.view")}
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
