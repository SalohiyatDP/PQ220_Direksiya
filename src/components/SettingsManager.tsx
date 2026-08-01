"use client";

import { useState } from "react";
import { Card, CardHeader, Checkbox, Button } from "@/components/ui";
import {
  STATS_SECTIONS,
  STATS_SECTION_LABEL_KEY,
  STAT_CARDS,
  STAT_CARD_LABEL_KEY,
  type StatsSettings,
  type StatsSection,
  type StatCard,
} from "@/lib/settings";
import { useLang } from "@/components/Providers";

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
  function toggleCard(key: StatCard, checked: boolean) {
    setSettings((s) => ({ ...s, cards: { ...s.cards, [key]: checked } }));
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
            {STATS_SECTIONS.map((key) => (
              <div key={key}>
                <Checkbox
                  checked={settings.sections[key]}
                  onChange={(c) => toggleSection(key, c)}
                  label={t(STATS_SECTION_LABEL_KEY[key])}
                />
                {/* Kartochkalar bo'limi ichida — qaysi ko'rsatkichlar ko'rinishi */}
                {key === "cards" ? (
                  <div className="ml-6 mt-2 space-y-2 border-l-2 border-slate-200 pl-4 dark:border-slate-700">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {t("settings.cardsSub")}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {STAT_CARDS.map((ck) => (
                        <Checkbox
                          key={ck}
                          checked={settings.cards[ck]}
                          disabled={!settings.sections.cards}
                          onChange={(c) => toggleCard(ck, c)}
                          label={t(STAT_CARD_LABEL_KEY[ck])}
                        />
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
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
