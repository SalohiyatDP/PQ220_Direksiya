"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/Providers";

/* eslint-disable @typescript-eslint/no-explicit-any */

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

let googlePromise: Promise<any> | null = null;
function loadGoogle(): Promise<any> {
  const w = window as any;
  if (w.google?.maps) return Promise.resolve(w.google);
  if (googlePromise) return googlePromise;
  googlePromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${KEY}&v=weekly`;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve((window as any).google);
    s.onerror = reject;
    document.head.appendChild(s);
  });
  return googlePromise;
}

export interface GeoFeature {
  geojson: string;
  color: string;
  label: string;
}

export function GeoMap({
  features,
  height = 400,
}: {
  features: GeoFeature[];
  height?: number;
}) {
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    if (!KEY || features.length === 0) return;
    let cancelled = false;
    loadGoogle()
      .then((google) => {
        if (cancelled || !ref.current) return;
        const map = new google.maps.Map(ref.current, {
          center: { lat: 41.0, lng: 71.6 },
          zoom: 9,
          mapTypeId: "hybrid",
          streetViewControl: false,
        });
        const bounds = new google.maps.LatLngBounds();
        let any = false;
        for (const f of features) {
          let gj: any;
          try {
            gj = JSON.parse(f.geojson);
          } catch {
            continue;
          }
          const layer = new google.maps.Data({ map });
          try {
            layer.addGeoJson(gj);
          } catch {
            continue;
          }
          layer.setStyle({
            fillColor: f.color,
            strokeColor: f.color,
            fillOpacity: 0.25,
            strokeWeight: 2,
          });
          const info = new google.maps.InfoWindow();
          layer.addListener("click", (e: any) => {
            info.setPosition(e.latLng);
            info.setContent(
              `<div style="font-size:12px;font-weight:600">${f.label}</div>`
            );
            info.open(map);
          });
          layer.forEach((feat: any) => {
            const g = feat.getGeometry();
            if (g) g.forEachLatLng((ll: any) => {
              bounds.extend(ll);
              any = true;
            });
          });
        }
        if (any) map.fitBounds(bounds);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [features]);

  const box =
    "rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400";

  if (!KEY) return <div className={box}>🗺️ {t("map.noKey")}</div>;
  if (features.length === 0) return <div className={box}>🗺️ {t("map.noData")}</div>;

  return (
    <div
      className="relative overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
      style={{ height }}
    >
      <div ref={ref} className="h-full w-full" />
      {status === "loading" ? (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-50/70 text-sm text-slate-400 dark:bg-slate-900/70">
          {t("common.loading")}
        </div>
      ) : null}
      {status === "error" ? (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-50/70 text-sm text-red-500 dark:bg-slate-900/70">
          {t("map.error")}
        </div>
      ) : null}
    </div>
  );
}
