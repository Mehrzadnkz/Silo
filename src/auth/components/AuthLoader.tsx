// =====================================================================
// AuthLoader.tsx
// A full-screen spinner shown while the app checks the login with the
// server. Used by ProtectedRoute and GuestRoute.
// =====================================================================
export default function AuthLoader() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-neutral-100 dark:bg-neutral-900">
      <div className="size-8 animate-spin rounded-full border-4 border-neutral-300 border-t-blue-600 dark:border-neutral-700 dark:border-t-blue-500" />
    </div>
  );
}