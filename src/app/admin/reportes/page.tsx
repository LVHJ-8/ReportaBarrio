"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AdminSidebar, AdminTopBar } from "@/components/AdminShell";
import { useAuth } from "@/components/AuthProvider";
import { RequireAuth } from "@/components/RequireAuth";
import {
  getZoneFilterOptions,
  normalizeCuscoZone,
  REPORT_PRIORITIES,
  REPORT_STATUSES,
  type ReportPriority,
  type ReportRecord,
  type ReportStatus,
} from "@/domain/report";
import {
  deleteReportByAdmin,
  subscribeAllReports,
  subscribeReportsByStatus,
  updateReportByAdmin,
} from "@/lib/firebase/reportsRepository";

const PRIORITY_SELECT_CLASS: Record<ReportPriority, string> = {
  Urgente: "bg-error-container text-on-error-container border-error/30",
  Normal: "bg-primary-container text-on-primary-container border-primary/30",
  Baja: "bg-recibido-container text-on-recibido-container border-recibido/30",
};

const STATUS_SELECT_CLASS: Record<ReportStatus, string> = {
  Recibido: "bg-recibido-container text-on-recibido-container border-recibido/30",
  "En revisión": "bg-warning-container text-on-warning-container border-warning/30",
  Asignado: "bg-primary-container text-on-primary-container border-primary/30",
  "En proceso": "bg-accent-container text-on-accent-container border-accent/30",
  Resuelto: "bg-success-container text-on-success-container border-success/30",
};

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
  const { profile, user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Estado: Todos" | ReportStatus>("Estado: Todos");
  const [typeFilter, setTypeFilter] = useState("Tipo: Todos");
  const [zoneFilter, setZoneFilter] = useState("Zona: Todas");
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [updatingReportId, setUpdatingReportId] = useState<string | null>(null);
  const [reportToDelete, setReportToDelete] = useState<ReportRecord | null>(null);
  const [deletingReport, setDeletingReport] = useState(false);

  const actorName = profile?.name ?? user?.displayName ?? "Administrador";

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
      const normalizedZone = normalizeCuscoZone(row.location.zone);
      const matchSearch =
        !q ||
        row.code.toLowerCase().includes(q) ||
        row.location.address.toLowerCase().includes(q) ||
        normalizedZone.toLowerCase().includes(q) ||
        row.reporterName.toLowerCase().includes(q) ||
        row.crewName.toLowerCase().includes(q);
      const matchType = typeFilter === "Tipo: Todos" || row.type === typeFilter;
      const matchZone = zoneFilter === "Zona: Todas" || normalizedZone === zoneFilter;
      return matchSearch && matchType && matchZone;
    });
  }, [reports, search, typeFilter, zoneFilter]);

  async function handleQuickUpdate(
    row: ReportRecord,
    changes: { nextPriority?: ReportPriority; nextStatus?: ReportStatus }
  ) {
    const nextPriority = changes.nextPriority ?? row.priority;
    const nextStatus = changes.nextStatus ?? row.status;
    if (nextPriority === row.priority && nextStatus === row.status) return;

    setErrorMessage(null);
    setActionFeedback(null);
    setUpdatingReportId(row.id);

    try {
      await updateReportByAdmin({
        reportId: row.id,
        currentStatus: row.status,
        nextStatus,
        currentPriority: row.priority,
        assignedCrewId: row.assignedCrewId,
        priority: nextPriority,
        zone: normalizeCuscoZone(row.location.zone),
        notes: row.notes ?? "",
        previousNotes: row.notes ?? "",
        actorName,
        reporterId: row.reporterId,
        reportCode: row.code,
        reportTitle: row.title,
      });

      setActionFeedback(
        changes.nextStatus
          ? `Estado de ${row.code} actualizado a "${nextStatus}".`
          : `Prioridad de ${row.code} actualizada a "${nextPriority}".`
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el reporte en Firestore."
      );
    } finally {
      setUpdatingReportId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!reportToDelete) return;
    setErrorMessage(null);
    setActionFeedback(null);
    setDeletingReport(true);

    try {
      const deletedCode = reportToDelete.code;
      await deleteReportByAdmin(reportToDelete.id);
      setReportToDelete(null);
      setActionFeedback(`Reporte ${deletedCode} eliminado permanentemente de Firestore.`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el reporte. Verifica permisos de administrador."
      );
    } finally {
      setDeletingReport(false);
    }
  }

  function handleExportCsv() {
    const header = "ID,Tipo,Direccion,Zona,Reportado por,Prioridad,Estado,Cuadrilla,Fecha\n";
    const lines = filtered
      .map(
        (r) =>
          `"${r.code}","${r.type}","${r.location.address}","${normalizeCuscoZone(r.location.zone)}","${r.reporterName}","${r.priority}","${r.status}","${r.crewName}","${formatShortDate(r.createdAt)}"`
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

          {actionFeedback && (
            <div
              role="status"
              className="bg-success-container text-on-success-container border border-success/30 rounded-md px-lg py-md font-body text-body-md"
            >
              {actionFeedback}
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
                    filtered.map((row) => {
                      const rowBusy = updatingReportId === row.id || deletingReport;
                      const districtLabel = normalizeCuscoZone(row.location.zone);

                      return (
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
                                <span
                                  className="material-symbols-outlined text-base"
                                  aria-hidden="true"
                                >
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
                                {districtLabel}
                              </span>
                            </div>
                          </td>
                          <td className="px-md py-md font-body text-body-md text-on-surface-variant whitespace-nowrap">
                            {row.reporterName}
                          </td>
                          <td className="px-md py-md whitespace-nowrap">
                            <select
                              aria-label={`Cambiar prioridad de ${row.code}`}
                              disabled={rowBusy}
                              value={row.priority}
                              onChange={(e) =>
                                void handleQuickUpdate(row, {
                                  nextPriority: e.target.value as ReportPriority,
                                })
                              }
                              className={`rounded-full border px-md py-xs font-label text-label-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 ${PRIORITY_SELECT_CLASS[row.priority]}`}
                            >
                              {REPORT_PRIORITIES.map((priorityOption) => (
                                <option
                                  key={priorityOption}
                                  value={priorityOption}
                                  className="bg-surface text-on-surface"
                                >
                                  {priorityOption}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-md py-md whitespace-nowrap">
                            <select
                              aria-label={`Cambiar estado de ${row.code}`}
                              disabled={rowBusy}
                              value={row.status}
                              onChange={(e) =>
                                void handleQuickUpdate(row, {
                                  nextStatus: e.target.value as ReportStatus,
                                })
                              }
                              className={`rounded-full border px-md py-xs font-label text-label-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 ${STATUS_SELECT_CLASS[row.status]}`}
                            >
                              {REPORT_STATUSES.map((statusOption) => (
                                <option
                                  key={statusOption}
                                  value={statusOption}
                                  className="bg-surface text-on-surface"
                                >
                                  {statusOption}
                                </option>
                              ))}
                            </select>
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
                              aria-label={`Ver detalle de ${row.code}`}
                              className="inline-flex p-xs rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-subtle"
                            >
                              <span className="material-symbols-outlined text-lg">visibility</span>
                            </Link>
                            <Link
                              href={`/admin/reportes/${row.id}`}
                              aria-label={`Editar ${row.code}`}
                              className="inline-flex p-xs rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-subtle"
                            >
                              <span className="material-symbols-outlined text-lg">edit</span>
                            </Link>
                            <button
                              type="button"
                              disabled={rowBusy}
                              onClick={() => setReportToDelete(row)}
                              aria-label={`Eliminar reporte ${row.code}`}
                              className="inline-flex p-xs rounded-sm text-on-surface-variant hover:text-error hover:bg-error-container/60 disabled:opacity-50 transition-colors duration-state-change"
                            >
                              <span className="material-symbols-outlined text-lg">delete</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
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

      {reportToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-report-title"
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-lg"
        >
          <div className="w-full max-w-md bg-surface border border-border rounded-md shadow-xl p-xl flex flex-col gap-lg">
            <div className="flex items-start gap-md">
              <span className="w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  delete_forever
                </span>
              </span>
              <div className="flex flex-col gap-xs">
                <h2 id="delete-report-title" className="font-title text-title-lg text-on-surface">
                  Eliminar reporte {reportToDelete.code}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Esta acción eliminará el reporte y su historial en Firestore de forma permanente.
                </p>
              </div>
            </div>

            <div className="bg-surface-subtle border border-border rounded-md p-md flex flex-col gap-xs">
              <span className="font-label text-label-md text-on-surface">
                {reportToDelete.title}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                {reportToDelete.location.address} ·{" "}
                {normalizeCuscoZone(reportToDelete.location.zone)}
              </span>
            </div>

            <div className="flex items-center justify-end gap-sm">
              <button
                type="button"
                disabled={deletingReport}
                onClick={() => setReportToDelete(null)}
                className="rounded-xl border border-border bg-surface px-lg py-sm font-label text-label-md text-on-surface hover:bg-surface-subtle disabled:opacity-60 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deletingReport}
                onClick={() => void handleConfirmDelete()}
                className="rounded-xl bg-error text-on-error px-lg py-sm font-label text-label-md hover:opacity-95 disabled:opacity-60 transition-opacity"
              >
                {deletingReport ? "Eliminando…" : "Confirmar eliminación"}
              </button>
            </div>
          </div>
        </div>
      )}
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
