import { z } from "zod";

export const REPORT_STATUSES = [
  "Recibido",
  "En revisión",
  "Asignado",
  "En proceso",
  "Resuelto",
] as const;

export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const REPORT_PRIORITIES = ["Urgente", "Normal", "Baja"] as const;
export type ReportPriority = (typeof REPORT_PRIORITIES)[number];

export const REPORT_TYPES = [
  "Bache",
  "Luminaria",
  "Desagüe",
  "Vereda",
  "Semáforo",
  "Otro",
] as const;
export type ReportType = (typeof REPORT_TYPES)[number];

export const CUSCO_DISTRICTS = [
  "Cusco (Centro Histórico)",
  "Wanchaq",
  "Santiago",
  "San Sebastián",
  "San Jerónimo",
] as const;

export type CuscoDistrict = (typeof CUSCO_DISTRICTS)[number];

export const DEFAULT_CUSCO_DISTRICT: CuscoDistrict = CUSCO_DISTRICTS[0];

const CUSCO_DISTRICT_LOOKUP: Record<string, CuscoDistrict> = {
  "cusco (centro histórico)": "Cusco (Centro Histórico)",
  "cusco (centro historico)": "Cusco (Centro Histórico)",
  "cusco centro histórico": "Cusco (Centro Histórico)",
  "cusco centro historico": "Cusco (Centro Histórico)",
  "centro histórico": "Cusco (Centro Histórico)",
  "centro historico": "Cusco (Centro Histórico)",
  cusco: "Cusco (Centro Histórico)",
  wanchaq: "Wanchaq",
  santiago: "Santiago",
  "san sebastián": "San Sebastián",
  "san sebastian": "San Sebastián",
  "san jerónimo": "San Jerónimo",
  "san jeronimo": "San Jerónimo",
};

/**
 * Normalizes any raw or legacy zone value (such as old Lima districts like
 * "Lince" or "Magdalena") to an official urban district of Cusco.
 */
export function normalizeCuscoZone(rawZone?: string | null): CuscoDistrict {
  const clean = rawZone?.trim().toLowerCase();
  if (!clean) {
    return DEFAULT_CUSCO_DISTRICT;
  }
  return CUSCO_DISTRICT_LOOKUP[clean] ?? DEFAULT_CUSCO_DISTRICT;
}

/**
 * Returns the canonical Cusco district list, preserving any legacy zone value
 * already saved on an older Firestore document so edit selects never lose it.
 */
export function getZoneSelectOptions(currentZone?: string | null): string[] {
  const clean = currentZone?.trim();
  if (!clean || (CUSCO_DISTRICTS as readonly string[]).includes(clean)) {
    return [...CUSCO_DISTRICTS];
  }
  return [...CUSCO_DISTRICTS, clean];
}

/**
 * Returns all Cusco districts plus any distinct legacy zone strings present in
 * loaded reports so users can still filter older records from Firestore.
 */
export function getZoneFilterOptions(
  reports: ReadonlyArray<{ location?: { zone?: string | null } }> = []
): string[] {
  const options: string[] = [...CUSCO_DISTRICTS];
  for (const report of reports) {
    const zone = report.location?.zone?.trim();
    if (zone && !options.includes(zone)) {
      options.push(zone);
    }
  }
  return options;
}

export const USER_ROLES = ["citizen", "crew", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const UpdateProfileInputSchema = z.object({
  name: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres").max(120),
  phone: z.string().trim().max(20).default(""),
  zone: z.string().trim().min(2, "Selecciona una zona válida"),
});

export type UpdateProfileInput = z.infer<typeof UpdateProfileInputSchema>;

export const ChangePasswordInputSchema = z
  .object({
    currentPassword: z.string().min(1, "Ingresa tu contraseña actual"),
    newPassword: z
      .string()
      .min(8, "La nueva contraseña debe tener al menos 8 caracteres")
      .max(128),
    confirmPassword: z.string().min(1, "Confirma tu nueva contraseña"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Las contraseñas nuevas no coinciden.",
    path: ["confirmPassword"],
  });

export type ChangePasswordInput = z.infer<typeof ChangePasswordInputSchema>;

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  zone: string;
  role: UserRole;
  crewId?: string;
  createdAt?: string;
}

const ROLE_ALIASES: Record<string, UserRole> = {
  citizen: "citizen",
  vecino: "citizen",
  ciudadano: "citizen",
  crew: "crew",
  cuadrilla: "crew",
  admin: "admin",
  administrador: "admin",
};

/** Normalizes English/Spanish role values into canonical `UserRole`. */
export function normalizeUserRole(raw: unknown): UserRole {
  if (typeof raw !== "string") return "citizen";
  return ROLE_ALIASES[raw.trim().toLowerCase()] ?? "citizen";
}

/** Returns the default home path for an authenticated user's role. */
export function getHomeRouteForRole(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin/dashboard";
    case "crew":
      return "/cuadrilla/asignaciones";
    case "citizen":
    default:
      return "/vecinos/mis-reportes";
  }
}

/** Human-readable Spanish label for a user role. */
export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case "admin":
      return "Administrador";
    case "crew":
      return "Cuadrilla";
    case "citizen":
    default:
      return "Vecino";
  }
}

