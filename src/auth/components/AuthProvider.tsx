/* eslint-disable react-hooks/set-state-in-effect */
// @Cspell:disable
// =====================================================================
// AuthProvider.tsx
// Keeps "who is logged in" in React state and shares it with every
// component through a Context (read it with the useAuth hook).
//
// It also validates the session with the server:
//   - once when the site loads
//   - again every time the user comes back to the browser tab
// While the first check runs, "loading" is true, so protected pages do
// not show (possibly edited) data.
// =====================================================================
import { createContext, useEffect, useState, type ReactNode } from "react";
import { pb } from "../lib/pocketbase";
import {
  getCurrentUser,
  logout as logoutFn,
  validateSession,
} from "../services/auth.service";
import type { AuthUser } from "../types/auth";

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean; // true while the first server check is running
  logout: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Start with what is in memory (restored from the cookies)
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser());

  // Loading only matters when there is a token that must be checked
  const [loading, setLoading] = useState<boolean>(() => !!pb.authStore.token);

  // Keep React state in sync with PocketBase (login, logout, refresh)
  useEffect(() => {
    const unsubscribe = pb.authStore.onChange(() => {
      setUser(getCurrentUser());
    });
    return unsubscribe;
  }, []);

  // Check the session with the server
  useEffect(() => {
    let active = true; // avoids updating state after unmount

    const check = async () => {
      const verifiedUser = await validateSession();
      if (!active) return;
      setUser(verifiedUser);
      setLoading(false);
    };

    // First check when the site loads
    if (pb.authStore.token) void check();
    else setLoading(false);

    // Check again when the user returns to this tab. This also catches
    // a logout done in another tab or a cookie edited in DevTools.
    const onFocus = () => {
      if (pb.authStore.token) void check();
    };
    window.addEventListener("focus", onFocus);

    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const logout = () => {
    logoutFn();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
