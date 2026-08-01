import { Fragment } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { Card, CardHeader, Badge } from "@/components/ui";
import { formatArea, plotTotalArea } from "@/lib/utils";
import {
  LAND_TYPES,
  RESERVE_STATUSES,
  ALLOCATION_STATUSES,
  CATEGORY_CHANGE_STATUSES,
  ALLOC543_STATUSES,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <Card className="p-4">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-slate-800">{value}</div>
      {sub ? <div className="mt-1 text-xs text-slate-400">{sub}</div> : null}
    </Card>
  );
}

function BarTable({
  title,
  rows,
  unit,
}: {
  title: string;
  rows: { label: string; count: number; area?: number }[];
  unit: "count" | "area";
}) {
  const max =
    Math.max(1, ...rows.map((r) => (unit === "area" ? r.area ?? 0 : r.count))) ||
    1;
  return (
    <Card>
      <CardHeader title={title} />
      <div className="divide-y divide-slate-100">
        {rows.length === 0 ? (
          <div className="px-4 py-6 text-center text-sm text-slate-400">
            Ma'lumot yo'q
          </div>
        ) : (
          rows.map((r) => {
            const v = unit === "area" ? r.area ?? 0 : r.count;
            return (
              <div key={r.label} className="px-4 py-2.5">
                <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                  <span className="text-slate-700">{r.label}</span>
                  <span className="whitespace-nowrap font-medium text-slate-800">
                    {r.count} ta
                    {unit === "area" ? ` · ${formatArea(r.area ?? 0)}` : ""}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-brand-500"
                    style={{ width: `${(v / max) * 100}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}

type PlotLite = {
  region: string | null;
  district: string | null;
  projectName: string;
  landUser: string;
  areaDecree: number | null;
  areaEkin: number | null;
  areaDaraxtzor: number | null;
  areaYaylov: number | null;
  areaBoshqa: number | null;
  preEkin: number | null;
  preDaraxtzor: number | null;
  preYaylov: number | null;
  preBoshqa: number | null;
  reserveStatus: string;
  allocationStatus: string;
  categoryChangeStatus: string | null;
  alloc543Status: string | null;
  landCategory: string | null;
};

function statusRows(
  list: PlotLite[],
  field: keyof PlotLite,
  statuses: readonly string[]
) {
  return statuses
    .map((s) => {
      const items = list.filter((p) => (p[field] ?? "") === s);
      return {
        label: s,
        count: items.length,
        area: items.reduce((sum, p) => sum + plotTotalArea(p), 0),
      };
    })
    .filter((r) => r.count > 0);
}

export default async function DashboardPage() {
  const user = await getCurrentUser();

  const [plots, docCount, decisionCount] = await Promise.all([
    prisma.landPlot.findMany({
      orderBy: [{ district: "asc" }, { projectName: "asc" }],
      select: {
        region: true,
        district: true,
        projectName: true,
        landUser: true,
        areaDecree: true,
        areaEkin: true,
        areaDaraxtzor: true,
        areaYaylov: true,
        areaBoshqa: true,
        preEkin: true,
        preDaraxtzor: true,
        preYaylov: true,
        preBoshqa: true,
        reserveStatus: true,
        allocationStatus: true,
        categoryChangeStatus: true,
        alloc543Status: true,
        landCategory: true,
      },
    }),
    prisma.document.count(),
    prisma.decision.count(),
  ]);

  const list = plots as PlotLite[];
  const total = list.length;
  const decreeSum = list.reduce((s, p) => s + (p.areaDecree ?? 0), 0);
  const actualSum = list.reduce((s, p) => s + plotTotalArea(p), 0);
  const farqSum = decreeSum - actualSum;

  const reserveRows = statusRows(list, "reserveStatus", RESERVE_STATUSES);
  const allocationRows = statusRows(list, "allocationStatus", ALLOCATION_STATUSES);
  const categoryRows = statusRows(
    list,
    "categoryChangeStatus",
    CATEGORY_CHANGE_STATUSES
  );
  const alloc543Rows = statusRows(list, "alloc543Status", ALLOC543_STATUSES);

  const landTypeRows = LAND_TYPES.map((t) => ({
    label: t.label,
    count: 0,
    area: list.reduce(
      (s, p) => s + ((p[t.key as keyof PlotLite] as number | null) ?? 0),
      0
    ),
  }));

  // Avvaldan zaxirada (yer turlari bo'yicha maydon)
  const preRows = [
    { key: "preEkin", label: "Ekin yeri" },
    { key: "preDaraxtzor", label: "Ko'p yillik daraxtzorlar" },
    { key: "preYaylov", label: "Yaylov" },
    { key: "preBoshqa", label: "Boshqa yerlar" },
  ].map((t) => ({
    label: t.label,
    count: 0,
    area: list.reduce(
      (s, p) => s + ((p[t.key as keyof PlotLite] as number | null) ?? 0),
      0
    ),
  }));

  // Tuman kesimida
  const districtMap = new Map<string, PlotLite[]>();
  for (const p of list) {
    const key = p.district?.trim() || "Tuman belgilanmagan";
    if (!districtMap.has(key)) districtMap.set(key, []);
    districtMap.get(key)!.push(p);
  }
  const districtGroups = Array.from(districtMap.entries()).sort((a, b) =>
    a[0].localeCompare(b[0], "uz")
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Statistika</h1>
          <p className="text-sm text-slate-500">
            Jarayon bosqichlari, tuman va obyektlar kesimida ko'rsatkichlar
          </p>
        </div>
        {user?.role === "ADMIN" ? (
          <Link
            href="/plots"
            className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Yer uchastkalari
          </Link>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Jami obyektlar" value={total} />
        <StatCard label="Qarordagi maydon" value={formatArea(decreeSum)} />
        <StatCard label="Amaldagi maydon" value={formatArea(actualSum)} />
        <StatCard label="Farq" value={formatArea(farqSum)} />
        <StatCard label="Qarorlar / Hujjatlar" value={`${decisionCount} / ${docCount}`} />
      </div>

      {/* Jarayon bosqichlari */}
      <div>
        <h2 className="mb-3 text-base font-semibold text-slate-700">
          Jarayon bosqichlari (qaysi bosqich bajarilgan / jarayonda)
        </h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <BarTable title="Zaxira jarayoni" rows={reserveRows} unit="area" />
          <BarTable
            title="Yer ajratish jarayoni"
            rows={allocationRows}
            unit="area"
          />
          <BarTable
            title="Toifa o'zgartirish jarayoni"
            rows={categoryRows}
            unit="area"
          />
          <BarTable
            title="543-son qaror bo'yicha yer ajratish"
            rows={alloc543Rows}
            unit="area"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <BarTable
          title="Yer turlari bo'yicha maydon"
          rows={landTypeRows}
          unit="area"
        />
        <BarTable
          title="Avvaldan zaxirada (yer turlari)"
          rows={preRows}
          unit="area"
        />
        <Card>
          <CardHeader title="Tumanlar bo'yicha" />
          <div className="divide-y divide-slate-100">
            {districtGroups.map(([district, items]) => (
              <div
                key={district}
                className="flex items-center justify-between px-4 py-2.5 text-sm"
              >
                <span className="text-slate-700">{district}</span>
                <span className="font-medium text-slate-800">
                  {items.length} ta ·{" "}
                  {formatArea(items.reduce((s, p) => s + plotTotalArea(p), 0))}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Tuman va obyektlar kesimida batafsil */}
      <Card className="overflow-hidden">
        <CardHeader title="Tuman va obyektlar kesimida batafsil" />
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2.5 text-left font-semibold text-slate-600">Obyekt (loyiha)</th>
                <th className="px-3 py-2.5 text-left font-semibold text-slate-600">Foydalanuvchi</th>
                <th className="px-3 py-2.5 text-right font-semibold text-slate-600">Qarordagi</th>
                <th className="px-3 py-2.5 text-right font-semibold text-slate-600">Amaldagi</th>
                <th className="px-3 py-2.5 text-right font-semibold text-slate-600">Farq</th>
                <th className="px-3 py-2.5 text-left font-semibold text-slate-600">Zaxira</th>
                <th className="px-3 py-2.5 text-left font-semibold text-slate-600">Ajratish</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Ma'lumot yo'q
                  </td>
                </tr>
              ) : (
                districtGroups.map(([district, items]) => {
                  const dDecree = items.reduce((s, p) => s + (p.areaDecree ?? 0), 0);
                  const dActual = items.reduce((s, p) => s + plotTotalArea(p), 0);
                  const region = items[0]?.region || "";
                  return (
                    <Fragment key={`g-${district}`}>
                      <tr className="bg-brand-50">
                        <td colSpan={7} className="px-3 py-2 text-sm font-semibold text-brand-800">
                          {region ? `${region} — ` : ""}
                          {district} ({items.length} ta)
                        </td>
                      </tr>
                      {items.map((p, idx) => {
                        const actual = plotTotalArea(p);
                        const farq = (p.areaDecree ?? 0) - actual;
                        return (
                          <tr key={`${district}-${idx}`} className="hover:bg-slate-50">
                            <td className="px-3 py-2 text-slate-800">{p.projectName}</td>
                            <td className="px-3 py-2 text-slate-600">{p.landUser}</td>
                            <td className="px-3 py-2 text-right text-slate-700">{formatArea(p.areaDecree)}</td>
                            <td className="px-3 py-2 text-right text-slate-700">{formatArea(actual)}</td>
                            <td className={`px-3 py-2 text-right ${farq !== 0 ? "text-amber-700" : "text-slate-500"}`}>{formatArea(farq)}</td>
                            <td className="px-3 py-2"><Badge>{p.reserveStatus}</Badge></td>
                            <td className="px-3 py-2"><Badge>{p.allocationStatus}</Badge></td>
                          </tr>
                        );
                      })}
                      <tr className="bg-slate-50 font-medium text-slate-700">
                        <td className="px-3 py-2" colSpan={2}>Jami ({district})</td>
                        <td className="px-3 py-2 text-right">{formatArea(dDecree)}</td>
                        <td className="px-3 py-2 text-right">{formatArea(dActual)}</td>
                        <td className="px-3 py-2 text-right">{formatArea(dDecree - dActual)}</td>
                        <td className="px-3 py-2" colSpan={2}></td>
                      </tr>
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
