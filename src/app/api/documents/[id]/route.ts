import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import { prisma } from "@/lib/prisma";
import { requireUser, requireAdmin, isResponse } from "@/lib/current-user";
import { getFilePath } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getId(params: Promise<{ id: string }>): Promise<number | null> {
  const { id } = await params;
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// Hujjatni yuklab olish
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const doc = await prisma.document.findUnique({ where: { id } });
  if (!doc)
    return NextResponse.json({ error: "Hujjat topilmadi" }, { status: 404 });

  // Rasm va kadastr hujjatlari ommaviy statistikada ko'rsatiladi — ular
  // loginsiz ochiladi. Qolgan hujjatlar (qarorlar va h.k.) faqat kirgan
  // foydalanuvchilarga.
  const isPublicType = doc.docType === "IMAGE" || doc.docType === "CADASTRE";
  if (!isPublicType) {
    const auth = await requireUser();
    if (isResponse(auth)) return auth;
  }

  let data: Buffer;
  try {
    data = await fs.readFile(getFilePath(doc.fileName));
  } catch {
    return NextResponse.json(
      { error: "Fayl diskda topilmadi" },
      { status: 404 }
    );
  }

  const { searchParams } = new URL(_req.url);
  const view = searchParams.get("view") === "1";
  const disposition = view ? "inline" : "attachment";

  const asciiName = doc.originalName.replace(/[^\x20-\x7e]/g, "_");
  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": doc.mimeType || "application/octet-stream",
      "Content-Disposition": `${disposition}; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(
        doc.originalName
      )}`,
      "Content-Length": String(data.length),
    },
  });
}

// Hujjatni o'chirish (faqat admin)
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (isResponse(auth)) return auth;

  const id = await getId(params);
  if (!id) return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const doc = await prisma.document.findUnique({ where: { id } });
  if (!doc)
    return NextResponse.json({ error: "Hujjat topilmadi" }, { status: 404 });

  // Avval diskdan o'chiramiz (bo'lmasa ham davom etamiz)
  try {
    await fs.unlink(getFilePath(doc.fileName));
  } catch {
    // fayl allaqachon yo'q bo'lishi mumkin
  }

  await prisma.document.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
