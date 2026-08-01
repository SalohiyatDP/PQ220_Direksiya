import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import {
  PlotsGrid,
  type GridRow,
  type DecisionOption,
  type BasisOption,
} from "@/components/PlotsGrid";
import { formatDate } from "@/lib/utils";
import {
  DEFAULT_REGION,
  DEFAULT_RESERVE_STATUS,
  DEFAULT_ALLOCATION_STATUS,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function PlotsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const [plots, decisions, bases] = await Promise.all([
    prisma.landPlot.findMany({
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { documents: true } } },
    }),
    prisma.decision.findMany({
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    }),
    prisma.basis.findMany({ orderBy: { name: "asc" } }),
  ]);

  const rows: GridRow[] = plots.map((p) => ({
    id: p.id,
    basisId: p.basisId,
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
    preEkin: p.preEkin,
    preDaraxtzor: p.preDaraxtzor,
    preYaylov: p.preYaylov,
    preBoshqa: p.preBoshqa,
    reserveStatus: p.reserveStatus ?? DEFAULT_RESERVE_STATUS,
    reserveDecisionId: p.reserveDecisionId,
    reserveEkin: p.reserveEkin,
    reserveDaraxtzor: p.reserveDaraxtzor,
    reserveYaylov: p.reserveYaylov,
    reserveBoshqa: p.reserveBoshqa,
    allocationStatus: p.allocationStatus ?? DEFAULT_ALLOCATION_STATUS,
    allocationDecisionId: p.allocationDecisionId,
    allocEkin: p.allocEkin,
    allocDaraxtzor: p.allocDaraxtzor,
    allocYaylov: p.allocYaylov,
    allocBoshqa: p.allocBoshqa,
    categoryChangeStatus: p.categoryChangeStatus ?? "",
    categoryChangeDecisionId: p.categoryChangeDecisionId,
    ccArea: p.ccArea,
    alloc543Status: p.alloc543Status ?? "",
    alloc543DecisionId: p.alloc543DecisionId,
    note: p.note ?? "",
    docCount: p._count.documents,
  }));

  const decisionOptions: DecisionOption[] = decisions.map((d) => {
    const numLabel = d.number?.trim() || "№ ko'rsatilmagan";
    const dateLabel = d.date ? ` — ${formatDate(d.date)}` : "";
    return { id: d.id, type: d.type, label: `${numLabel}${dateLabel}` };
  });

  const basisOptions: BasisOption[] = bases.map((b) => ({
    id: b.id,
    name: b.name,
  }));

  return (
    <PlotsGrid
      initialRows={rows}
      decisions={decisionOptions}
      bases={basisOptions}
    />
  );
}
