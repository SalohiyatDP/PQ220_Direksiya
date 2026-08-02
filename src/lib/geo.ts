// Geofayllarni (KML / KMZ / SHP-zip) GeoJSON qatoriga aylantiruvchi server yordamchisi.
// Faqat Node muhitida ishlatiladi (route handlerlarda runtime="nodejs").
import JSZip from "jszip";
import { kml } from "@tmcw/togeojson";
import { DOMParser } from "@xmldom/xmldom";

// KML matnini GeoJSON obyektiga aylantirish
function kmlTextToGeoJson(text: string): unknown {
  const doc = new DOMParser().parseFromString(text, "text/xml");
  // @tmcw/togeojson DOM Document kutadi
  return kml(doc as unknown as Document);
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
      const gj = kmlTextToGeoJson(buffer.toString("utf-8"));
      return gj ? JSON.stringify(gj) : null;
    }

    if (e === ".kmz") {
      const zip = await JSZip.loadAsync(buffer);
      const entry = Object.values(zip.files).find((f) =>
        f.name.toLowerCase().endsWith(".kml")
      );
      if (!entry) return null;
      const text = await entry.async("text");
      const gj = kmlTextToGeoJson(text);
      return gj ? JSON.stringify(gj) : null;
    }

    if (e === ".zip") {
      // Shapefile arxivi — shpjs Buffer/ArrayBuffer qabul qiladi
      const shp = (await import("shpjs")).default as (
        b: Buffer | ArrayBuffer
      ) => Promise<unknown>;
      const gj = await shp(buffer);
      return gj ? JSON.stringify(gj) : null;
    }

    return null;
  } catch {
    return null;
  }
}
