"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminSidebar, AdminTopBar } from "@/components/AdminShell";
import { StatusChip } from "@/components/StatusChip";
import { computeReportStats } from "@/domain/report";
import { ADMIN_REPORTS, CREWS_DATA } from "@/lib/mockData";

const REPORT_STATS = computeReportStats(ADMIN_REPORTS);

const KPI_CARDS = [
  {
    label: "Recibidos / Revisión",
    value: String(REPORT_STATS.byStatus.Recibido + REPORT_STATS.byStatus["En revisión"]),
    badge: `${REPORT_STATS.urgentOpen} urgentes`,
    icon: "inbox",
    iconBg: "bg-recibido-container text-on-recibido-container",
    badgeStyle: "text-on-recibido-container bg-recibido-container",
    valueClass: "font-display text-display-lg",
  },
  {
    label: "En proceso",
    value: String(REPORT_STATS.byStatus["En proceso"] + REPORT_STATS.byStatus.Asignado),
    badge: `${CREWS_DATA.length} cuadrillas`,
    icon: "engineering",
    iconBg: "bg-accent-container text-on-accent-container",
    badgeStyle: "text-on-accent-container bg-accent-container",
    valueClass: "font-display text-display-lg",
  },
  {
    label: "Resueltos",
    value: String(REPORT_STATS.byStatus.Resuelto),
    badge: `${Math.round((REPORT_STATS.byStatus.Resuelto / Math.max(REPORT_STATS.total, 1)) * 100)}% del total`,
    icon: "check_circle",
    iconBg: "bg-success-container text-on-success-container",
    badgeStyle: "text-on-success-container bg-success-container",
    valueClass: "font-display text-display-lg",
  },
  {
    label: "Total activos",
    value: String(REPORT_STATS.total),
    badge: "Distrito Lince",
    icon: "schedule",
    iconBg: "bg-primary-container text-on-primary-container",
    badgeStyle: "text-on-primary-container bg-primary-container",
    valueClass: "font-display text-display-lg",
  },
];

const DAMAGE_BARS = [
  { label: "Baches", count: 64, widthClass: "w-4/5", colorClass: "bg-primary" },
  { label: "Luminarias", count: 48, widthClass: "w-3/5", colorClass: "bg-accent" },
  { label: "Desagües", count: 32, widthClass: "w-2/5", colorClass: "bg-primary" },
  { label: "Veredas", count: 19, widthClass: "w-1/4", colorClass: "bg-recibido" },
  { label: "Semáforos", count: 11, widthClass: "w-1/6", colorClass: "bg-warning" },
];

const DONUT_LEGEND = [
  { label: "Resueltos", pct: "58%", dot: "bg-success" },
  { label: "En proceso", pct: "18%", dot: "bg-accent" },
  { label: "Asignados", pct: "14%", dot: "bg-primary" },
  { label: "En revisión", pct: "10%", dot: "bg-warning" },
];

