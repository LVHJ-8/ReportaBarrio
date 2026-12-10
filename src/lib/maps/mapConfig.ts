import type { ReportStatus, ReportType } from "@/domain/report";

export const DEFAULT_MAP_CENTER: [number, number] = [-12.0835, -77.0355];
export const DEFAULT_MAP_ZOOM = 15;

export const STATUS_HEX_COLOR: Record<ReportStatus, string> = {
  Recibido: "#64748B",
  "En revisión": "#E8A317",
  Asignado: "#1E5AA8",
  "En proceso": "#F28C28",
  Resuelto: "#2E9E5B",
};

export const TYPE_GLYPH: Record<ReportType, string> = {
  Bache: "warning",
  Luminaria: "lightbulb",
  Desagüe: "water_drop",
  Vereda: "directions_walk",
  Semáforo: "traffic",
  Otro: "more_horiz",
};

/** Validates coordinates and falls back to the district center if invalid or missing. */
export function resolveSafeCoordinates(
  lat?: number | null,
  lng?: number | null
): [number, number] {
  if (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180 &&
    !(lat === 0 && lng === 0)
  ) {
    return [lat, lng];
  }
  return DEFAULT_MAP_CENTER;
}
