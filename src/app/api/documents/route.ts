import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { requireAdmin, isResponse } from "@/lib/current-user";
import { ensureUploadDir } from "@/lib/storage";
import {
  ALLOWED_MIME_TYPES,
  ALLOWED_EXTENSIONS,
  MAX_UPLOAD_SIZE,
} from "@/lib/constants";
import { documentMetaSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Hujjat yuklash (faqat admin)
export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Fayl ma'lumotlarini o'qib bo'lmadi" },
      { status: 400 }
    );
  }

  const file = form.get("file");
  const landPlotId = Number(form.get("landPlotId"));

  if (!Number.isInteger(landPlotId) || landPlotId <= 0) {
    return NextResponse.json(
      { error: "Yer uchastkasi ko'rsatilmagan" },
      { status: 400 }
    );
  }

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Fayl tanlanmagan" }, { status: 400 });
  }

  if (file.size > MAX_UPLOAD_SIZE) {
    return NextResponse.json(
      { error: "Fayl hajmi 20 MB dan oshmasligi kerak" },
      { status: 400 }
    );
  }

  const originalName = file.name;
  const ext = path.extname(originalName).toLowerCase();
  const mimeOk = Object.keys(ALLOWED_MIME_TYPES).includes(file.type);
  const extOk = ALLOWED_EXTENSIONS.includes(ext);
  if (!mimeOk && !extOk) {
    return NextResponse.json(
      { error: "Faqat PDF, Excel yoki Word fayllarga ruxsat berilgan" },
      { status: 400 }
    );
  }

  const meta = documentMetaSchema.safeParse({
    docType: form.get("docType") || "OTHER",
    title: form.get("title"),
    number: form.get("number"),
    date: form.get("date"),
  });
  if (!meta.success) {
    return NextResponse.json(
      { error: meta.error.issues[0]?.message || "Ma'lumotlar noto'g'ri" },
      { status: 400 }
    );
  }

  // Yer uchastkasi mavjudligini tekshirish
  const plot = await prisma.landPlot.findUnique({ where: { id: landPlotId } });
  if (!plot) {
    return NextResponse.json(
      { error: "Yer uchastkasi topilmadi" },
      { status: 404 }
    );
  }

  // Faylni diskka yozish
  const dir = await ensureUploadDir();
  const finalExt = ext || ALLOWED_MIME_TYPES[file.type] || "";
  const fileName = `${Date.now()}-${randomUUID()}${finalExt}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(dir, fileName), buffer);

  // Sanani xavfsiz o'girish
  let dateVal: Date | null = null;
  if (meta.data.date) {
    const d = new Date(meta.data.date);
    if (!isNaN(d.getTime())) dateVal = d;
  }

  const doc = await prisma.document.create({
    data: {
      landPlotId,
      docType: meta.data.docType,
      title: meta.data.title,
      number: meta.data.number,
      date: dateVal,
      fileName,
      originalName,
      mimeType: file.type || "application/octet-stream",
      size: file.size,
    },
  });

  return NextResponse.json(doc, { status: 201 });
}
