// src/admin/pages/accounts/VendorForm.jsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import { COUNTRIES } from "../../../utils/currency";
import { useDefaultCurrency } from "../../../hooks/useDefaultCurrency";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  createVendor,
  updateVendor,
  fetchVendorById,
  fetchVendorFormOptions,
  clearSelectedVendor,
  clearError,
} from "../../../store/slices/accounts/vendorsSlice";
import { X, Loader2, AlertCircle, FileText, HelpCircle, Upload } from "lucide-react";
import { inputCls } from "../ui";
import SearchableSelect from "../../../../components/common/SearchableSelect";
import { showToast } from "../../../components/common/Toast";

export const SALUTATIONS = [
  { value: "Mr.", label: "Mr." },
  { value: "Mrs.", label: "Mrs." },
  { value: "Ms.", label: "Ms." },
  { value: "Miss", label: "Miss" },
  { value: "Dr.", label: "Dr." },
];

export const LANGUAGES = [
  { value: "English", label: "English" },
  { value: "Hindi", label: "Hindi" },
];

export const CURRENCIES = [
  { value: "INR", label: "INR — Indian Rupee" },
  { value: "USD", label: "USD — US Dollar" },
  { value: "EUR", label: "EUR — Euro" },
  { value: "GBP", label: "GBP — Pound Sterling" },
  { value: "AED", label: "AED — UAE Dirham" },
  { value: "SAR", label: "SAR — Saudi Riyal" },
  { value: "JPY", label: "JPY — Japanese Yen" },
  { value: "RUB", label: "RUB — Russian Ruble" },
  { value: "CNY", label: "CNY — Chinese Yuan" },
];

export const PAYMENT_TERMS = [
  { value: "Due on Receipt", label: "Due on receipt" },
  { value: "Net 15", label: "Net 15" },
  { value: "Net 30", label: "Net 30" },
  { value: "Net 45", label: "Net 45" },
  { value: "Net 60", label: "Net 60" },
];

export const VENDOR_TYPES = [
  { value: "Business", label: "Business" },
  { value: "Individual", label: "Individual" },
];

const DEFAULT_COUNTRIES = [
  { value: "India", label: "India" },
  { value: "United Arab Emirates", label: "United Arab Emirates" },
  { value: "United States", label: "United States" },
  { value: "Saudi Arabia", label: "Saudi Arabia" },
  { value: "Qatar", label: "Qatar" },
  { value: "Oman", label: "Oman" },
  { value: "Kuwait", label: "Kuwait" },
  { value: "Bahrain", label: "Bahrain" },
  { value: "United Kingdom", label: "United Kingdom" },
  { value: "Canada", label: "Canada" },
  { value: "Australia", label: "Australia" },
  { value: "Singapore", label: "Singapore" },
];

const UAE_EMIRATES = [
  "Abu Dhabi",
  "Ajman",
  "Dubai",
  "Fujairah",
  "Ras Al Khaimah",
  "Sharjah",
  "Umm Al Quwain",
];
const EMIRATE_OPTIONS = UAE_EMIRATES.map((e) => ({ value: e, label: e }));

