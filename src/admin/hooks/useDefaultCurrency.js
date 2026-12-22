import { useMemo } from "react";
import { useSelector } from "react-redux";

/**
 * defaultCurrency = the currency chosen in Settings.
 * currencies = API list, plus the Settings currency and any currency already
 * used by the record being edited, so a select never shows a blank value.
 */
export const useDefaultCurrency = (apiCurrencies, extraCurrencies = []) => {
  const defaultCurrency =
    useSelector((s) => s.settings?.regional?.currency) || "AED";

  const extraKey = extraCurrencies.filter(Boolean).join("|");

  const currencies = useMemo(() => {
    const list = (Array.isArray(apiCurrencies) ? apiCurrencies : []).map((c) =>
      typeof c === "string"
        ? { value: c, label: c }
        : { ...c, value: c.value ?? c.code, label: c.label ?? c.code ?? c.value },
    );
    const have = new Set(list.map((c) => c.value));
    const extras = [defaultCurrency, ...extraKey.split("|")].filter(
      (c) => c && !have.has(c),
    );
    return [...new Set(extras)]
      .map((c) => ({ value: c, label: c }))
      .concat(list);
  }, [apiCurrencies, defaultCurrency, extraKey]);

  return { defaultCurrency, currencies };
};