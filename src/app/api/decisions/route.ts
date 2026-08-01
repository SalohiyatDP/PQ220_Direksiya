import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { requireUser, requireAdmin, isResponse } from "@/lib/current-user";
import { ensureUploadDir } from "@/lib/storage";
import {
  ALLOWED_MIME_TYPES,
  ALLOWED_EXTENSIONS,
  MAX_UPLOAD_SIZE,
} from "@/lib/constants";
import { decisionMetaSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Qarorlar ro'yxati (ixtiyoriy tur filtri bilan)
export async function GET(req: Request) {
  const auth = await requireUser();
  if (isResponse(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type")?.trim();

  const where: Record<string, unknown> = {};
  if (type) where.type = type;

  const decisions = await prisma.decision.findMany({
    where,
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    include: {
      _count: {
        select: {
          reservePlots: true,
          allocationPlots: true,
          categoryChangePlots: true,
          alloc543Plots: true,
        },
      },
    },
  });

  return NextResponse.json(decisions);
}

// Yangi qaror qo'shish (faqat admin). Fayl ixtiyoriy (multipart/form-data).
export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Ma'lumotlarni o'qib bo'lmadi" },
      { status: 400 }
    );
  }

  const meta = decisionMetaSchema.safeParse({
    type: form.get("type"),
    number: form.get("number"),
    date: form.get("date"),
    note: form.get("note"),
  });
  if (!meta.success) {
    return NextResponse.json(
      { error: meta.error.issues[0]?.message || "Ma'lumotlar noto'g'ri" },
      { status: 400 }
    );
  }

  let fileData: {
    fileName: string;
    originalName: string;
    mimeType: string;
    size: number;
  } | null = null;

  const file = form.get("file");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_UPLOAD_SIZE) {
      return NextResponse.json(
        { error: "Fayl hajmi 20 MB dan oshmasligi kerak" },
        { status: 400 }
      );
    }
    const ext = path.extname(file.name).toLowerCase();
    const mimeOk = Object.keys(ALLOWED_MIME_TYPES).includes(file.type);
    const extOk = ALLOWED_EXTENSIONS.includes(ext);
    if (!mimeOk && !extOk) {
      return NextResponse.json(
        { error: "Faqat PDF, Excel yoki Word fayllarga ruxsat berilgan" },
        { status: 400 }
      );
    }
    const dir = await ensureUploadDir();
    const finalExt = ext || ALLOWED_MIME_TYPES[file.type] || "";
    const fileName = `${Date.now()}-${randomUUID()}${finalExt}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(dir, fileName), buffer);
    fileData = {
      fileName,
      originalName: file.name,
      mimeType: file.type || "application/octet-stream",
      size: file.size,
    };
  }

  let dateVal: Date | null = null;
  if (meta.data.date) {
    const d = new Date(meta.data.date);
    if (!isNaN(d.getTime())) dateVal = d;
  }

  const decision = await prisma.decision.create({
    data: {
      type: meta.data.type,
      number: meta.data.number,
      date: dateVal,
      note: meta.data.note,
      ...(fileData ?? {}),
    },
  });

  return NextResponse.json(decision, { status: 201 });
}
