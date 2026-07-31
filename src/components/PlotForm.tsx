"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Field, Input, Select, Textarea } from "@/components/ui";
import {
  LAND_CATEGORIES,
  LAND_TYPES,
  LAND_LOCATIONS,
  PROCESS_STAGES,
  CATEGORY_CHANGE_STATUSES,
  ALLOC543_STATUSES,
} from "@/lib/constants";
import { formatArea, plotTotalArea, toDateInput } from "@/lib/utils";

export interface PlotFormData {
  id?: number;
  projectName?: string;
  landUser?: string;
  landCategory?: string | null;
  areaDecree?: number | null;
  areaEkin?: number | null;
  areaDaraxtzor?: number | null;
  areaYaylov?: number | null;
  areaBoshqa?: number | null;
  initialLocation?: string | null;
  stage?: string | null;
  reserveDecisionNumber?: string | null;
  reserveDecisionDate?: string | Date | null;
  allocationDecisionNumber?: string | null;
  allocationDecisionDate?: string | Date | null;
  categoryChangeStatus?: string | null;
  categoryChangeNote?: string | null;
  alloc543Status?: string | null;
  note?: string | null;
}

interface FormState {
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
  categoryChangeNote: string;
  alloc543Status: string;
  note: string;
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

  const [form, setForm] = useState<FormState>({
    projectName: initial?.projectName ?? "",
    landUser: initial?.landUser ?? "",
    landCategory: initial?.landCategory ?? "",
    areaDecree: initial?.areaDecree ?? null,
    areaEkin: initial?.areaEkin ?? null,
    areaDaraxtzor: initial?.areaDaraxtzor ?? null,
    areaYaylov: initial?.areaYaylov ?? null,
    areaBoshqa: initial?.areaBoshqa ?? null,
    initialLocation: initial?.initialLocation ?? "",
    stage: initial?.stage ?? "Zaxira qarorga kiritish lozim",
    reserveDecisionNumber: initial?.reserveDecisionNumber ?? "",
    reserveDecisionDate: toDateInput(initial?.reserveDecisionDate),
    allocationDecisionNumber: initial?.allocationDecisionNumber ?? "",
    allocationDecisionDate: toDateInput(initial?.allocationDecisionDate),
    categoryChangeStatus: initial?.categoryChangeStatus ?? "",
    categoryChangeNote: initial?.categoryChangeNote ?? "",
    alloc543Status: initial?.alloc543Status ?? "",
    note: initial?.note ?? "",
  });

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function numField(key: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      set(key, (e.target.value === "" ? null : Number(e.target.value)) as never);
  }

  const total = plotTotalArea(form);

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

      {/* 1. Asosiy ma'lumotlar */}
      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold text-slate-800">
          Asosiy ma'lumotlar
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <Field label="Hudud va amalga oshiriladigan loyiha nomi *">
              <Textarea
                rows={2}
                value={form.projectName}
                onChange={(e) => set("projectName", e.target.value)}
                placeholder="Masalan: Namangan tumani, ... loyihasi"
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Yerdan foydalanuvchi nomi *">
              <Input
                value={form.landUser}
                onChange={(e) => set("landUser", e.target.value)}
                placeholder="Tashkilot yoki shaxs nomi"
              />
            </Field>
          </div>
          <Field label="Yer fondi toifasi">
            <Select
              value={form.landCategory}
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
          <Field label="Qarordagi yer maydoni (ga)">
            <Input
              type="number"
              step="0.0001"
              min="0"
              value={form.areaDecree ?? ""}
              onChange={numField("areaDecree")}
              placeholder="0.0000"
            />
          </Field>
        </div>
      </Card>

      {/* 2. Yer turlari (amaldagi maydon) */}
      <Card className="p-5">
        <h2 className="mb-1 text-base font-semibold text-slate-800">
          Yer turlari (amaldagi maydon, ga)
        </h2>
        <p className="mb-4 text-sm text-slate-500">
          Har bir tur bo'yicha maydonni kiriting. Yig'indisi avtomatik hisoblanadi.
        </p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <Field label="Ekin yeri">
            <Input
              type="number"
              step="0.0001"
              min="0"
              value={form.areaEkin ?? ""}
              onChange={numField("areaEkin")}
              placeholder="0.0000"
            />
          </Field>
          <Field label="Ko'p yillik daraxtzorlar">
            <Input
              type="number"
              step="0.0001"
              min="0"
              value={form.areaDaraxtzor ?? ""}
              onChange={numField("areaDaraxtzor")}
              placeholder="0.0000"
            />
          </Field>
          <Field label="Yaylov">
            <Input
              type="number"
              step="0.0001"
              min="0"
              value={form.areaYaylov ?? ""}
              onChange={numField("areaYaylov")}
              placeholder="0.0000"
            />
          </Field>
          <Field label="Boshqa yerlar">
            <Input
              type="number"
              step="0.0001"
              min="0"
              value={form.areaBoshqa ?? ""}
              onChange={numField("areaBoshqa")}
              placeholder="0.0000"
            />
          </Field>
        </div>
        <div className="mt-4 flex items-center justify-between rounded-md bg-slate-50 px-4 py-3">
          <span className="text-sm font-medium text-slate-600">
            Amaldagi jami maydon:
          </span>
          <span className="text-lg font-semibold text-slate-800">
            {formatArea(total)}
          </span>
        </div>
      </Card>

      {/* 3. Dastlabki holat va jarayon bosqichi */}
      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold text-slate-800">
          Holat va jarayon
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field
            label="Dastlabki holat (yer qayerda turibdi)"
            hint="Boshlang'ich: foydalanuvchida yoki zaxirada"
          >
            <Select
              value={form.initialLocation}
              onChange={(e) => set("initialLocation", e.target.value)}
            >
              <option value="">— tanlanmagan —</option>
              {LAND_LOCATIONS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Jarayon bosqichi (joriy holat)">
            <Select
              value={form.stage}
              onChange={(e) => set("stage", e.target.value)}
            >
              {PROCESS_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </Card>

      {/* 4. Qarorlar */}
      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold text-slate-800">
          Qarorlar
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Zaxira qarori raqami">
            <Input
              value={form.reserveDecisionNumber}
              onChange={(e) => set("reserveDecisionNumber", e.target.value)}
              placeholder="Masalan: 340-6-0-Q/26"
            />
          </Field>
          <Field label="Zaxira qarori sanasi">
            <Input
              type="date"
              value={form.reserveDecisionDate}
              onChange={(e) => set("reserveDecisionDate", e.target.value)}
            />
          </Field>
          <Field label="Yer ajratish qarori raqami">
            <Input
              value={form.allocationDecisionNumber}
              onChange={(e) => set("allocationDecisionNumber", e.target.value)}
              placeholder="Masalan: 350-6-0-Q/26"
            />
          </Field>
          <Field label="Yer ajratish qarori sanasi">
            <Input
              type="date"
              value={form.allocationDecisionDate}
              onChange={(e) => set("allocationDecisionDate", e.target.value)}
            />
          </Field>
          <Field label="543-qaror bo'yicha ajratilishi">
            <Select
              value={form.alloc543Status}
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
        </div>
      </Card>

      {/* 5. Toifa o'zgartirish */}
      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold text-slate-800">
          Toifa o'zgartirish
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Toifa o'zgartirish holati">
            <Select
              value={form.categoryChangeStatus}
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
              value={form.categoryChangeNote}
              onChange={(e) => set("categoryChangeNote", e.target.value)}
              placeholder="Izoh (ixtiyoriy)"
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="Qo'shimcha izoh">
              <Textarea
                rows={3}
                value={form.note}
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
