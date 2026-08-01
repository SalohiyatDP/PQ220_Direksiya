import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { getT } from "@/lib/server-i18n";
import { ProjectDetail, type ProjectDetailData } from "@/components/ProjectDetail";
import { plotTotalArea } from "@/lib/utils";
import { DEFAULT_MASTER_PLAN } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const { t } = await getT();
  const { id } = await params;
  const pid = Number(id);
  if (!Number.isInteger(pid)) notFound();

  const plot = await prisma.landPlot.findUnique({
    where: { id: pid },
    include: { lots: { orderBy: { createdAt: "asc" } } },
  });
  if (!plot) notFound();

  const data: ProjectDetailData = {
    id: plot.id,
    region: plot.region ?? "",
    district: plot.district ?? "",
    name: plot.projectName,
    area: plotTotalArea(plot),
    masterPlan: plot.masterPlan ?? DEFAULT_MASTER_PLAN,
    lots: {
      count: plot.lots.length,
      notPlaced: plot.lots.filter((l) => l.auctionStatus === "Qo'yilmagan").length,
      inAuction: plot.lots.filter((l) => l.auctionStatus === "Auksionda").length,
      winner: plot.lots.filter((l) => l.auctionStatus === "G'olib aniqlangan").length,
    },
  };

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
        </div>
        <Link
          href={`/plots/${plot.id}`}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          {t("nav.plots")}
        </Link>
      </div>

      <ProjectDetail data={data} />
    </div>
  );
}
