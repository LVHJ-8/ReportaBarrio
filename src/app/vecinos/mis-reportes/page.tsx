"use client";

import Link from "next/link";
import { useState } from "react";
import { citizenNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { StatusChip } from "@/components/StatusChip";
import { CITIZEN_REPORTS, type ReportStatus } from "@/lib/mockData";

const FILTERS: Array<{ label: string; value: "todos" | ReportStatus }> = [
  { label: "Todos", value: "todos" },
  { label: "Recibido", value: "Recibido" },
  { label: "En revisión", value: "En revisión" },
  { label: "Asignado", value: "Asignado" },
  { label: "En proceso", value: "En proceso" },
  { label: "Resuelto", value: "Resuelto" },
];

export default function MisReportesPage() {
  const [activeFilter, setActiveFilter] = useState<"todos" | ReportStatus>("todos");

  const visibleReports =
    activeFilter === "todos"
      ? CITIZEN_REPORTS
      : CITIZEN_REPORTS.filter((r) => r.status === activeFilter);

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto relative">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg pt-xl pb-md flex flex-col gap-md">
        <div className="flex items-center justify-between gap-md">
          <h1 className="font-headline text-headline-lg text-on-surface">Mis reportes</h1>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {visibleReports.length} activos
          </span>
        </div>

        <div
          className="flex items-center gap-sm overflow-x-auto pb-xs -mx-lg px-lg"
          role="group"
          aria-label="Filtrar por estado"
        >
          {FILTERS.map((f) => {
            const pressed = activeFilter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                aria-pressed={pressed}
                onClick={() => setActiveFilter(f.value)}
                className={`shrink-0 inline-flex items-center gap-xs rounded-full px-lg py-sm transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  pressed
                    ? "bg-primary text-on-primary"
                    : "bg-surface text-on-surface border border-border hover:bg-surface-subtle"
                }`}
              >
                <span className="font-label text-label-md">{f.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 px-lg py-lg pb-28 flex flex-col gap-md">
        {visibleReports.length === 0 ? (
          <div className="bg-surface border border-border rounded-md p-xl text-center flex flex-col gap-sm">
            <p className="font-title text-title-md text-on-surface">
              Sin reportes con estado «{activeFilter}»
            </p>
            <p className="font-body text-body-md text-on-surface-variant">
              Cambia el filtro o toca Nuevo reporte para avisar una incidencia.
            </p>
          </div>
        ) : (
          visibleReports.map((report) => (
            <Link
              key={report.id}
              href={`/vecinos/reportes/${report.slug}`}
              className="bg-surface border border-border rounded-md p-lg shadow-sm flex gap-lg items-start hover:border-primary transition-colors duration-state-change"
            >
              <img
                src={report.image}
                alt={report.title}
                className="w-20 h-20 rounded-md object-cover shrink-0 border border-border"
              />
              <div className="flex-1 min-w-0 flex flex-col gap-xs">
                <div className="flex items-center justify-between gap-sm">
                  <StatusChip status={report.status} />
                  <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                    {report.relativeTime}
                  </span>
                </div>

                <h2 className="font-title text-title-md text-on-surface text-pretty">
                  {report.title}
                </h2>

                <p className="font-body text-body-md text-on-surface-variant flex items-center gap-xs">
                  <span className="material-symbols-outlined text-base shrink-0" aria-hidden="true">
                    location_on
                  </span>
                  <span>{report.address}</span>
                </p>
              </div>
            </Link>
          ))
        )}
      </main>

      <div className="fixed bottom-20 left-0 right-0 max-w-md mx-auto pointer-events-none px-lg flex justify-end z-30">
        <Link
          href="/vecinos/nuevo-reporte"
          aria-label="Nuevo reporte"
          className="pointer-events-auto inline-flex items-center justify-center w-14 h-14 rounded-full bg-accent text-on-accent shadow-lg hover:opacity-95 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 transition-transform duration-state-change ease-state-change"
        >
          <span className="material-symbols-outlined text-3xl" aria-hidden="true">
            add
          </span>
        </Link>
      </div>

      <MobileBottomNav items={citizenNavItems("reportes")} />
    </div>
  );
}
