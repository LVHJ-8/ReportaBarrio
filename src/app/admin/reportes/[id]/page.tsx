import Link from "next/link";
import { AdminReportDetailClient } from "@/components/AdminReportDetailClient";
import { AdminSidebar, AdminTopBar } from "@/components/AdminShell";
import { ADMIN_REPORTS, findReportByIdOrSlug } from "@/lib/mockData";

export function generateStaticParams() {
  return ADMIN_REPORTS.map((report) => ({ id: report.slug }));
}

export default async function AdminReporteByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = findReportByIdOrSlug(id);

  if (!report) {
    return (
      <div className="min-h-screen w-full flex bg-background">
        <AdminSidebar active="reportes" />
        <div className="flex-1 min-w-0 flex flex-col">
          <AdminTopBar backHref="/admin/reportes" backLabel="Volver a Reportes" showBell={false} />
          <main className="flex-1 flex flex-col items-center justify-center p-2xl gap-lg text-center">
            <h1 className="font-headline text-headline-md text-on-surface">
              Reporte no encontrado
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              No se encontró ningún reporte con el identificador «{id}».
            </p>
            <Link
              href="/admin/reportes"
              className="inline-flex items-center justify-center bg-primary text-on-primary rounded-xl px-xl py-md font-label text-label-md"
            >
              Volver al listado
            </Link>
          </main>
        </div>
      </div>
    );
  }

  return <AdminReportDetailClient report={report} />;
}
