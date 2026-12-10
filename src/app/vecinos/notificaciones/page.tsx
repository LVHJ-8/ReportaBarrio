"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { citizenNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { RequireAuth } from "@/components/RequireAuth";
import type { NotificationRecord, ReportStatus } from "@/domain/report";
import {
  markAllNotificationsAsRead,
  markNotificationAsRead,
  subscribeNotifications,
} from "@/lib/firebase/notificationsRepository";

const STATUS_ICON: Record<ReportStatus, { icon: string; style: string }> = {
  Recibido: {
    icon: "inbox",
    style: "bg-recibido-container text-on-recibido-container",
  },
  "En revisión": {
    icon: "manage_search",
    style: "bg-warning-container text-on-warning-container",
  },
  Asignado: {
    icon: "groups",
    style: "bg-surface text-primary border border-border",
  },
  "En proceso": {
    icon: "engineering",
    style: "bg-accent-container text-on-accent-container",
  },
  Resuelto: {
    icon: "check_circle",
    style: "bg-success-container text-on-success-container",
  },
};

function formatTimeLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function NotificacionesContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [items, setItems] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    setErrorMessage(null);

    const unsubscribe = subscribeNotifications(
      user.uid,
      (records) => {
        setItems(records);
        setLoading(false);
      },
      (err) => {
        setErrorMessage(err.message || "No se pudieron cargar tus notificaciones.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const unreadIds = useMemo(
    () => items.filter((item) => !item.read).map((item) => item.id),
    [items]
  );

  async function handleMarkAllRead() {
    if (!user || unreadIds.length === 0) return;
    setMarkingAll(true);
    try {
      await markAllNotificationsAsRead(user.uid, unreadIds);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "No se pudieron actualizar las notificaciones."
      );
    } finally {
      setMarkingAll(false);
    }
  }

  async function handleOpenNotification(item: NotificationRecord) {
    if (user && !item.read) {
      try {
        await markNotificationAsRead(user.uid, item.id);
      } catch {
        // Navigate even if read-state update fails transiently.
      }
    }
    if (item.reportId) {
      router.push(`/vecinos/reportes/${item.reportId}`);
    }
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg pt-xl pb-lg flex items-baseline justify-between gap-md">
        <h1 className="font-headline text-headline-lg text-on-surface">Notificaciones</h1>
        <button
          type="button"
          disabled={unreadIds.length === 0 || markingAll}
          onClick={handleMarkAllRead}
          className="font-label text-label-md text-primary hover:underline disabled:opacity-50 disabled:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm shrink-0"
        >
          {markingAll ? "Marcando…" : "Marcar todas como leídas"}
        </button>
      </header>

      <main className="flex-1 px-lg py-lg flex flex-col gap-md">
        {errorMessage && (
          <div
            role="alert"
            className="bg-error-container text-on-error-container border border-error/30 rounded-md px-lg py-md font-body text-body-md"
          >
            {errorMessage}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col gap-md" aria-busy="true">
            {[1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="bg-surface border border-border rounded-md p-lg flex gap-md animate-pulse"
              >
                <div className="w-10 h-10 rounded-full bg-surface-subtle shrink-0" />
                <div className="flex-1 flex flex-col gap-sm">
                  <div className="h-4 w-3/4 rounded-sm bg-surface-subtle" />
                  <div className="h-3 w-1/3 rounded-sm bg-surface-subtle" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <section className="bg-surface border border-border rounded-md p-xl flex flex-col items-center text-center gap-md">
            <div className="w-16 h-16 rounded-full bg-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl text-primary" aria-hidden="true">
                notifications_none
              </span>
            </div>
            <div className="flex flex-col gap-xs">
              <h2 className="font-title text-title-md text-on-surface">
                Sin notificaciones todavía
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Aquí verás cada cambio de estado cuando la municipalidad o una cuadrilla actualicen
                tus reportes.
              </p>
            </div>
          </section>
        ) : (
          items.map((item) => {
            const visual = STATUS_ICON[item.status] ?? STATUS_ICON.Recibido;
            const unread = !item.read;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => void handleOpenNotification(item)}
                className={`w-full text-left border border-border rounded-md p-lg shadow-sm flex items-start gap-md transition-colors duration-state-change hover:border-primary ${
                  unread ? "bg-primary-container" : "bg-surface"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full ${visual.style} flex items-center justify-center shrink-0`}
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    {visual.icon}
                  </span>
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-xs">
                  <div className="flex items-start justify-between gap-sm">
                    <p
                      className={`text-pretty ${
                        unread
                          ? "font-title text-title-md text-on-primary-container"
                          : "font-body text-body-lg text-on-surface"
                      }`}
                    >
                      {item.message}
                    </p>
                    {unread && (
                      <span
                        className="w-2.5 h-2.5 rounded-full bg-primary shrink-0 mt-xs"
                        aria-label="No leída"
                      />
                    )}
                  </div>
                  <span
                    className={`font-body text-body-md tabular-nums ${
                      unread ? "text-on-primary-container" : "text-on-surface-variant"
                    }`}
                  >
                    {formatTimeLabel(item.createdAt)}
                  </span>
                </div>
              </button>
            );
          })
        )}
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
