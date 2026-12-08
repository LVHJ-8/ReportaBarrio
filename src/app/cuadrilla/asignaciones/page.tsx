"use client";

import Link from "next/link";
import { useState } from "react";
import { crewNavItems, MobileBottomNav } from "@/components/MobileBottomNav";

type CrewTab = "pendientes" | "ejecucion" | "completados";

interface AssignmentCard {
  id: string;
  tab: CrewTab;
  badgeLabel: string;
  badgeContainer: string;
  badgeDot: string;
  rightMeta: string;
  title: string;
  address: string;
  icon: string;
  iconColor?: string;
  image: string;
}

const ASSIGNMENTS: AssignmentCard[] = [
  {
    id: "a1",
    tab: "pendientes",
    badgeLabel: "Urgente",
    badgeContainer: "bg-error-container text-on-error-container",
    badgeDot: "bg-error",
    rightMeta: "a 1.2 km",
    title: "Bache profundo – Av. Arequipa cdra. 12 – Urgente",
    address: "Av. Arequipa cdra. 12, Lince",
    icon: "warning",
    image: "/images/stitch-17ce849c1ff4.jpg",
  },
  {
    id: "a2",
    tab: "pendientes",
    badgeLabel: "Normal",
    badgeContainer: "bg-primary-container text-on-primary-container",
    badgeDot: "bg-primary",
    rightMeta: "a 450 m",
    title: "Luminaria apagada – Jr. Cusco 450",
    address: "Jr. Cusco 450, Cercado",
    icon: "lightbulb",
    image: "/images/stitch-babb0b5accc1.jpg",
  },
  {
    id: "a3",
    tab: "pendientes",
    badgeLabel: "Urgente",
    badgeContainer: "bg-error-container text-on-error-container",
    badgeDot: "bg-error",
    rightMeta: "a 2.1 km",
    title: "Desagüe obstruido – Calle Lima 88",
    address: "Calle Lima 88, Magdalena",
    icon: "water_drop",
    image: "/images/stitch-dbc5abac97b4.jpg",
  },
  {
    id: "a4",
    tab: "pendientes",
    badgeLabel: "Baja",
    badgeContainer: "bg-recibido-container text-on-recibido-container",
    badgeDot: "bg-recibido",
    rightMeta: "a 800 m",
    title: "Vereda fracturada – Av. Petit Thouars 890",
    address: "Av. Petit Thouars 890, Lince",
    icon: "directions_walk",
    image: "/images/stitch-17ce849c1ff4.jpg",
  },
  {
    id: "a5",
    tab: "ejecucion",
    badgeLabel: "En ejecución",
    badgeContainer: "bg-accent-container text-on-accent-container",
    badgeDot: "bg-accent",
    rightMeta: "a 300 m",
    title: "Reparación de semáforo – Av. Javier Prado 410",
    address: "Av. Javier Prado 410, San Isidro",
    icon: "traffic",
    image: "/images/stitch-17ce849c1ff4.jpg",
  },
  {
    id: "a6",
    tab: "completados",
    badgeLabel: "Completado",
    badgeContainer: "bg-success-container text-on-success-container",
    badgeDot: "bg-success",
    rightMeta: "Hoy, 08:15",
    title: "Desagüe obstruido – Calle Lima 88",
    address: "Calle Lima 88, Magdalena",
    icon: "water_drop",
    iconColor: "text-success",
    image: "/images/stitch-dbc5abac97b4.jpg",
  },
];

const TABS: Array<{ id: CrewTab; label: string }> = [
  { id: "pendientes", label: "Pendientes (4)" },
  { id: "ejecucion", label: "En ejecución (1)" },
  { id: "completados", label: "Completados" },
];

export default function CuadrillaAsignacionesPage() {
  const [activeTab, setActiveTab] = useState<CrewTab>("pendientes");
  const visibleCards = ASSIGNMENTS.filter((a) => a.tab === activeTab);

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto relative">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg pt-xl pb-md flex flex-col gap-md">
        <div className="flex items-center justify-between gap-md">
          <div className="flex flex-col">
            <h1 className="font-headline text-headline-lg text-on-surface">Cuadrilla Norte</h1>
            <span className="font-body text-body-md text-on-surface-variant">
              Turno mañana · Lince y Cercado
            </span>
          </div>

          <Link
            href="/vecinos/notificaciones"
            aria-label="Ver notificaciones"
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface text-on-surface border border-border hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              notifications
            </span>
            <span
              className="absolute top-2 right-2 w-2 h-2 rounded-full bg-accent"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div
          role="tablist"
          aria-label="Estado de asignaciones"
          className="bg-surface-subtle p-xs rounded-md grid grid-cols-3 gap-xs"
        >
          {TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-sm py-sm px-xs text-center transition-colors duration-state-change ${
                  selected
                    ? "bg-surface text-primary shadow-sm"
                    : "text-on-surface-variant hover:text-primary"
                }`}
              >
                <span className="font-label text-label-sm tabular-nums">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 px-lg py-lg pb-28 flex flex-col gap-md">
        <div role="tabpanel" className="flex flex-col gap-md">
          {visibleCards.map((item) => (
            <Link
              key={item.id}
              href="/cuadrilla/detalle"
              className="bg-surface border border-border rounded-md p-lg shadow-sm flex gap-md items-start hover:border-primary transition-colors duration-state-change"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-20 h-20 rounded-md object-cover shrink-0 border border-border"
              />
              <div className="flex-1 min-w-0 flex flex-col gap-xs">
                <div className="flex items-center justify-between gap-sm">
                  <span
                    className={`inline-flex items-center gap-xs ${item.badgeContainer} rounded-full px-md py-xs`}
                  >
                    <span className={`w-2 h-2 rounded-full ${item.badgeDot}`} aria-hidden="true" />
                    <span className="font-label text-label-sm">{item.badgeLabel}</span>
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                    {item.rightMeta}
                  </span>
                </div>

                <h2 className="font-title text-title-md text-on-surface text-pretty">
                  {item.title}
                </h2>

                <p className="font-body text-body-md text-on-surface-variant flex items-center gap-xs">
                  <span
                    className={`material-symbols-outlined text-base ${
                      item.iconColor ?? "text-primary"
                    } shrink-0`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.address}</span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <div className="fixed bottom-20 left-0 right-0 max-w-md mx-auto pointer-events-none px-lg flex justify-end z-30">
        <Link
          href="/vecinos/nuevo-reporte"
          className="pointer-events-auto inline-flex items-center justify-center gap-xs bg-accent text-on-accent rounded-xl px-lg py-md shadow-lg hover:opacity-95 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 transition-transform duration-state-change"
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">Reportar daño</span>
        </Link>
      </div>

      <MobileBottomNav items={crewNavItems("asignaciones")} ariaLabel="Navegación de cuadrilla" />
    </div>
  );
}
