"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AdminSidebar, AdminTopBar } from "@/components/AdminShell";
import { RequireAuth } from "@/components/RequireAuth";
import { PriorityChip, StatusChip } from "@/components/StatusChip";
import {
  getZoneFilterOptions,
  REPORT_STATUSES,
  type ReportRecord,
  type ReportStatus,
} from "@/domain/report";
import { subscribeAllReports, subscribeReportsByStatus } from "@/lib/firebase/reportsRepository";

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function AdminReportesContent() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Estado: Todos" | ReportStatus>("Estado: Todos");
  const [typeFilter, setTypeFilter] = useState("Tipo: Todos");
  const [zoneFilter, setZoneFilter] = useState("Zona: Todas");
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setErrorMessage(null);

    const onData = (items: ReportRecord[]) => {
      setReports(items);
      setLoading(false);
    };
    const onErr = (err: Error) => {
      setErrorMessage(err.message || "No se pudieron leer los reportes.");
      setLoading(false);
    };

    const unsubscribe =
      statusFilter === "Estado: Todos"
        ? subscribeAllReports(onData, onErr)
        : subscribeReportsByStatus(statusFilter, onData, onErr);

    return () => unsubscribe();
  }, [statusFilter]);

  const zoneOptions = useMemo(() => getZoneFilterOptions(reports), [reports]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((row) => {
      const matchSearch =
        !q ||
        row.code.toLowerCase().includes(q) ||
        row.location.address.toLowerCase().includes(q) ||
        row.reporterName.toLowerCase().includes(q) ||
        row.crewName.toLowerCase().includes(q);
      const matchType = typeFilter === "Tipo: Todos" || row.type === typeFilter;
      const matchZone = zoneFilter === "Zona: Todas" || row.location.zone === zoneFilter;
      return matchSearch && matchType && matchZone;
    });
  }, [reports, search, typeFilter, zoneFilter]);

  function handleExportCsv() {
    const header = "ID,Tipo,Direccion,Zona,Reportado por,Prioridad,Estado,Cuadrilla,Fecha\n";
    const lines = filtered
      .map(
        (r) =>
          `"${r.code}","${r.type}","${r.location.address}","${r.location.zone}","${r.reporterName}","${r.priority}","${r.status}","${r.crewName}","${formatShortDate(r.createdAt)}"`
      )
      .join("\n");
    const blob = new Blob([header + lines], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "reportes-reportabarrio.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen w-full flex bg-background">
      <AdminSidebar active="reportes" />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopBar title="Reportes" />

        <main className="flex-1 p-2xl flex flex-col gap-xl max-w-7xl w-full mx-auto">
          {errorMessage && (
            <div
              role="alert"
              className="bg-error-container text-on-error-container border border-error/30 rounded-md px-lg py-md font-body text-body-md"
            >
              {errorMessage}
            </div>
          )}

          <section
            aria-label="Filtros y acciones"
            className="bg-surface border border-border rounded-md p-lg shadow-sm flex flex-wrap items-center justify-between gap-md"
          >
            <div className="flex flex-wrap items-center gap-md flex-1">
              <label className="w-64 bg-background border border-border rounded-md px-md py-sm flex items-center gap-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                <span
                  className="material-symbols-outlined text-xl text-on-surface-variant shrink-0"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar folio o dirección..."
                  aria-label="Buscar reportes"
                  className="w-full bg-transparent border-0 p-0 text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:ring-0 focus:outline-none"
                />
              </label>

              <select
                aria-label="Filtrar por estado"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "Estado: Todos" | ReportStatus)
                }
                className="bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="Estado: Todos">Estado: Todos</option>
                {REPORT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrar por tipo"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option>Tipo: Todos</option>
                <option>Bache</option>
                <option>Luminaria</option>
                <option>Desagüe</option>
                <option>Vereda</option>
                <option>Semáforo</option>
                <option>Otro</option>
              </select>

              <select
                aria-label="Filtrar por zona"
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value)}
                className="bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option>Zona: Todas</option>
                {zoneOptions.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-md shrink-0">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center justify-center gap-xs bg-surface text-primary border border-border-strong rounded-xl px-lg py-sm hover:bg-primary-container transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  download
                </span>
                <span className="font-label text-label-md">Exportar</span>
              </button>

              <Link
                href="/admin/crear-reporte"
                className="inline-flex items-center justify-center gap-xs bg-primary text-on-primary rounded-xl px-lg py-sm shadow-sm hover:opacity-95 transition-opacity duration-state-change"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  add
                </span>
                <span className="font-label text-label-md">Crear reporte</span>
              </Link>
            </div>
          </section>

          <section className="bg-surface border border-border rounded-md shadow-sm overflow-hidden flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-background border-b border-border">
                    <th className="px-lg py-md font-label text-label-sm text-on-surface-variant">ID</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Foto</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Tipo</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Dirección</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">
                      Reportado por
                    </th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Prioridad</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Estado</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Cuadrilla</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Fecha</th>
                    <th className="px-lg py-md font-label text-label-sm text-on-surface-variant text-right">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={10}
                        className="px-xl py-xl text-center font-body text-body-md text-on-surface-variant"
                      >
                        Cargando reportes desde Firestore…
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={10}
                        className="px-xl py-xl text-center font-body text-body-md text-on-surface-variant"
                      >
                        No hay reportes con los filtros seleccionados.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((row) => (
                      <tr
                        key={row.id}
                        className="hover:bg-background/60 transition-colors duration-state-change"
                      >
                        <td className="px-lg py-md font-mono text-mono-sm text-primary tabular-nums whitespace-nowrap">
                          <Link href={`/admin/reportes/${row.id}`} className="hover:underline">
                            {row.code}
                          </Link>
                        </td>
                        <td className="px-md py-md">
                          {row.beforeImageUrl ? (
                            <img
                              src={row.beforeImageUrl}
                              alt={row.type}
                              className="w-10 h-10 rounded-sm object-cover border border-border"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-sm bg-primary-container text-primary flex items-center justify-center border border-border">
                              <span className="material-symbols-outlined text-base" aria-hidden="true">
                                photo_camera
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="px-md py-md font-body text-body-md text-on-surface whitespace-nowrap">
                          {row.type}
                        </td>
                        <td className="px-md py-md font-body text-body-md text-on-surface">
                          <div className="flex flex-col">
                            <span>{row.location.address}</span>
                            <span className="font-label text-label-sm text-on-surface-variant">
                              {row.location.zone}
                            </span>
                          </div>
                        </td>
                        <td className="px-md py-md font-body text-body-md text-on-surface-variant whitespace-nowrap">
                          {row.reporterName}
                        </td>
                        <td className="px-md py-md">
                          <PriorityChip priority={row.priority} />
                        </td>
                        <td className="px-md py-md">
                          <StatusChip status={row.status} />
                        </td>
                        <td
                          className={`px-md py-md font-body text-body-md whitespace-nowrap ${
                            row.crewName === "Sin asignar"
                              ? "text-on-surface-variant"
                              : "text-on-surface"
                          }`}
                        >
                          {row.crewName}
                        </td>
                        <td className="px-md py-md font-body text-body-md text-on-surface-variant tabular-nums whitespace-nowrap">
                          {formatShortDate(row.createdAt)}
                        </td>
                        <td className="px-lg py-md text-right whitespace-nowrap">
                          <Link
                            href={`/admin/reportes/${row.id}`}
                            aria-label="Ver detalle"
                            className="inline-flex p-xs rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-subtle"
                          >
                            <span className="material-symbols-outlined text-lg">visibility</span>
                          </Link>
                          <Link
                            href={`/admin/reportes/${row.id}`}
                            aria-label="Editar reporte"
                            className="inline-flex p-xs rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-subtle"
                          >
                            <span className="material-symbols-outlined text-lg">edit</span>
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <footer className="px-xl py-md border-t border-border bg-surface flex items-center justify-between gap-md">
              <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                Mostrando {filtered.length} de {reports.length} reportes
              </span>
            </footer>
          </section>
        </main>
      </div>
    </div>
  );
}

export default function AdminReportesPage() {
  return (
    <RequireAuth allowedRoles={["admin"]} loginHref="/admin/acceso">
      <AdminReportesContent />
    </RequireAuth>
  );
}
