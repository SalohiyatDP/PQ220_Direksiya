"use client";

import Link from "next/link";
import { formatArea } from "@/lib/utils";
import { useLang } from "@/components/Providers";

export interface ProjectRow {
  id: number;
  region: string;
  district: string;
  name: string;
  actualArea: number | null;
}

const td = "border border-slate-200 px-2 py-1.5 align-middle dark:border-slate-700";
const th =
  "border border-slate-300 bg-slate-100 px-2 py-2 text-left text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";

export function ProjectsGrid({ initialRows }: { initialRows: ProjectRow[] }) {
  const { t, tv } = useLang();
  const fa = (v: number | null) => formatArea(v, t("unit.ha"));
  const rows = initialRows;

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

      <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className={th}>№</th>
              <th className={`${th} min-w-[130px]`}>{t("col.region")}</th>
              <th className={`${th} min-w-[150px]`}>{t("col.district")}</th>
              <th className={`${th} min-w-[240px]`}>{t("proj.name")}</th>
              <th className={`${th} min-w-[120px] text-right`}>{t("proj.area")}</th>
              <th className={`${th} min-w-[130px] text-right`}>{t("col.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  {t("common.noData")}
                </td>
              </tr>
            ) : (
              rows.map((r, i) => (
                <tr
                  key={r.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <td className={`${td} text-center text-slate-400`}>{i + 1}</td>
                  <td className={`${td} text-slate-700 dark:text-slate-200`}>{tv(r.region) || "—"}</td>
                  <td className={`${td} text-slate-700 dark:text-slate-200`}>{tv(r.district) || "—"}</td>
                  <td className={`${td} font-medium text-slate-800 dark:text-slate-100`}>{r.name}</td>
                  <td className={`${td} text-right text-slate-700 dark:text-slate-200`}>{fa(r.actualArea)}</td>
                  <td className={td}>
                    <div className="flex items-center justify-end whitespace-nowrap">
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
