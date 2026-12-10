import Link from "next/link";
import { crewNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { StatusChip } from "@/components/StatusChip";
import { ADMIN_REPORTS } from "@/lib/mockData";

export default function CuadrillaHistorialPage() {
  const completedReports = ADMIN_REPORTS.filter(
    (item) => item.status === "Resuelto" || item.status === "En proceso"
  );

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg pt-xl pb-md flex items-center justify-between gap-md">
        <div className="flex flex-col">
          <h1 className="font-headline text-headline-lg text-on-surface">Historial</h1>
          <span className="font-body text-body-md text-on-surface-variant">
            Trabajos recientes de Cuadrilla Norte
          </span>
        </div>
        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
          {completedReports.length} registros
        </span>
      </header>

      <main className="flex-1 px-lg py-lg pb-24 flex flex-col gap-md">
        {completedReports.map((item) => (
          <Link
            key={item.id}
            href={`/cuadrilla/asignaciones/${item.slug}`}
            className="bg-surface border border-border rounded-md p-lg shadow-sm flex gap-md items-start hover:border-primary transition-colors duration-state-change"
          >
            <img
              src={item.image}
              alt={item.title}
              className="w-20 h-20 rounded-md object-cover shrink-0 border border-border"
            />
            <div className="flex-1 min-w-0 flex flex-col gap-xs">
              <div className="flex items-center justify-between gap-sm">
                <StatusChip status={item.status} />
                <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                  {item.date}
                </span>
              </div>
              <h2 className="font-title text-title-md text-on-surface text-pretty">
                {item.title}
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">{item.address}</p>
            </div>
          </Link>
        ))}
      </main>

      <MobileBottomNav items={crewNavItems("historial")} ariaLabel="Navegación de cuadrilla" />
    </div>
  );
}
