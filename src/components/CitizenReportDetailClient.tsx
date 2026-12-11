"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CivicMap } from "@/components/CivicMap";
import { ReportTimeline } from "@/components/ReportTimeline";
import { RequireAuth } from "@/components/RequireAuth";
import { PriorityChip, StatusChip } from "@/components/StatusChip";
import type { ReportRecord, TimelineEventRecord } from "@/domain/report";
import { subscribeReportById, subscribeReportTimeline } from "@/lib/firebase/reportsRepository";
import { findReportByIdOrSlug, mapMockItemToReportRecord } from "@/lib/mockData";

function formatDisplayDate(isoOrLabel: string): string {
  const date = new Date(isoOrLabel);
  if (Number.isNaN(date.getTime())) return isoOrLabel;
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function ReportDetailBody({ id }: { id: string }) {
  const staticFallback = findReportByIdOrSlug(id);
  const [report, setReport] = useState<ReportRecord | null>(
    staticFallback ? mapMockItemToReportRecord(staticFallback) : null
  );
  const [timelineEvents, setTimelineEvents] = useState<TimelineEventRecord[]>([]);
  const [loading, setLoading] = useState(!staticFallback);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [report?.beforeImageUrl]);

  useEffect(() => {
    if (staticFallback) return;

    const cleanId = decodeURIComponent(id);
    const unsubReport = subscribeReportById(
      cleanId,
      (record) => {
        setReport(record);
        setLoading(false);
      },
      () => {
        setErrorMessage("No pudimos cargar el detalle desde Firestore.");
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

  if (loading) {
    return (
      <div
        className="min-h-screen w-full bg-background flex flex-col items-center justify-center px-lg max-w-md mx-auto gap-md"
        aria-busy="true"
      >
        <div className="w-10 h-10 rounded-full border-4 border-primary-container border-t-primary animate-spin" />
        <p className="font-body text-body-md text-on-surface-variant">Cargando reporte…</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center px-lg max-w-md mx-auto gap-lg text-center">
        <h1 className="font-headline text-headline-md text-on-surface">Reporte no encontrado</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          {errorMessage ?? `No encontramos una incidencia con el código «${id}».`}
        </p>
        <Link
          href="/vecinos/mis-reportes"
          className="inline-flex items-center justify-center bg-primary text-on-primary rounded-xl px-xl py-md font-label text-label-md"
        >
          Volver a Mis reportes
        </Link>
      </div>
    );
  }

  const createdDate = formatDisplayDate(report.createdAt);

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="relative w-full h-60 bg-surface-subtle overflow-hidden">
        {report.beforeImageUrl && !imageError ? (
          <img
            src={report.beforeImageUrl}
            alt={report.title}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl" aria-hidden="true">
              photo_camera
            </span>
            <span className="font-label text-label-md">Sin fotografía adjunta</span>
          </div>
        )}
        <div className="absolute top-lg left-lg">
          <Link
            href="/vecinos/mis-reportes"
            aria-label="Volver a Mis reportes"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface text-on-surface shadow-md border border-border hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              arrow_back
            </span>
          </Link>
        </div>
      </header>

      <main className="flex-1 px-lg py-xl flex flex-col gap-xl">
        <section className="flex flex-col gap-md">
          <div className="flex flex-wrap items-center gap-sm">
            <StatusChip status={report.status} size="md" />
            <PriorityChip priority={report.priority} withIcon />
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums ml-auto">
              {report.code}
            </span>
          </div>

          <h1 className="font-headline text-headline-md text-on-surface text-balance">
            {report.title}
          </h1>

          <p className="font-body text-body-lg text-on-surface text-pretty">
            {report.description}
          </p>
        </section>

        <section className="bg-surface border border-border rounded-md overflow-hidden shadow-sm flex items-center gap-md p-md">
          <div className="relative w-28 h-24 rounded-sm bg-surface-subtle overflow-hidden shrink-0 border border-border">
            <CivicMap
              center={[report.location.lat, report.location.lng]}
              zoom={16}
              pins={[
                {
                  id: report.id,
                  lat: report.location.lat,
                  lng: report.location.lng,
                  status: report.status,
                  type: report.type,
                  title: report.title,
                },
              ]}
              selectedPinId={report.id}
              interactive={false}
              showZoomControl={false}
            />
          </div>

          <div className="flex-1 min-w-0 flex flex-col gap-xs">
            <span className="font-title text-title-md text-on-surface">
              {report.location.address}
            </span>
            <span className="font-body text-body-md text-on-surface-variant">
              Distrito: {report.location.zone}
            </span>
          </div>
        </section>

        <ReportTimeline
          title="Seguimiento del reporte"
          currentStatus={report.status}
          createdAtLabel={createdDate}
          events={timelineEvents}
          assignedLabel={
            report.crewName === "Sin asignar"
              ? "Pendiente de asignación"
              : `Asignado a "${report.crewName}"`
          }
        />

        <footer className="bg-surface border border-border rounded-md px-lg py-md flex items-center gap-sm">
          <span
            className="material-symbols-outlined text-xl text-on-surface-variant shrink-0"
            aria-hidden="true"
          >
            person
          </span>
          <span className="font-body text-body-md text-on-surface-variant tabular-nums">
            Reportado por {report.reporterName} el {createdDate}
          </span>
        </footer>
      </main>
    </div>
  );
}

export function CitizenReportDetailClient({ id }: { id: string }) {
  return (
    <RequireAuth allowedRoles={["citizen", "admin"]} loginHref="/">
      <ReportDetailBody id={id} />
    </RequireAuth>
  );
}
