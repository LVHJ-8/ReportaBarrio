import Link from "next/link";
import { ReportTimeline } from "@/components/ReportTimeline";
import { PriorityChip, StatusChip } from "@/components/StatusChip";
import { ADMIN_REPORTS, findReportByIdOrSlug } from "@/lib/mockData";

export function generateStaticParams() {
  return ADMIN_REPORTS.map((report) => ({ id: report.slug }));
}

export default async function DetalleReporteByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = findReportByIdOrSlug(id);

  if (!report) {
    return (
      <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center px-lg max-w-md mx-auto gap-lg text-center">
        <h1 className="font-headline text-headline-md text-on-surface">Reporte no encontrado</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          No encontramos una incidencia con el código «{id}».
        </p>
        <Link
          href="/vecinos/mis-reportes"
          className="inline-flex items-center justify-center bg-primary text-on-primary rounded-xl px-xl py-md font-label text-label-md"
        >
          Volver a Mis reportes
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="relative w-full h-60 bg-surface-subtle overflow-hidden">
        <img
          src={report.gallery[0] ?? report.image}
          alt={report.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-lg left-lg">
          <Link
            href="/vecinos/mis-reportes"
            aria-label="Volver a Mis reportes"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface text-on-surface shadow-md border border-border hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              arrow_back
            </span>
          </Link>
        </div>
      </header>

      <main className="flex-1 px-lg py-xl flex flex-col gap-xl">
        <section className="flex flex-col gap-md">
          <div className="flex flex-wrap items-center gap-sm">
            <StatusChip status={report.status} size="md" />
            <PriorityChip priority={report.priority} withIcon />
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums ml-auto">
              {report.id}
            </span>
          </div>

          <h1 className="font-headline text-headline-md text-on-surface text-balance">
            {report.title}
          </h1>

          <p className="font-body text-body-lg text-on-surface text-pretty">
            {report.description}
          </p>
        </section>

        <section className="bg-surface border border-border rounded-md overflow-hidden shadow-sm flex items-center gap-md p-md">
          <div className="relative w-24 h-20 rounded-sm bg-surface-subtle overflow-hidden shrink-0 border border-border">
            <svg
              className="w-full h-full"
              viewBox="0 0 96 80"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <rect width="96" height="80" fill="#EEF3F9" />
              <rect x="8" y="8" width="32" height="24" rx="2" fill="#E2E8F0" />
              <rect x="52" y="8" width="36" height="24" rx="2" fill="#E2E8F0" />
              <rect x="8" y="48" width="32" height="24" rx="2" fill="#DCE8D5" />
              <rect x="52" y="48" width="36" height="24" rx="2" fill="#E2E8F0" />
              <path d="M0 40 H96" stroke="#FFFFFF" strokeWidth="6" />
              <path d="M46 0 V80" stroke="#FFFFFF" strokeWidth="6" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span
                className="material-symbols-outlined text-2xl text-accent material-symbols-filled"
                aria-hidden="true"
              >
                location_on
              </span>
            </div>
          </div>

          <div className="flex-1 min-w-0 flex flex-col gap-xs">
            <span className="font-title text-title-md text-on-surface">{report.address}</span>
            <span className="font-body text-body-md text-on-surface-variant">
              {report.zone}, Lima
            </span>
          </div>
        </section>

        <ReportTimeline
          title="Seguimiento del reporte"
          assignedLabel={
            report.crew === "Sin asignar"
              ? "Pendiente de asignación"
              : `Asignado a "${report.crew}"`
          }
        />

        <footer className="bg-surface border border-border rounded-md px-lg py-md flex items-center gap-sm">
          <span
            className="material-symbols-outlined text-xl text-on-surface-variant shrink-0"
            aria-hidden="true"
          >
            person
          </span>
          <span className="font-body text-body-md text-on-surface-variant tabular-nums">
            Reportado por {report.reporter} el {report.date}
          </span>
        </footer>
      </main>
    </div>
  );
}
