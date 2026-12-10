import Link from "next/link";
import { crewNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { CREWS_DATA } from "@/lib/mockData";

export default function CuadrillaPerfilPage() {
  const crew = CREWS_DATA[0];

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg pt-xl pb-lg flex items-center justify-between gap-md">
        <div className="flex flex-col">
          <h1 className="font-headline text-headline-lg text-on-surface">{crew.name}</h1>
          <span className="font-body text-body-md text-on-surface-variant">{crew.zone}</span>
        </div>
        <span
          className={`inline-flex items-center gap-xs ${crew.statusContainer} rounded-full px-md py-xs shrink-0`}
        >
          <span className={`w-2 h-2 rounded-full ${crew.statusDot}`} aria-hidden="true" />
          <span className="font-label text-label-sm">{crew.status}</span>
        </span>
      </header>

      <main className="flex-1 px-lg py-xl pb-24 flex flex-col gap-xl">
        <section className="grid grid-cols-3 gap-sm">
          <div className="bg-surface border border-border rounded-md p-md flex flex-col gap-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Asignados</span>
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {crew.assignedCount}
            </span>
          </div>
          <div className="bg-accent-container border border-border rounded-md p-md flex flex-col gap-xs">
            <span className="font-label text-label-sm text-on-accent-container">En proceso</span>
            <span className="font-headline text-headline-md text-on-accent-container tabular-nums">
              {crew.inProgressCount}
            </span>
          </div>
          <div className="bg-success-container border border-border rounded-md p-md flex flex-col gap-xs">
            <span className="font-label text-label-sm text-on-success-container">Resueltos</span>
            <span className="font-headline text-headline-md text-on-success-container tabular-nums">
              {crew.resolvedMonthCount}
            </span>
          </div>
        </section>

        <section className="bg-surface border border-border rounded-md p-lg shadow-sm flex flex-col gap-md">
          <h2 className="font-title text-title-md text-on-surface">
            Integrantes en turno ({crew.members.length})
          </h2>
          <ul className="flex flex-col gap-sm">
            {crew.members.map((member) => (
              <li
                key={member.name}
                className="flex items-center gap-md p-sm rounded-sm bg-surface-subtle"
              >
                <span
                  className={`w-9 h-9 rounded-full ${member.bg} flex items-center justify-center shrink-0`}
                >
                  <span className="font-label text-label-md">{member.initials}</span>
                </span>
                <div className="flex flex-col">
                  <span className="font-label text-label-md text-on-surface">{member.name}</span>
                  <span className="font-body text-body-md text-on-surface-variant">
                    {member.role}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-sm">
          <Link
            href="/cuadrilla/asignaciones"
            className="w-full inline-flex items-center justify-center bg-primary text-on-primary rounded-xl px-xl py-md font-label text-label-lg"
          >
            Ir a mis asignaciones
          </Link>
          <Link
            href="/"
            className="w-full inline-flex items-center justify-center bg-surface text-on-surface-variant border border-border rounded-xl px-xl py-md font-label text-label-md hover:bg-surface-subtle"
          >
            Cambiar de módulo
          </Link>
        </section>
      </main>

      <MobileBottomNav items={crewNavItems("perfil")} ariaLabel="Navegación de cuadrilla" />
    </div>
  );
}
