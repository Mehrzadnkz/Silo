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
// src/hooks/useHeartbeat.ts
import { useEffect, useRef } from "react";
import { useAuth } from "@/auth";
import { sendHeartbeat } from "@/auth/services/auth.service";

export function useHeartbeat() {
  const { isAuthenticated } = useAuth();
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    if (intervalRef.current) return;

    const timeout = setTimeout(() => {
      sendHeartbeat();
      intervalRef.current = window.setInterval(sendHeartbeat, 60_000);
    }, 5000);

    return () => {
      clearTimeout(timeout);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isAuthenticated]);
}
