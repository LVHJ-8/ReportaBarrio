import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type Unsubscribe,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { normalizeUserRole, type UserProfile, type UserRole } from "@/domain/report";
import { getFirebaseAuth, getFirestoreDb } from "./config";

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password);
  return credential.user;
}

export async function registerCitizen(params: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  zone?: string;
}): Promise<User> {
  const cleanEmail = params.email.trim();
  const cleanName = params.name.trim();
  const cleanPhone = params.phone?.trim() ?? "";

  const credential = await createUserWithEmailAndPassword(
    getFirebaseAuth(),
    cleanEmail,
    params.password
  );

  await updateProfile(credential.user, { displayName: cleanName });

  await setDoc(doc(getFirestoreDb(), "users", credential.user.uid), {
    uid: credential.user.uid,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    role: "citizen" satisfies UserRole,
    zone: params.zone ?? "Lince",
    createdAt: serverTimestamp(),
  });

  return credential.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(getFirebaseAuth());
}

export async function sendResetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(getFirebaseAuth(), email.trim());
}

/** Reads the user's Custom Claim `role` first, falling back to `users/{uid}` in Firestore. */
export async function resolveUserSessionProfile(user: User): Promise<UserProfile> {
  const token = await user.getIdTokenResult();
  const claimRole = token.claims.role ? normalizeUserRole(token.claims.role) : null;

  try {
    const userDoc = await getDoc(doc(getFirestoreDb(), "users", user.uid));
    if (userDoc.exists()) {
      const data = userDoc.data();
      const docRole = normalizeUserRole(data.role);
      return {
        uid: user.uid,
        name: typeof data.name === "string" && data.name.trim() ? data.name : user.displayName ?? "Vecino",
        email: typeof data.email === "string" ? data.email : user.email ?? "",
        phone: typeof data.phone === "string" ? data.phone : undefined,
        zone: typeof data.zone === "string" ? data.zone : "Lince",
        role: claimRole ?? docRole,
        crewId: typeof data.crewId === "string" ? data.crewId : undefined,
      };
    }
  } catch {
    // Fallback to Auth profile fields if Firestore user document is unavailable.
  }

  return {
    uid: user.uid,
    name: user.displayName ?? "Vecino",
    email: user.email ?? "",
    zone: "Lince",
    role: claimRole ?? "citizen",
  };
}

export function getFirebaseAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Correo o contraseña incorrectos.";
    case "auth/invalid-email":
      return "Ingresa un correo electrónico válido.";
    case "auth/email-already-in-use":
      return "Ya existe una cuenta registrada con este correo.";
    case "auth/weak-password":
      return "La contraseña debe tener al menos 6 caracteres.";
    case "auth/too-many-requests":
      return "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.";
    case "auth/network-request-failed":
      return "Sin conexión a internet. Verifica tu red.";
    default:
      return error instanceof Error && error.message
        ? error.message
        : "Ocurrió un error al autenticar. Inténtalo nuevamente.";
  }
}

export function subscribeAuthState(callback: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(getFirebaseAuth(), callback);
}
