"use client";

import { useState } from "react";
import { Button, Card, CardHeader, Field, Input, Textarea } from "@/components/ui";
import { useLang } from "@/components/Providers";

export interface BasisRow {
  id: number;
  name: string;
  note: string;
  usage: number;
  dirty?: boolean;
  saving?: boolean;
}

const cellInput =
  "w-full border-0 bg-transparent px-2 py-1.5 text-sm text-slate-800 focus:bg-brand-50 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-brand-400 dark:text-slate-100 dark:bg-slate-900 dark:focus:bg-slate-700";
const td = "border border-slate-200 p-0 align-middle dark:border-slate-700";
const th =
  "border border-slate-300 bg-slate-100 px-2 py-2 text-left text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";

export function BasisManager({ initialRows }: { initialRows: BasisRow[] }) {
  const { t } = useLang();
  const [rows, setRows] = useState<BasisRow[]>(initialRows);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [adding, setAdding] = useState(false);

  function update(id: number, patch: Partial<BasisRow>) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch, dirty: true } : r)));
  }

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setAdding(true);
    try {
      const res = await fetch("/api/bases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t("common.add"));
        return;
      }
      setRows((rs) => [
        { id: data.id, name: data.name, note: data.note ?? "", usage: 0 },
        ...rs,
      ]);
      setName("");
      setNote("");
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
      const res = await fetch(`/api/bases/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: row.name, note: row.note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t("common.save"));
        setRows((rs) => rs.map((r) => (r.id === id ? { ...r, saving: false } : r)));
        return;
      }
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, dirty: false, saving: false } : r)));
    } catch {
      setError("Server error");
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, saving: false } : r)));
    }
  }

  async function onDelete(id: number) {
    if (!confirm(t("common.delete") + "?")) return;
    try {
      const res = await fetch(`/api/bases/${id}`, { method: "DELETE" });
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
      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold text-slate-800 dark:text-slate-100">
          {t("basis.addTitle")}
        </h2>
        <form onSubmit={onAdd} className="grid grid-cols-1 gap-3 md:grid-cols-6 md:items-end">
          <div className="md:col-span-2">
            <Field label={t("basis.name")}>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
          </div>
          <div className="md:col-span-3">
            <Field label={t("dec.note")}>
              <Textarea rows={1} value={note} onChange={(e) => setNote(e.target.value)} />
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
        <CardHeader title={`${t("basis.list")} (${rows.length})`} />
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className={`${th} min-w-[240px]`}>{t("basis.name")}</th>
                <th className={`${th} min-w-[300px]`}>{t("dec.note")}</th>
                <th className={th}>{t("dec.attached")}</th>
                <th className={`${th} min-w-[150px]`}>{t("col.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                    {t("common.noData")}
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className={r.dirty ? "bg-amber-50/60 dark:bg-amber-900/20" : ""}>
                    <td className={td}>
                      <input className={cellInput} value={r.name}
                        onChange={(e) => update(r.id, { name: e.target.value })} />
                    </td>
                    <td className={td}>
                      <input className={cellInput} value={r.note}
                        onChange={(e) => update(r.id, { note: e.target.value })} />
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
