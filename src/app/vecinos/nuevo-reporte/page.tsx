"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { CivicMap } from "@/components/CivicMap";
import { RequireAuth } from "@/components/RequireAuth";
import {
  CreateReportInputSchema,
  CUSCO_DISTRICTS,
  DEFAULT_CUSCO_DISTRICT,
  type ReportType,
} from "@/domain/report";
import { createReport } from "@/lib/firebase/reportsRepository";
import { DEFAULT_MAP_CENTER } from "@/lib/maps/mapConfig";

const DAMAGE_TYPES: Array<{ value: ReportType; icon: string }> = [
  { value: "Bache", icon: "warning" },
  { value: "Luminaria", icon: "lightbulb" },
  { value: "Desagüe", icon: "water_drop" },
  { value: "Vereda", icon: "directions_walk" },
  { value: "Semáforo", icon: "traffic" },
  { value: "Otro", icon: "more_horiz" },
];

function NuevoReporteContent() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedType, setSelectedType] = useState(DAMAGE_TYPES[0]);
  const [address, setAddress] = useState("Av. El Sol 450, Cusco");
  const [zone, setZone] = useState<string>(DEFAULT_CUSCO_DISTRICT);
  const [description, setDescription] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: DEFAULT_MAP_CENTER[0],
    lng: DEFAULT_MAP_CENTER[1],
  });
  const [gpsStatus, setGpsStatus] = useState<string>("Ubicación predeterminada (Cusco)");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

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

  function handleDetectLocation() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("Tu navegador no soporta geolocalización; ingresa la dirección.");
      return;
    }

    setGpsStatus("Obteniendo coordenadas GPS…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(5));
        const lng = Number(position.coords.longitude.toFixed(5));
        setCoords({ lat, lng });
        setGpsStatus(`GPS detectado (${lat}, ${lng})`);
      },
      () => {
        setGpsStatus("No se pudo obtener GPS; verifica permisos o usa dirección manual.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!user) {
      setErrorMessage("Debes iniciar sesión para enviar un reporte.");
      return;
    }

    const cleanAddress = address.trim();
    const generatedTitle = `${selectedType.value} – ${cleanAddress || "Incidencia urbana"}`;

    const validation = CreateReportInputSchema.safeParse({
      type: selectedType.value,
      title: generatedTitle,
      description,
      location: {
        lat: coords.lat,
        lng: coords.lng,
        address: cleanAddress,
        zone,
      },
      priority: "Normal",
    });

    if (!validation.success) {
      const firstIssue = validation.error.issues[0];
      setErrorMessage(firstIssue?.message ?? "Revisa los campos del formulario.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await createReport(
        validation.data,
        {
          uid: user.uid,
          name: profile?.name ?? user.displayName ?? "Vecino",
        },
        photoFile
      );

      router.replace(`/vecinos/reportes/${result.id}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "No se pudo guardar el reporte en Firestore."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg py-md flex items-center gap-md">
        <Link
          href="/vecinos/mis-reportes"
          aria-label="Regresar"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface text-on-surface hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change"
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">
            arrow_back
          </span>
        </Link>
        <h1 className="font-title text-title-lg text-on-surface">Nuevo reporte</h1>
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
            onChange={handleFileChange}
            className="hidden"
            aria-label="Adjuntar fotografía de la incidencia"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full bg-surface border-2 border-dashed border-border-strong rounded-md px-xl py-2xl flex flex-col items-center justify-center gap-md hover:border-primary hover:bg-primary-container/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change"
          >
            {photoPreviewUrl ? (
              <>
                <img
                  src={photoPreviewUrl}
                  alt="Vista previa de foto seleccionada"
                  className="w-28 h-28 rounded-md object-cover border border-border"
                />
                <span className="font-title text-title-md text-primary">
                  {photoFile?.name ?? "Foto adjuntada"} (toca para cambiar)
                </span>
              </>
            ) : (
              <>
                <span className="w-14 h-14 rounded-full bg-primary-container text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-3xl" aria-hidden="true">
                    add_a_photo
                  </span>
                </span>
                <span className="font-title text-title-md text-on-surface">
                  Toma o sube una foto
                </span>
                <span className="font-body text-body-md text-on-surface-variant">
                  Opcional: una imagen clara ayuda a ubicar y atender el daño
                </span>
              </>
            )}
          </button>

          <div ref={dropdownRef} className="flex flex-col gap-xs relative">
            <span id="damage-label" className="font-label text-label-md text-on-surface">
              Tipo de daño
            </span>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
              aria-labelledby="damage-label"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="w-full bg-surface text-on-surface border border-border rounded-md px-lg py-md flex items-center justify-between gap-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
            >
              <span className="flex items-center gap-md">
                <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
                  {selectedType.icon}
                </span>
                <span className="font-body text-body-lg text-on-surface">{selectedType.value}</span>
              </span>
              <span
                className="material-symbols-outlined text-xl text-on-surface-variant"
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>

            {dropdownOpen && (
              <ul
                role="listbox"
                aria-labelledby="damage-label"
                className="absolute top-full left-0 right-0 mt-xs z-30 bg-surface border border-border rounded-md shadow-lg py-xs"
              >
                {DAMAGE_TYPES.map((opt) => {
                  const isSelected = opt.value === selectedType.value;
                  return (
                    <li
                      key={opt.value}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setSelectedType(opt);
                        setDropdownOpen(false);
                      }}
                      className={`px-lg py-md flex items-center gap-md cursor-pointer text-on-surface hover:bg-surface-subtle ${
                        isSelected ? "bg-primary-container/50" : ""
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-xl text-primary"
                        aria-hidden="true"
                      >
                        {opt.icon}
                      </span>
                      <span className="font-body text-body-lg">{opt.value}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface">Descripción</span>
            <textarea
              rows={3}
              required
              minLength={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe el problema urbano (ej. Hueco grande que dificulta el paso de vehículos)"
              className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md px-lg py-md font-body text-body-lg text-pretty focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
            />
          </label>

          <section className="bg-surface border border-border rounded-md p-lg shadow-sm flex flex-col gap-md">
            <div className="flex items-center justify-between gap-sm">
              <span className="font-title text-title-md text-on-surface">Ubicación</span>
              <button
                type="button"
                onClick={handleDetectLocation}
                className="inline-flex items-center gap-xs font-label text-label-md text-primary hover:underline"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  my_location
                </span>
                <span>Detectar GPS</span>
              </button>
            </div>

            <div className="relative w-full h-40 rounded-md overflow-hidden border border-border bg-surface-subtle">
              <CivicMap
                center={[coords.lat, coords.lng]}
                pickerCoords={[coords.lat, coords.lng]}
                onPickLocation={(pos) => {
                  setCoords(pos);
                  setGpsStatus(`Punto ajustado en mapa (${pos.lat}, ${pos.lng})`);
                }}
              />
            </div>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Dirección</span>
              <input
                type="text"
                required
                minLength={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Av. El Sol 450, Cusco"
                className="w-full bg-background text-on-surface border border-border rounded-md px-md py-sm font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Distrito / Zona</span>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="w-full bg-background text-on-surface border border-border rounded-md px-md py-sm font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                {CUSCO_DISTRICTS.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </label>

            <p className="font-body text-body-md text-on-surface-variant flex items-center gap-xs">
              <span className="material-symbols-outlined text-lg text-primary" aria-hidden="true">
                pin_drop
              </span>
              <span className="tabular-nums">{gpsStatus}</span>
            </p>
          </section>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-sm bg-primary text-on-primary rounded-xl px-xl py-lg shadow-sm hover:opacity-95 active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-transform duration-state-change ease-state-change"
          >
            <span className="font-label text-label-lg">
              {submitting ? "Enviando reporte…" : "Enviar reporte"}
            </span>
          </button>
        </form>
      </main>
    </div>
  );
}

export default function NuevoReportePage() {
  return (
    <RequireAuth allowedRoles={["citizen", "admin"]} loginHref="/">
      <NuevoReporteContent />
    </RequireAuth>
  );
}
