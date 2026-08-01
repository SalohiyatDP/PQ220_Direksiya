"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, Badge, Select, Button, Input } from "@/components/ui";
import {
  MASTER_PLAN_STATUSES,
  AUCTION_STATUSES,
  MASTER_PLAN_DONE,
  auctionKind,
} from "@/lib/constants";
import { formatArea } from "@/lib/utils";
import { useLang } from "@/components/Providers";

export interface LotRow {
  id: number;
  number: string | null;
  area: number | null;
  auctionStatus: string;
  note: string | null;
}

export interface ProjectDetailData {
  id: number;
  region: string;
  district: string;
  name: string;
  area: number | null;
  masterPlan: string;
  lots: LotRow[];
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

function auctionBadge(kind: string): "green" | "amber" | "red" {
  if (kind === "done") return "green";
  if (kind === "progress") return "amber";
  return "red";
}

export function ProjectDetail({ data }: { data: ProjectDetailData }) {
  const { t, tv } = useLang();
  const router = useRouter();

  const [masterPlan, setMasterPlan] = useState(data.masterPlan);
  const [lots, setLots] = useState<LotRow[]>(data.lots);
  const [savingMp, setSavingMp] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // yangi lot formasi
  const [num, setNum] = useState("");
  const [area, setArea] = useState("");
  const [status, setStatus] = useState<string>(AUCTION_STATUSES[0]);
  const [adding, setAdding] = useState(false);

  const lotsEnabled = masterPlan === MASTER_PLAN_DONE;
  const mpLocked = lots.length > 0; // lot kiritilgach master reja bloklanadi

  async function changeMasterPlan(value: string) {
    const prev = masterPlan;
    setMasterPlan(value);
    setSavingMp(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masterPlan: value }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Xatolik");
        setMasterPlan(prev);
      }
    } catch {
      setError("Server xatosi");
      setMasterPlan(prev);
    } finally {
      setSavingMp(false);
    }
  }

  async function addLot(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${data.id}/lots`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: num, area, auctionStatus: status, note: null }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(d.error || "Xatolik");
      } else {
        setLots((prev) => [...prev, d as LotRow]);
        setNum("");
        setArea("");
        setStatus(AUCTION_STATUSES[0]);
      }
    } catch {
      setError("Server xatosi");
    } finally {
      setAdding(false);
    }
  }

  async function updateLotStatus(lotId: number, value: string) {
    const prev = lots;
    setLots((cur) => cur.map((l) => (l.id === lotId ? { ...l, auctionStatus: value } : l)));
    try {
      const res = await fetch(`/api/projects/${data.id}/lots/${lotId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ auctionStatus: value }),
      });
      if (!res.ok) setLots(prev);
    } catch {
      setLots(prev);
    }
  }

  async function deleteLot(lotId: number) {
    if (!confirm(t("proj.lotDeleteConfirm"))) return;
    const prev = lots;
    setLots((cur) => cur.filter((l) => l.id !== lotId));
    try {
      const res = await fetch(`/api/projects/${data.id}/lots/${lotId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setLots(prev);
      } else if (prev.length === 1) {
        // oxirgi lot o'chirildi — master reja qulfi ochilishi uchun yangilaymiz
        router.refresh();
      }
    } catch {
      setLots(prev);
    }
  }

  const fa = (v: number | null) => formatArea(v, t("unit.ha"));
  const countBy = (s: string) => lots.filter((l) => l.auctionStatus === s).length;

  return (
    <>
      <Card>
        <CardHeader title={t("detail.basic")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          <Row label={t("col.region")} value={tv(data.region) || "—"} />
          <Row label={t("col.district")} value={tv(data.district) || "—"} />
          <Row label={t("proj.name")} value={data.name} />
          <Row label={t("proj.area")} value={fa(data.area)} />
          <Row
            label={t("proj.masterPlan")}
            value={
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="max-w-[220px]">
                    <Select
                      value={masterPlan}
                      onChange={(e) => changeMasterPlan(e.target.value)}
                      disabled={savingMp || mpLocked}
                    >
                      {MASTER_PLAN_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {tv(s)}
                        </option>
                      ))}
                    </Select>
                  </div>
                  {savingMp ? (
                    <span className="text-xs text-slate-400">{t("common.loading")}</span>
                  ) : null}
                </div>
                {mpLocked ? (
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    🔒 {t("proj.masterPlanLocked")}
                  </p>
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
              {t("proj.lots")}: {lots.length}
            </Badge>
          }
        />

        {!lotsEnabled ? (
          <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            🔒 {t("proj.lotsLocked")}
          </div>
        ) : (
          <div className="space-y-4 p-4">
            {/* Auksion xulosasi */}
            <div className="grid grid-cols-3 gap-3">
              {AUCTION_STATUSES.map((s) => (
                <div
                  key={s}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center dark:border-slate-700 dark:bg-slate-800/50"
                >
                  <div className="text-lg font-bold text-slate-800 dark:text-white">
                    {countBy(s)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{tv(s)}</div>
                </div>
              ))}
            </div>

            {/* Lotlar jadvali */}
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-100 text-left text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <th className="px-3 py-2">№</th>
                    <th className="px-3 py-2">{t("proj.lotNumber")}</th>
                    <th className="px-3 py-2 text-right">{t("col.area")}</th>
                    <th className="px-3 py-2">{t("proj.auction")}</th>
                    <th className="px-3 py-2 text-right">{t("col.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {lots.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                        {t("proj.noLots")}
                      </td>
                    </tr>
                  ) : (
                    lots.map((l, i) => (
                      <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="px-3 py-2 text-slate-400">{i + 1}</td>
                        <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-100">
                          {l.number || "—"}
                        </td>
                        <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-200">
                          {fa(l.area)}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <Badge color={auctionBadge(auctionKind(l.auctionStatus))}>
                              {tv(l.auctionStatus)}
                            </Badge>
                            <Select
                              className="max-w-[170px] py-1 text-xs"
                              value={l.auctionStatus}
                              onChange={(e) => updateLotStatus(l.id, e.target.value)}
                            >
                              {AUCTION_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {tv(s)}
                                </option>
                              ))}
                            </Select>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button
                            onClick={() => deleteLot(l.id)}
                            className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                          >
                            {t("common.delete")}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Yangi lot qo'shish */}
            <form
              onSubmit={addLot}
              className="flex flex-wrap items-end gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/40"
            >
              <div className="w-32">
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t("proj.lotNumber")}
                </label>
                <Input value={num} onChange={(e) => setNum(e.target.value)} placeholder="1-lot" />
              </div>
              <div className="w-28">
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t("col.area")}
                </label>
                <Input
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  inputMode="decimal"
                  placeholder="0"
                />
              </div>
              <div className="w-48">
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t("proj.auction")}
                </label>
                <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                  {AUCTION_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {tv(s)}
                    </option>
                  ))}
                </Select>
              </div>
              <Button type="submit" disabled={adding}>
                {adding ? t("common.saving") : `+ ${t("proj.lotAdd")}`}
              </Button>
            </form>
          </div>
        )}
      </Card>
    </>
  );
}
