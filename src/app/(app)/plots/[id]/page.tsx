import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { Card, CardHeader, Badge } from "@/components/ui";
import { PlotActions } from "@/components/PlotActions";
import { DocumentsSection } from "@/components/DocumentsSection";
import { formatArea, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-sm text-slate-800 sm:col-span-2">{value}</dd>
    </div>
  );
}

export default async function PlotDetailPage({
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

  const plot = await prisma.landPlot.findUnique({
    where: { id: plotId },
    include: { documents: { orderBy: { createdAt: "desc" } } },
  });
  if (!plot) notFound();

  const documents = plot.documents.map((d) => ({
    id: d.id,
    docType: d.docType,
    title: d.title,
    number: d.number,
    date: d.date ? d.date.toISOString() : null,
    originalName: d.originalName,
    mimeType: d.mimeType,
    size: d.size,
    createdAt: d.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/plots" className="text-sm text-brand-700 hover:underline">
            ← Yer uchastkalari
          </Link>
          <h1 className="mt-1 text-xl font-semibold text-slate-800">
            {plot.projectName}
          </h1>
          <p className="text-sm text-slate-500">{plot.landUser}</p>
        </div>
        <PlotActions id={plot.id} />
      </div>

      <Card>
        <CardHeader
          title="Ma'lumotlar"
          actions={<Badge color="blue">{plot.status}</Badge>}
        />
        <dl className="divide-y divide-slate-100">
          <Row
            label="Hudud va loyiha nomi"
            value={plot.projectName}
          />
          <Row label="Yerdan foydalanuvchi" value={plot.landUser} />
          <Row
            label="Qarordagi yer maydoni"
            value={formatArea(plot.areaDecree)}
          />
          <Row
            label="Amaldagi yer maydoni"
            value={formatArea(plot.areaActual)}
          />
          <Row
            label="Yer fondi toifasi"
            value={plot.landCategory || "—"}
          />
          <Row
            label="Zaxiraga olingan"
            value={
              plot.reserved ? (
                <Badge color="amber">Ha</Badge>
              ) : (
                <Badge>Yo'q</Badge>
              )
            }
          />
          {plot.reserveNote ? (
            <Row label="Zaxira izohi" value={plot.reserveNote} />
          ) : null}
          <Row
            label="Toifa o'zgartirish holati"
            value={plot.categoryChangeStatus || "—"}
          />
          {plot.categoryChangeNote ? (
            <Row
              label="Toifa o'zgartirish izohi"
              value={plot.categoryChangeNote}
            />
          ) : null}
          <Row
            label="Yer ajratish qarori"
            value={plot.allocationDecision || "—"}
          />
          <Row
            label="543-qaror bo'yicha ajratilishi"
            value={plot.alloc543Status || "—"}
          />
          {plot.note ? <Row label="Qo'shimcha izoh" value={plot.note} /> : null}
          <Row
            label="Qo'shilgan sana"
            value={formatDate(plot.createdAt)}
          />
        </dl>
      </Card>

      <DocumentsSection plotId={plot.id} documents={documents} />
    </div>
  );
}
