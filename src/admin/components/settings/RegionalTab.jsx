import { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import SearchableSelect from "../../../components/common/SearchableSelect";
import { showToast } from "../common/Toast";
import { saveRegionalSettings } from "../../store/slices/settingsSlice";
import { COUNTRIES, CURRENCIES, formatMoney } from "../../utils/currency";

const RegionalTab = () => {
  const dispatch = useDispatch();
  const { regional, regionalSaving } = useSelector((s) => s.settings);
  const { user } = useSelector((s) => s.auth || {});
  const isAdmin = user?.type === "admin" || user?.role?.name?.toLowerCase() === "admin";

  const [country, setCountry] = useState(regional.country);
  const [currency, setCurrency] = useState(regional.currency);
  const [locale, setLocale] = useState(regional.locale);

  useEffect(() => {
    setCountry(regional.country);
    setCurrency(regional.currency);
    setLocale(regional.locale);
  }, [regional]);

  const countryOptions = useMemo(
    () => COUNTRIES.map((c) => ({ value: c.code, label: c.name })), []);
  const currencyOptions = useMemo(
    () => CURRENCIES.map((c) => ({ value: c, label: c })), []);

  const handleCountry = (code) => {
    setCountry(code);
    const c = COUNTRIES.find((x) => x.code === code);
    if (c) { setCurrency(c.currency); setLocale(c.locale); } // auto-fill, still overridable
  };

  const handleSave = async () => {
    try {
      await dispatch(saveRegionalSettings({ country, currency, locale })).unwrap();
      showToast("Currency & region updated", "success");
    } catch (e) {
      showToast(typeof e === "string" ? e : "Failed to save", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base md:text-lg font-bold text-gray-800 dark:text-gray-200">
          Currency & Region
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Sets the default currency across the app. Existing amounts are not converted.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SearchableSelect label="Country" value={country} onChange={handleCountry}
          options={countryOptions} disabled={!isAdmin} placeholder="Select country"
          searchPlaceholder="Search country..." emptyMessage="No countries found" />
        <SearchableSelect label="Default Currency" value={currency} onChange={(v) => v && setCurrency(v)}
          options={currencyOptions} disabled={!isAdmin} placeholder="Select currency"
          searchPlaceholder="Search currency..." emptyMessage="No currencies found" />
      </div>

      <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800">
        <div className="text-xs text-gray-500 dark:text-gray-400">Preview</div>
        <div className="text-2xl font-bold text-green-600 dark:text-green-400">
          {formatMoney(123456.5, currency, locale)}
        </div>
      </div>

      {isAdmin && (
        <div className="flex justify-end">
          <button onClick={handleSave} disabled={regionalSaving}
            className="px-6 py-2.5 rounded-full font-semibold bg-green-500 text-white hover:bg-green-600 disabled:opacity-50">
            {regionalSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      )}
    </div>
  );
};
export default RegionalTab;