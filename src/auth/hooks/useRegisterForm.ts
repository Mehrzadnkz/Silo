// @Cspell:disable
// =====================================================================
// useRegisterForm.ts
// All the logic of the register page (state, validation, API call).
// The page file (Register.tsx) only draws the UI and uses this hook.
//
// The form has 2 steps:
//   Step 1: user types phone, username, email and password (validation)
//   Step 2: user accepts the terms -> account is created -> OTP page
// =====================================================================
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useLoadCountries } from "@/hooks/useLoadCountries";
import {
  formatPhoneInput,
  getPhonePlaceholder,
  isValidPhone,
  getCountryDialCode,
  toInternationalPhone,
} from "@/lib/phone";
import { generatePassword } from "@/lib/password";
import { register } from "../services/auth.service";
import type { AuthError } from "../types/auth";

export function useRegisterForm() {
  const { t, i18n } = useTranslation(); // t() = translate a text key
  const navigate = useNavigate(); // used to change the page

  // Loads the country list for the current language (lazy loading)
  const countriesReady = useLoadCountries(i18n.language);

  // ----- Form values -----
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState(""); // national format, no country code
  const [selectedCountry, setSelectedCountry] = useState("IR"); // ISO code
  const [acceptTerms, setAcceptTerms] = useState(false);

  // ----- UI state -----
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [errors, setErrors] = useState<AuthError>({});
  const [loading, setLoading] = useState(false); // true while calling the server
  const [step, setStep] = useState<1 | 2>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ----- Phone helpers -----
  const phonePlaceholder = getPhonePlaceholder(selectedCountry); // example number
  const dialCode = getCountryDialCode(selectedCountry); // "+98"
  const phoneInternational = toInternationalPhone(selectedCountry, phone); // "+989123456789"

  // Removes the error of one field (called when the user edits that field)
  const clearError = (field: keyof AuthError) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // Called when the user types in the phone box
  const handlePhoneChange = (value: string) => {
    setPhone(formatPhoneInput(selectedCountry, value));
    clearError("phone_number");
  };

  // Called when the user picks another country
  const handleCountryChange = (code: string) => {
    setSelectedCountry(code);
    setPhone(""); // the old number does not fit the new country
    clearError("phone_number");
  };

  // Password rules: 8+ chars, upper, lower, digit and special character
  const isPasswordValid = (p: string) =>
    p.length >= 8 &&
    /[A-Z]/.test(p) &&
    /[a-z]/.test(p) &&
    /\d/.test(p) &&
    /[^A-Za-z0-9\s]/.test(p);

  const passwordValid = isPasswordValid(password);

  // Show the live checklist while typing, hide it once the password is good
  const showPasswordChecklist =
    password.length > 0 && (!passwordTouched || !passwordValid);

  // ----- Step 1 validation -----
  // Returns an object with one message per invalid field.
  // An empty object means everything is fine.
  const validateStep1 = (): AuthError => {
    const newErrors: AuthError = {};

    // Username is optional, but if typed it must be valid
    if (username.trim() && !/^[a-zA-Z0-9_]{3,20}$/.test(username))
      newErrors.username = t("errors.invalidUsername");

    // Email is optional, but if typed it must be valid
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email))
      newErrors.email = t("errors.invalidEmail");

    // Password: check the rules one by one, show the first problem
    if (!password) newErrors.password = t("errors.required");
    else if (password.length < 8)
      newErrors.password = t("errors.passwordMinLength");
    else if (!/[A-Z]/.test(password))
      newErrors.password = t("errors.passwordUppercase");
    else if (!/[a-z]/.test(password))
      newErrors.password = t("errors.passwordLowercase");
    else if (!/\d/.test(password))
      newErrors.password = t("errors.passwordNumber");
    else if (!/[^A-Za-z0-9\s]/.test(password))
      newErrors.password = t("errors.passwordSpecial");

    // Both password boxes must match
    if (!confirmPassword) newErrors.confirmPassword = t("errors.required");
    else if (password !== confirmPassword)
      newErrors.confirmPassword = t("errors.passwordMismatch");

    // Phone is required and must be valid for the chosen country
    if (!phone) newErrors.phone_number = t("errors.required");
    else if (!isValidPhone(selectedCountry, phone))
      newErrors.phone_number = t("errors.invalidPhone");

    return newErrors;
  };

  // ----- Step 1 -> Step 2 -----
  // Only validates. Nothing is sent to the server yet.
  const goToStep2 = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // stop the browser from reloading the page
    const newErrors = validateStep1();
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) setStep(2);
  };

  // ----- Step 2 -> Step 1 ("edit" button) -----
  const goToStep1 = () => {
    setStep(1);
    setErrors({});
  };

  // ----- Final submit (step 2) -----
  // Creates the account, the server sends the OTP code,
  // then we open the OTP page.
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // The user must accept the terms
    if (!acceptTerms) {
      setErrors({ terms: t("errors.termsRequired") });
      return;
    }

    setLoading(true);
    try {
      const res = await register({
        username: username.trim() || undefined,
        email: email.trim() || undefined,
        phone_number: phoneInternational,
        password,
        passwordConfirm: confirmPassword,
      });

      // Go to the OTP page and pass the data it needs
      navigate("/otp", {
        state: { userId: res.userId, phone: res.phone_number },
      });
    } catch (err) {
      // PocketBase puts field errors in err.response.data
      // Example: { phone_number: { code: "validation_not_unique", ... } }
      const pbErrors =
        (err as { response?: { data?: Record<string, unknown> } })?.response
          ?.data ?? {};

      const mapped: AuthError = {};
      if (pbErrors.email) mapped.email = t("errors.emailTaken");
      if (pbErrors.username) mapped.username = t("errors.usernameTaken");
      if (pbErrors.phone_number) mapped.phone_number = t("errors.phoneTaken");

      if (Object.keys(mapped).length > 0) {
        // Field errors live on step 1, so go back to show them
        setErrors(mapped);
        setStep(1);
      } else {
        // Unknown error (server down, SMS problem, ...)
        setErrors({ form: t("errors.serverError") });
      }
    } finally {
      setLoading(false); // always stop the loading state
    }
  };

  // Everything the page needs. The setters also clear the field error.
  return {
    // values
    username,
    email,
    password,
    confirmPassword,
    phone,
    selectedCountry,
    countriesReady,
    phonePlaceholder,
    dialCode,
    phoneInternational,
    errors,
    passwordValid,
    showPasswordChecklist,
    acceptTerms,
    loading,
    showPassword,
    showConfirmPassword,
    step,

    // setters
    setUsername: (v: string) => {
      setUsername(v);
      clearError("username");
    },
    setEmail: (v: string) => {
      setEmail(v);
      clearError("email");
    },
    setPassword: (v: string) => {
      setPassword(v);
      clearError("password");
    },
    setConfirmPassword: (v: string) => {
      setConfirmPassword(v);
      clearError("confirmPassword");
    },
    setPasswordTouched,
    setAcceptTerms: (v: boolean) => {
      setAcceptTerms(v);
      clearError("terms");
    },
    setShowPassword,
    setShowConfirmPassword,
    handlePhoneChange,
    handleCountryChange,

    // actions
    goToStep2,
    goToStep1,
    handleSubmit,

    // "auto generate" button: creates a strong random password
    handleGeneratePassword: () => {
      const p = generatePassword(12);
      setPassword(p);
      setConfirmPassword(p);
      setShowPassword(true); // show it so the user can copy it
      setShowConfirmPassword(true);
    },
  };
}
