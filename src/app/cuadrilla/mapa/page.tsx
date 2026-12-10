"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { crewNavItems } from "@/components/MobileBottomNav";
import { MobileReportMap } from "@/components/MobileReportMap";
import { RequireAuth } from "@/components/RequireAuth";
import type { ReportRecord } from "@/domain/report";
import { subscribeReportsByCrew } from "@/lib/firebase/reportsRepository";

function CuadrillaMapaContent() {
  const { profile } = useAuth();
  const crewId = profile?.crewId ?? "norte";
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeReportsByCrew(
      crewId,
      (items) => {
        setReports(items);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => unsubscribe();
  }, [crewId]);

  return (
    <MobileReportMap
      navItems={crewNavItems("mapa")}
      navAriaLabel="Navegación de cuadrilla"
      detailBasePath="/cuadrilla/asignaciones"
      reports={reports}
      loading={loading}
      emptyMessage="No hay reportes asignados a esta cuadrilla en el mapa."
    />
  );
}

export default function CuadrillaMapaPage() {
  return (
    <RequireAuth allowedRoles={["crew", "admin"]} loginHref="/">
      <CuadrillaMapaContent />
    </RequireAuth>
  );
}
