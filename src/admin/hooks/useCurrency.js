import { useMemo } from "react";
import { useSelector } from "react-redux";
import { formatMoney, getCurrencySymbol, DEFAULT_REGIONAL } from "../utils/currency";

export const useCurrency = () => {
  const regional = useSelector((s) => s.settings?.regional) || DEFAULT_REGIONAL;
  const { currency, locale, country } = regional;

  return useMemo(
    () => ({
      currency,
      locale,
      country,
      symbol: getCurrencySymbol(currency, locale),
      getSymbol: (cur = currency) => getCurrencySymbol(cur, locale),
      // pass a different currency for per-employee amounts
      format: (amount, cur = currency) => formatMoney(amount, cur, locale),
    }),
    [currency, locale, country]
  );
};