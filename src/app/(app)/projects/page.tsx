import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { ProjectsGrid, type ProjectRow } from "@/components/ProjectsGrid";
import { DEFAULT_REGION, DEFAULT_MASTER_PLAN } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "asc" },
    include: { lots: { select: { auctionStatus: true } } },
  });

  const rows: ProjectRow[] = projects.map((p) => {
    const notPlaced = p.lots.filter((l) => l.auctionStatus === "Qo'yilmagan").length;
    const inAuction = p.lots.filter((l) => l.auctionStatus === "Auksionda").length;
    const winner = p.lots.filter((l) => l.auctionStatus === "G'olib aniqlangan").length;
    return {
      id: p.id,
      region: p.region ?? DEFAULT_REGION,
      district: p.district ?? "",
      name: p.name,
      actualArea: p.actualArea,
      masterPlan: p.masterPlan ?? DEFAULT_MASTER_PLAN,
      lotsCount: p.lots.length,
      notPlaced,
      inAuction,
      winner,
    };
  });

  return <ProjectsGrid initialRows={rows} />;
}
