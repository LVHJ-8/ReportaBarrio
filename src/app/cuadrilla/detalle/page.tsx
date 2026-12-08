"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { PriorityChip } from "@/components/StatusChip";

export default function CuadrillaDetallePage() {
  const router = useRouter();
  const trackRef = useRef<HTMLDivElement>(null);
  const [slideIndex, setSlideIndex] = useState(1);

  function handleScroll() {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth) + 1;
    setSlideIndex(Math.min(Math.max(idx, 1), 2));
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="relative w-full h-60 bg-surface-subtle overflow-hidden">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scroll-smooth"
        >
          <img
            src="/images/stitch-5277daafb729.jpg"
            alt="Vista general del bache en Av. Arequipa cdra. 12"
            className="w-full h-full object-cover shrink-0 snap-center"
          />
          <img
            src="/images/stitch-17ce849c1ff4.jpg"
            alt="Detalle cercano del bache"
            className="w-full h-full object-cover shrink-0 snap-center"
          />
        </div>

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

        <div className="absolute bottom-md right-lg bg-surface/90 border border-border rounded-full px-md py-xs shadow-sm">
          <span className="font-label text-label-sm text-on-surface tabular-nums">
            {slideIndex} / 2
          </span>
        </div>
      </header>

      <main className="flex-1 px-lg py-xl flex flex-col gap-xl">
        <section className="flex flex-col gap-md">
          <div className="flex items-center justify-between gap-sm">
            <PriorityChip priority="Urgente" withDot />
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              #RB-1042
            </span>
          </div>

          <h1 className="font-headline text-headline-md text-on-surface text-balance">
            Bache profundo – Av. Arequipa cdra. 12
          </h1>

          <p className="font-body text-body-lg text-on-surface text-pretty">
            Hundimiento de asfalto en el carril derecho frente al cruce peatonal. El tráfico circula
            lento y requiere reparación inmediata de la base.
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
              Llevar mezcla asfáltica y señalización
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
                Av. Arequipa cdra. 12, Lince
              </span>
              <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                a 1.2 km · 5 min en camioneta
              </span>
            </div>

            <Link
              href="/vecinos/mapa"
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

      <footer className="bg-surface border-t border-border px-lg py-lg flex flex-col gap-md">
        <button
          type="button"
          onClick={() => router.push("/cuadrilla/cerrar-trabajo")}
          className="w-full inline-flex items-center justify-center gap-sm bg-accent text-on-accent rounded-xl px-xl py-lg shadow-sm hover:opacity-95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 transition-transform duration-state-change"
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">
            play_arrow
          </span>
          <span className="font-label text-label-lg">Iniciar trabajo</span>
        </button>

        <Link
          href="/cuadrilla/asignaciones"
          className="w-full inline-flex items-center justify-center gap-xs bg-surface text-on-surface-variant border border-border rounded-xl px-lg py-sm hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
        >
          <span className="font-label text-label-md">No se pudo atender</span>
        </Link>
      </footer>
    </div>
  );
}
