import { CitizenReportDetailClient } from "@/components/CitizenReportDetailClient";
import { ADMIN_REPORTS } from "@/lib/mockData";

export function generateStaticParams() {
  return ADMIN_REPORTS.map((report) => ({ id: report.slug }));
}

export default async function DetalleReporteByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CitizenReportDetailClient id={id} />;
}
