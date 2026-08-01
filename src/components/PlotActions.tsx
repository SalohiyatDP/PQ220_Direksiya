"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui";
import { useLang } from "@/components/Providers";

export function PlotActions({ id }: { id: number }) {
  const router = useRouter();
  const { t } = useLang();
  const [deleting, setDeleting] = useState(false);

  async function onDelete() {
    if (!confirm(t("common.delete") + "?")) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch(`/api/plots/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "O'chirishda xatolik");
        setDeleting(false);
        return;
      }
      router.push("/plots");
      router.refresh();
    } catch {
      alert("Serverga ulanishda xatolik");
      setDeleting(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/plots"
        className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      >
        {t("detail.editInGrid")}
      </Link>
      <Button variant="danger" onClick={onDelete} disabled={deleting}>
        {deleting ? t("common.saving") : t("common.delete")}
      </Button>
    </div>
  );
}
