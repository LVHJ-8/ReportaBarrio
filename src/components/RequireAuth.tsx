"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getHomeRouteForRole, type UserRole } from "@/domain/report";
import { useAuth } from "./AuthProvider";

export function RequireAuth({
  children,
  allowedRoles,
  loginHref = "/vecinos/iniciar-sesion",
}: {
  children: React.ReactNode;
  allowedRoles?: readonly UserRole[];
  loginHref?: string;
}) {
  const router = useRouter();
  const { user, role, loading, configured } = useAuth();

  useEffect(() => {
    if (!configured || loading) return;

    if (!user) {
      router.replace(loginHref);
      return;
    }

    if (allowedRoles && role && !allowedRoles.includes(role)) {
      router.replace(getHomeRouteForRole(role));
    }
  }, [allowedRoles, configured, loading, loginHref, role, router, user]);

  if (!configured) {
    return (
      <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center px-lg max-w-md mx-auto text-center gap-md">
        <span className="material-symbols-outlined text-4xl text-warning" aria-hidden="true">
          cloud_off
        </span>
        <h1 className="font-headline text-headline-md text-on-surface">
          Firebase no configurado
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Configura las variables NEXT_PUBLIC_FIREBASE_* en .env.local para habilitar sesiones y
          datos reales.
        </p>
      </div>
    );
  }

  if (loading || !user || (allowedRoles && role && !allowedRoles.includes(role))) {
    return (
      <div
        className="min-h-screen w-full bg-background flex flex-col items-center justify-center px-lg max-w-md mx-auto gap-md"
        aria-busy="true"
        aria-label="Verificando sesión"
      >
        <div className="w-10 h-10 rounded-full border-4 border-primary-container border-t-primary animate-spin" />
        <p className="font-body text-body-md text-on-surface-variant">Verificando tu sesión…</p>
      </div>
    );
  }

  return <>{children}</>;
}
