import { CrewAssignmentDetailClient } from "@/components/CrewAssignmentDetailClient";
import { ADMIN_REPORTS } from "@/lib/mockData";

export function generateStaticParams() {
  return ADMIN_REPORTS.map((report) => ({ id: report.slug }));
}

export default async function CuadrillaAsignacionByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CrewAssignmentDetailClient id={id} />;
}
