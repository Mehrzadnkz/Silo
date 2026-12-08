// =====================================================================
// sessions.pb.js
// ---------------------------------------------------------------------
// Per-device sessions for the "Silo" accounts collection.
//
// WHY THIS FILE EXISTS
//   PocketBase keeps ONE tokenKey per account, so revoking a single
//   device is not something the token itself can express. This hook adds
//   a "sessions" row per browser:
//
//     - the client generates a random session key once and keeps it in
//       localStorage (src/auth/lib/session.ts),
//     - every request carries it as the "X-Session-Key" header,
//     - the middleware below rejects a request whose session is revoked,
//     - therefore revoking one row logs that one device out on its next
//       request, without touching the other devices.
//
// ROUTES
//   POST /api/sessions/register    { sessionKey }
//   POST /api/sessions/list        {}
//   POST /api/sessions/revoke      { sessionId }
//   POST /api/sessions/revoke-all  {}
//
// RULES OF THUMB FOR THIS FILE (learned the hard way):
//   * Everything is inline. A helper function declared at the top of a
//     .pb.js file is NOT visible inside routerUse / routerAdd callbacks.
//   * No trailing commas in function calls: the embedded JS engine
//     rejects them and the whole file (so every custom route) is dropped.
//   * e.next() never sits inside a try/catch, otherwise an error from the
//     handler is re-entered and the response ends up empty.
//   * Auth comes from e.requestInfo().auth, not from $apis.requireAuth():
//     that middleware stopped the rest of this file from registering.
//   * $app.findRecordsByFilter is used instead of findFirstRecordByData /
//     findRecordById: those throw when nothing matches and PocketBase
//     turns the thrown Go error into a 404 for the whole request.
// =====================================================================

// ---------------------------------------------------------------------
// MIDDLEWARE: reject revoked sessions on every API request
// ---------------------------------------------------------------------
routerUse((e) => {
  if (e.request.method === "OPTIONS") return e.next();

  var path = "";
  try {
    path = e.request.url.path;
  } catch (_) {}

  if (!path || path.indexOf("/api/") !== 0) return e.next();

  // A device that was kicked out must still be able to sign in again.
  if (path.indexOf("/auth-with-password") >= 0) return e.next();

  var key = "";
  try {
    key = String(e.request.header.get("X-Session-Key") || "").trim();
  } catch (_) {}
  if (!key) return e.next();

  var session = null;
  try {
    var found = $app.findRecordsByFilter("sessions", 'session_key = "' + key + '"', "", 1, 0);
    if (found && found.length > 0) session = found[0];
  } catch (_) {
    session = null;
  }
  if (!session) return e.next();

  var revoked = false;
  try {
    revoked = session.getBool("revoked") === true;
  } catch (_) {}

  if (revoked) {
    return e.json(401, {
      code: 401,
      message: "This session was signed out. Please sign in again."
    });
  }

  // Keep "last seen" fresh without writing on every single request.
  try {
    var previous = session.getString("last_seen");
    var previousMs = previous ? new Date(previous.replace(" ", "T")).getTime() : 0;
    if (!previousMs || Date.now() - previousMs > 60000) {
      session.set("last_seen", new Date().toISOString().replace("T", " "));
      $app.save(session);
    }
  } catch (err) {
    console.log("[SESSIONS] last_seen update skipped:", err);
  }

  return e.next();
});

// ---------------------------------------------------------------------
// TEMPORARY DEBUG ROUTE - remove before shipping.
// ---------------------------------------------------------------------
routerAdd("POST", "/api/sessions/debug", (e) => {
  var out = { step: "start" };
  var info = e.requestInfo();
  out.hasAuth = !!info.auth;

  out.step = "collection";
  try {
    var col = $app.findCollectionByNameOrId("sessions");
    out.collection = col ? col.name : null;
  } catch (err) {
    out.collectionError = String(err);
  }

  out.step = "filter";
  try {
    var rows = $app.findRecordsByFilter("sessions", 'session_key = "debug-none"', "", 1, 0);
    out.rows = rows ? rows.length : -1;
  } catch (err) {
    out.filterError = String(err);
  }

  out.step = "create";
  try {
    var record = new Record($app.findCollectionByNameOrId("sessions"));
    record.set("session_key", "debug-key-" + Date.now());
    record.set("user", info.auth ? info.auth.id : "");
    $app.save(record);
    out.created = record.id;
  } catch (err) {
    out.createError = String(err);
  }

  out.step = "done";
  return e.json(200, out);
});

