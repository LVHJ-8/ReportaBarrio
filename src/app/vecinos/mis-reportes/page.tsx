"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { citizenNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { RequireAuth } from "@/components/RequireAuth";
import { StatusChip } from "@/components/StatusChip";
import { getZoneFilterOptions, type ReportRecord, type ReportStatus } from "@/domain/report";
import { subscribeNotifications } from "@/lib/firebase/notificationsRepository";
import { subscribeReportsByReporter } from "@/lib/firebase/reportsRepository";

const FILTERS: Array<{ label: string; value: "todos" | ReportStatus }> = [
  { label: "Todos", value: "todos" },
  { label: "Recibido", value: "Recibido" },
  { label: "En revisión", value: "En revisión" },
  { label: "Asignado", value: "Asignado" },
  { label: "En proceso", value: "En proceso" },
  { label: "Resuelto", value: "Resuelto" },
];

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function MisReportesContent() {
  const { user, signOut } = useAuth();
  const [activeFilter, setActiveFilter] = useState<"todos" | ReportStatus>("todos");
  const [zoneFilter, setZoneFilter] = useState<string>("todas");
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loadingReports, setLoadingReports] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoadingReports(true);
    setErrorMessage(null);

    const unsubReports = subscribeReportsByReporter(
      user.uid,
      (items) => {
        setReports(items);
        setLoadingReports(false);
      },
      (err) => {
        setErrorMessage(err.message || "Error al cargar tus reportes.");
        setLoadingReports(false);
      }
    );

    const unsubNotifications = subscribeNotifications(user.uid, (items) => {
      setUnreadNotifications(items.filter((item) => !item.read).length);
    });

    return () => {
      unsubReports();
      unsubNotifications();
    };
  }, [user]);

  const zoneOptions = getZoneFilterOptions(reports);

  const visibleReports = reports.filter((r) => {
    const matchStatus = activeFilter === "todos" || r.status === activeFilter;
    const matchZone = zoneFilter === "todas" || r.location.zone === zoneFilter;
    return matchStatus && matchZone;
  });

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto relative">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg pt-xl pb-md flex flex-col gap-md">
        <div className="flex items-center justify-between gap-md">
          <h1 className="font-headline text-headline-lg text-on-surface">Mis reportes</h1>
          <div className="flex items-center gap-sm">
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {visibleReports.length} reportes
            </span>
            <Link
              href="/vecinos/notificaciones"
              aria-label="Ver notificaciones"
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-border text-on-surface hover:bg-surface-subtle transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                notifications
              </span>
              {unreadNotifications > 0 && (
                <span
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent"
                  aria-hidden="true"
                />
              )}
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

        <label className="flex items-center justify-between gap-sm bg-background border border-border rounded-md px-md py-xs">
          <span className="font-label text-label-sm text-on-surface-variant shrink-0">
            Distrito:
          </span>
          <select
            aria-label="Filtrar reportes por distrito o zona"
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

        {loadingReports ? (
          <div className="flex flex-col gap-md" aria-busy="true">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="bg-surface border border-border rounded-md p-lg flex gap-lg animate-pulse"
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
        ) : visibleReports.length === 0 ? (
          <div className="bg-surface border border-border rounded-md p-xl text-center flex flex-col items-center gap-md">
            <span className="material-symbols-outlined text-4xl text-primary" aria-hidden="true">
              assignment_add
            </span>
            <p className="font-title text-title-md text-on-surface">
              {activeFilter === "todos" && zoneFilter === "todas"
                ? "Aún no tienes reportes registrados"
                : "Sin reportes con estos filtros"}
            </p>
            <p className="font-body text-body-md text-on-surface-variant">
              {activeFilter === "todos" && zoneFilter === "todas"
                ? "Reporta un bache, luminaria o desagüe en tu barrio para seguir su atención en vivo."
                : "Cambia el estado o distrito seleccionado, o toca el botón + para crear un nuevo reporte."}
            </p>
            <Link
              href="/vecinos/nuevo-reporte"
              className="inline-flex items-center justify-center gap-xs bg-primary text-on-primary rounded-xl px-xl py-md font-label text-label-md"
            >
              Crear reporte
            </Link>
          </div>
        ) : (
          visibleReports.map((report) => (
            <Link
              key={report.id}
              href={`/vecinos/reportes/${report.id}`}
              className="bg-surface border border-border rounded-md p-lg shadow-sm flex gap-lg items-start hover:border-primary transition-colors duration-state-change"
            >
              {report.beforeImageUrl ? (
                <img
                  src={report.beforeImageUrl}
                  alt={report.title}
                  className="w-20 h-20 rounded-md object-cover shrink-0 border border-border"
                />
              ) : (
                <div className="w-20 h-20 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0 border border-border">
                  <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                    report_problem
                  </span>
                </div>
              )}

              <div className="flex-1 min-w-0 flex flex-col gap-xs">
                <div className="flex items-center justify-between gap-sm">
                  <StatusChip status={report.status} />
                  <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                    {formatRelativeDate(report.createdAt)}
                  </span>
                </div>

                <h2 className="font-title text-title-md text-on-surface text-pretty">
                  {report.title}
                </h2>

                <p className="font-body text-body-md text-on-surface-variant flex items-center gap-xs">
                  <span className="material-symbols-outlined text-base shrink-0" aria-hidden="true">
                    location_on
                  </span>
                  <span className="truncate">
                    {report.location.address} · {report.location.zone}
                  </span>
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

export default function MisReportesPage() {
  return (
    <RequireAuth allowedRoles={["citizen", "admin"]} loginHref="/">
      <MisReportesContent />
    </RequireAuth>
  );
}
