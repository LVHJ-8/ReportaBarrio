"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { citizenNavItems, MobileBottomNav } from "@/components/MobileBottomNav";
import { PasswordInput } from "@/components/PasswordInput";
import { RequireAuth } from "@/components/RequireAuth";
import {
  ChangePasswordInputSchema,
  getRoleLabel,
  UpdateProfileInputSchema,
} from "@/domain/report";
import {
  changeUserPassword,
  getFirebaseAuthErrorMessage,
  sendResetPassword,
  updateUserProfileData,
} from "@/lib/firebase/auth";

type ActivePanel = "edit" | "password" | "help" | "terms" | null;

const ZONE_OPTIONS = ["Lince", "Lince Norte", "Lince Sur", "Cercado", "Magdalena"];

function PerfilContent() {
  const router = useRouter();
  const { profile, user, refreshProfile, signOut } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);

  const displayName = profile?.name ?? user?.displayName ?? "Vecino";
  const displayEmail = profile?.email ?? user?.email ?? "";
  const displayPhone = profile?.phone ?? "";
  const displayZone = profile?.zone ?? "Lince";
  const roleLabel = getRoleLabel(profile?.role ?? "citizen");
  const hasPasswordProvider = Boolean(
    user?.providerData.some((provider) => provider.providerId === "password"),
  );

  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "RB";

  // Edit profile form state
  const [nameInput, setNameInput] = useState(displayName);
  const [phoneInput, setPhoneInput] = useState(displayPhone);
  const [zoneInput, setZoneInput] = useState(displayZone);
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
    setNameInput(profile?.name ?? user?.displayName ?? "Vecino");
    setPhoneInput(profile?.phone ?? "");
    setZoneInput(profile?.zone ?? "Lince");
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
      zone: zoneInput,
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
    if (!displayEmail) {
      setPasswordError("No se encontró un correo asociado a esta cuenta.");
      return;
    }

    setPasswordError(null);
    setPasswordSuccess(null);
    setResetSending(true);
    try {
      await sendResetPassword(displayEmail);
      setPasswordSuccess(`Enviamos un enlace para crear o restablecer contraseña a ${displayEmail}.`);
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

  const availableZones = ZONE_OPTIONS.includes(zoneInput)
    ? ZONE_OPTIONS
    : [zoneInput, ...ZONE_OPTIONS];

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
          <div className="flex items-center gap-md flex-wrap justify-center">
            {profile?.zone && (
              <p className="font-label text-label-sm text-on-surface-variant">
                Zona: {profile.zone}
              </p>
            )}
            {displayPhone && (
              <p className="font-label text-label-sm text-on-surface-variant">
                Tel: {displayPhone}
              </p>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 px-lg py-xl flex flex-col gap-xl">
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
                  <label htmlFor="profile-name" className="font-label text-label-md text-on-surface">
                    Nombre completo
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={nameInput}
                    onChange={(event) => setNameInput(event.target.value)}
                    placeholder="Ej. Ana Torres"
                    className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-lg px-md py-sm font-body text-body-md focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label htmlFor="profile-phone" className="font-label text-label-md text-on-surface">
                    Teléfono de contacto (opcional)
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    maxLength={30}
                    value={phoneInput}
                    onChange={(event) => setPhoneInput(event.target.value)}
                    placeholder="Ej. 987 654 321"
                    className="w-full bg-surface text-on-surface placeholder:text-on-surface-variant border border-border rounded-lg px-md py-sm font-body text-body-md focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label htmlFor="profile-zone" className="font-label text-label-md text-on-surface">
                    Zona o sector
                  </label>
                  <select
                    id="profile-zone"
                    value={zoneInput}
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
                      id="current-password"
                      label="Contraseña actual"
                      placeholder="Ingresa tu contraseña actual"
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={setCurrentPassword}
                      required
                    />

                    <PasswordInput
                      id="new-password"
                      label="Nueva contraseña"
                      placeholder="Mínimo 8 caracteres"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={setNewPassword}
                      required
                      minLength={8}
                    />

                    <PasswordInput
                      id="confirm-password"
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
                      Iniciaste sesión con Google. Si también deseas acceder con correo y contraseña,
                      puedes enviarte un enlace de configuración a{" "}
                      <span className="font-label text-on-surface">{displayEmail}</span>.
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

          <div>
            <button
              type="button"
              aria-expanded={activePanel === "help"}
              onClick={() => togglePanel("help")}
              className="w-full px-lg py-lg flex items-center justify-between gap-md hover:bg-surface-subtle focus-visible:outline-none focus-visible:bg-surface-subtle transition-colors duration-state-change text-left"
            >
              <span className="flex items-center gap-md">
                <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
                  help
                </span>
                <span className="font-body text-body-lg text-on-surface">Ayuda y soporte</span>
              </span>
              <span
                className="material-symbols-outlined text-xl text-on-surface-variant"
                aria-hidden="true"
              >
                {activePanel === "help" ? "expand_less" : "chevron_right"}
              </span>
            </button>

            {activePanel === "help" && (
              <div className="px-lg pb-lg pt-sm bg-surface-subtle border-t border-border flex flex-col gap-xs">
                <p className="font-label text-label-md text-on-surface">
                  Atención vecinal municipal
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Si un reporte requiere atención urgente o tienes problemas con tu cuenta, escribe a{" "}
                  <span className="font-label text-on-surface">soporte@reportabarrio.gob.pe</span> o
                  consulta el estado en la pestaña Mis reportes.
                </p>
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              aria-expanded={activePanel === "terms"}
              onClick={() => togglePanel("terms")}
              className="w-full px-lg py-lg flex items-center justify-between gap-md hover:bg-surface-subtle focus-visible:outline-none focus-visible:bg-surface-subtle transition-colors duration-state-change text-left"
            >
              <span className="flex items-center gap-md">
                <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
                  shield
                </span>
                <span className="font-body text-body-lg text-on-surface">
                  Términos y privacidad
                </span>
              </span>
              <span
                className="material-symbols-outlined text-xl text-on-surface-variant"
                aria-hidden="true"
              >
                {activePanel === "terms" ? "expand_less" : "chevron_right"}
              </span>
            </button>

            {activePanel === "terms" && (
              <div className="px-lg pb-lg pt-sm bg-surface-subtle border-t border-border flex flex-col gap-xs">
                <p className="font-label text-label-md text-on-surface">
                  Uso responsable y privacidad
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Tus datos de contacto y ubicación se utilizan únicamente para gestionar el
                  seguimiento municipal de incidencias y enviarte avisos sobre tus reportes.
                </p>
              </div>
            )}
          </div>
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