export const ALLOWED_STATUS_TRANSITIONS: Record<ReportStatus, readonly ReportStatus[]> = {
  Recibido: ["En revisión", "Asignado"],
  "En revisión": ["Asignado", "Resuelto"],
  Asignado: ["En proceso", "En revisión"],
  "En proceso": ["Resuelto", "Asignado"],
  Resuelto: [],
};

/** Checks whether moving a report from `from` to `to` follows the civic workflow. */
export function canTransitionStatus(from: ReportStatus, to: ReportStatus): boolean {
  if (from === to) return true;
  return ALLOWED_STATUS_TRANSITIONS[from].includes(to);
}

export const GeoLocationSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  geohash: z.string().min(4).max(12).optional(),
  address: z.string().trim().min(3, "La dirección es obligatoria"),
  zone: z.string().trim().min(2).default(DEFAULT_CUSCO_DISTRICT),
});

export type GeoLocation = z.infer<typeof GeoLocationSchema>;

export const CreateReportInputSchema = z.object({
  type: z.enum(REPORT_TYPES),
  title: z.string().trim().min(3, "El título debe tener al menos 3 caracteres").max(120),
  description: z.string().trim().min(5, "Describe brevemente la incidencia").max(1000),
  location: GeoLocationSchema,
  priority: z.enum(REPORT_PRIORITIES).default("Normal"),
  beforeImageUrl: z.string().url().optional(),
});

export type CreateReportInput = z.infer<typeof CreateReportInputSchema>;

export const CloseWorkInputSchema = z.object({
  reportId: z.string().min(1),
  afterImageUrl: z.string().url("La foto posterior es obligatoria"),
  materials: z.array(z.string().trim().min(1)).default([]),
  resolutionNotes: z.string().trim().min(5, "Agrega una nota de cierre").max(1000),
});

export type CloseWorkInput = z.infer<typeof CloseWorkInputSchema>;

export interface CrewOption {
  id: string;
  name: string;
  primaryDistricts: readonly CuscoDistrict[];
}

export const CREW_OPTIONS: readonly CrewOption[] = [
  {
    id: "norte",
    name: "Cuadrilla Norte",
    primaryDistricts: ["Cusco (Centro Histórico)", "San Sebastián"],
  },
  {
    id: "sur",
    name: "Cuadrilla Sur",
    primaryDistricts: ["Santiago", "San Jerónimo"],
  },
  {
    id: "alumbrado",
    name: "Cuadrilla Eléctrica",
    primaryDistricts: ["Wanchaq", "Cusco (Centro Histórico)"],
  },
  {
    id: "saneamiento",
    name: "Cuadrilla Saneamiento",
    primaryDistricts: ["Wanchaq", "San Sebastián"],
  },
] as const;

export function getCrewPrimaryDistricts(
  crewId: string,
  memberZones: readonly (string | null | undefined)[] = []
): CuscoDistrict[] {
  const crew = CREW_OPTIONS.find((item) => item.id === crewId);
  const districtSet = new Set<CuscoDistrict>(crew?.primaryDistricts ?? []);
  for (const zone of memberZones) {
    if (zone?.trim()) {
      districtSet.add(normalizeCuscoZone(zone));
    }
  }
  return Array.from(districtSet);
}

const PRIORITY_RANK: Record<ReportPriority, number> = {
  Urgente: 0,
  Normal: 1,
  Baja: 2,
};

export interface PrioritizedAssignableReport<T extends Pick<ReportRecord, "id" | "code" | "title" | "type" | "status" | "priority" | "assignedCrewId" | "location" | "createdAt"> = ReportRecord> {
  report: T;
  isPriorityDistrict: boolean;
}

/**
 * Filters available/unassigned non-resolved reports matching `searchQuery` and sorts them
 * with the selected crew's Cusco districts prioritized first, then urgency, then newest date.
 */
export function getAssignableReportsForCrew<
  T extends Pick<
    ReportRecord,
    "id" | "code" | "title" | "type" | "status" | "priority" | "assignedCrewId" | "location" | "createdAt"
  >
>(
  reports: readonly T[],
  crewId: string,
  memberZones: readonly (string | null | undefined)[] = [],
  searchQuery = ""
): PrioritizedAssignableReport<T>[] {
  const preferredDistricts = new Set<CuscoDistrict>(
    getCrewPrimaryDistricts(crewId, memberZones)
  );
  const q = searchQuery.trim().toLowerCase();

  const matching = reports.filter((report) => {
    if (report.status === "Resuelto" || report.assignedCrewId) {
      return false;
    }
    if (!q) return true;
    const normalizedZone = normalizeCuscoZone(report.location.zone).toLowerCase();
    return (
      report.code.toLowerCase().includes(q) ||
      report.title.toLowerCase().includes(q) ||
      report.type.toLowerCase().includes(q) ||
      report.location.address.toLowerCase().includes(q) ||
      normalizedZone.includes(q)
    );
  });

  return matching
    .map((report) => ({
      report,
      isPriorityDistrict: preferredDistricts.has(normalizeCuscoZone(report.location.zone)),
    }))
    .sort((a, b) => {
      if (a.isPriorityDistrict !== b.isPriorityDistrict) {
        return a.isPriorityDistrict ? -1 : 1;
      }
      const prioDiff = PRIORITY_RANK[a.report.priority] - PRIORITY_RANK[b.report.priority];
      if (prioDiff !== 0) return prioDiff;
      return b.report.createdAt.localeCompare(a.report.createdAt);
    });
}

