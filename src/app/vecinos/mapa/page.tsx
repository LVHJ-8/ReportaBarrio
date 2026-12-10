"use client";

import { useEffect, useState } from "react";
import { citizenNavItems } from "@/components/MobileBottomNav";
import { MobileReportMap } from "@/components/MobileReportMap";
import { RequireAuth } from "@/components/RequireAuth";
import type { ReportRecord } from "@/domain/report";
import { subscribeAllReports } from "@/lib/firebase/reportsRepository";

function MapaReportesContent() {
  const [reports, setReports] = useState<ReportRecord[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeAllReports((items) => {
      setReports(items);
    });
    return () => unsubscribe();
  }, []);

  return (
    <MobileReportMap
      navItems={citizenNavItems("mapa")}
      navAriaLabel="Navegación principal"
      detailBasePath="/vecinos/reportes"
      reports={reports.length > 0 ? reports : undefined}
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
