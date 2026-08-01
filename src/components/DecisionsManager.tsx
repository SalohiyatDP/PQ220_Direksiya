"use client";

import { useRef, useState } from "react";
import { Button, Card, CardHeader, Field, Input, Select, Textarea } from "@/components/ui";
import { DECISION_TYPES } from "@/lib/constants";
import { useLang } from "@/components/Providers";

export interface DecisionRow {
  id: number;
  type: string;
  number: string;
  date: string;
  note: string;
  hasFile: boolean;
  originalName: string;
  mimeType: string;
  usage: number;
  dirty?: boolean;
  saving?: boolean;
}

const cellInput =
  "w-full border-0 bg-transparent px-2 py-1.5 text-sm text-slate-800 focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400 dark:text-slate-100 dark:bg-slate-900 dark:focus:bg-slate-700";
const td = "border border-slate-200 p-0 align-middle dark:border-slate-700";
const th =
  "border border-slate-300 bg-slate-100 px-2 py-2 text-left text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";

export function DecisionsManager({
  initialRows,
}: {
  initialRows: DecisionRow[];
}) {
  const { t, tv } = useLang();
  const [rows, setRows] = useState<DecisionRow[]>(initialRows);
  const [error, setError] = useState<string | null>(null);

  const [type, setType] = useState("RESERVE");
  const [number, setNumber] = useState("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [adding, setAdding] = useState(false);
  const addFileRef = useRef<HTMLInputElement>(null);
  const rowFileRefs = useRef<Record<number, HTMLInputElement | null>>({});

  function update(id: number, patch: Partial<DecisionRow>) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch, dirty: true } : r)));
  }

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setAdding(true);
    try {
      const fd = new FormData();
      fd.append("type", type);
      fd.append("number", number);
      fd.append("date", date);
      fd.append("note", note);
      const f = addFileRef.current?.files?.[0];
      if (f) fd.append("file", f);
      const res = await fetch("/api/decisions", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t("common.add"));
        return;
      }
      setRows((rs) => [
        {
          id: data.id,
          type: data.type,
          number: data.number ?? "",
          date: data.date ? String(data.date).slice(0, 10) : "",
          note: data.note ?? "",
          hasFile: !!data.fileName,
          originalName: data.originalName ?? "",
          mimeType: data.mimeType ?? "",
          usage: 0,
        },
        ...rs,
      ]);
      setNumber("");
      setDate("");
      setNote("");
      if (addFileRef.current) addFileRef.current.value = "";
    } catch {
      setError("Server error");
    } finally {
      setAdding(false);
    }
  }

  async function onSave(id: number) {
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    setError(null);
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, saving: true } : r)));
    try {
      const fd = new FormData();
      fd.append("type", row.type);
      fd.append("number", row.number);
      fd.append("date", row.date);
      fd.append("note", row.note);
      const f = rowFileRefs.current[id]?.files?.[0];
      if (f) fd.append("file", f);
      const res = await fetch(`/api/decisions/${id}`, { method: "PUT", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t("common.save"));
        setRows((rs) => rs.map((r) => (r.id === id ? { ...r, saving: false } : r)));
        return;
      }
      setRows((rs) =>
        rs.map((r) =>
          r.id === id
            ? {
                ...r,
                dirty: false,
                saving: false,
                hasFile: !!data.fileName,
                originalName: data.originalName ?? r.originalName,
                mimeType: data.mimeType ?? r.mimeType,
              }
            : r
        )
      );
      if (rowFileRefs.current[id]) rowFileRefs.current[id]!.value = "";
    } catch {
      setError("Server error");
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, saving: false } : r)));
    }
  }

  async function onDelete(id: number) {
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    if (!confirm(t("common.delete") + "?")) return;
    try {
      const res = await fetch(`/api/decisions/${id}`, { method: "DELETE" });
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

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-800 dark:text-white">
          {t("dec.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("dec.subtitle")}
        </p>
      </div>

      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold text-slate-800 dark:text-slate-100">
          {t("dec.addTitle")}
        </h2>
        <form onSubmit={onAdd} className="grid grid-cols-1 gap-3 md:grid-cols-6 md:items-end">
          <div className="md:col-span-2">
            <Field label={t("dec.type")}>
              <Select value={type} onChange={(e) => setType(e.target.value)}>
                {DECISION_TYPES.map((d) => (
                  <option key={d.value} value={d.value}>
                    {tv(d.label)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label={t("dec.number")}>
            <Input value={number} onChange={(e) => setNumber(e.target.value)} placeholder="340-6-0-Q/26" />
          </Field>
          <Field label={t("dec.date")}>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <div className="md:col-span-2">
            <Field label={t("dec.file")}>
              <input
                ref={addFileRef}
                type="file"
                accept=".pdf,.xls,.xlsx,.doc,.docx"
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-brand-600 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-brand-700 dark:text-slate-300"
              />
            </Field>
          </div>
          <div className="md:col-span-5">
            <Field label={t("dec.note")}>
              <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
          </div>
          <Button type="submit" disabled={adding}>
            {adding ? t("common.saving") : t("common.add")}
          </Button>
        </form>
        {error ? (
          <div className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </div>
        ) : null}
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title={`${t("dec.list")} (${rows.length})`} />
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className={`${th} min-w-[200px]`}>{t("dec.type")}</th>
                <th className={`${th} min-w-[140px]`}>{t("dec.number")}</th>
                <th className={`${th} min-w-[150px]`}>{t("dec.date")}</th>
                <th className={`${th} min-w-[220px]`}>{t("dec.note")}</th>
                <th className={`${th} min-w-[220px]`}>{t("dec.file").split(" ")[0]}</th>
                <th className={th}>{t("dec.attached")}</th>
                <th className={`${th} min-w-[150px]`}>{t("col.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    {t("common.noData")}
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className={r.dirty ? "bg-amber-50/60 dark:bg-amber-900/20" : ""}>
                    <td className={td}>
                      <select className={cellInput} value={r.type}
                        onChange={(e) => update(r.id, { type: e.target.value })}>
                        {DECISION_TYPES.map((d) => (
                          <option key={d.value} value={d.value}>{tv(d.label)}</option>
                        ))}
                      </select>
                    </td>
                    <td className={td}>
                      <input className={cellInput} value={r.number}
                        onChange={(e) => update(r.id, { number: e.target.value })} />
                    </td>
                    <td className={td}>
                      <input type="date" className={cellInput} value={r.date}
                        onChange={(e) => update(r.id, { date: e.target.value })} />
                    </td>
                    <td className={td}>
                      <input className={cellInput} value={r.note}
                        onChange={(e) => update(r.id, { note: e.target.value })} />
                    </td>
                    <td className={`${td} px-2`}>
                      <div className="flex flex-col gap-1 py-1">
                        {r.hasFile ? (
                          <div className="flex items-center gap-2">
                            {r.mimeType === "application/pdf" ? (
                              <a href={`/api/decisions/${r.id}/file?view=1`} target="_blank" rel="noopener noreferrer"
                                className="text-xs font-medium text-brand-700 hover:underline dark:text-brand-300">
                                {t("common.view")}
                              </a>
                            ) : null}
                            <a href={`/api/decisions/${r.id}/file`}
                              className="text-xs font-medium text-slate-600 hover:underline dark:text-slate-300">
                              {t("common.download")}
                            </a>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">{t("dec.noFile")}</span>
                        )}
                        <input
                          ref={(el) => { rowFileRefs.current[r.id] = el; }}
                          type="file"
                          accept=".pdf,.xls,.xlsx,.doc,.docx"
                          onChange={() => update(r.id, {})}
                          className="block w-full text-xs text-slate-500 file:mr-2 file:rounded file:border-0 file:bg-slate-200 file:px-2 file:py-1 file:text-xs hover:file:bg-slate-300 dark:text-slate-400 dark:file:bg-slate-700"
                        />
                      </div>
                    </td>
                    <td className={`${td} px-2 text-center text-slate-600 dark:text-slate-300`}>
                      {r.usage} {t("common.pieces")}
                    </td>
                    <td className={`${td} px-2`}>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => onSave(r.id)} disabled={r.saving || !r.dirty}
                          className="rounded bg-green-600 px-2 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-40">
                          {r.saving ? t("common.loading") : t("common.save")}
                        </button>
                        <button onClick={() => onDelete(r.id)}
                          className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-900/30">
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
