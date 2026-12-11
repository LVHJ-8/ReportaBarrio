import { describe, expect, it } from "vitest";
import { ChangePasswordInputSchema, UpdateProfileInputSchema } from "@/domain/report";
import { getFirebaseAuthErrorMessage } from "@/lib/firebase/auth";

describe("Firebase Auth error mapping", () => {
  it("maps known Firebase Auth error codes to Spanish messages", () => {
    expect(getFirebaseAuthErrorMessage({ code: "auth/invalid-credential" })).toBe(
      "Correo o contraseña incorrectos."
    );
    expect(getFirebaseAuthErrorMessage({ code: "auth/email-already-in-use" })).toBe(
      "Ya existe una cuenta registrada con este correo."
    );
    expect(getFirebaseAuthErrorMessage({ code: "auth/weak-password" })).toBe(
      "La contraseña debe tener al menos 6 caracteres."
    );
    expect(getFirebaseAuthErrorMessage({ code: "auth/network-request-failed" })).toBe(
      "Sin conexión a internet. Verifica tu red."
    );
    expect(getFirebaseAuthErrorMessage({ code: "auth/popup-closed-by-user" })).toBe(
      "Se cerró la ventana de Google antes de completar el ingreso."
    );
    expect(getFirebaseAuthErrorMessage({ code: "auth/popup-blocked" })).toBe(
      "El navegador bloqueó la ventana emergente de Google. Permite popups e inténtalo de nuevo."
    );
    expect(getFirebaseAuthErrorMessage({ code: "auth/requires-recent-login" })).toBe(
      "Por seguridad, vuelve a iniciar sesión antes de cambiar tu contraseña."
    );
  });

  it("falls back cleanly on unknown errors", () => {
    expect(getFirebaseAuthErrorMessage(new Error("Fallo inesperado"))).toBe(
      "Fallo inesperado"
    );
    expect(getFirebaseAuthErrorMessage(null)).toBe(
      "Ocurrió un error al autenticar. Inténtalo nuevamente."
    );
  });

  it("validates profile update and password change inputs", () => {
    expect(
      UpdateProfileInputSchema.safeParse({
        name: "Rosa Quispe",
        phone: "987654321",
        zone: "Wanchaq",
      }).success
    ).toBe(true);

    expect(
      UpdateProfileInputSchema.safeParse({
        name: "Ro",
        phone: "",
        zone: "Cusco (Centro Histórico)",
      }).success
    ).toBe(false);

    expect(
      ChangePasswordInputSchema.safeParse({
        currentPassword: "oldPassword1",
        newPassword: "newPassword1",
        confirmPassword: "newPassword1",
      }).success
    ).toBe(true);

    expect(
      ChangePasswordInputSchema.safeParse({
        currentPassword: "oldPassword1",
        newPassword: "newPassword1",
        confirmPassword: "mismatchPassword",
      }).success
    ).toBe(false);
  });
});
