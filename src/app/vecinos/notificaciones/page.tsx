"use client";

import { useState } from "react";
import { citizenNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { RequireAuth } from "@/components/RequireAuth";

interface NotificationItem {
  id: string;
  icon: string;
  iconContainer: string;
  message: string;
  time: string;
  unread: boolean;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    icon: "engineering",
    iconContainer: "bg-accent-container text-on-accent-container",
    message: "Tu reporte 'Bache en Av. Arequipa' pasó a En proceso",
    time: "hace 2 h",
    unread: true,
  },
  {
    id: "n2",
    icon: "groups",
    iconContainer: "bg-surface text-primary border border-border",
    message: "Cuadrilla Norte fue asignada a tu reporte",
    time: "ayer",
    unread: true,
  },
  {
    id: "n3",
    icon: "check_circle",
    iconContainer: "bg-success-container text-on-success-container",
    message: "Tu reporte fue resuelto. ¡Gracias por ayudar!",
    time: "hace 3 días",
    unread: false,
  },
];

function NotificacionesContent() {
  const [items, setItems] = useState(INITIAL_NOTIFICATIONS);

  function markAllRead() {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg pt-xl pb-lg flex items-baseline justify-between gap-md">
        <h1 className="font-headline text-headline-lg text-on-surface">Notificaciones</h1>
        <button
          type="button"
          onClick={markAllRead}
          className="font-label text-label-md text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm shrink-0"
        >
          Marcar todas como leídas
        </button>
      </header>

      <main className="flex-1 px-lg py-lg flex flex-col gap-md">
        {items.map((item) => (
          <article
            key={item.id}
            className={`border border-border rounded-md p-lg shadow-sm flex items-start gap-md transition-colors duration-state-change ${
              item.unread ? "bg-primary-container" : "bg-surface"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-full ${item.iconContainer} flex items-center justify-center shrink-0`}
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                {item.icon}
              </span>
            </div>

            <div className="flex-1 min-w-0 flex flex-col gap-xs">
              <div className="flex items-start justify-between gap-sm">
                <p
                  className={`text-pretty ${
                    item.unread
                      ? "font-title text-title-md text-on-primary-container"
                      : "font-body text-body-lg text-on-surface"
                  }`}
                >
                  {item.message}
                </p>
                {item.unread && (
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-primary shrink-0 mt-xs"
                    aria-label="No leída"
                  />
                )}
              </div>
              <span
                className={`font-body text-body-md ${
                  item.unread ? "text-on-primary-container" : "text-on-surface-variant"
                }`}
              >
                {item.time}
              </span>
            </div>
          </article>
        ))}

        <section className="mt-lg bg-surface border border-border rounded-md p-xl flex flex-col items-center text-center gap-md">
          <div className="w-16 h-16 rounded-full bg-primary-container flex items-center justify-center">
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <path
                d="M18 6C13.03 6 9 10.03 9 15V21L6.5 24.5H29.5L27 21V15C27 10.03 22.97 6 18 6Z"
                stroke="#1E5AA8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M15 27.5C15.65 29.02 16.74 30 18 30C19.26 30 20.35 29.02 21 27.5"
                stroke="#1E5AA8"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="26" cy="10" r="3" fill="#F28C28" />
            </svg>
          </div>
          <div className="flex flex-col gap-xs">
            <h2 className="font-title text-title-md text-on-surface">
              Mantente al día con tu barrio
            </h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Aquí verás cada cambio de estado cuando la municipalidad revise o resuelva tus
              reportes.
            </p>
          </div>
        </section>
      </main>

      <MobileBottomNav items={citizenNavItems("inicio")} />
    </div>
  );
}

export default function NotificacionesPage() {
  return (
    <RequireAuth allowedRoles={["citizen", "admin"]} loginHref="/">
      <NotificacionesContent />
    </RequireAuth>
  );
}
