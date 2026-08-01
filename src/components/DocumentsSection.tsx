"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardHeader, Field, Input, Select } from "@/components/ui";
import { DOC_TYPES } from "@/lib/constants";
import { formatDate, formatFileSize } from "@/lib/utils";
import { useLang } from "@/components/Providers";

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
  const { t, tv } = useLang();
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
      setError(t("doc.fileLabel"));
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
        setError(data.error || t("doc.upload"));
        return;
      }
      setDocType("OTHER");
      setTitle("");
      setNumber("");
      setDate("");
      if (fileInput) fileInput.value = "";
      router.refresh();
    } catch {
      setError("Server error");
    } finally {
      setUploading(false);
    }
  }

  async function onDelete(id: number) {
    if (!confirm(t("common.delete") + "?")) return;
    try {
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error || t("common.delete"));
        return;
      }
      router.refresh();
    } catch {
      alert("Server error");
    }
  }

  return (
    <Card>
      <CardHeader title={`${t("doc.count")} (${documents.length})`} />

      <form
        ref={formRef}
        onSubmit={onUpload}
        className="border-b border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <Field label={t("dec.type")}>
            <Select value={docType} onChange={(e) => setDocType(e.target.value)}>
              {DOC_TYPES.map((d) => (
                <option key={d.value} value={d.value}>
                  {tv(d.label)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("doc.title")}>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label={t("dec.number")}>
            <Input value={number} onChange={(e) => setNumber(e.target.value)} />
          </Field>
          <Field label={t("dec.date")}>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <div className="md:col-span-3">
            <Field label={t("doc.fileLabel")}>
              <input
                type="file"
                accept=".pdf,.xls,.xlsx,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-brand-700 dark:text-slate-300"
              />
            </Field>
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={uploading} className="w-full">
              {uploading ? t("doc.uploading") : t("doc.upload")}
            </Button>
          </div>
        </div>
        {error ? (
          <div className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </div>
        ) : null}
      </form>

      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {documents.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-slate-400">
            {t("common.noData")}
          </div>
        ) : (
          documents.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {tv(DOC_TYPES.find((x) => x.value === d.docType)?.label || d.docType)}
                  </span>
                  <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                    {d.title || d.originalName}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {d.number ? `${t("dec.number")}: ${d.number}` : ""} ·{" "}
                  {d.date ? `${t("dec.date")}: ${formatDate(d.date)}` : ""} ·{" "}
                  {formatFileSize(d.size)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {d.mimeType === "application/pdf" ? (
                  <a
                    href={`/api/documents/${d.id}?view=1`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-brand-200 bg-white px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50 dark:border-brand-800 dark:bg-slate-800 dark:text-brand-300"
                  >
                    {t("common.view")}
                  </a>
                ) : null}
                <a
                  href={`/api/documents/${d.id}`}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {t("common.download")}
                </a>
                <button
                  onClick={() => onDelete(d.id)}
                  className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:bg-slate-800 dark:hover:bg-red-900/30"
                >
                  {t("common.delete")}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