export function getCrewNameById(crewId: string | null | undefined): string {
  if (!crewId) return "Sin asignar";
  return CREW_OPTIONS.find((crew) => crew.id === crewId)?.name ?? crewId;
}

export function getCrewIdByName(crewName: string | null | undefined): string | null {
  if (!crewName || crewName === "Sin asignar") return null;
  const match = CREW_OPTIONS.find(
    (crew) => crew.name.toLowerCase() === crewName.trim().toLowerCase() || crew.id === crewName.trim()
  );
  return match?.id ?? null;
}

export type MemberCandidateProfile = Pick<
  UserProfile,
  "uid" | "name" | "email" | "zone" | "role" | "crewId"
>;

export interface CrewMemberCandidate<T extends MemberCandidateProfile = UserProfile> {
  user: T;
  isCurrentCrewMember: boolean;
  isPriorityDistrict: boolean;
}

/**
 * Returns existing crew operators from other crews plus citizen (`vecino`) accounts
 * that can be moved or promoted into `targetCrewId`, prioritizing Cusco district matches.
 */
export function getMemberCandidatesForCrew<
  TCrew extends MemberCandidateProfile,
  TCitizen extends MemberCandidateProfile
>(
  crewAccounts: readonly TCrew[],
  citizenAccounts: readonly TCitizen[],
  targetCrewId: string,
  memberZones: readonly (string | null | undefined)[] = [],
  searchQuery = ""
): CrewMemberCandidate<TCrew | TCitizen>[] {
  const preferredDistricts = new Set<CuscoDistrict>(
    getCrewPrimaryDistricts(targetCrewId, memberZones)
  );
  const q = searchQuery.trim().toLowerCase();

  const seenUids = new Set<string>();
  const combined: Array<TCrew | TCitizen> = [];

  for (const account of [...crewAccounts, ...citizenAccounts]) {
    if (seenUids.has(account.uid)) continue;
    seenUids.add(account.uid);
    if (account.role === "crew" && account.crewId === targetCrewId) continue;
    combined.push(account);
  }

  return combined
    .filter((account) => {
      if (!q) return true;
      const normalizedZone = normalizeCuscoZone(account.zone).toLowerCase();
      const sourceLabel =
        account.role === "crew" ? getCrewNameById(account.crewId).toLowerCase() : "vecino";
      return (
        account.name.toLowerCase().includes(q) ||
        account.email.toLowerCase().includes(q) ||
        normalizedZone.includes(q) ||
        sourceLabel.includes(q)
      );
    })
    .map((user) => ({
      user,
      isCurrentCrewMember: user.role === "crew",
      isPriorityDistrict: preferredDistricts.has(normalizeCuscoZone(user.zone)),
    }))
    .sort((a, b) => {
      if (a.isCurrentCrewMember !== b.isCurrentCrewMember) {
        return a.isCurrentCrewMember ? -1 : 1;
      }
      if (a.isPriorityDistrict !== b.isPriorityDistrict) {
        return a.isPriorityDistrict ? -1 : 1;
      }
      return a.user.name.localeCompare(b.user.name, "es");
    });
}

export interface TimelineEventRecord {
  id: string;
  fromStatus: ReportStatus;
  toStatus: ReportStatus;
  actorName: string;
  note: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  reportId: string;
  reportCode: string;
  title: string;
  message: string;
  status: ReportStatus;
  read: boolean;
  createdAt: string;
}

export interface ReportRecord {
  id: string;
  code: string;
  title: string;
  type: ReportType;
  description: string;
  location: GeoLocation;
  reporterId: string;
  reporterName: string;
  reporterPhone?: string;
  reporterEmail?: string;
  priority: ReportPriority;
  status: ReportStatus;
  crewId: string | null;
  assignedCrewId: string | null;
  crewName: string;
  notes?: string;
  beforeImageUrl: string;
  afterImageUrl?: string;
  materials?: string[];
  resolutionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReportStats {
  total: number;
  byStatus: Record<ReportStatus, number>;
  urgentOpen: number;
}

/** Aggregates report counts by status and open urgent items for dashboards. */
export function computeReportStats(reports: readonly Pick<ReportRecord, "status" | "priority">[]): ReportStats {
  const byStatus: Record<ReportStatus, number> = {
    Recibido: 0,
    "En revisión": 0,
    Asignado: 0,
    "En proceso": 0,
    Resuelto: 0,
  };

  let urgentOpen = 0;

  for (const report of reports) {
    byStatus[report.status] += 1;
    if (report.priority === "Urgente" && report.status !== "Resuelto") {
      urgentOpen += 1;
    }
  }

  return {
    total: reports.length,
    byStatus,
    urgentOpen,
  };
}
