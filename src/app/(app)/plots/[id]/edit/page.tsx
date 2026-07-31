import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { PlotForm } from "@/components/PlotForm";

export const dynamic = "force-dynamic";

export default async function EditPlotPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const { id } = await params;
  const plotId = Number(id);
  if (!Number.isInteger(plotId)) notFound();

  const plot = await prisma.landPlot.findUnique({ where: { id: plotId } });
  if (!plot) notFound();

  return (
    <div className="space-y-5">
      <div>
        <Link
          href={`/plots/${plot.id}`}
          className="text-sm text-brand-700 hover:underline"
        >
          ← Ortga
        </Link>
        <h1 className="mt-1 text-xl font-semibold text-slate-800">
          Tahrirlash
        </h1>
      </div>
      <PlotForm mode="edit" initial={plot} />
    </div>
  );
}
