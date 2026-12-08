// =====================================================================
// useAdminTickets.ts
// Loads every ticket for the admin panel and keeps the list in sync after
// an update, so the detail pane and the counts never drift apart.
// =====================================================================
import { useCallback, useEffect, useState } from "react";
import {
  listAllTickets,
  updateTicket,
  type Ticket,
  type TicketChanges,
} from "@/services/tickets.service";

export function useAdminTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const data = await listAllTickets();
        if (!active) return;
        setTickets(data);
        setFailed(false);
      } catch {
        if (!active) return;
        setFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const refresh = useCallback(() => {
    setLoading(true);
    setFailed(false);
    setReloadKey((key) => key + 1);
  }, []);

  const saveTicket = useCallback(
    async (id: string, changes: TicketChanges) => {
      const updated = await updateTicket(id, changes);

      setTickets((current) =>
        current.map((ticket) =>
          ticket.id === id ? { ...ticket, ...updated } : ticket,
        ),
      );

      return updated;
    },
    [],
  );

  return { tickets, loading, failed, refresh, saveTicket };
}
