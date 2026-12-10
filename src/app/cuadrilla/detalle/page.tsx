import { redirect } from "next/navigation";
import { DEFAULT_REPORT_SLUG } from "@/lib/mockData";

export default function LegacyCuadrillaDetalleRedirect() {
  redirect(`/cuadrilla/asignaciones/${DEFAULT_REPORT_SLUG}`);
}
