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
import { downloadExcel, printPdf } from "@/lib/export";
import { useLang } from "@/components/Providers";

const NOT_REQUIRED = "Talab etilmaydi";

export interface DecisionOption {
  id: number;
  type: string;
  label: string;
}

export interface BasisOption {
  id: number;
  name: string;
}

export interface GridRow {
  id: number;
  isNew?: boolean;
  dirty?: boolean;
  saving?: boolean;
  basisId: number | null;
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
  preEkin: number | null;
  preDaraxtzor: number | null;
  preYaylov: number | null;
  preBoshqa: number | null;
  reserveStatus: string;
  reserveDecisionId: number | null;
  reserveEkin: number | null;
  reserveDaraxtzor: number | null;
  reserveYaylov: number | null;
  reserveBoshqa: number | null;
  allocationStatus: string;
  allocationDecisionId: number | null;
  allocEkin: number | null;
  allocDaraxtzor: number | null;
  allocYaylov: number | null;
  allocBoshqa: number | null;
  categoryChangeStatus: string;
  categoryChangeDecisionId: number | null;
  ccArea: number | null;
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
    basisId: null,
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
    ccArea: null,
    alloc543Status: "",
    alloc543DecisionId: null,
    note: "",
    docCount: 0,
  };
}

function hasData(...vals: (number | null)[]): boolean {
  return vals.some((v) => !!v);
}

// Amaldagi yer turlari jarayon ketma-ketligidan olinadi.
// Toifa o'zgartirilgan bo'lsa - faqat ccArea qism boshqa turlardan "Boshqa yerlar" ga
// o'tadi, umumiy maydon O'ZGARMAYDI (jami saqlanadi).
function actualTypes(r: GridRow): {
  e: number | null;
  d: number | null;
  y: number | null;
  b: number | null;
} {
  const base = hasData(
    r.allocEkin,
    r.allocDaraxtzor,
    r.allocYaylov,
    r.allocBoshqa
  )
    ? { e: r.allocEkin, d: r.allocDaraxtzor, y: r.allocYaylov, b: r.allocBoshqa }
    : hasData(
        r.reserveEkin,
        r.reserveDaraxtzor,
        r.reserveYaylov,
        r.reserveBoshqa
      )
    ? {
        e: r.reserveEkin,
        d: r.reserveDaraxtzor,
        y: r.reserveYaylov,
        b: r.reserveBoshqa,
      }
    : { e: null, d: null, y: null, b: null };

  if (!isCategoryChangeDone(r.categoryChangeStatus)) return base;

  // Toifa o'zgartirilgan: ccArea miqdorini boshqa turlardan (ekin->daraxtzor->yaylov)
  // olib "Boshqa yerlar" ga qo'shamiz. Jami maydon o'zgarmaydi.
  let e = base.e ?? 0;
  let d = base.d ?? 0;
  let y = base.y ?? 0;
  let b = base.b ?? 0;
  let rem = r.ccArea ?? 0;
  let take = Math.min(e, rem);
  e -= take;
  b += take;
  rem -= take;
  take = Math.min(d, rem);
  d -= take;
  b += take;
  rem -= take;
  take = Math.min(y, rem);
  y -= take;
  b += take;
  rem -= take;
  return { e: e || null, d: d || null, y: y || null, b: b || null };
}

function num(v: number): string {
  return v.toLocaleString("uz-UZ", { maximumFractionDigits: 4 });
}

const cellInput =
  "w-full border-0 bg-transparent px-2 py-1.5 text-sm text-slate-800 focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400 disabled:cursor-not-allowed dark:text-slate-100 dark:focus:bg-slate-700";
const cellSelect =
  "w-full border-0 bg-transparent px-1 py-1.5 text-sm text-slate-800 focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400 disabled:cursor-not-allowed dark:text-slate-100 dark:bg-slate-900 dark:focus:bg-slate-700";
const td = "border border-slate-200 p-0 align-middle dark:border-slate-700";
const th =
  "border border-slate-300 bg-slate-100 px-2 py-2 text-xs font-semibold text-slate-600 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";
const doneCls = " bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300";
const offCls = " bg-slate-100 text-slate-300 dark:bg-slate-800 dark:text-slate-600";
// Guruhlar orasidagi qalin ajratuvchi chiziq
const bl = " border-l-4 border-l-slate-400 dark:border-l-slate-500";

