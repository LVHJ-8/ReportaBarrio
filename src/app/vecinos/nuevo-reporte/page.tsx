"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";

const DAMAGE_TYPES = [
  { value: "Bache", icon: "warning" },
  { value: "Luminaria", icon: "lightbulb" },
  { value: "Desagüe", icon: "water_drop" },
  { value: "Vereda", icon: "directions_walk" },
  { value: "Semáforo", icon: "traffic" },
  { value: "Otro", icon: "more_horiz" },
];

export default function NuevoReportePage() {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedType, setSelectedType] = useState(DAMAGE_TYPES[0]);
  const [description, setDescription] = useState(
    "Hueco grande que dificulta el paso de vehículos"
  );
  const [photoAttached, setPhotoAttached] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    router.push("/vecinos/mis-reportes");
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
          <button
            type="button"
            onClick={() => setPhotoAttached((prev) => !prev)}
            className="w-full bg-surface border-2 border-dashed border-border-strong rounded-md px-xl py-2xl flex flex-col items-center justify-center gap-md hover:border-primary hover:bg-primary-container/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change"
          >
            {photoAttached ? (
              <>
                <img
                  src="/images/stitch-17ce849c1ff4.jpg"
                  alt="Vista previa de foto seleccionada"
                  className="w-24 h-24 rounded-md object-cover border border-border"
                />
                <span className="font-title text-title-md text-primary">
                  Foto adjuntada (toca para cambiar)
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
                  Una imagen clara ayuda a ubicar y atender el daño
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
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md px-lg py-md font-body text-body-lg text-pretty focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
            />
          </label>

          <section className="bg-surface border border-border rounded-md overflow-hidden shadow-sm flex flex-col">
            <div className="relative w-full h-36 bg-surface-subtle overflow-hidden">
              <svg
                className="w-full h-full"
                viewBox="0 0 360 144"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <rect width="360" height="144" fill="#EEF3F9" />
                <rect x="24" y="16" width="84" height="44" rx="4" fill="#E2E8F0" />
                <rect x="128" y="16" width="104" height="44" rx="4" fill="#E2E8F0" />
                <rect x="252" y="16" width="84" height="44" rx="4" fill="#E2E8F0" />
                <rect x="24" y="80" width="84" height="48" rx="4" fill="#E2E8F0" />
                <rect x="128" y="80" width="104" height="48" rx="4" fill="#DCE8D5" />
                <rect x="252" y="80" width="84" height="48" rx="4" fill="#E2E8F0" />
                <path d="M0 70 H360" stroke="#FFFFFF" strokeWidth="10" />
                <path d="M118 0 V144" stroke="#FFFFFF" strokeWidth="10" />
                <path d="M242 0 V144" stroke="#FFFFFF" strokeWidth="8" />
                <path d="M0 70 H360" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="4 4" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="w-10 h-10 rounded-full bg-surface shadow-md flex items-center justify-center border border-border">
                  <span
                    className="material-symbols-outlined text-2xl text-accent material-symbols-filled"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                </span>
              </div>
            </div>

            <div className="p-lg flex items-center justify-between gap-md">
              <div className="flex items-start gap-sm min-w-0">
                <span
                  className="material-symbols-outlined text-xl text-primary shrink-0 mt-xs"
                  aria-hidden="true"
                >
                  pin_drop
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-surface">
                    Av. Arequipa 1240, Lince
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant">
                    Ubicación detectada por GPS
                  </span>
                </div>
              </div>
              <Link
                href="/vecinos/mapa"
                className="font-label text-label-md text-primary shrink-0 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
              >
                Ajustar ubicación
              </Link>
            </div>
          </section>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-sm bg-primary text-on-primary rounded-xl px-xl py-lg shadow-sm hover:opacity-95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-transform duration-state-change ease-state-change"
          >
            <span className="font-label text-label-lg">Enviar reporte</span>
          </button>
        </form>
      </main>
    </div>
  );
}
