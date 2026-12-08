import { describe, expect, it } from "vitest";
import {
  ADMIN_REPORTS,
  CITIZEN_REPORTS,
  CREWS_DATA,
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
    }
  });

  it("contains valid citizen reports", () => {
    expect(CITIZEN_REPORTS.length).toBeGreaterThan(0);

    for (const report of CITIZEN_REPORTS) {
      expect(VALID_STATUSES).toContain(report.status);
      expect(report.image.startsWith("/images/")).toBe(true);
    }
  });

  it("contains crews with unique keys, members, and valid assignment statuses", () => {
    expect(CREWS_DATA.length).toBeGreaterThan(0);

    const keys = new Set(CREWS_DATA.map((crew) => crew.key));
    expect(keys.size).toBe(CREWS_DATA.length);

    for (const crew of CREWS_DATA) {
      expect(crew.members.length).toBeGreaterThan(0);
      for (const assignment of crew.assignments) {
        expect(VALID_STATUSES).toContain(assignment.status);
      }
    }
  });
});
