import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { getT } from "@/lib/server-i18n";
import { Card, CardHeader, Badge } from "@/components/ui";
import { PlotActions } from "@/components/PlotActions";
import { DocumentsSection } from "@/components/DocumentsSection";
import { formatArea, formatDate, plotTotalArea } from "@/lib/utils";
import { isCategoryChangeActive } from "@/lib/constants";

export const dynamic = "force-dynamic";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
      <dt className="text-sm text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="text-sm text-slate-800 dark:text-slate-100 sm:col-span-2">
        {value}
      </dd>
    </div>
  );
}

type DecisionLite = {
  id: number;
  number: string | null;
  date: Date | null;
  fileName: string | null;
  mimeType: string | null;
} | null;

export default async function PlotDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const { t, tv } = await getT();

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

  function DecisionCell({ decision }: { decision: DecisionLite }) {
    if (!decision)
      return <span className="text-slate-400">{t("plots.decisionPh")}</span>;
    const label = `${decision.number || "—"}${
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
                className="text-xs font-medium text-brand-700 hover:underline dark:text-brand-300"
              >
                {t("common.view")}
              </a>
            ) : null}
            <a
              href={`/api/decisions/${decision.id}/file`}
              className="text-xs font-medium text-slate-600 hover:underline dark:text-slate-300"
            >
              {t("common.download")}
            </a>
          </>
        ) : null}
      </span>
    );
  }

  function Break({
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
        <span>{t("col.ekin")}: {formatArea(e)}</span>
        <span>{t("col.daraxtzor")}: {formatArea(d)}</span>
        <span>{t("col.yaylov")}: {formatArea(y)}</span>
        <span>{t("col.boshqa")}: {formatArea(b)}</span>
      </span>
    );
  }

  const documents = plot.documents.map((dd) => ({
    id: dd.id,
    docType: dd.docType,
    title: dd.title,
    number: dd.number,
    date: dd.date ? dd.date.toISOString() : null,
    originalName: dd.originalName,
    mimeType: dd.mimeType,
    size: dd.size,
    createdAt: dd.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/plots" className="text-sm text-brand-700 hover:underline dark:text-brand-300">
            ← {t("detail.back")}
          </Link>
          <h1 className="mt-1 text-xl font-semibold text-slate-800 dark:text-white">
            {plot.projectName}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{plot.landUser}</p>
        </div>
        <PlotActions id={plot.id} />
      </div>

      <Card>
        <CardHeader title={t("detail.basic")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          <Row label={t("col.region")} value={plot.region || "—"} />
          <Row label={t("col.district")} value={plot.district || "—"} />
          <Row label={t("col.object")} value={plot.projectName} />
          <Row label={t("col.user")} value={plot.landUser} />
          <Row label={t("col.category")} value={tv(plot.landCategory) || "—"} />
        </dl>
      </Card>

      <Card>
        <CardHeader title={t("detail.area")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          <Row label={t("stats.decreeArea")} value={formatArea(plot.areaDecree)} />
          <Row label={t("col.ekin")} value={formatArea(plot.areaEkin)} />
          <Row label={t("col.daraxtzor")} value={formatArea(plot.areaDaraxtzor)} />
          <Row label={t("col.yaylov")} value={formatArea(plot.areaYaylov)} />
          <Row label={t("col.boshqa")} value={formatArea(plot.areaBoshqa)} />
          <div className="grid grid-cols-1 gap-1 bg-slate-50 px-4 py-3 dark:bg-slate-800 sm:grid-cols-3">
            <dt className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {t("col.actualTotal")}
            </dt>
            <dd className="text-sm font-semibold text-slate-900 dark:text-white sm:col-span-2">
              {formatArea(total)}
            </dd>
          </div>
          <Row label={t("col.diff")} value={formatArea((plot.areaDecree ?? 0) - total)} />
          <Row
            label={t("plots.g.preReserve")}
            value={<Break e={plot.preEkin} d={plot.preDaraxtzor} y={plot.preYaylov} b={plot.preBoshqa} />}
          />
        </dl>
      </Card>

      <Card>
        <CardHeader title={t("detail.processes")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          <Row label={t("stats.reserveProcess")} value={<Badge color="blue">{tv(plot.reserveStatus)}</Badge>} />
          <Row label={t("col.decision")} value={<DecisionCell decision={plot.reserveDecision} />} />
          <Row label={`${t("col.reserve")} · ${t("plots.g.landTypes")}`} value={<Break e={plot.reserveEkin} d={plot.reserveDaraxtzor} y={plot.reserveYaylov} b={plot.reserveBoshqa} />} />
          <Row label={t("stats.allocationProcess")} value={<Badge color="blue">{tv(plot.allocationStatus)}</Badge>} />
          <Row label={t("col.decision")} value={<DecisionCell decision={plot.allocationDecision} />} />
          <Row label={`${t("col.allocation")} · ${t("plots.g.landTypes")}`} value={<Break e={plot.allocEkin} d={plot.allocDaraxtzor} y={plot.allocYaylov} b={plot.allocBoshqa} />} />
          <Row label={t("plots.g.category")} value={tv(plot.categoryChangeStatus) || "—"} />
          {isCategoryChangeActive(plot.categoryChangeStatus) ? (
            <>
              <Row label={`${t("plots.g.category")} · ${t("plots.g.landTypes")}`} value={<Break e={plot.ccEkin} d={plot.ccDaraxtzor} y={plot.ccYaylov} b={plot.ccBoshqa} />} />
              <Row label={t("col.decision")} value={<DecisionCell decision={plot.categoryChangeDecision} />} />
            </>
          ) : null}
          <Row label={t("stats.alloc543Process")} value={tv(plot.alloc543Status) || "—"} />
          <Row label={t("col.decision")} value={<DecisionCell decision={plot.alloc543Decision} />} />
          {plot.note ? <Row label={t("col.note")} value={plot.note} /> : null}
          <Row label={t("dec.date")} value={formatDate(plot.createdAt)} />
        </dl>
      </Card>

      <DocumentsSection plotId={plot.id} documents={documents} />
    </div>
  );
}
