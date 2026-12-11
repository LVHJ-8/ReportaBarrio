"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { crewNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { PasswordInput } from "@/components/PasswordInput";
import { RequireAuth } from "@/components/RequireAuth";
import {
  ChangePasswordInputSchema,
  CUSCO_DISTRICTS,
  DEFAULT_CUSCO_DISTRICT,
  getCrewNameById,
  getRoleLabel,
  getZoneSelectOptions,
  normalizeCuscoZone,
  UpdateProfileInputSchema,
  type ReportRecord,
} from "@/domain/report";
import {
  changeUserPassword,
  getFirebaseAuthErrorMessage,
  sendResetPassword,
  updateUserProfileData,
} from "@/lib/firebase/auth";
import { subscribeReportsByCrew } from "@/lib/firebase/reportsRepository";
import { CREWS_DATA } from "@/lib/mockData";

type ActivePanel = "edit" | "password" | null;

function CuadrillaPerfilContent() {
  const router = useRouter();
  const { profile, user, refreshProfile, signOut } = useAuth();
  const crewId = profile?.crewId ?? "norte";
  const crewMeta = CREWS_DATA.find((c) => c.key === crewId) ?? CREWS_DATA[0];
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [signingOut, setSigningOut] = useState(false);
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);

  useEffect(() => {
    const unsubscribe = subscribeReportsByCrew(crewId, (items) => {
      setReports(items);
    });
    return () => unsubscribe();
  }, [crewId]);

  const assignedCount = reports.filter((r) => r.status !== "Resuelto").length;
  const inProgressCount = reports.filter((r) => r.status === "En proceso").length;
  const resolvedCount = reports.filter((r) => r.status === "Resuelto").length;

  const operatorName = profile?.name ?? user?.displayName ?? "Operador de cuadrilla";
  const operatorEmail = profile?.email ?? user?.email ?? "";
  const operatorPhone = profile?.phone ?? "";
  const displayZone = profile?.zone ? normalizeCuscoZone(profile.zone) : DEFAULT_CUSCO_DISTRICT;
  const hasPasswordProvider = Boolean(
    user?.providerData.some((provider) => provider.providerId === "password"),
  );
  const operatorInitials =
    operatorName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "CU";

  // Edit profile form state
  const [nameInput, setNameInput] = useState(operatorName);
  const [phoneInput, setPhoneInput] = useState(operatorPhone);
  const [zoneInput, setZoneInput] = useState<string>(displayZone);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  // Change password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [resetSending, setResetSending] = useState(false);

  useEffect(() => {
    setNameInput(profile?.name ?? user?.displayName ?? "Operador de cuadrilla");
    setPhoneInput(profile?.phone ?? "");
    setZoneInput(profile?.zone ? normalizeCuscoZone(profile.zone) : DEFAULT_CUSCO_DISTRICT);
  }, [profile?.name, profile?.phone, profile?.zone, user?.displayName]);

  function togglePanel(panel: Exclude<ActivePanel, null>) {
    setProfileError(null);
    setProfileSuccess(null);
    setPasswordError(null);
    setPasswordSuccess(null);
    setActivePanel((prev) => (prev === panel ? null : panel));
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) {
      setProfileError("No hay una sesión activa. Inicia sesión nuevamente.");
      return;
    }

    setProfileError(null);
    setProfileSuccess(null);

    const parsed = UpdateProfileInputSchema.safeParse({
      name: nameInput,
      phone: phoneInput,
      zone: normalizeCuscoZone(zoneInput),
    });

    if (!parsed.success) {
      setProfileError(parsed.error.issues[0]?.message ?? "Revisa los datos ingresados.");
      return;
    }

    setProfileSaving(true);
    try {
      await updateUserProfileData(user, parsed.data);
      await refreshProfile();
      setProfileSuccess("Tus datos personales fueron actualizados en Firebase.");
    } catch (error) {
      setProfileError(
        error instanceof Error
          ? error.message
          : "No se pudieron guardar los cambios. Inténtalo nuevamente.",
      );
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) {
      setPasswordError("No hay una sesión activa. Inicia sesión nuevamente.");
      return;
    }

    setPasswordError(null);
    setPasswordSuccess(null);

    const parsed = ChangePasswordInputSchema.safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });

    if (!parsed.success) {
      setPasswordError(parsed.error.issues[0]?.message ?? "Revisa las contraseñas ingresadas.");
      return;
    }

    setPasswordSaving(true);
    try {
      await changeUserPassword(user, parsed.data);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess("Tu contraseña se actualizó correctamente.");
    } catch (error) {
      setPasswordError(getFirebaseAuthErrorMessage(error));
    } finally {
      setPasswordSaving(false);
    }
  }

  async function handleSendPasswordReset() {
    if (!operatorEmail) {
      setPasswordError("No se encontró un correo asociado a esta cuenta.");
      return;
    }

    setPasswordError(null);
    setPasswordSuccess(null);
    setResetSending(true);
    try {
      await sendResetPassword(operatorEmail);
      setPasswordSuccess(
        `Enviamos un enlace para crear o restablecer contraseña a ${operatorEmail}.`,
      );
    } catch (error) {
      setPasswordError(getFirebaseAuthErrorMessage(error));
    } finally {
      setResetSending(false);
    }
  }

  async function handleLogout() {
    setSigningOut(true);
    try {
      await signOut();
      router.replace("/");
    } finally {
      setSigningOut(false);
    }
  }

  const normalizedZoneInput = normalizeCuscoZone(zoneInput);
  const availableZones = (CUSCO_DISTRICTS as readonly string[]).includes(normalizedZoneInput)
    ? [...CUSCO_DISTRICTS]
    : getZoneSelectOptions(normalizedZoneInput);

  return (
    <div className="min-h-screen w-full bg-background flex flex-col max-w-md mx-auto">
      <header className="sticky top-0 z-20 bg-surface border-b border-border px-lg pt-xl pb-lg flex items-center justify-between gap-md">
        <div className="flex flex-col">
          <h1 className="font-headline text-headline-lg text-on-surface">
            {getCrewNameById(crewId)}
          </h1>
          <span className="font-body text-body-md text-on-surface-variant">
            {profile?.zone ? displayZone : crewMeta.zone}
          </span>
        </div>
        <span
          className={`inline-flex items-center gap-xs ${crewMeta.statusContainer} rounded-full px-md py-xs shrink-0`}
        >
          <span className={`w-2 h-2 rounded-full ${crewMeta.statusDot}`} aria-hidden="true" />
          <span className="font-label text-label-sm">{crewMeta.status}</span>
        </span>
      </header>

      <main className="flex-1 px-lg py-xl pb-24 flex flex-col gap-xl">
        <section className="grid grid-cols-3 gap-sm">
          <div className="bg-surface border border-border rounded-md p-md flex flex-col gap-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Asignados</span>
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {assignedCount}
            </span>
          </div>
          <div className="bg-accent-container border border-border rounded-md p-md flex flex-col gap-xs">
            <span className="font-label text-label-sm text-on-accent-container">En proceso</span>
            <span className="font-headline text-headline-md text-on-accent-container tabular-nums">
              {inProgressCount}
            </span>
          </div>
          <div className="bg-success-container border border-border rounded-md p-md flex flex-col gap-xs">
            <span className="font-label text-label-sm text-on-success-container">Resueltos</span>
            <span className="font-headline text-headline-md text-on-success-container tabular-nums">
              {resolvedCount}
            </span>
          </div>
        </section>

        <section className="bg-surface border border-border rounded-md p-lg shadow-sm flex flex-col gap-md">
          <h2 className="font-title text-title-md text-on-surface">Operador en sesión</h2>
          <div className="flex items-center gap-md p-sm rounded-sm bg-surface-subtle">
            <span className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="font-label text-label-md">{operatorInitials}</span>
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-md text-on-surface truncate">
                {operatorName}
              </span>
              <span className="font-body text-body-md text-on-surface-variant truncate">
                {operatorEmail} · {getRoleLabel(profile?.role ?? "crew")}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant truncate">
                Distrito: {displayZone}
              </span>
              {profile?.phone && (
                <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                  {profile.phone}
                </span>
              )}
            </div>
          </div>
        </section>

        <section className="bg-surface border border-border rounded-md shadow-sm divide-y divide-border overflow-hidden">
          <div>
            <button
              type="button"
              aria-expanded={activePanel === "edit"}
              onClick={() => togglePanel("edit")}
              className="w-full px-lg py-lg flex items-center justify-between gap-md hover:bg-surface-subtle focus-visible:outline-none focus-visible:bg-surface-subtle transition-colors duration-state-change text-left"
            >
              <span className="flex items-center gap-md">
                <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
                  person
                </span>
                <span className="font-body text-body-lg text-on-surface">
                  Editar datos personales
                </span>
              </span>
              <span
                className="material-symbols-outlined text-xl text-on-surface-variant"
                aria-hidden="true"
              >
                {activePanel === "edit" ? "expand_less" : "chevron_right"}
              </span>
            </button>

            {activePanel === "edit" && (
              <form
                onSubmit={handleSaveProfile}
                className="px-lg pb-lg pt-sm bg-surface-subtle border-t border-border flex flex-col gap-md"
              >
                {profileError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-error bg-error-container px-md py-sm font-body text-body-sm text-on-error-container"
                  >
                    {profileError}
                  </p>
                )}
                {profileSuccess && (
                  <p
                    role="status"
                    className="rounded-lg border border-primary bg-primary-container px-md py-sm font-body text-body-sm text-on-primary-container"
                  >
                    {profileSuccess}
                  </p>
                )}

                <div className="flex flex-col gap-xs">
                  <label
                    htmlFor="crew-profile-name"
                    className="font-label text-label-md text-on-surface"
                  >
                    Nombre completo
                  </label>
                  <input
                    id="crew-profile-name"
                    type="text"
                    required
                    minLength={3}
                    maxLength={120}
                    value={nameInput}
                    onChange={(event) => setNameInput(event.target.value)}
                    placeholder="Ej. Luis Huamán"
                    className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-lg px-md py-sm font-body text-body-md focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label
                    htmlFor="crew-profile-phone"
                    className="font-label text-label-md text-on-surface"
                  >
                    Teléfono de contacto (opcional)
                  </label>
                  <input
                    id="crew-profile-phone"
                    type="tel"
                    maxLength={20}
                    value={phoneInput}
                    onChange={(event) => setPhoneInput(event.target.value)}
                    placeholder="Ej. 987 654 321"
                    className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-lg px-md py-sm font-body text-body-md focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label
                    htmlFor="crew-profile-zone"
                    className="font-label text-label-md text-on-surface"
                  >
                    Distrito / Zona operativa
                  </label>
                  <select
                    id="crew-profile-zone"
                    value={normalizedZoneInput}
                    onChange={(event) => setZoneInput(event.target.value)}
                    className="w-full bg-surface text-on-surface border border-border rounded-lg px-md py-sm font-body text-body-md focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  >
                    {availableZones.map((zone) => (
                      <option key={zone} value={zone}>
                        {zone}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-end gap-sm pt-xs">
                  <button
                    type="button"
                    onClick={() => setActivePanel(null)}
                    className="rounded-lg border border-border bg-surface px-md py-sm font-label text-label-md text-on-surface hover:bg-surface-subtle transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="rounded-lg bg-primary text-on-primary px-lg py-sm font-label text-label-md hover:bg-primary-hover disabled:opacity-60 transition-colors"
                  >
                    {profileSaving ? "Guardando…" : "Guardar cambios"}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div>
            <button
              type="button"
              aria-expanded={activePanel === "password"}
              onClick={() => togglePanel("password")}
              className="w-full px-lg py-lg flex items-center justify-between gap-md hover:bg-surface-subtle focus-visible:outline-none focus-visible:bg-surface-subtle transition-colors duration-state-change text-left"
            >
              <span className="flex items-center gap-md">
                <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
                  lock
                </span>
                <span className="font-body text-body-lg text-on-surface">Cambiar contraseña</span>
              </span>
              <span
                className="material-symbols-outlined text-xl text-on-surface-variant"
                aria-hidden="true"
              >
                {activePanel === "password" ? "expand_less" : "chevron_right"}
              </span>
            </button>

            {activePanel === "password" && (
              <div className="px-lg pb-lg pt-sm bg-surface-subtle border-t border-border flex flex-col gap-md">
                {passwordError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-error bg-error-container px-md py-sm font-body text-body-sm text-on-error-container"
                  >
                    {passwordError}
                  </p>
                )}
                {passwordSuccess && (
                  <p
                    role="status"
                    className="rounded-lg border border-primary bg-primary-container px-md py-sm font-body text-body-sm text-on-primary-container"
                  >
                    {passwordSuccess}
                  </p>
                )}

                {hasPasswordProvider ? (
                  <form onSubmit={handleChangePassword} className="flex flex-col gap-md">
                    <PasswordInput
                      id="crew-current-password"
                      label="Contraseña actual"
                      placeholder="Ingresa tu contraseña actual"
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={setCurrentPassword}
                      required
                    />

                    <PasswordInput
                      id="crew-new-password"
                      label="Nueva contraseña"
                      placeholder="Mínimo 8 caracteres"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={setNewPassword}
                      required
                      minLength={8}
                    />

                    <PasswordInput
                      id="crew-confirm-password"
                      label="Confirmar nueva contraseña"
                      placeholder="Repite la nueva contraseña"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      required
                      minLength={8}
                    />

                    <div className="flex items-center justify-end gap-sm pt-xs">
                      <button
                        type="button"
                        onClick={() => setActivePanel(null)}
                        className="rounded-lg border border-border bg-surface px-md py-sm font-label text-label-md text-on-surface hover:bg-surface-subtle transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={passwordSaving}
                        className="rounded-lg bg-primary text-on-primary px-lg py-sm font-label text-label-md hover:bg-primary-hover disabled:opacity-60 transition-colors"
                      >
                        {passwordSaving ? "Actualizando…" : "Actualizar contraseña"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-col gap-md">
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Esta cuenta no tiene una contraseña local configurada. Puedes enviarte un
                      enlace de configuración a{" "}
                      <span className="font-label text-on-surface">{operatorEmail}</span>.
                    </p>
                    <div className="flex items-center justify-end gap-sm">
                      <button
                        type="button"
                        onClick={() => setActivePanel(null)}
                        className="rounded-lg border border-border bg-surface px-md py-sm font-label text-label-md text-on-surface hover:bg-surface-subtle transition-colors"
                      >
                        Cerrar
                      </button>
                      <button
                        type="button"
                        disabled={resetSending}
                        onClick={handleSendPasswordReset}
                        className="rounded-lg bg-primary text-on-primary px-lg py-sm font-label text-label-md hover:bg-primary-hover disabled:opacity-60 transition-colors"
                      >
                        {resetSending ? "Enviando…" : "Enviar enlace por correo"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="flex flex-col gap-sm">
          <Link
            href="/cuadrilla/asignaciones"
            className="w-full inline-flex items-center justify-center bg-primary text-on-primary rounded-xl px-xl py-md font-label text-label-lg"
          >
            Ir a mis asignaciones
          </Link>
          <button
            type="button"
            disabled={signingOut}
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-sm bg-surface text-on-error-container border border-error rounded-xl px-xl py-md font-label text-label-md hover:bg-error-container disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-xl text-error" aria-hidden="true">
              logout
            </span>
            <span>{signingOut ? "Cerrando sesión…" : "Cerrar sesión"}</span>
          </button>
        </section>
      </main>

      <MobileBottomNav items={crewNavItems("perfil")} ariaLabel="Navegación de cuadrilla" />
    </div>
  );
}

export default function CuadrillaPerfilPage() {
  return (
    <RequireAuth allowedRoles={["crew", "admin"]} loginHref="/">
      <CuadrillaPerfilContent />
    </RequireAuth>
  );
}
