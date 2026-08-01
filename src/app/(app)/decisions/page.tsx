import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { LandTabs } from "@/components/LandTabs";
import type { DecisionRow } from "@/components/DecisionsManager";
import type { BasisRow } from "@/components/BasisManager";

export const dynamic = "force-dynamic";

export default async function LandPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const [decisions, bases] = await Promise.all([
    prisma.decision.findMany({
      orderBy: [{ type: "asc" }, { date: "desc" }],
      include: {
        _count: {
          select: {
            reservePlots: true,
            allocationPlots: true,
            categoryChangePlots: true,
            alloc543Plots: true,
          },
        },
      },
    }),
    prisma.basis.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { plots: true } } },
    }),
  ]);

  const decisionRows: DecisionRow[] = decisions.map((d) => ({
    id: d.id,
    type: d.type,
    number: d.number ?? "",
    date: d.date ? d.date.toISOString().slice(0, 10) : "",
    note: d.note ?? "",
    hasFile: !!d.fileName,
    originalName: d.originalName ?? "",
    mimeType: d.mimeType ?? "",
    usage:
      d._count.reservePlots +
      d._count.allocationPlots +
      d._count.categoryChangePlots +
      d._count.alloc543Plots,
  }));

  const basisRows: BasisRow[] = bases.map((b) => ({
    id: b.id,
    name: b.name,
    note: b.note ?? "",
    usage: b._count.plots,
  }));

  return <LandTabs decisions={decisionRows} bases={basisRows} />;
}
