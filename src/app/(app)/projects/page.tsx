import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { ProjectsGrid, type ProjectRow } from "@/components/ProjectsGrid";
import { plotTotalArea } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  // Loyihalar = mavjud yer uchastkalari
  const plots = await prisma.landPlot.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      region: true,
      district: true,
      projectName: true,
      areaEkin: true,
      areaDaraxtzor: true,
      areaYaylov: true,
      areaBoshqa: true,
    },
  });

  const rows: ProjectRow[] = plots.map((p) => ({
    id: p.id,
    region: p.region ?? "",
    district: p.district ?? "",
    name: p.projectName,
    actualArea: plotTotalArea(p),
  }));

  return <ProjectsGrid initialRows={rows} />;
}
