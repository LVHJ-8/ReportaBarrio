"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { citizenNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { RequireAuth } from "@/components/RequireAuth";
import { getRoleLabel } from "@/domain/report";

const MENU_ROWS = [
  { icon: "person", label: "Editar datos personales", href: "#editar-datos" },
  { icon: "lock", label: "Cambiar contraseña", href: "#cambiar-contrasena" },
];

const SUPPORT_ROWS = [
  { icon: "help", label: "Ayuda y soporte", href: "#ayuda" },
  { icon: "shield", label: "Términos y privacidad", href: "#terminos" },
];

function PerfilContent() {
  const router = useRouter();
  const { profile, user, signOut } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  const displayName = profile?.name ?? user?.displayName ?? "Vecino";
  const displayEmail = profile?.email ?? user?.email ?? "";
  const roleLabel = getRoleLabel(profile?.role ?? "citizen");
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "RB";

  async function handleLogout() {
    setSigningOut(true);
    try {
      await signOut();
      router.replace("/");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="bg-surface border-b border-border px-lg pt-2xl pb-xl flex flex-col items-center text-center gap-md">
        <div
          aria-hidden="true"
          className="w-20 h-20 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm"
        >
          <span className="font-headline text-headline-md">{initials}</span>
        </div>

        <div className="flex flex-col items-center gap-xs">
          <div className="flex items-center gap-sm flex-wrap justify-center">
            <h1 className="font-headline text-headline-md text-on-surface">{displayName}</h1>
            <span className="inline-flex items-center bg-primary-container text-on-primary-container rounded-full px-md py-xs">
              <span className="font-label text-label-sm">{roleLabel}</span>
            </span>
          </div>
          <p className="font-body text-body-md text-on-surface-variant">{displayEmail}</p>
          {profile?.zone && (
            <p className="font-label text-label-sm text-on-surface-variant">
              Zona: {profile.zone}
            </p>
          )}
        </div>
      </header>

      <main className="flex-1 px-lg py-xl flex flex-col gap-xl">
        <section className="bg-surface border border-border rounded-md shadow-sm divide-y divide-border overflow-hidden">
          {MENU_ROWS.map((row) => (
            <a
              key={row.label}
              href={row.href}
              className="px-lg py-lg flex items-center justify-between gap-md hover:bg-surface-subtle focus-visible:outline-none focus-visible:bg-surface-subtle transition-colors duration-state-change"
            >
              <span className="flex items-center gap-md">
                <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
                  {row.icon}
                </span>
                <span className="font-body text-body-lg text-on-surface">{row.label}</span>
              </span>
              <span
                className="material-symbols-outlined text-xl text-on-surface-variant"
                aria-hidden="true"
              >
                chevron_right
              </span>
            </a>
          ))}

          <div className="px-lg py-lg flex items-center justify-between gap-md">
            <span className="flex items-center gap-md">
              <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
                notifications
              </span>
              <span id="notif-toggle-label" className="font-body text-body-lg text-on-surface">
                Notificaciones
              </span>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={notificationsEnabled}
              aria-labelledby="notif-toggle-label"
              onClick={() => setNotificationsEnabled((prev) => !prev)}
              className={`relative inline-flex items-center w-12 h-7 rounded-full p-xs transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                notificationsEnabled ? "bg-primary" : "bg-border-strong"
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full bg-surface shadow-sm transition-transform duration-state-change ${
                  notificationsEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {SUPPORT_ROWS.map((row) => (
            <a
              key={row.label}
              href={row.href}
              className="px-lg py-lg flex items-center justify-between gap-md hover:bg-surface-subtle focus-visible:outline-none focus-visible:bg-surface-subtle transition-colors duration-state-change"
            >
              <span className="flex items-center gap-md">
                <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
                  {row.icon}
                </span>
                <span className="font-body text-body-lg text-on-surface">{row.label}</span>
              </span>
              <span
                className="material-symbols-outlined text-xl text-on-surface-variant"
                aria-hidden="true"
              >
                chevron_right
              </span>
            </a>
          ))}
        </section>

        <div className="flex flex-col items-center gap-md">
          <button
            type="button"
            disabled={signingOut}
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-sm bg-surface text-on-error-container border border-error rounded-xl px-xl py-md hover:bg-error-container disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2 transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-xl text-error" aria-hidden="true">
              logout
            </span>
            <span className="font-label text-label-lg">
              {signingOut ? "Cerrando sesión…" : "Cerrar sesión"}
            </span>
          </button>

          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            v1.0.0
          </span>
        </div>
      </main>

      <MobileBottomNav items={citizenNavItems("perfil")} />
    </div>
  );
}

export default function PerfilPage() {
  return (
    <RequireAuth allowedRoles={["citizen", "admin"]} loginHref="/">
      <PerfilContent />
    </RequireAuth>
  );
}
