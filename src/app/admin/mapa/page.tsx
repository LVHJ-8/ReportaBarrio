"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminSidebar } from "@/components/AdminShell";
import { StatusChip } from "@/components/StatusChip";
import type { ReportStatus } from "@/lib/mockData";

interface AdminMapPin {
  id: string;
  slug: string;
  title: string;
  status: ReportStatus;
  type: "Bache" | "Luminaria" | "Desagüe" | "Vereda";
  img: string;
  icon: string;
  positionClass: string;
  pinStyle: string;
  ariaLabel: string;
}

const ADMIN_PINS: AdminMapPin[] = [
  {
    id: "#RB-1042",
    slug: "rb-1042",
    title: "Bache en Av. Arequipa cdra. 12",
    status: "En proceso",
    type: "Bache",
    img: "/images/stitch-17ce849c1ff4.jpg",
    icon: "warning",
    positionClass: "top-96 left-[580px]",
    pinStyle: "bg-accent text-on-accent",
    ariaLabel: "Bache en Av. Arequipa cdra. 12",
  },
  {
    id: "#RB-1041",
    slug: "rb-1041",
    title: "Luminaria apagada – Jr. Cusco 450",
    status: "Asignado",
    type: "Luminaria",
    img: "/images/stitch-babb0b5accc1.jpg",
    icon: "lightbulb",
    positionClass: "top-48 left-[780px]",
    pinStyle: "bg-primary text-on-primary",
    ariaLabel: "Luminaria apagada en Jr. Cusco 450",
  },
  {
    id: "#RB-1040",
    slug: "rb-1040",
    title: "Rejilla obstruida – Av. Petit Thouars 890",
    status: "En revisión",
    type: "Desagüe",
    img: "/images/stitch-dbc5abac97b4.jpg",
    icon: "water_drop",
    positionClass: "top-64 right-64",
    pinStyle: "bg-warning text-on-warning",
    ariaLabel: "Rejilla obstruida en Av. Petit Thouars",
  },
  {
    id: "#RB-1039",
    slug: "rb-1039",
    title: "Vereda fracturada – Calle Las Camelias",
    status: "Recibido",
    type: "Vereda",
    img: "/images/stitch-17ce849c1ff4.jpg",
    icon: "directions_walk",
    positionClass: "bottom-56 left-[460px]",
    pinStyle: "bg-recibido text-on-recibido",
    ariaLabel: "Vereda fracturada en Calle Las Camelias",
  },
  {
    id: "#RB-1038",
    slug: "rb-1038",
    title: "Desagüe obstruido – Calle Lima 88",
    status: "Resuelto",
    type: "Desagüe",
    img: "/images/stitch-dbc5abac97b4.jpg",
    icon: "check",
    positionClass: "bottom-44 right-48",
    pinStyle: "bg-success text-on-success",
    ariaLabel: "Desagüe resuelto en Calle Lima 88",
  },
];

const INITIAL_STATUSES: ReportStatus[] = ["Recibido", "En revisión", "Asignado", "En proceso"];
const INITIAL_TYPES: Array<AdminMapPin["type"]> = ["Bache", "Luminaria", "Desagüe", "Vereda"];

