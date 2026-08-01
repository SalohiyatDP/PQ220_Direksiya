"use client";

import { useState } from "react";
import { Card, CardHeader, Badge, Select } from "@/components/ui";
import { MASTER_PLAN_STATUSES } from "@/lib/constants";
import { formatArea } from "@/lib/utils";
import { useLang } from "@/components/Providers";

export interface ProjectDetailData {
  id: number;
  region: string;
  district: string;
  name: string;
  area: number | null;
  masterPlan: string;
  lots: {
    count: number;
    notPlaced: number;
    inAuction: number;
    winner: number;
  };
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

export function ProjectDetail({ data }: { data: ProjectDetailData }) {
  const { t, tv } = useLang();
  const [masterPlan, setMasterPlan] = useState(data.masterPlan);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lotsEnabled = masterPlan === "Ishlab chiqilgan";

  async function changeMasterPlan(value: string) {
    const prev = masterPlan;
    setMasterPlan(value);
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masterPlan: value }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || t("common.save"));
        setMasterPlan(prev);
      }
    } catch {
      setError("Server error");
      setMasterPlan(prev);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader title={t("detail.basic")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          <Row label={t("col.region")} value={tv(data.region) || "—"} />
          <Row label={t("col.district")} value={tv(data.district) || "—"} />
          <Row label={t("proj.name")} value={data.name} />
          <Row label={t("proj.area")} value={formatArea(data.area, t("unit.ha"))} />
          <Row
            label={t("proj.masterPlan")}
            value={
              <div className="flex items-center gap-2">
                <div className="max-w-[220px]">
                  <Select
                    value={masterPlan}
                    onChange={(e) => changeMasterPlan(e.target.value)}
                    disabled={saving}
                  >
                    {MASTER_PLAN_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {tv(s)}
                      </option>
                    ))}
                  </Select>
                </div>
                {saving ? (
                  <span className="text-xs text-slate-400">{t("common.loading")}</span>
                ) : null}
              </div>
            }
          />
        </dl>
        {error ? (
          <div className="border-t border-slate-100 px-4 py-2 text-sm text-red-600 dark:border-slate-800 dark:text-red-400">
            {error}
          </div>
        ) : null}
      </Card>

      <Card className={lotsEnabled ? "" : "opacity-60"}>
        <CardHeader
          title={t("proj.lotsSection")}
          actions={
            <Badge color={lotsEnabled ? "green" : "slate"}>
              {t("proj.lots")}: {data.lots.count}
            </Badge>
          }
        />
        {lotsEnabled ? (
          <dl className="divide-y divide-slate-100 dark:divide-slate-800">
            <Row label={t("proj.lots")} value={data.lots.count} />
            <Row
              label={t("proj.auction")}
              value={
                <div className="space-y-0.5 text-sm">
                  <div>{data.lots.notPlaced} {t("proj.notPlaced")}</div>
                  <div>{data.lots.inAuction} {t("proj.inAuction")}</div>
                  <div>{data.lots.winner} {t("proj.winner")}</div>
                </div>
              }
            />
            <div className="px-4 py-6 text-center text-sm text-slate-400">
              🛠 {t("proj.detailSoon")}
            </div>
          </dl>
        ) : (
          <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            🔒 {t("proj.lotsLocked")}
          </div>
        )}
      </Card>
    </>
  );
}
