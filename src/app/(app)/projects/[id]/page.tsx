import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { getT } from "@/lib/server-i18n";
import { Card, CardHeader, Badge } from "@/components/ui";
import { formatArea } from "@/lib/utils";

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

  const project = await prisma.project.findUnique({
    where: { id: pid },
    include: { lots: { orderBy: { createdAt: "asc" } } },
  });
  if (!project) notFound();

  return (
    <div className="space-y-5">
      <div>
        <Link href="/projects" className="text-sm text-brand-700 hover:underline dark:text-brand-300">
          ← {t("proj.title")}
        </Link>
        <h1 className="mt-1 text-xl font-semibold text-slate-800 dark:text-white">
          {project.name}
        </h1>
      </div>

      <Card>
        <CardHeader title={t("detail.basic")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          <Row label={t("col.region")} value={tv(project.region) || "—"} />
          <Row label={t("col.district")} value={tv(project.district) || "—"} />
          <Row label={t("proj.name")} value={project.name} />
          <Row label={t("proj.area")} value={formatArea(project.actualArea, t("unit.ha"))} />
          <Row label={t("proj.masterPlan")} value={<Badge color="blue">{tv(project.masterPlan)}</Badge>} />
          <Row label={t("proj.lots")} value={project.lots.length} />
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
