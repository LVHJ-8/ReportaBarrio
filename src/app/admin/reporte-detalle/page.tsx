"use client";

import { FormEvent, useState } from "react";
import { AdminSidebar, AdminTopBar } from "@/components/AdminShell";
import { ReportTimeline } from "@/components/ReportTimeline";
import { PriorityChip, StatusChip } from "@/components/StatusChip";
import type { ReportPriority, ReportStatus } from "@/lib/mockData";

const GALLERY_PHOTOS = [
  { src: "/images/stitch-5277daafb729.jpg", alt: "Foto 1" },
  { src: "/images/stitch-17ce849c1ff4.jpg", alt: "Foto 2" },
];

export default function AdminDetalleReportePage() {
  const [mainImage, setMainImage] = useState(GALLERY_PHOTOS[0].src);
  const [status, setStatus] = useState<ReportStatus>("En proceso");
  const [crew, setCrew] = useState("Cuadrilla Norte");
  const [priority, setPriority] = useState<ReportPriority>("Urgente");
  const [notes, setNotes] = useState("Llevar mezcla asfáltica y señalización");
  const [savedToast, setSavedToast] = useState(false);

  function handleSave(e: FormEvent) {
    e.preventDefault();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  return (
    <div className="min-h-screen w-full flex bg-background">
      <AdminSidebar active="reportes" />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopBar
          backHref="/admin/reportes"
          backLabel="Volver a Reportes"
          badge={{ code: "#RB-1042", subtitle: "Reporte ciudadano" }}
          showBell={false}
        />

        <main className="flex-1 p-2xl max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          <div className="lg:col-span-7 flex flex-col gap-xl">
            <section className="bg-surface border border-border rounded-md p-lg shadow-sm flex flex-col gap-md">
              <div className="w-full h-72 rounded-md overflow-hidden bg-surface-subtle border border-border">
                <img
                  src={mainImage}
                  alt="Vista principal del bache en Av. Arequipa cdra. 12"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center gap-md">
                {GALLERY_PHOTOS.map((photo) => {
                  const selected = mainImage === photo.src;
                  return (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() => setMainImage(photo.src)}
                      className={`w-20 h-16 rounded-sm overflow-hidden shrink-0 ${
                        selected ? "border-2 border-primary" : "border border-border hover:border-primary"
                      }`}
                    >
                      <img src={photo.src} alt={photo.alt} className="w-full h-full object-cover" />
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-md">
              <div className="flex items-center gap-sm">
                <StatusChip status={status} />
                <PriorityChip priority={priority} withDot />
              </div>

              <h1 className="font-headline text-headline-lg text-on-surface">
                Bache en Av. Arequipa cdra. 12
              </h1>

              <p className="font-body text-body-lg text-on-surface text-pretty">
                Hueco grande de aproximadamente 80 cm de diámetro en el carril derecho que dificulta
                el paso de vehículos y representa riesgo para ciclistas, especialmente en horas de
                la noche.
              </p>
            </section>

            <section className="bg-surface border border-border rounded-md overflow-hidden shadow-sm flex flex-col">
              <div className="relative w-full h-48 bg-surface-subtle overflow-hidden">
                <svg
                  className="w-full h-full"
                  viewBox="0 0 640 192"
                  preserveAspectRatio="xMidYMid slice"
                  aria-hidden="true"
                >
                  <rect width="640" height="192" fill="#EEF3F9" />
                  <rect x="24" y="20" width="140" height="60" rx="6" fill="#E2E8F0" />
                  <rect x="188" y="20" width="180" height="60" rx="6" fill="#DCE8D5" />
                  <rect x="392" y="20" width="220" height="60" rx="6" fill="#E2E8F0" />
                  <rect x="24" y="108" width="140" height="64" rx="6" fill="#E2E8F0" />
                  <rect x="188" y="108" width="180" height="64" rx="6" fill="#E2E8F0" />
                  <rect x="392" y="108" width="220" height="64" rx="6" fill="#E2E8F0" />
                  <path d="M0 94 H640" stroke="#FFFFFF" strokeWidth="12" />
                  <path d="M176 0 V192" stroke="#FFFFFF" strokeWidth="12" />
                  <path d="M380 0 V192" stroke="#FFFFFF" strokeWidth="12" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="w-11 h-11 rounded-full bg-surface shadow-md border border-border flex items-center justify-center">
                    <span
                      className="material-symbols-outlined text-2xl text-accent material-symbols-filled"
                      aria-hidden="true"
                    >
                      location_on
                    </span>
                  </span>
                </div>
              </div>
              <div className="px-xl py-md flex items-center justify-between gap-md">
                <span className="font-title text-title-md text-on-surface">
                  Av. Arequipa cdra. 12, Lince
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  -12.0824, -77.0341
                </span>
              </div>
            </section>

            <ReportTimeline
              title="Historial de estados"
              assignedLabel={`Asignado a ${crew}`}
              pendingBgClass="bg-surface"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col gap-xl">
            <section className="bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-lg">
              <h2 className="font-title text-title-lg text-on-surface">Gestión del reporte</h2>

              <form className="flex flex-col gap-lg" onSubmit={handleSave}>
                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">Cambiar estado</span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ReportStatus)}
                    className="w-full bg-surface border border-border rounded-md px-md py-md font-body text-body-lg text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option>Recibido</option>
                    <option>En revisión</option>
                    <option>Asignado</option>
                    <option>En proceso</option>
                    <option>Resuelto</option>
                  </select>
                </label>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">Asignar cuadrilla</span>
                  <select
                    value={crew}
                    onChange={(e) => setCrew(e.target.value)}
                    className="w-full bg-surface border border-border rounded-md px-md py-md font-body text-body-lg text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option>Cuadrilla Norte</option>
                    <option>Cuadrilla Sur</option>
                    <option>Cuadrilla Eléctrica</option>
                    <option>Cuadrilla Centro</option>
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
                    className="w-full bg-surface text-on-surface border border-border rounded-md px-md py-md font-body text-body-lg text-pretty focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-sm bg-primary text-on-primary rounded-xl px-xl py-md shadow-sm hover:opacity-95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-transform duration-state-change"
                >
                  <span className="font-label text-label-lg">
                    {savedToast ? "Cambios guardados" : "Guardar cambios"}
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
                  <span className="font-label text-label-lg">RQ</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-surface">Rosa Quispe Huamán</span>
                  <span className="font-body text-body-md text-on-surface-variant">
                    Vecina verificada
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
                    987 654 321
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
                    rosa.quispe@correo.pe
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
