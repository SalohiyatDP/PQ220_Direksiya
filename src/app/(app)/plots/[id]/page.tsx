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

function AreaBreak({
  e,
  d,
  y,
  b,
}: {
  e: number | null;
  d: number | null;
  y: number | null;
  b: number | null;
}) {
  return (
    <span className="space-x-3">
      <span>Ekin: {formatArea(e)}</span>
      <span>Daraxtzor: {formatArea(d)}</span>
      <span>Yaylov: {formatArea(y)}</span>
      <span>Boshqa: {formatArea(b)}</span>
    </span>
  );
}

type DecisionLite = {
  id: number;
  number: string | null;
  date: Date | null;
  fileName: string | null;
  mimeType: string | null;
} | null;

function DecisionCell({ decision }: { decision: DecisionLite }) {
  if (!decision) return <span className="text-slate-400">— tanlanmagan —</span>;
  const label = `${decision.number || "№ ko'rsatilmagan"}${
    decision.date ? `, ${formatDate(decision.date)}` : ""
  }`;
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span>{label}</span>
      {decision.fileName ? (
        <>
          {decision.mimeType === "application/pdf" ? (
            <a
              href={`/api/decisions/${decision.id}/file?view=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-brand-700 hover:underline"
            >
              Ko'rish
            </a>
          ) : null}
          <a
            href={`/api/decisions/${decision.id}/file`}
            className="text-xs font-medium text-slate-600 hover:underline"
          >
            Yuklab olish
          </a>
        </>
      ) : null}
    </span>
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
    include: {
      documents: { orderBy: { createdAt: "desc" } },
      reserveDecision: true,
      allocationDecision: true,
      categoryChangeDecision: true,
      alloc543Decision: true,
    },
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
        <CardHeader title="Asosiy ma'lumotlar" />
        <dl className="divide-y divide-slate-100">
          <Row label="Viloyat" value={plot.region || "—"} />
          <Row label="Tuman" value={plot.district || "—"} />
          <Row label="Obyekt (loyiha) nomi" value={plot.projectName} />
          <Row label="Yerdan foydalanuvchi" value={plot.landUser} />
          <Row label="Yer fondi toifasi" value={plot.landCategory || "—"} />
        </dl>
      </Card>

      {/* Maydonlar */}
      <Card>
        <CardHeader title="Yer maydoni" />
        <dl className="divide-y divide-slate-100">
          <Row label="Qarordagi yer maydoni" value={formatArea(plot.areaDecree)} />
          <Row label="Ekin yeri" value={formatArea(plot.areaEkin)} />
          <Row label="Ko'p yillik daraxtzorlar" value={formatArea(plot.areaDaraxtzor)} />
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
          <Row
            label="Avvaldan zaxirada"
            value={
              <AreaBreak
                e={plot.preEkin}
                d={plot.preDaraxtzor}
                y={plot.preYaylov}
                b={plot.preBoshqa}
              />
            }
          />
        </dl>
      </Card>

      {/* Jarayonlar */}
      <Card>
        <CardHeader title="Jarayonlar va qarorlar" />
        <dl className="divide-y divide-slate-100">
          <Row
            label="Zaxira jarayoni"
            value={<Badge color="blue">{plot.reserveStatus}</Badge>}
          />
          <Row label="Zaxira qarori" value={<DecisionCell decision={plot.reserveDecision} />} />
          <Row
            label="Zaxira yer turlari"
            value={
              <AreaBreak
                e={plot.reserveEkin}
                d={plot.reserveDaraxtzor}
                y={plot.reserveYaylov}
                b={plot.reserveBoshqa}
              />
            }
          />
          <Row
            label="Yer ajratish jarayoni"
            value={<Badge color="blue">{plot.allocationStatus}</Badge>}
          />
          <Row label="Yer ajratish qarori" value={<DecisionCell decision={plot.allocationDecision} />} />
          <Row
            label="Yer ajratish yer turlari"
            value={
              <AreaBreak
                e={plot.allocEkin}
                d={plot.allocDaraxtzor}
                y={plot.allocYaylov}
                b={plot.allocBoshqa}
              />
            }
          />
          <Row
            label="Toifa o'zgartirish"
            value={plot.categoryChangeStatus || "—"}
          />
          {isCategoryChangeActive(plot.categoryChangeStatus) ? (
            <>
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
              <Row
                label="Toifa o'zgartirish qarori"
                value={<DecisionCell decision={plot.categoryChangeDecision} />}
              />
            </>
          ) : null}
          <Row label="543-son qaror bo'yicha" value={plot.alloc543Status || "—"} />
          <Row label="543 qarori" value={<DecisionCell decision={plot.alloc543Decision} />} />
          {plot.categoryChangeNote ? (
            <Row label="Toifa o'zgartirish izohi" value={plot.categoryChangeNote} />
          ) : null}
          {plot.note ? <Row label="Qo'shimcha izoh" value={plot.note} /> : null}
          <Row label="Qo'shilgan sana" value={formatDate(plot.createdAt)} />
        </dl>
      </Card>

      <DocumentsSection plotId={plot.id} documents={documents} />
    </div>
  );
}
