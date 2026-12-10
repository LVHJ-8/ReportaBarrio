import { redirect } from "next/navigation";
import { DEFAULT_REPORT_SLUG } from "@/lib/mockData";

export default function LegacyAdminDetalleRedirect() {
  redirect(`/admin/reportes/${DEFAULT_REPORT_SLUG}`);
}
