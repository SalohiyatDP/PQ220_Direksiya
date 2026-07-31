"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Field, Input, Select, Textarea } from "@/components/ui";
import {
  LAND_CATEGORIES,
  CATEGORY_CHANGE_STATUSES,
  ALLOC543_STATUSES,
  PLOT_STATUSES,
} from "@/lib/constants";

export interface PlotFormData {
  id?: number;
  projectName?: string;
  landUser?: string;
  areaDecree?: number | null;
  areaActual?: number | null;
  landCategory?: string | null;
  reserved?: boolean;
  reserveNote?: string | null;
  categoryChangeStatus?: string | null;
  categoryChangeNote?: string | null;
  allocationDecision?: string | null;
  alloc543Status?: string | null;
  status?: string | null;
  note?: string | null;
}

export function PlotForm({
  initial,
  mode,
}: {
  initial?: PlotFormData;
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<PlotFormData>({
    projectName: initial?.projectName ?? "",
    landUser: initial?.landUser ?? "",
    areaDecree: initial?.areaDecree ?? null,
    areaActual: initial?.areaActual ?? null,
    landCategory: initial?.landCategory ?? "",
    reserved: initial?.reserved ?? false,
    reserveNote: initial?.reserveNote ?? "",
    categoryChangeStatus: initial?.categoryChangeStatus ?? "",
    categoryChangeNote: initial?.categoryChangeNote ?? "",
    allocationDecision: initial?.allocationDecision ?? "",
    alloc543Status: initial?.alloc543Status ?? "",
    status: initial?.status ?? "Yangi",
    note: initial?.note ?? "",
  });

  function set<K extends keyof PlotFormData>(key: K, value: PlotFormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const url =
        mode === "create" ? "/api/plots" : `/api/plots/${initial?.id}`;
      const method = mode === "create" ? "POST" : "PUT";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Saqlashda xatolik yuz berdi");
        return;
      }
      const id = mode === "create" ? data.id : initial?.id;
      router.push(`/plots/${id}`);
      router.refresh();
    } catch {
      setError("Serverga ulanishda xatolik");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error ? (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold text-slate-800">
          Asosiy ma'lumotlar
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <Field label="Hudud va amalga oshiriladigan loyiha nomi *">
              <Textarea
                rows={2}
                value={form.projectName ?? ""}
                onChange={(e) => set("projectName", e.target.value)}
                placeholder="Masalan: Namangan tumani, ... loyihasi"
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Yerdan foydalanuvchi nomi *">
              <Input
                value={form.landUser ?? ""}
                onChange={(e) => set("landUser", e.target.value)}
                placeholder="Tashkilot yoki shaxs nomi"
              />
            </Field>
          </div>
          <Field label="Qarordagi yer maydoni (ga)">
            <Input
              type="number"
              step="0.0001"
              min="0"
              value={form.areaDecree ?? ""}
              onChange={(e) =>
                set(
                  "areaDecree",
                  e.target.value === "" ? null : Number(e.target.value)
                )
              }
              placeholder="0.0000"
            />
          </Field>
          <Field label="Amaldagi yer maydoni (ga)">
            <Input
              type="number"
              step="0.0001"
              min="0"
              value={form.areaActual ?? ""}
              onChange={(e) =>
                set(
                  "areaActual",
                  e.target.value === "" ? null : Number(e.target.value)
                )
              }
              placeholder="0.0000"
            />
          </Field>
          <Field label="Yer fondi toifasi">
            <Select
              value={form.landCategory ?? ""}
              onChange={(e) => set("landCategory", e.target.value)}
            >
              <option value="">— tanlanmagan —</option>
              {LAND_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Umumiy holati">
            <Select
              value={form.status ?? "Yangi"}
              onChange={(e) => set("status", e.target.value)}
            >
              {PLOT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold text-slate-800">
          Zaxira va toifa o'zgartirish
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex items-center gap-2 md:col-span-2">
            <input
              id="reserved"
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              checked={form.reserved ?? false}
              onChange={(e) => set("reserved", e.target.checked)}
            />
            <label htmlFor="reserved" className="text-sm text-slate-700">
              Zaxiraga olingan
            </label>
          </div>
          <div className="md:col-span-2">
            <Field label="Zaxira bo'yicha izoh">
              <Input
                value={form.reserveNote ?? ""}
                onChange={(e) => set("reserveNote", e.target.value)}
                placeholder="Izoh (ixtiyoriy)"
              />
            </Field>
          </div>
          <Field label="Toifa o'zgartirish holati">
            <Select
              value={form.categoryChangeStatus ?? ""}
              onChange={(e) => set("categoryChangeStatus", e.target.value)}
            >
              <option value="">— tanlanmagan —</option>
              {CATEGORY_CHANGE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Toifa o'zgartirish izohi">
            <Input
              value={form.categoryChangeNote ?? ""}
              onChange={(e) => set("categoryChangeNote", e.target.value)}
              placeholder="Izoh (ixtiyoriy)"
            />
          </Field>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold text-slate-800">
          Yer ajratish
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Yer ajratish qarori (raqami / nomi)">
            <Input
              value={form.allocationDecision ?? ""}
              onChange={(e) => set("allocationDecision", e.target.value)}
              placeholder="Masalan: 123-son qaror, 01.01.2026"
            />
          </Field>
          <Field label="543-qaror bo'yicha ajratilishi">
            <Select
              value={form.alloc543Status ?? ""}
              onChange={(e) => set("alloc543Status", e.target.value)}
            >
              <option value="">— tanlanmagan —</option>
              {ALLOC543_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
          <div className="md:col-span-2">
            <Field label="Qo'shimcha izoh">
              <Textarea
                rows={3}
                value={form.note ?? ""}
                onChange={(e) => set("note", e.target.value)}
                placeholder="Qo'shimcha ma'lumotlar (ixtiyoriy)"
              />
            </Field>
          </div>
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saqlanmoqda..." : mode === "create" ? "Qo'shish" : "Saqlash"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
        >
          Bekor qilish
        </Button>
      </div>
    </form>
  );
}
