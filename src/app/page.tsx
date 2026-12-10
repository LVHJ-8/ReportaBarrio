import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

const MODULES = [
  {
    title: "App Ciudadana / Vecinos",
    badge: "8 pantallas móviles",
    description: "Registro, reporte de incidencias urbanas con foto y GPS, mapa vecinal, seguimiento y perfil.",
    primaryHref: "/vecinos/mis-reportes",
    primaryLabel: "Abrir App Vecinos",
    accent: "bg-primary-container text-on-primary-container",
    screens: [
      { label: "Iniciar sesión", href: "/vecinos/iniciar-sesion", icon: "login" },
      { label: "Crea tu cuenta", href: "/vecinos/registro", icon: "person_add" },
      { label: "Nuevo reporte", href: "/vecinos/nuevo-reporte", icon: "add_a_photo" },
      { label: "Mis reportes", href: "/vecinos/mis-reportes", icon: "assignment" },
      { label: "Detalle del reporte", href: "/vecinos/reportes/rb-1042", icon: "description" },
      { label: "Mapa de reportes", href: "/vecinos/mapa", icon: "map" },
      { label: "Notificaciones", href: "/vecinos/notificaciones", icon: "notifications" },
      { label: "Perfil", href: "/vecinos/perfil", icon: "person" },
    ],
  },
  {
    title: "App Cuadrilla de Campo",
    badge: "5 pantallas móviles",
    description: "Gestión en campo de asignaciones por prioridad, mapa, historial, perfil y cierre con evidencia.",
    primaryHref: "/cuadrilla/asignaciones",
    primaryLabel: "Abrir App Cuadrilla",
    accent: "bg-accent-container text-on-accent-container",
    screens: [
      { label: "Cuadrilla Norte — Asignaciones", href: "/cuadrilla/asignaciones", icon: "engineering" },
      { label: "Detalle de asignación", href: "/cuadrilla/asignaciones/rb-1042", icon: "route" },
      { label: "Mapa de cuadrilla", href: "/cuadrilla/mapa", icon: "map" },
      { label: "Historial de trabajos", href: "/cuadrilla/historial", icon: "history" },
      { label: "Cerrar trabajo", href: "/cuadrilla/cerrar-trabajo", icon: "task_alt" },
    ],
  },
  {
    title: "Panel Administrativo Municipal",
    badge: "7 pantallas web",
    description: "Acceso institucional, KPIs operativos, tabla de reportes, mapa de calor y gestión de cuadrillas.",
    primaryHref: "/admin/dashboard",
    primaryLabel: "Abrir Panel Municipal",
    accent: "bg-success-container text-on-success-container",
    screens: [
      { label: "Acceso institucional", href: "/admin/acceso", icon: "admin_panel_settings" },
      { label: "Dashboard operativo", href: "/admin/dashboard", icon: "dashboard" },
      { label: "Reportes", href: "/admin/reportes", icon: "table_rows" },
      { label: "Detalle de reporte", href: "/admin/reportes/rb-1042", icon: "fact_check" },
      { label: "Crear reporte", href: "/admin/crear-reporte", icon: "add_box" },
      { label: "Mapa general", href: "/admin/mapa", icon: "public" },
      { label: "Cuadrillas", href: "/admin/cuadrillas", icon: "groups" },
    ],
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-on-background">
      <header className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-xl py-lg flex flex-wrap items-center justify-between gap-lg">
          <div className="flex items-center gap-md">
            <BrandLogo />
            <div className="flex flex-col">
              <span className="font-title text-title-lg text-primary">ReportaBarrio</span>
              <span className="font-body text-body-md text-on-surface-variant">
                Plataforma Cívica de Incidencias Urbanas · Distrito Lince
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-sm">
            <Link
              href="/vecinos/nuevo-reporte"
              className="inline-flex items-center gap-xs bg-accent text-on-accent rounded-xl px-lg py-sm font-label text-label-md shadow-sm hover:opacity-95 transition-opacity duration-state-change"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                add_a_photo
              </span>
              <span>Nuevo reporte</span>
            </Link>
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-xs bg-primary text-on-primary rounded-xl px-lg py-sm font-label text-label-md shadow-sm hover:opacity-95 transition-opacity duration-state-change"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                dashboard
              </span>
              <span>Panel Municipal</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-xl py-2xl flex flex-col gap-2xl">
        <section className="bg-surface border border-border rounded-md p-2xl shadow-sm flex flex-col gap-md">
          <span className="inline-flex items-center gap-xs self-start bg-primary-container text-on-primary-container rounded-full px-md py-xs font-label text-label-sm">
            <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
            <span>18 pantallas implementadas desde Stitch</span>
          </span>
          <h1 className="font-display text-display-lg text-on-surface">
            Reporta y mejora tu barrio
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-3xl">
            Explora los tres módulos de ReportaBarrio construidos con el sistema de diseño cívico:
            atención ciudadana móvil, despacho para cuadrillas de campo y tablero municipal.
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-xl items-stretch">
          {MODULES.map((mod) => (
            <article
              key={mod.title}
              className="bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col justify-between gap-lg"
            >
              <div className="flex flex-col gap-md">
                <span
                  className={`inline-flex items-center self-start rounded-full px-md py-xs font-label text-label-sm ${mod.accent}`}
                >
                  {mod.badge}
                </span>
                <h2 className="font-headline text-headline-md text-on-surface">{mod.title}</h2>
                <p className="font-body text-body-md text-on-surface-variant">{mod.description}</p>

                <ul className="flex flex-col gap-xs pt-sm border-t border-border">
                  {mod.screens.map((scr) => (
                    <li key={scr.href}>
                      <Link
                        href={scr.href}
                        className="flex items-center justify-between gap-sm px-md py-sm rounded-sm hover:bg-surface-subtle text-on-surface transition-colors duration-state-change"
                      >
                        <span className="flex items-center gap-sm min-w-0">
                          <span
                            className="material-symbols-outlined text-lg text-primary shrink-0"
                            aria-hidden="true"
                          >
                            {scr.icon}
                          </span>
                          <span className="font-label text-label-md truncate">{scr.label}</span>
                        </span>
                        <span
                          className="material-symbols-outlined text-lg text-on-surface-variant shrink-0"
                          aria-hidden="true"
                        >
                          chevron_right
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={mod.primaryHref}
                className="w-full inline-flex items-center justify-center gap-xs bg-primary text-on-primary rounded-xl px-xl py-md font-label text-label-lg shadow-sm hover:opacity-95 transition-opacity duration-state-change"
              >
                <span>{mod.primaryLabel}</span>
              </Link>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
