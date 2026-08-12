"use client";

import { Fragment, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, Badge, Select, Button, Input, Textarea } from "@/components/ui";
import {
  MASTER_PLAN_STATUSES,
  AUCTION_STATUSES,
  MASTER_PLAN_DONE,
  auctionKind,
  TOURISM_TYPES,
  PROJECT_STATUSES,
  ALLOWED_GEO_EXTENSIONS,
} from "@/lib/constants";
import { formatArea, formatFileSize } from "@/lib/utils";
import { useLang } from "@/components/Providers";
import { ImageGallery } from "@/components/ImageGallery";

export interface LotRow {
  id: number;
  number: string | null;
  area: number | null;
  auctionStatus: string;
  note: string | null;
  winner: string | null;
  auctionDate: string | null;
  startPrice: number | null;
  soldPrice: number | null;
  contractNumber: string | null;
  contractDate: string | null;
  auctionUrl: string | null;
  geoName: string | null;
}

export interface ProjectInfo {
  description: string | null;
  tourismType: string | null;
  projectStatus: string | null;
  address: string | null;
  cadastreNumber: string | null;
  investment: number | null;
  jobs: number | null;
  startDate: string | null;
  endDate: string | null;
}

export interface DocItem {
  id: number;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface ProjectDetailData {
  id: number;
  region: string;
  district: string;
  name: string;
  area: number | null;
  masterPlan: string;
  info: ProjectInfo;
  geo: { name: string | null; size: number | null };
  cadastreDocs: DocItem[];
  masterPlanDocs: DocItem[];
  images: DocItem[];
  lots: LotRow[];
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
      <dt className="text-sm text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="text-sm text-slate-800 dark:text-slate-100 sm:col-span-2">{value}</dd>
    </div>
  );
}

function auctionBadge(kind: string): "green" | "amber" | "red" {
  if (kind === "done") return "green";
  if (kind === "progress") return "amber";
  return "red";
}

// info obyektini forma qatorlariga (string) aylantirish
function infoToForm(info: ProjectInfo): Record<string, string> {
  return {
    description: info.description ?? "",
    tourismType: info.tourismType ?? "",
    projectStatus: info.projectStatus ?? "",
    address: info.address ?? "",
    cadastreNumber: info.cadastreNumber ?? "",
    investment: info.investment?.toString() ?? "",
    jobs: info.jobs?.toString() ?? "",
    startDate: info.startDate ?? "",
    endDate: info.endDate ?? "",
  };
}

const fieldLabel = "mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300";

// Faylni yuklashда jarayonni (progress) kuzatish. fetch upload-progress'ni
// qo'llab-quvvatlamaydi, shuning uchun XMLHttpRequest ishlatamiz.
function uploadWithProgress(
  url: string,
  form: FormData,
  onProgress: (pct: number) => void
): Promise<{ ok: boolean; data: any }> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let data: any = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        // javob JSON bo'lmasligi mumkin
      }
      resolve({ ok: xhr.status >= 200 && xhr.status < 300, data });
    };
    xhr.onerror = () => resolve({ ok: false, data: { error: "Tarmoq xatosi" } });
    xhr.send(form);
  });
}

