import { NextResponse } from "next/server";
import path from "path";
import { promises as fs } from "fs";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { requireUser, requireAdmin, isResponse } from "@/lib/current-user";
import { ensureUploadDir, getFilePath } from "@/lib/storage";
import { parseGeoToGeoJson } from "@/lib/geo";
import {
  ALLOWED_GEO_EXTENSIONS,
  ALLOWED_GEO_MIME,
  MAX_GEO_SIZE,
} from "@/lib/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getId(params: Promise<{ id: string }>): Promise<number | null> {
  const { id } = await params;
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// Geofaylni ko'rish/yuklab olish
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser();
  if (isResponse(auth)) return auth;
  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const plot = await prisma.landPlot.findUnique({
    where: { id },
    select: { geoFileName: true, geoOriginalName: true, geoMimeType: true },
  });
  if (!plot?.geoFileName) {
    return NextResponse.json({ error: "Geofayl topilmadi" }, { status: 404 });
  }

  let data: Buffer;
  try {
    data = await fs.readFile(getFilePath(plot.geoFileName));
  } catch {
    return NextResponse.json({ error: "Fayl diskda topilmadi" }, { status: 404 });
  }

  const original = plot.geoOriginalName || plot.geoFileName;
  const asciiName = original.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");
  const url = new URL(req.url);
  const disposition = url.searchParams.get("view") ? "inline" : "attachment";

  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": plot.geoMimeType || "application/octet-stream",
      "Content-Length": String(data.length),
      "Content-Disposition": `${disposition}; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(
        original
      )}`,
    },
  });
}

// Geofayl yuklash (SHP arxivi / KMZ / KML) — faqat ADMIN
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;
  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const plot = await prisma.landPlot.findUnique({
    where: { id },
    select: { id: true, geoFileName: true },
  });
  if (!plot) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Fayl yuborilmadi" }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Fayl tanlanmadi" }, { status: 400 });
  }
  if (file.size > MAX_GEO_SIZE) {
    return NextResponse.json(
      { error: "Fayl hajmi 50 MB dan oshmasligi kerak" },
      { status: 400 }
    );
  }

  const ext = path.extname(file.name).toLowerCase();
  const mimeOk = !!ALLOWED_GEO_MIME[file.type];
  const extOk = ALLOWED_GEO_EXTENSIONS.includes(ext);
  if (!mimeOk && !extOk) {
    return NextResponse.json(
      { error: "Faqat SHP arxivi (.zip), .kmz yoki .kml qabul qilinadi" },
      { status: 400 }
    );
  }

  const dir = await ensureUploadDir();
  const finalExt = ext || ALLOWED_GEO_MIME[file.type] || "";
  const fileName = `geo-${Date.now()}-${randomUUID()}${finalExt}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(dir, fileName), buffer);

  // GeoJSON'ga aylantirishga urinamiz (xaritada ko'rsatish uchun)
  const geoJson = await parseGeoToGeoJson(buffer, finalExt);

  // Eski faylni o'chiramiz
  if (plot.geoFileName) {
    await fs.unlink(getFilePath(plot.geoFileName)).catch(() => {});
  }

  const updated = await prisma.landPlot.update({
    where: { id },
    data: {
      geoFileName: fileName,
      geoOriginalName: file.name,
      geoMimeType: file.type || "application/octet-stream",
      geoSize: file.size,
      geoJson,
    },
    select: {
      geoOriginalName: true,
      geoMimeType: true,
      geoSize: true,
    },
  });
  return NextResponse.json({ ...updated, hasGeoJson: !!geoJson }, { status: 201 });
}

// Geofaylni o'chirish — faqat ADMIN
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;
  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const plot = await prisma.landPlot.findUnique({
    where: { id },
    select: { geoFileName: true },
  });
  if (plot?.geoFileName) {
    await fs.unlink(getFilePath(plot.geoFileName)).catch(() => {});
  }

  await prisma.landPlot.update({
    where: { id },
    data: {
      geoFileName: null,
      geoOriginalName: null,
      geoMimeType: null,
      geoSize: null,
      geoJson: null,
    },
  });
  return NextResponse.json({ ok: true });
}
