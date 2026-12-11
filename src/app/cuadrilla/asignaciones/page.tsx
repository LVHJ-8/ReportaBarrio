"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { crewNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { RequireAuth } from "@/components/RequireAuth";
import {
  CREW_OPTIONS,
  getCrewNameById,
  getZoneFilterOptions,
  type ReportPriority,
  type ReportRecord,
  type ReportStatus,
  type ReportType,
} from "@/domain/report";
import { subscribeReportsByCrew } from "@/lib/firebase/reportsRepository";

type CrewTab = "pendientes" | "ejecucion" | "completados";

const TYPE_ICON: Record<ReportType, string> = {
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

function formatDateLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function CuadrillaAsignacionesContent() {
  const { profile, role, signOut } = useAuth();
  const [selectedCrewId, setSelectedCrewId] = useState<string>(profile?.crewId ?? "norte");
  const activeCrewId = profile?.crewId || selectedCrewId;
  const [activeTab, setActiveTab] = useState<CrewTab>("pendientes");
  const [zoneFilter, setZoneFilter] = useState<string>("todas");
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.crewId) {
      setSelectedCrewId(profile.crewId);
    }
  }, [profile?.crewId]);

  useEffect(() => {
    setLoading(true);
    setErrorMessage(null);

    const unsubscribe = subscribeReportsByCrew(
      activeCrewId,
      (items) => {
        setReports(items);
        setLoading(false);
      },
      (err) => {
        setErrorMessage(err.message || "Error al cargar asignaciones desde Firestore.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [activeCrewId]);

  const zoneOptions = getZoneFilterOptions(reports);
  const zoneScopedReports =
    zoneFilter === "todas"
      ? reports
      : reports.filter((r) => r.location.zone === zoneFilter);

  const counts = {
    pendientes: zoneScopedReports.filter((r) => mapStatusToCrewTab(r.status) === "pendientes")
      .length,
    ejecucion: zoneScopedReports.filter((r) => mapStatusToCrewTab(r.status) === "ejecucion").length,
    completados: zoneScopedReports.filter((r) => mapStatusToCrewTab(r.status) === "completados")
      .length,
  };

  const tabs: Array<{ id: CrewTab; label: string }> = [
    { id: "pendientes", label: `Pendientes (${counts.pendientes})` },
    { id: "ejecucion", label: `En ejecución (${counts.ejecucion})` },
    { id: "completados", label: `Completados (${counts.completados})` },
  ];

  const visibleCards = zoneScopedReports.filter((r) => mapStatusToCrewTab(r.status) === activeTab);
  const showCrewSwitcher = role === "admin" || !profile?.crewId;

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto relative">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg pt-xl pb-md flex flex-col gap-md">
        <div className="flex items-center justify-between gap-md">
          <div className="flex flex-col">
            <h1 className="font-headline text-headline-lg text-on-surface">
              {getCrewNameById(activeCrewId)}
            </h1>
            <span className="font-body text-body-md text-on-surface-variant">
              {profile?.name ? `Operador: ${profile.name}` : "Turno operativo · Cusco"}
            </span>
          </div>

          <div className="flex items-center gap-xs">
            <Link
              href="/cuadrilla/historial"
              aria-label="Ver historial de trabajos"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface text-on-surface border border-border hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                history
              </span>
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              aria-label="Cerrar sesión"
              className="inline-flex items-center gap-xs rounded-full border border-border px-md py-xs font-label text-label-sm text-on-surface-variant hover:text-error hover:border-error/40 hover:bg-error-container/40 transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-base text-error" aria-hidden="true">
                logout
              </span>
              <span>Salir</span>
            </button>
          </div>
        </div>

        {showCrewSwitcher && (
          <label className="flex items-center justify-between gap-sm bg-background border border-border rounded-md px-md py-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              Cuadrilla activa:
            </span>
            <select
              aria-label="Seleccionar cuadrilla activa"
              value={activeCrewId}
              onChange={(e) => setSelectedCrewId(e.target.value)}
              className="bg-transparent border-0 py-xs font-label text-label-sm text-primary focus:ring-0"
            >
              {CREW_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="flex items-center justify-between gap-sm bg-background border border-border rounded-md px-md py-xs">
          <span className="font-label text-label-sm text-on-surface-variant shrink-0">
            Distrito:
          </span>
          <select
            aria-label="Filtrar asignaciones por distrito o zona"
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="flex-1 bg-transparent border-0 py-xs font-label text-label-sm text-primary text-right focus:ring-0 focus:outline-none"
          >
            <option value="todas">Todas las zonas</option>
            {zoneOptions.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </label>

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
        {errorMessage && (
          <div
            role="alert"
            className="bg-error-container text-on-error-container border border-error/30 rounded-md px-lg py-md font-body text-body-md"
          >
            {errorMessage}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col gap-md" aria-busy="true">
            {[1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="bg-surface border border-border rounded-md p-lg flex gap-md animate-pulse"
              >
                <div className="w-20 h-20 rounded-md bg-surface-subtle shrink-0" />
                <div className="flex-1 flex flex-col gap-sm">
                  <div className="h-5 w-24 rounded-full bg-surface-subtle" />
                  <div className="h-5 w-3/4 rounded-sm bg-surface-subtle" />
                  <div className="h-4 w-1/2 rounded-sm bg-surface-subtle" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleCards.length === 0 ? (
          <div className="bg-surface border border-border rounded-md p-xl text-center flex flex-col items-center gap-sm">
            <span className="material-symbols-outlined text-4xl text-primary" aria-hidden="true">
              engineering
            </span>
            <p className="font-title text-title-md text-on-surface">
              Sin asignaciones en esta bandeja
            </p>
            <p className="font-body text-body-md text-on-surface-variant">
              Cuando el panel municipal asigne reportes a {getCrewNameById(activeCrewId)}, aparecerán
              aquí automáticamente.
            </p>
          </div>
        ) : (
          <div role="tabpanel" className="flex flex-col gap-md">
            {visibleCards.map((item) => {
              const tab = mapStatusToCrewTab(item.status);
              const badge =
                tab === "ejecucion"
                  ? {
                      label: "En ejecución",
                      container: "bg-accent-container text-on-accent-container",
                      dot: "bg-accent",
                      meta: formatDateLabel(item.updatedAt),
                    }
                  : tab === "completados"
                    ? {
                        label: "Completado",
                        container: "bg-success-container text-on-success-container",
                        dot: "bg-success",
                        meta: formatDateLabel(item.updatedAt),
                      }
                    : {
                        label: item.priority,
                        ...PRIORITY_BADGE[item.priority],
                        meta: formatDateLabel(item.createdAt),
                      };

              return (
                <Link
                  key={item.id}
                  href={`/cuadrilla/asignaciones/${item.id}`}
                  className="bg-surface border border-border rounded-md p-lg shadow-sm flex gap-md items-start hover:border-primary transition-colors duration-state-change"
                >
                  {item.beforeImageUrl ? (
                    <img
                      src={item.beforeImageUrl}
                      alt={item.title}
                      className="w-20 h-20 rounded-md object-cover shrink-0 border border-border"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0 border border-border">
                      <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                        {TYPE_ICON[item.type]}
                      </span>
                    </div>
                  )}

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
                      <span className="truncate">{item.location.address}</span>
                    </p>

                    <div className="flex items-center gap-xs pt-xs">
                      <span className="inline-flex items-center gap-xs rounded-full bg-surface-subtle border border-border px-sm py-0.5 font-label text-label-sm text-on-surface-variant">
                        <span className="material-symbols-outlined text-xs text-primary" aria-hidden="true">
                          location_on
                        </span>
                        <span>{item.location.zone}</span>
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <MobileBottomNav items={crewNavItems("asignaciones")} ariaLabel="Navegación de cuadrilla" />
    </div>
  );
}

export default function CuadrillaAsignacionesPage() {
  return (
    <RequireAuth allowedRoles={["crew", "admin"]} loginHref="/">
      <CuadrillaAsignacionesContent />
    </RequireAuth>
  );
}
