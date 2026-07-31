import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { Card, Badge } from "@/components/ui";
import { formatArea, plotTotalArea } from "@/lib/utils";
import { LAND_CATEGORIES, PROCESS_STAGES, LAND_LOCATIONS } from "@/lib/constants";

export const dynamic = "force-dynamic";

function stageColor(
  stage: string
): "slate" | "green" | "blue" | "amber" | "red" {
  if (stage === "Yer ajratish qarori chiqdi") return "green";
  if (stage.includes("chiqdi")) return "green";
  if (stage.includes("kiritildi")) return "blue";
  if (stage.includes("lozim")) return "amber";
  return "slate";
}

export default async function PlotsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    stage?: string;
    location?: string;
  }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const category = sp.category?.trim() || "";
  const stage = sp.stage?.trim() || "";
  const location = sp.location?.trim() || "";

  const where: Record<string, unknown> = {};
  if (q) {
    where.OR = [
      { projectName: { contains: q } },
      { landUser: { contains: q } },
      { reserveDecisionNumber: { contains: q } },
      { allocationDecisionNumber: { contains: q } },
    ];
  }
  if (category) where.landCategory = category;
  if (stage) where.stage = stage;
  if (location) where.initialLocation = location;

  const plots = await prisma.landPlot.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { documents: true } } },
  });

  const totalAll = plots.reduce((s, p) => s + plotTotalArea(p), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">
            Yer uchastkalari
          </h1>
          <p className="text-sm text-slate-500">
            Jami: {plots.length} ta · {formatArea(totalAll)}
          </p>
        </div>
        <Link
          href="/plots/new"
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          + Yangi qo'shish
        </Link>
      </div>

      {/* Filtrlar */}
      <Card className="p-4">
        <form
          method="GET"
          className="grid grid-cols-1 gap-3 md:grid-cols-5 md:items-end"
        >
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Qidiruv
            </label>
            <input
              name="q"
              defaultValue={q}
              placeholder="Loyiha, foydalanuvchi yoki qaror raqami"
              className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Toifa
            </label>
            <select
              name="category"
              defaultValue={category}
              className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              <option value="">Barchasi</option>
              {LAND_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Bosqich
            </label>
            <select
              name="stage"
              defaultValue={stage}
              className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              <option value="">Barchasi</option>
              {PROCESS_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Holat
              </label>
              <select
                name="location"
                defaultValue={location}
                className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              >
                <option value="">Barchasi</option>
                {LAND_LOCATIONS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="self-end rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900"
            >
              Qidirish
            </button>
          </div>
        </form>
      </Card>

      {/* Jadval */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  #
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Hudud / loyiha
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Foydalanuvchi
                </th>
                <th className="px-4 py-3 text-right font-semibold text-slate-600">
                  Jami (ga)
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Toifa
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Holat
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">
                  Bosqich
                </th>
                <th className="px-4 py-3 text-center font-semibold text-slate-600">
                  Hujjat
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {plots.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-slate-400"
                  >
                    Ma'lumot topilmadi
                  </td>
                </tr>
              ) : (
                plots.map((p, i) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-400">{i + 1}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/plots/${p.id}`}
                        className="font-medium text-brand-700 hover:underline"
                      >
                        {p.projectName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{p.landUser}</td>
                    <td className="px-4 py-3 text-right text-slate-700">
                      {formatArea(plotTotalArea(p))}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {p.landCategory || "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {p.initialLocation || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge color={stageColor(p.stage)}>{p.stage}</Badge>
                    </td>
                    <td className="px-4 py-3 text-center text-slate-600">
                      {p._count.documents}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
