import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type Unsubscribe,
  type User,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { USER_ROLES, type UserRole } from "@/domain/report";
import { getFirebaseAuth, getFirestoreDb } from "./config";

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
  return credential.user;
}

export async function registerCitizen(params: {
  name: string;
  email: string;
  password: string;
  zone?: string;
}): Promise<User> {
  const credential = await createUserWithEmailAndPassword(
    getFirebaseAuth(),
    params.email,
    params.password
  );

  await updateProfile(credential.user, { displayName: params.name });

  await setDoc(doc(getFirestoreDb(), "users", credential.user.uid), {
    uid: credential.user.uid,
    name: params.name,
    email: params.email,
    role: "citizen" satisfies UserRole,
    zone: params.zone ?? "Lince",
    createdAt: serverTimestamp(),
  });

  return credential.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(getFirebaseAuth());
}

/** Reads the user's Custom Claim `role`, defaulting safely to `citizen`. */
export async function getUserRole(user: User): Promise<UserRole> {
  const token = await user.getIdTokenResult();
  const claim = token.claims.role;
  if (typeof claim === "string" && (USER_ROLES as readonly string[]).includes(claim)) {
    return claim as UserRole;
  }
  return "citizen";
}

export function subscribeAuthState(callback: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(getFirebaseAuth(), callback);
}