export default function AdminDashboardPage() {
  const [search, setSearch] = useState("");
  const latestRows = ADMIN_REPORTS.slice(0, 5).filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.id.toLowerCase().includes(q) ||
      r.address.toLowerCase().includes(q) ||
      r.crew.toLowerCase().includes(q) ||
      r.shortTitle.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen w-full flex bg-background">
      <AdminSidebar active="dashboard" />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopBar showSearch searchValue={search} onSearchChange={setSearch} />

        <main className="flex-1 p-2xl flex flex-col gap-xl max-w-7xl w-full mx-auto">
          <div className="flex items-center justify-between gap-md">
            <h1 className="font-headline text-headline-lg text-on-surface">Resumen operativo</h1>
            <span className="font-body text-body-md text-on-surface-variant">
              Actualizado hoy, 13:40
            </span>
          </div>

          <section
            aria-label="Indicadores clave"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg items-stretch"
          >
            {KPI_CARDS.map((kpi) => (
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
                  <span className={`${kpi.valueClass} text-on-surface tabular-nums`}>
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
            <article className="lg:col-span-4 bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-lg">
              <h2 className="font-title text-title-md text-on-surface">
                Reportes por tipo de daño
              </h2>

              <div className="flex flex-col gap-md flex-1 justify-center">
                {DAMAGE_BARS.map((bar) => (
                  <div key={bar.label} className="flex flex-col gap-xs">
                    <div className="flex justify-between text-body-md">
                      <span className="font-body text-on-surface">{bar.label}</span>
                      <span className="font-label text-label-md text-on-surface tabular-nums">
                        {bar.count}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-surface-subtle rounded-full overflow-hidden">
                      <div className={`h-full ${bar.colorClass} rounded-full ${bar.widthClass}`} />
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="lg:col-span-4 bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-lg">
              <h2 className="font-title text-title-md text-on-surface">Estado de reportes</h2>

              <div className="flex items-center gap-xl my-auto">
                <div className="relative w-36 h-36 shrink-0">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90" aria-hidden="true">
                    <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E5E7EB" strokeWidth="4.5" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="none"
                      stroke="#2E9E5B"
                      strokeWidth="4.5"
                      strokeDasharray="58 42"
                      strokeDashoffset="0"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="none"
                      stroke="#F28C28"
                      strokeWidth="4.5"
                      strokeDasharray="18 82"
                      strokeDashoffset="-58"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="none"
                      stroke="#1E5AA8"
                      strokeWidth="4.5"
                      strokeDasharray="14 86"
                      strokeDashoffset="-76"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="none"
                      stroke="#E8A317"
                      strokeWidth="4.5"
                      strokeDasharray="10 90"
                      strokeDashoffset="-90"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-title text-title-lg text-on-surface tabular-nums">
                      {REPORT_STATS.total}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant">Total</span>
                  </div>
                </div>

                <ul className="flex flex-col gap-sm flex-1">
                  {DONUT_LEGEND.map((item) => (
                    <li key={item.label} className="flex items-center justify-between gap-sm">
                      <span className="flex items-center gap-xs">
                        <span className={`w-2.5 h-2.5 rounded-full ${item.dot} shrink-0`} />
                        <span className="font-body text-body-md text-on-surface">{item.label}</span>
                      </span>
                      <span className="font-label text-label-md text-on-surface tabular-nums">
                        {item.pct}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            <article className="lg:col-span-4 bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-lg">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-on-surface">Reportes por semana</h2>
                <span className="font-label text-label-sm text-on-surface-variant">
                  Últimas 6 sem.
                </span>
              </div>

              <div className="flex-1 flex flex-col justify-end gap-sm">
                <svg viewBox="0 0 320 140" className="w-full h-36" aria-hidden="true">
                  <line x1="0" y1="20" x2="320" y2="20" stroke="#E5E7EB" strokeDasharray="4 4" />
                  <line x1="0" y1="65" x2="320" y2="65" stroke="#E5E7EB" strokeDasharray="4 4" />
                  <line x1="0" y1="110" x2="320" y2="110" stroke="#E5E7EB" />
                  <path
                    d="M16 96 L74 78 L132 84 L190 52 L248 60 L304 30 L304 110 L16 110 Z"
                    fill="#ECF0FF"
                  />
                  <path
                    d="M16 96 L74 78 L132 84 L190 52 L248 60 L304 30"
                    fill="none"
                    stroke="#1E5AA8"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="16" cy="96" r="4" fill="#1E5AA8" />
                  <circle cx="74" cy="78" r="4" fill="#1E5AA8" />
                  <circle cx="132" cy="84" r="4" fill="#1E5AA8" />
                  <circle cx="190" cy="52" r="4" fill="#1E5AA8" />
                  <circle cx="248" cy="60" r="4" fill="#1E5AA8" />
                  <circle cx="304" cy="30" r="5" fill="#F28C28" stroke="#FFFFFF" strokeWidth="2" />
                </svg>
                <div className="grid grid-cols-6 text-center">
                  {["S1", "S2", "S3", "S4", "S5", "S6"].map((w, idx) => (
                    <span
                      key={w}
                      className={`font-label text-label-sm ${
                        idx === 5 ? "text-primary" : "text-on-surface-variant"
                      }`}
                    >
                      {w}
                    </span>
                  ))}
                </div>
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
                        <Link href={`/admin/reportes/${row.slug}`} className="hover:underline">
                          {row.id}
                        </Link>
                      </td>
                      <td className="px-xl py-md font-title text-title-md text-on-surface">
                        {row.title.split(" – ")[0]}
                      </td>
                      <td className="px-xl py-md font-body text-body-md text-on-surface-variant">
                        {row.address}
                      </td>
                      <td
                        className={`px-xl py-md font-body text-body-md ${
                          row.crew === "Sin asignar" ? "text-on-surface-variant" : "text-on-surface"
                        }`}
                      >
                        {row.crew}
                      </td>
                      <td className="px-xl py-md">
                        <StatusChip status={row.status} />
                      </td>
                      <td className="px-xl py-md font-body text-body-md text-on-surface-variant tabular-nums">
                        {row.relativeTime}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
