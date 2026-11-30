// @Cspell:disable
// =====================================================================
// useOtpForm.ts
// All the logic of the OTP page: typing the 6 digit code, checking it,
// the 60 second resend timer and the "resend code" button.
// Otp.tsx only draws the UI and uses this hook.
//
// The OTP page needs { userId, phone } from the page before it
// (register or login). They arrive through the router "location.state".
// =====================================================================
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";
import { verifyOtp, sendOtp } from "../services/otp.service";
import type { AuthError } from "../types/auth";

// Data passed from the previous page
interface OtpState {
  userId: string;
  phone: string;
}

export function useOtpForm() {
  const { t } = useTranslation(); // t() = translate a text key
  const navigate = useNavigate(); // used to change the page
  const location = useLocation(); // gives access to the passed state

  const state = (location.state as OtpState) || null;

  // If someone opens /otp directly (no state), send them to register
  useEffect(() => {
    if (!state?.userId) navigate("/register", { replace: true });
  }, [state, navigate]);

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false); // true while calling the server
  const [errors, setErrors] = useState<AuthError>({});

  // Seconds left until the user may request a new code.
  // Starts at 60 because a code was just sent.
  const [resendTimer, setResendTimer] = useState(60);
  useEffect(() => {
    if (resendTimer <= 0) return;
    // Count down one second at a time
    const timer = setTimeout(() => setResendTimer((v) => v - 1), 1000);
    return () => clearTimeout(timer); // cleanup when the value changes
  }, [resendTimer]);

  // The server answers in English. This converts those messages
  // into translated texts that fit the language of the site.
  const mapOtpError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("expired")) return t("errors.codeExpired");
    if (msg.includes("Too many")) return t("errors.tooManyAttempts");
    if (msg.includes("not found")) return t("errors.codeNotFound");
    if (msg.includes("wait")) return t("errors.waitBeforeResend");
    if (msg.includes("SMS")) return t("errors.smsFailed");
    if (msg.includes("banned")) return t("errors.accountBanned");
    if (msg.includes("Invalid code")) return t("errors.invalidCode");
    return t("errors.serverError");
  };

  // Runs when the user presses the "verify" button
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // stop the browser from reloading the page

    // The code must be filled and exactly 6 digits
    const newErrors: AuthError = {};
    if (!code) newErrors.code = t("errors.required");
    else if (!/^\d{6}$/.test(code)) newErrors.code = t("errors.invalidCode");
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;
    if (!state) return;

    setLoading(true);
    try {
      // On success the user is verified AND logged in
      await verifyOtp({ userId: state.userId, code });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setErrors({ code: mapOtpError(err) });
    } finally {
      setLoading(false); // always stop the loading state
    }
  };

  // Runs when the user presses "resend code"
  // (only possible after the timer reached 0)
  const handleResend = async () => {
    if (!state || resendTimer > 0) return;
    try {
      await sendOtp(state.userId);
      setCode(""); // clear the old input
      setErrors({});
      setResendTimer(60); // start the countdown again
    } catch (err) {
      setErrors({ code: mapOtpError(err) });
    }
  };

  return {
    phone: state?.phone || "", // shown on the page: "code sent to +98..."
    code,
    loading,
    errors,
    resendTimer,
    // Keep only digits and at most 6 characters
    setCode: (v: string) => {
      setCode(v.replace(/\D/g, "").slice(0, 6));
      if (errors.code) setErrors((p) => ({ ...p, code: undefined }));
    },
    handleSubmit,
    handleResend,
  };
}
