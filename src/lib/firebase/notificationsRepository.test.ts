import { describe, expect, it } from "vitest";
import { buildStatusNotificationMessage } from "@/lib/firebase/notificationsRepository";

describe("notificationsRepository helpers", () => {
  it("formats status notification messages clearly in Spanish", () => {
    expect(
      buildStatusNotificationMessage({
        reportTitle: "Bache – Av. Arequipa",
        reportCode: "#RB-1042",
        nextStatus: "Asignado",
        crewName: "Cuadrilla Norte",
      })
    ).toBe('Cuadrilla Norte fue asignada a tu reporte "Bache – Av. Arequipa (#RB-1042)".');

    expect(
      buildStatusNotificationMessage({
        reportTitle: "Luminaria apagada",
        nextStatus: "En proceso",
      })
    ).toBe('Tu reporte "Luminaria apagada" pasó a En proceso.');

    expect(
      buildStatusNotificationMessage({
        reportTitle: "Desagüe obstruido",
        nextStatus: "Resuelto",
      })
    ).toBe('Tu reporte "Desagüe obstruido" fue resuelto. ¡Gracias por mejorar tu barrio!');
  });
});
