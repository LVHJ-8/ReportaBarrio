"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { AdminSidebar, AdminTopBar } from "@/components/AdminShell";
import { useAuth } from "@/components/AuthProvider";
import { PasswordInput } from "@/components/PasswordInput";
import { RequireAuth } from "@/components/RequireAuth";
import { StatusChip } from "@/components/StatusChip";
import {
  CREW_OPTIONS,
  CUSCO_DISTRICTS,
  DEFAULT_CUSCO_DISTRICT,
  getAssignableReportsForCrew,
  getCrewNameById,
  getCrewPrimaryDistricts,
  getMemberCandidatesForCrew,
  getZoneFilterOptions,
  getZoneSelectOptions,
  normalizeCuscoZone,
  type ReportRecord,
  type UserProfile,
} from "@/domain/report";
import {
  assignUserToCrewByAdmin,
  createCrewAccountByAdmin,
  getFirebaseAuthErrorMessage,
  promoteCitizenToCrewByAdmin,
  subscribeCitizenAccounts,
  subscribeCrewAccounts,
  updateUserZoneByAdmin,
} from "@/lib/firebase/auth";
import { assignReportCrewByAdmin, subscribeAllReports } from "@/lib/firebase/reportsRepository";
import { CREWS_DATA } from "@/lib/mockData";

