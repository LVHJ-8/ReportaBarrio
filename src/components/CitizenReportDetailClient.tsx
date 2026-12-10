"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ReportTimeline } from "@/components/ReportTimeline";
import { RequireAuth } from "@/components/RequireAuth";
import { PriorityChip, StatusChip } from "@/components/StatusChip";
import type { ReportRecord } from "@/domain/report";
import { subscribeReportById } from "@/lib/firebase/reportsRepository";
import { findReportByIdOrSlug, type ReportItem } from "@/lib/mockData";

function mapMockToRecord(item: ReportItem): ReportRecord {
  return {
    id: item.slug,
    code: item.id,
    title: item.title,
    type: item.type,
    description: item.description,
    location: {
      lat: item.lat,
      lng: item.lng,
      address: item.address,
      zone: item.zone,
    },
    reporterId: "demo",
    reporterName: item.reporter,
    priority: item.priority,
    status: item.status,
    crewId: item.crew === "Sin asignar" ? null : item.crew,
    crewName: item.crew,
    beforeImageUrl: item.gallery[0] ?? item.image,
    createdAt: item.date,
    updatedAt: item.date,
  };
}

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
    staticFallback ? mapMockToRecord(staticFallback) : null
  );
  const [loading, setLoading] = useState(!staticFallback);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [report?.beforeImageUrl]);

  useEffect(() => {
    if (staticFallback) return;

    const unsubscribe = subscribeReportById(
      decodeURIComponent(id),
      (record) => {
        setReport(record);
        setLoading(false);
      },
      () => {
        setErrorMessage("No pudimos cargar el detalle desde Firestore.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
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
          <div className="relative w-24 h-20 rounded-sm bg-surface-subtle overflow-hidden shrink-0 border border-border">
            <svg
              className="w-full h-full"
              viewBox="0 0 96 80"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <rect width="96" height="80" fill="#EEF3F9" />
              <rect x="8" y="8" width="32" height="24" rx="2" fill="#E2E8F0" />
              <rect x="52" y="8" width="36" height="24" rx="2" fill="#E2E8F0" />
              <rect x="8" y="48" width="32" height="24" rx="2" fill="#DCE8D5" />
              <rect x="52" y="48" width="36" height="24" rx="2" fill="#E2E8F0" />
              <path d="M0 40 H96" stroke="#FFFFFF" strokeWidth="6" />
              <path d="M46 0 V80" stroke="#FFFFFF" strokeWidth="6" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span
                className="material-symbols-outlined text-2xl text-accent material-symbols-filled"
                aria-hidden="true"
              >
                location_on
              </span>
            </div>
          </div>

          <div className="flex-1 min-w-0 flex flex-col gap-xs">
            <span className="font-title text-title-md text-on-surface">
              {report.location.address}
            </span>
            <span className="font-body text-body-md text-on-surface-variant">
              {report.location.zone}, Lima
            </span>
          </div>
        </section>

        <ReportTimeline
          title="Seguimiento del reporte"
          currentStatus={report.status}
          createdAtLabel={createdDate}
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
    <RequireAuth>
      <ReportDetailBody id={id} />
    </RequireAuth>
  );
}
