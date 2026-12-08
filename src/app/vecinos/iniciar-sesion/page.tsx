"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { PasswordInput } from "@/components/PasswordInput";

export default function IniciarSesionPage() {
  const router = useRouter();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    router.push("/vecinos/mis-reportes");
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

            <div className="flex flex-col gap-xs">
              <PasswordInput id="password-input" label="Contraseña" autoComplete="current-password" />
              <div className="flex justify-end pt-xs">
                <Link
                  href="/vecinos/iniciar-sesion#recuperar"
                  className="font-label text-label-md text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-sm bg-primary text-on-primary rounded-xl px-xl py-lg shadow-sm hover:opacity-95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-transform duration-state-change ease-state-change"
            >
              <span className="font-label text-label-lg">Ingresar</span>
            </button>
          </form>

          <div className="flex items-center gap-md" role="separator" aria-label="o">
            <div className="flex-1 h-px bg-border" />
            <span className="font-body text-body-md text-on-surface-variant">o</span>
            <div className="flex-1 h-px bg-border" />
          </div>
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
