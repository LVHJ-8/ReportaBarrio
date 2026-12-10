import Link from "next/link";
import { CrewAssignmentDetailClient } from "@/components/CrewAssignmentDetailClient";
import { ADMIN_REPORTS, findReportByIdOrSlug } from "@/lib/mockData";

export function generateStaticParams() {
  return ADMIN_REPORTS.map((report) => ({ id: report.slug }));
}

export default async function CuadrillaAsignacionByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = findReportByIdOrSlug(id);

  if (!report) {
    return (
      <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center px-lg max-w-md mx-auto gap-lg text-center">
        <h1 className="font-headline text-headline-md text-on-surface">
          Asignación no encontrada
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          No existe una asignación con el folio «{id}».
        </p>
        <Link
          href="/cuadrilla/asignaciones"
          className="inline-flex items-center justify-center bg-primary text-on-primary rounded-xl px-xl py-md font-label text-label-md"
        >
          Volver a asignaciones
        </Link>
      </div>
    );
  }

  return <CrewAssignmentDetailClient report={report} />;
}
