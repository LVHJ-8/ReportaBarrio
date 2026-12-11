"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { BrandLogo } from "./BrandLogo";

export type AdminSection = "dashboard" | "reportes" | "mapa" | "cuadrillas";

const NAV_LINKS: Array<{
  id: AdminSection;
  label: string;
  icon: string;
  href: string;
}> = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard", href: "/admin/dashboard" },
  { id: "reportes", label: "Reportes", icon: "assignment", href: "/admin/reportes" },
  { id: "mapa", label: "Mapa", icon: "map", href: "/admin/mapa" },
  { id: "cuadrillas", label: "Cuadrillas", icon: "groups", href: "/admin/cuadrillas" },
];

export function AdminSidebar({ active }: { active: AdminSection }) {
  return (
    <aside className="w-64 shrink-0 min-h-screen bg-surface border-r border-border flex flex-col justify-between p-lg">
      <div className="flex flex-col gap-xl">
        <Link
          href="/"
          className="flex items-center gap-sm px-sm py-xs rounded-md hover:bg-surface-subtle transition-colors duration-state-change"
        >
          <BrandLogo size="sm" />
          <div className="flex flex-col">
            <span className="font-title text-title-md text-primary">ReportaBarrio</span>
            <span className="font-label text-label-sm text-on-surface-variant">Panel Municipal</span>
          </div>
        </Link>

        <nav aria-label="Menú principal" className="flex flex-col gap-xs">
          {NAV_LINKS.map((item) => {
            const isActive = item.id === active;
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-md px-md py-md rounded-md transition-colors duration-state-change ${
                  isActive
                    ? "bg-primary-container text-on-primary-container"
                    : "text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-xl ${
                    isActive ? "material-symbols-filled" : ""
                  }`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-label text-label-lg">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-lg border-t border-border px-sm flex items-center justify-between">
        <span className="font-body text-body-md text-on-surface-variant">Cusco Metropolitano</span>
        <span className="font-mono text-mono-sm text-on-surface-variant">v1.0</span>
      </div>
    </aside>
  );
}

export function AdminTopBar({
  title,
  backHref,
  backLabel,
  badge,
  showSearch,
  searchValue,
  onSearchChange,
  showBell = true,
}: {
  title?: string;
  backHref?: string;
  backLabel?: string;
  badge?: { code: string; subtitle: string };
  showSearch?: boolean;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  showBell?: boolean;
}) {
  const router = useRouter();
  const { profile, user, signOut } = useAuth();

  const displayName = profile?.name ?? user?.displayName ?? "Administrador";
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "AD";

  async function handleSignOut() {
    await signOut();
    router.replace("/");
  }

  return (
    <header className="bg-surface border-b border-border px-2xl py-md flex items-center justify-between gap-xl">
      {showSearch ? (
        <label className="w-full max-w-md bg-background border border-border rounded-md px-lg py-sm flex items-center gap-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <span
            className="material-symbols-outlined text-xl text-on-surface-variant shrink-0"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchValue ?? ""}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Buscar folio, dirección o cuadrilla..."
            aria-label="Buscar en el panel"
            className="w-full bg-transparent border-0 p-0 text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:ring-0 focus:outline-none"
          />
        </label>
      ) : (
        <div className="flex items-center gap-md">
          {backHref && (
            <Link
              href={backHref}
              aria-label={backLabel ?? "Volver"}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface text-on-surface border border-border hover:bg-surface-subtle transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                arrow_back
              </span>
            </Link>
          )}
          {badge ? (
            <div className="flex items-center gap-sm">
              <span className="font-mono text-mono-sm text-primary bg-primary-container px-sm py-xs rounded-sm tabular-nums">
                {badge.code}
              </span>
              <span className="font-body text-body-md text-on-surface-variant">
                {badge.subtitle}
              </span>
            </div>
          ) : (
            <h1 className="font-headline text-headline-md text-on-surface">{title}</h1>
          )}
        </div>
      )}

      <div className="flex items-center gap-lg shrink-0">
        {showBell && (
          <Link
            href="/admin/reportes"
            aria-label="Reportes recientes"
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface text-on-surface border border-border hover:bg-surface-subtle transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              notifications
            </span>
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
          </Link>
        )}

        <div className={`flex items-center gap-md ${showBell ? "pl-md border-l border-border" : ""}`}>
          <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span className="font-label text-label-md">{initials}</span>
          </div>
          <div className="flex flex-col">
            <span className="font-label text-label-md text-on-surface">{displayName}</span>
            <span className="font-body text-body-md text-on-surface-variant">Administrador</span>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Cerrar sesión"
            className="ml-sm inline-flex items-center justify-center w-9 h-9 rounded-full border border-border text-on-surface-variant hover:text-error hover:border-error/40 hover:bg-error-container/40 transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              logout
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
