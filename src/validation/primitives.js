// src/validation/primitives.js
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_RE = /^[\p{L}\s'.\-]*$/u;

export const isValidEmail = (value) => {
  const v = String(value ?? "").trim();
  return !v || EMAIL_RE.test(v);
};

export const isValidPhone = (value, config) => {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (!digits) return true;
  if (config?.phoneLength?.length) return config.phoneLength.includes(digits.length);
  return /^[0-9]{4,15}$/.test(digits);
};

export const isValidPinCode = (value, config) => {
  const v = String(value ?? "").trim();
  if (!v) return true;
  if (config?.phoneLength?.length) {
    const numeric = v.replace(/\s+/g, "");
    if (/^\d+$/.test(numeric)) return config.phoneLength.includes(numeric.length);
  }
  return v.length <= 12 && /^[A-Za-z0-9\s-]+$/.test(v);
};

export const isValidName = (value) => NAME_RE.test(String(value ?? ""));

export const sanitizeName = (value) =>
  String(value ?? "").replace(/[^\p{L}\s'.\-]/gu, "");

export const stripDialCode = (phone, dialCode) => {
  let digits = String(phone ?? "").replace(/\D/g, "");
  const dialDigits = String(dialCode ?? "").replace(/\D/g, "");
  if (dialDigits && digits.startsWith(dialDigits)) digits = digits.slice(dialDigits.length);
  if (digits.startsWith("0") && digits.length > 1) digits = digits.slice(1);
  return digits;
};

export const formatPhone = (phone, dialCode) => {
  if (!phone) return "";
  const digits = stripDialCode(phone, dialCode);
  return digits ? `${dialCode}${digits}` : "";
};

export const phoneLengthMessage = (config) =>
  config?.phoneLength?.length === 1
    ? `Must be ${config.phoneLength[0]} digits.`
    : `Must be ${config.phoneLength?.join(" or ")} digits.`;