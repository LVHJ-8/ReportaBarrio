"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { BrandLogo } from "@/components/BrandLogo";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import { PasswordInput } from "@/components/PasswordInput";
import { getHomeRouteForRole } from "@/domain/report";
import {
  getFirebaseAuthErrorMessage,
  resolveUserSessionProfile,
  sendResetPassword,
  signInWithEmail,
  signInWithGoogle,
} from "@/lib/firebase/auth";

export function LoginView() {
  const router = useRouter();
  const { user, role, loading, configured, refreshProfile } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user && role) {
      router.replace(getHomeRouteForRole(role));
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

    if (!email.trim() || !password) {
      setErrorMessage("Ingresa tu correo electrónico y contraseña.");
      return;
    }

    setSubmitting(true);
    try {
      const signedUser = await signInWithEmail(email, password);
      const profile = await resolveUserSessionProfile(signedUser);
      await refreshProfile();
      router.replace(getHomeRouteForRole(profile.role));
    } catch (error) {
      setErrorMessage(getFirebaseAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    setErrorMessage(null);
    setInfoMessage(null);

    if (!configured) {
      setErrorMessage("Firebase no está configurado en .env.local.");
      return;
    }

    setGoogleSubmitting(true);
    try {
      const { profile } = await signInWithGoogle();
      await refreshProfile();
      router.replace(getHomeRouteForRole(profile.role));
    } catch (error) {
      setErrorMessage(getFirebaseAuthErrorMessage(error));
    } finally {
      setGoogleSubmitting(false);
    }
  }

  async function handleForgotPassword() {
    setErrorMessage(null);
    setInfoMessage(null);

    if (!email.trim()) {
      setErrorMessage("Escribe tu correo arriba para enviarte el enlace de recuperación.");
      return;
    }

    try {
      await sendResetPassword(email);
      setInfoMessage("Te enviamos un enlace para restablecer tu contraseña.");
    } catch (error) {
      setErrorMessage(getFirebaseAuthErrorMessage(error));
    }
  }

  if (loading || (user && role)) {
    return (
      <div
        className="min-h-screen w-full bg-surface flex flex-col items-center justify-center px-xl max-w-md mx-auto gap-md"
        aria-busy="true"
        aria-label="Verificando sesión"
      >
        <div className="w-10 h-10 rounded-full border-4 border-primary-container border-t-primary animate-spin" />
        <p className="font-body text-body-md text-on-surface-variant">Cargando tu sesión…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-surface">
      <div className="min-h-screen w-full bg-surface flex flex-col justify-between px-xl py-2xl max-w-md mx-auto">
        <main className="flex-1 flex flex-col justify-center gap-2xl">
          <header className="flex flex-col items-start gap-lg">
            <Link href="/" className="flex items-center gap-sm">
              <BrandLogo />
              <span className="font-title text-title-lg text-primary">ReportaBarrio</span>
            </Link>

            <h1 className="font-headline text-headline-lg text-on-surface text-balance">
              Bienvenido de nuevo
            </h1>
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
              <span className="font-label text-label-md text-on-surface">Correo electrónico</span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md px-lg py-md font-body text-body-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
              />
            </label>

            <div className="flex flex-col gap-xs">
              <PasswordInput
                id="password-input"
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
              disabled={submitting || googleSubmitting}
              className="w-full inline-flex items-center justify-center gap-sm bg-primary text-on-primary rounded-xl px-xl py-lg shadow-sm hover:opacity-95 active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-transform duration-state-change ease-state-change"
            >
              <span className="font-label text-label-lg">
                {submitting ? "Ingresando…" : "Ingresar"}
              </span>
            </button>
          </form>

          <div className="flex items-center gap-md" role="separator" aria-label="o">
            <div className="flex-1 h-px bg-border" />
            <span className="font-body text-body-md text-on-surface-variant">o</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <GoogleAuthButton
            label="Continuar con Google"
            loading={googleSubmitting}
            disabled={submitting}
            onClick={handleGoogleLogin}
          />
        </main>

        <footer className="pt-xl text-center">
          <p className="font-body text-body-md text-on-surface-variant">
            ¿No tienes cuenta?{" "}
            <Link
              href="/vecinos/registro"
              className="font-label text-label-md text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
            >
              Regístrate
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
}
