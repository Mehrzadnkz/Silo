// =====================================================================
// track_login.pb.js
// ---------------------------------------------------------------------
// A custom route that records the client IP and device.
// The frontend calls this AFTER a successful login, so it can never
// interfere with the login response.
//
// ROUTE: POST /api/track-login
// BODY: { userId: "..." }
//
// WHY DO WE SAVE AS A STRING?
//   In this PocketBase version, saving a raw object/array to a JSON
//   field causes "Must be a valid json value" errors or stores the
//   data as ASCII bytes. To avoid this, we store the data as a JSON
//   string (Text) and parse it back on the frontend.
// =====================================================================
routerAdd("POST", "/api/track-login", (e) => {
    // CORS headers
    e.response.header().set("Access-Control-Allow-Origin", "http://localhost:5173");
    e.response.header().set("Access-Control-Allow-Methods", "POST, OPTIONS");
    e.response.header().set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  
    if (e.request.method === "OPTIONS") {
      return e.noContent(204);
    }
  
    try {
      const body = e.requestInfo().body || {};
      const userId = String(body.userId || "").trim();
      if (!userId) {
        return e.json(400, { ok: false, error: "userId is missing" });
      }
  
      let user;
      try {
        user = $app.findRecordById("accounts", userId);
      } catch (_) {
        return e.json(404, { ok: false, error: "User not found" });
      }
  
      // -----------------------------------------------------------------
      // STEP 1: Get the client IP address.
      // -----------------------------------------------------------------
      let ip = "unknown";
      try {
        if (e.httpContext && typeof e.httpContext.realIP === "function") {
          ip = e.httpContext.realIP() || "unknown";
        }
      } catch (_) {}
      if (ip === "unknown") {
        try {
          if (e.httpContext && typeof e.httpContext.remoteIP === "function") {
            ip = e.httpContext.remoteIP() || "unknown";
          }
        } catch (_) {}
      }
      if (ip === "unknown") {
        try {
          if (e.request && e.request.remoteAddr) {
            ip = e.request.remoteAddr || "unknown";
          }
        } catch (_) {}
      }
  
      // -----------------------------------------------------------------
      // STEP 2: Detect the device from the User-Agent.
      // -----------------------------------------------------------------
      let ua = "";
      try {
        if (e.request && e.request.header && typeof e.request.header.get === "function") {
          ua = e.request.header.get("User-Agent") || "";
        }
      } catch (_) {}
      if (!ua) {
        try {
          if (e.request && e.request.headers) {
            ua = e.request.headers["User-Agent"] || e.request.headers["user-agent"] || "";
          }
        } catch (_) {}
      }
  
      let os = "Unknown";
      let browser = "Unknown";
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
  
      // -----------------------------------------------------------------
      // STEP 3: Update "ip_history" (Read string, save string).
      // -----------------------------------------------------------------
      let ipHistory = {};
      try {
        const raw = user.getString("ip_history");
        if (raw) ipHistory = JSON.parse(raw);
      } catch (_) {}
      
      ipHistory[ip] = (ipHistory[ip] || 0) + 1;
      user.set("ip_history", JSON.stringify(ipHistory));
  
      // -----------------------------------------------------------------
      // STEP 4: Update "devices" (Read string, save string).
      // -----------------------------------------------------------------
      let devices = [];
      try {
        const raw = user.getString("devices");
        if (raw) devices = JSON.parse(raw);
        if (!Array.isArray(devices)) devices = [];
      } catch (_) {}
  
      const now = new Date().toISOString();
      const fingerprint = `${os}|${browser}|${ip}`;
      const existingIndex = devices.findIndex(
        (d) => d && `${d.os}|${d.browser}|${d.ip}` === fingerprint,
      );
  
      if (existingIndex >= 0) {
        devices[existingIndex].last_seen = now;
      } else {
        devices.push({
          os, browser, ip,
          location: "Unknown",
          first_seen: now,
          last_seen: now,
        });
      }
  
      if (devices.length > 20) devices = devices.slice(-20);
      user.set("devices", JSON.stringify(devices));
  
      // -----------------------------------------------------------------
      // STEP 5: Save the record.
      // -----------------------------------------------------------------
      try {
        $app.save(user);
      } catch (saveErr) {
        console.log("[TRACK LOGIN] PocketBase Save Error:", saveErr);
        return e.json(500, { ok: false, error: String(saveErr) });
      }
  
      return e.json(200, { ok: true });
    } catch (err) {
      console.log("[TRACK LOGIN] General Error:", err);
      return e.json(500, { ok: false, error: "Internal error" });
    }
  });