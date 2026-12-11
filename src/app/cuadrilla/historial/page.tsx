"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { crewNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { RequireAuth } from "@/components/RequireAuth";
import { StatusChip } from "@/components/StatusChip";
import { getCrewNameById, type ReportRecord } from "@/domain/report";
import { subscribeReportsByCrew } from "@/lib/firebase/reportsRepository";

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function CuadrillaHistorialContent() {
  const { profile } = useAuth();
  const crewId = profile?.crewId ?? "norte";
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeReportsByCrew(
      crewId,
      (items) => {
        setReports(
          items.filter((item) => item.status === "Resuelto" || item.status === "En proceso")
        );
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => unsubscribe();
  }, [crewId]);

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg pt-xl pb-md flex items-center justify-between gap-md">
        <div className="flex flex-col">
          <h1 className="font-headline text-headline-lg text-on-surface">Historial</h1>
          <span className="font-body text-body-md text-on-surface-variant">
            Trabajos recientes de {getCrewNameById(crewId)}
          </span>
        </div>
        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
          {reports.length} registros
        </span>
      </header>

      <main className="flex-1 px-lg py-lg pb-24 flex flex-col gap-md">
        {loading ? (
          <p className="font-body text-body-md text-on-surface-variant text-center py-xl">
            Cargando historial…
          </p>
        ) : reports.length === 0 ? (
          <div className="bg-surface border border-border rounded-md p-xl text-center">
            <p className="font-body text-body-md text-on-surface-variant">
              Aún no hay trabajos en proceso o resueltos para esta cuadrilla.
            </p>
          </div>
        ) : (
          reports.map((item) => (
            <Link
              key={item.id}
              href={`/cuadrilla/asignaciones/${item.id}`}
              className="bg-surface border border-border rounded-md p-lg shadow-sm flex gap-md items-start hover:border-primary transition-colors duration-state-change"
            >
              {item.afterImageUrl || item.beforeImageUrl ? (
                <img
                  src={item.afterImageUrl || item.beforeImageUrl}
                  alt={item.title}
                  className="w-20 h-20 rounded-md object-cover shrink-0 border border-border"
                />
              ) : (
                <div className="w-20 h-20 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0 border border-border">
                  <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                    task_alt
                  </span>
                </div>
              )}
              <div className="flex-1 min-w-0 flex flex-col gap-xs">
                <div className="flex items-center justify-between gap-sm">
                  <StatusChip status={item.status} />
                  <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                    {formatShortDate(item.updatedAt)}
                  </span>
                </div>
                <h2 className="font-title text-title-md text-on-surface text-pretty">
                  {item.title}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  {item.location.address} · {item.location.zone}
                </p>
              </div>
            </Link>
          ))
        )}
      </main>

      <MobileBottomNav items={crewNavItems("historial")} ariaLabel="Navegación de cuadrilla" />
    </div>
  );
}

export default function CuadrillaHistorialPage() {
  return (
    <RequireAuth allowedRoles={["crew", "admin"]} loginHref="/">
      <CuadrillaHistorialContent />
    </RequireAuth>
  );
}
