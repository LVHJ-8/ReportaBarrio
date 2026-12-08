"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent } from "react";
import { PasswordInput } from "@/components/PasswordInput";

export default function RegistroPage() {
  const router = useRouter();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    router.push("/vecinos/mis-reportes");
  }

  return (
    <div className="min-h-screen w-full bg-surface">
      <div className="min-h-screen w-full bg-surface flex flex-col justify-between px-xl py-xl max-w-md mx-auto">
        <div className="flex flex-col gap-xl">
          <header className="flex flex-col gap-lg">
            <div>
              <Link
                href="/vecinos/iniciar-sesion"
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

          <main>
            <form className="flex flex-col gap-lg" onSubmit={handleSubmit}>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Nombre completo</span>
                <input
                  type="text"
                  autoComplete="name"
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
                  placeholder="987 654 321"
                  className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-md px-lg py-md font-body text-body-lg tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
                />
              </label>

              <PasswordInput
                id="reg-password"
                label="Contraseña"
                placeholder="Mínimo 8 caracteres"
                autoComplete="new-password"
              />

              <PasswordInput
                id="reg-password-confirm"
                label="Confirmar contraseña"
                placeholder="Repite tu contraseña"
                autoComplete="new-password"
              />

              <label className="flex items-start gap-md pt-xs cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-xs w-5 h-5 rounded-sm border-border-strong text-primary focus:ring-primary focus:ring-offset-0"
                />
                <span className="font-body text-body-md text-on-surface-variant">
                  Acepto los términos y la política de privacidad
                </span>
              </label>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-sm bg-primary text-on-primary rounded-xl px-xl py-lg shadow-sm hover:opacity-95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-transform duration-state-change ease-state-change"
              >
                <span className="font-label text-label-lg">Registrarme</span>
              </button>
            </form>
          </main>
        </div>

        <footer className="pt-xl text-center">
          <p className="font-body text-body-md text-on-surface-variant">
            ¿Ya tienes cuenta?{" "}
            <Link
              href="/vecinos/iniciar-sesion"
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
