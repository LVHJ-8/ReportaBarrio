import { MobileReportMap } from "@/components/MobileReportMap";
import { crewNavItems } from "@/components/MobileBottomNav";

export default function CuadrillaMapaPage() {
  return (
    <MobileReportMap
      navItems={crewNavItems("mapa")}
      navAriaLabel="Navegación de cuadrilla"
      detailBasePath="/cuadrilla/asignaciones"
    />
  );
}
