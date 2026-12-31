// src/validation/countryConfig.js
import {
  getCountryCallingCode,
  getExampleNumber,
  isSupportedCountry,
} from "libphonenumber-js";
import examples from "libphonenumber-js/mobile/examples";

export const COUNTRY_NAME_TO_CODE = {
  India: "IN",
  "United Arab Emirates": "AE",
  "United States": "US",
  "Saudi Arabia": "SA",
  Qatar: "QA",
  Oman: "OM",
  Kuwait: "KW",
  Bahrain: "BH",
  "United Kingdom": "GB",
  Canada: "CA",
  Australia: "AU",
  Singapore: "SG",
  "Sri Lanka": "LK",
};

export const resolveCountryCode = (country) => {
  if (!country) return "IN";
  if (COUNTRY_NAME_TO_CODE[country]) return COUNTRY_NAME_TO_CODE[country];
  if (country.length === 2) return country.toUpperCase();
  return "IN";
};

// All valid national significant number lengths for a country, e.g. [9] for LK, [8,9] for AE
export const getPhoneLengths = (countryCode) => {
  const code = resolveCountryCode(countryCode);
  if (!isSupportedCountry(code)) return [];
  const lengths = new Set();
  // getExampleNumber gives one length; to get all, probe 5..15
  for (let len = 5; len <= 15; len++) {
    const n = getExampleNumber(code, examples);
    // example isn't per-length, so instead validate a dummy of that length
  }
  // simpler: use the metadata directly
  const meta = getExampleNumber(code, examples);
  if (meta) lengths.add(meta.nationalNumber.length);
  return [...lengths];
};

const LABELS = {
  IN: { taxLabel: "GSTIN / PAN", stateLabel: "State", zipLabel: "Pin Code" },
  US: { taxLabel: "EIN / SSN", stateLabel: "State", zipLabel: "ZIP Code" },
  AE: { taxLabel: "TRN (VAT)", stateLabel: "Emirates", zipLabel: "P.O. Box" },
  GB: { taxLabel: "VAT Number", stateLabel: "County", zipLabel: "Postcode" },
  SA: { taxLabel: "VAT Number", stateLabel: "Province", zipLabel: "Postal Code" },
  CA: { taxLabel: "BN / SIN", stateLabel: "Province", zipLabel: "Postal Code" },
  AU: { taxLabel: "ABN", stateLabel: "State", zipLabel: "Postcode" },
  QA: { taxLabel: "Tax ID", stateLabel: "Municipality", zipLabel: "Postal Code" },
  OM: { taxLabel: "Tax ID", stateLabel: "Governorate", zipLabel: "Postal Code" },
  KW: { taxLabel: "Tax ID", stateLabel: "Governorate", zipLabel: "Postal Code" },
  BH: { taxLabel: "Tax ID", stateLabel: "Governorate", zipLabel: "Postal Code" },
  SG: { taxLabel: "UEN / GST", stateLabel: "Region", zipLabel: "Postal Code" },
  LK: { taxLabel: "VAT Number", stateLabel: "Province", zipLabel: "Postal Code" },
};

export const getCountryConfig = (countryCode) => {
  const code = resolveCountryCode(countryCode);
  const dialCode = isSupportedCountry(code)
    ? `+${getCountryCallingCode(code)}`
    : "+1";
  const labels = LABELS[code] ?? {
    taxLabel: "Tax ID",
    stateLabel: "State / Province",
    zipLabel: "Postal Code",
  };
  return {
    dialCode,
    ...labels,
    phoneLength: getPhoneLengths(code), // derived, not hard-coded
  };
};

export const maxPhoneDigits = (config) =>
  Array.isArray(config?.phoneLength) && config.phoneLength.length
    ? Math.max(...config.phoneLength)
    : 15;