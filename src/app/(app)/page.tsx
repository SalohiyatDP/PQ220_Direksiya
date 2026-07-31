import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { Card, CardHeader } from "@/components/ui";
import { formatArea, plotTotalArea } from "@/lib/utils";
import { PROCESS_STAGES, LAND_TYPES, LAND_LOCATIONS } from "@/lib/constants";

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
    Math.max(
      1,
      ...rows.map((r) => (unit === "area" ? r.area ?? 0 : r.count))
    ) || 1;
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

export default async function DashboardPage() {
  const user = await getCurrentUser();

  const [plots, docCount] = await Promise.all([
    prisma.landPlot.findMany({
      select: {
        areaDecree: true,
        areaEkin: true,
        areaDaraxtzor: true,
        areaYaylov: true,
        areaBoshqa: true,
        stage: true,
        initialLocation: true,
        landCategory: true,
        categoryChangeStatus: true,
      },
    }),
    prisma.document.count(),
  ]);

  const total = plots.length;
  const decreeSum = plots.reduce((s, p) => s + (p.areaDecree ?? 0), 0);
  const actualSum = plots.reduce((s, p) => s + plotTotalArea(p), 0);

  // Bosqichlar bo'yicha (soni + maydoni)
  const stageRows = PROCESS_STAGES.map((stage) => {
    const items = plots.filter((p) => p.stage === stage);
    return {
      label: stage,
      count: items.length,
      area: items.reduce((s, p) => s + plotTotalArea(p), 0),
    };
  }).filter((r) => r.count > 0);

  // Yer turlari bo'yicha maydon
  const landTypeRows = LAND_TYPES.map((t) => {
    const area = plots.reduce(
      (s, p) => s + ((p[t.key as keyof typeof p] as number | null) ?? 0),
      0
    );
    return { label: t.label, count: 0, area };
  });

  // Holat (foydalanuvchida / zaxirada) bo'yicha
  const locationRows = LAND_LOCATIONS.map((loc) => {
    const items = plots.filter((p) => p.initialLocation === loc);
    return {
      label: loc,
      count: items.length,
      area: items.reduce((s, p) => s + plotTotalArea(p), 0),
    };
  }).filter((r) => r.count > 0);

  // Toifalar bo'yicha
  const categoryMap = new Map<string, number>();
  for (const p of plots) {
    const key = p.landCategory || "Belgilanmagan";
    categoryMap.set(key, (categoryMap.get(key) || 0) + 1);
  }
  const categoryRows = Array.from(categoryMap.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  const catChangeNeeded = plots.filter(
    (p) =>
      p.categoryChangeStatus === "Toifa o'zgartirishga kiritish lozim" ||
      p.categoryChangeStatus === "Toifa o'zgartirishga kiritildi"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Statistika</h1>
          <p className="text-sm text-slate-500">
            Yer uchastkalari bo'yicha umumiy ko'rsatkichlar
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

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Jami uchastkalar" value={total} />
        <StatCard
          label="Qarordagi umumiy maydon"
          value={formatArea(decreeSum)}
        />
        <StatCard
          label="Amaldagi umumiy maydon"
          value={formatArea(actualSum)}
        />
        <StatCard label="Yuklangan hujjatlar" value={docCount} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BarTable
          title="Jarayon bosqichlari bo'yicha"
          rows={stageRows}
          unit="area"
        />
        <BarTable
          title="Yer turlari bo'yicha maydon"
          rows={landTypeRows}
          unit="area"
        />
        <BarTable
          title="Holat bo'yicha (foydalanuvchida / zaxirada)"
          rows={locationRows}
          unit="area"
        />
        <BarTable
          title="Yer fondi toifalari bo'yicha"
          rows={categoryRows}
          unit="count"
        />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Toifa o'zgartirish jarayonida"
          value={catChangeNeeded}
          sub="Kiritish lozim yoki kiritilgan"
        />
      </div>
    </div>
  );
}
