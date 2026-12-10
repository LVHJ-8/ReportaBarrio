import { AdminReportDetailClient } from "@/components/AdminReportDetailClient";
import { ADMIN_REPORTS } from "@/lib/mockData";

export function generateStaticParams() {
  return ADMIN_REPORTS.map((report) => ({ id: report.slug }));
}

export default async function AdminReporteByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminReportDetailClient id={id} />;
}
