"use client";

import { useState } from "react";
import Link from "next/link";
import {
  REGIONS,
  DEFAULT_REGION,
  NAMANGAN_DISTRICTS,
  MASTER_PLAN_STATUSES,
  DEFAULT_MASTER_PLAN,
} from "@/lib/constants";
import { formatArea } from "@/lib/utils";
import { useLang } from "@/components/Providers";

export interface ProjectRow {
  id: number;
  isNew?: boolean;
  dirty?: boolean;
  saving?: boolean;
  region: string;
  district: string;
  name: string;
  actualArea: number | null;
  masterPlan: string;
  lotsCount: number;
  notPlaced: number;
  inAuction: number;
  winner: number;
}

function blankRow(): ProjectRow {
  return {
    id: -(Date.now() * 1000 + Math.floor(Math.random() * 1000)),
    isNew: true,
    dirty: false,
    region: DEFAULT_REGION,
    district: "",
    name: "",
    actualArea: null,
    masterPlan: DEFAULT_MASTER_PLAN,
    lotsCount: 0,
    notPlaced: 0,
    inAuction: 0,
    winner: 0,
  };
}

const cellInput =
  "w-full border-0 bg-transparent px-2 py-1.5 text-sm text-slate-800 focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400 dark:text-slate-100 dark:focus:bg-slate-700";
const cellSelect =
  "w-full border-0 bg-transparent px-1 py-1.5 text-sm text-slate-800 focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400 dark:text-slate-100 dark:bg-slate-900 dark:focus:bg-slate-700";
const td = "border border-slate-200 p-0 align-middle dark:border-slate-700";
const th =
  "border border-slate-300 bg-slate-100 px-2 py-2 text-left text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";

function mpColor(v: string): string {
  if (v === "Ishlab chiqilgan")
    return "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300";
  if (v === "Jarayonda")
    return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";
  return "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
}

