// =====================================================================
// otp.lib.js
// Shared settings and helper functions for the OTP (one-time password)
// system.
//
// WHY is this a separate file?
// PocketBase runs every route handler in its own isolated JavaScript
// context. A handler cannot see variables or functions that are declared
// at the top of otp.pb.js. Anything that must be shared has to live in a
// module and be loaded with require() INSIDE the handler.
//
// This file does NOT end with ".pb.js" on purpose, so PocketBase does not
// run it by itself. It is only loaded when otp.pb.js calls require().
// =====================================================================

// How long a code stays valid (2 minutes, in milliseconds)
const OTP_TTL_MS = 2 * 60 * 1000;

// How many wrong codes are allowed before the code is thrown away
const MAX_ATTEMPTS = 5;

// Minimum wait time between two "send code" requests for the same user
const RESEND_COOLDOWN_MS = 60 * 1000;

// SMS switch:
//   true  = DO NOT send real SMS, only print the code in the PocketBase
//           terminal (use this while developing)
//   false = send real SMS through Kavenegar (use this in production)
// IMPORTANT: set this to false before going live, otherwise login codes
// are visible in the server log.
const SMS_DISABLED = false;

// Convert a PocketBase date string into a number (milliseconds).
// PocketBase stores dates like "2026-01-01 10:00:00.000Z" (with a space),
// but JavaScript only understands the "T" format, so we replace the space.
function parseDate(value) {
  return new Date(String(value).replace(" ", "T")).getTime();
}

// Find the newest OTP record that belongs to a user.
// We sort by "expires" (newest first) because a newer code always
// expires later than an older one.
// Returns the record, or null when the user has no code yet.
function latestOtp(userId) {
  const list = $app.findRecordsByFilter(
    "otp_codes", // collection name
    "user_id = {:userId}", // filter (the {:userId} part is filled safely below)
    "-expires", // sort: newest first
    1, // limit: only one record
    0, // offset: start from the beginning
    { userId }, // values for the placeholders in the filter
  );
  return list.length > 0 ? list[0] : null;
}

// Deliver the code to the user.
// Returns true when delivery worked, false when it failed.
function deliverOtp(phone, code) {
  // Development mode: no SMS, just print the code in the terminal
  if (SMS_DISABLED) {
    console.log("[DEV OTP]", phone, code);
    return true;
  }

  // Production mode: read the Kavenegar settings from environment variables.
  // On Windows set them before starting the server, for example:
  //   set KAVENEGAR_KEY=your_key
  //   set KAVENEGAR_TEMPLATE=your_template_name
  // const key = $os.getenv("KAVENEGAR_KEY");
  // const template = $os.getenv("KAVENEGAR_TEMPLATE");
  // if (!key || !template) return false;

  // Kavenegar expects the number without the leading "+"
  // const receptor = phone.replace(/^\+/, "");

  const res = $http.send({
    url: `https://api.sms.ir/v1/send/verify`,
    method: "POST",
    timeout: 15, // seconds
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": "qPpwTLRL0oMy7rJIiA5odhZmZAkpXYuHCO9zb7ZYAOGkre6g",
      Accept: "application/json",
    },
    body: JSON.stringify({
      mobile: "09114145324",
      templateId: "123456",
      parameters: [
        {
          name: "Code",
          value: "12345",
        },
      ],
    }),
  });
  console.log("[OTP]", phone, code);
  
  return res.statusCode === 200;
}

// Make these things available to other files that call require()
module.exports = {
  OTP_TTL_MS,
  MAX_ATTEMPTS,
  RESEND_COOLDOWN_MS,
  parseDate,
  latestOtp,
  deliverOtp,
};
