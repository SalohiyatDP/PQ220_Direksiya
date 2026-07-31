"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui";

export function PlotActions({ id }: { id: number }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function onDelete() {
    if (
      !confirm(
        "Ushbu yer uchastkasi va unga biriktirilgan barcha hujjatlar o'chiriladi. Davom etilsinmi?"
      )
    ) {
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
        href={`/plots/${id}/edit`}
        className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Tahrirlash
      </Link>
      <Button variant="danger" onClick={onDelete} disabled={deleting}>
        {deleting ? "O'chirilmoqda..." : "O'chirish"}
      </Button>
    </div>
  );
}
