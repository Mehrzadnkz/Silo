// =====================================================================
// index.ts
// The single "front door" of the auth folder.
// Other parts of the app import everything auth-related from here:
//   import { useAuth, LoginPage } from "@/auth";
// =====================================================================

// Lib: the shared PocketBase client
export { pb } from "./lib/pocketbase";

// Services: functions that talk to the server
export * from "./services/auth.service";
export * from "./services/otp.service";

// Components: login state for React
export { AuthProvider, AuthContext } from "./components/AuthProvider";
export { useAuth } from "./components/useAuth";
export { default as ProtectedRoute } from "./components/ProtectedRoute";
export { default as GuestRoute } from "./components/GuestRoute";

// Hooks: the logic of each form
export { useLoginForm } from "./hooks/useLoginForm";
export { useRegisterForm } from "./hooks/useRegisterForm";
export { useOtpForm } from "./hooks/useOtpForm";

// Pages (file names must match exactly, including capital letters)
export { default as LoginPage } from "./pages/Login";
export { default as RegisterPage } from "./pages/Register";
export { default as OtpPage } from "./pages/Otp";

// Types
export type {
  AuthUser,
  AuthError,
  RegisterPayload,
  RegisterResult,
  LoginPayload,
  LoginResult,
  OtpVerifyPayload,
  OtpVerifyResponse,
} from "./types/auth";
