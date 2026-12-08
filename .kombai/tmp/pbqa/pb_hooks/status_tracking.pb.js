// =====================================================================
// status_tracking.pb.js
// ---------------------------------------------------------------------
// Keeps the "status" field (true = online, false = offline) up to date.
//
// STRATEGY:
//   - The frontend sends a "heartbeat" request every 60 seconds while
//     the user is active (tab focused, mouse moving, etc.).
//   - This hook updates "last_activity" and sets "status = true".
//   - A cron job runs every minute and sets "status = false" for any
//     user whose "last_activity" is older than 5 minutes.
//
// WHY NOT DO IT ENTIRELY ON THE FRONTEND?
//   A malicious client could fake "I'm online" forever.
//   Server-side tracking with a heartbeat is more reliable.
//
// COLLECTION FIELDS NEEDED:
//   - status         (Bool) -> already exists in your schema
//   - last_activity  (Date) -> NEW, must be added to the collection
// =====================================================================

// ---------------------------------------------------------------------
// ROUTE: POST /api/heartbeat
// ---------------------------------------------------------------------
// The frontend calls this every ~60 seconds while the user is active.
// Body: { userId: "..." }
// ---------------------------------------------------------------------
routerAdd("POST", "/api/heartbeat", (e) => {
    // CORS headers (same pattern as otp.pb.js).
    e.response.header().set("Access-Control-Allow-Origin", "http://localhost:5173");
    e.response.header().set("Access-Control-Allow-Methods", "POST, OPTIONS");
    e.response.header().set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  
    if (e.request.method === "OPTIONS") {
      return e.noContent(204);
    }
  
    const body = e.requestInfo().body || {};
    const userId = String(body.userId || "").trim();
    if (!userId) throw new BadRequestError("Invalid request: userId is missing");
  
    let user;
    try {
      user = $app.findRecordById("accounts", userId);
    } catch (_) {
      throw new BadRequestError("User not found");
    }
  
    // Mark the user as online and record the current time.
    user.set("status", true);
    user.set("last_activity", new Date().toISOString());
    $app.save(user);
  
    return e.json(200, { ok: true });
  });
  
  // ---------------------------------------------------------------------
  // CRON JOB: runs every minute.
  // ---------------------------------------------------------------------
  // Any user whose "last_activity" is older than 5 minutes is marked
  // as offline (status = false).
  // ---------------------------------------------------------------------
  cronAdd("mark_offline_users", "* * * * *", () => {
    // 5 minutes in milliseconds.
    const OFFLINE_THRESHOLD_MS = 5 * 60 * 1000;
    const now = Date.now();
  
    // Find all users who are currently marked as online.
    const users = $app.findRecordsByFilter(
      "accounts",
      "status = true",
      "", // no specific sort
      0,  // no limit
      0,  // no offset
      {},
    );
  
    for (const user of users) {
      // Read the last activity timestamp. PocketBase stores dates as
      // strings like "2026-01-01 10:00:00.000Z" (with a space).
      const lastActivityStr = user.getString("last_activity");
      if (!lastActivityStr) {
        // No activity recorded: mark offline immediately.
        user.set("status", false);
        $app.save(user);
        continue;
      }
  
      // Convert to a JS Date. Replace the space with "T" for ISO format.
      const lastActivity = new Date(lastActivityStr.replace(" ", "T")).getTime();
      if (now - lastActivity > OFFLINE_THRESHOLD_MS) {
        user.set("status", false);
        $app.save(user);
      }
    }
  });