/* ---------- country name → ISO code ---------- */
const COUNTRY_NAME_TO_CODE = {
  ...Object.fromEntries(COUNTRIES.map((c) => [c.name, c.code])),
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

const resolveCountryCode = (country) => {
  if (!country) return "";
  if (COUNTRY_NAME_TO_CODE[country]) return COUNTRY_NAME_TO_CODE[country];
  if (country.length === 2) return country.toUpperCase();
  return "";
};
const getReturnTarget = (location) => location.state?.returnTo || null;

const getCountryConfig = (countryCode) => {
  switch (countryCode) {
    case "IN":
      return {
        dialCode: "+91",
        taxLabel: "GSTIN / PAN",
        phoneLength: [10],
        stateLabel: "State",
        zipLabel: "PIN Code",
      };
    case "US":
      return {
        dialCode: "+1",
        taxLabel: "EIN / SSN",
        phoneLength: [10],
        stateLabel: "State",
        zipLabel: "ZIP Code",
      };
    case "AE":
      return {
        dialCode: "+971",
        taxLabel: "TRN (VAT)",
        phoneLength: [8, 9],
        stateLabel: "Emirate",
        zipLabel: "Postal Code",
      };
    case "GB":
      return {
        dialCode: "+44",
        taxLabel: "VAT Number",
        phoneLength: [10, 11],
        stateLabel: "County",
        zipLabel: "Postcode",
      };
    case "SA":
      return {
        dialCode: "+966",
        taxLabel: "VAT Number",
        phoneLength: [9],
        stateLabel: "Province",
        zipLabel: "Postal Code",
      };
    case "CA":
      return {
        dialCode: "+1",
        taxLabel: "BN / SIN",
        phoneLength: [10],
        stateLabel: "Province",
        zipLabel: "Postal Code",
      };
    case "AU":
      return {
        dialCode: "+61",
        taxLabel: "ABN",
        phoneLength: [9],
        stateLabel: "State",
        zipLabel: "Postcode",
      };
    case "QA":
      return {
        dialCode: "+974",
        taxLabel: "Tax ID",
        phoneLength: [8],
        stateLabel: "Municipality",
        zipLabel: "Postal Code",
      };
    case "OM":
      return {
        dialCode: "+968",
        taxLabel: "Tax ID",
        phoneLength: [8],
        stateLabel: "Governorate",
        zipLabel: "Postal Code",
      };
    case "KW":
      return {
        dialCode: "+965",
        taxLabel: "Tax ID",
        phoneLength: [8],
        stateLabel: "Governorate",
        zipLabel: "Postal Code",
      };
    case "BH":
      return {
        dialCode: "+973",
        taxLabel: "Tax ID",
        phoneLength: [8],
        stateLabel: "Governorate",
        zipLabel: "Postal Code",
      };
    case "SG":
      return {
        dialCode: "+65",
        taxLabel: "UEN / GST",
        phoneLength: [8],
        stateLabel: "Region",
        zipLabel: "Postal Code",
      };
    default:
      return {
        dialCode: "+1",
        taxLabel: "Tax ID",
        phoneLength: [10],
        stateLabel: "State",
        zipLabel: "Postal Code",
      };
  }
};

const maxPhoneDigits = (config) =>
  Array.isArray(config?.phoneLength) && config.phoneLength.length
    ? Math.max(...config.phoneLength)
    : 15;

const stripDialCode = (phone, dialCode) => {
  let digits = String(phone ?? "").replace(/\D/g, "");
  const dialDigits = String(dialCode ?? "").replace(/\D/g, "");

  if (dialDigits && digits.startsWith(dialDigits)) {
    digits = digits.slice(dialDigits.length);
  }
  if (digits.startsWith("0") && digits.length > 1) {
    digits = digits.slice(1);
  }
  return digits;
};

/* ---------- validation helpers ---------- */

const sanitizeName = (value) =>
  String(value ?? "").replace(/[^\p{L}\s'.\-]/gu, "");

const isValidPhone = (value, config) => {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (!digits) return true;
  if (config?.phoneLength?.length)
    return config.phoneLength.includes(digits.length);
  return /^[0-9]{4,15}$/.test(digits);
};

const isValidName = (value) => /^[\p{L}\s'.\-]*$/u.test(String(value ?? ""));

const phoneLengthMessage = (config) =>
  config?.phoneLength?.length === 1
    ? `Must be ${config.phoneLength[0]} digits.`
    : `Must be ${config.phoneLength?.join(" or ")} digits.`;

const emptyAddress = () => ({
  attention: "",
  country: "",
  street1: "",
  street2: "",
  city: "",
  state: "",
  pinCode: "",
  phone: "",
  fax: "",
});

/* ---------- primitives ---------- */

const Field = ({ label, required, hint, children, className = "" }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-300">
      {label}
      {required && <span className="text-red-500">*</span>}
      {hint && <HelpCircle size={12} className="text-gray-400 ml-0.5" />}
    </label>
    {children}
  </div>
);

const Card = ({ title, description, action, children, className = "" }) => (
  <section
    className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-soft ${className}`}
  >
    {(title || description || action) && (
      <div className="px-5 sm:px-6 pt-5 pb-1 flex items-start justify-between gap-3">
        <div>
          {title && (
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 tracking-tight">
              {title}
            </h2>
          )}
          {description && (
            <p className="text-xs text-gray-500 mt-0.5">{description}</p>
          )}
        </div>
        {action}
      </div>
    )}
    <div className="px-5 sm:px-6 py-5">{children}</div>
  </section>
);

const PhoneInput = ({
  prefix = "+91",
  value,
  onChange,
  placeholder,
  maxDigits = 15,
  error,
}) => {
  const handleChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, maxDigits);
    onChange({ target: { value: digits } });
  };

  return (
    <div className="flex flex-col gap-1">
      <div className={`flex ${error ? "ring-1 ring-red-400 rounded-lg" : ""}`}>
        <span className="inline-flex items-center px-3 text-xs font-medium text-gray-500 bg-gray-50 dark:bg-gray-700/50 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg w-16 justify-center shrink-0">
          {prefix}
        </span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="tel-national"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          maxLength={maxDigits}
          className="flex-1 min-w-0 px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-r-lg text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition"
        />
      </div>
      {error && (
        <p className="text-[11px] text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
};

const StateSelect = ({ country, value, onChange, placeholder }) => {
  const code = resolveCountryCode(country);
  const options = useMemo(() => {
    if (code === "AE") return EMIRATE_OPTIONS;
    return [];
  }, [code]);

  if (!options.length) {
    return (
      <input
        type="text"
        className={inputCls}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    );
  }
  return (
    <SearchableSelect
      value={value || ""}
      onChange={(v) => onChange(v || "")}
      options={options}
      placeholder={placeholder}
      clearable
    />
  );
};

const AddressBlock = ({
  title,
  address,
  onChange,
  config,
  countryOptions = [],
  onBlurField,
  onCopyFrom,
  copyLabel = "Copy from",
}) => {
  const maxPhone = maxPhoneDigits(config);
  const code = resolveCountryCode(address.country);

  const handlePhone = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, maxPhone);
    onChange("phone", digits);
  };

  const handlePinCode = (e) => {
    const v = e.target.value.replace(/[^A-Za-z0-9\s-]/g, "");
    onChange("pinCode", v);
  };

  return (
    <Card
      title={title}
      action={
        onCopyFrom && (
          <button
            type="button"
            onClick={onCopyFrom}
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-gray-600 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400 transition-colors"
          >
            <Upload size={12} className="rotate-180" /> {copyLabel}
          </button>
        )
      }
    >
      <Field label="Attention" className="sm:col-span-2">
        <input
          type="text"
          className={inputCls}
          value={address.attention}
          onChange={(e) => onChange("attention", e.target.value)}
        />
      </Field>

      <Field label="Country/Region" className="sm:col-span-2">
        <SearchableSelect
          value={address.country || ""}
          onChange={(v) => onChange("country", v)}
          options={countryOptions}
          placeholder="Select country"
          clearable
        />
      </Field>

      <Field label="Address (Street 1)" className="sm:col-span-2">
        <textarea
          rows={2}
          className={inputCls}
          placeholder="Street 1"
          value={address.street1}
          onChange={(e) => onChange("street1", e.target.value)}
        />
      </Field>

      <Field label="Street 2" className="sm:col-span-2">
        <textarea
          rows={2}
          className={inputCls}
          placeholder="Street 2"
          value={address.street2}
          onChange={(e) => onChange("street2", e.target.value)}
        />
      </Field>

      <Field label="City">
        <input
          type="text"
          className={inputCls}
          value={address.city}
          onChange={(e) => onChange("city", e.target.value)}
        />
      </Field>

      <Field label={config.stateLabel}>
        <StateSelect
          country={address.country || code}
          value={address.state}
          onChange={(v) => onChange("state", v)}
          placeholder={`Select ${config.stateLabel}`}
        />
      </Field>

      <Field label={config.zipLabel}>
        <input
          type="text"
          className={inputCls}
          value={address.pinCode}
          onChange={handlePinCode}
          onBlur={() => onBlurField?.("pinCode")}
        />
      </Field>

      <Field label="Phone">
        <div className="flex">
          <span className="inline-flex items-center px-3 text-xs font-medium text-gray-500 bg-gray-50 dark:bg-gray-700/50 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg w-16 justify-center">
            {config.dialCode}
          </span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={maxPhone}
            className="flex-1 min-w-0 px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-r-lg text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition"
            value={address.phone}
            onChange={handlePhone}
            onBlur={() => onBlurField?.("phone")}
          />
        </div>
      </Field>

      <Field label="Fax Number" className="sm:col-span-2">
        <input
          type="text"
          className={inputCls}
          value={address.fax}
          onChange={(e) => onChange("fax", e.target.value)}
        />
      </Field>
    </Card>
  );
};

/* ---------- helpers ---------- */

const toFormState = (v, defaults = {}) => {
  let salutation = v?.salutation ?? "";
  let firstName = v?.firstName ?? v?.first_name ?? "";
  let lastName = v?.lastName ?? v?.last_name ?? "";
  const country = v?.country ?? defaults.country ?? "";
  const { dialCode } = getCountryConfig(resolveCountryCode(country));

  if (!firstName && !lastName && v?.name) {
    const match = v.name.match(/^(Mr\.|Mrs\.|Ms\.|Miss|Dr\.)\s+(.*)$/i);
    if (match) {
      salutation = match[1];
      const nameParts = match[2].trim().split(" ");
      firstName = nameParts[0] || "";
      lastName = nameParts.slice(1).join(" ") || "";
    } else {
      const nameParts = v.name.trim().split(" ");
      firstName = nameParts[0] || "";
      lastName = nameParts.slice(1).join(" ") || "";
    }
  }

  const mapAddress = (prefix) => {
    const nested = v?.[`${prefix}Address`] || v?.[`${prefix}_address`];
    const src = nested && typeof nested === "object" ? nested : {};
    const pick = (camel, snake) =>
      src[camel] ?? src[snake] ?? v?.[`${prefix}_${snake}`] ?? "";

    return {
      attention: pick("attention", "attention"),
      country: pick("country", "country") || country || "",
      street1: pick("street1", "street1"),
      street2: pick("street2", "street2"),
      city: pick("city", "city"),
      state: pick("state", "state"),
      pinCode: pick("pinCode", "pin_code"),
      phone: stripDialCode(pick("phone", "phone"), dialCode),
      fax: pick("fax", "fax"),
    };
  };

  return {
    vendorType: v?.vendorType ?? v?.vendor_type ?? v?.type ?? "Business",
    salutation,
    firstName,
    lastName,
    displayName: v?.displayName ?? v?.name ?? "",
    companyName: v?.companyName ?? v?.company_name ?? "",
    email: v?.email ?? "",
    country,
    workPhone: stripDialCode(v?.workPhone ?? v?.phone ?? "", dialCode),
    mobile: stripDialCode(v?.mobile ?? "", dialCode),
    language: v?.language ?? "English",
    gstinPan: v?.gstinPan ?? v?.gstin_pan ?? v?.pan ?? "",
    currency: String(v?.currency ?? defaults.currency ?? "")
      .split("-")[0]
      .trim(),
    openingBalance: v?.openingBalance ?? v?.opening_balance ?? 0,
    paymentTerms: v?.paymentTerms ?? v?.payment_terms ?? "Due on Receipt",
    status: v?.status ?? "active",
    remarks: v?.remarks ?? "",
    deliveryAddress: mapAddress("delivery"),
    headOfficeAddress: mapAddress("headOffice") || mapAddress("head_office"),
  };
};

/* ---------- page ---------- */

const VendorForm = ({ embedded = false, onSaved, onCancel }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { id } = useParams();
  const isEdit = !!id;

  const sourceDocument = location.state?.sourceDocument || null;

  const [attachmentId, setAttachmentId] = useState(sourceDocument?.id || null);
  const [attachmentMeta, setAttachmentMeta] = useState(sourceDocument);

  const clearAttachment = () => {
    setAttachmentId(null);
    setAttachmentMeta(null);
  };

  const vendorsSlice = useSelector((s) => s.vendors) || {};
  const selectedVendor = vendorsSlice.selectedVendor;
  const submitting = vendorsSlice.submitting;
  const loading = vendorsSlice.loading;
  const error = vendorsSlice.error;

  const countryOptions = vendorsSlice.formOptions?.countries?.length
    ? vendorsSlice.formOptions.countries
    : DEFAULT_COUNTRIES;

  const regional = useSelector((s) => s.settings?.regional);
  const regionalMeta = useSelector((s) => s.settings?.regionalMeta);

  const { currencies: currencyOptions, defaultCurrency } = useDefaultCurrency(
    CURRENCIES,
    [
      String(selectedVendor?.currency ?? "")
        .split("-")[0]
        .trim(),
    ],
  );

  // Payment terms options — prefer backend; fallback to local list
  const paymentTermOptions = useMemo(() => {
    const raw = vendorsSlice.formOptions?.payment_terms;
    if (Array.isArray(raw) && raw.length) {
      return raw.map((t) =>
        typeof t === "string" ? { value: t, label: t } : t,
      );
    }
    return PAYMENT_TERMS;
  }, [vendorsSlice.formOptions?.payment_terms]);

  const defaultCountry = useMemo(() => {
    const code = regional?.country;
    const name =
      regionalMeta?.countries?.find((c) => c.code === code)?.name ||
      COUNTRIES.find((c) => c.code === code)?.name;

    const hit = countryOptions.find((o) => {
      const v = typeof o === "string" ? o : o.value;
      const l = typeof o === "string" ? o : o.label;
      return v === code || v === name || l === name;
    });

    if (hit) return typeof hit === "string" ? hit : hit.value;
    return name || code || "";
  }, [regional?.country, regionalMeta, countryOptions]);

  const countryTouched = useRef(false);
  const currencyTouched = useRef(false);
  const displayNameManualRef = useRef(false);

  const [formData, setFormData] = useState(() =>
    toFormState(null, { country: defaultCountry, currency: defaultCurrency }),
  );
  const [hydrated, setHydrated] = useState(false);

  const countryConfig = useMemo(
    () => getCountryConfig(resolveCountryCode(formData.country)),
    [formData.country],
  );

  const deliveryCountryCode = useMemo(
    () =>
      resolveCountryCode(formData.deliveryAddress.country || formData.country),
    [formData.deliveryAddress.country, formData.country],
  );
  const deliveryCountryConfig = useMemo(
    () => getCountryConfig(deliveryCountryCode),
    [deliveryCountryCode],
  );

  const headOfficeCountryCode = useMemo(
    () =>
      resolveCountryCode(
        formData.headOfficeAddress.country || formData.country,
      ),
    [formData.headOfficeAddress.country, formData.country],
  );
  const headOfficeCountryConfig = useMemo(
    () => getCountryConfig(headOfficeCountryCode),
    [headOfficeCountryCode],
  );

  useEffect(() => {
    if (!vendorsSlice.formOptions?.loaded) {
      dispatch(fetchVendorFormOptions());
    }
  }, [dispatch, vendorsSlice.formOptions?.loaded]);

  useEffect(() => {
    setHydrated(false);
    countryTouched.current = false;
    currencyTouched.current = false;
    displayNameManualRef.current = false;
    setFormData(
      toFormState(null, { country: defaultCountry, currency: defaultCurrency }),
    );
    dispatch(clearSelectedVendor());
    dispatch(clearError());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, dispatch]);

  useEffect(() => {
    if (isEdit && String(selectedVendor?.id) !== String(id)) {
      dispatch(fetchVendorById(id));
    }
  }, [dispatch, id, isEdit, selectedVendor?.id]);

  useEffect(() => {
    if (
      isEdit &&
      selectedVendor &&
      String(selectedVendor.id) === String(id) &&
      !hydrated
    ) {
      setFormData(
        toFormState(selectedVendor, {
          country: defaultCountry,
          currency: defaultCurrency,
        }),
      );
      setHydrated(true);
    }
  }, [isEdit, selectedVendor, id, hydrated]);

  useEffect(() => {
    return () => {
      dispatch(clearSelectedVendor());
      dispatch(clearError());
    };
  }, [dispatch]);

  useEffect(() => {
    if (isEdit) return;
    setFormData((prev) => ({
      ...prev,
      country:
        !countryTouched.current && defaultCountry
          ? defaultCountry
          : prev.country,
      currency:
        !currencyTouched.current && defaultCurrency
          ? defaultCurrency
          : prev.currency,
    }));
  }, [isEdit, defaultCountry, defaultCurrency]);

  /* ---- Display name options derived from current inputs ---- */
  const displayNameOptions = useMemo(() => {
    const first = (formData.firstName || "").trim();
    const last = (formData.lastName || "").trim();
    const company = (formData.companyName || "").trim();
    const salutation = (formData.salutation || "").trim();

    const fullFirst = salutation ? `${salutation} ${first}`.trim() : first;
    const firstLast = `${first} ${last}`.trim();
    const firstLastWithSal = salutation
      ? `${salutation} ${first} ${last}`.trim()
      : firstLast;

    const candidates = [];
    if (company) candidates.push(company);
    if (first || last) {
      if (firstLastWithSal) candidates.push(firstLastWithSal);
      if (firstLast && firstLast !== firstLastWithSal)
        candidates.push(firstLast);
      if (last && first) {
        const lastFirst = `${last}, ${first}`;
        if (!candidates.includes(lastFirst)) candidates.push(lastFirst);
      }
      if (first && !last) {
        if (fullFirst && !candidates.includes(fullFirst))
          candidates.push(fullFirst);
        if (first && !candidates.includes(first)) candidates.push(first);
      }
      if (last && !first) {
        if (last && !candidates.includes(last)) candidates.push(last);
      }
    }
    const unique = [...new Set(candidates.filter(Boolean))];
    return unique.map((v) => ({ value: v, label: v }));
  }, [
    formData.firstName,
    formData.lastName,
    formData.companyName,
    formData.salutation,
  ]);

  // Keep the currently-stored displayName visible even if it's not in the list
  const displayNameOptionsWithCurrent = useMemo(() => {
    const current = (formData.displayName || "").trim();
    if (current && !displayNameOptions.some((o) => o.value === current)) {
      return [{ value: current, label: current }, ...displayNameOptions];
    }
    return displayNameOptions;
  }, [displayNameOptions, formData.displayName]);

  /* ---- Auto-sync display name when not manually overridden ---- */
  useEffect(() => {
    if (displayNameManualRef.current) return;
    const combinedName =
      formData.vendorType === "Business"
        ? (formData.companyName || "").trim()
        : `${formData.salutation ? formData.salutation + " " : ""}${formData.firstName} ${formData.lastName}`.trim();
    if (!combinedName) return;
    setFormData((prev) => {
      if (prev.displayName !== combinedName) {
        return { ...prev, displayName: combinedName };
      }
      return prev;
    });
  }, [
    formData.vendorType,
    formData.salutation,
    formData.firstName,
    formData.lastName,
    formData.companyName,
  ]);

  // Live validation
  const liveErrors = useMemo(() => {
    const errs = {};
    if (
      formData.workPhone &&
      !isValidPhone(formData.workPhone, countryConfig)
    ) {
      errs.workPhone = phoneLengthMessage(countryConfig);
    }
    if (formData.mobile && !isValidPhone(formData.mobile, countryConfig)) {
      errs.mobile = phoneLengthMessage(countryConfig);
    }
    if (formData.firstName && !isValidName(formData.firstName)) {
      errs.firstName = "Only letters, spaces, apostrophes, hyphens or periods.";
    }
    if (formData.lastName && !isValidName(formData.lastName)) {
      errs.lastName = "Only letters, spaces, apostrophes, hyphens or periods.";
    }
    return errs;
  }, [
    formData.workPhone,
    formData.mobile,
    formData.firstName,
    formData.lastName,
    countryConfig,
  ]);

  const setField = (key, value) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  const setAddressField = (type, key, value) =>
    setFormData((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        [key]: value,
        ...(key === "country" && value !== prev[type].country
          ? { state: "" }
          : {}),
      },
    }));

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (submitting) return;

    if (!formData.displayName.trim()) {
      showToast(
        "Display name is required (please fill first or last name)",
        "error",
      );
      return;
    }

    if (formData.vendorType === "Business" && !formData.companyName.trim()) {
      showToast("Company name is required for business vendors.", "error");
      return;
    }

    if (Object.keys(liveErrors).length > 0) {
      showToast("Please fix the highlighted fields before saving.", "error");
      return;
    }

    const formatPhone = (phone, dial) => {
      if (!phone) return phone;
      const digits = stripDialCode(phone, dial);
      if (!digits) return "";
      return `${dial}${digits}`;
    };

    const payload = {
      ...formData,
      workPhone: formatPhone(formData.workPhone, countryConfig.dialCode),
      mobile: formatPhone(formData.mobile, countryConfig.dialCode),
      deliveryAddress: {
        ...formData.deliveryAddress,
        phone: formatPhone(
          formData.deliveryAddress.phone,
          deliveryCountryConfig.dialCode,
        ),
      },
      headOfficeAddress: {
        ...formData.headOfficeAddress,
        phone: formatPhone(
          formData.headOfficeAddress.phone,
          headOfficeCountryConfig.dialCode,
        ),
      },
      attachment_document_id: attachmentId,
    };

    try {
      let result;
      if (isEdit) {
        result = await dispatch(updateVendor({ id, ...payload })).unwrap();
        showToast("Vendor updated", "success");
      } else {
        result = await dispatch(createVendor(payload)).unwrap();
        showToast("Vendor created", "success");
      }

      if (onSaved) {
        onSaved(result);
        return;
      }

      const returnTo = getReturnTarget(location);
      if (returnTo) {
        navigate(returnTo, {
          replace: true,
          state: { createdVendor: result },
        });
        return;
      }

      navigate("/admin/accounts/purchases/vendors");
    } catch (err) {
      showToast(typeof err === "string" ? err : "Save failed", "error");
    }
  };

  const handleClose = () => {
    if (onCancel) return onCancel();
    const returnTo = getReturnTarget(location);
    if (returnTo) {
      navigate(returnTo, { replace: true });
      return;
    }
    navigate("/admin/accounts/purchases/vendors");
  };

  const title = isEdit ? "Edit vendor" : "New vendor";

  return (
    <div
      className={
        embedded ? "w-full" : "w-full overflow-x-hidden pb-24 px-2 md:px-4"
      }
    >
      {/* Header */}
      <div className="flex flex-wrap justify-between items-start mb-4 md:mb-6 gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-gray-500 uppercase tracking-wider mb-1">
            Purchases · Vendors
          </p>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            {title}
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {isEdit
              ? "Update vendor details, addresses, and contacts"
              : "Add a vendor to buy from and track payables"}
          </p>
        </div>

        <button
          type="button"
          onClick={handleClose}
          className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors shrink-0"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-4 flex items-start gap-2 px-4 py-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs md:text-sm text-red-700 dark:text-red-300">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>
            {typeof error === "string"
              ? error
              : error?.message || "Something went wrong"}
          </span>
        </div>
      )}

      {/* Loading state while hydrating edit */}
      {isEdit && loading && !hydrated ? (
        <Card>
          <div className="py-16 flex flex-col items-center gap-3 text-gray-500">
            <Loader2 size={22} className="animate-spin text-green-500" />
            <span className="text-sm">Loading vendor…</span>
          </div>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Card
            title="Basic information"
            description="Who this vendor is and how they appear across transactions"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-6 gap-y-5">
              <Field label="Vendor Type" required className="lg:col-span-3">
                <div className="flex items-center gap-6 h-9">
                  {VENDOR_TYPES.map((t) => (
                    <label
                      key={t.value}
                      className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="vendorType"
                        checked={formData.vendorType === t.value}
                        onChange={() => {
                          displayNameManualRef.current = false;
                          setField("vendorType", t.value);
                        }}
                        className="text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      {t.label}
                    </label>
                  ))}
                </div>
              </Field>

              <Field label="Salutation">
                <SearchableSelect
                  value={formData.salutation || ""}
                  onChange={(v) => setField("salutation", v)}
                  options={SALUTATIONS}
                  clearable={false}
                />
              </Field>
              <Field label="First name">
                <input
                  type="text"
                  className={`${inputCls} ${
                    liveErrors.firstName
                      ? "!border-red-400 focus:!ring-red-400/30"
                      : ""
                  }`}
                  value={formData.firstName || ""}
                  onChange={(e) =>
                    setField("firstName", sanitizeName(e.target.value))
                  }
                />
                {liveErrors.firstName && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                    {liveErrors.firstName}
                  </p>
                )}
              </Field>
              <Field label="Last name">
                <input
                  type="text"
                  className={`${inputCls} ${
                    liveErrors.lastName
                      ? "!border-red-400 focus:!ring-red-400/30"
                      : ""
                  }`}
                  value={formData.lastName || ""}
                  onChange={(e) =>
                    setField("lastName", sanitizeName(e.target.value))
                  }
                />
                {liveErrors.lastName && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                    {liveErrors.lastName}
                  </p>
                )}
              </Field>

              <Field label="Company name" className="lg:col-span-3">
                <input
                  type="text"
                  className={inputCls}
                  value={formData.companyName}
                  onChange={(e) => setField("companyName", e.target.value)}
                />
              </Field>

              <Field label="Display name" required className="lg:col-span-3">
                <SearchableSelect
                  value={formData.displayName}
                  onChange={(v) => {
                    displayNameManualRef.current = true;
                    setField("displayName", v);
                  }}
                  options={displayNameOptionsWithCurrent}
                  placeholder="Select display name format"
                  clearable={false}
                />
              </Field>

              <Field label="Email address" className="lg:col-span-3">
                <input
                  type="email"
                  className={inputCls}
                  value={formData.email}
                  onChange={(e) => setField("email", e.target.value)}
                />
              </Field>

              <Field label="Country" required>
                <SearchableSelect
                  value={formData.country}
                  onChange={(v) => {
                    countryTouched.current = true;
                    setField("country", v);
                  }}
                  options={countryOptions}
                  placeholder="Select country"
                  clearable={false}
                />
              </Field>

              <Field label="Work phone">
                <PhoneInput
                  prefix={countryConfig.dialCode}
                  value={formData.workPhone}
                  onChange={(e) => setField("workPhone", e.target.value)}
                  placeholder="Work phone"
                  maxDigits={maxPhoneDigits(countryConfig)}
                  error={liveErrors.workPhone}
                />
              </Field>
              <Field label="Mobile">
                <PhoneInput
                  prefix={countryConfig.dialCode}
                  value={formData.mobile}
                  onChange={(e) => setField("mobile", e.target.value)}
                  placeholder="Mobile"
                  maxDigits={maxPhoneDigits(countryConfig)}
                  error={liveErrors.mobile}
                />
              </Field>

              <Field label="Vendor language" className="lg:col-span-3">
                <select
                  className={inputCls}
                  value={formData.language || "English"}
                  onChange={(e) => setField("language", e.target.value)}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </Card>

          <Card
            title="Other details"
            description="Financial defaults for purchase transactions"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-5 gap-y-4">
              <Field label={countryConfig.taxLabel}>
                <input
                  type="text"
                  className={inputCls}
                  value={formData.gstinPan}
                  onChange={(e) => setField("gstinPan", e.target.value)}
                />
              </Field>
              <Field label="Currency">
                <select
                  className={inputCls}
                  value={formData.currency}
                  onChange={(e) => {
                    currencyTouched.current = true;
                    setField("currency", e.target.value);
                  }}
                >
                  {currencyOptions.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Status">
                <select
                  className={inputCls}
                  value={formData.status}
                  onChange={(e) => setField("status", e.target.value)}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </Field>

              <Field label="Opening balance">
                <div className="flex">
                  <span className="inline-flex items-center px-3 text-xs font-medium text-gray-500 bg-gray-50 dark:bg-gray-700/50 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg">
                    {formData.currency}
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    className="flex-1 min-w-0 px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-r-lg text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition tabular-nums"
                    value={formData.openingBalance}
                    onChange={(e) => setField("openingBalance", e.target.value)}
                  />
                </div>
              </Field>

              <Field label="Payment terms">
                <SearchableSelect
                  value={formData.paymentTerms}
                  onChange={(v) => setField("paymentTerms", v)}
                  options={paymentTermOptions}
                  placeholder="Select payment terms"
                  clearable={false}
                />
              </Field>
            </div>

            <Field label="Remarks (internal notes)" className="mt-5">
              <textarea
                rows={4}
                className={inputCls}
                placeholder="Internal notes about this vendor…"
                value={formData.remarks}
                onChange={(e) => setField("remarks", e.target.value)}
              />
            </Field>
          </Card>

          {/* ============ ADDRESS BLOCKS ============ */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <AddressBlock
              title="Head office address"
              address={formData.headOfficeAddress}
              onChange={(k, v) => setAddressField("headOfficeAddress", k, v)}
              config={headOfficeCountryConfig}
              countryOptions={countryOptions}
              onBlurField={(k) =>
                setAddressField(
                  "headOfficeAddress",
                  k,
                  formData.headOfficeAddress[k],
                )
              }
            />
            <AddressBlock
              title="Delivery location"
              address={formData.deliveryAddress}
              onChange={(k, v) => setAddressField("deliveryAddress", k, v)}
              config={deliveryCountryConfig}
              countryOptions={countryOptions}
              onCopyFrom={() =>
                setField("deliveryAddress", { ...formData.headOfficeAddress })
              }
              copyLabel="Copy from head office"
              onBlurField={(k) =>
                setAddressField(
                  "deliveryAddress",
                  k,
                  formData.deliveryAddress[k],
                )
              }
            />
          </div>

          {attachmentMeta && (
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 p-3">
              <FileText size={16} className="text-red-500" />
              <span className="text-sm truncate flex-1">
                {attachmentMeta.name}
              </span>
              <a
                href={attachmentMeta.url}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-600"
              >
                View
              </a>
              <button type="button" onClick={clearAttachment}>
                <X size={14} />
              </button>
            </div>
          )}

          {/* Footer */}
          <div
            className={
              embedded
                ? "pt-2"
                : "sticky bottom-0 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-gradient-to-t from-gray-50 dark:from-gray-900 via-gray-50/95 dark:via-gray-900/95 to-transparent"
            }
          >
            <div className="flex items-center justify-end gap-2 pt-2 flex-wrap">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting && <Loader2 size={14} className="animate-spin" />}
                {isEdit ? "Save changes" : "Create vendor"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

export default VendorForm;
