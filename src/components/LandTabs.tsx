"use client";

import { useState } from "react";
import { useLang } from "@/components/Providers";
import { DecisionsManager, type DecisionRow } from "@/components/DecisionsManager";
import { BasisManager, type BasisRow } from "@/components/BasisManager";

export function LandTabs({
  decisions,
  bases,
}: {
  decisions: DecisionRow[];
  bases: BasisRow[];
}) {
  const { t } = useLang();
  const [tab, setTab] = useState<"decisions" | "bases">("decisions");

  const btn = (key: "decisions" | "bases", label: string) => (
    <button
      onClick={() => setTab(key)}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
        tab === key
          ? "bg-brand-600 text-white"
          : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-800 dark:text-white">
          {t("nav.land")}
        </h1>
      </div>
      <div className="flex gap-2">
        {btn("decisions", t("land.decisions"))}
        {btn("bases", t("land.bases"))}
      </div>
      {tab === "decisions" ? (
        <DecisionsManager initialRows={decisions} />
      ) : (
        <BasisManager initialRows={bases} />
      )}
    </div>
  );
}
