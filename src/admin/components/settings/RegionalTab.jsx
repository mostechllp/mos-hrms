import { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import SearchableSelect from "../../../components/common/SearchableSelect";
import { showToast } from "../common/Toast";
import { saveRegionalSettings } from "../../store/slices/settingsSlice";
import { COUNTRIES, CURRENCIES, formatMoney } from "../../utils/currency";

const COUNT_LABELS = {
  employees: "Employees",
  employee_salary_components: "Salary components",
  employee_project_rates: "Project rates",
  projects: "Projects",
  payrolls: "Payrolls",
  offboarding_settlements: "Offboarding settlements",
  onboarding_employees: "Onboarding employees",
};

const RegionalTab = () => {
  const dispatch = useDispatch();
  const { regional, regionalMeta, regionalSaving } = useSelector((s) => s.settings);
  const { user } = useSelector((s) => s.auth || {});
  const isAdmin = user?.type === "admin" || user?.role?.name?.toLowerCase() === "admin";

  const [country, setCountry] = useState(regional.country);
  const [currency, setCurrency] = useState(regional.currency);
  const [locale, setLocale] = useState(regional.locale);
  const [confirmed, setConfirmed] = useState(false);
  const [result, setResult] = useState(null); // conversion summary after save

  useEffect(() => {
    setCountry(regional.country);
    setCurrency(regional.currency);
    setLocale(regional.locale);
    setConfirmed(false);
  }, [regional]);

  const countryList = regionalMeta?.countries?.length
    ? regionalMeta.countries.map((c) => ({ code: c.code, name: c.name, currency: c.default_currency }))
    : COUNTRIES;
  const currencyList = regionalMeta?.currencies?.length
    ? regionalMeta.currencies.map((c) => c.code)
    : CURRENCIES;

  const countryOptions = useMemo(
    () => countryList.map((c) => ({ value: c.code, label: c.name })),
    [regionalMeta],
  );
  const currencyOptions = useMemo(
    () => currencyList.map((c) => ({ value: c, label: c })),
    [regionalMeta],
  );

  const currencyChanged = currency !== regional.currency;

  const handleCountry = (code) => {
    if (!code) return;
    setCountry(code);
    const c = countryList.find((x) => x.code === code);
    if (c) setCurrency(c.currency);
    setLocale(COUNTRIES.find((x) => x.code === code)?.locale || `en-${code}`);
  };

  const handleSave = async () => {
    try {
      const res = await dispatch(
        saveRegionalSettings({ country, currency, locale }),
      ).unwrap();

      if (res.conversion?.converted) {
        setResult(res.conversion);
        showToast(
          `Converted from ${res.conversion.from_currency} to ${res.conversion.to_currency}`,
          "success",
        );
      } else {
        setResult(null);
        showToast("Currency & region updated", "success");
      }
    } catch (e) {
      showToast(typeof e === "string" ? e : "Failed to save", "error");
    }
  };

  const saveDisabled = regionalSaving || (currencyChanged && !confirmed);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base md:text-lg font-bold text-gray-800 dark:text-gray-200">
          Currency & Region
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Sets the default currency across the app. Changing the currency converts
          existing amounts using the live exchange rate.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SearchableSelect label="Country" value={country} onChange={handleCountry}
          options={countryOptions} disabled={!isAdmin} placeholder="Select country"
          searchPlaceholder="Search country..." emptyMessage="No countries found" />
        <SearchableSelect label="Default Currency" value={currency}
          onChange={(v) => v && setCurrency(v)}
          options={currencyOptions} disabled={!isAdmin} placeholder="Select currency"
          searchPlaceholder="Search currency..." emptyMessage="No currencies found" />
      </div>

      <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800">
        <div className="text-xs text-gray-500 dark:text-gray-400">Preview</div>
        <div className="text-2xl font-bold text-green-600 dark:text-green-400">
          {formatMoney(123456.5, currency, locale)}
        </div>
      </div>

      {/* Warning before converting */}
      {isAdmin && currencyChanged && (
        <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 space-y-3">
          <div className="text-sm font-semibold text-amber-800 dark:text-amber-300">
            <i className="fas fa-exclamation-triangle mr-2"></i>
            Amounts will be converted from {regional.currency} to {currency}
          </div>
          <p className="text-xs text-amber-700 dark:text-amber-400">
            Employee salaries, salary components, payrolls and offboarding
            settlements will be updated using today's live exchange rate. The rate
            is applied when you save. Converting back later uses a new rate and
            may not return the exact original amounts.
          </p>
          <label className="flex items-start gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)} className="mt-1" />
            <span>I understand and want to convert existing amounts</span>
          </label>
        </div>
      )}

      {/* Result of the last save */}
      {result && (
        <div className="p-4 rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 space-y-3">
          <div className="text-sm font-semibold text-green-800 dark:text-green-300">
            <i className="fas fa-check-circle mr-2"></i>
            Converted {result.from_currency} → {result.to_currency}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            Rate: 1 {result.from_currency} = {result.exchange_rate} {result.to_currency}
            {" · "}{result.rate_date}{" · "}{result.rate_source}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
            {Object.entries(result.converted_counts || {})
              .filter(([, n]) => n > 0)
              .map(([k, n]) => (
                <div key={k} className="px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-green-100 dark:border-green-800">
                  <span className="text-gray-500">{COUNT_LABELS[k] || k}: </span>
                  <b>{n}</b>
                </div>
              ))}
          </div>
          <button onClick={() => window.location.reload()}
            className="px-4 py-2 text-xs font-semibold rounded-full bg-green-500 text-white hover:bg-green-600">
            Reload to refresh all data
          </button>
        </div>
      )}

      {/* Last conversion info from GET */}
      {regionalMeta?.previous_currency && regionalMeta?.currency_updated_at && !result && (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Last conversion: {regionalMeta.previous_currency} → {regional.currency} at{" "}
          {regionalMeta.last_exchange_rate} ({regionalMeta.rate_source}) on{" "}
          {new Date(regionalMeta.currency_updated_at).toLocaleDateString()}
        </p>
      )}

      {isAdmin && (
        <div className="flex justify-end">
          <button onClick={handleSave} disabled={saveDisabled}
            className="px-6 py-2.5 rounded-full font-semibold bg-green-500 text-white hover:bg-green-600 disabled:opacity-50">
            {regionalSaving
              ? currencyChanged ? "Converting..." : "Saving..."
              : currencyChanged ? "Convert & Save" : "Save Changes"}
          </button>
        </div>
      )}
    </div>
  );
};
export default RegionalTab;