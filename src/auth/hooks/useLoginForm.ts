// @Cspell:disable
// =====================================================================
// useLoginForm.ts
// All the logic of the login page (state, validation, API call).
// Login.tsx only draws the UI and uses this hook.
// =====================================================================
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { login } from "../services/auth.service";
import type { AuthError } from "../types/auth";

export function useLoginForm() {
  const { t } = useTranslation(); // t() = translate a text key
  const navigate = useNavigate(); // used to change the page

  // The user may type an email, a username or a phone number here
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false); // true while calling the server
  const [errors, setErrors] = useState<AuthError>({});

  // Removes the error of one field (called when the user edits it)
  const clearError = (field: keyof AuthError) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // Runs when the user presses the login button
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // stop the browser from reloading the page

    // Basic check: both fields must be filled
    const newErrors: AuthError = {};
    if (!identifier) newErrors.identifier = t("errors.required");
    if (!password) newErrors.password = t("errors.required");

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    try {
      const res = await login({ identifier, password });

      // The phone is not verified yet -> go to the OTP page.
      // (A new code was already requested inside login().)
      if (res.needsVerification) {
        navigate("/otp", {
          state: {
            userId: res.userId,
            phone: res.phone_number,
          },
        });
        return;
      }

      // Everything is fine -> open the dashboard
      navigate("/dashboard");
    } catch (err) {
      // Choose a translated message depending on what went wrong
      const msg = err instanceof Error ? err.message : "";
      setErrors({
        password:
          msg === "Invalid credentials"
            ? t("errors.invalidCredentials") // wrong password / user
            : msg === "Account banned"
              ? t("errors.accountBanned") // blocked account
              : t("errors.serverError"), // anything else
      });
    } finally {
      setLoading(false); // always stop the loading state
    }
  };

  return {
    identifier,
    password,
    showPassword,
    loading,
    errors,
    setIdentifier: (v: string) => {
      setIdentifier(v);
      clearError("identifier");
    },
    setPassword: (v: string) => {
      setPassword(v);
      clearError("password");
    },
    setShowPassword,
    handleSubmit,
  };
}
