"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MobileBottomNav, type NavTabItem } from "@/components/MobileBottomNav";
import { StatusChip } from "@/components/StatusChip";
import type { ReportRecord, ReportStatus, ReportType } from "@/domain/report";
import { ADMIN_REPORTS, mapMockItemToReportRecord } from "@/lib/mockData";

const PIN_POSITIONS = [
  "top-96 right-24",
  "top-72 left-28",
  "top-56 right-16",
  "top-44 left-12",
  "top-80 left-10",
  "top-64 left-16",
  "top-48 right-20",
  "top-80 right-12",
];

const TYPE_ICON: Record<ReportType, string> = {
  Bache: "warning",
  Luminaria: "lightbulb",
  Desagüe: "water_drop",
  Vereda: "directions_walk",
  Semáforo: "traffic",
  Otro: "more_horiz",
};

const STATUS_PIN_STYLE: Record<ReportStatus, string> = {
  Recibido: "bg-recibido text-on-recibido",
  "En revisión": "bg-warning text-on-warning",
  Asignado: "bg-primary text-on-primary",
  "En proceso": "bg-accent text-on-accent",
  Resuelto: "bg-success text-on-success",
};

const CATEGORIES = [
  { label: "Todos", types: null },
  { label: "Baches", types: ["Bache"] },
  { label: "Luminarias", types: ["Luminaria"] },
  { label: "Desagües", types: ["Desagüe"] },
] as const;

const DEFAULT_RECORDS: ReportRecord[] = ADMIN_REPORTS.map(mapMockItemToReportRecord);

export function MobileReportMap({
  navItems,
  navAriaLabel = "Navegación principal",
  detailBasePath,
  reports = DEFAULT_RECORDS,
}: {
  navItems: NavTabItem[];
  navAriaLabel?: string;
  detailBasePath: string;
  reports?: ReportRecord[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");
  const [selectedId, setSelectedId] = useState<string>(reports[0]?.id ?? "");
  const [searchQuery, setSearchQuery] = useState("");

  const visibleReports = useMemo(() => {
    const categoryRule = CATEGORIES.find((c) => c.label === selectedCategory);
    const q = searchQuery.trim().toLowerCase();

    return reports.filter((item) => {
      const matchCategory =
        !categoryRule?.types || (categoryRule.types as readonly string[]).includes(item.type);
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.address.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [reports, searchQuery, selectedCategory]);

  const selectedReport =
    visibleReports.find((r) => r.id === selectedId) ??
    visibleReports[0] ??
    reports[0];

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto relative overflow-hidden">
      <main className="flex-1 relative min-h-[680px] bg-surface-subtle overflow-hidden">
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 390 740"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="390" height="740" fill="#EDF2F7" />
          <rect x="18" y="90" width="96" height="90" rx="8" fill="#E2E8F0" />
          <rect x="134" y="90" width="110" height="90" rx="8" fill="#DCE8D5" />
          <rect x="264" y="90" width="108" height="90" rx="8" fill="#E2E8F0" />

          <rect x="18" y="204" width="96" height="110" rx="8" fill="#E2E8F0" />
          <rect x="134" y="204" width="110" height="110" rx="8" fill="#E2E8F0" />
          <rect x="264" y="204" width="108" height="110" rx="8" fill="#DCE8D5" />

          <rect x="18" y="338" width="96" height="110" rx="8" fill="#E2E8F0" />
          <rect x="134" y="338" width="110" height="110" rx="8" fill="#E2E8F0" />
          <rect x="264" y="338" width="108" height="110" rx="8" fill="#E2E8F0" />

          <rect x="18" y="472" width="96" height="120" rx="8" fill="#DCE8D5" />
          <rect x="134" y="472" width="110" height="120" rx="8" fill="#E2E8F0" />
          <rect x="264" y="472" width="108" height="120" rx="8" fill="#E2E8F0" />

          <path d="M0 192 H390" stroke="#FFFFFF" strokeWidth="14" />
          <path d="M0 326 H390" stroke="#FFFFFF" strokeWidth="16" />
          <path d="M0 460 H390" stroke="#FFFFFF" strokeWidth="12" />
          <path d="M124 0 V740" stroke="#FFFFFF" strokeWidth="14" />
          <path d="M254 0 V740" stroke="#FFFFFF" strokeWidth="14" />
          <circle cx="254" cy="326" r="22" fill="#EDF2F7" stroke="#FFFFFF" strokeWidth="10" />
        </svg>

        {visibleReports.map((pin, idx) => {
          const isSelected = selectedReport?.id === pin.id;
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

        <header className="relative z-20 px-lg pt-lg flex flex-col gap-md">
          <label className="w-full bg-surface border border-border rounded-md shadow-md px-lg py-md flex items-center gap-sm">
            <span
              className="material-symbols-outlined text-xl text-on-surface-variant shrink-0"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar dirección"
              aria-label="Buscar dirección"
              className="w-full bg-transparent border-0 p-0 text-on-surface placeholder:text-on-surface-variant font-body text-body-lg focus:ring-0 focus:outline-none"
            />
          </label>

          <div
            className="flex items-center gap-sm overflow-x-auto pb-xs"
            role="group"
            aria-label="Filtrar reportes en mapa"
          >
            {CATEGORIES.map((cat) => {
              const pressed = selectedCategory === cat.label;
              return (
                <button
                  key={cat.label}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setSelectedCategory(cat.label)}
                  className={`shrink-0 inline-flex items-center gap-xs rounded-full px-lg py-sm shadow-sm transition-colors duration-state-change ${
                    pressed
                      ? "bg-primary text-on-primary"
                      : "bg-surface text-on-surface border border-border hover:bg-surface-subtle"
                  }`}
                >
                  <span className="font-label text-label-md">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        {selectedReport && (
          <div className="absolute bottom-lg left-lg right-lg z-20 flex flex-col gap-md">
            <div className="flex justify-end">
              <button
                type="button"
                aria-label="Mi ubicación"
                onClick={() => setSelectedId(reports[0]?.id ?? "")}
                className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface text-on-surface border border-border shadow-md hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                  my_location
                </span>
              </button>
            </div>

            <article className="bg-surface border border-border rounded-md p-lg shadow-lg flex flex-col gap-md">
              <div className="flex items-start gap-md">
                {selectedReport.beforeImageUrl ? (
                  <img
                    src={selectedReport.beforeImageUrl}
                    alt={selectedReport.title}
                    className="w-20 h-20 rounded-md object-cover shrink-0 border border-border"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0 border border-border">
                    <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                      photo_camera
                    </span>
                  </div>
                )}
                <div className="flex-1 min-w-0 flex flex-col gap-xs">
                  <div className="flex items-center justify-between gap-sm">
                    <StatusChip status={selectedReport.status} />
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {selectedReport.code}
                    </span>
                  </div>

                  <h2 className="font-title text-title-md text-on-surface text-pretty">
                    {selectedReport.title}
                  </h2>
                </div>
              </div>

              <Link
                href={`${detailBasePath}/${selectedReport.id}`}
                className="w-full inline-flex items-center justify-center gap-sm bg-primary text-on-primary rounded-xl px-xl py-md shadow-sm hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-opacity duration-state-change"
              >
                <span className="font-label text-label-lg">Ver detalle</span>
              </Link>
            </article>
          </div>
        )}
      </main>

      <MobileBottomNav items={navItems} ariaLabel={navAriaLabel} />
    </div>
  );
}