// ---------------------------------------------------------------------
// POST /api/sessions/register
// Creates (or refreshes) the row that represents this browser.
// ---------------------------------------------------------------------
routerAdd("POST", "/api/sessions/register", (e) => {
  var info = e.requestInfo();
  var auth = info.auth;
  if (!auth) return e.json(401, { message: "Unauthorized" });

  var key = String((info.body || {}).sessionKey || "").trim();
  if (key.length < 16) return e.json(400, { message: "Invalid session key" });

  // Device detection from the User-Agent header.
  var ua = "";
  try {
    ua = e.request.header.get("User-Agent") || "";
  } catch (_) {}

  var os = "Unknown";
  var browser = "Unknown";

  if (/Windows NT/i.test(ua)) os = "Windows";
  else if (/Macintosh|Mac OS X/i.test(ua)) os = "Apple";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = "Safari";
  else if (/Opera|OPR\//i.test(ua)) browser = "Opera";

  var ip = "";
  try {
    if (e.httpContext && typeof e.httpContext.realIP === "function") {
      ip = e.httpContext.realIP() || "";
    }
  } catch (_) {}

  var session = null;
  try {
    var matches = $app.findRecordsByFilter("sessions", 'session_key = "' + key + '"', "", 1, 0);
    if (matches && matches.length > 0) session = matches[0];
  } catch (_) {
    session = null;
  }

  if (session && session.getString("user") !== auth.id) {
    return e.json(409, { message: "Session key already in use" });
  }

  if (!session) {
    session = new Record($app.findCollectionByNameOrId("sessions"));
    session.set("session_key", key);
    session.set("user", auth.id);
  }

  session.set("os", os);
  session.set("browser", browser);
  session.set("ip", ip);
  session.set("last_seen", new Date().toISOString().replace("T", " "));

  try {
    $app.save(session);
  } catch (err) {
    console.log("[SESSIONS] register error:", String(err));
    return e.json(500, { message: "Could not register the session" });
  }

  return e.json(200, { ok: true, id: session.id });
});

// ---------------------------------------------------------------------
// POST /api/sessions/list
// ---------------------------------------------------------------------
routerAdd("POST", "/api/sessions/list", (e) => {
  var info = e.requestInfo();
  var auth = info.auth;
  if (!auth) return e.json(401, { message: "Unauthorized" });

  var currentKey = String(e.request.header.get("X-Session-Key") || "").trim();

  var records = [];
  try {
    records = $app.findRecordsByFilter("sessions", 'user = "' + auth.id + '" && revoked = false', "-last_seen", 100, 0);
  } catch (err) {
    console.log("[SESSIONS] list error:", err);
    return e.json(500, { message: "Could not load the sessions" });
  }

  var items = [];
  for (var i = 0; i < records.length; i++) {
    var record = records[i];
    items.push({
      id: record.id,
      os: record.getString("os"),
      browser: record.getString("browser"),
      ip: record.getString("ip"),
      location: record.getString("location"),
      last_seen: record.getString("last_seen"),
      created: record.getString("created"),
      is_current: record.getString("session_key") === currentKey
    });
  }

  return e.json(200, { items: items });
});

// ---------------------------------------------------------------------
// POST /api/sessions/revoke  { sessionId }
// ---------------------------------------------------------------------
routerAdd("POST", "/api/sessions/revoke", (e) => {
  var info = e.requestInfo();
  var auth = info.auth;
  if (!auth) return e.json(401, { message: "Unauthorized" });

  var sessionId = String((info.body || {}).sessionId || "").trim();
  if (!sessionId) return e.json(400, { message: "sessionId is missing" });

  var session = null;
  try {
    var rows = $app.findRecordsByFilter("sessions", 'id = "' + sessionId + '"', "", 1, 0);
    if (rows && rows.length > 0) session = rows[0];
  } catch (_) {
    session = null;
  }

  if (!session) return e.json(404, { message: "Session not found" });

  if (session.getString("user") !== auth.id) {
    return e.json(403, { message: "This session belongs to another account" });
  }

  var currentKey = String(e.request.header.get("X-Session-Key") || "").trim();
  var signedOutCurrent = session.getString("session_key") === currentKey;

  session.set("revoked", true);
  try {
    $app.save(session);
  } catch (err) {
    console.log("[SESSIONS] revoke error:", err);
    return e.json(500, { message: "Could not sign the session out" });
  }

  return e.json(200, { ok: true, signedOutCurrent: signedOutCurrent });
});

// ---------------------------------------------------------------------
// POST /api/sessions/revoke-all
// Signs every device of the account out, including the caller.
// ---------------------------------------------------------------------
routerAdd("POST", "/api/sessions/revoke-all", (e) => {
  var info = e.requestInfo();
  var auth = info.auth;
  if (!auth) return e.json(401, { message: "Unauthorized" });

  var records = [];
  try {
    records = $app.findRecordsByFilter("sessions", 'user = "' + auth.id + '" && revoked = false', "", 0, 0);
  } catch (err) {
    console.log("[SESSIONS] revoke-all error:", err);
    return e.json(500, { message: "Could not load the sessions" });
  }

  var count = 0;
  for (var i = 0; i < records.length; i++) {
    records[i].set("revoked", true);
    try {
      $app.save(records[i]);
      count += 1;
    } catch (_) {}
  }

  return e.json(200, { ok: true, signedOut: count });
});
