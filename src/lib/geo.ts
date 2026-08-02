// Geofayllarni (KML / KMZ / SHP-zip) GeoJSON qatoriga aylantiruvchi server yordamchisi.
// Faqat Node muhitida ishlatiladi (route handlerlar / server komponentlar, runtime="nodejs").
import { promises as fs } from "fs";
import path from "path";
import JSZip from "jszip";
import { kml } from "@tmcw/togeojson";
import { DOMParser } from "@xmldom/xmldom";
import { getFilePath } from "./storage";

// KML matnini GeoJSON obyektiga aylantirish
function kmlTextToGeoJson(text: string): unknown {
  const doc = new DOMParser().parseFromString(text, "text/xml");
  // @tmcw/togeojson DOM Document kutadi
  return kml(doc as unknown as Document);
}

// Bo'sh (feature'siz) GeoJSON — null deb hisoblanadi
function nonEmpty(gj: unknown): string | null {
  if (!gj) return null;
  try {
    // FeatureCollection yoki massiv bo'lishi mumkin
    const arr = Array.isArray(gj) ? gj : [gj];
    const hasFeature = arr.some((g) => {
      const o = g as { features?: unknown[]; type?: string };
      if (o?.features) return o.features.length > 0;
      return !!o?.type;
    });
    return hasFeature ? JSON.stringify(gj) : null;
  } catch {
    return JSON.stringify(gj);
  }
}

/**
 * Yuklangan geofayl baytlaridan GeoJSON qatorini qaytaradi.
 * Muvaffaqiyatsiz bo'lsa null (fayl baribir saqlanadi, faqat xarita ko'rsatilmaydi).
 */
export async function parseGeoToGeoJson(
  buffer: Buffer,
  ext: string
): Promise<string | null> {
  const e = ext.toLowerCase();
  try {
    if (e === ".kml") {
      return nonEmpty(kmlTextToGeoJson(buffer.toString("utf-8")));
    }

    if (e === ".kmz") {
      const zip = await JSZip.loadAsync(buffer);
      const entry = Object.values(zip.files).find((f) =>
        f.name.toLowerCase().endsWith(".kml")
      );
      if (!entry) return null;
      const text = await entry.async("text");
      return nonEmpty(kmlTextToGeoJson(text));
    }

    if (e === ".zip") {
      // Shapefile arxivi. shpjs CJS bo'lgani uchun default/namespace ikkalasini tekshiramiz.
      const mod = (await import("shpjs")) as unknown as {
        default?: (b: ArrayBuffer) => Promise<unknown>;
      };
      const shp = (mod.default ?? (mod as unknown)) as (
        b: ArrayBuffer
      ) => Promise<unknown>;
      // shpjs ArrayBuffer kutadi
      const ab = buffer.buffer.slice(
        buffer.byteOffset,
        buffer.byteOffset + buffer.byteLength
      );
      const gj = await shp(ab as ArrayBuffer);
      return nonEmpty(gj);
    }

    return null;
  } catch (err) {
    console.error("[geo] parse error:", (err as Error)?.message || err);
    return null;
  }
}

/**
 * Saqlangan GeoJSON bo'lsa uni qaytaradi; bo'lmasa diskdagi geofayldan
 * qayta o'qib parse qiladi (eski yuklamalar uchun o'z-o'zini tuzatadi).
 */
export async function resolveGeoJson(
  stored: string | null,
  fileName: string | null
): Promise<string | null> {
  if (stored) return stored;
  if (!fileName) return null;
  try {
    const buf = await fs.readFile(getFilePath(fileName));
    return await parseGeoToGeoJson(buf, path.extname(fileName));
  } catch {
    return null;
  }
}
