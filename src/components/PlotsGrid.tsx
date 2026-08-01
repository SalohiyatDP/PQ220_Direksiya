"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  LAND_CATEGORIES,
  RESERVE_STATUSES,
  ALLOCATION_STATUSES,
  CATEGORY_CHANGE_STATUSES,
  ALLOC543_STATUSES,
  DEFAULT_RESERVE_STATUS,
  DEFAULT_ALLOCATION_STATUS,
  REGIONS,
  DEFAULT_REGION,
  NAMANGAN_DISTRICTS,
  isReserveDone,
  isAllocationDone,
  isCategoryChangeDone,
  isAlloc543Done,
  isCategoryChangeActive,
} from "@/lib/constants";
import { formatArea } from "@/lib/utils";

export interface DecisionOption {
  id: number;
  type: string;
  label: string;
}

export interface GridRow {
  id: number;
  isNew?: boolean;
  dirty?: boolean;
  saving?: boolean;
  region: string;
  district: string;
  projectName: string;
  landUser: string;
  landCategory: string;
  areaDecree: number | null;
  areaEkin: number | null;
  areaDaraxtzor: number | null;
  areaYaylov: number | null;
  areaBoshqa: number | null;
  // Avvaldan zaxirada
  preEkin: number | null;
  preDaraxtzor: number | null;
  preYaylov: number | null;
  preBoshqa: number | null;
  // Zaxira jarayoni
  reserveStatus: string;
  reserveDecisionId: number | null;
  reserveEkin: number | null;
  reserveDaraxtzor: number | null;
  reserveYaylov: number | null;
  reserveBoshqa: number | null;
  // Yer ajratish jarayoni
  allocationStatus: string;
  allocationDecisionId: number | null;
  allocEkin: number | null;
  allocDaraxtzor: number | null;
  allocYaylov: number | null;
  allocBoshqa: number | null;
  // Toifa o'zgartirish
  categoryChangeStatus: string;
  categoryChangeDecisionId: number | null;
  ccEkin: number | null;
  ccDaraxtzor: number | null;
  ccYaylov: number | null;
  ccBoshqa: number | null;
  // 543
  alloc543Status: string;
  alloc543DecisionId: number | null;
  note: string;
  docCount: number;
}

function blankRow(): GridRow {
  return {
    id: -(Date.now() * 1000 + Math.floor(Math.random() * 1000)),
    isNew: true,
    dirty: false,
    region: DEFAULT_REGION,
    district: "",
    projectName: "",
    landUser: "",
    landCategory: "",
    areaDecree: null,
    areaEkin: null,
    areaDaraxtzor: null,
    areaYaylov: null,
    areaBoshqa: null,
    preEkin: null,
    preDaraxtzor: null,
    preYaylov: null,
    preBoshqa: null,
    reserveStatus: DEFAULT_RESERVE_STATUS,
    reserveDecisionId: null,
    reserveEkin: null,
    reserveDaraxtzor: null,
    reserveYaylov: null,
    reserveBoshqa: null,
    allocationStatus: DEFAULT_ALLOCATION_STATUS,
    allocationDecisionId: null,
    allocEkin: null,
    allocDaraxtzor: null,
    allocYaylov: null,
    allocBoshqa: null,
    categoryChangeStatus: "",
    categoryChangeDecisionId: null,
    ccEkin: null,
    ccDaraxtzor: null,
    ccYaylov: null,
    ccBoshqa: null,
    alloc543Status: "",
    alloc543DecisionId: null,
    note: "",
    docCount: 0,
  };
}

function rowTotal(r: GridRow): number {
  return (
    (r.areaEkin ?? 0) +
    (r.areaDaraxtzor ?? 0) +
    (r.areaYaylov ?? 0) +
    (r.areaBoshqa ?? 0)
  );
}

function num(v: number): string {
  return v.toLocaleString("uz-UZ", { maximumFractionDigits: 4 });
}

const cellInput =
  "w-full border-0 bg-transparent px-2 py-1.5 text-sm text-slate-800 focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400 disabled:cursor-not-allowed";
