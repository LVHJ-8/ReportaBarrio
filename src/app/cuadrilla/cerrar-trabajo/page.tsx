"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { DEFAULT_REPORT_SLUG, findReportByIdOrSlug } from "@/lib/mockData";

const MATERIALS = ["Asfalto", "Cemento", "Cono", "Foco LED"] as const;

function CerrarTrabajoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawId = searchParams.get("id") ?? DEFAULT_REPORT_SLUG;
  const report = findReportByIdOrSlug(rawId) ?? findReportByIdOrSlug(DEFAULT_REPORT_SLUG);
  const reportSlug = report?.slug ?? DEFAULT_REPORT_SLUG;
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>(["Asfalto", "Cono"]);
  const [afterPhotoUploaded, setAfterPhotoUploaded] = useState(false);
  const [comment, setComment] = useState(
    "Se niveló la base y se aplicó mezcla asfáltica en caliente. Queda señalizado durante 2 horas."
  );

  function toggleMaterial(mat: string) {
    setSelectedMaterials((prev) =>
      prev.includes(mat) ? prev.filter((item) => item !== mat) : [...prev, mat]
    );
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    router.push("/cuadrilla/asignaciones");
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
              {report.id}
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
          <section className="flex flex-col gap-sm">
            <span className="font-label text-label-md text-on-surface">Evidencia fotográfica</span>

            <div className="grid grid-cols-2 gap-md">
              <div className="flex flex-col gap-xs">
                <div className="relative aspect-square rounded-md overflow-hidden border border-border bg-surface shadow-sm">
                  <img
                    src="/images/stitch-17ce849c1ff4.jpg"
                    alt="Foto antes de la reparación"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-sm left-sm bg-surface/95 text-on-surface rounded-full px-sm py-xs shadow-sm inline-flex items-center gap-xs">
                    <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                    <span className="font-label text-label-sm">Lista</span>
                  </span>
                </div>
                <span className="font-label text-label-md text-on-surface text-center">
                  Foto antes
                </span>
              </div>

              <div className="flex flex-col gap-xs">
                <button
                  type="button"
                  onClick={() => setAfterPhotoUploaded((prev) => !prev)}
                  className="aspect-square rounded-md border-2 border-dashed border-border-strong bg-surface flex flex-col items-center justify-center gap-sm p-md hover:border-primary hover:bg-primary-container/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change overflow-hidden relative"
                >
                  {afterPhotoUploaded ? (
                    <>
                      <img
                        src="/images/stitch-5277daafb729.jpg"
                        alt="Foto después de la reparación"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <span className="relative z-10 bg-surface/95 text-on-surface rounded-full px-sm py-xs shadow-sm inline-flex items-center gap-xs">
                        <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                        <span className="font-label text-label-sm">Lista</span>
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
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Describe brevemente la reparación realizada..."
              className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md px-lg py-md font-body text-body-lg text-pretty focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change"
            />
          </label>

          <div className="flex flex-col items-center gap-sm pt-sm">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-sm bg-success text-on-success rounded-xl px-xl py-lg shadow-sm hover:opacity-95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success focus-visible:ring-offset-2 transition-transform duration-state-change"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                check_circle
              </span>
              <span className="font-label text-label-lg">Marcar como resuelto</span>
            </button>

            <p className="font-body text-body-md text-on-surface-variant text-center">
              El ciudadano será notificado
            </p>
          </div>
        </form>
      </main>
    </div>
  );
}

export default function CerrarTrabajoPage() {
  return (
    <Suspense fallback={<div className="min-h-screen w-full bg-background max-w-md mx-auto" />}>
      <CerrarTrabajoContent />
    </Suspense>
  );
}
