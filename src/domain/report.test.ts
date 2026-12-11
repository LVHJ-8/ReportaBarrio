import { describe, expect, it } from "vitest";
import {
  canTransitionStatus,
  CloseWorkInputSchema,
  computeReportStats,
  CreateReportInputSchema,
  CUSCO_DISTRICTS,
  DEFAULT_CUSCO_DISTRICT,
  getAssignableReportsForCrew,
  getCrewIdByName,
  getCrewNameById,
  getCrewPrimaryDistricts,
  getHomeRouteForRole,
  getMemberCandidatesForCrew,
  getRoleLabel,
  getZoneFilterOptions,
  getZoneSelectOptions,
  normalizeCuscoZone,
  normalizeUserRole,
} from "@/domain/report";

describe("domain report rules", () => {
  it("enforces valid civic workflow transitions", () => {
    expect(canTransitionStatus("Recibido", "En revisión")).toBe(true);
    expect(canTransitionStatus("Asignado", "En proceso")).toBe(true);
    expect(canTransitionStatus("En proceso", "Resuelto")).toBe(true);
    expect(canTransitionStatus("Recibido", "Resuelto")).toBe(false);
    expect(canTransitionStatus("Resuelto", "En proceso")).toBe(false);
  });

  it("validates report creation payload", () => {
    const valid = CreateReportInputSchema.safeParse({
      type: "Bache",
      title: "Bache – Av. El Sol cdra. 4",
      description: "Hueco profundo en el carril derecho",
      location: {
        lat: -13.5192,
        lng: -71.9765,
        address: "Av. El Sol cdra. 4",
        zone: "Wanchaq",
      },
    });
    expect(valid.success).toBe(true);

    const legacy = CreateReportInputSchema.safeParse({
      type: "Bache",
      title: "Bache – Registro histórico",
      description: "Reporte antiguo guardado con zona heredada",
      location: {
        lat: -12.0825,
        lng: -77.0355,
        address: "Dirección histórica",
        zone: "Lince Norte",
      },
    });
    expect(legacy.success).toBe(true);

    const invalid = CreateReportInputSchema.safeParse({
      type: "Bache",
      title: "Hi",
      description: "Corto",
      location: {
        lat: -13.5167,
        lng: -71.9788,
        address: "",
      },
    });
    expect(invalid.success).toBe(false);
  });

  it("exposes Cusco districts and preserves legacy zones for compatibility", () => {
    expect(CUSCO_DISTRICTS).toEqual([
      "Cusco (Centro Histórico)",
      "Wanchaq",
      "Santiago",
      "San Sebastián",
      "San Jerónimo",
    ]);
    expect(DEFAULT_CUSCO_DISTRICT).toBe("Cusco (Centro Histórico)");

    expect(getZoneSelectOptions("Wanchaq")).toEqual([...CUSCO_DISTRICTS]);
    expect(getZoneSelectOptions("Lince Norte")).toEqual([...CUSCO_DISTRICTS, "Lince Norte"]);

    expect(
      getZoneFilterOptions([
        { location: { zone: "Wanchaq" } },
        { location: { zone: "Lince Norte" } },
        { location: { zone: "Lince Norte" } },
      ])
    ).toEqual([...CUSCO_DISTRICTS, "Lince Norte"]);

    expect(normalizeCuscoZone("Lince")).toBe("Cusco (Centro Histórico)");
    expect(normalizeCuscoZone("lince norte")).toBe("Cusco (Centro Histórico)");
    expect(normalizeCuscoZone("Magdalena")).toBe("Cusco (Centro Histórico)");
    expect(normalizeCuscoZone("Santiago de Surco")).toBe("Cusco (Centro Histórico)");
    expect(normalizeCuscoZone("san sebastian")).toBe("San Sebastián");
    expect(normalizeCuscoZone("cusco")).toBe("Cusco (Centro Histórico)");
    expect(normalizeCuscoZone("")).toBe("Cusco (Centro Histórico)");
    expect(normalizeCuscoZone("Wanchaq")).toBe("Wanchaq");
  });

  it("requires after image and notes when closing work", () => {
    const missingPhoto = CloseWorkInputSchema.safeParse({
      reportId: "rb-1042",
      afterImageUrl: "",
      materials: ["Asfalto"],
      resolutionNotes: "Reparado correctamente",
    });
    expect(missingPhoto.success).toBe(false);

    const complete = CloseWorkInputSchema.safeParse({
      reportId: "rb-1042",
      afterImageUrl: "https://example.com/after.jpg",
      materials: ["Asfalto", "Cono"],
      resolutionNotes: "Se niveló la base y aplicó mezcla asfáltica.",
    });
    expect(complete.success).toBe(true);
  });

  it("computes dashboard statistics from reports", () => {
    const stats = computeReportStats([
      { status: "Recibido", priority: "Urgente" },
      { status: "En proceso", priority: "Urgente" },
      { status: "Resuelto", priority: "Urgente" },
      { status: "Asignado", priority: "Normal" },
    ]);

    expect(stats.total).toBe(4);
    expect(stats.byStatus.Recibido).toBe(1);
    expect(stats.byStatus["En proceso"]).toBe(1);
    expect(stats.byStatus.Resuelto).toBe(1);
    expect(stats.byStatus.Asignado).toBe(1);
    expect(stats.urgentOpen).toBe(2);
  });

  it("normalizes user roles and resolves home routes", () => {
    expect(normalizeUserRole("vecino")).toBe("citizen");
    expect(normalizeUserRole("cuadrilla")).toBe("crew");
    expect(normalizeUserRole("admin")).toBe("admin");
    expect(normalizeUserRole("unknown")).toBe("citizen");

    expect(getHomeRouteForRole("citizen")).toBe("/vecinos/mis-reportes");
    expect(getHomeRouteForRole("crew")).toBe("/cuadrilla/asignaciones");
    expect(getHomeRouteForRole("admin")).toBe("/admin/dashboard");

    expect(getRoleLabel("citizen")).toBe("Vecino");
    expect(getRoleLabel("crew")).toBe("Cuadrilla");
    expect(getRoleLabel("admin")).toBe("Administrador");

    expect(getCrewNameById("norte")).toBe("Cuadrilla Norte");
    expect(getCrewNameById(null)).toBe("Sin asignar");
    expect(getCrewIdByName("Cuadrilla Eléctrica")).toBe("alumbrado");
    expect(getCrewIdByName("Sin asignar")).toBeNull();
  });

  it("prioritizes unassigned reports from the crew's Cusco districts and filters out resolved/assigned items", () => {
    expect(getCrewPrimaryDistricts("sur", ["Lince Norte"])).toEqual([
      "Santiago",
      "San Jerónimo",
      "Cusco (Centro Histórico)",
    ]);

    const sampleReports = [
      {
        id: "r1",
        code: "#RB-1",
        title: "Bache en Wanchaq",
        type: "Bache" as const,
        status: "Recibido" as const,
        priority: "Urgente" as const,
        assignedCrewId: null,
        location: { lat: -13.52, lng: -71.96, address: "Av. de la Cultura 100", zone: "Wanchaq" },
        createdAt: "2026-12-10T10:00:00.000Z",
      },
      {
        id: "r2",
        code: "#RB-2",
        title: "Vereda en Santiago",
        type: "Vereda" as const,
        status: "En revisión" as const,
        priority: "Normal" as const,
        assignedCrewId: null,
        location: { lat: -13.52, lng: -71.98, address: "Av. Lorena 200", zone: "Santiago" },
        createdAt: "2026-12-09T10:00:00.000Z",
      },
      {
        id: "r3",
        code: "#RB-3",
        title: "Reporte ya asignado",
        type: "Luminaria" as const,
        status: "Asignado" as const,
        priority: "Urgente" as const,
        assignedCrewId: "norte",
        location: { lat: -13.52, lng: -71.98, address: "Av. Manco Cápac", zone: "Santiago" },
        createdAt: "2026-12-10T11:00:00.000Z",
      },
      {
        id: "r4",
        code: "#RB-4",
        title: "Reporte resuelto",
        type: "Desagüe" as const,
        status: "Resuelto" as const,
        priority: "Normal" as const,
        assignedCrewId: null,
        location: { lat: -13.54, lng: -71.88, address: "Plaza San Jerónimo", zone: "San Jerónimo" },
        createdAt: "2026-12-10T12:00:00.000Z",
      },
    ];

    const sortedForSur = getAssignableReportsForCrew(sampleReports, "sur");
    expect(sortedForSur.map((entry) => entry.report.id)).toEqual(["r2", "r1"]);
    expect(sortedForSur[0].isPriorityDistrict).toBe(true);
    expect(sortedForSur[1].isPriorityDistrict).toBe(false);

    const searchFiltered = getAssignableReportsForCrew(sampleReports, "sur", [], "wanchaq");
    expect(searchFiltered.map((entry) => entry.report.id)).toEqual(["r1"]);
  });

  it("collects crew-transfer and citizen-promotion candidates excluding current crew members", () => {
    const crewAccounts = [
      {
        uid: "u1",
        name: "Ana Operaria",
        email: "ana@cusco.gob.pe",
        zone: "Santiago",
        role: "crew" as const,
        crewId: "sur",
      },
      {
        uid: "u2",
        name: "Luis Norte",
        email: "luis@cusco.gob.pe",
        zone: "Cusco (Centro Histórico)",
        role: "crew" as const,
        crewId: "norte",
      },
      {
        uid: "u3",
        name: "Marco Alumbrado",
        email: "marco@cusco.gob.pe",
        zone: "Santiago",
        role: "crew" as const,
        crewId: "alumbrado",
      },
    ];
    const citizenAccounts = [
      {
        uid: "c1",
        name: "Rosa Vecina",
        email: "rosa@correo.pe",
        zone: "San Jerónimo",
        role: "citizen" as const,
      },
      {
        uid: "c2",
        name: "Beto Vecino",
        email: "beto@correo.pe",
        zone: "Lince Norte",
        role: "citizen" as const,
      },
    ];

    const candidates = getMemberCandidatesForCrew(crewAccounts, citizenAccounts, "sur");
    expect(candidates.map((c) => c.user.uid)).toEqual(["u3", "u2", "c1", "c2"]);
    expect(candidates[0].isCurrentCrewMember).toBe(true);
    expect(candidates[0].isPriorityDistrict).toBe(true);
    expect(candidates[2].isCurrentCrewMember).toBe(false);
    expect(candidates[2].isPriorityDistrict).toBe(true);

    const byDistrictSearch = getMemberCandidatesForCrew(
      crewAccounts,
      citizenAccounts,
      "sur",
      [],
      "centro histórico"
    );
    expect(byDistrictSearch.map((c) => c.user.uid)).toEqual(["u2", "c2"]);
  });
});
