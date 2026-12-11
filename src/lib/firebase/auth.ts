import { deleteApp, initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type Unsubscribe,
  type User,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  ChangePasswordInputSchema,
  DEFAULT_CUSCO_DISTRICT,
  normalizeCuscoZone,
  normalizeUserRole,
  UpdateProfileInputSchema,
  type ChangePasswordInput,
  type UpdateProfileInput,
  type UserProfile,
} from "@/domain/report";
import { getFirebaseAuth, getFirestoreDb, getPublicFirebaseConfig } from "./config";

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password);
  return credential.user;
}

export async function signInWithGoogle(): Promise<{ user: User; profile: UserProfile }> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  const credential = await signInWithPopup(getFirebaseAuth(), provider);
  const { user } = credential;
  const db = getFirestoreDb();
  const userRef = doc(db, "users", user.uid);
  const existing = await getDoc(userRef);

  if (!existing.exists()) {
    const displayName = user.displayName?.trim() || "Vecino";
    const email = user.email ?? "";
    const photoUrl = user.photoURL ?? "";

    await setDoc(userRef, {
      uid: user.uid,
      email,
      nombre: displayName,
      name: displayName,
      fotoUrl: photoUrl,
      role: "vecino",
      zone: DEFAULT_CUSCO_DISTRICT,
      createdAt: serverTimestamp(),
    });
  }

  const profile = await resolveUserSessionProfile(user);
  return { user, profile };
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
    nombre: cleanName,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    fotoUrl: credential.user.photoURL ?? "",
    role: "vecino",
    zone: params.zone?.trim() || DEFAULT_CUSCO_DISTRICT,
    createdAt: serverTimestamp(),
  });

  return credential.user;
}

/**
 * Creates a crew account using a secondary Firebase App instance so the
 * currently authenticated admin session is never interrupted or replaced.
 */
export async function createCrewAccountByAdmin(params: {
  name: string;
  email: string;
  password: string;
  crewId: string;
  phone?: string;
  zone?: string;
}): Promise<UserProfile> {
  const cleanName = params.name.trim();
  const cleanEmail = params.email.trim();
  const cleanPhone = params.phone?.trim() ?? "";

  const secondaryApp = initializeApp(
    getPublicFirebaseConfig(),
    `secondary-crew-creator-${Date.now()}`
  );
  const secondaryAuth = getAuth(secondaryApp);

  let createdUid = "";
  try {
    const credential = await createUserWithEmailAndPassword(
      secondaryAuth,
      cleanEmail,
      params.password
    );
    await updateProfile(credential.user, { displayName: cleanName });
    createdUid = credential.user.uid;
    await signOut(secondaryAuth);
  } finally {
    await deleteApp(secondaryApp);
  }

  await setDoc(doc(getFirestoreDb(), "users", createdUid), {
    uid: createdUid,
    nombre: cleanName,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    fotoUrl: "",
    role: "cuadrilla",
    crewId: params.crewId,
    zone: normalizeCuscoZone(params.zone),
    createdAt: serverTimestamp(),
  });

  return {
    uid: createdUid,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    zone: normalizeCuscoZone(params.zone),
    role: "crew",
    crewId: params.crewId,
  };
}

