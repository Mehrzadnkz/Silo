// =====================================================================
// avatar.pb.js
// ---------------------------------------------------------------------
// A custom route that downloads an image from a URL and saves it as
// the user's avatar in PocketBase.
//
// ROUTE: POST /api/set-avatar-from-url
// BODY: { userId: "...", url: "https://example.com/image.jpg" }
// =====================================================================
routerAdd("POST", "/api/set-avatar-from-url", (e) => {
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
      const url = String(body.url || "").trim();
  
      if (!userId || !url) {
        return e.json(400, { ok: false, error: "userId and url are required" });
      }
  
      // Check if the URL looks like a valid image link
      if (!/^https?:\/\//i.test(url)) {
        return e.json(400, { ok: false, error: "Invalid URL format" });
      }
  
      // Find the user record
      let user;
      try {
        user = $app.findRecordById("accounts", userId);
      } catch (_) {
        return e.json(404, { ok: false, error: "User not found" });
      }
  
      // -----------------------------------------------------------------
      // STEP 1: Download the image from the URL.
      // -----------------------------------------------------------------
      const res = $http.send({
        url: url,
        method: "GET",
        timeout: 15,
      });
  
      if (res.statusCode !== 200) {
        return e.json(400, { ok: false, error: "Failed to download image" });
      }
  
      // -----------------------------------------------------------------
      // STEP 2: Ensure the downloaded content is actually an image.
      // -----------------------------------------------------------------
      // PocketBase may return headers in different formats, so we
      // convert whatever we get into a safe string to prevent crashes.
      let contentType = "";
      try {
        const rawType =
          res.headers["Content-Type"] ||
          res.headers["content-type"] ||
          res.headers["Content-type"] ||
          "";
        
        if (Array.isArray(rawType)) {
          contentType = String(rawType[0] || "");
        } else {
          contentType = String(rawType || "");
        }
      } catch (_) {
        contentType = "";
      }
  
      if (!contentType.startsWith("image/")) {
        return e.json(400, { ok: false, error: "URL does not point to a valid image" });
      }
  
      // -----------------------------------------------------------------
      // STEP 3: Determine the file extension based on the content type.
      // -----------------------------------------------------------------
      let extension = "jpg";
      if (contentType.includes("png")) extension = "png";
      else if (contentType.includes("webp")) extension = "webp";
      else if (contentType.includes("gif")) extension = "gif";
  
      // -----------------------------------------------------------------
      // STEP 4: Save the downloaded bytes as a file in PocketBase.
      // -----------------------------------------------------------------
      const fileName = `avatar_${Date.now()}.${extension}`;
      const file = $filesystem.fileFromBytes(res.body, fileName);
      user.set("avatar", file);
      $app.save(user);
  
      return e.json(200, {
        ok: true,
        avatar: user.getString("avatar"),
      });
    } catch (err) {
      console.log("[AVATAR URL] Error:", err);
      return e.json(500, { ok: false, error: "Internal error" });
    }
  });