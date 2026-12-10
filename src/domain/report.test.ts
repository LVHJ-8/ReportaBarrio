import { describe, expect, it } from "vitest";
import {
  canTransitionStatus,
  CloseWorkInputSchema,
  computeReportStats,
  CreateReportInputSchema,
  getCrewIdByName,
  getCrewNameById,
  getHomeRouteForRole,
  getRoleLabel,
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
      title: "Bache – Av. Arequipa cdra. 12",
      description: "Hueco profundo en el carril derecho",
      location: {
        lat: -12.0825,
        lng: -77.0355,
        address: "Av. Arequipa cdra. 12",
        zone: "Lince Norte",
      },
    });
    expect(valid.success).toBe(true);

    const invalid = CreateReportInputSchema.safeParse({
      type: "Bache",
      title: "Hi",
      description: "Corto",
      location: {
        lat: -12.0825,
        lng: -77.0355,
        address: "",
      },
    });
    expect(invalid.success).toBe(false);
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
});
