"use client";

import { useRef, useState } from "react";
import { Button, Card, CardHeader, Field, Input, Select, Textarea } from "@/components/ui";
import { DECISION_TYPES } from "@/lib/constants";

export interface DecisionRow {
  id: number;
  type: string;
  number: string;
  date: string; // YYYY-MM-DD
  note: string;
  hasFile: boolean;
  originalName: string;
  mimeType: string;
  usage: number;
  dirty?: boolean;
  saving?: boolean;
}

const cellInput =
  "w-full border-0 bg-transparent px-2 py-1.5 text-sm focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400";
const td = "border border-slate-200 p-0 align-middle";
const th =
  "border border-slate-300 bg-slate-100 px-2 py-2 text-left text-xs font-semibold text-slate-600";

export function DecisionsManager({
  initialRows,
}: {
  initialRows: DecisionRow[];
}) {
  const [rows, setRows] = useState<DecisionRow[]>(initialRows);
  const [error, setError] = useState<string | null>(null);

  // Yangi qaror qo'shish formasi
  const [type, setType] = useState("RESERVE");
  const [number, setNumber] = useState("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [adding, setAdding] = useState(false);
  const addFileRef = useRef<HTMLInputElement>(null);

  // Har bir qatorda yangi fayl (almashtirish uchun)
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
        setError(data.error || "Qo'shishda xatolik");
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
      setError("Serverga ulanishda xatolik");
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
        setError(data.error || "Saqlashda xatolik");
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
      setError("Serverga ulanishda xatolik");
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, saving: false } : r)));
    }
  }

  async function onDelete(id: number) {
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    if (row.usage > 0) {
      if (
        !confirm(
          `Bu qaror ${row.usage} ta uchastkaga biriktirilgan. O'chirilsa, ulardan olib tashlanadi. Davom etilsinmi?`
        )
      )
        return;
    } else if (!confirm("Qaror o'chirilsinmi?")) {
      return;
    }
    try {
      const res = await fetch(`/api/decisions/${id}`, { method: "DELETE" });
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

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-800">Qarorlar</h1>
        <p className="text-sm text-slate-500">
          Qarorlarni bu yerda bir marta kiriting — keyin uchastkalar jadvalida
          tanlaysiz. Bitta qaror bir nechta uchastkaga biriktirilishi mumkin.
        </p>
      </div>

      {/* Yangi qaror qo'shish */}
      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold text-slate-800">
          Yangi qaror qo'shish
        </h2>
        <form onSubmit={onAdd} className="grid grid-cols-1 gap-3 md:grid-cols-6 md:items-end">
          <div className="md:col-span-2">
            <Field label="Qaror turi">
              <Select value={type} onChange={(e) => setType(e.target.value)}>
                {DECISION_TYPES.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Qaror raqami">
            <Input
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              placeholder="340-6-0-Q/26"
            />
          </Field>
          <Field label="Sanasi">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <div className="md:col-span-2">
            <Field label="Fayl (ixtiyoriy: PDF/Excel/Word)">
              <input
                ref={addFileRef}
                type="file"
                accept=".pdf,.xls,.xlsx,.doc,.docx"
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-brand-600 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-brand-700"
              />
            </Field>
          </div>
          <div className="md:col-span-5">
            <Field label="Izoh">
              <Textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Qaror mavzusi / tavsifi (ixtiyoriy)"
              />
            </Field>
          </div>
          <Button type="submit" disabled={adding}>
            {adding ? "Qo'shilmoqda..." : "Qo'shish"}
          </Button>
        </form>
        {error ? (
          <div className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        ) : null}
      </Card>

      {/* Qarorlar ro'yxati */}
      <Card className="overflow-hidden">
        <CardHeader title={`Qarorlar ro'yxati (${rows.length})`} />
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className={`${th} min-w-[200px]`}>Turi</th>
                <th className={`${th} min-w-[140px]`}>Raqami</th>
                <th className={`${th} min-w-[150px]`}>Sanasi</th>
                <th className={`${th} min-w-[220px]`}>Izoh</th>
                <th className={`${th} min-w-[220px]`}>Fayl</th>
                <th className={th}>Biriktirilgan</th>
                <th className={`${th} min-w-[150px]`}>Amallar</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Hali qaror qo'shilmagan
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className={r.dirty ? "bg-amber-50/60" : ""}>
                    <td className={td}>
                      <select
                        className={cellInput}
                        value={r.type}
                        onChange={(e) => update(r.id, { type: e.target.value })}
                      >
                        {DECISION_TYPES.map((d) => (
                          <option key={d.value} value={d.value}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className={td}>
                      <input
                        className={cellInput}
                        value={r.number}
                        onChange={(e) => update(r.id, { number: e.target.value })}
                      />
                    </td>
                    <td className={td}>
                      <input
                        type="date"
                        className={cellInput}
                        value={r.date}
                        onChange={(e) => update(r.id, { date: e.target.value })}
                      />
                    </td>
                    <td className={td}>
                      <input
                        className={cellInput}
                        value={r.note}
                        onChange={(e) => update(r.id, { note: e.target.value })}
                      />
                    </td>
                    <td className={`${td} px-2`}>
                      <div className="flex flex-col gap-1 py-1">
                        {r.hasFile ? (
                          <div className="flex items-center gap-2">
                            {r.mimeType === "application/pdf" ? (
                              <a
                                href={`/api/decisions/${r.id}/file?view=1`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs font-medium text-brand-700 hover:underline"
                              >
                                Ko'rish
                              </a>
                            ) : null}
                            <a
                              href={`/api/decisions/${r.id}/file`}
                              className="text-xs font-medium text-slate-600 hover:underline"
                            >
                              Yuklab olish
                            </a>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Fayl yo'q</span>
                        )}
                        <input
                          ref={(el) => {
                            rowFileRefs.current[r.id] = el;
                          }}
                          type="file"
                          accept=".pdf,.xls,.xlsx,.doc,.docx"
                          onChange={() => update(r.id, {})}
                          className="block w-full text-xs text-slate-500 file:mr-2 file:rounded file:border-0 file:bg-slate-200 file:px-2 file:py-1 file:text-xs hover:file:bg-slate-300"
                        />
                      </div>
                    </td>
                    <td className={`${td} px-2 text-center text-slate-600`}>
                      {r.usage} ta
                    </td>
                    <td className={`${td} px-2`}>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onSave(r.id)}
                          disabled={r.saving || !r.dirty}
                          className="rounded bg-green-600 px-2 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-40"
                        >
                          {r.saving ? "..." : "Saqlash"}
                        </button>
                        <button
                          onClick={() => onDelete(r.id)}
                          className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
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
