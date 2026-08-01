"use client";

import { useState } from "react";
import { Card, CardHeader, Checkbox, Button } from "@/components/ui";
import {
  STATS_SECTIONS,
  STATS_SECTION_LABEL_KEY,
  type StatsVisibility,
} from "@/lib/settings";
import { useLang } from "@/components/Providers";

export function SettingsManager({
  initial,
}: {
  initial: StatsVisibility;
}) {
  const { t } = useLang();
  const [vis, setVis] = useState<StatsVisibility>(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggle(key: keyof StatsVisibility, checked: boolean) {
    setVis((v) => ({ ...v, [key]: checked }));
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
        body: JSON.stringify({ statsVisibility: vis }),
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
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {STATS_SECTIONS.map((key) => (
              <Checkbox
                key={key}
                checked={vis[key]}
                onChange={(c) => toggle(key, c)}
                label={t(STATS_SECTION_LABEL_KEY[key])}
              />
            ))}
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
