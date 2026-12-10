"use client";

import { useEffect, useState } from "react";
import { citizenNavItems } from "@/components/MobileBottomNav";
import { MobileReportMap } from "@/components/MobileReportMap";
import { RequireAuth } from "@/components/RequireAuth";
import type { ReportRecord } from "@/domain/report";
import { subscribeAllReports } from "@/lib/firebase/reportsRepository";

function MapaReportesContent() {
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeAllReports(
      (items) => {
        setReports(items);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => unsubscribe();
  }, []);

  return (
    <MobileReportMap
      navItems={citizenNavItems("mapa")}
      navAriaLabel="Navegación principal"
      detailBasePath="/vecinos/reportes"
      reports={reports}
      loading={loading}
    />
  );
}

export default function MapaReportesPage() {
  return (
    <RequireAuth allowedRoles={["citizen", "admin"]} loginHref="/">
      <MapaReportesContent />
    </RequireAuth>
  );
}
