// =====================================================================
// useHeartbeat.ts
// Sends a heartbeat to the server every 60 seconds while the tab is
// focused. When the tab loses focus, it stops sending.
// This keeps the "status" field accurate.
//
// The server (status_tracking.pb.js) marks the user as online when a
// heartbeat arrives, and a cron job marks them offline after 5 minutes
// of silence. This makes "status" a reliable indicator of activity.
// =====================================================================
import { useEffect } from "react";
import { useAuth } from "@/auth";
import { sendHeartbeat } from "@/auth/services/auth.service";

const HEARTBEAT_INTERVAL_MS = 60_000;

export function useHeartbeat() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) return;

    let intervalId: number | null = null;

    const stop = () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    const beat = () => {
      void sendHeartbeat();
    };

    const start = () => {
      if (intervalId !== null) return;
      beat();
      intervalId = window.setInterval(beat, HEARTBEAT_INTERVAL_MS);
    };

    const isTabActive = () => document.visibilityState === "visible";

    const sync = () => {
      if (isTabActive()) start();
      else stop();
    };

    sync();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("focus", sync);
    window.addEventListener("blur", sync);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener("blur", sync);
    };
  }, [isAuthenticated]);
}
