// @Cspell:disable
// =====================================================================
// AuthProvider.tsx
// Keeps "who is logged in" in React state and shares it with every
// component through a Context.
//
// IMPORTANT FIX:
//   The previous version caused an infinite loop of "auth-refresh"
//   requests because the onChange listener and the focus event were
//   triggering each other. This version only validates the session
//   ONCE when the app loads and never again automatically.
// =====================================================================
import {
  createContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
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
  loading: boolean;
  logout: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser());
  const [loading, setLoading] = useState<boolean>(() => !!pb.authStore.token);

  // This ref ensures we only run the initial session check ONCE.
  const hasChecked = useRef(false);

  // Keep React state in sync with PocketBase (login, logout)
  useEffect(() => {
    const unsubscribe = pb.authStore.onChange(() => {
      setUser(getCurrentUser());
    });
    return unsubscribe;
  }, []);

  // Initial session validation
  useEffect(() => {
    // If we already checked or there is no token, do nothing.
    if (hasChecked.current || !pb.authStore.token) {
      setLoading(false);
      return;
    }

    hasChecked.current = true;
    let active = true;

    const check = async () => {
      try {
        const verifiedUser = await validateSession();
        if (!active) return;
        setUser(verifiedUser);
      } catch (err) {
        console.error("Session validation failed:", err);
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    void check();

    return () => {
      active = false;
    };
  }, []); // Empty dependency array = run only on mount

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