// Fayllar bo'limi (ilova hujjatlari yoki rasmlar) — yuklash, ro'yxat, o'chirish
function FileSection({
  landPlotId,
  docType,
  title,
  accept,
  isImage,
  initial,
}: {
  landPlotId: number;
  docType: string;
  title: string;
  accept: string;
  isImage: boolean;
  initial: DocItem[];
}) {
  const { t } = useLang();
  const [items, setItems] = useState<DocItem[]>(initial);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<
    { current: number; total: number; pct: number; name: string } | null
  >(null);
  const ref = useRef<HTMLInputElement>(null);

  async function upload() {
    const files = ref.current?.files;
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    setBusy(true);
    try {
      // Tanlangan barcha fayllarni ketma-ket yuklaymiz (har biri uchun progress)
      for (let i = 0; i < list.length; i++) {
        const file = list[i];
        setProgress({ current: i + 1, total: list.length, pct: 0, name: file.name });
        const fd = new FormData();
        fd.append("file", file);
        fd.append("landPlotId", String(landPlotId));
        fd.append("docType", docType);
        const { ok, data } = await uploadWithProgress(
          "/api/documents",
          fd,
          (pct) => setProgress((p) => (p ? { ...p, pct } : p))
        );
        if (ok) {
          setItems((p) => [
            ...p,
            { id: data.id, originalName: data.originalName, mimeType: data.mimeType, size: data.size },
          ]);
        } else {
          alert(`${file.name}: ${data.error || "Xatolik"}`);
        }
      }
      if (ref.current) ref.current.value = "";
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  async function remove(id: number) {
    const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
    if (res.ok) setItems((p) => p.filter((x) => x.id !== id));
  }

  return (
    <Card>
      <CardHeader title={title} actions={<Badge color="slate">{items.length}</Badge>} />
      <div className="space-y-3 p-4">
        {items.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">{t("common.noData")}</p>
        ) : isImage ? (
          <ImageGallery images={items} onDelete={remove} />
        ) : (
          <ul className="grid gap-1.5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((d) => {
              const viewable = d.mimeType.includes("pdf") || d.mimeType.startsWith("image/");
              return (
                <li key={d.id} className="flex items-center justify-between gap-2 rounded border border-slate-200 px-3 py-1.5 text-sm dark:border-slate-700">
                  <a href={`/api/documents/${d.id}`} className="truncate font-medium text-brand-700 hover:underline dark:text-brand-300">📄 {d.originalName}</a>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="text-xs text-slate-400">{formatFileSize(d.size)}</span>
                    {viewable ? (
                      <a href={`/api/documents/${d.id}?view=1`} target="_blank" rel="noreferrer" className="text-xs font-medium text-brand-700 hover:underline dark:text-brand-300">
                        {t("common.view")}
                      </a>
                    ) : null}
                    <button onClick={() => remove(d.id)} className="text-xs font-medium text-red-600 hover:underline dark:text-red-400">✕</button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={ref}
            type="file"
            accept={accept}
            multiple
            className="text-sm text-slate-600 file:mr-2 file:rounded file:border-0 file:bg-brand-600 file:px-2 file:py-1 file:text-white dark:text-slate-300"
          />
          <Button size="sm" onClick={upload} disabled={busy}>
            {busy ? t("common.saving") : t("geo.upload")}
          </Button>
        </div>

        {/* Yuklash jarayoni (progressbar) */}
        {progress ? (
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="truncate">
                {progress.total > 1 ? `(${progress.current}/${progress.total}) ` : ""}
                {progress.name}
              </span>
              <span className="shrink-0 font-medium tabular-nums">
                {progress.pct < 100 ? `${progress.pct}%` : t("common.saving")}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-brand-600 transition-all duration-150"
                style={{ width: `${progress.pct}%` }}
              />
            </div>
          </div>
        ) : null}
      </div>
    </Card>
  );
}

export function ProjectDetail({ data }: { data: ProjectDetailData }) {
  const { t, tv } = useLang();
  const router = useRouter();
  const fa = (v: number | null) => formatArea(v, t("unit.ha"));

  const [masterPlan, setMasterPlan] = useState(data.masterPlan);
  const [lots, setLots] = useState<LotRow[]>(data.lots);
  const [savingMp, setSavingMp] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Loyiha ma'lumotlari formasi
  const [form, setForm] = useState<Record<string, string>>(infoToForm(data.info));
  const [savingInfo, setSavingInfo] = useState(false);
  const [infoSaved, setInfoSaved] = useState(false);
  const setF = (k: string, v: string) => {
    setForm((s) => ({ ...s, [k]: v }));
    setInfoSaved(false);
  };

  // Kadastr raqamlari (bir nechta) — "chip" ko'rinishida
  const [cadNumbers, setCadNumbers] = useState<string[]>(
    (data.info.cadastreNumber ?? "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
  );
  const [cadInput, setCadInput] = useState("");
  function addCad() {
    const v = cadInput.trim();
    if (!v) return;
    setCadNumbers((p) => (p.includes(v) ? p : [...p, v]));
    setCadInput("");
    setInfoSaved(false);
  }
  function removeCad(v: string) {
    setCadNumbers((p) => p.filter((x) => x !== v));
    setInfoSaved(false);
  }

  // Geofayl
  const [geo, setGeo] = useState<{ name: string | null; size: number | null }>(data.geo);
  const [geoUploading, setGeoUploading] = useState(false);
  const [geoErr, setGeoErr] = useState<string | null>(null);
  const geoInputRef = useRef<HTMLInputElement>(null);

  // Yangi lot formasi
  const [nl, setNl] = useState({
    number: "",
    area: "",
    status: AUCTION_STATUSES[0] as string,
    winner: "",
    auctionDate: "",
    startPrice: "",
    soldPrice: "",
    contractNumber: "",
    contractDate: "",
    auctionUrl: "",
  });
  const [adding, setAdding] = useState(false);
  const setNlF = (k: string, v: string) => setNl((s) => ({ ...s, [k]: v }));

  // Lot tahrirlash
  const [editId, setEditId] = useState<number | null>(null);
  const [edit, setEdit] = useState<Record<string, string>>({});
  const lotGeoRef = useRef<HTMLInputElement>(null);
  const addGeoRef = useRef<HTMLInputElement>(null);
  const [lotGeoBusy, setLotGeoBusy] = useState(false);

  const lotsEnabled = masterPlan === MASTER_PLAN_DONE;
  const mpLocked = lots.length > 0;

  async function changeMasterPlan(value: string) {
    const prev = masterPlan;
    setMasterPlan(value);
    setSavingMp(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masterPlan: value }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Xatolik");
        setMasterPlan(prev);
      }
    } catch {
      setError("Server xatosi");
      setMasterPlan(prev);
    } finally {
      setSavingMp(false);
    }
  }

  async function saveInfo() {
    setSavingInfo(true);
    setInfoSaved(false);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, cadastreNumber: cadNumbers.join("\n") }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Xatolik");
      } else {
        setInfoSaved(true);
      }
    } catch {
      setError("Server xatosi");
    } finally {
      setSavingInfo(false);
    }
  }

  async function uploadGeo() {
    const file = geoInputRef.current?.files?.[0];
    if (!file) return;
    setGeoUploading(true);
    setGeoErr(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/projects/${data.id}/geo`, { method: "POST", body: fd });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) setGeoErr(d.error || "Xatolik");
      else {
        setGeo({ name: d.geoOriginalName ?? file.name, size: d.geoSize ?? file.size });
        if (geoInputRef.current) geoInputRef.current.value = "";
      }
    } catch {
      setGeoErr("Server xatosi");
    } finally {
      setGeoUploading(false);
    }
  }

  async function deleteGeo() {
    if (!confirm(t("geo.deleteConfirm"))) return;
    const res = await fetch(`/api/projects/${data.id}/geo`, { method: "DELETE" });
    if (res.ok) setGeo({ name: null, size: null });
  }

  async function addLot(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${data.id}/lots`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          number: nl.number,
          area: nl.area,
          auctionStatus: nl.status,
          winner: nl.winner,
          auctionDate: nl.auctionDate,
          startPrice: nl.startPrice,
          soldPrice: nl.soldPrice,
          contractNumber: nl.contractNumber,
          contractDate: nl.contractDate,
          auctionUrl: nl.auctionUrl,
          note: null,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) setError(d.error || "Xatolik");
      else {
        const created = d as LotRow;
        setLots((prev) => [...prev, created]);
        // Add-formda geofayl tanlangan bo'lsa — darhol yuklaymiz
        const gf = addGeoRef.current?.files?.[0];
        if (gf) {
          const gfd = new FormData();
          gfd.append("file", gf);
          const gr = await fetch(`/api/projects/${data.id}/lots/${created.id}/geo`, { method: "POST", body: gfd });
          if (gr.ok) {
            const gd = await gr.json().catch(() => ({}));
            setLots((cur) => cur.map((l) => (l.id === created.id ? { ...l, geoName: gd.geoOriginalName ?? gf.name } : l)));
          }
          if (addGeoRef.current) addGeoRef.current.value = "";
        }
        setNl({ number: "", area: "", status: AUCTION_STATUSES[0], winner: "", auctionDate: "", startPrice: "", soldPrice: "", contractNumber: "", contractDate: "", auctionUrl: "" });
      }
    } catch {
      setError("Server xatosi");
    } finally {
      setAdding(false);
    }
  }

  async function patchLot(lotId: number, payload: Record<string, unknown>) {
    const res = await fetch(`/api/projects/${data.id}/lots/${lotId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.ok ? ((await res.json()) as LotRow) : null;
  }

  async function updateLotStatus(lotId: number, value: string) {
    const prev = lots;
    setLots((cur) => cur.map((l) => (l.id === lotId ? { ...l, auctionStatus: value } : l)));
    const ok = await patchLot(lotId, { auctionStatus: value });
    if (!ok) setLots(prev);
  }

  function startEdit(l: LotRow) {
    setEditId(l.id);
    setEdit({
      winner: l.winner ?? "",
      auctionDate: l.auctionDate ?? "",
      startPrice: l.startPrice?.toString() ?? "",
      soldPrice: l.soldPrice?.toString() ?? "",
      contractNumber: l.contractNumber ?? "",
      contractDate: l.contractDate ?? "",
      auctionUrl: l.auctionUrl ?? "",
    });
  }

  async function saveEdit(lotId: number) {
    const updated = await patchLot(lotId, {
      winner: edit.winner,
      auctionDate: edit.auctionDate,
      startPrice: edit.startPrice,
      soldPrice: edit.soldPrice,
      contractNumber: edit.contractNumber,
      contractDate: edit.contractDate,
      auctionUrl: edit.auctionUrl,
    });
    if (updated) {
      setLots((cur) => cur.map((l) => (l.id === lotId ? updated : l)));
      setEditId(null);
    }
  }

  async function uploadLotGeo(lotId: number) {
    const file = lotGeoRef.current?.files?.[0];
    if (!file) return;
    setLotGeoBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/projects/${data.id}/lots/${lotId}/geo`, { method: "POST", body: fd });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        setLots((cur) => cur.map((l) => (l.id === lotId ? { ...l, geoName: d.geoOriginalName ?? file.name } : l)));
        if (lotGeoRef.current) lotGeoRef.current.value = "";
      }
    } finally {
      setLotGeoBusy(false);
    }
  }

  async function deleteLotGeo(lotId: number) {
    const res = await fetch(`/api/projects/${data.id}/lots/${lotId}/geo`, { method: "DELETE" });
    if (res.ok) setLots((cur) => cur.map((l) => (l.id === lotId ? { ...l, geoName: null } : l)));
  }

  async function deleteLot(lotId: number) {
    if (!confirm(t("proj.lotDeleteConfirm"))) return;
    const prev = lots;
    setLots((cur) => cur.filter((l) => l.id !== lotId));
    const res = await fetch(`/api/projects/${data.id}/lots/${lotId}`, { method: "DELETE" });
    if (!res.ok) setLots(prev);
    else if (prev.length === 1) router.refresh();
  }

  const countBy = (s: string) => lots.filter((l) => l.auctionStatus === s).length;

  return (
    <>
      {/* Asosiy ma'lumotlar */}
      <Card>
        <CardHeader title={t("detail.basic")} />
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          <Row label={t("col.region")} value={tv(data.region) || "—"} />
          <Row label={t("col.district")} value={tv(data.district) || "—"} />
          <Row label={t("proj.name")} value={data.name} />
          <Row label={t("proj.area")} value={fa(data.area)} />
          <Row
            label={t("proj.masterPlan")}
            value={
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="max-w-[220px]">
                    <Select value={masterPlan} onChange={(e) => changeMasterPlan(e.target.value)} disabled={savingMp || mpLocked}>
                      {MASTER_PLAN_STATUSES.map((s) => (
                        <option key={s} value={s}>{tv(s)}</option>
                      ))}
                    </Select>
                  </div>
                  {savingMp ? <span className="text-xs text-slate-400">{t("common.loading")}</span> : null}
                </div>
                {mpLocked ? <p className="text-xs text-amber-600 dark:text-amber-400">🔒 {t("proj.masterPlanLocked")}</p> : null}
              </div>
            }
          />
        </dl>
      </Card>

      {/* Loyiha ma'lumotlari (to'ldiriladigan) */}
      <Card>
        <CardHeader
          title={t("proj.infoSection")}
          actions={
            <div className="flex items-center gap-2">
              {infoSaved ? <span className="text-xs text-green-600 dark:text-green-400">✓ {t("settings.saved")}</span> : null}
              <Button size="sm" onClick={saveInfo} disabled={savingInfo}>
                {savingInfo ? t("common.saving") : t("common.save")}
              </Button>
            </div>
          }
        />
        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={fieldLabel}>{t("proj.description")}</label>
            <Textarea rows={3} value={form.description} onChange={(e) => setF("description", e.target.value)} />
          </div>
          <div>
            <label className={fieldLabel}>{t("proj.tourismType")}</label>
            <Select value={form.tourismType} onChange={(e) => setF("tourismType", e.target.value)}>
              <option value="">—</option>
              {TOURISM_TYPES.map((s) => (<option key={s} value={s}>{tv(s)}</option>))}
            </Select>
          </div>
          <div>
            <label className={fieldLabel}>{t("proj.projectStatus")}</label>
            <Select value={form.projectStatus} onChange={(e) => setF("projectStatus", e.target.value)}>
              <option value="">—</option>
              {PROJECT_STATUSES.map((s) => (<option key={s} value={s}>{tv(s)}</option>))}
            </Select>
          </div>
          <div className="sm:col-span-2">
            <label className={fieldLabel}>{t("proj.address")}</label>
            <Input value={form.address} onChange={(e) => setF("address", e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className={fieldLabel}>{t("proj.cadastre")}</label>
            {cadNumbers.length > 0 ? (
              <div className="mb-2 flex flex-wrap gap-2">
                {cadNumbers.map((n) => (
                  <span key={n} className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-2.5 py-1 text-xs font-medium text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
                    {n}
                    <button type="button" onClick={() => removeCad(n)} className="text-brand-500 hover:text-red-600" aria-label="remove">✕</button>
                  </span>
                ))}
              </div>
            ) : null}
            <div className="flex gap-2">
              <Input
                value={cadInput}
                placeholder="12:34:0567890:0012"
                onChange={(e) => setCadInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCad();
                  }
                }}
              />
              <Button type="button" size="sm" variant="secondary" onClick={addCad}>
                + {t("common.add")}
              </Button>
            </div>
          </div>
          <div>
            <label className={fieldLabel}>{t("proj.investment")}</label>
            <Input value={form.investment} inputMode="decimal" onChange={(e) => setF("investment", e.target.value)} />
          </div>
          <div>
            <label className={fieldLabel}>{t("proj.jobs")}</label>
            <Input value={form.jobs} inputMode="numeric" onChange={(e) => setF("jobs", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={fieldLabel}>{t("proj.startDate")}</label>
              <Input type="date" value={form.startDate} onChange={(e) => setF("startDate", e.target.value)} />
            </div>
            <div>
              <label className={fieldLabel}>{t("proj.endDate")}</label>
              <Input type="date" value={form.endDate} onChange={(e) => setF("endDate", e.target.value)} />
            </div>
          </div>
        </div>
      </Card>

      {/* Master reja hujjatlari — faqat master reja "Ishlab chiqilgan" bo'lsa */}
      {masterPlan === MASTER_PLAN_DONE ? (
        <FileSection
          landPlotId={data.id}
          docType="MASTER_PLAN"
          title={t("proj.masterPlanDocs")}
          accept="*"
          isImage={false}
          initial={data.masterPlanDocs}
        />
      ) : null}

      {/* Ilova hujjatlari */}
      <FileSection
        landPlotId={data.id}
        docType="CADASTRE"
        title={t("proj.cadastreDocs")}
        accept="*"
        isImage={false}
        initial={data.cadastreDocs}
      />

      {/* Rasmlar */}
      <FileSection
        landPlotId={data.id}
        docType="IMAGE"
        title={t("proj.images")}
        accept=".jpg,.jpeg,.png,.webp,.gif"
        isImage={true}
        initial={data.images}
      />

      {/* Geofayl (SHP / KMZ) */}
      <Card>
        <CardHeader title={t("geo.section")} />
        <div className="space-y-3 p-4">
          {geo.name ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/50">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">📍 {geo.name}</div>
                {geo.size ? <div className="text-xs text-slate-500">{formatFileSize(geo.size)}</div> : null}
              </div>
              <div className="flex items-center gap-2">
                <a href={`/api/projects/${data.id}/geo`} className="text-xs font-medium text-brand-700 hover:underline dark:text-brand-300">
                  {t("common.download")}
                </a>
                <button onClick={deleteGeo} className="text-xs font-medium text-red-600 hover:underline dark:text-red-400">
                  {t("common.delete")}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">{t("geo.none")}</p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={geoInputRef}
              type="file"
              accept={ALLOWED_GEO_EXTENSIONS.join(",")}
              className="text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-brand-600 file:px-3 file:py-1.5 file:text-white hover:file:bg-brand-700 dark:text-slate-300"
            />
            <Button size="sm" onClick={uploadGeo} disabled={geoUploading}>
              {geoUploading ? t("common.saving") : t("geo.upload")}
            </Button>
          </div>
          <p className="text-xs text-slate-400">{t("geo.hint")}</p>
          {geoErr ? <p className="text-sm text-red-600 dark:text-red-400">{geoErr}</p> : null}
        </div>
      </Card>

      {/* Lotlar / auksion */}
      <Card className={lotsEnabled ? "" : "opacity-60"}>
        <CardHeader
          title={t("proj.lotsSection")}
          actions={<Badge color={lotsEnabled ? "green" : "slate"}>{t("proj.lots")}: {lots.length}</Badge>}
        />
        {!lotsEnabled ? (
          <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">🔒 {t("proj.lotsLocked")}</div>
        ) : (
          <div className="space-y-4 p-4">
            <div className="grid grid-cols-3 gap-3">
              {AUCTION_STATUSES.map((s) => (
                <div key={s} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center dark:border-slate-700 dark:bg-slate-800/50">
                  <div className="text-lg font-bold text-slate-800 dark:text-white">{countBy(s)}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{tv(s)}</div>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-100 text-left text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <th className="px-3 py-2">№</th>
                    <th className="px-3 py-2">{t("proj.lotNumber")}</th>
                    <th className="px-3 py-2 text-right">{t("col.area")}</th>
                    <th className="px-3 py-2">{t("proj.auction")}</th>
                    <th className="px-3 py-2">{t("lot.winner")}</th>
                    <th className="px-3 py-2 text-right">{t("lot.startPrice")}</th>
                    <th className="px-3 py-2">{t("lot.contract")}</th>
                    <th className="px-3 py-2 text-right">{t("col.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {lots.length === 0 ? (
                    <tr><td colSpan={8} className="px-3 py-6 text-center text-slate-400">{t("proj.noLots")}</td></tr>
                  ) : (
                    lots.map((l, i) => (
                      <Fragment key={l.id}>
                        <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <td className="px-3 py-2 text-slate-400">{i + 1}</td>
                          <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-100">{l.number || "—"}</td>
                          <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-200">{fa(l.area)}</td>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-2">
                              <Badge color={auctionBadge(auctionKind(l.auctionStatus))}>{tv(l.auctionStatus)}</Badge>
                              <Select className="max-w-[150px] py-1 text-xs" value={l.auctionStatus} onChange={(e) => updateLotStatus(l.id, e.target.value)}>
                                {AUCTION_STATUSES.map((s) => (<option key={s} value={s}>{tv(s)}</option>))}
                              </Select>
                            </div>
                          </td>
                          <td className="px-3 py-2 text-slate-700 dark:text-slate-200">{l.winner || "—"}</td>
                          <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-200">{l.startPrice != null ? l.startPrice.toLocaleString("ru-RU") : "—"}</td>
                          <td className="px-3 py-2 text-slate-700 dark:text-slate-200">{l.contractNumber || "—"}</td>
                          <td className="px-3 py-2 text-right whitespace-nowrap">
                            {l.auctionUrl ? (
                              <a
                                href={l.auctionUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="mr-3 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                              >
                                🔗 {t("lot.auctionView")}
                              </a>
                            ) : null}
                            <button onClick={() => (editId === l.id ? setEditId(null) : startEdit(l))} className="text-xs font-medium text-brand-700 hover:underline dark:text-brand-300">
                              {editId === l.id ? t("common.cancel") : t("common.edit")}
                            </button>
                            <button onClick={() => deleteLot(l.id)} className="ml-3 text-xs font-medium text-red-600 hover:underline dark:text-red-400">
                              {t("common.delete")}
                            </button>
                          </td>
                        </tr>
                        {editId === l.id ? (
                          <tr className="bg-slate-50 dark:bg-slate-800/40">
                            <td colSpan={8} className="px-3 py-3">
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                <div>
                                  <label className={fieldLabel}>{t("lot.winner")}</label>
                                  <Input value={edit.winner} onChange={(e) => setEdit((s) => ({ ...s, winner: e.target.value }))} />
                                </div>
                                <div>
                                  <label className={fieldLabel}>{t("lot.auctionDate")}</label>
                                  <Input type="date" value={edit.auctionDate} onChange={(e) => setEdit((s) => ({ ...s, auctionDate: e.target.value }))} />
                                </div>
                                <div>
                                  <label className={fieldLabel}>{t("lot.startPrice")}</label>
                                  <Input value={edit.startPrice} inputMode="decimal" onChange={(e) => setEdit((s) => ({ ...s, startPrice: e.target.value }))} />
                                </div>
                                <div>
                                  <label className={fieldLabel}>{t("lot.soldPrice")}</label>
                                  <Input value={edit.soldPrice} inputMode="decimal" onChange={(e) => setEdit((s) => ({ ...s, soldPrice: e.target.value }))} />
                                </div>
                                <div>
                                  <label className={fieldLabel}>{t("lot.contractNumber")}</label>
                                  <Input value={edit.contractNumber} onChange={(e) => setEdit((s) => ({ ...s, contractNumber: e.target.value }))} />
                                </div>
                                <div>
                                  <label className={fieldLabel}>{t("lot.contractDate")}</label>
                                  <Input type="date" value={edit.contractDate} onChange={(e) => setEdit((s) => ({ ...s, contractDate: e.target.value }))} />
                                </div>
                                <div className="sm:col-span-2 lg:col-span-2">
                                  <label className={fieldLabel}>{t("lot.auctionUrl")}</label>
                                  <Input value={edit.auctionUrl} placeholder="https://e-auksion.uz/..." onChange={(e) => setEdit((s) => ({ ...s, auctionUrl: e.target.value }))} />
                                </div>
                                <div className="flex items-end">
                                  <Button size="sm" onClick={() => saveEdit(l.id)}>{t("common.save")}</Button>
                                </div>
                              </div>
                              {/* Lot geofayli */}
                              <div className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                                <label className={fieldLabel}>{t("lot.geo")}</label>
                                {l.geoName ? (
                                  <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
                                    <a href={`/api/projects/${data.id}/lots/${l.id}/geo`} className="font-medium text-brand-700 hover:underline dark:text-brand-300">📍 {l.geoName}</a>
                                    <button onClick={() => deleteLotGeo(l.id)} className="text-xs text-red-600 hover:underline dark:text-red-400">{t("common.delete")}</button>
                                  </div>
                                ) : null}
                                <div className="flex flex-wrap items-center gap-2">
                                  <input ref={editId === l.id ? lotGeoRef : undefined} type="file" accept={ALLOWED_GEO_EXTENSIONS.join(",")} className="text-xs text-slate-600 file:mr-2 file:rounded file:border-0 file:bg-brand-600 file:px-2 file:py-1 file:text-white dark:text-slate-300" />
                                  <Button size="sm" onClick={() => uploadLotGeo(l.id)} disabled={lotGeoBusy}>{lotGeoBusy ? t("common.saving") : t("geo.upload")}</Button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        ) : null}
                      </Fragment>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Yangi lot qo'shish */}
            <form onSubmit={addLot} className="space-y-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/40">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">+ {t("proj.lotAdd")}</div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                <div>
                  <label className={fieldLabel}>{t("proj.lotNumber")}</label>
                  <Input value={nl.number} onChange={(e) => setNlF("number", e.target.value)} placeholder="1-lot" />
                </div>
                <div>
                  <label className={fieldLabel}>{t("col.area")}</label>
                  <Input value={nl.area} inputMode="decimal" onChange={(e) => setNlF("area", e.target.value)} placeholder="0" />
                </div>
                <div>
                  <label className={fieldLabel}>{t("proj.auction")}</label>
                  <Select value={nl.status} onChange={(e) => setNlF("status", e.target.value)}>
                    {AUCTION_STATUSES.map((s) => (<option key={s} value={s}>{tv(s)}</option>))}
                  </Select>
                </div>
                <div>
                  <label className={fieldLabel}>{t("lot.winner")}</label>
                  <Input value={nl.winner} onChange={(e) => setNlF("winner", e.target.value)} />
                </div>
                <div>
                  <label className={fieldLabel}>{t("lot.auctionDate")}</label>
                  <Input type="date" value={nl.auctionDate} onChange={(e) => setNlF("auctionDate", e.target.value)} />
                </div>
                <div>
                  <label className={fieldLabel}>{t("lot.startPrice")}</label>
                  <Input value={nl.startPrice} inputMode="decimal" onChange={(e) => setNlF("startPrice", e.target.value)} />
                </div>
                <div>
                  <label className={fieldLabel}>{t("lot.soldPrice")}</label>
                  <Input value={nl.soldPrice} inputMode="decimal" onChange={(e) => setNlF("soldPrice", e.target.value)} />
                </div>
                <div>
                  <label className={fieldLabel}>{t("lot.contractNumber")}</label>
                  <Input value={nl.contractNumber} onChange={(e) => setNlF("contractNumber", e.target.value)} />
                </div>
                <div>
                  <label className={fieldLabel}>{t("lot.contractDate")}</label>
                  <Input type="date" value={nl.contractDate} onChange={(e) => setNlF("contractDate", e.target.value)} />
                </div>
              </div>
              <div>
                <label className={fieldLabel}>{t("lot.auctionUrl")}</label>
                <Input value={nl.auctionUrl} placeholder="https://e-auksion.uz/..." onChange={(e) => setNlF("auctionUrl", e.target.value)} />
              </div>
              <div>
                <label className={fieldLabel}>{t("lot.geo")}</label>
                <input
                  ref={addGeoRef}
                  type="file"
                  accept={ALLOWED_GEO_EXTENSIONS.join(",")}
                  className="text-xs text-slate-600 file:mr-2 file:rounded file:border-0 file:bg-brand-600 file:px-2 file:py-1 file:text-white dark:text-slate-300"
                />
              </div>
              <Button type="submit" disabled={adding}>{adding ? t("common.saving") : `+ ${t("proj.lotAdd")}`}</Button>
            </form>
          </div>
        )}
      </Card>
    </>
  );
}
