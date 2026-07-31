import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { PlotsGrid, type GridRow } from "@/components/PlotsGrid";
import { toDateInput } from "@/lib/utils";
import { DEFAULT_STAGE, DEFAULT_REGION } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function PlotsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const plots = await prisma.landPlot.findMany({
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { documents: true } } },
  });

  const rows: GridRow[] = plots.map((p) => ({
    id: p.id,
    region: p.region ?? DEFAULT_REGION,
    district: p.district ?? "",
    projectName: p.projectName,
    landUser: p.landUser,
    landCategory: p.landCategory ?? "",
    areaDecree: p.areaDecree,
    areaEkin: p.areaEkin,
    areaDaraxtzor: p.areaDaraxtzor,
    areaYaylov: p.areaYaylov,
    areaBoshqa: p.areaBoshqa,
    initialLocation: p.initialLocation ?? "",
    stage: p.stage ?? DEFAULT_STAGE,
    reserveDecisionNumber: p.reserveDecisionNumber ?? "",
    reserveDecisionDate: toDateInput(p.reserveDecisionDate),
    allocationDecisionNumber: p.allocationDecisionNumber ?? "",
    allocationDecisionDate: toDateInput(p.allocationDecisionDate),
    categoryChangeStatus: p.categoryChangeStatus ?? "",
    ccEkin: p.ccEkin,
    ccDaraxtzor: p.ccDaraxtzor,
    ccYaylov: p.ccYaylov,
    ccBoshqa: p.ccBoshqa,
    alloc543Status: p.alloc543Status ?? "",
    note: p.note ?? "",
    docCount: p._count.documents,
  }));

  return <PlotsGrid initialRows={rows} />;
}
