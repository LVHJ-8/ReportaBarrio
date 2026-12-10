"use client";

import Link from "next/link";
import { useState } from "react";
import { crewNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { ADMIN_REPORTS, type ReportItem, type ReportPriority, type ReportStatus } from "@/lib/mockData";

type CrewTab = "pendientes" | "ejecucion" | "completados";

const TYPE_ICON: Record<ReportItem["type"], string> = {
  Bache: "warning",
  Luminaria: "lightbulb",
  Desagüe: "water_drop",
  Vereda: "directions_walk",
  Semáforo: "traffic",
  Otro: "more_horiz",
};

const PRIORITY_BADGE: Record<ReportPriority, { container: string; dot: string }> = {
  Urgente: { container: "bg-error-container text-on-error-container", dot: "bg-error" },
  Normal: { container: "bg-primary-container text-on-primary-container", dot: "bg-primary" },
  Baja: { container: "bg-recibido-container text-on-recibido-container", dot: "bg-recibido" },
};

function mapStatusToCrewTab(status: ReportStatus): CrewTab {
  if (status === "Resuelto") return "completados";
  if (status === "En proceso") return "ejecucion";
  return "pendientes";
}

export default function CuadrillaAsignacionesPage() {
  const [activeTab, setActiveTab] = useState<CrewTab>("pendientes");

  const counts = {
    pendientes: ADMIN_REPORTS.filter((r) => mapStatusToCrewTab(r.status) === "pendientes").length,
    ejecucion: ADMIN_REPORTS.filter((r) => mapStatusToCrewTab(r.status) === "ejecucion").length,
    completados: ADMIN_REPORTS.filter((r) => mapStatusToCrewTab(r.status) === "completados").length,
  };

  const tabs: Array<{ id: CrewTab; label: string }> = [
    { id: "pendientes", label: `Pendientes (${counts.pendientes})` },
    { id: "ejecucion", label: `En ejecución (${counts.ejecucion})` },
    { id: "completados", label: `Completados (${counts.completados})` },
  ];

  const visibleCards = ADMIN_REPORTS.filter((r) => mapStatusToCrewTab(r.status) === activeTab);

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto relative">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg pt-xl pb-md flex flex-col gap-md">
        <div className="flex items-center justify-between gap-md">
          <div className="flex flex-col">
            <h1 className="font-headline text-headline-lg text-on-surface">Cuadrilla Norte</h1>
            <span className="font-body text-body-md text-on-surface-variant">
              Turno mañana · Lince y Cercado
            </span>
          </div>

          <Link
            href="/vecinos/notificaciones"
            aria-label="Ver notificaciones"
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface text-on-surface border border-border hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              notifications
            </span>
            <span
              className="absolute top-2 right-2 w-2 h-2 rounded-full bg-accent"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div
          role="tablist"
          aria-label="Estado de asignaciones"
          className="bg-surface-subtle p-xs rounded-md grid grid-cols-3 gap-xs"
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-sm py-sm px-xs text-center transition-colors duration-state-change ${
                  selected
                    ? "bg-surface text-primary shadow-sm"
                    : "text-on-surface-variant hover:text-primary"
                }`}
              >
                <span className="font-label text-label-sm tabular-nums">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 px-lg py-lg pb-28 flex flex-col gap-md">
        <div role="tabpanel" className="flex flex-col gap-md">
          {visibleCards.map((item) => {
            const tab = mapStatusToCrewTab(item.status);
            const badge =
              tab === "ejecucion"
                ? {
                    label: "En ejecución",
                    container: "bg-accent-container text-on-accent-container",
                    dot: "bg-accent",
                    meta: item.distance,
                  }
                : tab === "completados"
                  ? {
                      label: "Completado",
                      container: "bg-success-container text-on-success-container",
                      dot: "bg-success",
                      meta: item.relativeTime,
                    }
                  : {
                      label: item.priority,
                      ...PRIORITY_BADGE[item.priority],
                      meta: item.distance,
                    };

            return (
              <Link
                key={item.id}
                href={`/cuadrilla/asignaciones/${item.slug}`}
                className="bg-surface border border-border rounded-md p-lg shadow-sm flex gap-md items-start hover:border-primary transition-colors duration-state-change"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-20 h-20 rounded-md object-cover shrink-0 border border-border"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-xs">
                  <div className="flex items-center justify-between gap-sm">
                    <span
                      className={`inline-flex items-center gap-xs ${badge.container} rounded-full px-md py-xs`}
                    >
                      <span className={`w-2 h-2 rounded-full ${badge.dot}`} aria-hidden="true" />
                      <span className="font-label text-label-sm">{badge.label}</span>
                    </span>
                    <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                      {badge.meta}
                    </span>
                  </div>

                  <h2 className="font-title text-title-md text-on-surface text-pretty">
                    {item.title}
                  </h2>

                  <p className="font-body text-body-md text-on-surface-variant flex items-center gap-xs">
                    <span
                      className={`material-symbols-outlined text-base ${
                        tab === "completados" ? "text-success" : "text-primary"
                      } shrink-0`}
                      aria-hidden="true"
                    >
                      {TYPE_ICON[item.type]}
                    </span>
                    <span>{item.address}</span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </main>

      <div className="fixed bottom-20 left-0 right-0 max-w-md mx-auto pointer-events-none px-lg flex justify-end z-30">
        <Link
          href="/vecinos/nuevo-reporte"
          className="pointer-events-auto inline-flex items-center justify-center gap-xs bg-accent text-on-accent rounded-xl px-lg py-md shadow-lg hover:opacity-95 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 transition-transform duration-state-change"
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">Reportar daño</span>
        </Link>
      </div>

      <MobileBottomNav items={crewNavItems("asignaciones")} ariaLabel="Navegación de cuadrilla" />
    </div>
  );
}
