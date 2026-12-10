"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminSidebar, AdminTopBar } from "@/components/AdminShell";
import { StatusChip } from "@/components/StatusChip";
import { CREWS_DATA, toReportSlug, type CrewData } from "@/lib/mockData";

export default function AdminCuadrillasPage() {
  const [selectedCrew, setSelectedCrew] = useState<CrewData>(CREWS_DATA[0]);

  return (
    <div className="min-h-screen w-full flex bg-background">
      <AdminSidebar active="cuadrillas" />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopBar title="Cuadrillas" />

        <div className="flex-1 flex min-w-0">
          <main className="flex-1 min-w-0 p-2xl flex flex-col gap-xl">
            <div className="flex items-center justify-between gap-lg">
              <p className="font-body text-body-md text-on-surface-variant">
                4 cuadrillas activas · 18 reportes asignados en turno
              </p>

              <Link
                href="/cuadrilla/asignaciones"
                className="inline-flex items-center justify-center gap-xs bg-primary text-on-primary rounded-xl px-lg py-sm shadow-sm hover:opacity-95 transition-opacity duration-state-change shrink-0"
              >
                <span className="font-label text-label-lg">+ Nueva cuadrilla</span>
              </Link>
            </div>

            <section
              aria-label="Listado de cuadrillas"
              className="grid grid-cols-1 2xl:grid-cols-2 gap-lg items-stretch"
            >
              {CREWS_DATA.map((crew) => {
                const isSelected = crew.key === selectedCrew.key;
                return (
                  <button
                    key={crew.key}
                    type="button"
                    onClick={() => setSelectedCrew(crew)}
                    className={`text-left h-full bg-surface rounded-md p-xl flex flex-col justify-between gap-lg transition-colors duration-state-change ${
                      isSelected
                        ? "border-2 border-primary shadow-md"
                        : "border border-border shadow-sm hover:border-border-strong"
                    }`}
                  >
                    <div className="flex flex-col gap-md">
                      <div className="flex items-start justify-between gap-md">
                        <div className="flex flex-col gap-xs min-w-0">
                          <h2 className="font-title text-title-lg text-on-surface">{crew.name}</h2>
                          <div className="flex items-center gap-xs text-on-surface-variant">
                            <span
                              className="material-symbols-outlined text-base shrink-0"
                              aria-hidden="true"
                            >
                              location_on
                            </span>
                            <span className="font-body text-body-md">{crew.zone}</span>
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center gap-xs ${crew.statusContainer} rounded-full px-sm py-xs shrink-0`}
                        >
                          <span className={`w-2 h-2 rounded-full ${crew.statusDot}`} />
                          <span className="font-label text-label-sm">{crew.status}</span>
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-md">
                        <div className="flex items-center gap-xs">
                          {crew.members.map((m) => (
                            <span
                              key={m.initials}
                              className={`w-8 h-8 rounded-full ${m.bg} flex items-center justify-center`}
                            >
                              <span className="font-label text-label-sm">{m.initials}</span>
                            </span>
                          ))}
                        </div>
                        <span className="font-body text-body-md text-on-surface-variant">
                          {crew.members.length} integrantes
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-sm pt-md border-t border-border">
                      <div className="bg-surface-subtle rounded-sm p-sm flex flex-col gap-xs">
                        <span className="font-label text-label-sm text-on-surface">Asignados</span>
                        <span className="font-title text-title-lg text-on-surface tabular-nums">
                          {crew.assignedCount}
                        </span>
                      </div>
                      <div className="bg-accent-container rounded-sm p-sm flex flex-col gap-xs">
                        <span className="font-label text-label-sm text-on-accent-container">
                          En proceso
                        </span>
                        <span className="font-title text-title-lg text-on-accent-container tabular-nums">
                          {crew.inProgressCount}
                        </span>
                      </div>
                      <div className="bg-success-container rounded-sm p-sm flex flex-col gap-xs">
                        <span className="font-label text-label-sm text-on-success-container">
                          Resueltos este mes
                        </span>
                        <span className="font-title text-title-lg text-on-success-container tabular-nums">
                          {crew.resolvedMonthCount}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </section>
          </main>

          <aside
            aria-label="Detalle de cuadrilla seleccionada"
            className="w-96 shrink-0 bg-surface border-l border-border p-xl flex flex-col gap-xl"
          >
            <div className="flex flex-col gap-xs pb-lg border-b border-border">
              <div className="flex items-center justify-between gap-md">
                <h2 className="font-headline text-headline-md text-on-surface">
                  {selectedCrew.name}
                </h2>
                <span
                  className={`inline-flex items-center gap-xs ${selectedCrew.statusContainer} rounded-full px-sm py-xs shrink-0`}
                >
                  <span className={`w-2 h-2 rounded-full ${selectedCrew.statusDot}`} />
                  <span className="font-label text-label-sm">{selectedCrew.status}</span>
                </span>
              </div>
              <p className="font-body text-body-md text-on-surface-variant">{selectedCrew.zone}</p>
            </div>

            <section className="flex flex-col gap-md">
              <div className="flex items-center justify-between">
                <h3 className="font-title text-title-md text-on-surface">
                  Integrantes ({selectedCrew.members.length})
                </h3>
                <button type="button" className="text-primary hover:underline">
                  <span className="font-label text-label-md">Editar equipo</span>
                </button>
              </div>

              <ul className="flex flex-col gap-sm">
                {selectedCrew.members.map((member) => (
                  <li
                    key={member.name}
                    className="flex items-center justify-between gap-md p-sm rounded-sm bg-surface-subtle"
                  >
                    <div className="flex items-center gap-md">
                      <span
                        className={`w-9 h-9 rounded-full ${member.bg} flex items-center justify-center shrink-0`}
                      >
                        <span className="font-label text-label-md">{member.initials}</span>
                      </span>
                      <div className="flex flex-col">
                        <span className="font-label text-label-md text-on-surface">
                          {member.name}
                        </span>
                        <span className="font-body text-body-md text-on-surface">{member.role}</span>
                      </div>
                    </div>
                    <span
                      className="material-symbols-outlined text-lg text-on-surface"
                      aria-hidden="true"
                    >
                      call
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="flex flex-col gap-md flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-title text-title-md text-on-surface">
                  Asignaciones actuales ({selectedCrew.assignedCount})
                </h3>
                <Link href="/admin/reportes" className="text-primary hover:underline">
                  <span className="font-label text-label-md">Ver todas</span>
                </Link>
              </div>

              <div className="flex flex-col gap-sm">
                {selectedCrew.assignments.map((item) => (
                  <Link
                    key={item.id}
                    href={`/admin/reportes/${toReportSlug(item.id)}`}
                    className="p-md rounded-md border border-border hover:bg-surface-subtle flex flex-col gap-xs transition-colors duration-state-change"
                  >
                    <div className="flex items-center justify-between gap-sm">
                      <span className="font-mono text-mono-sm text-on-surface-variant">
                        {item.id}
                      </span>
                      <StatusChip status={item.status} padding="sm" />
                    </div>
                    <span className="font-label text-label-md text-on-surface">{item.title}</span>
                    <span className="font-body text-body-md text-on-surface-variant">
                      {item.addr}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
