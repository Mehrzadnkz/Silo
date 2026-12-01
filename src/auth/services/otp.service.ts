// @Cspell:disable
// =====================================================================
// otp.service.ts
// Talks to the two custom PocketBase routes we created in
// pb_hooks/otp.pb.js:
//   /api/send-otp -> ask the server to send a new code
//   /api/verify   -> check the code the user typed
//
// Rule of this project: React components never call PocketBase directly.
// They use the functions from the "services" folder like these ones.
// =====================================================================
import { pb } from "../lib/pocketbase";
import { mapUser, type PBAccount } from "../lib/mapUser";
import type { OtpVerifyPayload, OtpVerifyResponse } from "../types/auth";
import { trackLogin } from "./auth.service";

// Ask the server to create a new 6 digit code and send it to the
// phone number of this user. The code itself is NOT returned here.
export async function sendOtp(userId: string): Promise<void> {
  await pb.send("/api/send-otp", {
    method: "POST",
    body: JSON.stringify({ userId }),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

// Send the code the user typed.
// If it is correct, the server marks the user as verified and returns
// a login token, which we save so the user is logged in.
// If it is wrong, pb.send throws an error (handled by the caller).
export async function verifyOtp(
  payload: OtpVerifyPayload,
): Promise<OtpVerifyResponse> {
  const res = await pb.send("/api/verify", {
    method: "POST",
    body: JSON.stringify({ userId: payload.userId, code: payload.code }),
    headers: { "Content-Type": "application/json" },
  });

  pb.authStore.save(res.data.token, res.data.user);

  // Record the IP and device after OTP verification too.
  void trackLogin(payload.userId);

  return {
    token: res.data.token,
    user: { ...mapUser(res.data.user as PBAccount), verified: true },
  };
}
