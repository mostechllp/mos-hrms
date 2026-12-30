// src/admin/utils/phoneCodes.js
import Country from "country-state-city/lib/country";

export const getDialCodeDigits = (isoCode) => {
  if (!isoCode) return "";
  const c = Country.getCountryByCode(String(isoCode).toUpperCase());
  if (!c) return "";
  return String(c.phonecode || "").replace(/\D/g, "");
};

export const getDialCode = (isoCode) => {
  const digits = getDialCodeDigits(isoCode);
  return digits ? `+${digits}` : "";
};

// [{ value: "+971", label: "+971" }, ...]
export const getDialCodeOptions = () => {
  const seen = new Set();
  const options = [];
  Country.getAllCountries().forEach((c) => {
    const digits = String(c.phonecode || "").replace(/\D/g, "");
    if (!digits || seen.has(digits)) return;
    seen.add(digits);
    options.push({
      value: `+${digits}`,
      label: `+${digits}`,   // 👈 only the code, no country name
      isoCode: c.isoCode,    // kept for reference if you need it later
    });
  });
  return options.sort((a, b) => {
    // sort numerically by code digits
    const na = Number(a.value.replace(/\D/g, ""));
    const nb = Number(b.value.replace(/\D/g, ""));
    return na - nb;
  });
};

export const splitPhone = (raw, fallbackPrefix = "+971") => {
  const s = String(raw ?? "").trim();
  if (!s) return { prefix: fallbackPrefix, digits: "" };

  const hasPlus = s.startsWith("+");
  const allDigits = s.replace(/\D/g, "");

  if (!hasPlus) {
    return { prefix: fallbackPrefix, digits: allDigits };
  }

  const known = Country.getAllCountries()
    .map((c) => String(c.phonecode || "").replace(/\D/g, ""))
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  for (const code of known) {
    if (allDigits.startsWith(code)) {
      return { prefix: `+${code}`, digits: allDigits.slice(code.length) };
    }
  }
  return { prefix: fallbackPrefix, digits: allDigits };
};