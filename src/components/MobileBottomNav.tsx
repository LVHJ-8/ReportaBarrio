import Link from "next/link";

export interface NavTabItem {
  label: string;
  icon: string;
  href: string;
  active?: boolean;
}

export function MobileBottomNav({
  items,
  ariaLabel = "Navegación principal",
}: {
  items: NavTabItem[];
  ariaLabel?: string;
}) {
  return (
    <nav
      aria-label={ariaLabel}
      className="sticky bottom-0 z-20 bg-surface border-t border-border px-md py-sm grid grid-cols-4 items-center"
    >
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-xs py-xs transition-colors duration-state-change ${
            item.active
              ? "text-primary"
              : "text-on-surface-variant hover:text-primary"
          }`}
        >
          <span
            className={`material-symbols-outlined text-2xl ${
              item.active ? "material-symbols-filled" : ""
            }`}
            aria-hidden="true"
          >
            {item.icon}
          </span>
          <span className="font-label text-label-sm">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function citizenNavItems(active: "inicio" | "reportes" | "mapa" | "perfil"): NavTabItem[] {
  return [
    {
      label: "Inicio",
      icon: "home",
      href: "/vecinos/notificaciones",
      active: active === "inicio",
    },
    {
      label: "Mis reportes",
      icon: "assignment",
      href: "/vecinos/mis-reportes",
      active: active === "reportes",
    },
    { label: "Mapa", icon: "map", href: "/vecinos/mapa", active: active === "mapa" },
    { label: "Perfil", icon: "person", href: "/vecinos/perfil", active: active === "perfil" },
  ];
}

export function crewNavItems(active: "asignaciones" | "mapa" | "historial" | "perfil"): NavTabItem[] {
  return [
    {
      label: "Asignaciones",
      icon: "assignment",
      href: "/cuadrilla/asignaciones",
      active: active === "asignaciones",
    },
    { label: "Mapa", icon: "map", href: "/cuadrilla/mapa", active: active === "mapa" },
    {
      label: "Historial",
      icon: "history",
      href: "/cuadrilla/historial",
      active: active === "historial",
    },
    { label: "Perfil", icon: "person", href: "/cuadrilla/perfil", active: active === "perfil" },
  ];
}
