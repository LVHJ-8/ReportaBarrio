import { describe, expect, it } from "vitest";
import { CUSCO_DISTRICTS, DEFAULT_CUSCO_DISTRICT } from "@/domain/report";
import { mapDocToReport } from "@/lib/firebase/reportsRepository";

describe("reportsRepository mapping and normalization", () => {
  it("normalizes legacy Lima report zones to an official Cusco district on read", () => {
    const legacy = mapDocToReport("rep-legacy", {
      code: "#RB-0001",
      title: "Bache antiguo",
      type: "Bache",
      description: "Registro histórico en Lima",
      location: {
        lat: -12.0825,
        lng: -77.0355,
        address: "Av. Arequipa 1240",
        zone: "Lince Norte",
      },
      reporterId: "user-1",
      reporterName: "Vecino",
      priority: "Normal",
      status: "Recibido",
    });

    expect(legacy.location.zone).toBe(DEFAULT_CUSCO_DISTRICT);
    expect(CUSCO_DISTRICTS).toContain(legacy.location.zone);
  });

  it("preserves official Cusco districts and resolves crew/photo fields", () => {
    const mapped = mapDocToReport("rep-cusco", {
      title: "Luminaria apagada",
      type: "Luminaria",
      description: "Poste apagado frente al parque",
      location: {
        lat: -13.5228,
        lng: -71.9648,
        address: "Av. de la Cultura 890",
        zone: "Wanchaq",
      },
      crewId: "alumbrado",
      beforePhotoUrl: "https://example.com/before.jpg",
      priority: "Urgente",
      status: "Asignado",
    });

    expect(mapped.location.zone).toBe("Wanchaq");
    expect(mapped.assignedCrewId).toBe("alumbrado");
    expect(mapped.beforeImageUrl).toBe("https://example.com/before.jpg");
  });
});
