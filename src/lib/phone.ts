import {
  AsYouType,
  getExampleNumber,
  isValidPhoneNumber,
  type CountryCode,
} from "libphonenumber-js";
import examples from "libphonenumber-js/mobile/examples";
import { countries } from "@/data/countries";

// Get dial code (+98) for a country ISO code (IR)
export function getCountryDialCode(countryCode: string): string {
  return countries.find((c) => c.code === countryCode)?.value ?? "";
}

// Get example placeholder (national format, no country code)
export function getPhonePlaceholder(countryCode: string): string {
  try {
    const example = getExampleNumber(countryCode as CountryCode, examples);
    return example?.formatNational() ?? "912 345 6789";
  } catch {
    return "912 345 6789";
  }
}

/**
 * Clean raw phone input → national digits only.
 * Handles:
 *  - Leading zeros:      0912... → 912...
 *  - Country dial code:  +98912... → 912...
 *  - Double zero:        0098912... → 912...
 *  - Dial code w/o +:    98912... → 912...
 */
export function toNationalDigits(countryCode: string, raw: string): string {
  // Keep digits only
  let digits = raw.replace(/[^\d]/g, "");

  // Remove leading zeros (e.g. 0912... → 912...)
  digits = digits.replace(/^0+/, "");

  // Remove country dial code if present (e.g. 98912... → 912...)
  const dialCode = getCountryDialCode(countryCode).replace("+", ""); // "98"
  if (dialCode && digits.startsWith(dialCode)) {
    const rest = digits.slice(dialCode.length);
    // Make sure we don't strip too much (e.g. if number starts with "98" but isn't the dial code)
    if (rest.length > 0) digits = rest;
  }

  return digits;
}

// Format national number while typing (no country code shown)
export function formatPhoneInput(countryCode: string, raw: string): string {
  const digits = toNationalDigits(countryCode, raw);
  if (!digits) return "";
  try {
    return new AsYouType(countryCode as CountryCode)
      .input(digits)
      .replace(/^\+\d+\s?/, ""); // strip "+98 " prefix from display
  } catch {
    return digits;
  }
}

// Build the full international number for API / validation
export function toInternationalPhone(
  countryCode: string,
  nationalPhone: string,
): string {
  const dialCode = getCountryDialCode(countryCode); // "+98"
  const digits = toNationalDigits(countryCode, nationalPhone); // "9123456789"
  return `${dialCode}${digits}`; // "+989123456789"
}

// Validate the national phone against the country format
export function isValidPhone(
  countryCode: string,
  nationalPhone: string,
): boolean {
  if (!nationalPhone.trim()) return false;
  try {
    const international = toInternationalPhone(countryCode, nationalPhone);
    return isValidPhoneNumber(international, countryCode as CountryCode);
  } catch {
    return false;
  }
}
