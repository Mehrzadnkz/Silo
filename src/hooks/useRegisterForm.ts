// @Cspell:disable
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLoadCountries } from "@/hooks/useLoadCountries";
import {
  formatPhoneInput,
  getPhonePlaceholder,
  isValidPhone,
} from "@/lib/phone";
import { generatePassword } from "@/lib/password";
import type { FormErrors } from "@/types/register";

export function useRegisterForm() {
  const { t, i18n } = useTranslation();

  const countriesReady = useLoadCountries(i18n.language);

  // ───── Form state ─────
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("IR");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  // ───── Password visibility ─────
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ───── Step ─────
  const [step, setStep] = useState<1 | 2>(1);

  // ───── Phone ─────
  const phonePlaceholder = getPhonePlaceholder(selectedCountry);

  const handlePhoneChange = (value: string) => {
    setPhone(formatPhoneInput(selectedCountry, value));
    // Clear phone error on change
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
  };

  const handleCountryChange = (code: string) => {
    setSelectedCountry(code);
    setPhone("");
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
  };

  // ───── Password ─────
  const isPasswordValid = (p: string) =>
    p.length >= 8 &&
    /[A-Z]/.test(p) &&
    /[a-z]/.test(p) &&
    /\d/.test(p) &&
    /[^A-Za-z0-9\s]/.test(p);

  const passwordValid = isPasswordValid(password);
  const showPasswordChecklist =
    password.length > 0 && (!passwordTouched || !passwordValid);

  // ───── Email ─────
  const hasEmail = email.trim().length > 0;

  // ───── Auto-generate password ─────
  const handleGeneratePassword = () => {
    const p = generatePassword(12);
    setPassword(p);
    setConfirmPassword(p);
    setShowPassword(true);
    setShowConfirmPassword(true);
    if (errors.password || errors.confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        password: undefined,
        confirmPassword: undefined,
      }));
    }
  };

  // ───── Clear error helper ─────
  const clearError = (field: keyof FormErrors) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // ───── Validate step 1 ─────
  const validateStep1 = (): FormErrors => {
    const newErrors: FormErrors = {};

    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email))
      newErrors.email = t("errors.invalidEmail");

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

    if (!confirmPassword) newErrors.confirmPassword = t("errors.required");
    else if (password !== confirmPassword)
      newErrors.confirmPassword = t("errors.passwordMismatch");

    if (!phone) newErrors.phone = t("errors.required");
    else if (!isValidPhone(selectedCountry, phone))
      newErrors.phone = t("errors.invalidPhone");

    return newErrors;
  };

  // ───── Go to step 2 ─────
  const goToStep2 = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newErrors = validateStep1();
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) setStep(2);
  };

  // ───── Back to step 1 ─────
  const goToStep1 = () => {
    setStep(1);
    setErrors({});
  };

  // ───── Final submit ─────
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newErrors: FormErrors = {};

    if (!acceptTerms) newErrors.terms = t("errors.termsRequired");

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      console.log("Form submitted:", {
        email,
        password,
        phone,
        selectedCountry,
        newsletter: hasEmail ? newsletter : false,
      });
    }
  };

  return {
    // data
    email,
    password,
    confirmPassword,
    phone,
    selectedCountry,
    countriesReady,
    phonePlaceholder,
    errors,
    passwordValid,
    showPasswordChecklist,
    acceptTerms,
    newsletter,
    hasEmail,
    step,
    showPassword,
    showConfirmPassword,

    // setters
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
    setNewsletter,
    setShowPassword,
    setShowConfirmPassword,
    handlePhoneChange,
    handleCountryChange,

    // actions
    goToStep2,
    goToStep1,
    handleSubmit,
    handleGeneratePassword,
  };
}
