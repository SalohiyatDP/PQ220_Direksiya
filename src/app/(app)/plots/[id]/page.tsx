import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { Card, CardHeader, Badge } from "@/components/ui";
import { PlotActions } from "@/components/PlotActions";
import { DocumentsSection } from "@/components/DocumentsSection";
import { formatArea, formatDate, plotTotalArea } from "@/lib/utils";
import { isCategoryChangeActive } from "@/lib/constants";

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

  const total = plotTotalArea(plot);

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

      {/* Asosiy ma'lumotlar */}
      <Card>
        <CardHeader
          title="Asosiy ma'lumotlar"
          actions={<Badge color="blue">{plot.stage}</Badge>}
        />
        <dl className="divide-y divide-slate-100">
          <Row label="Viloyat" value={plot.region || "—"} />
          <Row label="Tuman" value={plot.district || "—"} />
          <Row label="Hudud va loyiha (obyekt) nomi" value={plot.projectName} />
          <Row label="Yerdan foydalanuvchi" value={plot.landUser} />
          <Row label="Yer fondi toifasi" value={plot.landCategory || "—"} />
          <Row label="Qarordagi yer maydoni" value={formatArea(plot.areaDecree)} />
          <Row label="Dastlabki holat" value={plot.initialLocation || "—"} />
          <Row
            label="Jarayon bosqichi"
            value={<Badge color="amber">{plot.stage}</Badge>}
          />
        </dl>
      </Card>

      {/* Yer turlari */}
      <Card>
        <CardHeader title="Yer turlari (amaldagi maydon)" />
        <dl className="divide-y divide-slate-100">
          <Row label="Ekin yeri" value={formatArea(plot.areaEkin)} />
          <Row
            label="Ko'p yillik daraxtzorlar"
            value={formatArea(plot.areaDaraxtzor)}
          />
          <Row label="Yaylov" value={formatArea(plot.areaYaylov)} />
          <Row label="Boshqa yerlar" value={formatArea(plot.areaBoshqa)} />
          <div className="grid grid-cols-1 gap-1 bg-slate-50 px-4 py-3 sm:grid-cols-3">
            <dt className="text-sm font-semibold text-slate-700">
              Amaldagi jami maydon
            </dt>
            <dd className="text-sm font-semibold text-slate-900 sm:col-span-2">
              {formatArea(total)}
            </dd>
          </div>
          <Row
            label="Qarordagi bilan farq"
            value={formatArea((plot.areaDecree ?? 0) - total)}
          />
        </dl>
      </Card>

      {/* Qarorlar va toifa o'zgartirish */}
      <Card>
        <CardHeader title="Qarorlar va toifa o'zgartirish" />
        <dl className="divide-y divide-slate-100">
          <Row
            label="Zaxira qarori"
            value={
              plot.reserveDecisionNumber || plot.reserveDecisionDate
                ? `${plot.reserveDecisionNumber || "—"}${
                    plot.reserveDecisionDate
                      ? `, ${formatDate(plot.reserveDecisionDate)}`
                      : ""
                  }`
                : "—"
            }
          />
          <Row
            label="Yer ajratish qarori"
            value={
              plot.allocationDecisionNumber || plot.allocationDecisionDate
                ? `${plot.allocationDecisionNumber || "—"}${
                    plot.allocationDecisionDate
                      ? `, ${formatDate(plot.allocationDecisionDate)}`
                      : ""
                  }`
                : "—"
            }
          />
          <Row
            label="543-qaror bo'yicha ajratilishi"
            value={plot.alloc543Status || "—"}
          />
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
          {isCategoryChangeActive(plot.categoryChangeStatus) ? (
            <Row
              label="Toifa o'zgartirish yer turlari"
              value={
                <span className="space-x-3">
                  <span>Ekin: {formatArea(plot.ccEkin)}</span>
                  <span>Daraxtzor: {formatArea(plot.ccDaraxtzor)}</span>
                  <span>Yaylov: {formatArea(plot.ccYaylov)}</span>
                  <span>Boshqa: {formatArea(plot.ccBoshqa)}</span>
                </span>
              }
            />
          ) : null}
          {plot.note ? <Row label="Qo'shimcha izoh" value={plot.note} /> : null}
          <Row label="Qo'shilgan sana" value={formatDate(plot.createdAt)} />
        </dl>
      </Card>

      <DocumentsSection plotId={plot.id} documents={documents} />
    </div>
  );
}
