export const COUNTRIES = [
  { code: "AE", name: "United Arab Emirates", currency: "AED", locale: "en-AE" },
  { code: "IN", name: "India", currency: "INR", locale: "en-IN" },
  { code: "SA", name: "Saudi Arabia", currency: "SAR", locale: "en-SA" },
  { code: "QA", name: "Qatar", currency: "QAR", locale: "en-QA" },
  { code: "OM", name: "Oman", currency: "OMR", locale: "en-OM" },
  { code: "KW", name: "Kuwait", currency: "KWD", locale: "en-KW" },
  { code: "BH", name: "Bahrain", currency: "BHD", locale: "en-BH" },
  { code: "US", name: "United States", currency: "USD", locale: "en-US" },
  { code: "GB", name: "United Kingdom", currency: "GBP", locale: "en-GB" },
  { code: "DE", name: "Germany (Eurozone)", currency: "EUR", locale: "de-DE" },
  { code: "PH", name: "Philippines", currency: "PHP", locale: "en-PH" },
  { code: "LK", name: "Sri Lanka", currency: "LKR", locale: "en-LK" },
  { code: "PK", name: "Pakistan", currency: "PKR", locale: "en-PK" },
  { code: "BD", name: "Bangladesh", currency: "BDT", locale: "en-BD" },
  { code: "SG", name: "Singapore", currency: "SGD", locale: "en-SG" },
  { code: "AU", name: "Australia", currency: "AUD", locale: "en-AU" },
  { code: "CA", name: "Canada", currency: "CAD", locale: "en-CA" },
];

export const CURRENCIES = [...new Set(COUNTRIES.map((c) => c.currency))];

export const DEFAULT_REGIONAL = { country: "AE", currency: "AED", locale: "en-AE" };

export const getCurrencySymbol = (currency, locale = "en-US") => {
  try {
    const sym = new Intl.NumberFormat(locale, { style: "currency", currency })
      .formatToParts(0)
      .find((p) => p.type === "currency")?.value;
    return sym && sym.length > 1 ? `${sym} ` : sym || currency;
  } catch {
    return currency;
  }
};

export const formatMoney = (amount, currency = "AED", locale = "en-US") => {
  const n = Number(amount);
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(
      Number.isFinite(n) ? n : 0
    );
  } catch {
    return `${currency} ${(Number.isFinite(n) ? n : 0).toFixed(2)}`;
  }
};