"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, MouseEvent, useEffect, useRef, useState } from "react";
import { AdminSidebar, AdminTopBar } from "@/components/AdminShell";
import { useAuth } from "@/components/AuthProvider";
import { RequireAuth } from "@/components/RequireAuth";
import {
  CREW_OPTIONS,
  CreateReportInputSchema,
  REPORT_TYPES,
  type ReportPriority,
  type ReportType,
} from "@/domain/report";
import { createReport } from "@/lib/firebase/reportsRepository";

function AdminCrearReporteContent() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const [pinPos, setPinPos] = useState<{ x: string; y: string }>({ x: "50%", y: "50%" });
  const [damageType, setDamageType] = useState<ReportType>("Bache");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<ReportPriority>("Normal");
  const [assignedCrewId, setAssignedCrewId] = useState<string>("norte");
  const [registerCitizen, setRegisterCitizen] = useState(true);
  const [citizenName, setCitizenName] = useState("");
  const [citizenPhone, setCitizenPhone] = useState("");
  const [address, setAddress] = useState("Av. Arequipa 1240, Lince");
  const [zone, setZone] = useState("Lince Norte");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    };
  }, [photoPreviewUrl]);

  function handleMapClick(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(16, Math.min(rect.width - 16, e.clientX - rect.left));
    const y = Math.max(16, Math.min(rect.height - 16, e.clientY - rect.top));
    setPinPos({ x: `${x}px`, y: `${y}px` });
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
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
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    if (!user) return;

    const cleanAddress = address.trim();
    const validation = CreateReportInputSchema.safeParse({
      type: damageType,
      title: `${damageType} – ${cleanAddress || "Incidencia municipal"}`,
      description,
      location: {
        lat: -12.0824,
        lng: -77.0341,
        address: cleanAddress,
        zone,
      },
      priority,
    });

    if (!validation.success) {
      setErrorMessage(validation.error.issues[0]?.message ?? "Revisa los campos del formulario.");
      return;
    }

    setSubmitting(true);
    try {
      const reporterName =
        registerCitizen && citizenName.trim()
          ? citizenName.trim()
          : profile?.name ?? user.displayName ?? "Operador municipal";

      const result = await createReport(
        validation.data,
        {
          uid: user.uid,
          name: reporterName,
          phone: registerCitizen ? citizenPhone.trim() : "",
        },
        photoFile,
        {
          assignedCrewId: assignedCrewId || null,
          status: assignedCrewId ? "Asignado" : "Recibido",
        }
      );

      router.replace(`/admin/reportes/${result.id}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "No se pudo crear el reporte en Firestore."
      );
    } finally {
      setSubmitting(false);
    }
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
              onChange={handleFileChange}
              className="hidden"
              aria-label="Seleccionar fotografía de la incidencia"
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
              <section className="lg:col-span-6 bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-lg">
                <h2 className="font-title text-title-lg text-on-surface">
                  Detalles de la incidencia
                </h2>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full bg-background border-2 border-dashed border-border-strong rounded-md px-xl py-2xl flex flex-col items-center justify-center gap-sm hover:border-primary hover:bg-primary-container/30 transition-colors duration-state-change"
                >
                  {photoPreviewUrl ? (
                    <>
                      <img
                        src={photoPreviewUrl}
                        alt="Foto adjunta"
                        className="w-24 h-24 rounded-md object-cover border border-border"
                      />
                      <span className="font-title text-title-md text-primary">
                        {photoFile?.name ?? "Foto seleccionada"} (clic para cambiar)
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
                        Formatos JPG o PNG hasta 5 MB
                      </span>
                    </>
                  )}
                </button>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">Tipo de daño</span>
                  <select
                    value={damageType}
                    onChange={(e) => setDamageType(e.target.value as ReportType)}
                    className="w-full bg-surface border border-border rounded-md px-md py-md font-body text-body-lg text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    {REPORT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-md text-on-surface">Descripción</span>
                  <textarea
                    rows={5}
                    required
                    minLength={5}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-on-surface">Dirección</span>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full bg-surface text-on-surface border border-border rounded-md px-md py-sm font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-on-surface">Zona</span>
                    <select
                      value={zone}
                      onChange={(e) => setZone(e.target.value)}
                      className="w-full bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      <option>Lince Norte</option>
                      <option>Lince Sur</option>
                      <option>Cercado</option>
                      <option>Magdalena</option>
                    </select>
                  </label>
                </div>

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
                      value={assignedCrewId}
                      onChange={(e) => setAssignedCrewId(e.target.value)}
                      className="w-full bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="">Sin asignar</option>
                      {CREW_OPTIONS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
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
                          value={citizenName}
                          onChange={(e) => setCitizenName(e.target.value)}
                          placeholder="Ej. Rosa Quispe Huamán"
                          className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md px-md py-sm font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </label>

                      <label className="flex flex-col gap-xs">
                        <span className="font-label text-label-md text-on-surface">Teléfono</span>
                        <input
                          type="tel"
                          inputMode="tel"
                          value={citizenPhone}
                          onChange={(e) => setCitizenPhone(e.target.value)}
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
                disabled={submitting}
                className="inline-flex items-center justify-center gap-xs bg-primary text-on-primary rounded-xl px-xl py-md shadow-sm hover:opacity-95 active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-transform duration-state-change"
              >
                <span className="font-label text-label-lg">
                  {submitting ? "Creando…" : "Crear reporte"}
                </span>
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}

export default function AdminCrearReportePage() {
  return (
    <RequireAuth allowedRoles={["admin"]} loginHref="/admin/acceso">
      <AdminCrearReporteContent />
    </RequireAuth>
  );
}
