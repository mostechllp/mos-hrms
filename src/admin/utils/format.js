const read = () => {
  try {
    return JSON.parse(localStorage.getItem("regional_settings")) || {};
  } catch {
    return {};
  }
};

export const getSettingsLocale = () => read().locale || "en-US";
export const getSettingsCurrency = () => read().currency || "AED";

export const fmtNum = (val, { hideZero = false, brackets = true } = {}) => {
  if (val === null || val === undefined || val === "") return "";
  const num = Number(val);
  if (!Number.isFinite(num)) return "";
  if (hideZero && num === 0) return "";
  const opts = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  try {
    return num < 0 && brackets
      ? `(${Math.abs(num).toLocaleString(getSettingsLocale(), opts)})`
      : num.toLocaleString(getSettingsLocale(), opts);
  } catch {
    return String(num);
  }
};