export function ProjectsGrid({ initialRows }: { initialRows: ProjectRow[] }) {
  const { t, tv } = useLang();
  const fa = (v: number | null) => formatArea(v, t("unit.ha"));
  const [rows, setRows] = useState<ProjectRow[]>(initialRows);
  const [error, setError] = useState<string | null>(null);

  function update(id: number, patch: Partial<ProjectRow>) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch, dirty: true } : r)));
  }
  function setField(id: number, field: keyof ProjectRow, value: string) {
    update(id, { [field]: value } as Partial<ProjectRow>);
  }
  function setNum(id: number, field: keyof ProjectRow, value: string) {
    const n = value === "" ? null : Number(value.replace(",", "."));
    update(id, { [field]: Number.isNaN(n) ? null : n } as Partial<ProjectRow>);
  }
  function addRow() {
    setRows((rs) => [...rs, blankRow()]);
  }

  async function saveRow(id: number) {
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    if (!row.name.trim()) {
      setError(t("proj.name"));
      return;
    }
    setError(null);
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, saving: true } : r)));
    const payload = {
      region: row.region,
      district: row.district,
      name: row.name,
      actualArea: row.actualArea,
      masterPlan: row.masterPlan,
    };
    try {
      const url = row.isNew ? "/api/projects" : `/api/projects/${row.id}`;
      const method = row.isNew ? "POST" : "PUT";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t("common.save"));
        setRows((rs) => rs.map((r) => (r.id === id ? { ...r, saving: false } : r)));
        return;
      }
      setRows((rs) =>
        rs.map((r) =>
          r.id === id ? { ...r, id: data.id, isNew: false, dirty: false, saving: false } : r
        )
      );
    } catch {
      setError("Server error");
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, saving: false } : r)));
    }
  }

  async function deleteRow(id: number) {
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    if (row.isNew) {
      setRows((rs) => rs.filter((r) => r.id !== id));
      return;
    }
    if (!confirm(t("common.delete") + "?")) return;
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || t("common.delete"));
        return;
      }
      setRows((rs) => rs.filter((r) => r.id !== id));
    } catch {
      setError("Server error");
    }
  }

  const totalArea = rows.reduce((s, r) => s + (r.actualArea ?? 0), 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800 dark:text-white">
            {t("proj.title")}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t("plots.total")}: {rows.length} {t("common.pieces")} · {fa(totalArea)}
          </p>
        </div>
        <button
          onClick={addRow}
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          {t("common.addRow")}
        </button>
      </div>

      {error ? (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <datalist id="proj-districts">
        {NAMANGAN_DISTRICTS.map((d) => (
          <option key={d} value={d} />
        ))}
      </datalist>

      <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className={th}>№</th>
              <th className={`${th} min-w-[130px]`}>{t("col.region")}</th>
              <th className={`${th} min-w-[150px]`}>{t("col.district")}</th>
              <th className={`${th} min-w-[220px]`}>{t("proj.name")}</th>
              <th className={`${th} min-w-[120px]`}>{t("proj.area")}</th>
              <th className={`${th} min-w-[150px]`}>{t("proj.masterPlan")}</th>
              <th className={`${th} text-center`}>{t("proj.lots")}</th>
              <th className={`${th} min-w-[200px]`}>{t("proj.auction")}</th>
              <th className={`${th} min-w-[160px] text-right`}>{t("col.actions")}</th>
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
                  className={r.dirty || r.isNew ? "bg-amber-50/60 dark:bg-amber-900/20" : "hover:bg-slate-50 dark:hover:bg-slate-800/50"}
                >
                  <td className={`${td} px-2 text-center text-slate-400`}>{i + 1}</td>
                  <td className={td}>
                    <select className={cellSelect} value={r.region}
                      onChange={(e) => setField(r.id, "region", e.target.value)}>
                      <option value="">—</option>
                      {REGIONS.map((rg) => (<option key={rg} value={rg}>{tv(rg)}</option>))}
                    </select>
                  </td>
                  <td className={td}>
                    <input list="proj-districts" className={cellInput} value={r.district}
                      onChange={(e) => setField(r.id, "district", e.target.value)} />
                  </td>
                  <td className={td}>
                    <input className={cellInput} value={r.name}
                      onChange={(e) => setField(r.id, "name", e.target.value)} />
                  </td>
                  <td className={td}>
                    <input type="number" step="0.0001" className={`${cellInput} text-right`}
                      value={r.actualArea ?? ""} onChange={(e) => setNum(r.id, "actualArea", e.target.value)} />
                  </td>
                  <td className={td}>
                    <select className={cellSelect} value={r.masterPlan}
                      onChange={(e) => setField(r.id, "masterPlan", e.target.value)}>
                      {MASTER_PLAN_STATUSES.map((s) => (<option key={s} value={s}>{tv(s)}</option>))}
                    </select>
                  </td>
                  <td className={`${td} px-2 text-center font-medium text-slate-700 dark:text-slate-200`}>
                    {r.lotsCount}
                  </td>
                  <td className={`${td} px-2 text-xs text-slate-600 dark:text-slate-300`}>
                    <div className="space-y-0.5 py-1">
                      <div>{r.notPlaced} {t("proj.notPlaced")}</div>
                      <div>{r.inAuction} {t("proj.inAuction")}</div>
                      <div>{r.winner} {t("proj.winner")}</div>
                    </div>
                  </td>
                  <td className={`${td} px-2`}>
                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                      <button onClick={() => saveRow(r.id)} disabled={r.saving || (!r.dirty && !r.isNew)}
                        className="rounded bg-green-600 px-2 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-40">
                        {r.saving ? t("common.loading") : t("common.save")}
                      </button>
                      {!r.isNew ? (
                        <Link href={`/projects/${r.id}`}
                          className="rounded bg-brand-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-brand-700">
                          {t("common.view")}
                        </Link>
                      ) : null}
                      <button onClick={() => deleteRow(r.id)}
                        className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-900/30">
                        ✕
                      </button>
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
