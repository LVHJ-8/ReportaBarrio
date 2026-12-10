import { describe, expect, it } from "vitest";
import {
  ADMIN_REPORTS,
  CITIZEN_REPORTS,
  CREWS_DATA,
  findReportByIdOrSlug,
  toReportSlug,
  type ReportPriority,
  type ReportStatus,
} from "@/lib/mockData";

const VALID_STATUSES: ReportStatus[] = [
  "Recibido",
  "En revisión",
  "Asignado",
  "En proceso",
  "Resuelto",
];

const VALID_PRIORITIES: ReportPriority[] = ["Urgente", "Normal", "Baja"];

describe("mockData integrity", () => {
  it("contains valid unique admin reports", () => {
    expect(ADMIN_REPORTS.length).toBeGreaterThan(0);

    const ids = new Set(ADMIN_REPORTS.map((report) => report.id));
    expect(ids.size).toBe(ADMIN_REPORTS.length);

    for (const report of ADMIN_REPORTS) {
      expect(VALID_STATUSES).toContain(report.status);
      expect(VALID_PRIORITIES).toContain(report.priority);
      expect(report.address.trim().length).toBeGreaterThan(0);
      expect(report.slug).toBe(toReportSlug(report.id));
    }
  });

  it("contains valid citizen reports", () => {
    expect(CITIZEN_REPORTS.length).toBeGreaterThan(0);

    for (const report of CITIZEN_REPORTS) {
      expect(VALID_STATUSES).toContain(report.status);
      expect(report.image.startsWith("/images/")).toBe(true);
    }
  });

  it("resolves reports by slug or folio id", () => {
    expect(findReportByIdOrSlug("rb-1042")?.id).toBe("#RB-1042");
    expect(findReportByIdOrSlug("#RB-1041")?.slug).toBe("rb-1041");
    expect(findReportByIdOrSlug("missing-id")).toBeUndefined();
  });

  it("contains crews whose assignments match existing admin reports", () => {
    expect(CREWS_DATA.length).toBeGreaterThan(0);

    const keys = new Set(CREWS_DATA.map((crew) => crew.key));
    expect(keys.size).toBe(CREWS_DATA.length);

    for (const crew of CREWS_DATA) {
      expect(Array.isArray(crew.members)).toBe(true);
      for (const assignment of crew.assignments) {
        expect(VALID_STATUSES).toContain(assignment.status);
        expect(findReportByIdOrSlug(assignment.id)).toBeDefined();
      }
    }
  });
});
