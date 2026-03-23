"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getAuthState, type AuthState, type CurrentUserProfile } from "../../lib/auth";

type AuthContextValue = {
  authState: AuthState | null;
  profile: CurrentUserProfile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshProfile() {
    setLoading(true);
    try {
      const state = await getAuthState();
      setAuthState(state);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshProfile();
  }, []);

  const profile =
    authState?.status === "SIGNED_IN_WITH_PROFILE" ? authState.profile : null;

  const value = useMemo(
    () => ({
      authState,
      profile,
      loading,
      refreshProfile,
    }),
    [authState, profile, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return ctx;
}