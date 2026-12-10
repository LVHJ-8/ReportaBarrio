"use client";

import type { User } from "firebase/auth";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { UserProfile, UserRole } from "@/domain/report";
import {
  resolveUserSessionProfile,
  signOutUser,
  subscribeAuthState,
} from "@/lib/firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase/config";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  role: UserRole | null;
  loading: boolean;
  configured: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  role: null,
  loading: true,
  configured: false,
  refreshProfile: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isFirebaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(configured);

  const loadProfile = useCallback(async (authUser: User | null) => {
    if (!authUser) {
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      const resolved = await resolveUserSessionProfile(authUser);
      setProfile(resolved);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeAuthState((authUser) => {
      setUser(authUser);
      if (!authUser) {
        setProfile(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      void loadProfile(authUser);
    });

    return () => unsubscribe();
  }, [configured, loadProfile]);

  const refreshProfile = useCallback(async () => {
    const activeUser = configured ? getFirebaseAuth().currentUser ?? user : user;
    await loadProfile(activeUser);
  }, [configured, loadProfile, user]);

  const handleSignOut = useCallback(async () => {
    if (!configured) return;
    await signOutUser();
    setUser(null);
    setProfile(null);
  }, [configured]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      role: profile?.role ?? null,
      loading,
      configured,
      refreshProfile,
      signOut: handleSignOut,
    }),
    [configured, handleSignOut, loading, profile, refreshProfile, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
