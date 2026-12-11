"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AdminSidebar, AdminTopBar } from "@/components/AdminShell";
import { RequireAuth } from "@/components/RequireAuth";
import { StatusChip } from "@/components/StatusChip";
import {
  computeReportStats,
  getZoneFilterOptions,
  REPORT_TYPES,
  type ReportRecord,
} from "@/domain/report";
import { subscribeAllReports } from "@/lib/firebase/reportsRepository";
import { CREWS_DATA } from "@/lib/mockData";

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AdminDashboardContent() {
  const [search, setSearch] = useState("");
  const [zoneFilter, setZoneFilter] = useState("Todas las zonas");
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeAllReports(
      (items) => {
        setReports(items);
        setLoading(false);
        setErrorMessage(null);
      },
      (err) => {
        setErrorMessage(err.message || "Error al cargar los reportes desde Firestore.");
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const zoneOptions = useMemo(() => getZoneFilterOptions(reports), [reports]);

  const zoneFilteredReports = useMemo(
    () =>
      zoneFilter === "Todas las zonas"
        ? reports
        : reports.filter((r) => r.location.zone === zoneFilter),
    [reports, zoneFilter]
  );

  const stats = useMemo(() => computeReportStats(zoneFilteredReports), [zoneFilteredReports]);

  const kpiCards = useMemo(
    () => [
      {
        label: "Recibidos / Revisión",
        value: String(stats.byStatus.Recibido + stats.byStatus["En revisión"]),
        badge: `${stats.urgentOpen} urgentes`,
        icon: "inbox",
        iconBg: "bg-recibido-container text-on-recibido-container",
        badgeStyle: "text-on-recibido-container bg-recibido-container",
      },
      {
        label: "En proceso / Asignados",
        value: String(stats.byStatus["En proceso"] + stats.byStatus.Asignado),
        badge: `${CREWS_DATA.length} cuadrillas`,
        icon: "engineering",
        iconBg: "bg-accent-container text-on-accent-container",
        badgeStyle: "text-on-accent-container bg-accent-container",
      },
      {
        label: "Resueltos",
        value: String(stats.byStatus.Resuelto),
        badge: `${stats.total > 0 ? Math.round((stats.byStatus.Resuelto / stats.total) * 100) : 0}% del total`,
        icon: "check_circle",
        iconBg: "bg-success-container text-on-success-container",
        badgeStyle: "text-on-success-container bg-success-container",
      },
      {
        label: "Total en Firestore",
        value: String(stats.total),
        badge: "En vivo",
        icon: "schedule",
        iconBg: "bg-primary-container text-on-primary-container",
        badgeStyle: "text-on-primary-container bg-primary-container",
      },
    ],
    [stats]
  );

  const damageBars = useMemo(() => {
    const maxCount = Math.max(
      1,
      ...REPORT_TYPES.map((type) => zoneFilteredReports.filter((r) => r.type === type).length)
    );
    const colors = ["bg-primary", "bg-accent", "bg-primary", "bg-recibido", "bg-warning", "bg-border-strong"];
    return REPORT_TYPES.slice(0, 5).map((type, idx) => {
      const count = zoneFilteredReports.filter((r) => r.type === type).length;
      const pct = Math.round((count / maxCount) * 100);
      return {
        label: type,
        count,
        pct,
        colorClass: colors[idx % colors.length],
      };
    });
  }, [zoneFilteredReports]);

  const donutLegend = useMemo(() => {
    const total = Math.max(stats.total, 1);
    return [
      {
        label: "Resueltos",
        pct: Math.round((stats.byStatus.Resuelto / total) * 100),
        dot: "bg-success",
        stroke: "#2E9E5B",
      },
      {
        label: "En proceso",
        pct: Math.round((stats.byStatus["En proceso"] / total) * 100),
        dot: "bg-accent",
        stroke: "#F28C28",
      },
      {
        label: "Asignados",
        pct: Math.round((stats.byStatus.Asignado / total) * 100),
        dot: "bg-primary",
        stroke: "#1E5AA8",
      },
      {
        label: "Recibido / Revisión",
        pct: Math.round(
          ((stats.byStatus.Recibido + stats.byStatus["En revisión"]) / total) * 100
        ),
        dot: "bg-warning",
        stroke: "#E8A317",
      },
    ];
  }, [stats]);

  const latestRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return zoneFilteredReports
      .filter((r) => {
        if (!q) return true;
        return (
          r.code.toLowerCase().includes(q) ||
          r.location.address.toLowerCase().includes(q) ||
          r.location.zone.toLowerCase().includes(q) ||
          r.crewName.toLowerCase().includes(q) ||
          r.type.toLowerCase().includes(q)
        );
      })
      .slice(0, 6);
  }, [zoneFilteredReports, search]);

  let cumulativeOffset = 0;

  return (
    <div className="min-h-screen w-full flex bg-background">
      <AdminSidebar active="dashboard" />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopBar showSearch searchValue={search} onSearchChange={setSearch} />

        <main className="flex-1 p-2xl flex flex-col gap-xl max-w-7xl w-full mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-md">
            <h1 className="font-headline text-headline-lg text-on-surface">Resumen operativo</h1>
            <div className="flex items-center gap-md">
              <select
                aria-label="Filtrar resumen por distrito"
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value)}
                className="bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option>Todas las zonas</option>
                {zoneOptions.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
              <span className="font-body text-body-md text-on-surface-variant">
                {loading ? "Sincronizando con Firestore…" : "Conectado en tiempo real"}
              </span>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="bg-error-container text-on-error-container border border-error/30 rounded-md px-lg py-md font-body text-body-md"
            >
              {errorMessage}
            </div>
          )}

          <section
            aria-label="Indicadores clave"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg items-stretch"
          >
            {kpiCards.map((kpi) => (
              <article
                key={kpi.label}
                className="bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col justify-between gap-md"
              >
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">
                    {kpi.label}
                  </span>
                  <span className={`w-9 h-9 rounded-md ${kpi.iconBg} flex items-center justify-center`}>
                    <span className="material-symbols-outlined text-xl" aria-hidden="true">
                      {kpi.icon}
                    </span>
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-sm">
                  <span className="font-display text-display-lg text-on-surface tabular-nums">
                    {kpi.value}
                  </span>
                  <span className={`font-label text-label-sm ${kpi.badgeStyle} rounded-full px-sm py-xs`}>
                    {kpi.badge}
                  </span>
                </div>
              </article>
            ))}
          </section>

          <section
            aria-label="Gráficos de reportes"
            className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-stretch"
          >
            <article className="lg:col-span-6 bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-lg">
              <h2 className="font-title text-title-md text-on-surface">
                Reportes por tipo de daño
              </h2>

              <div className="flex flex-col gap-md flex-1 justify-center">
                {damageBars.map((bar) => (
                  <div key={bar.label} className="flex flex-col gap-xs">
                    <div className="flex justify-between text-body-md">
                      <span className="font-body text-on-surface">{bar.label}</span>
                      <span className="font-label text-label-md text-on-surface tabular-nums">
                        {bar.count}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-surface-subtle rounded-full overflow-hidden">
                      <div
                        className={`h-full ${bar.colorClass} rounded-full transition-all`}
                        style={{ width: `${bar.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="lg:col-span-6 bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-lg">
              <h2 className="font-title text-title-md text-on-surface">Estado de reportes</h2>

              <div className="flex items-center gap-xl my-auto">
                <div className="relative w-36 h-36 shrink-0">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90" aria-hidden="true">
                    <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E5E7EB" strokeWidth="4.5" />
                    {donutLegend.map((seg) => {
                      const dash = `${seg.pct} ${100 - seg.pct}`;
                      const offset = -cumulativeOffset;
                      cumulativeOffset += seg.pct;
                      return (
                        <circle
                          key={seg.label}
                          cx="18"
                          cy="18"
                          r="15.915"
                          fill="none"
                          stroke={seg.stroke}
                          strokeWidth="4.5"
                          strokeDasharray={dash}
                          strokeDashoffset={offset}
                        />
                      );
                    })}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-title text-title-lg text-on-surface tabular-nums">
                      {stats.total}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant">Total</span>
                  </div>
                </div>

                <ul className="flex flex-col gap-sm flex-1">
                  {donutLegend.map((item) => (
                    <li key={item.label} className="flex items-center justify-between gap-sm">
                      <span className="flex items-center gap-xs">
                        <span className={`w-2.5 h-2.5 rounded-full ${item.dot} shrink-0`} />
                        <span className="font-body text-body-md text-on-surface">{item.label}</span>
                      </span>
                      <span className="font-label text-label-md text-on-surface tabular-nums">
                        {item.pct}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </section>

          <section className="bg-surface border border-border rounded-md shadow-sm overflow-hidden flex flex-col">
            <div className="px-xl py-lg border-b border-border flex items-center justify-between gap-md">
              <h2 className="font-title text-title-lg text-on-surface">Últimos reportes</h2>
              <Link
                href="/admin/reportes"
                className="font-label text-label-md text-primary hover:underline"
              >
                Ver todos
              </Link>
            </div>

            {latestRows.length === 0 ? (
              <div className="p-xl text-center font-body text-body-md text-on-surface-variant">
                {loading ? "Cargando reportes…" : "No hay reportes que coincidan con la búsqueda."}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-background border-b border-border">
                      <th className="px-xl py-md font-label text-label-md text-on-surface-variant">
                        Folio
                      </th>
                      <th className="px-xl py-md font-label text-label-md text-on-surface-variant">
                        Incidencia
                      </th>
                      <th className="px-xl py-md font-label text-label-md text-on-surface-variant">
                        Ubicación
                      </th>
                      <th className="px-xl py-md font-label text-label-md text-on-surface-variant">
                        Cuadrilla
                      </th>
                      <th className="px-xl py-md font-label text-label-md text-on-surface-variant">
                        Estado
                      </th>
                      <th className="px-xl py-md font-label text-label-md text-on-surface-variant">
                        Fecha
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {latestRows.map((row) => (
                      <tr
                        key={row.id}
                        className="hover:bg-background/60 transition-colors duration-state-change"
                      >
                        <td className="px-xl py-md font-mono text-mono-sm text-primary tabular-nums">
                          <Link href={`/admin/reportes/${row.id}`} className="hover:underline">
                            {row.code}
                          </Link>
                        </td>
                        <td className="px-xl py-md font-title text-title-md text-on-surface">
                          {row.type}
                        </td>
                        <td className="px-xl py-md font-body text-body-md text-on-surface-variant">
                          <div className="flex flex-col">
                            <span>{row.location.address}</span>
                            <span className="font-label text-label-sm text-on-surface-variant">
                              {row.location.zone}
                            </span>
                          </div>
                        </td>
                        <td
                          className={`px-xl py-md font-body text-body-md ${
                            row.crewName === "Sin asignar"
                              ? "text-on-surface-variant"
                              : "text-on-surface"
                          }`}
                        >
                          {row.crewName}
                        </td>
                        <td className="px-xl py-md">
                          <StatusChip status={row.status} />
                        </td>
                        <td className="px-xl py-md font-body text-body-md text-on-surface-variant tabular-nums">
                          {formatShortDate(row.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <RequireAuth allowedRoles={["admin"]} loginHref="/admin/acceso">
      <AdminDashboardContent />
    </RequireAuth>
  );
}
