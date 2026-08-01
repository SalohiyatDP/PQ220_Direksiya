"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardHeader, Field, Input, Select } from "@/components/ui";
import { DOC_TYPES, docTypeLabel } from "@/lib/constants";
import { formatDate, formatFileSize } from "@/lib/utils";

export interface DocItem {
  id: number;
  docType: string;
  title: string | null;
  number: string | null;
  date: string | null;
  originalName: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

export function DocumentsSection({
  plotId,
  documents,
}: {
  plotId: number;
  documents: DocItem[];
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [docType, setDocType] = useState("OTHER");
  const [title, setTitle] = useState("");
  const [number, setNumber] = useState("");
  const [date, setDate] = useState("");

  async function onUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fileInput = formRef.current?.querySelector<HTMLInputElement>(
      'input[type="file"]'
    );
    const file = fileInput?.files?.[0];
    if (!file) {
      setError("Fayl tanlang");
      return;
    }

    const fd = new FormData();
    fd.append("file", file);
    fd.append("landPlotId", String(plotId));
    fd.append("docType", docType);
    fd.append("title", title);
    fd.append("number", number);
    fd.append("date", date);

    setUploading(true);
    try {
      const res = await fetch("/api/documents", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Yuklashda xatolik");
        return;
      }
      // Formani tozalash
      setDocType("OTHER");
      setTitle("");
      setNumber("");
      setDate("");
      if (fileInput) fileInput.value = "";
      router.refresh();
    } catch {
      setError("Serverga ulanishda xatolik");
    } finally {
      setUploading(false);
    }
  }

  async function onDelete(id: number) {
    if (!confirm("Hujjat o'chirilsinmi?")) return;
    try {
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "O'chirishda xatolik");
        return;
      }
      router.refresh();
    } catch {
      alert("Serverga ulanishda xatolik");
    }
  }

  return (
    <Card>
      <CardHeader title={`Hujjatlar (${documents.length})`} />

      {/* Yuklash formasi */}
      <form
        ref={formRef}
        onSubmit={onUpload}
        className="border-b border-slate-100 bg-slate-50 p-4"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <Field label="Hujjat turi">
            <Select value={docType} onChange={(e) => setDocType(e.target.value)}>
              {DOC_TYPES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Hujjat nomi">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ixtiyoriy"
            />
          </Field>
          <Field label="Raqami">
            <Input
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              placeholder="Hujjat raqami"
            />
          </Field>
          <Field label="Sanasi">
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
          <div className="md:col-span-3">
            <Field label="Fayl (PDF, Excel, Word)">
              <input
                type="file"
                accept=".pdf,.xls,.xlsx,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-brand-700"
              />
            </Field>
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={uploading} className="w-full">
              {uploading ? "Yuklanmoqda..." : "Yuklash"}
            </Button>
          </div>
        </div>
        {error ? (
          <div className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        ) : null}
      </form>

      {/* Hujjatlar ro'yxati */}
      <div className="divide-y divide-slate-100">
        {documents.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-slate-400">
            Hali hujjat yuklanmagan
          </div>
        ) : (
          documents.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {docTypeLabel(d.docType)}
                  </span>
                  <span className="truncate font-medium text-slate-800">
                    {d.title || d.originalName}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {d.number ? `Raqam: ${d.number}` : "Raqam: —"} ·{" "}
                  {d.date ? `Sana: ${formatDate(d.date)}` : "Sana: —"} ·{" "}
                  {formatFileSize(d.size)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {d.mimeType === "application/pdf" ? (
                  <a
                    href={`/api/documents/${d.id}?view=1`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-brand-200 bg-white px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50"
                  >
                    Ko'rish
                  </a>
                ) : null}
                <a
                  href={`/api/documents/${d.id}`}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Yuklab olish
                </a>
                <button
                  onClick={() => onDelete(d.id)}
                  className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  O'chirish
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
