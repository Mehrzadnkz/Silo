// =====================================================================
// useAuth.ts
// A small hook to read the login state from any component:
//   const { user, isAuthenticated, loading, logout } = useAuth();
// It must be used inside <AuthProvider> (see App.tsx).
// =====================================================================
import { useContext } from "react";
import { AuthContext } from "./AuthProvider";

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
