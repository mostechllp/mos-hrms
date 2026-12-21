// src/validation/countryConfig.js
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
};

export const getCountryConfig = (countryCode) => {
  switch (countryCode) {
    case "IN": return { dialCode: "+91", taxLabel: "GSTIN / PAN", stateLabel: "State", zipLabel: "Pin Code", phoneLength: [10] };
    case "US": return { dialCode: "+1", taxLabel: "EIN / SSN", stateLabel: "State", zipLabel: "ZIP Code", phoneLength: [10] };
    case "AE": return { dialCode: "+971", taxLabel: "TRN (VAT)", stateLabel: "Emirates", zipLabel: "P.O. Box", phoneLength: [8, 9] };
    case "GB": return { dialCode: "+44", taxLabel: "VAT Number", stateLabel: "County", zipLabel: "Postcode", phoneLength: [10, 11] };
    case "SA": return { dialCode: "+966", taxLabel: "VAT Number", stateLabel: "Province", zipLabel: "Postal Code", phoneLength: [9] };
    case "CA": return { dialCode: "+1", taxLabel: "BN / SIN", stateLabel: "Province", zipLabel: "Postal Code", phoneLength: [10] };
    case "AU": return { dialCode: "+61", taxLabel: "ABN", stateLabel: "State", zipLabel: "Postcode", phoneLength: [9] };
    case "QA": return { dialCode: "+974", taxLabel: "Tax ID", stateLabel: "Municipality", zipLabel: "Postal Code", phoneLength: [8] };
    case "OM": return { dialCode: "+968", taxLabel: "Tax ID", stateLabel: "Governorate", zipLabel: "Postal Code", phoneLength: [8] };
    case "KW": return { dialCode: "+965", taxLabel: "Tax ID", stateLabel: "Governorate", zipLabel: "Postal Code", phoneLength: [8] };
    case "BH": return { dialCode: "+973", taxLabel: "Tax ID", stateLabel: "Governorate", zipLabel: "Postal Code", phoneLength: [8] };
    case "SG": return { dialCode: "+65", taxLabel: "UEN / GST", stateLabel: "Region", zipLabel: "Postal Code", phoneLength: [8] };
    default:   return { dialCode: "+1", taxLabel: "Tax ID", stateLabel: "State / Province", zipLabel: "Postal Code", phoneLength: [10] };
  }
};

export const resolveCountryCode = (country) => {
  if (!country) return "IN";
  if (COUNTRY_NAME_TO_CODE[country]) return COUNTRY_NAME_TO_CODE[country];
  if (country.length === 2) return country.toUpperCase();
  return "IN";
};

export const maxPhoneDigits = (config) =>
  Array.isArray(config?.phoneLength) && config.phoneLength.length
    ? Math.max(...config.phoneLength)
    : 15;