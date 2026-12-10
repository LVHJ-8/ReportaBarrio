"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChangeEvent, FormEvent, Suspense, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { RequireAuth } from "@/components/RequireAuth";
import type { ReportRecord } from "@/domain/report";
import { closeCrewWork, subscribeReportById } from "@/lib/firebase/reportsRepository";
import { DEFAULT_REPORT_SLUG, findReportByIdOrSlug, mapMockItemToReportRecord } from "@/lib/mockData";

const MATERIALS = ["Asfalto", "Cemento", "Cono", "Foco LED"] as const;

function CerrarTrabajoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { profile, user } = useAuth();
  const rawId = searchParams.get("id") ?? DEFAULT_REPORT_SLUG;
  const staticFallback = findReportByIdOrSlug(rawId);

  const [report, setReport] = useState<ReportRecord | null>(
    staticFallback ? mapMockItemToReportRecord(staticFallback) : null
  );
  const [loading, setLoading] = useState(!staticFallback);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>(["Asfalto", "Cono"]);
  const [afterPhotoFile, setAfterPhotoFile] = useState<File | null>(null);
  const [afterPhotoPreview, setAfterPhotoPreview] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (staticFallback) return;

    const unsubscribe = subscribeReportById(
      decodeURIComponent(rawId),
      (record) => {
        setReport(record);
        setLoading(false);
      },
      (err) => {
        setErrorMessage(err.message || "Error al cargar el reporte.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [rawId, staticFallback]);

  useEffect(() => {
    return () => {
      if (afterPhotoPreview) URL.revokeObjectURL(afterPhotoPreview);
    };
  }, [afterPhotoPreview]);

  function toggleMaterial(mat: string) {
    setSelectedMaterials((prev) =>
      prev.includes(mat) ? prev.filter((item) => item !== mat) : [...prev, mat]
    );
  }

  function handleAfterPhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMessage("Selecciona un archivo de imagen válido.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("La imagen supera los 5 MB permitidos.");
      return;
    }
    setErrorMessage(null);
    if (afterPhotoPreview) URL.revokeObjectURL(afterPhotoPreview);
    setAfterPhotoFile(file);
    setAfterPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (staticFallback) {
      router.push("/cuadrilla/asignaciones");
      return;
    }

    if (!report) {
      setErrorMessage("No se encontró el reporte en Firestore.");
      return;
    }

    if (!afterPhotoFile && !report.afterImageUrl) {
      setErrorMessage("Adjunta la fotografía posterior como evidencia de cierre.");
      return;
    }

    setSubmitting(true);
    try {
      await closeCrewWork({
        reportId: report.id,
        currentStatus: report.status,
        materials: selectedMaterials,
        resolutionNotes: comment,
        actorName: profile?.name ?? user?.displayName ?? report.crewName,
        afterImageFile: afterPhotoFile,
        reporterId: report.reporterId,
        reportCode: report.code,
        reportTitle: report.title,
      });
      router.replace("/cuadrilla/asignaciones");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "No se pudo cerrar el trabajo en Firestore."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const reportSlug = report?.id ?? rawId;

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center px-lg max-w-md mx-auto gap-md">
        <div className="w-10 h-10 rounded-full border-4 border-primary-container border-t-primary animate-spin" />
        <p className="font-body text-body-md text-on-surface-variant">Cargando reporte…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg pt-md pb-lg flex flex-col gap-lg">
        <div className="flex items-center justify-between gap-md">
          <div className="flex items-center gap-md">
            <Link
              href={`/cuadrilla/asignaciones/${reportSlug}`}
              aria-label="Volver al detalle"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                arrow_back
              </span>
            </Link>
            <h1 className="font-title text-title-lg text-on-surface">Cerrar trabajo</h1>
          </div>
          {report && (
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {report.code}
            </span>
          )}
        </div>

        <nav aria-label="Progreso de cierre" className="grid grid-cols-3 items-center gap-xs">
          <div className="flex flex-col items-center gap-xs">
            <div className="w-full flex items-center">
              <span className="flex-1 h-0.5 bg-transparent" />
              <span className="w-6 h-6 rounded-full bg-success text-on-success flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                  check
                </span>
              </span>
              <span className="flex-1 h-0.5 bg-primary" />
            </div>
            <span className="font-label text-label-sm text-on-surface">Ejecución</span>
          </div>

          <div className="flex flex-col items-center gap-xs">
            <div className="w-full flex items-center">
              <span className="flex-1 h-0.5 bg-primary" />
              <span className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 ring-4 ring-primary-container">
                <span className="font-label text-label-sm">2</span>
              </span>
              <span className="flex-1 h-0.5 bg-border" />
            </div>
            <span className="font-label text-label-sm text-primary">Evidencia</span>
          </div>

          <div className="flex flex-col items-center gap-xs">
            <div className="w-full flex items-center">
              <span className="flex-1 h-0.5 bg-border" />
              <span className="w-6 h-6 rounded-full bg-surface border border-border-strong text-on-surface-variant flex items-center justify-center shrink-0">
                <span className="font-label text-label-sm">3</span>
              </span>
              <span className="flex-1 h-0.5 bg-transparent" />
            </div>
            <span className="font-label text-label-sm text-on-surface-variant">Cierre</span>
          </div>
        </nav>
      </header>

      <main className="flex-1 px-lg py-xl flex flex-col gap-xl">
        <form className="flex flex-col gap-xl" onSubmit={handleSubmit}>
          {errorMessage && (
            <div
              role="alert"
              className="bg-error-container text-on-error-container border border-error/30 rounded-md px-lg py-md font-body text-body-md"
            >
              {errorMessage}
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleAfterPhotoChange}
            className="hidden"
            aria-label="Subir fotografía posterior de evidencia"
          />

          <section className="flex flex-col gap-sm">
            <span className="font-label text-label-md text-on-surface">Evidencia fotográfica</span>

            <div className="grid grid-cols-2 gap-md">
              <div className="flex flex-col gap-xs">
                <div className="relative aspect-square rounded-md overflow-hidden border border-border bg-surface shadow-sm flex items-center justify-center">
                  {report?.beforeImageUrl ? (
                    <>
                      <img
                        src={report.beforeImageUrl}
                        alt="Foto antes de la reparación"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-sm left-sm bg-surface/95 text-on-surface rounded-full px-sm py-xs shadow-sm inline-flex items-center gap-xs">
                        <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                        <span className="font-label text-label-sm">Lista</span>
                      </span>
                    </>
                  ) : (
                    <span className="font-label text-label-sm text-on-surface-variant text-center px-sm">
                      Sin foto inicial
                    </span>
                  )}
                </div>
                <span className="font-label text-label-md text-on-surface text-center">
                  Foto antes
                </span>
              </div>

              <div className="flex flex-col gap-xs">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-md border-2 border-dashed border-border-strong bg-surface flex flex-col items-center justify-center gap-sm p-md hover:border-primary hover:bg-primary-container/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change overflow-hidden relative"
                >
                  {afterPhotoPreview ? (
                    <>
                      <img
                        src={afterPhotoPreview}
                        alt="Foto después de la reparación"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <span className="relative z-10 bg-surface/95 text-on-surface rounded-full px-sm py-xs shadow-sm inline-flex items-center gap-xs">
                        <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                        <span className="font-label text-label-sm">Cambiar</span>
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="w-11 h-11 rounded-full bg-primary-container text-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                          add_a_photo
                        </span>
                      </span>
                      <span className="font-label text-label-sm text-primary">Subir foto</span>
                    </>
                  )}
                </button>
                <span className="font-label text-label-md text-on-surface text-center">
                  Foto después
                </span>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-sm">
            <span className="font-label text-label-md text-on-surface">Materiales usados</span>
            <div className="flex flex-wrap gap-sm" role="group" aria-label="Materiales usados">
              {MATERIALS.map((mat) => {
                const selected = selectedMaterials.includes(mat);
                return (
                  <button
                    key={mat}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleMaterial(mat)}
                    className={`inline-flex items-center gap-xs rounded-full px-lg py-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      selected
                        ? "bg-primary text-on-primary"
                        : "bg-surface text-on-surface border border-border hover:bg-surface-subtle"
                    }`}
                  >
                    {selected && (
                      <span className="material-symbols-outlined text-base" aria-hidden="true">
                        check
                      </span>
                    )}
                    <span className="font-label text-label-md">{mat}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface">Comentario final</span>
            <textarea
              rows={3}
              required
              minLength={5}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Describe brevemente la reparación realizada..."
              className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md px-lg py-md font-body text-body-lg text-pretty focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change"
            />
          </label>

          <div className="flex flex-col items-center gap-sm pt-sm">
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-sm bg-success text-on-success rounded-xl px-xl py-lg shadow-sm hover:opacity-95 active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success focus-visible:ring-offset-2 transition-transform duration-state-change"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                check_circle
              </span>
              <span className="font-label text-label-lg">
                {submitting ? "Guardando cierre…" : "Marcar como resuelto"}
              </span>
            </button>

            <p className="font-body text-body-md text-on-surface-variant text-center">
              La evidencia y nota de cierre se guardan en Firestore
            </p>
          </div>
        </form>
      </main>
    </div>
  );
}

export default function CerrarTrabajoPage() {
  return (
    <RequireAuth allowedRoles={["crew", "admin"]} loginHref="/">
      <Suspense fallback={<div className="min-h-screen w-full bg-background max-w-md mx-auto" />}>
        <CerrarTrabajoContent />
      </Suspense>
    </RequireAuth>
  );
}
