"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AdminSidebar } from "@/components/AdminShell";
import { CivicMap, type CivicMapPin } from "@/components/CivicMap";
import { RequireAuth } from "@/components/RequireAuth";
import { StatusChip } from "@/components/StatusChip";
import {
  getZoneFilterOptions,
  REPORT_STATUSES,
  REPORT_TYPES,
  type ReportRecord,
  type ReportStatus,
  type ReportType,
} from "@/domain/report";
import { subscribeAllReports } from "@/lib/firebase/reportsRepository";
import { DEFAULT_MAP_CENTER, resolveSafeCoordinates } from "@/lib/maps/mapConfig";

function AdminMapaGeneralContent() {
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<ReportStatus[]>([
    "Recibido",
    "En revisión",
    "Asignado",
    "En proceso",
  ]);
  const [selectedTypes, setSelectedTypes] = useState<ReportType[]>([...REPORT_TYPES]);
  const [zoneFilter, setZoneFilter] = useState("Todas las zonas");
  const [heatmapEnabled, setHeatmapEnabled] = useState(true);
  const [selectedId, setSelectedId] = useState<string>("");

  useEffect(() => {
    const unsubscribe = subscribeAllReports((items) => {
      setReports(items);
      if (items.length > 0) {
        setSelectedId((prev) => prev || items[0].id);
      }
    });
    return () => unsubscribe();
  }, []);

  function toggleStatus(st: ReportStatus) {
    setSelectedStatuses((prev) =>
      prev.includes(st) ? prev.filter((item) => item !== st) : [...prev, st]
    );
  }

  function toggleType(tp: ReportType) {
    setSelectedTypes((prev) =>
      prev.includes(tp) ? prev.filter((item) => item !== tp) : [...prev, tp]
    );
  }

  function clearFilters() {
    setSelectedStatuses([...REPORT_STATUSES]);
    setSelectedTypes([...REPORT_TYPES]);
    setZoneFilter("Todas las zonas");
  }

  const zoneOptions = useMemo(() => getZoneFilterOptions(reports), [reports]);

  const visiblePins = useMemo(
    () =>
      reports.filter(
        (p) =>
          selectedStatuses.includes(p.status) &&
          selectedTypes.includes(p.type) &&
          (zoneFilter === "Todas las zonas" || p.location.zone === zoneFilter)
      ),
    [reports, selectedStatuses, selectedTypes, zoneFilter]
  );

  const selectedPin =
    visiblePins.find((p) => p.id === selectedId) ?? visiblePins[0] ?? reports[0] ?? null;

  const mapPins: CivicMapPin[] = useMemo(
    () =>
      visiblePins.map((pin) => ({
        id: pin.id,
        lat: pin.location.lat,
        lng: pin.location.lng,
        status: pin.status,
        type: pin.type,
        title: pin.title,
      })),
    [visiblePins]
  );

  const mapCenter: [number, number] = selectedPin
    ? resolveSafeCoordinates(selectedPin.location.lat, selectedPin.location.lng)
    : DEFAULT_MAP_CENTER;

  return (
    <div className="min-h-screen w-full flex bg-background">
      <AdminSidebar active="mapa" />

      <main className="flex-1 min-w-0 relative min-h-screen bg-surface-subtle overflow-hidden">
        <CivicMap
          className="absolute inset-0 w-full h-full"
          center={mapCenter}
          pins={mapPins}
          selectedPinId={selectedPin?.id}
          onSelectPin={setSelectedId}
          heatmapEnabled={heatmapEnabled}
        />

        <aside
          aria-label="Filtros del mapa"
          className="absolute top-lg left-lg z-20 w-72 bg-surface border border-border rounded-md shadow-lg p-lg flex flex-col gap-md max-h-[calc(100vh-2rem)] overflow-y-auto"
        >
          <div className="flex items-center justify-between">
            <h1 className="font-title text-title-md text-on-surface">
              Filtros ({visiblePins.length})
            </h1>
            <button
              type="button"
              onClick={clearFilters}
              className="font-label text-label-sm text-primary hover:underline"
            >
              Limpiar
            </button>
          </div>

          <fieldset className="flex flex-col gap-xs">
            <legend className="font-label text-label-sm text-on-surface-variant mb-xs">
              Estado
            </legend>
            {REPORT_STATUSES.map((st) => (
              <label key={st} className="flex items-center gap-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedStatuses.includes(st)}
                  onChange={() => toggleStatus(st)}
                  className="rounded-sm border-border-strong text-primary focus:ring-primary"
                />
                <span className="font-body text-body-md text-on-surface">{st}</span>
              </label>
            ))}
          </fieldset>

          <fieldset className="flex flex-col gap-xs pt-sm border-t border-border">
            <legend className="font-label text-label-sm text-on-surface-variant mb-xs">
              Tipo de daño
            </legend>
            {REPORT_TYPES.map((tp) => (
              <label key={tp} className="flex items-center gap-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedTypes.includes(tp)}
                  onChange={() => toggleType(tp)}
                  className="rounded-sm border-border-strong text-primary focus:ring-primary"
                />
                <span className="font-body text-body-md text-on-surface">{tp}</span>
              </label>
            ))}
          </fieldset>

          <label className="flex flex-col gap-xs pt-sm border-t border-border">
            <span className="font-label text-label-md text-on-surface">Distrito / Zona</span>
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="w-full bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option>Todas las zonas</option>
              {zoneOptions.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </label>
        </aside>

        <div className="absolute top-lg right-lg z-20 flex flex-col items-end gap-md">
          <div className="bg-surface border border-border rounded-md shadow-md px-lg py-sm flex items-center gap-md">
            <span className="material-symbols-outlined text-lg text-accent" aria-hidden="true">
              local_fire_department
            </span>
            <span id="heatmap-label" className="font-label text-label-md text-on-surface">
              Mapa de calor
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={heatmapEnabled}
              aria-labelledby="heatmap-label"
              onClick={() => setHeatmapEnabled((prev) => !prev)}
              className={`relative inline-flex items-center w-11 h-6 rounded-full p-xs transition-colors duration-state-change ${
                heatmapEnabled ? "bg-primary" : "bg-border-strong"
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full bg-surface shadow-sm transition-transform duration-state-change ${
                  heatmapEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>

        {selectedPin && (
          <article className="absolute bottom-xl right-lg z-20 w-96 bg-surface border border-border rounded-md shadow-lg p-lg flex flex-col gap-md">
            <div className="flex items-start gap-md">
              {selectedPin.beforeImageUrl ? (
                <img
                  src={selectedPin.beforeImageUrl}
                  alt={selectedPin.title}
                  className="w-16 h-16 rounded-md object-cover shrink-0 border border-border"
                />
              ) : (
                <div className="w-16 h-16 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0 border border-border">
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    photo_camera
                  </span>
                </div>
              )}
              <div className="flex-1 min-w-0 flex flex-col gap-xs">
                <div className="self-start">
                  <StatusChip status={selectedPin.status} padding="sm" />
                </div>
                <h2 className="font-title text-title-md text-on-surface text-pretty">
                  {selectedPin.title}
                </h2>
              </div>
            </div>

            <Link
              href={`/admin/reportes/${selectedPin.id}`}
              className="w-full inline-flex items-center justify-center gap-xs bg-primary text-on-primary rounded-xl px-lg py-sm shadow-sm hover:opacity-95 transition-opacity duration-state-change"
            >
              <span className="font-label text-label-md">Ver detalle</span>
            </Link>
          </article>
        )}
      </main>
    </div>
  );
}

export default function AdminMapaGeneralPage() {
  return (
    <RequireAuth allowedRoles={["admin"]} loginHref="/admin/acceso">
      <AdminMapaGeneralContent />
    </RequireAuth>
  );
}
