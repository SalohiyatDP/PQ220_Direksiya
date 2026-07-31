import path from "path";
import { promises as fs } from "fs";

// Yuklangan hujjatlar saqlanadigan papka (data_base/uploads)
export function getUploadDir(): string {
  const dir = process.env.UPLOAD_DIR || "./data_base/uploads";
  return path.isAbsolute(dir) ? dir : path.join(process.cwd(), dir);
}

export async function ensureUploadDir(): Promise<string> {
  const dir = getUploadDir();
  await fs.mkdir(dir, { recursive: true });
  return dir;
}

export function getFilePath(fileName: string): string {
  // Xavfsizlik: faqat fayl nomini qoldiramiz (papka o'tishlarini oldini olish)
  const safe = path.basename(fileName);
  return path.join(getUploadDir(), safe);
}
