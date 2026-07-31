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
} from "@/lib/constants";
import { formatArea } from "@/lib/utils";

export interface GridRow {
  id: number; // yangi (saqlanmagan) qatorlar uchun manfiy vaqtinchalik id
  isNew?: boolean;
  dirty?: boolean;
  saving?: boolean;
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
  alloc543Status: string;
  note: string;
  docCount: number;
}

function blankRow(): GridRow {
  return {
    id: -(Date.now() * 1000 + Math.floor(Math.random() * 1000)),
    isNew: true,
    dirty: false,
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

// Katak uchun umumiy stillar
const cellInput =
  "w-full border-0 bg-transparent px-2 py-1.5 text-sm text-slate-800 focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400";
const cellSelect =
  "w-full border-0 bg-transparent px-1 py-1.5 text-sm text-slate-800 focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400";
const td = "border border-slate-200 p-0 align-middle";
const th =
  "border border-slate-300 bg-slate-100 px-2 py-2 text-xs font-semibold text-slate-600 whitespace-nowrap";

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
        "Har bir qatorda kamida 'Hudud/loyiha nomi' va 'Foydalanuvchi' to'ldirilishi shart."
      );
      return;
    }
    setError(null);
    setRows((rs) =>
      rs.map((r) => (r.id === id ? { ...r, saving: true } : r))
    );

    const payload = {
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
      // Muvaffaqiyatli: qatorni yangilash (yangi bo'lsa haqiqiy id bilan)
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
    if (!confirm("Ushbu qator va unga biriktirilgan hujjatlar o'chiriladi. Davom etilsinmi?"))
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
      // ketma-ket saqlash (yangi qatorlar id oladi)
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
        return acc;
      },
      {
        areaDecree: 0,
        areaEkin: 0,
        areaDaraxtzor: 0,
        areaYaylov: 0,
        areaBoshqa: 0,
        total: 0,
      }
    );
  }, [rows]);

  const dirtyCount = rows.filter((r) => r.dirty || r.isNew).length;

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

      <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white">
        <table className="border-collapse text-sm">
          <thead className="sticky top-0 z-10">
            <tr>
              <th className={th}>№</th>
              <th className={`${th} min-w-[220px]`}>Hudud va loyiha nomi</th>
              <th className={`${th} min-w-[180px]`}>Foydalanuvchi</th>
              <th className={`${th} min-w-[170px]`}>Yer fondi toifasi</th>
              <th className={th}>Qarordagi (ga)</th>
              <th className={th}>Ekin (ga)</th>
              <th className={th}>Daraxtzor (ga)</th>
              <th className={th}>Yaylov (ga)</th>
              <th className={th}>Boshqa (ga)</th>
              <th className={`${th} bg-slate-200`}>Jami (ga)</th>
              <th className={`${th} min-w-[130px]`}>Holat</th>
              <th className={`${th} min-w-[200px]`}>Bosqich</th>
              <th className={`${th} min-w-[130px]`}>Zaxira qaror №</th>
              <th className={`${th} min-w-[140px]`}>Zaxira sana</th>
              <th className={`${th} min-w-[130px]`}>Ajratish qaror №</th>
              <th className={`${th} min-w-[140px]`}>Ajratish sana</th>
              <th className={`${th} min-w-[180px]`}>Toifa o'zgartirish</th>
              <th className={`${th} min-w-[120px]`}>543-qaror</th>
              <th className={`${th} min-w-[160px]`}>Izoh</th>
              <th className={`${th} min-w-[150px]`}>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={20} className="px-4 py-10 text-center text-slate-400">
                  Ma'lumot yo'q. "+ Qator qo'shish" tugmasini bosing.
                </td>
              </tr>
            ) : (
              rows.map((r, i) => (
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
                  <td className={td}>
                    <input
                      type="number"
                      step="0.0001"
                      className={`${cellInput} text-right`}
                      value={r.areaEkin ?? ""}
                      onChange={(e) => setNum(r.id, "areaEkin", e.target.value)}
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
                  <td
                    className={`${td} bg-slate-50 px-2 text-right font-medium text-slate-800`}
                  >
                    {rowTotal(r).toLocaleString("uz-UZ", {
                      maximumFractionDigits: 4,
                    })}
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
                  <td className={td}>
                    <input
                      className={cellInput}
                      value={r.reserveDecisionNumber}
                      onChange={(e) =>
                        setField(r.id, "reserveDecisionNumber", e.target.value)
                      }
                    />
                  </td>
                  <td className={td}>
                    <input
                      type="date"
                      className={cellInput}
                      value={r.reserveDecisionDate}
                      onChange={(e) =>
                        setField(r.id, "reserveDecisionDate", e.target.value)
                      }
                    />
                  </td>
                  <td className={td}>
                    <input
                      className={cellInput}
                      value={r.allocationDecisionNumber}
                      onChange={(e) =>
                        setField(
                          r.id,
                          "allocationDecisionNumber",
                          e.target.value
                        )
                      }
                    />
                  </td>
                  <td className={td}>
                    <input
                      type="date"
                      className={cellInput}
                      value={r.allocationDecisionDate}
                      onChange={(e) =>
                        setField(r.id, "allocationDecisionDate", e.target.value)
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
                        title="Saqlash"
                      >
                        {r.saving ? "..." : "Saqlash"}
                      </button>
                      {!r.isNew ? (
                        <Link
                          href={`/plots/${r.id}`}
                          className="rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          title="Hujjatlar"
                        >
                          Hujjat ({r.docCount})
                        </Link>
                      ) : null}
                      <button
                        onClick={() => deleteRow(r.id)}
                        className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                        title="O'chirish"
                      >
                        ✕
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {rows.length > 0 ? (
            <tfoot>
              <tr className="bg-slate-100 font-semibold text-slate-800">
                <td className={`${td} px-2 text-center`} colSpan={4}>
                  JAMI
                </td>
                <td className={`${td} px-2 text-right`}>
                  {totals.areaDecree.toLocaleString("uz-UZ", {
                    maximumFractionDigits: 4,
                  })}
                </td>
                <td className={`${td} px-2 text-right`}>
                  {totals.areaEkin.toLocaleString("uz-UZ", {
                    maximumFractionDigits: 4,
                  })}
                </td>
                <td className={`${td} px-2 text-right`}>
                  {totals.areaDaraxtzor.toLocaleString("uz-UZ", {
                    maximumFractionDigits: 4,
                  })}
                </td>
                <td className={`${td} px-2 text-right`}>
                  {totals.areaYaylov.toLocaleString("uz-UZ", {
                    maximumFractionDigits: 4,
                  })}
                </td>
                <td className={`${td} px-2 text-right`}>
                  {totals.areaBoshqa.toLocaleString("uz-UZ", {
                    maximumFractionDigits: 4,
                  })}
                </td>
                <td className={`${td} bg-slate-200 px-2 text-right`}>
                  {totals.total.toLocaleString("uz-UZ", {
                    maximumFractionDigits: 4,
                  })}
                </td>
                <td className={td} colSpan={10}></td>
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>

      <p className="text-xs text-slate-500">
        💡 Maslahat: katakni bosib, to'g'ridan-to'g'ri yozing. O'zgargan qatorlar
        sariq rangda bo'ladi. "Saqlash" tugmasi bilan saqlang. Hujjat yuklash
        uchun qatordagi "Hujjat" tugmasini bosing.
      </p>
    </div>
  );
}