function DecisionSelect({
  value,
  options,
  done,
  placeholder,
  onChange,
}: {
  value: number | null;
  options: DecisionOption[];
  done: boolean;
  placeholder: string;
  onChange: (v: string) => void;
}) {
  return (
    <select
      className={`${cellSelect}${done ? doneCls : ""}`}
      value={value == null ? "" : String(value)}
      disabled={done}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{placeholder}</option>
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
  bases,
}: {
  initialRows: GridRow[];
  decisions: DecisionOption[];
  bases: BasisOption[];
}) {
  const { t, tv } = useLang();
  const fa = (v: number) => formatArea(v, t("unit.ha"));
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

  const decLabel = (id: number | null) =>
    id == null ? "" : decisions.find((d) => d.id === id)?.label ?? `#${id}`;
  const basisName = (id: number | null) =>
    id == null ? "" : bases.find((b) => b.id === id)?.name ?? `#${id}`;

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
      setError(t("plots.required"));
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
    const at = actualTypes(row);
    const payload = {
      ...fields,
      areaEkin: at.e,
      areaDaraxtzor: at.d,
      areaYaylov: at.y,
      areaBoshqa: at.b,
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
        setError(data.error || t("common.save"));
        setRows((rs) =>
          rs.map((r) => (r.id === id ? { ...r, saving: false } : r))
        );
        return;
      }
      setRows((rs) =>
        rs.map((r) =>
          r.id === id
            ? {
                ...r,
                id: data.id,
                isNew: false,
                dirty: false,
                saving: false,
                areaEkin: at.e,
                areaDaraxtzor: at.d,
                areaYaylov: at.y,
                areaBoshqa: at.b,
              }
            : r
        )
      );
    } catch {
      setError("Server error");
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
    if (!confirm(t("common.delete") + "?")) return;
    try {
      const res = await fetch(`/api/plots/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || t("common.delete"));
        return;
      }
      setRows((rs) => rs.filter((r) => r.id !== id));
    } catch {
      setError("Server error");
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
      aEkin: 0,
      aDar: 0,
      aYay: 0,
      aBosh: 0,
      preEkin: 0,
      preDar: 0,
      preYay: 0,
      preBosh: 0,
      rEkin: 0,
      rDar: 0,
      rYay: 0,
      rBosh: 0,
      alEkin: 0,
      alDar: 0,
      alYay: 0,
      alBosh: 0,
      ccArea: 0,
    };
    for (const r of rows) {
      const a = actualTypes(r);
      acc.areaDecree += r.areaDecree ?? 0;
      acc.aEkin += a.e ?? 0;
      acc.aDar += a.d ?? 0;
      acc.aYay += a.y ?? 0;
      acc.aBosh += a.b ?? 0;
      acc.total += (a.e ?? 0) + (a.d ?? 0) + (a.y ?? 0) + (a.b ?? 0);
      acc.preEkin += r.preEkin ?? 0;
      acc.preDar += r.preDaraxtzor ?? 0;
      acc.preYay += r.preYaylov ?? 0;
      acc.preBosh += r.preBoshqa ?? 0;
      acc.rEkin += r.reserveEkin ?? 0;
      acc.rDar += r.reserveDaraxtzor ?? 0;
      acc.rYay += r.reserveYaylov ?? 0;
      acc.rBosh += r.reserveBoshqa ?? 0;
      acc.alEkin += r.allocEkin ?? 0;
      acc.alDar += r.allocDaraxtzor ?? 0;
      acc.alYay += r.allocYaylov ?? 0;
      acc.alBosh += r.allocBoshqa ?? 0;
      acc.ccArea += r.ccArea ?? 0;
    }
    return acc;
  }, [rows]);

  const dirtyCount = rows.filter((r) => r.dirty || r.isNew).length;
  const farqTotal = totals.total - totals.areaDecree;
  const decPh = t("plots.decisionPh");
  const gEkin = t("col.ekin");
  const gDar = t("col.daraxtzor");
  const gYay = t("col.yaylov");
  const gBosh = t("col.boshqa");

  function buildExport(): { headers: string[]; body: (string | number)[][] } {
    const P = (g: string, s: string) => `${g}: ${s}`;
    const rg = t("plots.g.reserve");
    const ag = t("plots.g.allocation");
    const cg = t("plots.g.category");
    const pg = t("plots.g.preReserve");
    const a5 = t("plots.g.alloc543");
    const headers = [
      t("col.number"),
      t("col.basis"),
      t("col.region"),
      t("col.district"),
      t("col.object"),
      t("col.user"),
      t("col.category"),
      t("plots.decreeArea"),
      t("col.actualTotal"),
      gEkin,
      gDar,
      gYay,
      gBosh,
      t("col.diff"),
      P(pg, gEkin),
      P(pg, gDar),
      P(pg, gYay),
      P(pg, gBosh),
      P(rg, gEkin),
      P(rg, gDar),
      P(rg, gYay),
      P(rg, gBosh),
      P(rg, t("col.decision")),
      P(rg, t("col.status")),
      P(ag, gEkin),
      P(ag, gDar),
      P(ag, gYay),
      P(ag, gBosh),
      P(ag, t("col.decision")),
      P(ag, t("col.status")),
      P(cg, t("col.requirement")),
      P(cg, t("col.area")),
      P(cg, t("col.decision")),
      P(a5, t("col.status")),
      P(a5, t("col.decision")),
      t("col.note"),
    ];
    const nn = (v: number | null) => (v == null ? "" : v);
    const body = rows.map((r, i) => {
      const a = actualTypes(r);
      const at = (a.e ?? 0) + (a.d ?? 0) + (a.y ?? 0) + (a.b ?? 0);
      return [
        i + 1,
        basisName(r.basisId),
        tv(r.region),
        tv(r.district),
        r.projectName,
        r.landUser,
        tv(r.landCategory),
        nn(r.areaDecree),
        at,
        nn(a.e),
        nn(a.d),
        nn(a.y),
        nn(a.b),
        at - (r.areaDecree ?? 0),
        nn(r.preEkin),
        nn(r.preDaraxtzor),
        nn(r.preYaylov),
        nn(r.preBoshqa),
        nn(r.reserveEkin),
        nn(r.reserveDaraxtzor),
        nn(r.reserveYaylov),
        nn(r.reserveBoshqa),
        decLabel(r.reserveDecisionId),
        tv(r.reserveStatus),
        nn(r.allocEkin),
        nn(r.allocDaraxtzor),
        nn(r.allocYaylov),
        nn(r.allocBoshqa),
        decLabel(r.allocationDecisionId),
        tv(r.allocationStatus),
        tv(r.categoryChangeStatus),
        nn(r.ccArea),
        decLabel(r.categoryChangeDecisionId),
        tv(r.alloc543Status),
        decLabel(r.alloc543DecisionId),
        r.note,
      ];
    });
    return { headers, body };
  }

  function onExcel() {
    const { headers, body } = buildExport();
    downloadExcel(`yer-uchastkalari-${Date.now()}`, headers, body);
  }
  function onPdf() {
    const { headers, body } = buildExport();
    printPdf(t("plots.title"), headers, body);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800 dark:text-white">
            {t("plots.title")}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t("plots.editHint")}. {t("plots.total")}: {rows.length}{" "}
            {t("common.pieces")} · {fa(totals.total)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onExcel}
            className="rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
          >
            ⬇ Excel
          </button>
          <button
            onClick={onPdf}
            className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300"
          >
            ⬇ PDF
          </button>
          <Link
            href="/decisions"
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {t("nav.decisions")}
          </Link>
          <button
            onClick={addRow}
            className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            {t("common.addRow")}
          </button>
          <button
            onClick={saveAll}
            disabled={dirtyCount === 0}
            className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-40"
          >
            {t("common.saveAll")}
            {dirtyCount > 0 ? ` (${dirtyCount})` : ""}
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <datalist id="districts">
        {NAMANGAN_DISTRICTS.map((d) => (
          <option key={d} value={d} />
        ))}
      </datalist>

      <div className="max-h-[76vh] overflow-auto rounded-lg border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900">
        <table className="border-collapse text-sm">
          <thead className="sticky top-0 z-10">
            <tr>
              <th className={th} rowSpan={2}>{t("col.number")}</th>
              <th className={`${th} min-w-[150px]`} rowSpan={2}>{t("col.basis")}</th>
              <th className={`${th} min-w-[110px]`} rowSpan={2}>{t("col.region")}</th>
              <th className={`${th} min-w-[130px]`} rowSpan={2}>{t("col.district")}</th>
              <th className={`${th} min-w-[190px]`} rowSpan={2}>{t("plots.objectName")}</th>
              <th className={`${th} min-w-[150px]`} rowSpan={2}>{t("col.user")}</th>
              <th className={`${th} min-w-[150px]`} rowSpan={2}>{t("col.category")}</th>
              <th className={`${th}${bl}`} rowSpan={2}>{t("plots.decreeArea")}</th>
              <th className={`${th} bg-slate-200 dark:bg-slate-700`} rowSpan={2}>{t("col.actualTotal")}</th>
              <th className={th} colSpan={4}>{t("plots.g.landTypes")}</th>
              <th className={`${th} bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200`} rowSpan={2}>{t("col.diff")} ({t("unit.ha")})</th>
              <th className={`${th} bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200${bl}`} colSpan={4}>{t("plots.g.preReserve")}</th>
              <th className={`${th} bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200${bl}`} colSpan={6}>{t("plots.g.reserve")}</th>
              <th className={`${th} bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200${bl}`} colSpan={6}>{t("plots.g.allocation")}</th>
              <th className={`${th} bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200${bl}`} colSpan={3}>{t("plots.g.category")}</th>
              <th className={`${th} bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200${bl}`} colSpan={2}>{t("plots.g.alloc543")}</th>
              <th className={`${th} min-w-[140px]${bl}`} rowSpan={2}>{t("col.note")}</th>
              <th className={`${th} min-w-[150px]`} rowSpan={2}>{t("col.actions")}</th>
            </tr>
            <tr>
              <th className={th}>{gEkin}</th>
              <th className={th}>{gDar}</th>
              <th className={th}>{gYay}</th>
              <th className={th}>{gBosh}</th>
              <th className={`${th} bg-indigo-50 dark:bg-indigo-950${bl}`}>{gEkin}</th>
              <th className={`${th} bg-indigo-50 dark:bg-indigo-950`}>{gDar}</th>
              <th className={`${th} bg-indigo-50 dark:bg-indigo-950`}>{gYay}</th>
              <th className={`${th} bg-indigo-50 dark:bg-indigo-950`}>{gBosh}</th>
              {/* zaxira: yer turlari -> qarori -> holati */}
              <th className={`${th} bg-sky-50 dark:bg-sky-950${bl}`}>{gEkin}</th>
              <th className={`${th} bg-sky-50 dark:bg-sky-950`}>{gDar}</th>
              <th className={`${th} bg-sky-50 dark:bg-sky-950`}>{gYay}</th>
              <th className={`${th} bg-sky-50 dark:bg-sky-950`}>{gBosh}</th>
              <th className={`${th} bg-sky-50 dark:bg-sky-950 min-w-[150px]`}>{t("col.decision")}</th>
              <th className={`${th} bg-sky-50 dark:bg-sky-950 min-w-[180px]`}>{t("col.status")}</th>
              {/* ajratish */}
              <th className={`${th} bg-teal-50 dark:bg-teal-950${bl}`}>{gEkin}</th>
              <th className={`${th} bg-teal-50 dark:bg-teal-950`}>{gDar}</th>
              <th className={`${th} bg-teal-50 dark:bg-teal-950`}>{gYay}</th>
              <th className={`${th} bg-teal-50 dark:bg-teal-950`}>{gBosh}</th>
              <th className={`${th} bg-teal-50 dark:bg-teal-950 min-w-[150px]`}>{t("col.decision")}</th>
              <th className={`${th} bg-teal-50 dark:bg-teal-950 min-w-[200px]`}>{t("col.status")}</th>
              {/* toifa: talabi -> yer maydoni -> qarori */}
              <th className={`${th} bg-purple-50 dark:bg-purple-950 min-w-[180px]${bl}`}>{t("col.requirement")}</th>
              <th className={`${th} bg-purple-50 dark:bg-purple-950`}>{t("col.area")}</th>
              <th className={`${th} bg-purple-50 dark:bg-purple-950 min-w-[150px]`}>{t("col.decision")}</th>
              {/* 543 */}
              <th className={`${th} bg-orange-50 dark:bg-orange-950 min-w-[140px]${bl}`}>{t("col.status")}</th>
              <th className={`${th} bg-orange-50 dark:bg-orange-950 min-w-[150px]`}>{t("col.decision")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={37} className="px-4 py-10 text-center text-slate-400">
                  {t("common.noData")}
                </td>
              </tr>
            ) : (
              rows.map((r, i) => {
                const a = actualTypes(r);
                const total = (a.e ?? 0) + (a.d ?? 0) + (a.y ?? 0) + (a.b ?? 0);
                const farq = total - (r.areaDecree ?? 0);
                const resDone = isReserveDone(r.reserveStatus);
                const allocDone = isAllocationDone(r.allocationStatus);
                const ccDone = isCategoryChangeDone(r.categoryChangeStatus);
                const a543Done = isAlloc543Done(r.alloc543Status);
                const ccActive = isCategoryChangeActive(r.categoryChangeStatus);
                const ccEditable = ccActive && !ccDone;
                const resOff = r.reserveStatus === NOT_REQUIRED;
                const allocOff = r.allocationStatus === NOT_REQUIRED;

                const areaCell = (
                  field: keyof GridRow,
                  done = false,
                  off = false,
                  tint = "",
                  edge = false
                ) => {
                  const cls = done ? doneCls : off ? offCls : tint;
                  return (
                    <td className={`${td} min-w-[84px]${cls}${edge ? bl : ""}`}>
                      <input
                        type="number"
                        step="0.0001"
                        className={`${cellInput} text-right${cls}`}
                        value={off ? "" : (r[field] as number | null) ?? ""}
                        disabled={done || off}
                        onChange={(e) => setNum(r.id, field, e.target.value)}
                      />
                    </td>
                  );
                };
                const roCell = (v: number | null) => (
                  <td className={`${td} min-w-[84px] bg-slate-100 px-2 text-right text-slate-600 dark:bg-slate-800 dark:text-slate-300`}>
                    {v == null ? "" : num(v)}
                  </td>
                );

                return (
                  <tr
                    key={r.id}
                    className={
                      r.dirty || r.isNew
                        ? "bg-amber-50/60 dark:bg-amber-900/20"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    }
                  >
                    <td className={`${td} px-2 text-center text-slate-400`}>{i + 1}</td>
                    <td className={td}>
                      <select className={cellSelect} value={r.basisId == null ? "" : String(r.basisId)}
                        onChange={(e) => setId(r.id, "basisId", e.target.value)}>
                        <option value="">—</option>
                        {bases.map((b) => (<option key={b.id} value={String(b.id)}>{b.name}</option>))}
                      </select>
                    </td>
                    <td className={td}>
                      <select className={cellSelect} value={r.region}
                        onChange={(e) => setField(r.id, "region", e.target.value)}>
                        <option value="">—</option>
                        {REGIONS.map((rg) => (<option key={rg} value={rg}>{tv(rg)}</option>))}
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
                        {LAND_CATEGORIES.map((c) => (<option key={c} value={c}>{tv(c)}</option>))}
                      </select>
                    </td>
                    <td className={`${td} min-w-[92px]${bl}`}>
                      <input type="number" step="0.0001" className={`${cellInput} text-right`}
                        value={r.areaDecree ?? ""} onChange={(e) => setNum(r.id, "areaDecree", e.target.value)} />
                    </td>
                    <td className={`${td} min-w-[100px] bg-slate-100 px-2 text-right font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-100`}>{num(total)}</td>
                    {roCell(a.e)}
                    {roCell(a.d)}
                    {roCell(a.y)}
                    {roCell(a.b)}
                    <td className={`${td} min-w-[90px] px-2 text-right font-medium ${farq !== 0 ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300" : "text-slate-500 dark:text-slate-400"}`}>{num(farq)}</td>
                    {areaCell("preEkin", false, false, " bg-indigo-50 dark:bg-indigo-950/30", true)}
                    {areaCell("preDaraxtzor", false, false, " bg-indigo-50 dark:bg-indigo-950/30")}
                    {areaCell("preYaylov", false, false, " bg-indigo-50 dark:bg-indigo-950/30")}
                    {areaCell("preBoshqa", false, false, " bg-indigo-50 dark:bg-indigo-950/30")}
                    {areaCell("reserveEkin", resDone, resOff, " bg-sky-50 dark:bg-sky-950/30", true)}
                    {areaCell("reserveDaraxtzor", resDone, resOff, " bg-sky-50 dark:bg-sky-950/30")}
                    {areaCell("reserveYaylov", resDone, resOff, " bg-sky-50 dark:bg-sky-950/30")}
                    {areaCell("reserveBoshqa", resDone, resOff, " bg-sky-50 dark:bg-sky-950/30")}
                    <td className={`${td}${resDone ? doneCls : ""}`}>
                      <DecisionSelect value={r.reserveDecisionId} options={decByType.RESERVE} done={resDone} placeholder={decPh}
                        onChange={(v) => setId(r.id, "reserveDecisionId", v)} />
                    </td>
                    <td className={`${td}${resDone ? doneCls : ""}`}>
                      <select className={`${cellSelect}${resDone ? doneCls : ""}`} value={r.reserveStatus}
                        onChange={(e) => setField(r.id, "reserveStatus", e.target.value)}>
                        {RESERVE_STATUSES.map((s) => (<option key={s} value={s}>{tv(s)}</option>))}
                      </select>
                    </td>
                    {areaCell("allocEkin", allocDone, allocOff, " bg-teal-50 dark:bg-teal-950/30", true)}
                    {areaCell("allocDaraxtzor", allocDone, allocOff, " bg-teal-50 dark:bg-teal-950/30")}
                    {areaCell("allocYaylov", allocDone, allocOff, " bg-teal-50 dark:bg-teal-950/30")}
                    {areaCell("allocBoshqa", allocDone, allocOff, " bg-teal-50 dark:bg-teal-950/30")}
                    <td className={`${td}${allocDone ? doneCls : ""}`}>
                      <DecisionSelect value={r.allocationDecisionId} options={decByType.ALLOCATION} done={allocDone} placeholder={decPh}
                        onChange={(v) => setId(r.id, "allocationDecisionId", v)} />
                    </td>
                    <td className={`${td}${allocDone ? doneCls : ""}`}>
                      <select className={`${cellSelect}${allocDone ? doneCls : ""}`} value={r.allocationStatus}
                        onChange={(e) => setField(r.id, "allocationStatus", e.target.value)}>
                        {ALLOCATION_STATUSES.map((s) => (<option key={s} value={s}>{tv(s)}</option>))}
                      </select>
                    </td>
                    {/* Toifa: talabi -> yer maydoni -> qarori */}
                    <td className={`${td}${ccDone ? doneCls : ""}${bl}`}>
                      <select className={`${cellSelect}${ccDone ? doneCls : ""}`} value={r.categoryChangeStatus}
                        onChange={(e) => setField(r.id, "categoryChangeStatus", e.target.value)}>
                        <option value="">—</option>
                        {CATEGORY_CHANGE_STATUSES.map((s) => (<option key={s} value={s}>{tv(s)}</option>))}
                      </select>
                    </td>
                    <td className={`${td} min-w-[92px]${!ccActive ? offCls : ccDone ? doneCls : " bg-purple-50 dark:bg-purple-950/30"}`}>
                      <input
                        type="number"
                        step="0.0001"
                        className={`${cellInput} text-right ${!ccActive ? offCls : ccDone ? doneCls : ""}`}
                        disabled={!ccEditable}
                        value={ccActive ? r.ccArea ?? "" : ""}
                        onChange={(e) => setNum(r.id, "ccArea", e.target.value)}
                      />
                    </td>
                    <td className={`${td}${ccDone ? doneCls : ""}`}>
                      <DecisionSelect value={r.categoryChangeDecisionId} options={decByType.CATEGORY_CHANGE} done={ccDone} placeholder={decPh}
                        onChange={(v) => setId(r.id, "categoryChangeDecisionId", v)} />
                    </td>
                    {/* 543 */}
                    <td className={`${td}${a543Done ? doneCls : ""}${bl}`}>
                      <select className={`${cellSelect}${a543Done ? doneCls : ""}`} value={r.alloc543Status}
                        onChange={(e) => setField(r.id, "alloc543Status", e.target.value)}>
                        <option value="">—</option>
                        {ALLOC543_STATUSES.map((s) => (<option key={s} value={s}>{tv(s)}</option>))}
                      </select>
                    </td>
                    <td className={`${td}${a543Done ? doneCls : ""}`}>
                      <DecisionSelect value={r.alloc543DecisionId} options={decByType.ALLOC543} done={a543Done} placeholder={decPh}
                        onChange={(v) => setId(r.id, "alloc543DecisionId", v)} />
                    </td>
                    <td className={`${td}${bl}`}>
                      <input className={cellInput} value={r.note}
                        onChange={(e) => setField(r.id, "note", e.target.value)} />
                    </td>
                    <td className={`${td} px-2`}>
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <button onClick={() => saveRow(r.id)} disabled={r.saving || (!r.dirty && !r.isNew)}
                          className="rounded bg-green-600 px-2 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-40">
                          {r.saving ? t("common.loading") : t("common.save")}
                        </button>
                        {!r.isNew ? (
                          <Link href={`/plots/${r.id}`}
                            className="rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
                            📎 {r.docCount}
                          </Link>
                        ) : null}
                        <button onClick={() => deleteRow(r.id)}
                          className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-900/30">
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
              <tr className="bg-slate-100 font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                <td className={`${td} px-2 text-center`} colSpan={7}>{t("plots.jami")}</td>
                <td className={`${td} px-2 text-right${bl}`}>{num(totals.areaDecree)}</td>
                <td className={`${td} bg-slate-200 px-2 text-right dark:bg-slate-700`}>{num(totals.total)}</td>
                <td className={`${td} px-2 text-right`}>{num(totals.aEkin)}</td>
                <td className={`${td} px-2 text-right`}>{num(totals.aDar)}</td>
                <td className={`${td} px-2 text-right`}>{num(totals.aYay)}</td>
                <td className={`${td} px-2 text-right`}>{num(totals.aBosh)}</td>
                <td className={`${td} bg-amber-100 px-2 text-right text-amber-800 dark:bg-amber-900 dark:text-amber-200`}>{num(farqTotal)}</td>
                <td className={`${td} bg-indigo-50 px-2 text-right dark:bg-indigo-950${bl}`}>{num(totals.preEkin)}</td>
                <td className={`${td} bg-indigo-50 px-2 text-right dark:bg-indigo-950`}>{num(totals.preDar)}</td>
                <td className={`${td} bg-indigo-50 px-2 text-right dark:bg-indigo-950`}>{num(totals.preYay)}</td>
                <td className={`${td} bg-indigo-50 px-2 text-right dark:bg-indigo-950`}>{num(totals.preBosh)}</td>
                <td className={`${td} bg-sky-50 px-2 text-right dark:bg-sky-950${bl}`}>{num(totals.rEkin)}</td>
                <td className={`${td} bg-sky-50 px-2 text-right dark:bg-sky-950`}>{num(totals.rDar)}</td>
                <td className={`${td} bg-sky-50 px-2 text-right dark:bg-sky-950`}>{num(totals.rYay)}</td>
                <td className={`${td} bg-sky-50 px-2 text-right dark:bg-sky-950`}>{num(totals.rBosh)}</td>
                <td className={td} colSpan={2}></td>
                <td className={`${td} bg-teal-50 px-2 text-right dark:bg-teal-950${bl}`}>{num(totals.alEkin)}</td>
                <td className={`${td} bg-teal-50 px-2 text-right dark:bg-teal-950`}>{num(totals.alDar)}</td>
                <td className={`${td} bg-teal-50 px-2 text-right dark:bg-teal-950`}>{num(totals.alYay)}</td>
                <td className={`${td} bg-teal-50 px-2 text-right dark:bg-teal-950`}>{num(totals.alBosh)}</td>
                <td className={td} colSpan={2}></td>
                {/* toifa: talabi bo'sh + yer maydoni + qarori bo'sh */}
                <td className={td}></td>
                <td className={`${td} bg-purple-50 px-2 text-right dark:bg-purple-950`}>{num(totals.ccArea)}</td>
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

      <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
        <p>💡 {t("plots.hintAuto")}</p>
        <p>🟢 {t("plots.hintGreen")}</p>
        <p>🟣 {t("plots.hintPurple")}</p>
        <p>ℹ️ {t("plots.hintDerived")}</p>
      </div>
    </div>
  );
}
