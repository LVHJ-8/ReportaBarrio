"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { AdminSidebar, AdminTopBar } from "@/components/AdminShell";
import { PasswordInput } from "@/components/PasswordInput";
import { RequireAuth } from "@/components/RequireAuth";
import { StatusChip } from "@/components/StatusChip";
import {
  CREW_OPTIONS,
  CUSCO_DISTRICTS,
  DEFAULT_CUSCO_DISTRICT,
  getZoneFilterOptions,
  getZoneSelectOptions,
  type ReportRecord,
  type UserProfile,
} from "@/domain/report";
import {
  createCrewAccountByAdmin,
  getFirebaseAuthErrorMessage,
  subscribeCrewAccounts,
  updateUserZoneByAdmin,
} from "@/lib/firebase/auth";
import { subscribeAllReports } from "@/lib/firebase/reportsRepository";
import { CREWS_DATA } from "@/lib/mockData";

function AdminCuadrillasContent() {
  const [selectedCrewKey, setSelectedCrewKey] = useState<string>(CREWS_DATA[0].key);
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [crewAccounts, setCrewAccounts] = useState<UserProfile[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newCrewId, setNewCrewId] = useState<string>(CREW_OPTIONS[0].id);
  const [newZone, setNewZone] = useState<string>(DEFAULT_CUSCO_DISTRICT);
  const [zoneFilter, setZoneFilter] = useState<string>("Todas las zonas");
  const [updatingMemberUid, setUpdatingMemberUid] = useState<string | null>(null);
  const [memberZoneMessage, setMemberZoneMessage] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);

  useEffect(() => {
    const unsubReports = subscribeAllReports((items) => {
      setReports(items);
    });
    const unsubAccounts = subscribeCrewAccounts((accounts) => {
      setCrewAccounts(accounts);
    });
    return () => {
      unsubReports();
      unsubAccounts();
    };
  }, []);

  const zoneOptions = useMemo(() => getZoneFilterOptions(reports), [reports]);

  const enrichedCrews = useMemo(() => {
    return CREWS_DATA.map((crew) => {
      const crewReports = reports.filter((r) => {
        const matchCrew = r.assignedCrewId === crew.key || r.crewName === crew.name;
        const matchZone = zoneFilter === "Todas las zonas" || r.location.zone === zoneFilter;
        return matchCrew && matchZone;
      });
      const assignedCount = crewReports.filter((r) => r.status !== "Resuelto").length;
      const inProgressCount = crewReports.filter((r) => r.status === "En proceso").length;
      const resolvedCount = crewReports.filter((r) => r.status === "Resuelto").length;
      const firebaseAccounts = crewAccounts.filter((acc) => acc.crewId === crew.key);

      return {
        ...crew,
        liveAssignedCount: assignedCount,
        liveInProgressCount: inProgressCount,
        liveResolvedCount: resolvedCount,
        liveAssignments: crewReports.slice(0, 6),
        firebaseAccounts,
      };
    });
  }, [crewAccounts, reports, zoneFilter]);

  const selectedCrew =
    enrichedCrews.find((c) => c.key === selectedCrewKey) ?? enrichedCrews[0];

  const totalAssigned = enrichedCrews.reduce((acc, c) => acc + c.liveAssignedCount, 0);

  async function handleCreateCrewAccount(e: FormEvent) {
    e.preventDefault();
    setCreateError(null);
    setCreateSuccess(null);

    if (newName.trim().length < 3) {
      setCreateError("Ingresa el nombre del integrante o responsable (mínimo 3 caracteres).");
      return;
    }

    if (newPassword.length < 8) {
      setCreateError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    setCreating(true);
    try {
      const created = await createCrewAccountByAdmin({
        name: newName,
        email: newEmail,
        password: newPassword,
        crewId: newCrewId,
        phone: newPhone,
        zone: newZone,
      });

      setCreateSuccess(
        `Cuenta de cuadrilla creada: ${created.email} (rol: cuadrilla, equipo: ${created.crewId}, distrito: ${created.zone}).`
      );
      setNewName("");
      setNewEmail("");
      setNewPhone("");
      setNewPassword("");
      setSelectedCrewKey(newCrewId);
    } catch (error) {
      setCreateError(getFirebaseAuthErrorMessage(error));
    } finally {
      setCreating(false);
    }
  }

  async function handleMemberZoneChange(uid: string, zone: string) {
    setUpdatingMemberUid(uid);
    setMemberZoneMessage(null);
    try {
      await updateUserZoneByAdmin(uid, zone);
      setMemberZoneMessage(`Zona actualizada a ${zone}.`);
    } catch (error) {
      setMemberZoneMessage(
        error instanceof Error ? error.message : "No se pudo actualizar la zona del integrante."
      );
    } finally {
      setUpdatingMemberUid(null);
    }
  }

  return (
    <div className="min-h-screen w-full flex bg-background">
      <AdminSidebar active="cuadrillas" />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopBar title="Cuadrillas" />

        <div className="flex-1 flex min-w-0">
          <main className="flex-1 min-w-0 p-2xl flex flex-col gap-xl">
            <div className="flex flex-wrap items-center justify-between gap-lg">
              <p className="font-body text-body-md text-on-surface-variant">
                {enrichedCrews.length} cuadrillas activas · {totalAssigned} reportes asignados en turno
              </p>

              <div className="flex flex-wrap items-center gap-sm">
                <select
                  aria-label="Filtrar asignaciones de cuadrilla por distrito"
                  value={zoneFilter}
                  onChange={(e) => setZoneFilter(e.target.value)}
                  className="bg-surface border border-border rounded-md px-md py-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option>Todas las zonas</option>
                  {zoneOptions.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm((prev) => !prev);
                    setCreateError(null);
                    setCreateSuccess(null);
                  }}
                  className="inline-flex items-center justify-center gap-xs bg-primary text-on-primary rounded-xl px-lg py-sm shadow-sm hover:opacity-95 transition-opacity duration-state-change shrink-0"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    person_add
                  </span>
                  <span className="font-label text-label-lg">
                    {showCreateForm ? "Cerrar formulario" : "+ Crear cuenta cuadrilla"}
                  </span>
                </button>

                <Link
                  href="/cuadrilla/asignaciones"
                  className="inline-flex items-center justify-center gap-xs bg-surface text-primary border border-border-strong rounded-xl px-lg py-sm hover:bg-primary-container transition-colors duration-state-change shrink-0"
                >
                  <span className="font-label text-label-md">Vista de cuadrilla</span>
                </Link>
              </div>
            </div>

            {showCreateForm && (
              <section
                aria-label="Crear cuenta de cuadrilla"
                className="bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-lg"
              >
                <div className="flex flex-col gap-xs">
                  <h2 className="font-title text-title-lg text-on-surface">
                    Nueva cuenta con rol Cuadrilla
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Se crea mediante instancia secundaria de Firebase Auth sin cerrar tu sesión de
                    administrador.
                  </p>
                </div>

                {createError && (
                  <div
                    role="alert"
                    className="bg-error-container text-on-error-container border border-error/30 rounded-md px-lg py-md font-body text-body-md"
                  >
                    {createError}
                  </div>
                )}

                {createSuccess && (
                  <div
                    role="status"
                    className="bg-success-container text-on-success-container border border-success/30 rounded-md px-lg py-md font-body text-body-md"
                  >
                    {createSuccess}
                  </div>
                )}

                <form
                  className="grid grid-cols-1 md:grid-cols-2 gap-lg"
                  onSubmit={handleCreateCrewAccount}
                >
                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Nombre completo
                    </span>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Luis Huamán"
                      className="w-full bg-surface text-on-surface border border-border rounded-md px-md py-sm font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Correo operativo
                    </span>
                    <input
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="cuadrilla.norte@municipalidad.gob.pe"
                      className="w-full bg-surface text-on-surface border border-border rounded-md px-md py-sm font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Cuadrilla asignada
                    </span>
                    <select
                      value={newCrewId}
                      onChange={(e) => setNewCrewId(e.target.value)}
                      className="w-full bg-surface text-on-surface border border-border rounded-md px-md py-sm font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      {CREW_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Distrito / Zona asignada
                    </span>
                    <select
                      aria-label="Distrito de la nueva cuenta de cuadrilla"
                      value={newZone}
                      onChange={(e) => setNewZone(e.target.value)}
                      className="w-full bg-surface text-on-surface border border-border rounded-md px-md py-sm font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      {CUSCO_DISTRICTS.map((district) => (
                        <option key={district} value={district}>
                          {district}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Teléfono (opcional)
                    </span>
                    <input
                      type="tel"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="987 654 321"
                      className="w-full bg-surface text-on-surface border border-border rounded-md px-md py-sm font-body text-body-md tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>

                  <div className="md:col-span-2">
                    <PasswordInput
                      id="new-crew-password"
                      label="Contraseña inicial (mín. 8 caracteres)"
                      placeholder="••••••••"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={setNewPassword}
                      required
                      minLength={8}
                    />
                  </div>

                  <div className="md:col-span-2 flex justify-end gap-md">
                    <button
                      type="submit"
                      disabled={creating}
                      className="inline-flex items-center justify-center gap-xs bg-primary text-on-primary rounded-xl px-xl py-md shadow-sm hover:opacity-95 disabled:opacity-60"
                    >
                      <span className="font-label text-label-lg">
                        {creating ? "Creando cuenta…" : "Guardar cuenta de cuadrilla"}
                      </span>
                    </button>
                  </div>
                </form>
              </section>
            )}

            <section
              aria-label="Listado de cuadrillas"
              className="grid grid-cols-1 2xl:grid-cols-2 gap-lg items-stretch"
            >
              {enrichedCrews.map((crew) => {
                const isSelected = crew.key === selectedCrew.key;
                return (
                  <button
                    key={crew.key}
                    type="button"
                    onClick={() => setSelectedCrewKey(crew.key)}
                    className={`text-left h-full bg-surface rounded-md p-xl flex flex-col justify-between gap-lg transition-colors duration-state-change ${
                      isSelected
                        ? "border-2 border-primary shadow-md"
                        : "border border-border shadow-sm hover:border-border-strong"
                    }`}
                  >
                    <div className="flex flex-col gap-md">
                      <div className="flex items-start justify-between gap-md">
                        <div className="flex flex-col gap-xs min-w-0">
                          <h2 className="font-title text-title-lg text-on-surface">{crew.name}</h2>
                          <div className="flex items-center gap-xs text-on-surface-variant">
                            <span
                              className="material-symbols-outlined text-base shrink-0"
                              aria-hidden="true"
                            >
                              location_on
                            </span>
                            <span className="font-body text-body-md">{crew.zone}</span>
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center gap-xs ${crew.statusContainer} rounded-full px-sm py-xs shrink-0`}
                        >
                          <span className={`w-2 h-2 rounded-full ${crew.statusDot}`} />
                          <span className="font-label text-label-sm">{crew.status}</span>
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-md">
                        <div className="flex items-center gap-xs">
                          {crew.firebaseAccounts.map((acc) => {
                            const initials =
                              acc.name
                                .split(" ")
                                .filter(Boolean)
                                .slice(0, 2)
                                .map((part) => part[0]?.toUpperCase() ?? "")
                                .join("") || "CU";
                            return (
                              <span
                                key={acc.uid}
                                className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center"
                              >
                                <span className="font-label text-label-sm">{initials}</span>
                              </span>
                            );
                          })}
                        </div>
                        <span className="font-body text-body-md text-on-surface-variant">
                          {crew.firebaseAccounts.length === 1
                            ? "1 integrante registrado"
                            : crew.firebaseAccounts.length > 1
                              ? `${crew.firebaseAccounts.length} integrantes registrados`
                              : "Sin integrantes registrados"}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-sm pt-md border-t border-border">
                      <div className="bg-surface-subtle rounded-sm p-sm flex flex-col gap-xs">
                        <span className="font-label text-label-sm text-on-surface">Asignados</span>
                        <span className="font-title text-title-lg text-on-surface tabular-nums">
                          {crew.liveAssignedCount}
                        </span>
                      </div>
                      <div className="bg-accent-container rounded-sm p-sm flex flex-col gap-xs">
                        <span className="font-label text-label-sm text-on-accent-container">
                          En proceso
                        </span>
                        <span className="font-title text-title-lg text-on-accent-container tabular-nums">
                          {crew.liveInProgressCount}
                        </span>
                      </div>
                      <div className="bg-success-container rounded-sm p-sm flex flex-col gap-xs">
                        <span className="font-label text-label-sm text-on-success-container">
                          Resueltos
                        </span>
                        <span className="font-title text-title-lg text-on-success-container tabular-nums">
                          {crew.liveResolvedCount}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </section>
          </main>

          <aside
            aria-label="Detalle de cuadrilla seleccionada"
            className="w-96 shrink-0 bg-surface border-l border-border p-xl flex flex-col gap-xl"
          >
            <div className="flex flex-col gap-xs pb-lg border-b border-border">
              <div className="flex items-center justify-between gap-md">
                <h2 className="font-headline text-headline-md text-on-surface">
                  {selectedCrew.name}
                </h2>
                <span
                  className={`inline-flex items-center gap-xs ${selectedCrew.statusContainer} rounded-full px-sm py-xs shrink-0`}
                >
                  <span className={`w-2 h-2 rounded-full ${selectedCrew.statusDot}`} />
                  <span className="font-label text-label-sm">{selectedCrew.status}</span>
                </span>
              </div>
              <p className="font-body text-body-md text-on-surface-variant">{selectedCrew.zone}</p>
            </div>

            <section className="flex flex-col gap-md">
              <div className="flex items-center justify-between gap-sm">
                <h3 className="font-title text-title-md text-on-surface">
                  Integrantes ({selectedCrew.firebaseAccounts.length})
                </h3>
                {memberZoneMessage && (
                  <span className="font-label text-label-sm text-primary">
                    {memberZoneMessage}
                  </span>
                )}
              </div>

              {selectedCrew.firebaseAccounts.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-variant p-md rounded-sm bg-surface-subtle">
                  Sin cuentas registradas para esta cuadrilla. Usa «+ Crear cuenta cuadrilla» para
                  agregar un integrante real.
                </p>
              ) : (
                <ul className="flex flex-col gap-sm">
                  {selectedCrew.firebaseAccounts.map((acc) => {
                    const initials =
                      acc.name
                        .split(" ")
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0]?.toUpperCase() ?? "")
                        .join("") || "CU";
                    return (
                      <li
                        key={acc.uid}
                        className="flex flex-col gap-sm p-sm rounded-sm bg-surface-subtle"
                      >
                        <div className="flex items-center gap-md min-w-0">
                          <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                            <span className="font-label text-label-md">{initials}</span>
                          </span>
                          <div className="flex flex-col min-w-0">
                            <span className="font-label text-label-md text-on-surface truncate">
                              {acc.name}
                            </span>
                            <span className="font-body text-body-md text-on-surface-variant truncate">
                              {acc.email}
                            </span>
                            {acc.phone && (
                              <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                                {acc.phone}
                              </span>
                            )}
                          </div>
                        </div>

                        <label className="flex items-center justify-between gap-sm pt-xs border-t border-border/60">
                          <span className="font-label text-label-sm text-on-surface-variant shrink-0">
                            Distrito:
                          </span>
                          <select
                            aria-label={`Distrito asignado a ${acc.name}`}
                            disabled={updatingMemberUid === acc.uid}
                            value={acc.zone}
                            onChange={(e) => void handleMemberZoneChange(acc.uid, e.target.value)}
                            className="flex-1 bg-surface border border-border rounded-sm px-sm py-xs font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
                          >
                            {getZoneSelectOptions(acc.zone).map((district) => (
                              <option key={district} value={district}>
                                {district}
                              </option>
                            ))}
                          </select>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="flex flex-col gap-md flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-title text-title-md text-on-surface">
                  Asignaciones actuales ({selectedCrew.liveAssignments.length})
                </h3>
                <Link href="/admin/reportes" className="text-primary hover:underline">
                  <span className="font-label text-label-md">Ver todas</span>
                </Link>
              </div>

              {selectedCrew.liveAssignments.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-variant">
                  Sin reportes asignados en Firestore todavía.
                </p>
              ) : (
                <div className="flex flex-col gap-sm">
                  {selectedCrew.liveAssignments.map((item) => (
                    <Link
                      key={item.id}
                      href={`/admin/reportes/${item.id}`}
                      className="p-md rounded-md border border-border hover:bg-surface-subtle flex flex-col gap-xs transition-colors duration-state-change"
                    >
                      <div className="flex items-center justify-between gap-sm">
                        <span className="font-mono text-mono-sm text-on-surface-variant">
                          {item.code}
                        </span>
                        <StatusChip status={item.status} padding="sm" />
                      </div>
                      <span className="font-label text-label-md text-on-surface">{item.title}</span>
                      <span className="font-body text-body-md text-on-surface-variant">
                        {item.location.address} · {item.location.zone}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function AdminCuadrillasPage() {
  return (
    <RequireAuth allowedRoles={["admin"]} loginHref="/admin/acceso">
      <AdminCuadrillasContent />
    </RequireAuth>
  );
}
