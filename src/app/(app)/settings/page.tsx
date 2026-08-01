import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { SettingsManager } from "@/components/SettingsManager";
import { STATS_VISIBILITY_KEY, parseStatsVisibility } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  const row = await prisma.setting.findUnique({
    where: { key: STATS_VISIBILITY_KEY },
  });
  const initial = parseStatsVisibility(row?.value);

  return <SettingsManager initial={initial} />;
}
