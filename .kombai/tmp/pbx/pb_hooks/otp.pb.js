// =====================================================================
// otp.pb.js
// Two custom API routes for phone verification:
//   POST /api/send-otp  -> creates a 6 digit code and sends it
//   POST /api/verify    -> checks the code and logs the user in
//
// Files ending with ".pb.js" inside the pb_hooks folder are loaded
// automatically by PocketBase when the server starts.
// On Windows you must RESTART the server after every change here.
// =====================================================================

// ---------------------------------------------------------------------
// Route 1: send a new code
// The frontend calls this with: { userId: "..." }
// ---------------------------------------------------------------------
routerAdd("POST", "/api/send-otp", (e) => {
  // CORS headers
  e.response.header().set("Access-Control-Allow-Origin", "http://localhost:5173");
  e.response.header().set("Access-Control-Allow-Methods", "POST, OPTIONS");
  e.response.header().set("Access-Control-Allow-Headers", "Content-Type, Authorization");

  
  if (e.request.method === "OPTIONS") {
    return e.noContent(204);
  }

  const lib = require(`${__hooks}/otp.lib.js`);

  const info = e.requestInfo();
  const body = info.body || {};
  const userId = String(body.userId || "").trim();

  if (!userId) {
    throw new BadRequestError("Invalid request: userId is missing");
  }

  let user;
  try {
    user = $app.findRecordById("accounts", userId);
  } catch (_) {
    throw new BadRequestError("User not found");
  }

  if (user.getBool("ban")) throw new ForbiddenError("Account is banned");
  if (user.getBool("verified")) throw new BadRequestError("Already verified");

  const phone = user.getString("phone_number");
  if (!phone) throw new BadRequestError("User has no phone number");

  const last = lib.latestOtp(userId);
  if (last) {
    const createdAt = lib.parseDate(last.getString("expires")) - lib.OTP_TTL_MS;
    if (Date.now() - createdAt < lib.RESEND_COOLDOWN_MS) {
      throw new BadRequestError("Please wait before requesting a new code");
    }
  }

  const code = $security.randomStringWithAlphabet(6, "0123456789");

  const col = $app.findCollectionByNameOrId("otp_codes");
  const rec = new Record(col);
  rec.set("user_id", userId);
  rec.set("code_hash", $security.sha256(code));
  rec.set("expires", new Date(Date.now() + lib.OTP_TTL_MS).toISOString());
  rec.set("attempts", 0);
  $app.save(rec);

  if (!lib.deliverOtp(phone, code)) {
    $app.delete(rec);
    throw new BadRequestError("Failed to send SMS");
  }

  return e.json(200, { ok: true });
});

// ---------------------------------------------------------------------
// Route 2: verify the code
// ---------------------------------------------------------------------
routerAdd("POST", "/api/verify", (e) => {
  e.response.header().set("Access-Control-Allow-Origin", "http://localhost:5173");
  e.response.header().set("Access-Control-Allow-Methods", "POST, OPTIONS");
  e.response.header().set("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (e.request.method === "OPTIONS") {
    return e.noContent(204);
  }

  const lib = require(`${__hooks}/otp.lib.js`);

  const info = e.requestInfo();
  const body = info.body || {};
  const userId = String(body.userId || "").trim();
  const code = String(body.code || "").trim();

  if (!userId || !/^\d{6}$/.test(code)) {
    throw new BadRequestError("Invalid request: userId or code is missing");
  }

  const rec = lib.latestOtp(userId);
  if (!rec) throw new BadRequestError("Code not found, request a new one");

  if (lib.parseDate(rec.getString("expires")) < Date.now()) {
    $app.delete(rec);
    throw new BadRequestError("Code expired");
  }

  const attempts = rec.getInt("attempts");
  if (attempts >= lib.MAX_ATTEMPTS) {
    $app.delete(rec);
    throw new BadRequestError("Too many attempts");
  }

  if ($security.sha256(code) !== rec.getString("code_hash")) {
    rec.set("attempts", attempts + 1);
    $app.save(rec);
    throw new BadRequestError("Invalid code");
  }

  $app.delete(rec);

  let user;
  try {
    user = $app.findRecordById("accounts", userId);
  } catch (_) {
    throw new BadRequestError("User not found");
  }

  if (user.getBool("ban")) throw new ForbiddenError("Account is banned");

  if (!user.getBool("verified")) {
    user.set("verified", true);
    $app.save(user);
  }

  return e.json(200, {
    data: {
      token: user.newAuthToken(),
      user: user.publicExport(),
    },
  });
});