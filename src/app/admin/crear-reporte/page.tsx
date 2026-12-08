"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, MouseEvent, useState } from "react";
import { AdminSidebar, AdminTopBar } from "@/components/AdminShell";
import type { ReportPriority } from "@/lib/mockData";

export default function AdminCrearReportePage() {
  const router = useRouter();
  const [pinPos, setPinPos] = useState<{ x: string; y: string }>({ x: "50%", y: "50%" });
  const [priority, setPriority] = useState<ReportPriority>("Normal");
  const [registerCitizen, setRegisterCitizen] = useState(true);
  const [address, setAddress] = useState("Av. Arequipa 1240, Lince");
  const [photoAttached, setPhotoAttached] = useState(false);

  function handleMapClick(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(16, Math.min(rect.width - 16, e.clientX - rect.left));
    const y = Math.max(16, Math.min(rect.height - 16, e.clientY - rect.top));
    setPinPos({ x: `${x}px`, y: `${y}px` });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    router.push("/admin/reportes");
  }

  return (
    <div className="min-h-screen w-full flex bg-background">
      <AdminSidebar active="reportes" />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopBar
          title="Crear reporte"
          backHref="/admin/reportes"
          backLabel="Volver a Reportes"
          showBell={false}
        />

        <main className="flex-1 p-2xl max-w-7xl w-full mx-auto">
          <form className="flex flex-col gap-xl" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
              <section className="lg:col-span-6 bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-lg">
                <h2 className="font-title text-title-lg text-on-surface">
                  Detalles de la incidencia
                </h2>

                <button
                  type="button"
                  onClick={() => setPhotoAttached((prev) => !prev)}
                  className="w-full bg-background border-2 border-dashed border-border-strong rounded-md px-xl py-2xl flex flex-col items-center justify-center gap-sm hover:border-primary hover:bg-primary-container/30 transition-colors duration-state-change"
                >
                  {photoAttached ? (
                    <>
                      <img
                        src="/images/stitch-17ce849c1ff4.jpg"
                        alt="Foto adjunta"
                        className="w-24 h-24 rounded-md object-cover border border-border"
                      />
                      <span className="font-title text-title-md text-primary">
                        Foto seleccionada (clic para cambiar)
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="w-12 h-12 rounded-full bg-primary-container text-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                          add_a_photo
                        </span>
                      </span>
                      <span className="font-title text-title-md text-on-surface">
                        Sube o arrastra una foto
                      </span>
                      <span className="font-body text-body-md text-on-surface-variant">
                        Formatos JPG o PNG hasta 10 MB
                      </span>
                    </>
                  )}
                </button>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">Tipo de daño</span>
                  <select
                    defaultValue="Bache"
                    className="w-full bg-surface border border-border rounded-md px-md py-md font-body text-body-lg text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option>Bache</option>
                    <option>Luminaria</option>
                    <option>Desagüe</option>
                    <option>Vereda</option>
                    <option>Semáforo</option>
                    <option>Otro</option>
                  </select>
                </label>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">Descripción</span>
                  <textarea
                    rows={5}
                    placeholder="Describe el daño observado, referencias cercanas y posibles riesgos..."
                    className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md px-md py-md font-body text-body-lg text-pretty focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
              </section>

              <section className="lg:col-span-6 bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-lg">
                <h2 className="font-title text-title-lg text-on-surface">
                  Ubicación y asignación
                </h2>

                <div className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Selecciona el punto en el mapa
                  </span>
                  <div
                    role="application"
                    aria-label="Mapa para seleccionar ubicación"
                    onClick={handleMapClick}
                    className="relative w-full h-44 rounded-md bg-surface-subtle border border-border overflow-hidden cursor-crosshair"
                  >
                    <svg
                      className="w-full h-full pointer-events-none"
                      viewBox="0 0 560 176"
                      preserveAspectRatio="xMidYMid slice"
                      aria-hidden="true"
                    >
                      <rect width="560" height="176" fill="#EEF3F9" />
                      <rect x="20" y="16" width="120" height="56" rx="6" fill="#E2E8F0" />
                      <rect x="164" y="16" width="160" height="56" rx="6" fill="#DCE8D5" />
                      <rect x="348" y="16" width="192" height="56" rx="6" fill="#E2E8F0" />
                      <rect x="20" y="96" width="120" height="60" rx="6" fill="#E2E8F0" />
                      <rect x="164" y="96" width="160" height="60" rx="6" fill="#E2E8F0" />
                      <rect x="348" y="96" width="192" height="60" rx="6" fill="#E2E8F0" />
                      <path d="M0 84 H560" stroke="#FFFFFF" strokeWidth="12" />
                      <path d="M152 0 V176" stroke="#FFFFFF" strokeWidth="12" />
                      <path d="M336 0 V176" stroke="#FFFFFF" strokeWidth="12" />
                    </svg>
                    <div
                      style={{ left: pinPos.x, top: pinPos.y }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                    >
                      <span className="w-10 h-10 rounded-full bg-surface shadow-md border border-border flex items-center justify-center">
                        <span
                          className="material-symbols-outlined text-2xl text-accent material-symbols-filled"
                          aria-hidden="true"
                        >
                          location_on
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">Dirección</span>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-surface text-on-surface border border-border rounded-md px-md py-md font-body text-body-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                  <div className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-on-surface">Prioridad</span>
                    <div className="grid grid-cols-3 gap-xs" role="group" aria-label="Prioridad">
                      {(["Urgente", "Normal", "Baja"] as const).map((level) => {
                        const pressed = priority === level;
                        return (
                          <button
                            key={level}
                            type="button"
                            aria-pressed={pressed}
                            onClick={() => setPriority(level)}
                            className={`py-sm px-xs rounded-md border font-label text-label-sm text-center ${
                              pressed
                                ? "border-primary bg-primary-container text-on-primary-container"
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
                      Asignar cuadrilla
                    </span>
                    <select
                      defaultValue="Cuadrilla Norte"
                      className="w-full bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      <option>Sin asignar</option>
                      <option>Cuadrilla Norte</option>
                      <option>Cuadrilla Sur</option>
                      <option>Cuadrilla Eléctrica</option>
                    </select>
                  </label>
                </div>

                <div className="pt-md border-t border-border flex flex-col gap-md">
                  <div className="flex items-center justify-between gap-md">
                    <span id="citizen-toggle-label" className="font-label text-label-md text-on-surface">
                      Registrar a nombre de un ciudadano
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={registerCitizen}
                      aria-labelledby="citizen-toggle-label"
                      onClick={() => setRegisterCitizen((prev) => !prev)}
                      className={`relative inline-flex items-center w-12 h-7 rounded-full p-xs transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        registerCitizen ? "bg-primary" : "bg-border-strong"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full bg-surface shadow-sm transition-transform duration-state-change ${
                          registerCitizen ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {registerCitizen && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                      <label className="flex flex-col gap-xs">
                        <span className="font-label text-label-md text-on-surface">
                          Nombre del ciudadano
                        </span>
                        <input
                          type="text"
                          placeholder="Ej. Rosa Quispe Huamán"
                          className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md px-md py-sm font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </label>

                      <label className="flex flex-col gap-xs">
                        <span className="font-label text-label-md text-on-surface">Teléfono</span>
                        <input
                          type="tel"
                          inputMode="tel"
                          placeholder="987 654 321"
                          className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md px-md py-sm font-body text-body-md tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </label>
                    </div>
                  )}
                </div>
              </section>
            </div>

            <div className="flex items-center justify-end gap-md pt-md border-t border-border">
              <Link
                href="/admin/reportes"
                className="inline-flex items-center justify-center gap-xs bg-surface text-primary border border-border-strong rounded-xl px-xl py-md hover:bg-primary-container transition-colors duration-state-change"
              >
                <span className="font-label text-label-lg">Cancelar</span>
              </Link>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-xs bg-primary text-on-primary rounded-xl px-xl py-md shadow-sm hover:opacity-95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-transform duration-state-change"
              >
                <span className="font-label text-label-lg">Crear reporte</span>
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
