import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { DecisionsManager, type DecisionRow } from "@/components/DecisionsManager";

export const dynamic = "force-dynamic";

export default async function DecisionsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const decisions = await prisma.decision.findMany({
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
  });

  const rows: DecisionRow[] = decisions.map((d) => ({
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

  return <DecisionsManager initialRows={rows} />;
}
