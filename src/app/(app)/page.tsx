import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { Card, CardHeader } from "@/components/ui";
import { formatArea } from "@/lib/utils";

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

function DistributionTable({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; count: number }[];
}) {
  const total = rows.reduce((s, r) => s + r.count, 0) || 1;
  return (
    <Card>
      <CardHeader title={title} />
      <div className="divide-y divide-slate-100">
        {rows.length === 0 ? (
          <div className="px-4 py-6 text-center text-sm text-slate-400">
            Ma'lumot yo'q
          </div>
        ) : (
          rows.map((r) => (
            <div key={r.label} className="px-4 py-2.5">
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="text-slate-700">{r.label}</span>
                <span className="font-medium text-slate-800">{r.count}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-brand-500"
                  style={{ width: `${(r.count / total) * 100}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

export default async function DashboardPage() {
  const user = await getCurrentUser();

  const [
    total,
    areaAgg,
    reservedCount,
    byCategory,
    byStatus,
    byAlloc543,
    catChangeNeeded,
    docCount,
  ] = await Promise.all([
    prisma.landPlot.count(),
    prisma.landPlot.aggregate({
      _sum: { areaDecree: true, areaActual: true },
    }),
    prisma.landPlot.count({ where: { reserved: true } }),
    prisma.landPlot.groupBy({
      by: ["landCategory"],
      _count: { _all: true },
    }),
    prisma.landPlot.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.landPlot.groupBy({
      by: ["alloc543Status"],
      _count: { _all: true },
    }),
    prisma.landPlot.count({
      where: {
        categoryChangeStatus: {
          in: ["O'zgartirish talab etiladi", "Taklif kiritilgan"],
        },
      },
    }),
    prisma.document.count(),
  ]);

  const categoryRows = byCategory
    .map((c) => ({
      label: c.landCategory || "Belgilanmagan",
      count: c._count._all,
    }))
    .sort((a, b) => b.count - a.count);

  const statusRows = byStatus
    .map((s) => ({ label: s.status || "Belgilanmagan", count: s._count._all }))
    .sort((a, b) => b.count - a.count);

  const alloc543Rows = byAlloc543
    .map((a) => ({
      label: a.alloc543Status || "Belgilanmagan",
      count: a._count._all,
    }))
    .sort((a, b) => b.count - a.count);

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
          value={formatArea(areaAgg._sum.areaDecree ?? 0)}
        />
        <StatCard
          label="Amaldagi umumiy maydon"
          value={formatArea(areaAgg._sum.areaActual ?? 0)}
        />
        <StatCard label="Zaxiraga olingan" value={reservedCount} />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Toifa o'zgartirish kerak"
          value={catChangeNeeded}
          sub="Talab etiladi yoki taklif kiritilgan"
        />
        <StatCard label="Yuklangan hujjatlar" value={docCount} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <DistributionTable
          title="Yer fondi toifalari bo'yicha"
          rows={categoryRows}
        />
        <DistributionTable title="Holati bo'yicha" rows={statusRows} />
        <DistributionTable
          title="543-qaror bo'yicha ajratilishi"
          rows={alloc543Rows}
        />
      </div>
    </div>
  );
}
