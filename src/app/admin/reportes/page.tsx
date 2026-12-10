"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminSidebar, AdminTopBar } from "@/components/AdminShell";
import { PriorityChip, StatusChip } from "@/components/StatusChip";
import { ADMIN_REPORTS } from "@/lib/mockData";

export default function AdminReportesPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Estado: Todos");
  const [typeFilter, setTypeFilter] = useState("Tipo: Todos");
  const [zoneFilter, setZoneFilter] = useState("Zona: Todas");

  const filtered = ADMIN_REPORTS.filter((row) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      row.id.toLowerCase().includes(q) ||
      row.address.toLowerCase().includes(q) ||
      row.reporter.toLowerCase().includes(q);
    const matchStatus = statusFilter === "Estado: Todos" || row.status === statusFilter;
    const matchType = typeFilter === "Tipo: Todos" || row.type === typeFilter;
    const matchZone = zoneFilter === "Zona: Todas" || row.zone === zoneFilter;
    return matchSearch && matchStatus && matchType && matchZone;
  });

  function handleExportCsv() {
    const header = "ID,Tipo,Direccion,Reportado por,Prioridad,Estado,Cuadrilla,Fecha\n";
    const lines = filtered
      .map(
        (r) =>
          `"${r.id}","${r.type}","${r.address}","${r.reporter}","${r.priority}","${r.status}","${r.crew}","${r.date}"`
      )
      .join("\n");
    const blob = new Blob([header + lines], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "reportes-reportabarrio.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen w-full flex bg-background">
      <AdminSidebar active="reportes" />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopBar title="Reportes" />

        <main className="flex-1 p-2xl flex flex-col gap-xl max-w-7xl w-full mx-auto">
          <section
            aria-label="Filtros y acciones"
            className="bg-surface border border-border rounded-md p-lg shadow-sm flex flex-wrap items-center justify-between gap-md"
          >
            <div className="flex flex-wrap items-center gap-md flex-1">
              <label className="w-64 bg-background border border-border rounded-md px-md py-sm flex items-center gap-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                <span
                  className="material-symbols-outlined text-xl text-on-surface-variant shrink-0"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar folio o dirección..."
                  aria-label="Buscar reportes"
                  className="w-full bg-transparent border-0 p-0 text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:ring-0 focus:outline-none"
                />
              </label>

              <select
                aria-label="Filtrar por estado"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option>Estado: Todos</option>
                <option>Recibido</option>
                <option>En revisión</option>
                <option>Asignado</option>
                <option>En proceso</option>
                <option>Resuelto</option>
              </select>

              <select
                aria-label="Filtrar por tipo"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option>Tipo: Todos</option>
                <option>Bache</option>
                <option>Luminaria</option>
                <option>Desagüe</option>
                <option>Vereda</option>
                <option>Semáforo</option>
              </select>

              <select
                aria-label="Filtrar por zona"
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value)}
                className="bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option>Zona: Todas</option>
                <option>Lince Norte</option>
                <option>Cercado</option>
                <option>Magdalena</option>
              </select>

              <select
                aria-label="Filtrar por fecha"
                className="bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option>Fecha: Últimos 30 días</option>
                <option>Hoy</option>
                <option>Última semana</option>
              </select>
            </div>

            <div className="flex items-center gap-md shrink-0">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center justify-center gap-xs bg-surface text-primary border border-border-strong rounded-xl px-lg py-sm hover:bg-primary-container transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  download
                </span>
                <span className="font-label text-label-md">Exportar</span>
              </button>

              <Link
                href="/admin/crear-reporte"
                className="inline-flex items-center justify-center gap-xs bg-primary text-on-primary rounded-xl px-lg py-sm shadow-sm hover:opacity-95 transition-opacity duration-state-change"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  add
                </span>
                <span className="font-label text-label-md">Crear reporte</span>
              </Link>
            </div>
          </section>

          <section className="bg-surface border border-border rounded-md shadow-sm overflow-hidden flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-background border-b border-border">
                    <th className="px-lg py-md font-label text-label-sm text-on-surface-variant">ID</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Foto</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Tipo</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Dirección</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">
                      Reportado por
                    </th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Prioridad</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Estado</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Cuadrilla</th>
                    <th className="px-md py-md font-label text-label-sm text-on-surface-variant">Fecha</th>
                    <th className="px-lg py-md font-label text-label-sm text-on-surface-variant text-right">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-background/60 transition-colors duration-state-change"
                    >
                      <td className="px-lg py-md font-mono text-mono-sm text-primary tabular-nums whitespace-nowrap">
                        <Link href={`/admin/reportes/${row.slug}`} className="hover:underline">
                          {row.id}
                        </Link>
                      </td>
                      <td className="px-md py-md">
                        <img
                          src={row.image}
                          alt={row.shortTitle}
                          className="w-10 h-10 rounded-sm object-cover border border-border"
                        />
                      </td>
                      <td className="px-md py-md font-body text-body-md text-on-surface whitespace-nowrap">
                        {row.shortTitle}
                      </td>
                      <td className="px-md py-md font-body text-body-md text-on-surface">
                        {row.address}
                      </td>
                      <td className="px-md py-md font-body text-body-md text-on-surface-variant whitespace-nowrap">
                        {row.reporter}
                      </td>
                      <td className="px-md py-md">
                        <PriorityChip priority={row.priority} />
                      </td>
                      <td className="px-md py-md">
                        <StatusChip status={row.status} />
                      </td>
                      <td
                        className={`px-md py-md font-body text-body-md whitespace-nowrap ${
                          row.crew === "Sin asignar" ? "text-on-surface-variant" : "text-on-surface"
                        }`}
                      >
                        {row.crew}
                      </td>
                      <td className="px-md py-md font-body text-body-md text-on-surface-variant tabular-nums whitespace-nowrap">
                        {row.date}
                      </td>
                      <td className="px-lg py-md text-right whitespace-nowrap">
                        <Link
                          href={`/admin/reportes/${row.slug}`}
                          aria-label="Ver detalle"
                          className="inline-flex p-xs rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-subtle"
                        >
                          <span className="material-symbols-outlined text-lg">visibility</span>
                        </Link>
                        <Link
                          href={`/admin/reportes/${row.slug}`}
                          aria-label="Editar reporte"
                          className="inline-flex p-xs rounded-sm text-on-surface-variant hover:text-primary hover:bg-surface-subtle"
                        >
                          <span className="material-symbols-outlined text-lg">edit</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <footer className="px-xl py-md border-t border-border bg-surface flex items-center justify-between gap-md">
              <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                Mostrando 1–{filtered.length} de 174 reportes
              </span>

              <nav aria-label="Paginación" className="flex items-center gap-xs">
                <button
                  type="button"
                  className="px-md py-xs rounded-sm border border-border bg-surface text-on-surface-variant hover:bg-surface-subtle font-label text-label-md"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  aria-current="page"
                  className="w-8 h-8 rounded-sm bg-primary text-on-primary font-label text-label-md tabular-nums"
                >
                  1
                </button>
                <button
                  type="button"
                  className="w-8 h-8 rounded-sm border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md tabular-nums"
                >
                  2
                </button>
                <button
                  type="button"
                  className="w-8 h-8 rounded-sm border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md tabular-nums"
                >
                  3
                </button>
                <span className="px-xs text-on-surface-variant">…</span>
                <button
                  type="button"
                  className="w-8 h-8 rounded-sm border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md tabular-nums"
                >
                  22
                </button>
                <button
                  type="button"
                  className="px-md py-xs rounded-sm border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md"
                >
                  Siguiente
                </button>
              </nav>
            </footer>
          </section>
        </main>
      </div>
    </div>
  );
}