/** Updates a user's assigned Cusco district in Firestore `users/{uid}` (admin action). */
export async function updateUserZoneByAdmin(uid: string, zone: string): Promise<void> {
  const normalizedZone = normalizeCuscoZone(zone);
  await updateDoc(doc(getFirestoreDb(), "users", uid), {
    zone: normalizedZone,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Assigns or moves an existing user (either promoting a `vecino` or reassigning a `cuadrilla`
 * member) to `crewId` with a normalized Cusco district in Firestore `users/{uid}` (admin action).
 */
export async function assignUserToCrewByAdmin(params: {
  uid: string;
  crewId: string;
  zone?: string;
}): Promise<void> {
  const cleanCrewId = params.crewId.trim();
  if (!cleanCrewId) {
    throw new Error("Selecciona una cuadrilla válida.");
  }
  const normalizedZone = normalizeCuscoZone(params.zone);
  await updateDoc(doc(getFirestoreDb(), "users", params.uid), {
    role: "cuadrilla",
    crewId: cleanCrewId,
    zone: normalizedZone,
    updatedAt: serverTimestamp(),
  });
}

/** Promotes an existing citizen (`vecino`) user to `cuadrilla` in Firestore `users/{uid}` (admin action). */
export async function promoteCitizenToCrewByAdmin(params: {
  uid: string;
  crewId: string;
  zone: string;
}): Promise<void> {
  return assignUserToCrewByAdmin(params);
}

function mapUserDocToProfile(id: string, data: Record<string, unknown>, fallbackName: string): UserProfile {
  return {
    uid: id,
    name:
      typeof data.nombre === "string" && data.nombre.trim()
        ? data.nombre
        : typeof data.name === "string" && data.name.trim()
          ? data.name
          : fallbackName,
    email: String(data.email ?? ""),
    phone: typeof data.phone === "string" ? data.phone : undefined,
    zone: normalizeCuscoZone(typeof data.zone === "string" ? data.zone : null),
    role: normalizeUserRole(data.role),
    crewId: typeof data.crewId === "string" ? data.crewId : undefined,
  };
}

export function subscribeCrewAccounts(
  onData: (accounts: UserProfile[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(getFirestoreDb(), "users"),
    where("role", "in", ["cuadrilla", "crew"])
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((item) => mapUserDocToProfile(item.id, item.data(), "Operario"))
        .sort((a, b) => a.name.localeCompare(b.name, "es"));
      onData(items);
    },
    (error) => onError?.(error)
  );
}

export function subscribeCitizenAccounts(
  onData: (accounts: UserProfile[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(getFirestoreDb(), "users"),
    where("role", "in", ["vecino", "citizen", "ciudadano"])
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((item) => mapUserDocToProfile(item.id, item.data(), "Vecino"))
        .sort((a, b) => a.name.localeCompare(b.name, "es"));
      onData(items);
    },
    (error) => onError?.(error)
  );
}

export async function signOutUser(): Promise<void> {
  await signOut(getFirebaseAuth());
}

export async function sendResetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(getFirebaseAuth(), email.trim());
}

/** Updates the authenticated user's profile in Firebase Auth and Firestore `users/{uid}`. */
export async function updateUserProfileData(
  user: User,
  input: UpdateProfileInput
): Promise<void> {
  const parsed = UpdateProfileInputSchema.parse(input);
  await updateProfile(user, { displayName: parsed.name });

  const db = getFirestoreDb();
  const userRef = doc(db, "users", user.uid);
  const existing = await getDoc(userRef);

  if (existing.exists()) {
    await updateDoc(userRef, {
      nombre: parsed.name,
      name: parsed.name,
      phone: parsed.phone,
      zone: normalizeCuscoZone(parsed.zone),
      updatedAt: serverTimestamp(),
    });
  } else {
    const token = await user.getIdTokenResult();
    const claimRole = token.claims.role ? normalizeUserRole(token.claims.role) : "citizen";
    const firestoreRole =
      claimRole === "admin" ? "admin" : claimRole === "crew" ? "cuadrilla" : "vecino";

    await setDoc(userRef, {
      uid: user.uid,
      email: user.email ?? "",
      nombre: parsed.name,
      name: parsed.name,
      phone: parsed.phone,
      fotoUrl: user.photoURL ?? "",
      role: firestoreRole,
      zone: normalizeCuscoZone(parsed.zone),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

/** Reauthenticates with current password and updates the user's Firebase Auth password. */
export async function changeUserPassword(
  user: User,
  input: ChangePasswordInput
): Promise<void> {
  const parsed = ChangePasswordInputSchema.parse(input);
  if (!user.email) {
    throw new Error("Tu cuenta no tiene un correo electrónico asociado.");
  }

  const credential = EmailAuthProvider.credential(user.email, parsed.currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, parsed.newPassword);
}

/** Reads `users/{uid}` from Firestore and falls back to Custom Claims or Auth fields. */
export async function resolveUserSessionProfile(user: User): Promise<UserProfile> {
  const token = await user.getIdTokenResult();
  const claimRole = token.claims.role ? normalizeUserRole(token.claims.role) : null;

  try {
    const userDoc = await getDoc(doc(getFirestoreDb(), "users", user.uid));
    if (userDoc.exists()) {
      const data = userDoc.data();
      const docRole = normalizeUserRole(data.role);
      const resolvedName =
        typeof data.nombre === "string" && data.nombre.trim()
          ? data.nombre
          : typeof data.name === "string" && data.name.trim()
            ? data.name
            : user.displayName ?? "Vecino";

      return {
        uid: user.uid,
        name: resolvedName,
        email: typeof data.email === "string" ? data.email : user.email ?? "",
        phone: typeof data.phone === "string" ? data.phone : undefined,
        zone: normalizeCuscoZone(typeof data.zone === "string" ? data.zone : null),
        role: docRole !== "citizen" ? docRole : claimRole ?? docRole,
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
    zone: DEFAULT_CUSCO_DISTRICT,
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
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Se cerró la ventana de Google antes de completar el ingreso.";
    case "auth/popup-blocked":
      return "El navegador bloqueó la ventana emergente de Google. Permite popups e inténtalo de nuevo.";
    case "auth/requires-recent-login":
      return "Por seguridad, vuelve a iniciar sesión antes de cambiar tu contraseña.";
    default:
      return error instanceof Error && error.message
        ? error.message
        : "Ocurrió un error al autenticar. Inténtalo nuevamente.";
  }
}

export function subscribeAuthState(callback: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(getFirebaseAuth(), callback);
}
