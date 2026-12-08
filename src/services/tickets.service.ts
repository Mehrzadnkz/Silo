// =====================================================================
// tickets.service.ts
// The single place that talks to the "tickets" collection.
// Used by the user's Support page, the dashboard activity list and the
// admin tickets panel, so the filters and field names stay consistent.
// =====================================================================
import { pb } from "@/auth/lib/pocketbase";

export type TicketStatus = "open" | "in_progress" | "close";
export type TicketPriority = "low" | "medium" | "high";

export const TICKET_STATUSES: readonly TicketStatus[] = [
  "open",
  "in_progress",
  "close",
];

export const TICKET_PRIORITIES: readonly TicketPriority[] = [
  "low",
  "medium",
  "high",
];

// The subset of the requester record we show in the admin panel.
// It is available through the "user" expansion on a ticket.
export interface TicketRequester {
  id: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone_number?: string;
}

export interface Ticket {
  id: string;
  user: string;
  subject: string;
  message: string;
  status: TicketStatus;
  priority: TicketPriority;
  created: string;
  updated: string;
  expand?: {
    user?: TicketRequester;
  };
}

export interface TicketInput {
  subject: string;
  message: string;
}

export type TicketChanges = Partial<
  Pick<Ticket, "subject" | "message" | "status" | "priority">
>;

// Quotes and backslashes must be escaped before they go into a
// PocketBase filter string.
function escapeFilterValue(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export async function listUserTickets(userId: string): Promise<Ticket[]> {
  if (!userId) return [];

  return pb.collection("tickets").getFullList<Ticket>({
    filter: `user = "${escapeFilterValue(userId)}"`,
    sort: "-created",
  });
}

// Admin view: every ticket, with the requester record expanded.
export async function listAllTickets(): Promise<Ticket[]> {
  return pb.collection("tickets").getFullList<Ticket>({
    sort: "-created",
    expand: "user",
  });
}

export async function createTicket(input: TicketInput): Promise<Ticket> {
  const userId = pb.authStore.record?.id;
  if (!userId) throw new Error("Not authenticated");

  return pb.collection("tickets").create<Ticket>({
    user: userId,
    subject: input.subject.trim(),
    message: input.message.trim(),
    status: "open",
    priority: "medium",
  });
}

export async function updateTicket(
  id: string,
  changes: TicketChanges,
): Promise<Ticket> {
  return pb.collection("tickets").update<Ticket>(id, changes);
}

// ---------------------------------------------------------------------
// CONVERSATION
// The first message of a ticket lives on the ticket itself (ticket.message).
// Every answer - from the client or from staff - is a ticket_messages row.
// ---------------------------------------------------------------------
export interface TicketMessage {
  id: string;
  ticket: string;
  user: string;
  author: string;
  body: string;
  from_staff: boolean;
  created: string;
  expand?: {
    author?: TicketRequester;
  };
}

export async function listTicketMessages(
  ticketId: string,
): Promise<TicketMessage[]> {
  if (!ticketId) return [];

  return pb.collection("ticket_messages").getFullList<TicketMessage>({
    filter: `ticket = "${escapeFilterValue(ticketId)}"`,
    sort: "created",
  });
}

export async function createTicketMessage(
  ticket: Ticket,
  body: string,
  fromStaff: boolean,
): Promise<TicketMessage> {
  const userId = pb.authStore.record?.id;
  if (!userId) throw new Error("Not authenticated");

  const payload: Record<string, unknown> = {
    ticket: ticket.id,
    user: ticket.user,
    author: userId,
    body: body.trim(),
  };

  // The server only accepts from_staff from a staff account, and rejects
  // the field entirely for clients - so it is omitted instead of sent
  // as false.
  if (fromStaff) payload.from_staff = true;

  return pb
    .collection("ticket_messages")
    .create<TicketMessage>(payload);
}

// Display name for the person who raised a ticket.
export function getRequesterName(ticket: Ticket): string {
  const requester = ticket.expand?.user;

  if (!requester) {
    return ticket.user ? `#${ticket.user.slice(0, 6)}` : "—";
  }

  const fullName = `${requester.first_name ?? ""} ${requester.last_name ?? ""}`.trim();

  return (
    fullName ||
    requester.username ||
    requester.email ||
    requester.phone_number ||
    requester.id
  );
}
