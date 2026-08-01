import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { getT } from "@/lib/server-i18n";
import { Card, CardHeader, Badge } from "@/components/ui";
import { formatArea, plotTotalArea } from "@/lib/utils";

export const dynamic = "force-dynamic";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
      <dt className="text-sm text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="text-sm text-slate-800 dark:text-slate-100 sm:col-span-2">
        {value}
      </dd>
    </div>
  );
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const { t, tv } = await getT();
  const { id } = await params;
  const pid = Number(id);
  if (!Number.isInteger(pid)) notFound();

  const plot = await prisma.landPlot.findUnique({
    where: { id: pid },
    include: { lots: { orderBy: { createdAt: "asc" } } },
  });
  if (!plot) notFound();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/projects" className="text-sm text-brand-700 hover:underline dark:text-brand-300">
            ← {t("proj.title")}
          </Link>
          <h1 className="mt-1 text-xl font-semibold text-slate-800 dark:text-white">
            {plot.projectName}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{plot.landUser}</p>
        </div>
        <Link
          href={`/plots/${plot.id}`}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          {t("nav.plots")}
        </Link>
      </div>

      <Card>
        <CardHeader title={t("detail.basic")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          <Row label={t("col.region")} value={tv(plot.region) || "—"} />
          <Row label={t("col.district")} value={tv(plot.district) || "—"} />
          <Row label={t("proj.name")} value={plot.projectName} />
          <Row label={t("col.user")} value={plot.landUser} />
          <Row label={t("proj.area")} value={formatArea(plotTotalArea(plot), t("unit.ha"))} />
          <Row label={t("proj.masterPlan")} value={<Badge color="blue">{tv(plot.masterPlan)}</Badge>} />
          <Row label={t("proj.lots")} value={plot.lots.length} />
        </dl>
      </Card>

      <Card className="p-6">
        <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
          🛠 {t("proj.detailSoon")}
        </div>
      </Card>
    </div>
  );
}
