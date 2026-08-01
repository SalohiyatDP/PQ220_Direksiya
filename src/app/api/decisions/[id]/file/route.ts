import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import { prisma } from "@/lib/prisma";
import { requireUser, isResponse } from "@/lib/current-user";
import { getFilePath } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Qaror faylini ko'rish (?view=1) yoki yuklab olish
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser();
  if (isResponse(auth)) return auth;

  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0)
    return NextResponse.json({ error: "Noto'g'ri ID" }, { status: 400 });

  const decision = await prisma.decision.findUnique({ where: { id: n } });
  if (!decision || !decision.fileName)
    return NextResponse.json({ error: "Fayl topilmadi" }, { status: 404 });

  let data: Buffer;
  try {
    data = await fs.readFile(getFilePath(decision.fileName));
  } catch {
    return NextResponse.json(
      { error: "Fayl diskda topilmadi" },
      { status: 404 }
    );
  }

  const { searchParams } = new URL(req.url);
  const view = searchParams.get("view") === "1";
  const disposition = view ? "inline" : "attachment";
  const name = decision.originalName || decision.fileName;
  const asciiName = name.replace(/[^\x20-\x7e]/g, "_");

  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": decision.mimeType || "application/octet-stream",
      "Content-Disposition": `${disposition}; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(
        name
      )}`,
      "Content-Length": String(data.length),
    },
  });
}
