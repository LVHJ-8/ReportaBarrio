"use client";

import Link from "next/link";
import { useState } from "react";
import { citizenNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { StatusChip } from "@/components/StatusChip";
import type { ReportStatus } from "@/lib/mockData";

interface MapPinItem {
  id: string;
  category: "Baches" | "Luminarias" | "Desagües" | "Otro";
  title: string;
  status: ReportStatus;
  distance: string;
  image: string;
  icon: string;
  positionClass: string;
  pinStyle: string;
  ariaLabel: string;
}

const PINS: MapPinItem[] = [
  {
    id: "p1",
    category: "Otro",
    title: "Vereda dañada – Jr. Puno 210",
    status: "Recibido",
    distance: "a 650 m",
    image: "/images/stitch-17ce849c1ff4.jpg",
    icon: "more_horiz",
    positionClass: "top-44 left-12",
    pinStyle: "bg-recibido text-on-recibido",
    ariaLabel: "Reporte recibido en Jr. Puno",
  },
  {
    id: "p2",
    category: "Desagües",
    title: "Rejilla obstruida – Av. Petit Thouars 890",
    status: "En revisión",
    distance: "a 420 m",
    image: "/images/stitch-dbc5abac97b4.jpg",
    icon: "water_drop",
    positionClass: "top-56 right-16",
    pinStyle: "bg-warning text-on-warning",
    ariaLabel: "Reporte en revisión en Av. Petit Thouars",
  },
  {
    id: "p3",
    category: "Luminarias",
    title: "Luminaria apagada – Jr. Cusco 450",
    status: "Asignado",
    distance: "a 300 m",
    image: "/images/stitch-babb0b5accc1.jpg",
    icon: "lightbulb",
    positionClass: "top-72 left-28",
    pinStyle: "bg-primary text-on-primary",
    ariaLabel: "Luminaria apagada en Jr. Cusco 450",
  },
  {
    id: "p4",
    category: "Baches",
    title: "Bache profundo – Av. Arequipa cdra. 12",
    status: "En proceso",
    distance: "a 180 m",
    image: "/images/stitch-17ce849c1ff4.jpg",
    icon: "warning",
    positionClass: "top-96 right-24",
    pinStyle: "bg-accent text-on-accent",
    ariaLabel: "Bache en proceso en Av. Arequipa",
  },
  {
    id: "p5",
    category: "Desagües",
    title: "Desagüe obstruido – Calle Lima 88",
    status: "Resuelto",
    distance: "a 540 m",
    image: "/images/stitch-dbc5abac97b4.jpg",
    icon: "check",
    positionClass: "top-80 left-10",
    pinStyle: "bg-success text-on-success",
    ariaLabel: "Desagüe resuelto en Calle Lima",
  },
];

const CATEGORIES = ["Todos", "Baches", "Luminarias", "Desagües"] as const;

export default function MapaReportesPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");
  const [selectedPin, setSelectedPin] = useState<MapPinItem>(PINS[2]);
  const [searchQuery, setSearchQuery] = useState("");

  const visiblePins = PINS.filter((p) => {
    const matchCategory = selectedCategory === "Todos" || p.category === selectedCategory;
    const matchSearch =
      !searchQuery.trim() ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto relative overflow-hidden">
      <main className="flex-1 relative min-h-[680px] bg-surface-subtle overflow-hidden">
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 390 740"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="390" height="740" fill="#EDF2F7" />
          <rect x="18" y="90" width="96" height="90" rx="8" fill="#E2E8F0" />
          <rect x="134" y="90" width="110" height="90" rx="8" fill="#DCE8D5" />
          <rect x="264" y="90" width="108" height="90" rx="8" fill="#E2E8F0" />

          <rect x="18" y="204" width="96" height="110" rx="8" fill="#E2E8F0" />
          <rect x="134" y="204" width="110" height="110" rx="8" fill="#E2E8F0" />
          <rect x="264" y="204" width="108" height="110" rx="8" fill="#DCE8D5" />

          <rect x="18" y="338" width="96" height="110" rx="8" fill="#E2E8F0" />
          <rect x="134" y="338" width="110" height="110" rx="8" fill="#E2E8F0" />
          <rect x="264" y="338" width="108" height="110" rx="8" fill="#E2E8F0" />

          <rect x="18" y="472" width="96" height="120" rx="8" fill="#DCE8D5" />
          <rect x="134" y="472" width="110" height="120" rx="8" fill="#E2E8F0" />
          <rect x="264" y="472" width="108" height="120" rx="8" fill="#E2E8F0" />

          <path d="M0 192 H390" stroke="#FFFFFF" strokeWidth="14" />
          <path d="M0 326 H390" stroke="#FFFFFF" strokeWidth="16" />
          <path d="M0 460 H390" stroke="#FFFFFF" strokeWidth="12" />
          <path d="M124 0 V740" stroke="#FFFFFF" strokeWidth="14" />
          <path d="M254 0 V740" stroke="#FFFFFF" strokeWidth="14" />
          <circle cx="254" cy="326" r="22" fill="#EDF2F7" stroke="#FFFFFF" strokeWidth="10" />
        </svg>

        {visiblePins.map((pin) => {
          const isSelected = selectedPin.id === pin.id;
          return (
            <button
              key={pin.id}
              type="button"
              aria-label={pin.ariaLabel}
              onClick={() => setSelectedPin(pin)}
              className={`absolute ${pin.positionClass} ${pin.pinStyle} rounded-full border-2 border-surface flex items-center justify-center transition-transform duration-state-change ${
                isSelected
                  ? "w-11 h-11 shadow-lg ring-4 ring-primary/30 scale-110 z-10"
                  : "w-9 h-9 shadow-md hover:scale-110"
              }`}
            >
              <span
                className={`material-symbols-outlined ${isSelected ? "text-xl" : "text-lg"}`}
                aria-hidden="true"
              >
                {pin.icon}
              </span>
            </button>
          );
        })}

        <header className="relative z-20 px-lg pt-lg flex flex-col gap-md">
          <label className="w-full bg-surface border border-border rounded-md shadow-md px-lg py-md flex items-center gap-sm">
            <span
              className="material-symbols-outlined text-xl text-on-surface-variant shrink-0"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar dirección"
              aria-label="Buscar dirección"
              className="w-full bg-transparent border-0 p-0 text-on-surface placeholder:text-on-surface-variant font-body text-body-lg focus:ring-0 focus:outline-none"
            />
          </label>

          <div
            className="flex items-center gap-sm overflow-x-auto pb-xs"
            role="group"
            aria-label="Filtrar reportes en mapa"
          >
            {CATEGORIES.map((cat) => {
              const pressed = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 inline-flex items-center gap-xs rounded-full px-lg py-sm shadow-sm transition-colors duration-state-change ${
                    pressed
                      ? "bg-primary text-on-primary"
                      : "bg-surface text-on-surface border border-border hover:bg-surface-subtle"
                  }`}
                >
                  <span className="font-label text-label-md">{cat}</span>
                </button>
              );
            })}
          </div>
        </header>

        <div className="absolute bottom-lg left-lg right-lg z-20 flex flex-col gap-md">
          <div className="flex justify-end">
            <button
              type="button"
              aria-label="Mi ubicación"
              onClick={() => setSelectedPin(PINS[2])}
              className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface text-on-surface border border-border shadow-md hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                my_location
              </span>
            </button>
          </div>

          <article className="bg-surface border border-border rounded-md p-lg shadow-lg flex flex-col gap-md">
            <div className="flex items-start gap-md">
              <img
                src={selectedPin.image}
                alt={selectedPin.title}
                className="w-20 h-20 rounded-md object-cover shrink-0 border border-border"
              />
              <div className="flex-1 min-w-0 flex flex-col gap-xs">
                <div className="flex items-center justify-between gap-sm">
                  <StatusChip status={selectedPin.status} />
                  <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                    {selectedPin.distance}
                  </span>
                </div>

                <h2 className="font-title text-title-md text-on-surface text-pretty">
                  {selectedPin.title}
                </h2>
              </div>
            </div>

            <Link
              href="/vecinos/reporte"
              className="w-full inline-flex items-center justify-center gap-sm bg-primary text-on-primary rounded-xl px-xl py-md shadow-sm hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-opacity duration-state-change"
            >
              <span className="font-label text-label-lg">Ver detalle</span>
            </Link>
          </article>
        </div>
      </main>

      <MobileBottomNav items={citizenNavItems("mapa")} />
    </div>
  );
}
