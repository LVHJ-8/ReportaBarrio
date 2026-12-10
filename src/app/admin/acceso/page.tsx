"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { BrandLogo } from "@/components/BrandLogo";
import { PasswordInput } from "@/components/PasswordInput";
import { getHomeRouteForRole } from "@/domain/report";
import {
  getFirebaseAuthErrorMessage,
  resolveUserSessionProfile,
  sendResetPassword,
  signInWithEmail,
  signOutUser,
} from "@/lib/firebase/auth";

export default function AdminAccesoPage() {
  const router = useRouter();
  const { user, role, loading, configured, refreshProfile } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user && role === "admin") {
      router.replace("/admin/dashboard");
    }
  }, [loading, role, router, user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!configured) {
      setErrorMessage("Firebase no está configurado en .env.local.");
      return;
    }

    setSubmitting(true);
    try {
      const signedUser = await signInWithEmail(email, password);
      const profile = await resolveUserSessionProfile(signedUser);
      await refreshProfile();

      if (profile.role !== "admin") {
        await signOutUser();
        setErrorMessage(
          `Esta cuenta tiene rol "${profile.role}". Se requiere rol administrador.`
        );
        return;
      }

      router.replace(getHomeRouteForRole(profile.role));
    } catch (error) {
      setErrorMessage(getFirebaseAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleForgotPassword() {
    setErrorMessage(null);
    setInfoMessage(null);

    if (!email.trim()) {
      setErrorMessage("Escribe tu correo institucional arriba para enviarte el enlace.");
      return;
    }

    try {
      await sendResetPassword(email);
      setInfoMessage("Te enviamos un enlace para restablecer tu contraseña.");
    } catch (error) {
      setErrorMessage(getFirebaseAuthErrorMessage(error));
    }
  }

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2">
      <section className="bg-gradient-to-br from-primary to-on-primary-container text-on-primary p-2xl lg:p-section flex flex-col justify-between gap-2xl">
        <Link href="/" className="flex items-center gap-sm self-start">
          <BrandLogo surfaceBg="white" />
          <span className="font-title text-title-lg text-on-primary">ReportaBarrio</span>
        </Link>

        <div className="my-auto flex flex-col items-center gap-2xl">
          <div className="w-full max-w-lg rounded-lg bg-surface/10 border border-surface/20 p-lg shadow-lg">
            <svg className="w-full h-auto" viewBox="0 0 480 300" fill="none" aria-hidden="true">
              <rect x="20" y="20" width="120" height="72" rx="8" fill="#FFFFFF" fillOpacity="0.12" />
              <rect x="160" y="20" width="140" height="72" rx="8" fill="#FFFFFF" fillOpacity="0.16" />
              <rect x="320" y="20" width="140" height="72" rx="8" fill="#FFFFFF" fillOpacity="0.12" />

              <rect x="20" y="114" width="120" height="76" rx="8" fill="#FFFFFF" fillOpacity="0.16" />
              <rect x="160" y="114" width="140" height="76" rx="8" fill="#FFFFFF" fillOpacity="0.10" />
              <rect x="320" y="114" width="140" height="76" rx="8" fill="#FFFFFF" fillOpacity="0.16" />

              <rect x="20" y="212" width="120" height="68" rx="8" fill="#FFFFFF" fillOpacity="0.12" />
              <rect x="160" y="212" width="140" height="68" rx="8" fill="#FFFFFF" fillOpacity="0.14" />
              <rect x="320" y="212" width="140" height="68" rx="8" fill="#FFFFFF" fillOpacity="0.12" />

              <path d="M0 103 H480" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="6" />
              <path d="M0 201 H480" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="6" />
              <path d="M150 0 V300" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="6" />
              <path d="M310 0 V300" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="6" />

              <circle cx="150" cy="103" r="18" fill="#F28C28" fillOpacity="0.28" />
              <path
                d="M150 76C142.82 76 137 81.82 137 89C137 98.75 150 112 150 112C150 112 163 98.75 163 89C163 81.82 157.18 76 150 76Z"
                fill="#F28C28"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <circle cx="150" cy="89" r="4" fill="#FFFFFF" />

              <circle cx="310" cy="201" r="18" fill="#2E9E5B" fillOpacity="0.28" />
              <path
                d="M310 174C302.82 174 297 179.82 297 187C297 196.75 310 210 310 210C310 210 323 196.75 323 187C323 179.82 317.18 174 310 174Z"
                fill="#2E9E5B"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <circle cx="310" cy="187" r="4" fill="#FFFFFF" />

              <circle cx="360" cy="103" r="16" fill="#E8A317" fillOpacity="0.28" />
              <path
                d="M360 79C353.37 79 348 84.37 348 91C348 99.75 360 112 360 112C360 112 372 99.75 372 91C372 84.37 366.63 79 360 79Z"
                fill="#E8A317"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <circle cx="360" cy="91" r="3.5" fill="#FFFFFF" />
            </svg>
          </div>

          <div className="max-w-lg flex flex-col gap-md">
            <h1 className="font-display text-display-lg text-on-primary text-balance">
              Gestiona la infraestructura de tu distrito
            </h1>
            <p className="font-body text-body-lg text-on-primary/90 text-pretty">
              Supervisa reportes ciudadanos en tiempo real, asigna cuadrillas municipales y da
              seguimiento transparente hasta su cierre.
            </p>
          </div>
        </div>

        <p className="font-body text-body-md text-on-primary/80">
          Plataforma Municipal ReportaBarrio
        </p>
      </section>

      <main className="bg-background flex items-center justify-center p-xl lg:p-section">
        <div className="w-full max-w-md bg-surface border border-border rounded-md p-2xl shadow-md flex flex-col gap-xl">
          <header className="flex flex-col gap-md">
            <div className="flex items-center gap-sm">
              <BrandLogo size="sm" />
              <span className="font-title text-title-md text-primary">ReportaBarrio</span>
            </div>

            <div className="flex flex-col gap-xs">
              <h2 className="font-headline text-headline-lg text-on-surface">
                Panel administrativo
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Ingresa con tu cuenta institucional para acceder a la gestión municipal.
              </p>
            </div>
          </header>

          <form className="flex flex-col gap-lg" onSubmit={handleSubmit}>
            {errorMessage && (
              <div
                role="alert"
                className="bg-error-container text-on-error-container border border-error/30 rounded-md px-lg py-md font-body text-body-md"
              >
                {errorMessage}
              </div>
            )}

            {infoMessage && (
              <div
                role="status"
                className="bg-success-container text-on-success-container border border-success/30 rounded-md px-lg py-md font-body text-body-md"
              >
                {infoMessage}
              </div>
            )}

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-on-surface">Correo institucional</span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@municipalidad.gob.pe"
                className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md px-lg py-md font-body text-body-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change"
              />
            </label>

            <div className="flex flex-col gap-xs">
              <PasswordInput
                id="admin-password"
                label="Contraseña"
                autoComplete="current-password"
                value={password}
                onChange={setPassword}
                required
              />
              <div className="flex justify-end pt-xs">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="font-label text-label-md text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-sm bg-primary text-on-primary rounded-xl px-xl py-lg shadow-sm hover:opacity-95 active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-transform duration-state-change"
            >
              <span className="font-label text-label-lg">
                {submitting ? "Verificando…" : "Ingresar"}
              </span>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
