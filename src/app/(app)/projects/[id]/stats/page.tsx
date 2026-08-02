import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { getT } from "@/lib/server-i18n";
import { Card, CardHeader, Badge } from "@/components/ui";
import { formatArea, plotTotalArea } from "@/lib/utils";
import { statusKind, MASTER_PLAN_DONE } from "@/lib/constants";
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
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { t, tv } = await getT();
  const fa = (v: number | null | undefined) => formatArea(v, t("unit.ha"));

  const { id } = await params;
  const pid = Number(id);
  if (!Number.isInteger(pid)) notFound();

  const [plot, settingRow] = await Promise.all([
    prisma.landPlot.findUnique({
      where: { id: pid },
      include: {
        lots: true,
        _count: { select: { documents: true } },
      },
    }),
    prisma.setting.findUnique({ where: { key: STATS_VISIBILITY_KEY } }),
  ]);
  if (!plot) notFound();

  const show = parseStatsSettings(settingRow?.value).projectItems;

  const actual = plotTotalArea(plot);
  const decree = plot.areaDecree ?? 0;
  const farq = actual - decree;

  const landTypes: [string, number | null][] = [
    ["Ekin yeri", plot.areaEkin],
    ["Ko'p yillik daraxtzorlar", plot.areaDaraxtzor],
    ["Yaylov", plot.areaYaylov],
    ["Boshqa yerlar", plot.areaBoshqa],
  ];

  const processes: [string, string | null][] = [
    ["stats.reserveProcess", plot.reserveStatus],
    ["stats.allocationProcess", plot.allocationStatus],
    ["stats.categoryProcess", plot.categoryChangeStatus],
    ["stats.alloc543Process", plot.alloc543Status],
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
          <Row label={t("col.region")} value={tv(plot.region ?? "") || "—"} />
          <Row label={t("col.district")} value={tv(plot.district ?? "") || "—"} />
          <Row label={t("proj.name")} value={plot.projectName} />
          <Row label={t("col.user")} value={plot.landUser || "—"} />
          <Row
            label={t("proj.masterPlan")}
            value={<Badge color="blue">{tv(plot.masterPlan)}</Badge>}
          />
        </dl>
      </Card>
      ) : null}

      {/* Maydon ko'rsatkichlari */}
      {show.area ? (
      <Card>
        <CardHeader title={t("detail.area")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          <Row label={t("stats.decreeArea")} value={fa(decree)} />
          <Row label={t("stats.actualArea")} value={fa(actual)} />
          <Row
            label={t("stats.diff")}
            value={
              <span className={farq !== 0 ? "text-amber-600 dark:text-amber-400" : ""}>
                {fa(farq)}
              </span>
            }
          />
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
        </dl>
      </Card>
      ) : null}

      {/* Jarayonlar */}
      {show.processes ? (
      <Card>
        <CardHeader title={t("detail.processes")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          {processes.map(([titleKey, value]) => (
            <Row
              key={titleKey}
              label={t(titleKey)}
              value={
                value ? (
                  <Badge color={kindColor(statusKind(value))}>{tv(value)}</Badge>
                ) : (
                  "—"
                )
              }
            />
          ))}
          <Row label={t("doc.count")} value={plot._count.documents} />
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
        </Card>
      ) : null}
    </div>
  );
}
