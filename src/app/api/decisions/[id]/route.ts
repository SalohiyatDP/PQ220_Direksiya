import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { requireUser, requireAdmin, isResponse } from "@/lib/current-user";
import { ensureUploadDir, getFilePath } from "@/lib/storage";
import {
  ALLOWED_MIME_TYPES,
  ALLOWED_EXTENSIONS,
  MAX_UPLOAD_SIZE,
} from "@/lib/constants";
import { decisionMetaSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getId(params: Promise<{ id: string }>): Promise<number | null> {
  const { id } = await params;
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser();
  if (isResponse(auth)) return auth;
  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const decision = await prisma.decision.findUnique({ where: { id } });
  if (!decision)
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  return NextResponse.json(decision);
}

// Tahrirlash (faqat admin). Yangi fayl yuklansa - eskisi almashtiriladi.
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;
  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const existing = await prisma.decision.findUnique({ where: { id } });
  if (!existing)
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });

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

  const data: Record<string, unknown> = {
    type: meta.data.type,
    number: meta.data.number,
    note: meta.data.note,
  };

  let dateVal: Date | null = null;
  if (meta.data.date) {
    const d = new Date(meta.data.date);
    if (!isNaN(d.getTime())) dateVal = d;
  }
  data.date = dateVal;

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
    // Eski faylni o'chirish
    if (existing.fileName) {
      try {
        await fs.unlink(getFilePath(existing.fileName));
      } catch {
        // e'tiborsiz
      }
    }
    data.fileName = fileName;
    data.originalName = file.name;
    data.mimeType = file.type || "application/octet-stream";
    data.size = file.size;
  }

  const decision = await prisma.decision.update({ where: { id }, data });
  return NextResponse.json(decision);
}

// O'chirish (faqat admin). Uchastkalardagi bog'lanish avtomatik null bo'ladi.
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;
  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const existing = await prisma.decision.findUnique({ where: { id } });
  if (!existing)
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });

  if (existing.fileName) {
    try {
      await fs.unlink(getFilePath(existing.fileName));
    } catch {
      // e'tiborsiz
    }
  }

  await prisma.decision.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