export default function AdminMapaGeneralPage() {
  const [selectedStatuses, setSelectedStatuses] = useState<ReportStatus[]>(INITIAL_STATUSES);
  const [selectedTypes, setSelectedTypes] = useState<Array<AdminMapPin["type"]>>(INITIAL_TYPES);
  const [heatmapEnabled, setHeatmapEnabled] = useState(true);
  const [selectedPin, setSelectedPin] = useState<AdminMapPin>(ADMIN_PINS[0]);

  function toggleStatus(st: ReportStatus) {
    setSelectedStatuses((prev) =>
      prev.includes(st) ? prev.filter((item) => item !== st) : [...prev, st]
    );
  }

  function toggleType(tp: AdminMapPin["type"]) {
    setSelectedTypes((prev) =>
      prev.includes(tp) ? prev.filter((item) => item !== tp) : [...prev, tp]
    );
  }

  function clearFilters() {
    setSelectedStatuses(["Recibido", "En revisión", "Asignado", "En proceso", "Resuelto"]);
    setSelectedTypes(INITIAL_TYPES);
  }

  const visiblePins = ADMIN_PINS.filter(
    (p) => selectedStatuses.includes(p.status) && selectedTypes.includes(p.type)
  );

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

          <rect x="340" y="40" width="180" height="140" rx="8" fill="#E2E8F0" />
          <rect x="550" y="40" width="220" height="140" rx="8" fill="#DCE8D5" />
          <rect x="800" y="40" width="200" height="140" rx="8" fill="#E2E8F0" />
          <rect x="1030" y="40" width="130" height="140" rx="8" fill="#E2E8F0" />

          <rect x="340" y="210" width="180" height="180" rx="8" fill="#E2E8F0" />
          <rect x="550" y="210" width="220" height="180" rx="8" fill="#E2E8F0" />
          <rect x="800" y="210" width="200" height="180" rx="8" fill="#DCE8D5" />
          <rect x="1030" y="210" width="130" height="180" rx="8" fill="#E2E8F0" />

          <rect x="340" y="420" width="180" height="200" rx="8" fill="#DCE8D5" />
          <rect x="550" y="420" width="220" height="200" rx="8" fill="#E2E8F0" />
          <rect x="800" y="420" width="200" height="200" rx="8" fill="#E2E8F0" />
          <rect x="1030" y="420" width="130" height="200" rx="8" fill="#E2E8F0" />

          <rect x="340" y="650" width="180" height="240" rx="8" fill="#E2E8F0" />
          <rect x="550" y="650" width="220" height="240" rx="8" fill="#E2E8F0" />
          <rect x="800" y="650" width="200" height="240" rx="8" fill="#DCE8D5" />
          <rect x="1030" y="650" width="130" height="240" rx="8" fill="#E2E8F0" />

          <path d="M0 195 H1184" stroke="#FFFFFF" strokeWidth="18" />
          <path d="M0 405 H1184" stroke="#FFFFFF" strokeWidth="22" />
          <path d="M0 635 H1184" stroke="#FFFFFF" strokeWidth="18" />
          <path d="M535 0 V960" stroke="#FFFFFF" strokeWidth="18" />
          <path d="M785 0 V960" stroke="#FFFFFF" strokeWidth="22" />
          <path d="M1015 0 V960" stroke="#FFFFFF" strokeWidth="16" />
          <circle cx="785" cy="405" r="34" fill="#EDF2F7" stroke="#FFFFFF" strokeWidth="14" />

          {heatmapEnabled && (
            <g className="opacity-80">
              <circle cx="620" cy="405" r="110" fill="#D64545" fillOpacity="0.18" />
              <circle cx="620" cy="405" r="65" fill="#F28C28" fillOpacity="0.26" />
              <circle cx="880" cy="240" r="85" fill="#E8A317" fillOpacity="0.20" />
              <circle cx="480" cy="635" r="70" fill="#F28C28" fillOpacity="0.18" />
            </g>
          )}
        </svg>

        {visiblePins.map((pin) => {
          const isSelected = selectedPin.id === pin.id;
          return (
            <button
              key={pin.id}
              type="button"
              aria-label={pin.ariaLabel}
              onClick={() => setSelectedPin(pin)}
              className={`absolute ${pin.positionClass} ${pin.pinStyle} rounded-full border-2 border-surface flex items-center justify-center transition-transform duration-state-change ${
                isSelected
                  ? "w-11 h-11 shadow-lg ring-4 ring-accent/30 scale-110 z-10"
                  : "w-9 h-9 shadow-md hover:scale-110"
              }`}
            >
              <span
                className={`material-symbols-outlined ${isSelected ? "text-xl" : "text-lg"}`}
                aria-hidden="true"
              >
                {pin.icon}
              </span>
            </button>
          );
        })}

        <aside
          aria-label="Filtros del mapa"
          className="absolute top-lg left-lg z-20 w-72 bg-surface border border-border rounded-md shadow-lg p-lg flex flex-col gap-lg"
        >
          <div className="flex items-center justify-between">
            <h1 className="font-title text-title-md text-on-surface">Filtros del mapa</h1>
            <button
              type="button"
              onClick={clearFilters}
              className="font-label text-label-sm text-primary hover:underline"
            >
              Limpiar
            </button>
          </div>

          <fieldset className="flex flex-col gap-xs">
            <legend className="font-label text-label-md text-on-surface mb-xs">Estado</legend>
            {(["Recibido", "En revisión", "Asignado", "En proceso", "Resuelto"] as const).map(
              (st) => (
                <label key={st} className="flex items-center gap-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedStatuses.includes(st)}
                    onChange={() => toggleStatus(st)}
                    className="rounded-sm border-border-strong text-primary focus:ring-primary"
                  />
                  <span className="font-body text-body-md text-on-surface">{st}</span>
                </label>
              )
            )}
          </fieldset>

          <fieldset className="flex flex-col gap-xs pt-sm border-t border-border">
            <legend className="font-label text-label-md text-on-surface mb-xs">
              Tipo de daño
            </legend>
            {INITIAL_TYPES.map((tp) => (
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
            <span className="font-label text-label-md text-on-surface">Rango de fechas</span>
            <select
              defaultValue="Últimos 30 días"
              className="w-full bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option>Últimos 30 días</option>
              <option>Últimos 7 días</option>
              <option>Hoy</option>
            </select>
          </label>

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface">Zona</span>
            <select
              defaultValue="Todas las zonas"
              className="w-full bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option>Todas las zonas</option>
              <option>Lince Norte</option>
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

          <section
            aria-label="Leyenda de estados"
            className="bg-surface border border-border rounded-md shadow-md p-md flex flex-col gap-xs"
          >
            <span className="font-label text-label-sm text-on-surface-variant mb-xs">Estados</span>
            {[
              { label: "Recibido", dot: "bg-recibido" },
              { label: "En revisión", dot: "bg-warning" },
              { label: "Asignado", dot: "bg-primary" },
              { label: "En proceso", dot: "bg-accent" },
              { label: "Resuelto", dot: "bg-success" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-sm">
                <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                <span className="font-body text-body-md text-on-surface">{item.label}</span>
              </div>
            ))}
          </section>
        </div>

        <article className="absolute bottom-xl right-lg z-20 w-96 bg-surface border border-border rounded-md shadow-lg p-lg flex flex-col gap-md">
          <div className="flex items-start gap-md">
            <img
              src={selectedPin.img}
              alt="Foto del reporte seleccionado"
              className="w-16 h-16 rounded-md object-cover shrink-0 border border-border"
            />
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
            href={`/admin/reportes/${selectedPin.slug}`}
            className="w-full inline-flex items-center justify-center gap-xs bg-primary text-on-primary rounded-xl px-lg py-sm shadow-sm hover:opacity-95 transition-opacity duration-state-change"
          >
            <span className="font-label text-label-md">Ver detalle</span>
          </Link>
        </article>
      </main>
    </div>
  );
}
