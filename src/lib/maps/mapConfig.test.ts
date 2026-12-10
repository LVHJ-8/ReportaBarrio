import { describe, expect, it } from "vitest";
import {
  DEFAULT_MAP_CENTER,
  resolveSafeCoordinates,
  STATUS_HEX_COLOR,
} from "@/lib/maps/mapConfig";

describe("mapConfig helpers", () => {
  it("resolves valid coordinates and falls back on invalid or zero coordinates", () => {
    expect(resolveSafeCoordinates(-12.0824, -77.0341)).toEqual([-12.0824, -77.0341]);
    expect(resolveSafeCoordinates(0, 0)).toEqual(DEFAULT_MAP_CENTER);
    expect(resolveSafeCoordinates(Number.NaN, -77)).toEqual(DEFAULT_MAP_CENTER);
    expect(resolveSafeCoordinates(120, -77)).toEqual(DEFAULT_MAP_CENTER);
  });

  it("maps every civic status to a hex color", () => {
    expect(STATUS_HEX_COLOR.Recibido).toBe("#64748B");
    expect(STATUS_HEX_COLOR["En proceso"]).toBe("#F28C28");
    expect(STATUS_HEX_COLOR.Resuelto).toBe("#2E9E5B");
  });
});
