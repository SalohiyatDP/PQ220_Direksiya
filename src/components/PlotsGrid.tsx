"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  LAND_CATEGORIES,
  LAND_LOCATIONS,
  PROCESS_STAGES,
  CATEGORY_CHANGE_STATUSES,
  ALLOC543_STATUSES,
  DEFAULT_STAGE,
  REGIONS,
  DEFAULT_REGION,
  NAMANGAN_DISTRICTS,
  isReserveDone,
  isAllocationDone,
  isCategoryChangeActive,
} from "@/lib/constants";
import { formatArea } from "@/lib/utils";

export interface GridRow {
  id: number; // yangi (saqlanmagan) qatorlar uchun manfiy vaqtinchalik id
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
  initialLocation: string;
  stage: string;
  reserveDecisionNumber: string;
  reserveDecisionDate: string;
  allocationDecisionNumber: string;
  allocationDecisionDate: string;
  categoryChangeStatus: string;
  ccEkin: number | null;
  ccDaraxtzor: number | null;
  ccYaylov: number | null;
  ccBoshqa: number | null;
  alloc543Status: string;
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
    initialLocation: "",
    stage: DEFAULT_STAGE,
    reserveDecisionNumber: "",
    reserveDecisionDate: "",
    allocationDecisionNumber: "",
    allocationDecisionDate: "",
    categoryChangeStatus: "",
    ccEkin: null,
    ccDaraxtzor: null,
    ccYaylov: null,
    ccBoshqa: null,
    alloc543Status: "",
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

// Katak uchun umumiy stillar
const cellInput =
  "w-full border-0 bg-transparent px-2 py-1.5 text-sm text-slate-800 focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400 disabled:cursor-not-allowed";
const cellSelect =
  "w-full border-0 bg-transparent px-1 py-1.5 text-sm text-slate-800 focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400 disabled:cursor-not-allowed";
const td = "border border-slate-200 p-0 align-middle";
const th =
  "border border-slate-300 bg-slate-100 px-2 py-2 text-xs font-semibold text-slate-600 whitespace-nowrap";
const thCC =
  "border border-slate-300 bg-purple-100 px-2 py-2 text-xs font-semibold text-purple-800 whitespace-nowrap";

export function PlotsGrid({ initialRows }: { initialRows: GridRow[] }) {
  const [rows, setRows] = useState<GridRow[]>(initialRows);
  const [error, setError] = useState<string | null>(null);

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

    const payload = {
      region: row.region,
      district: row.district,
      projectName: row.projectName,
      landUser: row.landUser,
      landCategory: row.landCategory,
      areaDecree: row.areaDecree,
      areaEkin: row.areaEkin,
      areaDaraxtzor: row.areaDaraxtzor,
      areaYaylov: row.areaYaylov,
      areaBoshqa: row.areaBoshqa,
      initialLocation: row.initialLocation,
      stage: row.stage,
      reserveDecisionNumber: row.reserveDecisionNumber,
      reserveDecisionDate: row.reserveDecisionDate,
      allocationDecisionNumber: row.allocationDecisionNumber,
      allocationDecisionDate: row.allocationDecisionDate,
      categoryChangeStatus: row.categoryChangeStatus,
      ccEkin: row.ccEkin,
      ccDaraxtzor: row.ccDaraxtzor,
      ccYaylov: row.ccYaylov,
      ccBoshqa: row.ccBoshqa,
      alloc543Status: row.alloc543Status,
      note: row.note,
    };

    try {
      const url = row.isNew ? "/api/plots" : `/api/plots/${row.id}`;
      const method = row.isNew ? "POST" : "PUT";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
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
    return rows.reduce(
      (acc, r) => {
        acc.areaDecree += r.areaDecree ?? 0;
        acc.areaEkin += r.areaEkin ?? 0;
        acc.areaDaraxtzor += r.areaDaraxtzor ?? 0;
        acc.areaYaylov += r.areaYaylov ?? 0;
        acc.areaBoshqa += r.areaBoshqa ?? 0;
        acc.total += rowTotal(r);
        acc.ccEkin += r.ccEkin ?? 0;
        acc.ccDaraxtzor += r.ccDaraxtzor ?? 0;
        acc.ccYaylov += r.ccYaylov ?? 0;
        acc.ccBoshqa += r.ccBoshqa ?? 0;
        return acc;
      },
      {
        areaDecree: 0,
        areaEkin: 0,
        areaDaraxtzor: 0,
        areaYaylov: 0,
        areaBoshqa: 0,
        total: 0,
        ccEkin: 0,
        ccDaraxtzor: 0,
        ccYaylov: 0,
        ccBoshqa: 0,
      }
    );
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
              <th className={th} rowSpan={2}>
                №
              </th>
              <th className={`${th} min-w-[130px]`} rowSpan={2}>
                Viloyat
              </th>
              <th className={`${th} min-w-[150px]`} rowSpan={2}>
                Tuman
              </th>
              <th className={`${th} min-w-[220px]`} rowSpan={2}>
                Obyekt (loyiha) nomi
              </th>
              <th className={`${th} min-w-[180px]`} rowSpan={2}>
                Foydalanuvchi
              </th>
              <th className={`${th} min-w-[170px]`} rowSpan={2}>
                Yer fondi toifasi
              </th>
              <th className={th} rowSpan={2}>
                Qarordagi (ga)
              </th>
              <th className={`${th} bg-slate-200`} rowSpan={2}>
                Amaldagi jami (ga)
              </th>
              <th className={th} colSpan={4}>
                shundan yer turlari bo'yicha (ga)
              </th>
              <th className={`${th} bg-amber-100 text-amber-800`} rowSpan={2}>
                Farq (ga)
              </th>
              <th className={`${th} min-w-[130px]`} rowSpan={2}>
                Holat
              </th>
              <th className={`${th} min-w-[210px]`} rowSpan={2}>
                Bosqich
              </th>
              <th className={`${th} min-w-[130px]`} rowSpan={2}>
                Zaxira qaror №
              </th>
              <th className={`${th} min-w-[140px]`} rowSpan={2}>
                Zaxira sana
              </th>
              <th className={`${th} min-w-[130px]`} rowSpan={2}>
                Ajratish qaror №
              </th>
              <th className={`${th} min-w-[140px]`} rowSpan={2}>
                Ajratish sana
              </th>
              <th className={`${th} min-w-[190px]`} rowSpan={2}>
                Toifa o'zgartirish talabi
              </th>
              <th className={thCC} colSpan={4}>
                shundan toifa o'zgartirish (ga)
              </th>
              <th className={`${th} min-w-[120px]`} rowSpan={2}>
                543-qaror
              </th>
              <th className={`${th} min-w-[160px]`} rowSpan={2}>
                Izoh
              </th>
              <th className={`${th} min-w-[160px]`} rowSpan={2}>
                Amallar
              </th>
            </tr>
            <tr>
              <th className={th}>Ekin</th>
              <th className={th}>Daraxtzor</th>
              <th className={th}>Yaylov</th>
              <th className={th}>Boshqa</th>
              <th className={thCC}>Ekin</th>
              <th className={thCC}>Daraxtzor</th>
              <th className={thCC}>Yaylov</th>
              <th className={thCC}>Boshqa</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={27} className="px-4 py-10 text-center text-slate-400">
                  Ma'lumot yo'q. "+ Qator qo'shish" tugmasini bosing.
                </td>
              </tr>
            ) : (
              rows.map((r, i) => {
                const total = rowTotal(r);
                const farq = (r.areaDecree ?? 0) - total;
                const reserveDone = isReserveDone(r.stage);
                const allocDone = isAllocationDone(r.stage);
                const ccActive = isCategoryChangeActive(r.categoryChangeStatus);
                const ccInputCls = () =>
                  `${cellInput} text-right ${
                    ccActive ? "" : "bg-slate-100 text-slate-300"
                  }`;
                const lockCls = (done: boolean) =>
                  done ? " bg-green-50 text-green-700" : "";
                return (
                  <tr
                    key={r.id}
                    className={
                      r.dirty || r.isNew ? "bg-amber-50/60" : "hover:bg-slate-50"
                    }
                  >
                    <td className={`${td} px-2 text-center text-slate-400`}>
                      {i + 1}
                    </td>
                    <td className={td}>
                      <select
                        className={cellSelect}
                        value={r.region}
                        onChange={(e) =>
                          setField(r.id, "region", e.target.value)
                        }
                      >
                        <option value="">—</option>
                        {REGIONS.map((rg) => (
                          <option key={rg} value={rg}>
                            {rg}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className={td}>
                      <input
                        list="districts"
                        className={cellInput}
                        value={r.district}
                        onChange={(e) =>
                          setField(r.id, "district", e.target.value)
                        }
                      />
                    </td>
                    <td className={td}>
                      <input
                        className={cellInput}
                        value={r.projectName}
                        onChange={(e) =>
                          setField(r.id, "projectName", e.target.value)
                        }
                      />
                    </td>
                    <td className={td}>
                      <input
                        className={cellInput}
                        value={r.landUser}
                        onChange={(e) =>
                          setField(r.id, "landUser", e.target.value)
                        }
                      />
                    </td>
                    <td className={td}>
                      <select
                        className={cellSelect}
                        value={r.landCategory}
                        onChange={(e) =>
                          setField(r.id, "landCategory", e.target.value)
                        }
                      >
                        <option value="">—</option>
                        {LAND_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </td>
                    {/* Qarordagi */}
                    <td className={td}>
                      <input
                        type="number"
                        step="0.0001"
                        className={`${cellInput} text-right`}
                        value={r.areaDecree ?? ""}
                        onChange={(e) =>
                          setNum(r.id, "areaDecree", e.target.value)
                        }
                      />
                    </td>
                    {/* Amaldagi jami (yer turlaridan avtomatik) */}
                    <td
                      className={`${td} bg-slate-50 px-2 text-right font-medium text-slate-800`}
                    >
                      {num(total)}
                    </td>
                    {/* shundan yer turlari bo'yicha */}
                    <td className={td}>
                      <input
                        type="number"
                        step="0.0001"
                        className={`${cellInput} text-right`}
                        value={r.areaEkin ?? ""}
                        onChange={(e) =>
                          setNum(r.id, "areaEkin", e.target.value)
                        }
                      />
                    </td>
                    <td className={td}>
                      <input
                        type="number"
                        step="0.0001"
                        className={`${cellInput} text-right`}
                        value={r.areaDaraxtzor ?? ""}
                        onChange={(e) =>
                          setNum(r.id, "areaDaraxtzor", e.target.value)
                        }
                      />
                    </td>
                    <td className={td}>
                      <input
                        type="number"
                        step="0.0001"
                        className={`${cellInput} text-right`}
                        value={r.areaYaylov ?? ""}
                        onChange={(e) =>
                          setNum(r.id, "areaYaylov", e.target.value)
                        }
                      />
                    </td>
                    <td className={td}>
                      <input
                        type="number"
                        step="0.0001"
                        className={`${cellInput} text-right`}
                        value={r.areaBoshqa ?? ""}
                        onChange={(e) =>
                          setNum(r.id, "areaBoshqa", e.target.value)
                        }
                      />
                    </td>
                    {/* Farq */}
                    <td
                      className={`${td} px-2 text-right font-medium ${
                        farq !== 0
                          ? "bg-amber-50 text-amber-700"
                          : "text-slate-500"
                      }`}
                    >
                      {num(farq)}
                    </td>
                    <td className={td}>
                      <select
                        className={cellSelect}
                        value={r.initialLocation}
                        onChange={(e) =>
                          setField(r.id, "initialLocation", e.target.value)
                        }
                      >
                        <option value="">—</option>
                        {LAND_LOCATIONS.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className={td}>
                      <select
                        className={cellSelect}
                        value={r.stage}
                        onChange={(e) => setField(r.id, "stage", e.target.value)}
                      >
                        {PROCESS_STAGES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className={`${td}${lockCls(reserveDone)}`}>
                      <input
                        className={`${cellInput}${lockCls(reserveDone)}`}
                        value={r.reserveDecisionNumber}
                        disabled={reserveDone}
                        title={
                          reserveDone ? "Bajarilgan (zaxira qaror chiqdi)" : ""
                        }
                        onChange={(e) =>
                          setField(r.id, "reserveDecisionNumber", e.target.value)
                        }
                      />
                    </td>
                    <td className={`${td}${lockCls(reserveDone)}`}>
                      <input
                        type="date"
                        className={`${cellInput}${lockCls(reserveDone)}`}
                        value={r.reserveDecisionDate}
                        disabled={reserveDone}
                        onChange={(e) =>
                          setField(r.id, "reserveDecisionDate", e.target.value)
                        }
                      />
                    </td>
                    <td className={`${td}${lockCls(allocDone)}`}>
                      <input
                        className={`${cellInput}${lockCls(allocDone)}`}
                        value={r.allocationDecisionNumber}
                        disabled={allocDone}
                        title={
                          allocDone
                            ? "Bajarilgan (yer ajratish qarori chiqdi)"
                            : ""
                        }
                        onChange={(e) =>
                          setField(
                            r.id,
                            "allocationDecisionNumber",
                            e.target.value
                          )
                        }
                      />
                    </td>
                    <td className={`${td}${lockCls(allocDone)}`}>
                      <input
                        type="date"
                        className={`${cellInput}${lockCls(allocDone)}`}
                        value={r.allocationDecisionDate}
                        disabled={allocDone}
                        onChange={(e) =>
                          setField(
                            r.id,
                            "allocationDecisionDate",
                            e.target.value
                          )
                        }
                      />
                    </td>
                    <td className={td}>
                      <select
                        className={cellSelect}
                        value={r.categoryChangeStatus}
                        onChange={(e) =>
                          setField(r.id, "categoryChangeStatus", e.target.value)
                        }
                      >
                        <option value="">—</option>
                        {CATEGORY_CHANGE_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className={td}>
                      <input
                        type="number"
                        step="0.0001"
                        className={ccInputCls()}
                        value={ccActive ? r.ccEkin ?? "" : ""}
                        disabled={!ccActive}
                        onChange={(e) => setNum(r.id, "ccEkin", e.target.value)}
                      />
                    </td>
                    <td className={td}>
                      <input
                        type="number"
                        step="0.0001"
                        className={ccInputCls()}
                        value={ccActive ? r.ccDaraxtzor ?? "" : ""}
                        disabled={!ccActive}
                        onChange={(e) =>
                          setNum(r.id, "ccDaraxtzor", e.target.value)
                        }
                      />
                    </td>
                    <td className={td}>
                      <input
                        type="number"
                        step="0.0001"
                        className={ccInputCls()}
                        value={ccActive ? r.ccYaylov ?? "" : ""}
                        disabled={!ccActive}
                        onChange={(e) =>
                          setNum(r.id, "ccYaylov", e.target.value)
                        }
                      />
                    </td>
                    <td className={td}>
                      <input
                        type="number"
                        step="0.0001"
                        className={ccInputCls()}
                        value={ccActive ? r.ccBoshqa ?? "" : ""}
                        disabled={!ccActive}
                        onChange={(e) =>
                          setNum(r.id, "ccBoshqa", e.target.value)
                        }
                      />
                    </td>
                    <td className={td}>
                      <select
                        className={cellSelect}
                        value={r.alloc543Status}
                        onChange={(e) =>
                          setField(r.id, "alloc543Status", e.target.value)
                        }
                      >
                        <option value="">—</option>
                        {ALLOC543_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className={td}>
                      <input
                        className={cellInput}
                        value={r.note}
                        onChange={(e) => setField(r.id, "note", e.target.value)}
                      />
                    </td>
                    <td className={`${td} px-2`}>
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <button
                          onClick={() => saveRow(r.id)}
                          disabled={r.saving || (!r.dirty && !r.isNew)}
                          className="rounded bg-green-600 px-2 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-40"
                        >
                          {r.saving ? "..." : "Saqlash"}
                        </button>
                        {!r.isNew ? (
                          <Link
                            href={`/plots/${r.id}`}
                            className="rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Hujjat ({r.docCount})
                          </Link>
                        ) : null}
                        <button
                          onClick={() => deleteRow(r.id)}
                          className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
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
                <td className={`${td} px-2 text-center`} colSpan={6}>
                  JAMI
                </td>
                <td className={`${td} px-2 text-right`}>
                  {num(totals.areaDecree)}
                </td>
                <td className={`${td} bg-slate-200 px-2 text-right`}>
                  {num(totals.total)}
                </td>
                <td className={`${td} px-2 text-right`}>{num(totals.areaEkin)}</td>
                <td className={`${td} px-2 text-right`}>
                  {num(totals.areaDaraxtzor)}
                </td>
                <td className={`${td} px-2 text-right`}>
                  {num(totals.areaYaylov)}
                </td>
                <td className={`${td} px-2 text-right`}>
                  {num(totals.areaBoshqa)}
                </td>
                <td className={`${td} bg-amber-100 px-2 text-right text-amber-800`}>
                  {num(farqTotal)}
                </td>
                <td className={td} colSpan={7}></td>
                <td className={`${td} bg-purple-50 px-2 text-right`}>
                  {num(totals.ccEkin)}
                </td>
                <td className={`${td} bg-purple-50 px-2 text-right`}>
                  {num(totals.ccDaraxtzor)}
                </td>
                <td className={`${td} bg-purple-50 px-2 text-right`}>
                  {num(totals.ccYaylov)}
                </td>
                <td className={`${td} bg-purple-50 px-2 text-right`}>
                  {num(totals.ccBoshqa)}
                </td>
                <td className={td} colSpan={3}></td>
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>

      <div className="space-y-1 text-xs text-slate-500">
        <p>
          💡 Katakni bosib to'g'ridan-to'g'ri yozing. "Amaldagi jami" yer
          turlaridan avtomatik jamlanadi. O'zgargan qatorlar sariq bo'ladi —
          "Saqlash" bilan saqlang.
        </p>
        <p>
          🟢 <span className="text-green-700">Yashil</span> kataklar — bosqich
          bajarilgan (masalan zaxira qaror chiqqan) va tahrirlash yopilgan.
        </p>
        <p>
          🟣 <span className="text-purple-700">Binafsha</span> "toifa
          o'zgartirish" ustunlari faqat talab tanlangach faollashadi.
        </p>
      </div>
    </div>
  );
}