const cellSelect =
  "w-full border-0 bg-transparent px-1 py-1.5 text-sm text-slate-800 focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400 disabled:cursor-not-allowed";
const td = "border border-slate-200 p-0 align-middle";
const th =
  "border border-slate-300 bg-slate-100 px-2 py-2 text-xs font-semibold text-slate-600 whitespace-nowrap";
const doneCls = " bg-green-50 text-green-700";

function DecisionSelect({
  value,
  options,
  done,
  onChange,
}: {
  value: number | null;
  options: DecisionOption[];
  done: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <select
      className={`${cellSelect}${done ? doneCls : ""}`}
      value={value == null ? "" : String(value)}
      disabled={done}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">— qaror tanlanmagan —</option>
      {options.map((o) => (
        <option key={o.id} value={String(o.id)}>
          {o.label}
        </option>
      ))}
      {value != null && !options.some((o) => o.id === value) ? (
        <option value={String(value)}>#{value}</option>
      ) : null}
    </select>
  );
}

export function PlotsGrid({
  initialRows,
  decisions,
}: {
  initialRows: GridRow[];
  decisions: DecisionOption[];
}) {
  const [rows, setRows] = useState<GridRow[]>(initialRows);
  const [error, setError] = useState<string | null>(null);

  const decByType = useMemo(() => {
    const m: Record<string, DecisionOption[]> = {
      RESERVE: [],
      ALLOCATION: [],
      CATEGORY_CHANGE: [],
      ALLOC543: [],
    };
    for (const d of decisions) {
      if (m[d.type]) m[d.type].push(d);
    }
    return m;
  }, [decisions]);

  function update(id: number, patch: Partial<GridRow>) {
    setRows((rs) =>
      rs.map((r) => (r.id === id ? { ...r, ...patch, dirty: true } : r))
    );
  }
  function setField(id: number, field: keyof GridRow, value: string) {
    update(id, { [field]: value } as Partial<GridRow>);
  }
  function setNum(id: number, field: keyof GridRow, value: string) {
    const n = value === "" ? null : Number(value.replace(",", "."));
    update(id, { [field]: Number.isNaN(n) ? null : n } as Partial<GridRow>);
  }
  function setId(id: number, field: keyof GridRow, value: string) {
    const n = value === "" ? null : Number(value);
    update(id, {
      [field]: Number.isNaN(n as number) ? null : n,
    } as Partial<GridRow>);
  }

  function addRow() {
    setRows((rs) => [...rs, blankRow()]);
  }

  async function saveRow(id: number) {
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    if (!row.projectName.trim() || !row.landUser.trim()) {
      setError(
        "Har bir qatorda kamida 'Obyekt (loyiha) nomi' va 'Foydalanuvchi' to'ldirilishi shart."
      );
      return;
    }
    setError(null);
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, saving: true } : r)));

    const { isNew, dirty, saving, docCount, id: rid, ...fields } = row;
    void isNew;
    void dirty;
    void saving;
    void docCount;
    void rid;

    try {
      const url = row.isNew ? "/api/plots" : `/api/plots/${row.id}`;
      const method = row.isNew ? "POST" : "PUT";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Saqlashda xatolik");
        setRows((rs) =>
          rs.map((r) => (r.id === id ? { ...r, saving: false } : r))
        );
        return;
      }
      setRows((rs) =>
        rs.map((r) =>
          r.id === id
            ? { ...r, id: data.id, isNew: false, dirty: false, saving: false }
            : r
        )
      );
    } catch {
      setError("Serverga ulanishda xatolik");
      setRows((rs) =>
        rs.map((r) => (r.id === id ? { ...r, saving: false } : r))
      );
    }
  }

  async function deleteRow(id: number) {
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    if (row.isNew) {
      setRows((rs) => rs.filter((r) => r.id !== id));
      return;
    }
    if (
      !confirm(
        "Ushbu qator va unga biriktirilgan hujjatlar o'chiriladi. Davom etilsinmi?"
      )
    )
      return;
    try {
      const res = await fetch(`/api/plots/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "O'chirishda xatolik");
        return;
      }
      setRows((rs) => rs.filter((r) => r.id !== id));
    } catch {
      setError("Serverga ulanishda xatolik");
    }
  }

  async function saveAll() {
    const dirtyRows = rows.filter((r) => r.dirty || r.isNew);
    for (const r of dirtyRows) {
      // eslint-disable-next-line no-await-in-loop
      await saveRow(r.id);
    }
  }

  const totals = useMemo(() => {
    const acc = {
      areaDecree: 0,
      total: 0,
      areaEkin: 0,
      areaDaraxtzor: 0,
      areaYaylov: 0,
      areaBoshqa: 0,
      preEkin: 0,
      preDaraxtzor: 0,
      preYaylov: 0,
      preBoshqa: 0,
      reserveEkin: 0,
      reserveDaraxtzor: 0,
      reserveYaylov: 0,
      reserveBoshqa: 0,
      allocEkin: 0,
      allocDaraxtzor: 0,
      allocYaylov: 0,
      allocBoshqa: 0,
      ccEkin: 0,
      ccDaraxtzor: 0,
      ccYaylov: 0,
      ccBoshqa: 0,
    };
    for (const r of rows) {
      acc.areaDecree += r.areaDecree ?? 0;
      acc.total += rowTotal(r);
      acc.areaEkin += r.areaEkin ?? 0;
      acc.areaDaraxtzor += r.areaDaraxtzor ?? 0;
      acc.areaYaylov += r.areaYaylov ?? 0;
      acc.areaBoshqa += r.areaBoshqa ?? 0;
      acc.preEkin += r.preEkin ?? 0;
      acc.preDaraxtzor += r.preDaraxtzor ?? 0;
      acc.preYaylov += r.preYaylov ?? 0;
      acc.preBoshqa += r.preBoshqa ?? 0;
      acc.reserveEkin += r.reserveEkin ?? 0;
      acc.reserveDaraxtzor += r.reserveDaraxtzor ?? 0;
      acc.reserveYaylov += r.reserveYaylov ?? 0;
      acc.reserveBoshqa += r.reserveBoshqa ?? 0;
      acc.allocEkin += r.allocEkin ?? 0;
      acc.allocDaraxtzor += r.allocDaraxtzor ?? 0;
      acc.allocYaylov += r.allocYaylov ?? 0;
      acc.allocBoshqa += r.allocBoshqa ?? 0;
      acc.ccEkin += r.ccEkin ?? 0;
      acc.ccDaraxtzor += r.ccDaraxtzor ?? 0;
      acc.ccYaylov += r.ccYaylov ?? 0;
      acc.ccBoshqa += r.ccBoshqa ?? 0;
    }
    return acc;
  }, [rows]);

  const dirtyCount = rows.filter((r) => r.dirty || r.isNew).length;
  const farqTotal = totals.areaDecree - totals.total;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">
            Yer uchastkalari hisobi
          </h1>
          <p className="text-sm text-slate-500">
            Jadvalda to'g'ridan-to'g'ri tahrirlang. Jami: {rows.length} ta ·{" "}
            {formatArea(totals.total)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/decisions"
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Qarorlar
          </Link>
          <button
            onClick={addRow}
            className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            + Qator qo'shish
          </button>
          <button
            onClick={saveAll}
            disabled={dirtyCount === 0}
            className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-40"
          >
            Barchasini saqlash{dirtyCount > 0 ? ` (${dirtyCount})` : ""}
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <datalist id="districts">
        {NAMANGAN_DISTRICTS.map((d) => (
          <option key={d} value={d} />
        ))}
      </datalist>

      <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white">
        <table className="border-collapse text-sm">
          <thead className="sticky top-0 z-10">
            <tr>
              <th className={th} rowSpan={2}>№</th>
              <th className={`${th} min-w-[110px]`} rowSpan={2}>Viloyat</th>
              <th className={`${th} min-w-[130px]`} rowSpan={2}>Tuman</th>
              <th className={`${th} min-w-[190px]`} rowSpan={2}>Obyekt (loyiha) nomi</th>
              <th className={`${th} min-w-[150px]`} rowSpan={2}>Foydalanuvchi</th>
              <th className={`${th} min-w-[150px]`} rowSpan={2}>Yer fondi toifasi</th>
              <th className={th} rowSpan={2}>Qarordagi (ga)</th>
              <th className={`${th} bg-slate-200`} rowSpan={2}>Amaldagi jami (ga)</th>
              <th className={th} colSpan={4}>shundan yer turlari (ga)</th>
              <th className={`${th} bg-amber-100 text-amber-800`} rowSpan={2}>Farq (ga)</th>
              <th className={`${th} bg-indigo-100 text-indigo-800`} colSpan={4}>Avvaldan zaxirada (ga)</th>
              <th className={`${th} bg-sky-100 text-sky-800`} colSpan={6}>Zaxira jarayoni</th>
              <th className={`${th} bg-teal-100 text-teal-800`} colSpan={6}>Yer ajratish jarayoni</th>
              <th className={`${th} bg-purple-100 text-purple-800`} colSpan={6}>Toifa o'zgartirish</th>
              <th className={`${th} bg-orange-100 text-orange-800`} colSpan={2}>543 bo'yicha</th>
              <th className={`${th} min-w-[140px]`} rowSpan={2}>Izoh</th>
              <th className={`${th} min-w-[150px]`} rowSpan={2}>Amallar</th>
            </tr>
            <tr>
              {/* shundan yer turlari */}
              <th className={th}>Ekin</th>
              <th className={th}>Daraxtzor</th>
              <th className={th}>Yaylov</th>
              <th className={th}>Boshqa</th>
              {/* avvaldan zaxirada */}
              <th className={`${th} bg-indigo-50`}>Ekin</th>
              <th className={`${th} bg-indigo-50`}>Daraxtzor</th>
              <th className={`${th} bg-indigo-50`}>Yaylov</th>
              <th className={`${th} bg-indigo-50`}>Boshqa</th>
              {/* zaxira */}
              <th className={`${th} bg-sky-50 min-w-[180px]`}>Holati</th>
              <th className={`${th} bg-sky-50 min-w-[150px]`}>Qarori</th>
              <th className={`${th} bg-sky-50`}>Ekin</th>
              <th className={`${th} bg-sky-50`}>Daraxtzor</th>
              <th className={`${th} bg-sky-50`}>Yaylov</th>
              <th className={`${th} bg-sky-50`}>Boshqa</th>
              {/* ajratish */}
              <th className={`${th} bg-teal-50 min-w-[200px]`}>Holati</th>
              <th className={`${th} bg-teal-50 min-w-[150px]`}>Qarori</th>
              <th className={`${th} bg-teal-50`}>Ekin</th>
              <th className={`${th} bg-teal-50`}>Daraxtzor</th>
              <th className={`${th} bg-teal-50`}>Yaylov</th>
              <th className={`${th} bg-teal-50`}>Boshqa</th>
              {/* toifa */}
              <th className={`${th} bg-purple-50 min-w-[180px]`}>Talabi</th>
              <th className={`${th} bg-purple-50`}>Ekin</th>
              <th className={`${th} bg-purple-50`}>Daraxtzor</th>
              <th className={`${th} bg-purple-50`}>Yaylov</th>
              <th className={`${th} bg-purple-50`}>Boshqa</th>
              <th className={`${th} bg-purple-50 min-w-[150px]`}>Qarori</th>
              {/* 543 */}
              <th className={`${th} bg-orange-50 min-w-[140px]`}>Holati</th>
              <th className={`${th} bg-orange-50 min-w-[150px]`}>Qarori</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={39} className="px-4 py-10 text-center text-slate-400">
                  Ma'lumot yo'q. "+ Qator qo'shish" tugmasini bosing.
                </td>
              </tr>
            ) : (
              rows.map((r, i) => {
                const total = rowTotal(r);
                const farq = (r.areaDecree ?? 0) - total;
                const resDone = isReserveDone(r.reserveStatus);
                const allocDone = isAllocationDone(r.allocationStatus);
                const ccDone = isCategoryChangeDone(r.categoryChangeStatus);
                const a543Done = isAlloc543Done(r.alloc543Status);
                const ccActive = isCategoryChangeActive(r.categoryChangeStatus);
                const ccEditable = ccActive && !ccDone;

                // Oddiy yer turi katagi
                const areaCell = (
                  field: keyof GridRow,
                  done = false
                ) => (
                  <td className={`${td}${done ? doneCls : ""}`}>
                    <input
                      type="number"
                      step="0.0001"
                      className={`${cellInput} text-right${done ? doneCls : ""}`}
                      value={(r[field] as number | null) ?? ""}
                      disabled={done}
                      onChange={(e) => setNum(r.id, field, e.target.value)}
                    />
                  </td>
                );

                // Toifa o'zgartirish yer turi katagi (faollik/bajarilganlik bilan)
                const ccCell = (field: keyof GridRow) => (
                  <td className={td}>
                    <input
                      type="number"
                      step="0.0001"
                      className={`${cellInput} text-right ${
                        !ccActive
                          ? "bg-slate-100 text-slate-300"
                          : ccDone
                          ? doneCls
                          : ""
                      }`}
                      disabled={!ccEditable}
                      value={ccActive ? (r[field] as number | null) ?? "" : ""}
                      onChange={(e) => setNum(r.id, field, e.target.value)}
                    />
                  </td>
                );

                return (
                  <tr
                    key={r.id}
                    className={
                      r.dirty || r.isNew ? "bg-amber-50/60" : "hover:bg-slate-50"
                    }
                  >
                    <td className={`${td} px-2 text-center text-slate-400`}>{i + 1}</td>
                    <td className={td}>
                      <select className={cellSelect} value={r.region}
                        onChange={(e) => setField(r.id, "region", e.target.value)}>
                        <option value="">—</option>
                        {REGIONS.map((rg) => (<option key={rg} value={rg}>{rg}</option>))}
                      </select>
                    </td>
                    <td className={td}>
                      <input list="districts" className={cellInput} value={r.district}
                        onChange={(e) => setField(r.id, "district", e.target.value)} />
                    </td>
                    <td className={td}>
                      <input className={cellInput} value={r.projectName}
                        onChange={(e) => setField(r.id, "projectName", e.target.value)} />
                    </td>
                    <td className={td}>
                      <input className={cellInput} value={r.landUser}
                        onChange={(e) => setField(r.id, "landUser", e.target.value)} />
                    </td>
                    <td className={td}>
                      <select className={cellSelect} value={r.landCategory}
                        onChange={(e) => setField(r.id, "landCategory", e.target.value)}>
                        <option value="">—</option>
                        {LAND_CATEGORIES.map((c) => (<option key={c} value={c}>{c}</option>))}
                      </select>
                    </td>
                    {/* Qarordagi */}
                    <td className={td}>
                      <input type="number" step="0.0001" className={`${cellInput} text-right`}
                        value={r.areaDecree ?? ""} onChange={(e) => setNum(r.id, "areaDecree", e.target.value)} />
                    </td>
                    {/* Amaldagi jami */}
                    <td className={`${td} bg-slate-50 px-2 text-right font-medium text-slate-800`}>{num(total)}</td>
                    {/* shundan yer turlari */}
                    {areaCell("areaEkin")}
                    {areaCell("areaDaraxtzor")}
                    {areaCell("areaYaylov")}
                    {areaCell("areaBoshqa")}
                    {/* Farq */}
                    <td className={`${td} px-2 text-right font-medium ${farq !== 0 ? "bg-amber-50 text-amber-700" : "text-slate-500"}`}>{num(farq)}</td>
                    {/* Avvaldan zaxirada */}
                    {areaCell("preEkin")}
                    {areaCell("preDaraxtzor")}
                    {areaCell("preYaylov")}
                    {areaCell("preBoshqa")}
                    {/* Zaxira jarayoni */}
                    <td className={`${td}${resDone ? doneCls : ""}`}>
                      <select className={`${cellSelect}${resDone ? doneCls : ""}`} value={r.reserveStatus}
                        onChange={(e) => setField(r.id, "reserveStatus", e.target.value)}>
                        {RESERVE_STATUSES.map((s) => (<option key={s} value={s}>{s}</option>))}
                      </select>
                    </td>
                    <td className={`${td}${resDone ? doneCls : ""}`}>
                      <DecisionSelect value={r.reserveDecisionId} options={decByType.RESERVE} done={resDone}
                        onChange={(v) => setId(r.id, "reserveDecisionId", v)} />
                    </td>
                    {areaCell("reserveEkin", resDone)}
                    {areaCell("reserveDaraxtzor", resDone)}
                    {areaCell("reserveYaylov", resDone)}
                    {areaCell("reserveBoshqa", resDone)}
                    {/* Yer ajratish jarayoni */}
                    <td className={`${td}${allocDone ? doneCls : ""}`}>
                      <select className={`${cellSelect}${allocDone ? doneCls : ""}`} value={r.allocationStatus}
                        onChange={(e) => setField(r.id, "allocationStatus", e.target.value)}>
                        {ALLOCATION_STATUSES.map((s) => (<option key={s} value={s}>{s}</option>))}
                      </select>
                    </td>
                    <td className={`${td}${allocDone ? doneCls : ""}`}>
                      <DecisionSelect value={r.allocationDecisionId} options={decByType.ALLOCATION} done={allocDone}
                        onChange={(v) => setId(r.id, "allocationDecisionId", v)} />
                    </td>
                    {areaCell("allocEkin", allocDone)}
                    {areaCell("allocDaraxtzor", allocDone)}
                    {areaCell("allocYaylov", allocDone)}
                    {areaCell("allocBoshqa", allocDone)}
                    {/* Toifa o'zgartirish */}
                    <td className={`${td}${ccDone ? doneCls : ""}`}>
                      <select className={`${cellSelect}${ccDone ? doneCls : ""}`} value={r.categoryChangeStatus}
                        onChange={(e) => setField(r.id, "categoryChangeStatus", e.target.value)}>
                        <option value="">—</option>
                        {CATEGORY_CHANGE_STATUSES.map((s) => (<option key={s} value={s}>{s}</option>))}
                      </select>
                    </td>
                    {ccCell("ccEkin")}
                    {ccCell("ccDaraxtzor")}
                    {ccCell("ccYaylov")}
                    {ccCell("ccBoshqa")}
                    <td className={`${td}${ccDone ? doneCls : ""}`}>
                      <DecisionSelect value={r.categoryChangeDecisionId} options={decByType.CATEGORY_CHANGE} done={ccDone}
                        onChange={(v) => setId(r.id, "categoryChangeDecisionId", v)} />
                    </td>
                    {/* 543 */}
                    <td className={`${td}${a543Done ? doneCls : ""}`}>
                      <select className={`${cellSelect}${a543Done ? doneCls : ""}`} value={r.alloc543Status}
                        onChange={(e) => setField(r.id, "alloc543Status", e.target.value)}>
                        <option value="">—</option>
                        {ALLOC543_STATUSES.map((s) => (<option key={s} value={s}>{s}</option>))}
                      </select>
                    </td>
                    <td className={`${td}${a543Done ? doneCls : ""}`}>
                      <DecisionSelect value={r.alloc543DecisionId} options={decByType.ALLOC543} done={a543Done}
                        onChange={(v) => setId(r.id, "alloc543DecisionId", v)} />
                    </td>
                    {/* Izoh */}
                    <td className={td}>
                      <input className={cellInput} value={r.note}
                        onChange={(e) => setField(r.id, "note", e.target.value)} />
                    </td>
                    {/* Amallar */}
                    <td className={`${td} px-2`}>
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <button onClick={() => saveRow(r.id)} disabled={r.saving || (!r.dirty && !r.isNew)}
                          className="rounded bg-green-600 px-2 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-40">
                          {r.saving ? "..." : "Saqlash"}
                        </button>
                        {!r.isNew ? (
                          <Link href={`/plots/${r.id}`}
                            className="rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">
                            Hujjat ({r.docCount})
                          </Link>
                        ) : null}
                        <button onClick={() => deleteRow(r.id)}
                          className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50">
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          {rows.length > 0 ? (
            <tfoot>
              <tr className="bg-slate-100 font-semibold text-slate-800">
                <td className={`${td} px-2 text-center`} colSpan={6}>JAMI</td>
                <td className={`${td} px-2 text-right`}>{num(totals.areaDecree)}</td>
                <td className={`${td} bg-slate-200 px-2 text-right`}>{num(totals.total)}</td>
                <td className={`${td} px-2 text-right`}>{num(totals.areaEkin)}</td>
                <td className={`${td} px-2 text-right`}>{num(totals.areaDaraxtzor)}</td>
                <td className={`${td} px-2 text-right`}>{num(totals.areaYaylov)}</td>
                <td className={`${td} px-2 text-right`}>{num(totals.areaBoshqa)}</td>
                <td className={`${td} bg-amber-100 px-2 text-right text-amber-800`}>{num(farqTotal)}</td>
                {/* avvaldan zaxirada */}
                <td className={`${td} bg-indigo-50 px-2 text-right`}>{num(totals.preEkin)}</td>
                <td className={`${td} bg-indigo-50 px-2 text-right`}>{num(totals.preDaraxtzor)}</td>
                <td className={`${td} bg-indigo-50 px-2 text-right`}>{num(totals.preYaylov)}</td>
                <td className={`${td} bg-indigo-50 px-2 text-right`}>{num(totals.preBoshqa)}</td>
                {/* zaxira */}
                <td className={td} colSpan={2}></td>
                <td className={`${td} bg-sky-50 px-2 text-right`}>{num(totals.reserveEkin)}</td>
                <td className={`${td} bg-sky-50 px-2 text-right`}>{num(totals.reserveDaraxtzor)}</td>
                <td className={`${td} bg-sky-50 px-2 text-right`}>{num(totals.reserveYaylov)}</td>
                <td className={`${td} bg-sky-50 px-2 text-right`}>{num(totals.reserveBoshqa)}</td>
                {/* ajratish */}
                <td className={td} colSpan={2}></td>
                <td className={`${td} bg-teal-50 px-2 text-right`}>{num(totals.allocEkin)}</td>
                <td className={`${td} bg-teal-50 px-2 text-right`}>{num(totals.allocDaraxtzor)}</td>
                <td className={`${td} bg-teal-50 px-2 text-right`}>{num(totals.allocYaylov)}</td>
                <td className={`${td} bg-teal-50 px-2 text-right`}>{num(totals.allocBoshqa)}</td>
                {/* toifa */}
                <td className={td}></td>
                <td className={`${td} bg-purple-50 px-2 text-right`}>{num(totals.ccEkin)}</td>
                <td className={`${td} bg-purple-50 px-2 text-right`}>{num(totals.ccDaraxtzor)}</td>
                <td className={`${td} bg-purple-50 px-2 text-right`}>{num(totals.ccYaylov)}</td>
                <td className={`${td} bg-purple-50 px-2 text-right`}>{num(totals.ccBoshqa)}</td>
                <td className={td}></td>
                {/* 543 */}
                <td className={td} colSpan={2}></td>
                {/* izoh, amallar */}
                <td className={td} colSpan={2}></td>
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>

      <div className="space-y-1 text-xs text-slate-500">
        <p>💡 "Amaldagi jami" yer turlaridan avtomatik jamlanadi. Qarorlarni oldin "Qarorlar" bo'limida kiriting, keyin bu yerda tanlang.</p>
        <p>🟢 <span className="text-green-700">Yashil</span> — bosqich bajarilgan (qaror chiqqan) va tahrirlash yopilgan.</p>
        <p>🟣 Toifa o'zgartirish yer turlari faqat "Talabi" tanlangach faollashadi.</p>
      </div>
    </div>
  );
}
