"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import { PasswordInput } from "@/components/PasswordInput";
import { getHomeRouteForRole } from "@/domain/report";
import {
  getFirebaseAuthErrorMessage,
  registerCitizen,
  signInWithGoogle,
} from "@/lib/firebase/auth";

export default function RegistroPage() {
  const router = useRouter();
  const { user, role, loading, configured, refreshProfile } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user && role) {
      router.replace(getHomeRouteForRole(role));
    }
  }, [loading, role, router, user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!configured) {
      setErrorMessage("Firebase no está configurado en .env.local.");
      return;
    }

    if (name.trim().length < 3) {
      setErrorMessage("Ingresa tu nombre completo (mínimo 3 caracteres).");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Las contraseñas no coinciden.");
      return;
    }

    if (!acceptedTerms) {
      setErrorMessage("Debes aceptar los términos y la política de privacidad.");
      return;
    }

    setSubmitting(true);
    try {
      await registerCitizen({
        name,
        email,
        password,
        phone,
      });
      await refreshProfile();
      router.replace("/vecinos/mis-reportes");
    } catch (error) {
      setErrorMessage(getFirebaseAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleRegister() {
    setErrorMessage(null);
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

  return (
    <div className="min-h-screen w-full bg-surface">
      <div className="min-h-screen w-full bg-surface flex flex-col justify-between px-xl py-xl max-w-md mx-auto">
        <div className="flex flex-col gap-xl">
          <header className="flex flex-col gap-lg">
            <div>
              <Link
                href="/"
                aria-label="Volver a iniciar sesión"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface text-on-surface border border-border hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change"
              >
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  arrow_back
                </span>
              </Link>
            </div>

            <h1 className="font-headline text-headline-lg text-on-surface text-balance">
              Crea tu cuenta
            </h1>
          </header>

          <main className="flex flex-col gap-lg">
            <form className="flex flex-col gap-lg" onSubmit={handleSubmit}>
              {errorMessage && (
                <div
                  role="alert"
                  className="bg-error-container text-on-error-container border border-error/30 rounded-md px-lg py-md font-body text-body-md"
                >
                  {errorMessage}
                </div>
              )}

              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Nombre completo</span>
                <input
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rosa Quispe Huamán"
                  className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md px-lg py-md font-body text-body-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
                />
              </label>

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

              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Teléfono</span>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="987 654 321"
                  className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md px-lg py-md font-body text-body-lg tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
                />
              </label>

              <PasswordInput
                id="reg-password"
                label="Contraseña"
                placeholder="Mínimo 8 caracteres"
                autoComplete="new-password"
                value={password}
                onChange={setPassword}
                required
                minLength={8}
              />

              <PasswordInput
                id="reg-password-confirm"
                label="Confirmar contraseña"
                placeholder="Repite tu contraseña"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                required
                minLength={8}
              />

              <label className="flex items-start gap-md pt-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-xs w-5 h-5 rounded-sm border-border-strong text-primary focus:ring-primary focus:ring-offset-0"
                />
                <span className="font-body text-body-md text-on-surface-variant">
                  Acepto los términos y la política de privacidad
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting || googleSubmitting}
                className="w-full inline-flex items-center justify-center gap-sm bg-primary text-on-primary rounded-xl px-xl py-lg shadow-sm hover:opacity-95 active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-transform duration-state-change ease-state-change"
              >
                <span className="font-label text-label-lg">
                  {submitting ? "Creando cuenta…" : "Registrarme"}
                </span>
              </button>
            </form>

            <div className="flex items-center gap-md" role="separator" aria-label="o">
              <div className="flex-1 h-px bg-border" />
              <span className="font-body text-body-md text-on-surface-variant">o</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <GoogleAuthButton
              label="Registrarse con Google"
              loading={googleSubmitting}
              disabled={submitting}
              onClick={handleGoogleRegister}
            />
          </main>
        </div>

        <footer className="pt-xl text-center">
          <p className="font-body text-body-md text-on-surface-variant">
            ¿Ya tienes cuenta?{" "}
            <Link
              href="/"
              className="font-label text-label-md text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
            >
              Inicia sesión
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
}
