// =====================================================================
// session.ts
// One random key per browser session. It is stored in localStorage and
// sent as the X-Session-Key header on every request, so the server can
// revoke this single device without touching the other ones
// (see PocketBase/pb_hooks/sessions.pb.js).
// =====================================================================
const STORAGE_KEY = "silo_session_key";

function generateKey(): string {
  const webCrypto = globalThis.crypto;

  if (webCrypto?.randomUUID) return webCrypto.randomUUID();

  // Fallback for browsers without randomUUID.
  const bytes = new Uint8Array(16);
  webCrypto.getRandomValues(bytes);

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

export function getSessionKey(): string {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored.length >= 16) return stored;

    const created = generateKey();
    localStorage.setItem(STORAGE_KEY, created);
    return created;
  } catch {
    // localStorage can be blocked (private mode); fall back to memory.
    return generateKey();
  }
}

// Called right after a successful login: a new login always means a new
// session row, even when the same browser was signed in before.
export function rotateSessionKey(): string {
  const created = generateKey();

  try {
    localStorage.setItem(STORAGE_KEY, created);
  } catch {
    // ignore
  }

  return created;
}

export function clearSessionKey(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
