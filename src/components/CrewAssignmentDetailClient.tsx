"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { RequireAuth } from "@/components/RequireAuth";
import { PriorityChip, StatusChip } from "@/components/StatusChip";
import type { ReportRecord } from "@/domain/report";
import {
  startCrewWork,
  subscribeReportById,
  transitionReportStatus,
} from "@/lib/firebase/reportsRepository";
import { findReportByIdOrSlug, mapMockItemToReportRecord } from "@/lib/mockData";

function CrewAssignmentDetailBody({ id }: { id: string }) {
  const router = useRouter();
  const { profile, user } = useAuth();
  const staticFallback = findReportByIdOrSlug(id);
  const [report, setReport] = useState<ReportRecord | null>(
    staticFallback ? mapMockItemToReportRecord(staticFallback) : null
  );
  const [loading, setLoading] = useState(!staticFallback);
  const [acting, setActing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [slideIndex, setSlideIndex] = useState(1);

  useEffect(() => {
    if (staticFallback) return;

    const unsubscribe = subscribeReportById(
      decodeURIComponent(id),
      (record) => {
        setReport(record);
        setLoading(false);
      },
      (err) => {
        setErrorMessage(err.message || "Error al cargar la asignación.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [id, staticFallback]);

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center px-lg max-w-md mx-auto gap-md">
        <div className="w-10 h-10 rounded-full border-4 border-primary-container border-t-primary animate-spin" />
        <p className="font-body text-body-md text-on-surface-variant">Cargando asignación…</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center px-lg max-w-md mx-auto gap-lg text-center">
        <h1 className="font-headline text-headline-md text-on-surface">
          Asignación no encontrada
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          {errorMessage ?? `No existe una asignación con el folio «${id}».`}
        </p>
        <Link
          href="/cuadrilla/asignaciones"
          className="inline-flex items-center justify-center bg-primary text-on-primary rounded-xl px-xl py-md font-label text-label-md"
        >
          Volver a asignaciones
        </Link>
      </div>
    );
  }

  const photos = [report.beforeImageUrl, report.afterImageUrl].filter(
    (src): src is string => Boolean(src)
  );
  const actorName = profile?.name ?? user?.displayName ?? report.crewName;

  function handleScroll() {
    const el = trackRef.current;
    if (!el || !el.clientWidth || photos.length === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth) + 1;
    setSlideIndex(Math.min(Math.max(idx, 1), photos.length));
  }

  async function handleStartOrCloseWork() {
    if (!report) return;
    setErrorMessage(null);

    if (staticFallback) {
      router.push(`/cuadrilla/cerrar-trabajo?id=${report.id}`);
      return;
    }

    setActing(true);
    try {
      await startCrewWork({
        reportId: report.id,
        currentStatus: report.status,
        actorName,
      });
      router.push(`/cuadrilla/cerrar-trabajo?id=${report.id}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "No se pudo actualizar el estado."
      );
    } finally {
      setActing(false);
    }
  }

  async function handleReturnToReview() {
    if (!report) return;
    if (staticFallback) {
      router.push("/cuadrilla/asignaciones");
      return;
    }
    setActing(true);
    setErrorMessage(null);
    try {
      await transitionReportStatus({
        reportId: report.id,
        currentStatus: report.status,
        nextStatus: "En revisión",
        actorName,
        note: "Cuadrilla reportó que no se pudo atender en campo.",
      });
      router.push("/cuadrilla/asignaciones");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "No se pudo devolver el reporte a revisión."
      );
    } finally {
      setActing(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="relative w-full h-60 bg-surface-subtle overflow-hidden">
        {photos.length > 0 ? (
          <div
            ref={trackRef}
            onScroll={handleScroll}
            className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scroll-smooth"
          >
            {photos.map((src, index) => (
              <img
                key={`${index}-${src.slice(0, 24)}`}
                src={src}
                alt={`${report.title} - foto ${index + 1}`}
                className="w-full h-full object-cover shrink-0 snap-center"
              />
            ))}
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-xs text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl" aria-hidden="true">
              photo_camera
            </span>
            <span className="font-label text-label-md">Sin fotografía adjunta</span>
          </div>
        )}

        <div className="absolute top-lg left-lg">
          <Link
            href="/cuadrilla/asignaciones"
            aria-label="Volver a asignaciones"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface text-on-surface shadow-md border border-border hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              arrow_back
            </span>
          </Link>
        </div>

        {photos.length > 0 && (
          <div className="absolute bottom-md right-lg bg-surface/90 border border-border rounded-full px-md py-xs shadow-sm">
            <span className="font-label text-label-sm text-on-surface tabular-nums">
              {slideIndex} / {photos.length}
            </span>
          </div>
        )}
      </header>

      <main className="flex-1 px-lg py-xl flex flex-col gap-xl">
        {errorMessage && (
          <div
            role="alert"
            className="bg-error-container text-on-error-container border border-error/30 rounded-md px-lg py-md font-body text-body-md"
          >
            {errorMessage}
          </div>
        )}

        <section className="flex flex-col gap-md">
          <div className="flex items-center flex-wrap gap-sm">
            <StatusChip status={report.status} />
            <PriorityChip priority={report.priority} withDot />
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

        <section className="bg-primary-container border border-border rounded-md p-lg flex items-start gap-md">
          <span
            className="material-symbols-outlined text-xl text-primary shrink-0 mt-xs"
            aria-hidden="true"
          >
            sticky_note_2
          </span>
          <div className="flex flex-col gap-xs">
            <h2 className="font-label text-label-md text-on-primary-container">
              Notas del administrador
            </h2>
            <p className="font-body text-body-lg text-on-primary-container text-pretty">
              {report.notes || "Sin observaciones adicionales."}
            </p>
          </div>
        </section>

        <section className="bg-surface border border-border rounded-md overflow-hidden shadow-sm flex flex-col">
          <div className="relative w-full h-36 bg-surface-subtle overflow-hidden">
            <svg
              className="w-full h-full"
              viewBox="0 0 360 144"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <rect width="360" height="144" fill="#EEF3F9" />
              <rect x="20" y="16" width="84" height="44" rx="4" fill="#E2E8F0" />
              <rect x="124" y="16" width="110" height="44" rx="4" fill="#DCE8D5" />
              <rect x="254" y="16" width="86" height="44" rx="4" fill="#E2E8F0" />
              <rect x="20" y="80" width="84" height="48" rx="4" fill="#E2E8F0" />
              <rect x="124" y="80" width="110" height="48" rx="4" fill="#E2E8F0" />
              <rect x="254" y="80" width="86" height="48" rx="4" fill="#E2E8F0" />
              <path d="M0 70 H360" stroke="#FFFFFF" strokeWidth="10" />
              <path d="M114 0 V144" stroke="#FFFFFF" strokeWidth="10" />
              <path d="M244 0 V144" stroke="#FFFFFF" strokeWidth="10" />
              <path
                d="M62 110 V70 H244 V36"
                stroke="#1E5AA8"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="6 4"
              />
              <circle cx="62" cy="110" r="6" fill="#1E5AA8" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="244" cy="36" r="7" fill="#F28C28" stroke="#FFFFFF" strokeWidth="2" />
            </svg>
          </div>

          <div className="p-lg flex items-center justify-between gap-md">
            <div className="flex flex-col">
              <span className="font-title text-title-md text-on-surface">
                {report.location.address}, {report.location.zone}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {report.location.lat.toFixed(4)}, {report.location.lng.toFixed(4)}
              </span>
            </div>

            <Link
              href="/cuadrilla/mapa"
              className="inline-flex items-center justify-center gap-xs bg-surface text-primary border border-border-strong rounded-xl px-lg py-sm shrink-0 hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                directions
              </span>
              <span className="font-label text-label-md">Cómo llegar</span>
            </Link>
          </div>
        </section>
      </main>

      {report.status !== "Resuelto" && (
        <footer className="bg-surface border-t border-border px-lg py-lg flex flex-col gap-md">
          <button
            type="button"
            disabled={acting}
            onClick={handleStartOrCloseWork}
            className="w-full inline-flex items-center justify-center gap-sm bg-accent text-on-accent rounded-xl px-xl py-lg shadow-sm hover:opacity-95 active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 transition-transform duration-state-change"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              {report.status === "En proceso" ? "task_alt" : "play_arrow"}
            </span>
            <span className="font-label text-label-lg">
              {acting
                ? "Actualizando…"
                : report.status === "En proceso"
                  ? "Cerrar trabajo con evidencia"
                  : "Iniciar trabajo"}
            </span>
          </button>

          <button
            type="button"
            disabled={acting}
            onClick={handleReturnToReview}
            className="w-full inline-flex items-center justify-center gap-xs bg-surface text-on-surface-variant border border-border rounded-xl px-lg py-sm hover:bg-surface-subtle disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <span className="font-label text-label-md">No se pudo atender</span>
          </button>
        </footer>
      )}
    </div>
  );
}

export function CrewAssignmentDetailClient({ id }: { id: string }) {
  return (
    <RequireAuth allowedRoles={["crew", "admin"]} loginHref="/">
      <CrewAssignmentDetailBody id={id} />
    </RequireAuth>
  );
}
