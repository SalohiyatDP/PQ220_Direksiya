import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getT } from "@/lib/server-i18n";
import { Card, CardHeader, Badge } from "@/components/ui";
import { formatArea, formatDate, plotTotalArea } from "@/lib/utils";
import { statusKind, MASTER_PLAN_DONE } from "@/lib/constants";
import { GeoMap } from "@/components/GeoMap";
import { ImageGallery } from "@/components/ImageGallery";
import { resolveGeoJson } from "@/lib/geo";
import { STATS_VISIBILITY_KEY, parseStatsSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

// Bu sahifa ommaviy statistika qismiga tegishli — barcha foydalanuvchilar ko'radi.

type BadgeColor = "green" | "amber" | "red" | "blue" | "slate";
function kindColor(kind: string): BadgeColor {
  if (kind === "done") return "green";
  if (kind === "progress") return "amber";
  if (kind === "todo") return "red";
  return "slate";
}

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

export default async function ProjectStatsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Ommaviy sahifa — login talab qilinmaydi.
  const { t, tv } = await getT();
  const fa = (v: number | null | undefined) => formatArea(v, t("unit.ha"));

  const { id } = await params;
  const pid = Number(id);
  if (!Number.isInteger(pid)) notFound();

  const [plot, settingRow, docs] = await Promise.all([
    prisma.landPlot.findUnique({
      where: { id: pid },
      include: {
        lots: true,
        _count: { select: { documents: true } },
      },
    }),
    prisma.setting.findUnique({ where: { key: STATS_VISIBILITY_KEY } }),
    prisma.document.findMany({
      where: {
        landPlotId: pid,
        docType: { in: ["CADASTRE", "MASTER_PLAN", "IMAGE"] },
      },
      orderBy: { createdAt: "asc" },
      select: { id: true, docType: true, originalName: true, mimeType: true },
    }),
  ]);
  if (!plot) notFound();

  const cfg = parseStatsSettings(settingRow?.value);
  const show = cfg.projectItems;
  const b = cfg.projBasic;
  const ar = cfg.projArea;
  const pr = cfg.projProcess;
  const inf = cfg.projInfo;
  const li = cfg.lotItems;
  const showInfo = show.info;

  const cadastreDocs = docs.filter((d) => d.docType === "CADASTRE");
  const masterPlanDocs = docs.filter((d) => d.docType === "MASTER_PLAN");
  const images = docs.filter((d) => d.docType === "IMAGE");
  const cadNumbersList = (plot.cadastreNumber ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  // Xarita uchun geometriyalar: loyiha (ko'k) + lotlar (holat bo'yicha rangli).
  // Agar DB'da geoJson bo'lmasa — diskdagi geofayldan qayta o'qiymiz va keshlaymiz.
  const geoFeatures: { geojson: string; color: string; label: string }[] = [];

  const projGeoJson = await resolveGeoJson(plot.geoJson, plot.geoFileName);
  if (!plot.geoJson && projGeoJson) {
    await prisma.landPlot.update({ where: { id: plot.id }, data: { geoJson: projGeoJson } }).catch(() => {});
  }
  if (projGeoJson) {
    geoFeatures.push({ geojson: projGeoJson, color: "#2563eb", label: plot.projectName });
  }

  for (const l of plot.lots) {
    const lg = await resolveGeoJson(l.geoJson, l.geoFileName);
    if (!l.geoJson && lg) {
      await prisma.lot.update({ where: { id: l.id }, data: { geoJson: lg } }).catch(() => {});
    }
    if (lg) {
      const c =
        l.auctionStatus === "G'olib aniqlangan"
          ? "#10b981"
          : l.auctionStatus === "Auksionda"
          ? "#f59e0b"
          : "#ef4444";
      geoFeatures.push({ geojson: lg, color: c, label: `${l.number || "Lot"} — ${tv(l.auctionStatus)}` });
    }
  }

  const actual = plotTotalArea(plot);
  const decree = plot.areaDecree ?? 0;
  const farq = actual - decree;

  const landTypes: [string, number | null][] = [
    ["Ekin yeri", plot.areaEkin],
    ["Ko'p yillik daraxtzorlar", plot.areaDaraxtzor],
    ["Yaylov", plot.areaYaylov],
    ["Boshqa yerlar", plot.areaBoshqa],
  ];

  const processes: { key: keyof typeof pr; titleKey: string; value: string | null }[] = [
    { key: "reserve", titleKey: "stats.reserveProcess", value: plot.reserveStatus },
    { key: "allocation", titleKey: "stats.allocationProcess", value: plot.allocationStatus },
    { key: "category", titleKey: "stats.categoryProcess", value: plot.categoryChangeStatus },
    { key: "alloc543", titleKey: "stats.alloc543Process", value: plot.alloc543Status },
  ];

  const lotsEnabled = plot.masterPlan === MASTER_PLAN_DONE;
  const countBy = (s: string) =>
    plot.lots.filter((l) => l.auctionStatus === s).length;

  return (
    <div className="space-y-5">
      <div>
        <Link href="/" className="text-sm text-brand-700 hover:underline dark:text-brand-300">
          ← {t("nav.statistics")}
        </Link>
        <h1 className="mt-1 text-xl font-semibold text-slate-800 dark:text-white">
          {plot.projectName}
        </h1>
      </div>

      {/* Asosiy ma'lumotlar */}
      {show.basic ? (
      <Card>
        <CardHeader title={t("detail.basic")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          {b.region ? <Row label={t("col.region")} value={tv(plot.region ?? "") || "—"} /> : null}
          {b.district ? <Row label={t("col.district")} value={tv(plot.district ?? "") || "—"} /> : null}
          {b.name ? <Row label={t("proj.name")} value={plot.projectName} /> : null}
          {b.area ? <Row label={t("proj.area")} value={fa(actual)} /> : null}
          {b.user ? <Row label={t("col.user")} value={plot.landUser || "—"} /> : null}
          {b.masterPlan ? (
            <Row
              label={t("proj.masterPlan")}
              value={<Badge color="blue">{tv(plot.masterPlan)}</Badge>}
            />
          ) : null}
          {b.masterPlan && masterPlanDocs.length > 0 ? (
            <Row
              label={t("proj.masterPlanDocs")}
              value={
                <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
                  {masterPlanDocs.map((d) => {
                    const viewable = d.mimeType.includes("pdf") || d.mimeType.startsWith("image/");
                    return (
                      <div key={d.id} className="flex flex-wrap items-center gap-3">
                        <a href={`/api/documents/${d.id}`} className="text-brand-700 hover:underline dark:text-brand-300">📄 {d.originalName}</a>
                        {viewable ? (
                          <a href={`/api/documents/${d.id}?view=1`} target="_blank" rel="noreferrer" className="text-xs text-slate-500 hover:underline dark:text-slate-400">
                            ({t("common.view")})
                          </a>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              }
            />
          ) : null}
        </dl>
      </Card>
      ) : null}

      {/* Loyiha ma'lumotlari */}
      {showInfo ? (
      <Card>
        <CardHeader title={t("proj.infoSection")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          {inf.description && plot.description ? <Row label={t("proj.description")} value={plot.description} /> : null}
          {inf.tourismType && plot.tourismType ? <Row label={t("proj.tourismType")} value={tv(plot.tourismType)} /> : null}
          {inf.projectStatus && plot.projectStatus ? <Row label={t("proj.projectStatus")} value={<Badge color="blue">{tv(plot.projectStatus)}</Badge>} /> : null}
          {inf.address && plot.address ? <Row label={t("proj.address")} value={plot.address} /> : null}
          {inf.cadastre && cadNumbersList.length > 0 ? (
            <Row
              label={t("proj.cadastre")}
              value={
                <div className="flex flex-wrap gap-2">
                  {cadNumbersList.map((n) => (
                    <span key={n} className="inline-flex items-center rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
                      {n}
                    </span>
                  ))}
                </div>
              }
            />
          ) : null}
          {inf.cadastreDocs && cadastreDocs.length > 0 ? (
            <Row
              label={t("proj.cadastreDocs")}
              value={
                <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
                  {cadastreDocs.map((d) => {
                    const viewable = d.mimeType.includes("pdf") || d.mimeType.startsWith("image/");
                    return (
                      <div key={d.id} className="flex flex-wrap items-center gap-3">
                        <a href={`/api/documents/${d.id}`} className="text-brand-700 hover:underline dark:text-brand-300">📄 {d.originalName}</a>
                        {viewable ? (
                          <a href={`/api/documents/${d.id}?view=1`} target="_blank" rel="noreferrer" className="text-xs text-slate-500 hover:underline dark:text-slate-400">
                            ({t("common.view")})
                          </a>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              }
            />
          ) : null}
          {inf.images && images.length > 0 ? (
            <div className="px-4 py-3">
              <div className="mb-2 text-sm text-slate-500 dark:text-slate-400">{t("proj.images")}</div>
              <ImageGallery images={images} />
            </div>
          ) : null}
          {inf.investment && plot.investment != null ? <Row label={t("proj.investment")} value={plot.investment.toLocaleString("ru-RU")} /> : null}
          {inf.jobs && plot.jobs != null ? <Row label={t("proj.jobs")} value={plot.jobs} /> : null}
          {inf.dates && (plot.startDate || plot.endDate) ? (
            <Row
              label={t("proj.dates")}
              value={`${plot.startDate ? formatDate(plot.startDate) : "—"} → ${plot.endDate ? formatDate(plot.endDate) : "—"}`}
            />
          ) : null}
          {inf.geoFile && plot.geoFileName ? (
            <Row
              label={t("geo.section")}
              value={
                <a href={`/api/projects/${plot.id}/geo`} className="text-brand-700 hover:underline dark:text-brand-300">
                  📍 {plot.geoOriginalName || t("common.download")}
                </a>
              }
            />
          ) : null}
        </dl>
      </Card>
      ) : null}

      {/* Xaritada joylashuv */}
      {showInfo && inf.map ? (
        <Card>
          <CardHeader title={t("map.section")} />
          <div className="space-y-3 p-4">
            <GeoMap features={geoFeatures} />
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: "#2563eb" }} /> {t("proj.name")}</span>
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: "#ef4444" }} /> {tv("Qo'yilmagan")}</span>
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: "#f59e0b" }} /> {tv("Auksionda")}</span>
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: "#10b981" }} /> {tv("G'olib aniqlangan")}</span>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Maydon ko'rsatkichlari */}
      {show.area ? (
      <Card>
        <CardHeader title={t("detail.area")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          {ar.decree ? <Row label={t("stats.decreeArea")} value={fa(decree)} /> : null}
          {ar.actual ? <Row label={t("stats.actualArea")} value={fa(actual)} /> : null}
          {ar.diff ? (
            <Row
              label={t("stats.diff")}
              value={
                <span className={farq !== 0 ? "text-amber-600 dark:text-amber-400" : ""}>
                  {fa(farq)}
                </span>
              }
            />
          ) : null}
          {ar.landTypes ? (
          <div className="px-4 py-3">
            <div className="mb-2 text-sm text-slate-500 dark:text-slate-400">
              {t("stats.landTypesArea")}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {landTypes.map(([label, v]) => (
                <div
                  key={label}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/50"
                >
                  <div className="text-sm font-semibold text-slate-800 dark:text-white">
                    {fa(v)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {tv(label)}
                  </div>
                </div>
              ))}
            </div>
          </div>
          ) : null}
        </dl>
      </Card>
      ) : null}

      {/* Jarayonlar */}
      {show.processes ? (
      <Card>
        <CardHeader title={t("detail.processes")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          {processes
            .filter((p) => pr[p.key])
            .map((p) => (
              <Row
                key={p.key}
                label={t(p.titleKey)}
                value={
                  p.value ? (
                    <Badge color={kindColor(statusKind(p.value))}>{tv(p.value)}</Badge>
                  ) : (
                    "—"
                  )
                }
              />
            ))}
          {pr.documents ? (
            <Row label={t("doc.count")} value={plot._count.documents} />
          ) : null}
        </dl>
      </Card>
      ) : null}

      {/* Lotlar / auksion */}
      {lotsEnabled && show.lots ? (
        <Card>
          <CardHeader
            title={t("proj.lotsSection")}
            actions={<Badge color="green">{t("proj.lots")}: {plot.lots.length}</Badge>}
          />
          {li.summary ? (
            <div className="grid grid-cols-3 gap-3 p-4">
              {[
                ["Qo'yilmagan", t("proj.notPlaced")],
                ["Auksionda", t("proj.inAuction")],
                ["G'olib aniqlangan", t("proj.winner")],
              ].map(([status, label]) => (
                <div
                  key={status}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center dark:border-slate-700 dark:bg-slate-800/50"
                >
                  <div className="text-lg font-bold text-slate-800 dark:text-white">
                    {countBy(status)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
                </div>
              ))}
            </div>
          ) : null}
          {plot.lots.length > 0 ? (
            <div className="overflow-x-auto px-4 pb-4">
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {li.number ? <th className="py-1.5 pr-3">{t("proj.lotNumber")}</th> : null}
                    {li.area ? <th className="py-1.5 pr-3 text-right">{t("col.area")}</th> : null}
                    {li.status ? <th className="py-1.5 pr-3">{t("proj.auction")}</th> : null}
                    {li.winner ? <th className="py-1.5 pr-3">{t("lot.winner")}</th> : null}
                    {li.startPrice ? <th className="py-1.5 pr-3 text-right">{t("lot.startPrice")}</th> : null}
                    {li.soldPrice ? <th className="py-1.5 pr-3 text-right">{t("lot.soldPrice")}</th> : null}
                    {li.contract ? <th className="py-1.5 pr-3">{t("lot.contract")}</th> : null}
                    {li.auctionUrl ? <th className="py-1.5">E-AUKSION</th> : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {plot.lots.map((l) => (
                    <tr key={l.id}>
                      {li.number ? <td className="py-1.5 pr-3 font-medium text-slate-800 dark:text-slate-100">{l.number || "—"}</td> : null}
                      {li.area ? <td className="py-1.5 pr-3 text-right text-slate-700 dark:text-slate-200">{fa(l.area)}</td> : null}
                      {li.status ? (
                        <td className="py-1.5 pr-3">
                          <Badge color={kindColor(l.auctionStatus === "G'olib aniqlangan" ? "done" : l.auctionStatus === "Auksionda" ? "progress" : "todo")}>
                            {tv(l.auctionStatus)}
                          </Badge>
                        </td>
                      ) : null}
                      {li.winner ? <td className="py-1.5 pr-3 text-slate-700 dark:text-slate-200">{l.winner || "—"}</td> : null}
                      {li.startPrice ? <td className="py-1.5 pr-3 text-right text-slate-700 dark:text-slate-200">{l.startPrice != null ? l.startPrice.toLocaleString("ru-RU") : "—"}</td> : null}
                      {li.soldPrice ? <td className="py-1.5 pr-3 text-right font-medium text-slate-800 dark:text-slate-100">{l.soldPrice != null ? l.soldPrice.toLocaleString("ru-RU") : "—"}</td> : null}
                      {li.contract ? (
                        <td className="py-1.5 pr-3 text-slate-700 dark:text-slate-200">
                          {l.contractNumber || "—"}
                          {l.contractDate ? <span className="text-slate-400"> · {formatDate(l.contractDate)}</span> : null}
                        </td>
                      ) : null}
                      {li.auctionUrl ? (
                        <td className="py-1.5">
                          {l.auctionUrl ? (
                            <a
                              href={l.auctionUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 hover:shadow"
                            >
                              🔗 {t("lot.auctionView")}
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
