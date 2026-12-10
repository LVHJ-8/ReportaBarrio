"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AdminSidebar } from "@/components/AdminShell";
import { RequireAuth } from "@/components/RequireAuth";
import { StatusChip } from "@/components/StatusChip";
import {
  REPORT_STATUSES,
  REPORT_TYPES,
  type ReportRecord,
  type ReportStatus,
  type ReportType,
} from "@/domain/report";
import { subscribeAllReports } from "@/lib/firebase/reportsRepository";

const PIN_POSITIONS = [
  "top-96 left-[580px]",
  "top-48 left-[780px]",
  "top-64 right-64",
  "bottom-56 left-[460px]",
  "bottom-44 right-48",
  "top-72 left-[420px]",
  "bottom-72 left-[680px]",
];

const STATUS_PIN_STYLE: Record<ReportStatus, string> = {
  Recibido: "bg-recibido text-on-recibido",
  "En revisión": "bg-warning text-on-warning",
  Asignado: "bg-primary text-on-primary",
  "En proceso": "bg-accent text-on-accent",
  Resuelto: "bg-success text-on-success",
};

const TYPE_ICON: Record<ReportType, string> = {
  Bache: "warning",
  Luminaria: "lightbulb",
  Desagüe: "water_drop",
  Vereda: "directions_walk",
  Semáforo: "traffic",
  Otro: "more_horiz",
};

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

  return (
    <div className="min-h-screen w-full flex bg-background">
      <AdminSidebar active="mapa" />

      <main className="flex-1 min-w-0 relative min-h-screen bg-surface-subtle overflow-hidden">
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 1184 960"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="1184" height="960" fill="#EDF2F7" />
          <rect x="340" y="60" width="220" height="170" rx="12" fill="#E2E8F0" />
          <rect x="600" y="60" width="240" height="170" rx="12" fill="#DCE8D5" />
          <rect x="880" y="60" width="240" height="170" rx="12" fill="#E2E8F0" />
          <rect x="340" y="270" width="220" height="220" rx="12" fill="#E2E8F0" />
          <rect x="600" y="270" width="240" height="220" rx="12" fill="#E2E8F0" />
          <rect x="880" y="270" width="240" height="220" rx="12" fill="#DCE8D5" />
          <rect x="340" y="530" width="220" height="240" rx="12" fill="#DCE8D5" />
          <rect x="600" y="530" width="240" height="240" rx="12" fill="#E2E8F0" />
          <rect x="880" y="530" width="240" height="240" rx="12" fill="#E2E8F0" />
          <path d="M0 250 H1184" stroke="#FFFFFF" strokeWidth="22" />
          <path d="M0 510 H1184" stroke="#FFFFFF" strokeWidth="20" />
          <path d="M580 0 V960" stroke="#FFFFFF" strokeWidth="22" />
          <path d="M860 0 V960" stroke="#FFFFFF" strokeWidth="20" />
          {heatmapEnabled && (
            <g opacity="0.28">
              <circle cx="620" cy="420" r="110" fill="#F28C28" />
              <circle cx="800" cy="240" r="85" fill="#D64545" />
            </g>
          )}
        </svg>

        {visiblePins.map((pin, idx) => {
          const isSelected = selectedPin?.id === pin.id;
          const posClass = PIN_POSITIONS[idx % PIN_POSITIONS.length];
          const pinStyle = STATUS_PIN_STYLE[pin.status];
          const icon = pin.status === "Resuelto" ? "check" : TYPE_ICON[pin.type];

          return (
            <button
              key={pin.id}
              type="button"
              aria-label={`${pin.title} (${pin.status})`}
              onClick={() => setSelectedId(pin.id)}
              className={`absolute ${posClass} ${pinStyle} rounded-full border-2 border-surface flex items-center justify-center transition-transform duration-state-change ${
                isSelected
                  ? "w-11 h-11 shadow-lg ring-4 ring-primary/30 scale-110 z-10"
                  : "w-9 h-9 shadow-md hover:scale-110"
              }`}
            >
              <span
                className={`material-symbols-outlined ${isSelected ? "text-xl" : "text-lg"}`}
                aria-hidden="true"
              >
                {icon}
              </span>
            </button>
          );
        })}

        <aside
          aria-label="Filtros del mapa"
          className="absolute top-lg left-lg z-20 w-72 bg-surface border border-border rounded-md shadow-lg p-lg flex flex-col gap-md max-h-[calc(100vh-2rem)] overflow-y-auto"
        >
          <div className="flex items-center justify-between">
            <h1 className="font-title text-title-md text-on-surface">Filtros ({visiblePins.length})</h1>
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
            <span className="font-label text-label-md text-on-surface">Zona</span>
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="w-full bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option>Todas las zonas</option>
              <option>Lince Norte</option>
              <option>Lince Sur</option>
              <option>Cercado</option>
              <option>Magdalena</option>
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
