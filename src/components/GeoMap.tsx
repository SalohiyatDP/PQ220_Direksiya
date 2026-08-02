"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { useLang } from "@/components/Providers";

/* eslint-disable @typescript-eslint/no-explicit-any */

export interface GeoFeature {
  geojson: string;
  color: string;
  label: string;
}

export function GeoMap({
  features,
  height = 420,
}: {
  features: GeoFeature[];
  height?: number;
}) {
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [empty, setEmpty] = useState(false);

  useEffect(() => {
    if (features.length === 0) {
      setEmpty(true);
      return;
    }
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current) return;

      // Avvalgi xaritani tozalaymiz (strict mode / qayta render)
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const map = L.map(ref.current, { scrollWheelZoom: true });
      mapRef.current = map;

      const google = (lyrs: string) =>
        L.tileLayer(`https://{s}.google.com/vt/lyrs=${lyrs}&x={x}&y={y}&z={z}`, {
          subdomains: ["mt0", "mt1", "mt2", "mt3"],
          maxZoom: 21,
          attribution: "&copy; Google",
        });
      const hybrid = google("y");
      const baseLayers: Record<string, any> = {
        "Google (gibrid)": hybrid,
        "Google (sputnik)": google("s"),
        "Google (ko'cha)": google("m"),
        OpenStreetMap: L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: "&copy; OpenStreetMap",
        }),
      };
      hybrid.addTo(map);
      L.control.layers(baseLayers).addTo(map);

      const group = L.featureGroup().addTo(map);
      for (const f of features) {
        let gj: any;
        try {
          gj = JSON.parse(f.geojson);
        } catch {
          continue;
        }
        const parts = Array.isArray(gj) ? gj : [gj];
        for (const part of parts) {
          try {
            const layer = L.geoJSON(part, {
              style: {
                color: f.color,
                weight: 2,
                fillColor: f.color,
                fillOpacity: 0.25,
              },
              pointToLayer: (_pt: any, latlng: any) =>
                L.circleMarker(latlng, { radius: 6, color: f.color, fillColor: f.color, fillOpacity: 0.6 }),
            });
            layer.bindTooltip(f.label, { sticky: true });
            layer.addTo(group);
          } catch {
            /* noto'g'ri geometriya — o'tkazamiz */
          }
        }
      }

      const b = group.getBounds();
      if (b.isValid()) map.fitBounds(b.pad(0.15));
      else map.setView([41.0, 71.6], 8);

      setTimeout(() => map.invalidateSize(), 200);
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [features]);

  if (empty) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
        🗺️ {t("map.noData")}
      </div>
    );
  }

  return (
    <div
      className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
      style={{ height }}
    >
      <div ref={ref} className="h-full w-full" />
    </div>
  );
}