function AdminCuadrillasContent() {
  const { profile, user } = useAuth();
  const [selectedCrewKey, setSelectedCrewKey] = useState<string>(CREWS_DATA[0].key);
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [crewAccounts, setCrewAccounts] = useState<UserProfile[]>([]);
  const [citizenAccounts, setCitizenAccounts] = useState<UserProfile[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showPromoteForm, setShowPromoteForm] = useState(false);

  // Create crew account state
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newCrewId, setNewCrewId] = useState<string>(CREW_OPTIONS[0].id);
  const [newZone, setNewZone] = useState<string>(DEFAULT_CUSCO_DISTRICT);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);

  // Promote citizen -> crew state
  const [citizenSearch, setCitizenSearch] = useState("");
  const [selectedCitizenUid, setSelectedCitizenUid] = useState("");
  const [promoteCrewId, setPromoteCrewId] = useState<string>(CREW_OPTIONS[0].id);
  const [promoteZone, setPromoteZone] = useState<string>(DEFAULT_CUSCO_DISTRICT);
  const [promoting, setPromoting] = useState(false);
  const [promoteError, setPromoteError] = useState<string | null>(null);
  const [promoteSuccess, setPromoteSuccess] = useState<string | null>(null);

  // Filters, member management, and report assignment state
  const [zoneFilter, setZoneFilter] = useState<string>("Todas las zonas");
  const [updatingMemberUid, setUpdatingMemberUid] = useState<string | null>(null);
  const [memberZoneMessage, setMemberZoneMessage] = useState<string | null>(null);
  const [memberActionError, setMemberActionError] = useState<string | null>(null);
  const [memberCandidateSearch, setMemberCandidateSearch] = useState("");
  const [selectedCandidateUid, setSelectedCandidateUid] = useState("");
  const [candidateZone, setCandidateZone] = useState<string>(DEFAULT_CUSCO_DISTRICT);
  const [assigningMember, setAssigningMember] = useState(false);
  const [assignSearch, setAssignSearch] = useState("");
  const [actingReportId, setActingReportId] = useState<string | null>(null);
  const [assignmentFeedback, setAssignmentFeedback] = useState<string | null>(null);
  const [assignmentError, setAssignmentError] = useState<string | null>(null);

  const actorName = profile?.name ?? user?.displayName ?? "Administrador";

  useEffect(() => {
    const unsubReports = subscribeAllReports((items) => {
      setReports(items);
    });
    const unsubCrewAccounts = subscribeCrewAccounts((accounts) => {
      setCrewAccounts(accounts);
    });
    const unsubCitizenAccounts = subscribeCitizenAccounts((accounts) => {
      setCitizenAccounts(accounts);
    });
    return () => {
      unsubReports();
      unsubCrewAccounts();
      unsubCitizenAccounts();
    };
  }, []);

  const zoneOptions = useMemo(() => getZoneFilterOptions(reports), [reports]);

  const enrichedCrews = useMemo(() => {
    return CREWS_DATA.map((crew) => {
      const crewReports = reports.filter((r) => {
        const matchCrew = r.assignedCrewId === crew.key || r.crewName === crew.name;
        const normalizedZone = normalizeCuscoZone(r.location.zone);
        const matchZone = zoneFilter === "Todas las zonas" || normalizedZone === zoneFilter;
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
        liveAssignments: crewReports,
        firebaseAccounts,
      };
    });
  }, [crewAccounts, reports, zoneFilter]);

  const selectedCrew =
    enrichedCrews.find((c) => c.key === selectedCrewKey) ?? enrichedCrews[0];

  const totalAssigned = enrichedCrews.reduce((acc, c) => acc + c.liveAssignedCount, 0);

  const selectedCrewPrimaryDistricts = useMemo(
    () =>
      getCrewPrimaryDistricts(
        selectedCrew.key,
        selectedCrew.firebaseAccounts.map((acc) => acc.zone)
      ),
    [selectedCrew.firebaseAccounts, selectedCrew.key]
  );

  const availableReportsForCrew = useMemo(
    () =>
      getAssignableReportsForCrew(
        reports,
        selectedCrew.key,
        selectedCrew.firebaseAccounts.map((acc) => acc.zone),
        assignSearch
      ),
    [assignSearch, reports, selectedCrew.firebaseAccounts, selectedCrew.key]
  );

  const filteredCitizens = useMemo(() => {
    const q = citizenSearch.trim().toLowerCase();
    if (!q) return citizenAccounts;
    return citizenAccounts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        normalizeCuscoZone(c.zone).toLowerCase().includes(q)
    );
  }, [citizenAccounts, citizenSearch]);

  const memberCandidates = useMemo(
    () =>
      getMemberCandidatesForCrew(
        crewAccounts,
        citizenAccounts,
        selectedCrew.key,
        selectedCrew.firebaseAccounts.map((acc) => acc.zone),
        memberCandidateSearch
      ),
    [citizenAccounts, crewAccounts, memberCandidateSearch, selectedCrew.firebaseAccounts, selectedCrew.key]
  );

  useEffect(() => {
    if (memberCandidates.length === 0) {
      setSelectedCandidateUid("");
      return;
    }
    const stillVisible = memberCandidates.some((c) => c.user.uid === selectedCandidateUid);
    if (!stillVisible) {
      const first = memberCandidates[0].user;
      setSelectedCandidateUid(first.uid);
      setCandidateZone(normalizeCuscoZone(first.zone));
    }
  }, [memberCandidates, selectedCandidateUid]);

  useEffect(() => {
    if (filteredCitizens.length === 0) {
      setSelectedCitizenUid("");
      return;
    }
    const stillVisible = filteredCitizens.some((c) => c.uid === selectedCitizenUid);
    if (!stillVisible) {
      const first = filteredCitizens[0];
      setSelectedCitizenUid(first.uid);
      setPromoteZone(normalizeCuscoZone(first.zone));
    }
  }, [filteredCitizens, selectedCitizenUid]);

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
        zone: normalizeCuscoZone(newZone),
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

  async function handlePromoteCitizen(e: FormEvent) {
    e.preventDefault();
    setPromoteError(null);
    setPromoteSuccess(null);

    if (!selectedCitizenUid) {
      setPromoteError("Selecciona un usuario vecino para convertirlo en integrante.");
      return;
    }

    const targetCitizen = citizenAccounts.find((c) => c.uid === selectedCitizenUid);
    const normalizedDistrict = normalizeCuscoZone(promoteZone);

    setPromoting(true);
    try {
      await promoteCitizenToCrewByAdmin({
        uid: selectedCitizenUid,
        crewId: promoteCrewId,
        zone: normalizedDistrict,
      });

      setPromoteSuccess(
        `${targetCitizen?.name ?? "El vecino"} ahora forma parte de ${getCrewNameById(promoteCrewId)} (${normalizedDistrict}).`
      );
      setSelectedCrewKey(promoteCrewId);
      setCitizenSearch("");
    } catch (error) {
      setPromoteError(
        error instanceof Error
          ? error.message
          : "No se pudo convertir el usuario en integrante de cuadrilla."
      );
    } finally {
      setPromoting(false);
    }
  }

  async function handleMemberZoneChange(uid: string, zone: string) {
    setUpdatingMemberUid(uid);
    setMemberZoneMessage(null);
    setMemberActionError(null);
    const normalized = normalizeCuscoZone(zone);
    try {
      await updateUserZoneByAdmin(uid, normalized);
      setMemberZoneMessage(`Distrito actualizado a ${normalized}.`);
    } catch (error) {
      setMemberActionError(
        error instanceof Error ? error.message : "No se pudo actualizar la zona del integrante."
      );
    } finally {
      setUpdatingMemberUid(null);
    }
  }

  async function handleMoveMemberToCrew(member: UserProfile, targetCrewId: string) {
    if (!targetCrewId || targetCrewId === member.crewId) return;
    setUpdatingMemberUid(member.uid);
    setMemberZoneMessage(null);
    setMemberActionError(null);
    const normalizedZone = normalizeCuscoZone(member.zone);
    try {
      await assignUserToCrewByAdmin({
        uid: member.uid,
        crewId: targetCrewId,
        zone: normalizedZone,
      });
      setMemberZoneMessage(
        `${member.name} movido a ${getCrewNameById(targetCrewId)} (${normalizedZone}).`
      );
    } catch (error) {
      setMemberActionError(
        error instanceof Error
          ? error.message
          : "No se pudo reasignar al integrante de cuadrilla."
      );
    } finally {
      setUpdatingMemberUid(null);
    }
  }

  async function handleAssignOrMoveCandidateToSelectedCrew(e: FormEvent) {
    e.preventDefault();
    if (!selectedCandidateUid) return;

    const candidateEntry = memberCandidates.find((c) => c.user.uid === selectedCandidateUid);
    if (!candidateEntry) return;

    const normalizedZone = normalizeCuscoZone(candidateZone);
    setAssigningMember(true);
    setMemberZoneMessage(null);
    setMemberActionError(null);
    try {
      await assignUserToCrewByAdmin({
        uid: selectedCandidateUid,
        crewId: selectedCrew.key,
        zone: normalizedZone,
      });
      setMemberZoneMessage(
        candidateEntry.isCurrentCrewMember
          ? `${candidateEntry.user.name} movido a ${selectedCrew.name} (${normalizedZone}).`
          : `${candidateEntry.user.name} promovido e incorporado a ${selectedCrew.name} (${normalizedZone}).`
      );
      setMemberCandidateSearch("");
    } catch (error) {
      setMemberActionError(
        error instanceof Error
          ? error.message
          : "No se pudo asignar el integrante a la cuadrilla."
      );
    } finally {
      setAssigningMember(false);
    }
  }

  async function handleAssignOrReassign(report: ReportRecord, nextCrewId: string | null) {
    setActingReportId(report.id);
    setAssignmentError(null);
    setAssignmentFeedback(null);

    try {
      await assignReportCrewByAdmin({
        report,
        nextCrewId,
        actorName,
      });

      setAssignmentFeedback(
        nextCrewId
          ? `Reporte ${report.code} asignado a ${getCrewNameById(nextCrewId)}.`
          : `Reporte ${report.code} desasignado y devuelto a revisión.`
      );
    } catch (error) {
      setAssignmentError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la asignación en Firestore."
      );
    } finally {
      setActingReportId(null);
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
                    setShowPromoteForm((prev) => !prev);
                    setShowCreateForm(false);
                    setPromoteError(null);
                    setPromoteSuccess(null);
                    setPromoteCrewId(selectedCrewKey);
                  }}
                  className="inline-flex items-center justify-center gap-xs bg-surface text-primary border border-border-strong rounded-xl px-lg py-sm hover:bg-primary-container transition-colors duration-state-change shrink-0"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    group_add
                  </span>
                  <span className="font-label text-label-md">
                    {showPromoteForm ? "Cerrar promoción" : "Promover vecino"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm((prev) => !prev);
                    setShowPromoteForm(false);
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

            {showPromoteForm && (
              <section
                aria-label="Promover vecino a cuadrilla"
                className="bg-surface border border-border rounded-md p-xl shadow-sm flex flex-col gap-lg"
              >
                <div className="flex flex-col gap-xs">
                  <h2 className="font-title text-title-lg text-on-surface">
                    Promover vecino a integrante de Cuadrilla
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Convierte una cuenta vecina existente al rol cuadrilla asignándole equipo y
                    distrito oficial de Cusco en Firestore.
                  </p>
                </div>

                {promoteError && (
                  <div
                    role="alert"
                    className="bg-error-container text-on-error-container border border-error/30 rounded-md px-lg py-md font-body text-body-md"
                  >
                    {promoteError}
                  </div>
                )}

                {promoteSuccess && (
                  <div
                    role="status"
                    className="bg-success-container text-on-success-container border border-success/30 rounded-md px-lg py-md font-body text-body-md"
                  >
                    {promoteSuccess}
                  </div>
                )}

                <form
                  className="grid grid-cols-1 md:grid-cols-2 gap-lg"
                  onSubmit={handlePromoteCitizen}
                >
                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Buscar vecino por nombre o correo
                    </span>
                    <input
                      type="search"
                      value={citizenSearch}
                      onChange={(e) => setCitizenSearch(e.target.value)}
                      placeholder="Ej. Rosa Quispe o correo@..."
                      className="w-full bg-surface text-on-surface border border-border rounded-md px-md py-sm font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Usuario vecino ({filteredCitizens.length})
                    </span>
                    <select
                      aria-label="Seleccionar vecino para promover"
                      required
                      value={selectedCitizenUid}
                      onChange={(e) => {
                        const uid = e.target.value;
                        setSelectedCitizenUid(uid);
                        const match = citizenAccounts.find((c) => c.uid === uid);
                        if (match) {
                          setPromoteZone(normalizeCuscoZone(match.zone));
                        }
                      }}
                      className="w-full bg-surface text-on-surface border border-border rounded-md px-md py-sm font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      {filteredCitizens.length === 0 ? (
                        <option value="">No hay vecinos disponibles con esa búsqueda</option>
                      ) : (
                        filteredCitizens.map((citizen) => (
                          <option key={citizen.uid} value={citizen.uid}>
                            {citizen.name} ({citizen.email}) · {normalizeCuscoZone(citizen.zone)}
                          </option>
                        ))
                      )}
                    </select>
                  </label>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-on-surface">
                      Cuadrilla destino
                    </span>
                    <select
                      aria-label="Seleccionar cuadrilla destino"
                      value={promoteCrewId}
                      onChange={(e) => setPromoteCrewId(e.target.value)}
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
                      Distrito de Cusco asignado
                    </span>
                    <select
                      aria-label="Distrito asignado al integrante promovido"
                      value={promoteZone}
                      onChange={(e) => setPromoteZone(e.target.value)}
                      className="w-full bg-surface text-on-surface border border-border rounded-md px-md py-sm font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      {CUSCO_DISTRICTS.map((district) => (
                        <option key={district} value={district}>
                          {district}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="md:col-span-2 flex justify-end gap-md">
                    <button
                      type="submit"
                      disabled={promoting || !selectedCitizenUid}
                      className="inline-flex items-center justify-center gap-xs bg-primary text-on-primary rounded-xl px-xl py-md shadow-sm hover:opacity-95 disabled:opacity-60"
                    >
                      <span className="font-label text-label-lg">
                        {promoting ? "Promoviendo…" : "Convertir en integrante"}
                      </span>
                    </button>
                  </div>
                </form>
              </section>
            )}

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
            className="w-96 xl:w-[26rem] shrink-0 bg-surface border-l border-border p-xl flex flex-col gap-xl"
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
              <p className="font-label text-label-sm text-primary">
                Distritos prioritarios: {selectedCrewPrimaryDistricts.join(" · ")}
              </p>
            </div>

            {assignmentError && (
              <div
                role="alert"
                className="bg-error-container text-on-error-container border border-error/30 rounded-md px-md py-sm font-body text-body-sm"
              >
                {assignmentError}
              </div>
            )}

            {assignmentFeedback && (
              <div
                role="status"
                className="bg-success-container text-on-success-container border border-success/30 rounded-md px-md py-sm font-body text-body-sm"
              >
                {assignmentFeedback}
              </div>
            )}

            <section className="flex flex-col gap-md">
              <div className="flex items-center justify-between gap-sm">
                <h3 className="font-title text-title-md text-on-surface">
                  Integrantes ({selectedCrew.firebaseAccounts.length})
                </h3>
              </div>

              {memberActionError && (
                <div
                  role="alert"
                  className="bg-error-container text-on-error-container border border-error/30 rounded-md px-md py-sm font-body text-body-sm"
                >
                  {memberActionError}
                </div>
              )}

              {memberZoneMessage && (
                <div
                  role="status"
                  className="bg-success-container text-on-success-container border border-success/30 rounded-md px-md py-sm font-body text-body-sm"
                >
                  {memberZoneMessage}
                </div>
              )}

              <form
                onSubmit={handleAssignOrMoveCandidateToSelectedCrew}
                className="p-md rounded-md border border-border bg-background/50 flex flex-col gap-sm"
              >
                <span className="font-label text-label-sm text-on-surface">
                  Asignar o mover integrante a {selectedCrew.name}
                </span>

                <input
                  type="search"
                  value={memberCandidateSearch}
                  onChange={(e) => setMemberCandidateSearch(e.target.value)}
                  placeholder="Buscar vecino u operador de otra cuadrilla…"
                  aria-label="Buscar usuario vecino u operador para asignar a la cuadrilla"
                  className="w-full bg-surface text-on-surface border border-border rounded-sm px-sm py-xs font-body text-body-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />

                <select
                  aria-label={`Seleccionar usuario para asignar o mover a ${selectedCrew.name}`}
                  value={selectedCandidateUid}
                  onChange={(e) => {
                    const uid = e.target.value;
                    setSelectedCandidateUid(uid);
                    const match = memberCandidates.find((c) => c.user.uid === uid);
                    if (match) {
                      setCandidateZone(normalizeCuscoZone(match.user.zone));
                    }
                  }}
                  className="w-full bg-surface border border-border rounded-sm px-sm py-xs font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  {memberCandidates.length === 0 ? (
                    <option value="">No hay vecinos ni operadores disponibles</option>
                  ) : (
                    memberCandidates.map(({ user: candidate, isCurrentCrewMember, isPriorityDistrict }) => {
                      const source = isCurrentCrewMember
                        ? getCrewNameById(candidate.crewId)
                        : "Vecino";
                      const district = normalizeCuscoZone(candidate.zone);
                      const prioritySuffix = isPriorityDistrict ? " ★ Su distrito" : "";
                      return (
                        <option key={candidate.uid} value={candidate.uid}>
                          {candidate.name} · {source} · {district}
                          {prioritySuffix}
                        </option>
                      );
                    })
                  )}
                </select>

                <div className="flex items-center gap-xs">
                  <select
                    aria-label="Distrito de Cusco para asignar integrante"
                    value={candidateZone}
                    onChange={(e) => setCandidateZone(e.target.value)}
                    className="flex-1 min-w-0 bg-surface border border-border rounded-sm px-sm py-xs font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    {CUSCO_DISTRICTS.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>

                  <button
                    type="submit"
                    disabled={assigningMember || !selectedCandidateUid}
                    className="shrink-0 rounded-lg bg-primary text-on-primary px-md py-xs font-label text-label-sm hover:opacity-95 disabled:opacity-60 transition-opacity"
                  >
                    {assigningMember ? "Guardando…" : "Asignar / Mover"}
                  </button>
                </div>
              </form>

              {selectedCrew.firebaseAccounts.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-variant p-md rounded-sm bg-surface-subtle">
                  Sin cuentas registradas para esta cuadrilla. Usa el selector de arriba, «Promover
                  vecino» o «+ Crear cuenta cuadrilla» para agregar un integrante.
                </p>
              ) : (
                <ul className="flex flex-col gap-sm">
                  {selectedCrew.firebaseAccounts.map((acc) => {
                    const normalizedAccZone = normalizeCuscoZone(acc.zone);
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
                            value={normalizedAccZone}
                            onChange={(e) => void handleMemberZoneChange(acc.uid, e.target.value)}
                            className="flex-1 bg-surface border border-border rounded-sm px-sm py-xs font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
                          >
                            {getZoneSelectOptions(normalizedAccZone).map((district) => (
                              <option key={district} value={district}>
                                {district}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="flex items-center justify-between gap-sm">
                          <span className="font-label text-label-sm text-on-surface-variant shrink-0">
                            Cuadrilla:
                          </span>
                          <select
                            aria-label={`Mover ${acc.name} a otra cuadrilla`}
                            disabled={updatingMemberUid === acc.uid}
                            value={acc.crewId ?? selectedCrew.key}
                            onChange={(e) => void handleMoveMemberToCrew(acc, e.target.value)}
                            className="flex-1 bg-surface border border-border rounded-sm px-sm py-xs font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
                          >
                            {CREW_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.name}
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

            <section className="flex flex-col gap-md">
              <div className="flex items-center justify-between gap-sm">
                <h3 className="font-title text-title-md text-on-surface">
                  Asignar reporte disponible ({availableReportsForCrew.length})
                </h3>
              </div>

              <label className="bg-background border border-border rounded-md px-md py-xs flex items-center gap-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                <span
                  className="material-symbols-outlined text-lg text-on-surface-variant shrink-0"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={assignSearch}
                  onChange={(e) => setAssignSearch(e.target.value)}
                  placeholder="Buscar folio, dirección o distrito…"
                  aria-label="Buscar reportes disponibles para asignar"
                  className="w-full bg-transparent border-0 p-0 text-on-surface placeholder:text-on-surface-variant font-body text-body-sm focus:ring-0 focus:outline-none"
                />
              </label>

              {availableReportsForCrew.length === 0 ? (
                <p className="font-body text-body-sm text-on-surface-variant p-md rounded-sm bg-surface-subtle">
                  No hay reportes pendientes sin cuadrilla asignada con esa búsqueda.
                </p>
              ) : (
                <div className="flex flex-col gap-sm max-h-64 overflow-y-auto pr-xs">
                  {availableReportsForCrew.map(({ report, isPriorityDistrict }) => (
                    <div
                      key={report.id}
                      className="p-md rounded-md border border-border bg-background/40 flex flex-col gap-xs"
                    >
                      <div className="flex items-center justify-between gap-xs">
                        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                          {report.code} · {report.priority}
                        </span>
                        {isPriorityDistrict && (
                          <span className="rounded-full bg-primary-container text-on-primary-container px-sm py-0.5 font-label text-label-sm">
                            Su distrito
                          </span>
                        )}
                      </div>
                      <span className="font-label text-label-md text-on-surface">
                        {report.title}
                      </span>
                      <div className="flex items-center justify-between gap-sm pt-xs">
                        <span className="font-body text-body-sm text-on-surface-variant truncate">
                          {normalizeCuscoZone(report.location.zone)}
                        </span>
                        <button
                          type="button"
                          disabled={actingReportId === report.id}
                          onClick={() => void handleAssignOrReassign(report, selectedCrew.key)}
                          className="shrink-0 rounded-lg bg-primary text-on-primary px-md py-xs font-label text-label-sm hover:opacity-95 disabled:opacity-60 transition-opacity"
                        >
                          {actingReportId === report.id ? "Asignando…" : "Asignar"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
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
                <div className="flex flex-col gap-sm max-h-96 overflow-y-auto pr-xs">
                  {selectedCrew.liveAssignments.map((item) => {
                    const busy = actingReportId === item.id;
                    const normalizedDistrict = normalizeCuscoZone(item.location.zone);

                    return (
                      <div
                        key={item.id}
                        className="p-md rounded-md border border-border flex flex-col gap-sm bg-surface"
                      >
                        <Link
                          href={`/admin/reportes/${item.id}`}
                          className="flex flex-col gap-xs hover:opacity-90 transition-opacity"
                        >
                          <div className="flex items-center justify-between gap-sm">
                            <span className="font-mono text-mono-sm text-on-surface-variant">
                              {item.code}
                            </span>
                            <StatusChip status={item.status} padding="sm" />
                          </div>
                          <span className="font-label text-label-md text-on-surface">
                            {item.title}
                          </span>
                          <span className="font-body text-body-sm text-on-surface-variant">
                            {item.location.address} · {normalizedDistrict}
                          </span>
                        </Link>

                        <div className="flex items-center gap-xs pt-xs border-t border-border/60">
                          <select
                            aria-label={`Reasignar ${item.code} a otra cuadrilla`}
                            disabled={busy}
                            value=""
                            onChange={(e) => {
                              const nextCrew = e.target.value;
                              if (nextCrew) {
                                void handleAssignOrReassign(item, nextCrew);
                              }
                            }}
                            className="flex-1 min-w-0 bg-surface-subtle border border-border rounded-sm px-sm py-xs font-label text-label-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
                          >
                            <option value="">Reasignar a…</option>
                            {CREW_OPTIONS.filter((opt) => opt.id !== selectedCrew.key).map(
                              (opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.name}
                                </option>
                              )
                            )}
                          </select>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleAssignOrReassign(item, null)}
                            aria-label={`Desasignar ${item.code}`}
                            className="shrink-0 rounded-sm border border-error/40 bg-error-container/50 text-on-error-container px-sm py-xs font-label text-label-sm hover:bg-error-container disabled:opacity-60 transition-colors"
                          >
                            Desasignar
                          </button>
                        </div>
                      </div>
                    );
                  })}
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
