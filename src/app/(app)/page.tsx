import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { plotTotalArea } from "@/lib/utils";
import {
  RESERVE_STATUSES,
  ALLOCATION_STATUSES,
  CATEGORY_CHANGE_STATUSES,
  ALLOC543_STATUSES,
  statusKind,
} from "@/lib/constants";
import { StatsView, type StatsData, type ProcessBlock } from "@/components/StatsView";
import { STATS_VISIBILITY_KEY, parseStatsSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

type PlotLite = {
  id: number;
  basisId: number | null;
  region: string | null;
  district: string | null;
  projectName: string;
  landUser: string;
  areaDecree: number | null;
  areaEkin: number | null;
  areaDaraxtzor: number | null;
  areaYaylov: number | null;
  areaBoshqa: number | null;
  preEkin: number | null;
  preDaraxtzor: number | null;
  preYaylov: number | null;
  preBoshqa: number | null;
  reserveStatus: string;
  allocationStatus: string;
  categoryChangeStatus: string | null;
  alloc543Status: string | null;
  ccArea: number | null;
  createdAt: Date;
};

function buildRows(
  list: PlotLite[],
  field: keyof PlotLite,
  statuses: readonly string[],
  areaFn: (p: PlotLite) => number
) {
  return statuses
    .map((s) => {
      const items = list.filter((p) => (p[field] ?? "") === s);
      return {
        value: s,
        count: items.length,
        area: items.reduce((sum, p) => sum + areaFn(p), 0),
        kind: statusKind(s),
      };
    })
    .filter((r) => r.count > 0);
}

function processes(list: PlotLite[]): ProcessBlock[] {
  // Zaxira/ajratish/543 uchun uchastkaning amaldagi maydoni,
  // toifa o'zgartirish uchun esa faqat toifa o'zgartirish maydoni (ccArea).
  const totalArea = (p: PlotLite) => plotTotalArea(p);
  const ccAreaFn = (p: PlotLite) => p.ccArea ?? 0;
  return [
    { titleKey: "stats.reserveProcess", rows: buildRows(list, "reserveStatus", RESERVE_STATUSES, totalArea) },
    { titleKey: "stats.allocationProcess", rows: buildRows(list, "allocationStatus", ALLOCATION_STATUSES, totalArea) },
    { titleKey: "stats.categoryProcess", rows: buildRows(list, "categoryChangeStatus", CATEGORY_CHANGE_STATUSES, ccAreaFn) },
    { titleKey: "stats.alloc543Process", rows: buildRows(list, "alloc543Status", ALLOC543_STATUSES, totalArea) },
  ];
}

export default async function DashboardPage() {
  await getCurrentUser();

  const [plots, docCount, decisionCount, bases, settingRow, allLots] = await Promise.all([
    prisma.landPlot.findMany({
      orderBy: [{ district: "asc" }, { projectName: "asc" }],
      select: {
        id: true,
        basisId: true,
        region: true,
        district: true,
        projectName: true,
        landUser: true,
        areaDecree: true,
        areaEkin: true,
        areaDaraxtzor: true,
        areaYaylov: true,
        areaBoshqa: true,
        preEkin: true,
        preDaraxtzor: true,
        preYaylov: true,
        preBoshqa: true,
        reserveStatus: true,
        allocationStatus: true,
        categoryChangeStatus: true,
        alloc543Status: true,
        ccArea: true,
        createdAt: true,
      },
    }),
    prisma.document.count(),
    prisma.decision.count(),
    prisma.basis.findMany({ orderBy: { name: "asc" } }),
    prisma.setting.findUnique({ where: { key: STATS_VISIBILITY_KEY } }),
    prisma.lot.findMany({ select: { auctionStatus: true, startPrice: true, soldPrice: true } }),
  ]);
  const settings = parseStatsSettings(settingRow?.value);

  const list = plots as PlotLite[];
  const decreeSum = list.reduce((s, p) => s + (p.areaDecree ?? 0), 0);
  const actualSum = list.reduce((s, p) => s + plotTotalArea(p), 0);

  const mkTypes = (keys: [string, string][]) =>
    keys.map(([key, label]) => ({
      label,
      area: list.reduce(
        (s, p) => s + ((p[key as keyof PlotLite] as number | null) ?? 0),
        0
      ),
    }));

  const landTypes = mkTypes([
    ["areaEkin", "Ekin yeri"],
    ["areaDaraxtzor", "Ko'p yillik daraxtzorlar"],
    ["areaYaylov", "Yaylov"],
    ["areaBoshqa", "Boshqa yerlar"],
  ]);
  const preTypes = mkTypes([
    ["preEkin", "Ekin yeri"],
    ["preDaraxtzor", "Ko'p yillik daraxtzorlar"],
    ["preYaylov", "Yaylov"],
    ["preBoshqa", "Boshqa yerlar"],
  ]);

  // Toifa o'zgartirish maydonlari (izoh uchun)
  const sumCc = (pred: (p: PlotLite) => boolean) =>
    list.filter(pred).reduce((s, p) => s + (p.ccArea ?? 0), 0);
  const ccBreakdown = {
    toSubmit: sumCc((p) => p.categoryChangeStatus === "Toifa o'zgartirishga kiritish lozim"),
    submitted: sumCc((p) => p.categoryChangeStatus === "Toifa o'zgartirishga kiritildi"),
    changed: sumCc((p) => p.categoryChangeStatus === "Toifa o'zgartirildi"),
  };

  const districtMap = new Map<string, PlotLite[]>();
  for (const p of list) {
    const key = p.district?.trim() || "—";
    if (!districtMap.has(key)) districtMap.set(key, []);
    districtMap.get(key)!.push(p);
  }
  const districtGroups = Array.from(districtMap.entries()).sort((a, b) =>
    a[0].localeCompare(b[0], "uz")
  );

  const districts = districtGroups.map(([district, items]) => ({
    district,
    region: items[0]?.region || "",
    count: items.length,
    area: items.reduce((s, p) => s + plotTotalArea(p), 0),
    decree: items.reduce((s, p) => s + (p.areaDecree ?? 0), 0),
  }));

  const detail = districtGroups.map(([district, items]) => ({
    district,
    region: items[0]?.region || "",
    decree: items.reduce((s, p) => s + (p.areaDecree ?? 0), 0),
    actual: items.reduce((s, p) => s + plotTotalArea(p), 0),
    items: items.map((p) => {
      const actual = plotTotalArea(p);
      return {
        id: p.id,
        projectName: p.projectName,
        landUser: p.landUser,
        decree: p.areaDecree ?? 0,
        actual,
        farq: actual - (p.areaDecree ?? 0),
        reserveStatus: p.reserveStatus,
        allocationStatus: p.allocationStatus,
      };
    }),
  }));

  // Asoslar bo'yicha tahlil
  const nameById = new Map(bases.map((b) => [b.id, b.name]));
  const basisMap = new Map<string, PlotLite[]>();
  for (const p of list) {
    const key = p.basisId != null ? String(p.basisId) : "none";
    if (!basisMap.has(key)) basisMap.set(key, []);
    basisMap.get(key)!.push(p);
  }
  const basisGroups = Array.from(basisMap.entries())
    .map(([key, items]) => ({
      id: key,
      name:
        key === "none"
          ? "— Asos ko'rsatilmagan —"
          : nameById.get(Number(key)) || `#${key}`,
      totalObjects: items.length,
      decreeSum: items.reduce((s, p) => s + (p.areaDecree ?? 0), 0),
      actualSum: items.reduce((s, p) => s + plotTotalArea(p), 0),
      processes: processes(items),
    }))
    .sort((a, b) => b.actualSum - a.actualSum);

  // Loyihalar ro'yxati (kiritilgan tartibda — Loyihalar sahifasidagi kabi)
  const projects = [...list]
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .map((p) => ({
      id: p.id,
      region: p.region ?? "",
      district: p.district ?? "",
      name: p.projectName,
      actualArea: plotTotalArea(p),
    }));

  // Loyihalar (auksion) bo'yicha umumiy hisobot
  const soldLots = allLots.filter((l) => l.auctionStatus === "G'olib aniqlangan");
  const projectsSummary = {
    totalProjects: list.length,
    totalLots: allLots.length,
    placed: allLots.filter((l) => l.auctionStatus === "Auksionda").length,
    notPlaced: allLots.filter((l) => l.auctionStatus === "Qo'yilmagan").length,
    sold: soldLots.length,
    sumTotal: soldLots.reduce((s, l) => s + (l.soldPrice ?? 0), 0),
    sumExpected: allLots
      .filter((l) => l.auctionStatus !== "G'olib aniqlangan")
      .reduce((s, l) => s + (l.startPrice ?? 0), 0),
  };

  const data: StatsData = {
    totalObjects: list.length,
    decreeSum,
    actualSum,
    farqSum: actualSum - decreeSum,
    decisionCount,
    docCount,
    processes: processes(list),
    landTypes,
    preTypes,
    ccBreakdown,
    districts,
    detail,
    basisGroups,
    projects,
    projectsSummary,
  };

  return <StatsView data={data} settings={settings} />;
}
