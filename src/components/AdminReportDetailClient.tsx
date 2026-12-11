"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { AdminSidebar, AdminTopBar } from "@/components/AdminShell";
import { useAuth } from "@/components/AuthProvider";
import { CivicMap } from "@/components/CivicMap";
import { ReportTimeline } from "@/components/ReportTimeline";
import { RequireAuth } from "@/components/RequireAuth";
import { PriorityChip, StatusChip } from "@/components/StatusChip";
import {
  CREW_OPTIONS,
  DEFAULT_CUSCO_DISTRICT,
  getZoneSelectOptions,
  REPORT_STATUSES,
  type ReportPriority,
  type ReportRecord,
  type ReportStatus,
  type TimelineEventRecord,
} from "@/domain/report";
import {
  subscribeReportById,
  subscribeReportTimeline,
  updateReportByAdmin,
} from "@/lib/firebase/reportsRepository";
import { findReportByIdOrSlug, mapMockItemToReportRecord } from "@/lib/mockData";

function AdminReportDetailBody({ id }: { id: string }) {
  const { profile, user } = useAuth();
  const staticFallback = findReportByIdOrSlug(id);
  const [report, setReport] = useState<ReportRecord | null>(
    staticFallback ? mapMockItemToReportRecord(staticFallback) : null
  );
  const [timelineEvents, setTimelineEvents] = useState<TimelineEventRecord[]>([]);
  const [loading, setLoading] = useState(!staticFallback);
  const [mainImage, setMainImage] = useState<string>(
    staticFallback ? staticFallback.gallery[0] ?? staticFallback.image : ""
  );
  const [status, setStatus] = useState<ReportStatus>(staticFallback?.status ?? "Recibido");
  const [assignedCrewId, setAssignedCrewId] = useState<string>(
    staticFallback ? mapMockItemToReportRecord(staticFallback).assignedCrewId ?? "" : ""
  );
  const [priority, setPriority] = useState<ReportPriority>(staticFallback?.priority ?? "Normal");
  const [zone, setZone] = useState<string>(staticFallback?.zone ?? DEFAULT_CUSCO_DISTRICT);
  const [notes, setNotes] = useState<string>(staticFallback?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (staticFallback) return;

    const cleanId = decodeURIComponent(id);
    const unsubReport = subscribeReportById(
      cleanId,
      (record) => {
        setReport(record);
        setLoading(false);
        if (record) {
          setStatus(record.status);
          setAssignedCrewId(record.assignedCrewId ?? "");
          setPriority(record.priority);
          setZone(record.location.zone || DEFAULT_CUSCO_DISTRICT);
          setNotes(record.notes ?? "");
          setMainImage((prev) => prev || record.beforeImageUrl || record.afterImageUrl || "");
        }
      },
      (err) => {
        setErrorMessage(err.message || "No se pudo cargar el reporte desde Firestore.");
        setLoading(false);
      }
    );

    const unsubTimeline = subscribeReportTimeline(cleanId, (events) => {
      setTimelineEvents(events);
    });

    return () => {
      unsubReport();
      unsubTimeline();
    };
  }, [id, staticFallback]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!report) return;
    setErrorMessage(null);

    if (staticFallback) {
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
      return;
    }

    setSaving(true);
    try {
      await updateReportByAdmin({
        reportId: report.id,
        currentStatus: report.status,
        nextStatus: status,
        assignedCrewId: assignedCrewId || null,
        priority,
        currentPriority: report.priority,
        zone,
        notes,
        previousNotes: report.notes ?? "",
        actorName: profile?.name ?? user?.displayName ?? "Administrador",
        reporterId: report.reporterId,
        reportCode: report.code,
        reportTitle: report.title,
      });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "No se pudieron guardar los cambios en Firestore."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen w-full flex bg-background">
        <AdminSidebar active="reportes" />
        <div className="flex-1 min-w-0 flex flex-col">
          <AdminTopBar backHref="/admin/reportes" backLabel="Volver a Reportes" showBell={false} />
          <main className="flex-1 flex flex-col items-center justify-center gap-md">
            <div className="w-10 h-10 rounded-full border-4 border-primary-container border-t-primary animate-spin" />
            <p className="font-body text-body-md text-on-surface-variant">Cargando reporte…</p>
          </main>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen w-full flex bg-background">
        <AdminSidebar active="reportes" />
        <div className="flex-1 min-w-0 flex flex-col">
          <AdminTopBar backHref="/admin/reportes" backLabel="Volver a Reportes" showBell={false} />
          <main className="flex-1 flex flex-col items-center justify-center p-2xl gap-lg text-center">
            <h1 className="font-headline text-headline-md text-on-surface">
              Reporte no encontrado
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              {errorMessage ?? `No se encontró ningún reporte con el identificador «${id}».`}
            </p>
            <Link
              href="/admin/reportes"
              className="inline-flex items-center justify-center bg-primary text-on-primary rounded-xl px-xl py-md font-label text-label-md"
            >
              Volver al listado
            </Link>
          </main>
        </div>
      </div>
    );
  }

  const photoEntries = [
    ...(report.beforeImageUrl ? [{ src: report.beforeImageUrl, label: "Antes" }] : []),
    ...(report.afterImageUrl ? [{ src: report.afterImageUrl, label: "Después" }] : []),
  ];
  const currentPreview = mainImage || photoEntries[0]?.src || "";
  const initials =
    report.reporterName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "VC";

  return (
    <div className="min-h-screen w-full flex bg-background">
      <AdminSidebar active="reportes" />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopBar
          backHref="/admin/reportes"
          backLabel="Volver a Reportes"
          badge={{ code: report.code, subtitle: "Reporte ciudadano" }}
          showBell={false}
        />

        <main className="flex-1 p-2xl max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          <div className="lg:col-span-7 flex flex-col gap-xl">
            <section className="bg-surface border border-border rounded-md p-lg shadow-sm flex flex-col gap-md">
              <div className="w-full h-72 rounded-md overflow-hidden bg-surface-subtle border border-border flex items-center justify-center">
                {currentPreview ? (
                  <img
                    src={currentPreview}
                    alt={report.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-4xl" aria-hidden="true">
                      photo_camera
                    </span>
                    <span className="font-label text-label-md">Sin fotografía adjunta</span>
                  </div>
                )}
              </div>

              {photoEntries.length > 0 && (
                <div className="flex items-center gap-md">
                  {photoEntries.map((entry, index) => {
                    const selected = currentPreview === entry.src;
                    return (
                      <button
                        key={`${entry.label}-${index}`}
                        type="button"
                        onClick={() => setMainImage(entry.src)}
                        className={`relative w-24 h-16 rounded-sm overflow-hidden shrink-0 ${
                          selected
                            ? "border-2 border-primary"
                            : "border border-border hover:border-primary"
                        }`}
                      >
                        <img
                          src={entry.src}
                          alt={entry.label}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-xs left-xs bg-surface/90 text-on-surface rounded-sm px-xs font-label text-label-sm">
                          {entry.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-md">
              <div className="flex items-center gap-sm">
                <StatusChip status={status} />
                <PriorityChip priority={priority} withDot />
              </div>

              <h1 className="font-headline text-headline-lg text-on-surface">{report.title}</h1>

              <p className="font-body text-body-lg text-on-surface text-pretty">
                {report.description}
              </p>

              {report.resolutionNotes && (
                <div className="bg-success-container/60 border border-success/30 rounded-md p-md flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-success-container">
                    Nota de cierre de cuadrilla
                  </span>
                  <p className="font-body text-body-md text-on-success-container">
                    {report.resolutionNotes}
                  </p>
                  {report.materials && report.materials.length > 0 && (
                    <span className="font-label text-label-sm text-on-success-container">
                      Materiales: {report.materials.join(", ")}
                    </span>
                  )}
                </div>
              )}
            </section>

            <section className="bg-surface border border-border rounded-md overflow-hidden shadow-sm flex flex-col">
              <div className="relative w-full h-52 bg-surface-subtle overflow-hidden">
                <CivicMap
                  center={[report.location.lat, report.location.lng]}
                  zoom={16}
                  pins={[
                    {
                      id: report.id,
                      lat: report.location.lat,
                      lng: report.location.lng,
                      status,
                      type: report.type,
                      title: report.title,
                    },
                  ]}
                  selectedPinId={report.id}
                  showZoomControl={false}
                />
              </div>
              <div className="px-xl py-md flex items-center justify-between gap-md">
                <span className="font-title text-title-md text-on-surface">
                  {report.location.address}, {report.location.zone}
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {report.location.lat.toFixed(4)}, {report.location.lng.toFixed(4)}
                </span>
              </div>
            </section>

            <ReportTimeline
              title="Historial de estados"
              currentStatus={status}
              events={timelineEvents}
              assignedLabel={
                assignedCrewId
                  ? `Asignado a ${
                      CREW_OPTIONS.find((c) => c.id === assignedCrewId)?.name ?? assignedCrewId
                    }`
                  : "Pendiente de asignación"
              }
              pendingBgClass="bg-surface"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col gap-xl">
            <section className="bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-lg">
              <h2 className="font-title text-title-lg text-on-surface">Gestión del reporte</h2>

              {errorMessage && (
                <div
                  role="alert"
                  className="bg-error-container text-on-error-container border border-error/30 rounded-md px-md py-sm font-body text-body-md"
                >
                  {errorMessage}
                </div>
              )}

              <form className="flex flex-col gap-lg" onSubmit={handleSave}>
                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">Cambiar estado</span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ReportStatus)}
                    className="w-full bg-surface border border-border rounded-md px-md py-md font-body text-body-lg text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    {REPORT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">Asignar cuadrilla</span>
                  <select
                    value={assignedCrewId}
                    onChange={(e) => {
                      const nextCrew = e.target.value;
                      setAssignedCrewId(nextCrew);
                      if (nextCrew && (status === "Recibido" || status === "En revisión")) {
                        setStatus("Asignado");
                      }
                    }}
                    className="w-full bg-surface border border-border rounded-md px-md py-md font-body text-body-lg text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">Sin asignar</option>
                    {CREW_OPTIONS.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Distrito / Zona asignada
                  </span>
                  <select
                    aria-label="Distrito o zona asignada"
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="w-full bg-surface border border-border rounded-md px-md py-md font-body text-body-lg text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    {getZoneSelectOptions(zone).map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">Prioridad</span>
                  <div className="grid grid-cols-3 gap-sm" role="group" aria-label="Prioridad">
                    {(["Urgente", "Normal", "Baja"] as const).map((level) => {
                      const pressed = priority === level;
                      const activeStyle =
                        level === "Urgente"
                          ? "border-error bg-error-container text-on-error-container"
                          : "border-primary bg-primary-container text-on-primary-container";
                      return (
                        <button
                          key={level}
                          type="button"
                          aria-pressed={pressed}
                          onClick={() => setPriority(level)}
                          className={`py-sm px-md rounded-md border font-label text-label-md text-center transition-colors duration-state-change ${
                            pressed
                              ? activeStyle
                              : "border-border bg-surface text-on-surface hover:bg-surface-subtle"
                          }`}
                        >
                          {level}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Observaciones para la cuadrilla
                  </span>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Indicaciones de materiales, acceso o prioridad..."
                    className="w-full bg-surface text-on-surface border border-border rounded-md px-md py-md font-body text-body-lg text-pretty focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full inline-flex items-center justify-center gap-sm bg-primary text-on-primary rounded-xl px-xl py-md shadow-sm hover:opacity-95 active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-transform duration-state-change"
                >
                  <span className="font-label text-label-lg">
                    {saving
                      ? "Guardando…"
                      : savedToast
                        ? "Cambios guardados en Firestore"
                        : "Guardar cambios"}
                  </span>
                </button>
              </form>
            </section>

            <section className="bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-md">
              <h2 className="font-title text-title-md text-on-surface">
                Información del ciudadano
              </h2>

              <div className="flex items-center gap-md">
                <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span className="font-label text-label-lg">{initials}</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-surface">
                    {report.reporterName}
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant">
                    Vecino reportante
                  </span>
                </div>
              </div>

              <div className="pt-md border-t border-border flex flex-col gap-sm">
                <div className="flex items-center gap-sm">
                  <span
                    className="material-symbols-outlined text-lg text-on-surface-variant"
                    aria-hidden="true"
                  >
                    call
                  </span>
                  <span className="font-body text-body-md text-on-surface tabular-nums">
                    {report.reporterPhone || "No registrado"}
                  </span>
                </div>
                <div className="flex items-center gap-sm">
                  <span
                    className="material-symbols-outlined text-lg text-on-surface-variant"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <span className="font-body text-body-md text-on-surface">
                    {report.reporterEmail || "No registrado"}
                  </span>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export function AdminReportDetailClient({ id }: { id: string }) {
  return (
    <RequireAuth allowedRoles={["admin"]} loginHref="/admin/acceso">
      <AdminReportDetailBody id={id} />
    </RequireAuth>
  );
}
