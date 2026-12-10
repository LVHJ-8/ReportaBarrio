import { citizenNavItems } from "@/components/MobileBottomNav";
import { MobileReportMap } from "@/components/MobileReportMap";

export default function MapaReportesPage() {
  return (
    <MobileReportMap
      navItems={citizenNavItems("mapa")}
      navAriaLabel="Navegación principal"
      detailBasePath="/vecinos/reportes"
    />
  );
}
