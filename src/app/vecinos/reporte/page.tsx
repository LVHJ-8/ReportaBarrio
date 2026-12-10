import { redirect } from "next/navigation";
import { DEFAULT_REPORT_SLUG } from "@/lib/mockData";

export default function LegacyDetalleReporteRedirect() {
  redirect(`/vecinos/reportes/${DEFAULT_REPORT_SLUG}`);
}
