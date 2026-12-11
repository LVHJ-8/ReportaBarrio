"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { crewNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { RequireAuth } from "@/components/RequireAuth";
import { getCrewNameById, getRoleLabel, type ReportRecord } from "@/domain/report";
import { subscribeReportsByCrew } from "@/lib/firebase/reportsRepository";
import { CREWS_DATA } from "@/lib/mockData";

function CuadrillaPerfilContent() {
  const router = useRouter();
  const { profile, user, signOut } = useAuth();
  const crewId = profile?.crewId ?? "norte";
  const crewMeta = CREWS_DATA.find((c) => c.key === crewId) ?? CREWS_DATA[0];
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeReportsByCrew(crewId, (items) => {
      setReports(items);
    });
    return () => unsubscribe();
  }, [crewId]);

  const assignedCount = reports.filter((r) => r.status !== "Resuelto").length;
  const inProgressCount = reports.filter((r) => r.status === "En proceso").length;
  const resolvedCount = reports.filter((r) => r.status === "Resuelto").length;

  const operatorName = profile?.name ?? user?.displayName ?? "Operador de cuadrilla";
  const operatorEmail = profile?.email ?? user?.email ?? "";
  const operatorInitials =
    operatorName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "CU";

  async function handleLogout() {
    setSigningOut(true);
    try {
      await signOut();
      router.replace("/");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg pt-xl pb-lg flex items-center justify-between gap-md">
        <div className="flex flex-col">
          <h1 className="font-headline text-headline-lg text-on-surface">
            {getCrewNameById(crewId)}
          </h1>
          <span className="font-body text-body-md text-on-surface-variant">
            {profile?.zone || crewMeta.zone}
          </span>
        </div>
        <span
          className={`inline-flex items-center gap-xs ${crewMeta.statusContainer} rounded-full px-md py-xs shrink-0`}
        >
          <span className={`w-2 h-2 rounded-full ${crewMeta.statusDot}`} aria-hidden="true" />
          <span className="font-label text-label-sm">{crewMeta.status}</span>
        </span>
      </header>

      <main className="flex-1 px-lg py-xl pb-24 flex flex-col gap-xl">
        <section className="grid grid-cols-3 gap-sm">
          <div className="bg-surface border border-border rounded-md p-md flex flex-col gap-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Asignados</span>
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {assignedCount}
            </span>
          </div>
          <div className="bg-accent-container border border-border rounded-md p-md flex flex-col gap-xs">
            <span className="font-label text-label-sm text-on-accent-container">En proceso</span>
            <span className="font-headline text-headline-md text-on-accent-container tabular-nums">
              {inProgressCount}
            </span>
          </div>
          <div className="bg-success-container border border-border rounded-md p-md flex flex-col gap-xs">
            <span className="font-label text-label-sm text-on-success-container">Resueltos</span>
            <span className="font-headline text-headline-md text-on-success-container tabular-nums">
              {resolvedCount}
            </span>
          </div>
        </section>

        <section className="bg-surface border border-border rounded-md p-lg shadow-sm flex flex-col gap-md">
          <h2 className="font-title text-title-md text-on-surface">Operador en sesión</h2>
          <div className="flex items-center gap-md p-sm rounded-sm bg-surface-subtle">
            <span className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="font-label text-label-md">{operatorInitials}</span>
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-md text-on-surface truncate">
                {operatorName}
              </span>
              <span className="font-body text-body-md text-on-surface-variant truncate">
                {operatorEmail} · {getRoleLabel(profile?.role ?? "crew")}
              </span>
              {profile?.phone && (
                <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                  {profile.phone}
                </span>
              )}
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-sm">
          <Link
            href="/cuadrilla/asignaciones"
            className="w-full inline-flex items-center justify-center bg-primary text-on-primary rounded-xl px-xl py-md font-label text-label-lg"
          >
            Ir a mis asignaciones
          </Link>
          <button
            type="button"
            disabled={signingOut}
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-sm bg-surface text-on-error-container border border-error rounded-xl px-xl py-md font-label text-label-md hover:bg-error-container disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-xl text-error" aria-hidden="true">
              logout
            </span>
            <span>{signingOut ? "Cerrando sesión…" : "Cerrar sesión"}</span>
          </button>
        </section>
      </main>

      <MobileBottomNav items={crewNavItems("perfil")} ariaLabel="Navegación de cuadrilla" />
    </div>
  );
}

export default function CuadrillaPerfilPage() {
  return (
    <RequireAuth allowedRoles={["crew", "admin"]} loginHref="/">
      <CuadrillaPerfilContent />
    </RequireAuth>
  );
}
