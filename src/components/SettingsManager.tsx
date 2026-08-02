"use client";

import { useState } from "react";
import { Card, CardHeader, Checkbox, Button } from "@/components/ui";
import {
  STATS_SECTIONS,
  STATS_SECTION_LABEL_KEY,
  STAT_CARDS,
  STAT_CARD_LABEL_KEY,
  PROCESS_ITEMS,
  PROCESS_ITEM_LABEL_KEY,
  LAND_ITEMS,
  LAND_ITEM_LABEL_KEY,
  PROJECT_ITEMS,
  PROJECT_ITEM_LABEL_KEY,
  type StatsSettings,
  type StatsSection,
} from "@/lib/settings";
import { useLang } from "@/components/Providers";

// Har bir bo'lim uchun ichki (element) sozlamalari
type SubGroupKey = "cards" | "processes" | "landTypes" | "preReserve" | "projectItems";
const SUB_GROUPS: Partial<
  Record<
    StatsSection,
    { group: SubGroupKey; items: readonly string[]; labelKey: Record<string, string>; subKey: string }
  >
> = {
  cards: { group: "cards", items: STAT_CARDS, labelKey: STAT_CARD_LABEL_KEY, subKey: "settings.cardsSub" },
  processes: { group: "processes", items: PROCESS_ITEMS, labelKey: PROCESS_ITEM_LABEL_KEY, subKey: "settings.itemsSub" },
  landTypes: { group: "landTypes", items: LAND_ITEMS, labelKey: LAND_ITEM_LABEL_KEY, subKey: "settings.itemsSub" },
  preReserve: { group: "preReserve", items: LAND_ITEMS, labelKey: LAND_ITEM_LABEL_KEY, subKey: "settings.itemsSub" },
  projectsTab: { group: "projectItems", items: PROJECT_ITEMS, labelKey: PROJECT_ITEM_LABEL_KEY, subKey: "settings.projItemsSub" },
};

export function SettingsManager({ initial }: { initial: StatsSettings }) {
  const { t } = useLang();
  const [settings, setSettings] = useState<StatsSettings>(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleSection(key: StatsSection, checked: boolean) {
    setSettings((s) => ({ ...s, sections: { ...s.sections, [key]: checked } }));
    setSaved(false);
  }
  function toggleItem(group: SubGroupKey, key: string, checked: boolean) {
    setSettings((s) => ({ ...s, [group]: { ...s[group], [key]: checked } }));
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Xatolik");
      } else {
        setSaved(true);
      }
    } catch {
      setError("Server xatosi");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-800 dark:text-white">
          {t("settings.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("settings.subtitle")}
        </p>
      </div>

      <Card>
        <CardHeader title={t("settings.statsVisibility")} />
        <div className="space-y-3 p-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t("settings.statsVisibilityHint")}
          </p>

          <div className="space-y-2">
            {STATS_SECTIONS.map((key) => {
              const sub = SUB_GROUPS[key];
              return (
                <div key={key}>
                  <Checkbox
                    checked={settings.sections[key]}
                    onChange={(c) => toggleSection(key, c)}
                    label={t(STATS_SECTION_LABEL_KEY[key])}
                  />
                  {sub ? (
                    <div className="ml-6 mt-2 space-y-2 border-l-2 border-slate-200 pl-4 dark:border-slate-700">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {t(sub.subKey)}
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {sub.items.map((ik) => (
                          <Checkbox
                            key={ik}
                            checked={
                              (settings[sub.group] as Record<string, boolean>)[ik]
                            }
                            disabled={!settings.sections[key]}
                            onChange={(c) => toggleItem(sub.group, ik, c)}
                            label={t(sub.labelKey[ik])}
                          />
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button onClick={save} disabled={saving}>
              {saving ? t("common.saving") : t("common.save")}
            </Button>
            {saved ? (
              <span className="text-sm text-green-600 dark:text-green-400">
                ✓ {t("settings.saved")}
              </span>
            ) : null}
            {error ? (
              <span className="text-sm text-red-600 dark:text-red-400">{error}</span>
            ) : null}
          </div>
        </div>
      </Card>
    </div>
  );
}
