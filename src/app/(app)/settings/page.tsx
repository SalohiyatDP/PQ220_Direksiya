import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { SettingsManager } from "@/components/SettingsManager";
import { STATS_VISIBILITY_KEY, parseStatsSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const [row, dbBases] = await Promise.all([
    prisma.setting.findUnique({ where: { key: STATS_VISIBILITY_KEY } }),
    prisma.basis.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  const initial = parseStatsSettings(row?.value);

  const bases = [
    { id: "none", name: "— Asos ko'rsatilmagan —" },
    ...dbBases.map((b) => ({ id: String(b.id), name: b.name })),
  ];

  return <SettingsManager initial={initial} bases={bases} />;
}
