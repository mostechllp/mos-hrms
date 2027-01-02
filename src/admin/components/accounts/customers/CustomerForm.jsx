// src/admin/pages/accounts/CustomerForm.jsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useParams, Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  createCustomer,
  updateCustomer,
  fetchCustomerById,
  fetchCustomerFormOptions,
  fetchContactPersons,
  createContactPerson,
  updateContactPerson,
  deleteContactPerson,
  clearContactPersons,
  fetchCustomerNumberPreferences,
  saveCustomerNumberPreferences,
} from "../../../store/slices/accounts/customersSlice";
import {
  X,
  HelpCircle,
  ChevronRight,
  Upload,
  Plus,
  Loader2,
  AlertCircle,
  FileText,
  Settings,
  Mail,
} from "lucide-react";
import { inputCls } from "../ui";
import SearchableSelect from "../../../../components/common/SearchableSelect";
import { COUNTRIES } from "../../../utils/currency";
import TransactionNumberSettingsModal from "../common/TransactionNumberSettingsModal";
import State from "country-state-city/lib/state";
import Country from "country-state-city/lib/country";
import {
  getDialCode,
  getDialCodeOptions,
  splitPhone,
} from "../../../utils/phoneCodes";

/* ---------- shared validation ---------- */
import {
  getCountryConfig,
  resolveCountryCode,
  maxPhoneDigits,
} from "../../../../validation/countryConfig";
import { stripDialCode, formatPhone } from "../../../../validation/primitives";
import { createCustomerSchema } from "../../../../validation/schemas/customerSchema";
import { useFormValidation } from "../../../../validation/useFormValidation";

/* ---------- UAE emirates ---------- */
const UAE_EMIRATES = [
  "Abu Dhabi",
  "Ajman",
  "Dubai",
  "Fujairah",
  "Ras Al Khaimah",
  "Sharjah",
  "Umm Al Quwain",
];

const DEFAULT_NUMBER_PREFS = {
  autoGenerate: true,
  prefix: "CUS-",
  nextNumber: "000001",
  restartFiscalYear: false,
};

const EMIRATE_OPTIONS = UAE_EMIRATES.map((e) => ({ value: e, label: e }));

const getStateOptions = (country) => {
  if (!country) return [];

  // accepts "IN" or "India"
  const needle = String(country).trim().toLowerCase();
  const code =
    Country.getAllCountries().find(
      (c) =>
        c.isoCode.toLowerCase() === needle || c.name.toLowerCase() === needle,
    )?.isoCode ?? resolveCountryCode(country);

  // keep your emirate names, so saved values still match
  if (code === "AE") return EMIRATE_OPTIONS;

  return State.getStatesOfCountry(code).map((s) => ({
    value: s.name,
    label: s.name,
  }));
};

const StateSelect = ({
  country,
  value,
  onChange,
  placeholder,
  error = false,
  onBlur,
  clearable = true,
}) => {
  const options = useMemo(() => getStateOptions(country), [country]);

  if (!options.length) {
    return (
      <div>
        <input
          type="text"
          className={`${inputCls} ${
            error
              ? "!border-red-400 focus:!ring-red-400/30 focus:!border-red-400"
              : ""
          }`}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
        />
        {error && typeof error === "string" && (
          <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
            {error}
          </p>
        )}
      </div>
    );
  }

  const allOptions =
    value && !options.some((o) => o.value === value)
      ? [{ value, label: value }, ...options]
      : options;

  return (
    <SearchableSelect
      value={value || ""}
      onChange={(v) => onChange(v || "")}
      options={allOptions}
      placeholder={placeholder}
      clearable={clearable}
      error={error}
    />
  );
};

/* ---------- tax treatment options ---------- */
const TAX_TREATMENT_OPTIONS = [
  { value: "VAT Registered", label: "VAT Registered" },
  { value: "Non VAT Registered", label: "Non VAT Registered" },
  { value: "Out of Scope", label: "Out of Scope" },
  {
    value: "VAT Registered - Designated Zone",
    label: "VAT Registered - Designated Zone",
  },
  {
    value: "Non Vat Registered - Designated Zone",
    label: "Non Vat Registered - Designated Zone",
  },
];

/* ---------- tabs ---------- */
const TABS = ["Other details", "Address", "Contact persons", "Remarks"];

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
  prefix = "+971",
  prefixOptions = [],
  onPrefixChange,
  value,
  onChange,
  placeholder,
  error,
  maxDigits = 15,
  onBlur,
  disabled = false,
}) => {
  const handleChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, maxDigits);
    onChange({ target: { value: digits } });
  };

  const displayValue = String(value ?? "")
    .replace(/\D/g, "")
    .slice(0, maxDigits);

  return (
    <div className="flex flex-col gap-1">
      <div className={`flex ${error ? "ring-1 ring-red-400 rounded-lg" : ""}`}>
        {/* Prefix selector */}
        <div className="w-[88px] shrink-0">
          {prefixOptions.length > 0 && onPrefixChange ? (
            <SearchableSelect
              value={prefix}
              onChange={(v) => onPrefixChange(v)}
              options={prefixOptions}
              placeholder="+"
              clearable={false}
              disabled={disabled}
            />
          ) : (
            <span className="inline-flex items-center px-3 h-full text-xs font-medium text-gray-500 bg-gray-50 dark:bg-gray-700/50 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg justify-center">
              {prefix}
            </span>
          )}
        </div>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="tel-national"
          value={displayValue}
          onChange={handleChange}
          placeholder={placeholder}
          maxLength={maxDigits}
          onBlur={onBlur}
          disabled={disabled}
          className="flex-1 min-w-0 px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-r-lg text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition disabled:opacity-60"
        />
      </div>
      {error && (
        <p className="text-[11px] text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
};

const AddressBlock = ({
  title,
  address,
  onChange,
  onCopyBilling,
  config,
  countryCode = "",
  errors = {},
  onBlurField,
  countryOptions = [],
  showCountry = true,
  dialCodeOptions = [],
  phonePrefix = "",
  onPhonePrefixChange,
}) => {
  const maxPhone = maxPhoneDigits(config);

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
        onCopyBilling && (
          <button
            type="button"
            onClick={onCopyBilling}
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-gray-600 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400 transition-colors"
          >
            <Upload size={12} className="rotate-180" /> Copy billing address
          </button>
        )
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
        <Field label="Attention" className="sm:col-span-2">
          <input
            type="text"
            className={inputCls}
            value={address.attention}
            onChange={(e) => onChange("attention", e.target.value)}
          />
        </Field>

        {showCountry && (
          <Field label="Country/Region" className="sm:col-span-2">
            <SearchableSelect
              value={address.country || ""}
              onChange={(v) => onChange("country", v)}
              options={countryOptions}
              placeholder="Select"
              clearable
            />
          </Field>
        )}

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
            country={address.country || countryCode}
            value={address.state}
            onChange={(v) => onChange("state", v)}
            placeholder={`Select ${config.stateLabel}`}
          />
        </Field>

        <Field label={config.zipLabel}>
          <input
            type="text"
            className={`${inputCls} ${
              errors.pinCode
                ? "!border-red-400 focus:!ring-red-400/30 focus:!border-red-400"
                : ""
            }`}
            value={address.pinCode}
            onChange={handlePinCode}
            onBlur={() => onBlurField?.("pinCode")}
          />
          {errors.pinCode && (
            <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
              {errors.pinCode}
            </p>
          )}
        </Field>

        <Field label="Phone">
          <PhoneInput
            prefix={phonePrefix || config.dialCode}
            prefixOptions={dialCodeOptions}
            onPrefixChange={onPhonePrefixChange}
            value={address.phone}
            onChange={handlePhone}
            placeholder="Phone"
            maxDigits={maxPhone}
            error={errors.phone}
            onBlur={() => onBlurField?.("phone")}
          />
        </Field>

        <Field label="Fax Number" className="sm:col-span-2">
          <input
            type="text"
            className={inputCls}
            value={address.fax}
            onChange={(e) => onChange("fax", e.target.value)}
          />
        </Field>
      </div>
    </Card>
  );
};

/* ---------- page ---------- */
const CustomerForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const location = useLocation();
  const sourceDocument = location.state?.sourceDocument || null;
  const returnTo = location.state?.returnTo || null;

  const [attachmentId, setAttachmentId] = useState(sourceDocument?.id || null);
  const [attachmentMeta, setAttachmentMeta] = useState(sourceDocument);

  const dialCodeOptions = useMemo(() => getDialCodeOptions(), []);

  // Prefixes for the two main phone fields (work phone, mobile).
  const [workPrefix, setWorkPrefix] = useState("+971");
  const [mobilePrefix, setMobilePrefix] = useState("+971");
  // Prefixes for billing/shipping address phones.
  const [billingPhonePrefix, setBillingPhonePrefix] = useState("+971");
  const [shippingPhonePrefix, setShippingPhonePrefix] = useState("+971");

  const clearAttachment = () => {
    setAttachmentId(null);
    setAttachmentMeta(null);
  };

  const {
    customers = [],
    selectedCustomer = null,
    formOptions = {},
    submitting = false,
    loading = false,
    contactPersons = {},
    contactPersonsLoading = false,
    contactPersonSubmitting = false,
  } = useSelector((s) => s.accountCustomers ?? {});

  const regional = useSelector((s) => s.settings?.regional);
  const regionalMeta = useSelector((s) => s.settings?.regionalMeta);

  const hasFetchedRef = useRef(false);

  const existingCustomer = useMemo(() => {
    if (selectedCustomer && String(selectedCustomer.id) === String(id)) {
      return selectedCustomer;
    }
    return customers.find((c) => String(c.id) === String(id)) || null;
  }, [customers, selectedCustomer, id]);

  const [activeTab, setActiveTab] = useState("Other details");
  const [submitError, setSubmitError] = useState(null);
  const [trnError, setTrnError] = useState("");
  const [trnValidated, setTrnValidated] = useState(false);

  const [formData, setFormData] = useState({
    type: "Business",
    salutation: "",
    firstName: "",
    lastName: "",
    companyName: "",
    displayName: "",
    displayNameSecondary: "",
    email: "",
    country: "",
    workPhone: "",
    mobile: "",
    language: "English",

    // ---- Tax Information ----
    tin: "",
    buyerId: "",
    buyerIdLabel: "",
    buyerIdAuthority: "",
    legalName: "",
    locationCodeType: "",
    locationCodeValue: "",
    electronicAddress: "",
    taxTreatment: "VAT Registered",
    pan: "",
    placeOfSupply: "",

    // ---- Payment mode ----
    paymentMode: "Credit",
    immediatelyThrough: "",

    // ---- Currency & terms ----
    currencies: [],
    exchangeRates: {},
    baseCurrency: "",
    receivableAccount: "",
    openingBalance: 0,
    paymentTerms: "",
    portalAccess: false,
    billingAddress: emptyAddress(),
    shippingAddress: emptyAddress(),
    accountManagerId: "",
    contactPersonName: "",
    remarks: "",
    customerNumber: "",
  });

  const [localContactPersons, setLocalContactPersons] = useState([]);

  /* ---- dropdown option lists ---- */
  const SALUTATIONS = formOptions.salutations ?? [];
  const CUSTOMER_TYPES = (formOptions.customer_types ?? []).map((t) =>
    typeof t === "string" ? t : t.value,
  );
  const CURRENCIES = formOptions.currencies ?? [];
  const PAYMENT_TERMS = formOptions.payment_terms ?? [];
  const RECEIVABLE_ACCOUNTS = formOptions.accounts_receivable ?? [];
  const countryOptions = useMemo(
    () =>
      Country.getAllCountries().map((c) => ({
        value: c.isoCode,
        label: c.name,
        flag: c.flag,
        phonecode: c.phonecode,
        currency: c.currency,
      })),
    [],
  );
  const ACCOUNT_MANAGERS = formOptions.account_managers ?? [];

  // Sync the main phone prefixes with the selected country.
  useEffect(() => {
    const code = getDialCode(resolveCountryCode(formData.country));
    if (code) {
      setWorkPrefix(code);
      setMobilePrefix(code);
    }
  }, [formData.country]);

  // Sync billing/shipping phone prefixes with their address countries.
  useEffect(() => {
    const code = getDialCode(
      resolveCountryCode(formData.billingAddress.country || formData.country),
    );
    if (code) setBillingPhonePrefix(code);
  }, [formData.billingAddress.country, formData.country]);

  useEffect(() => {
    const code = getDialCode(
      resolveCountryCode(formData.shippingAddress.country || formData.country),
    );
    if (code) setShippingPhonePrefix(code);
  }, [formData.shippingAddress.country, formData.country]);

  const immediateThroughOptions = useMemo(() => {
    const apiList =
      formOptions.cash_bank_accounts ??
      formOptions.bank_accounts ??
      formOptions.payment_accounts ??
      [];
    if (apiList.length) {
      return apiList.map((a) =>
        typeof a === "string"
          ? { value: a, label: a }
          : {
              value: a.value ?? a.id,
              label: a.label ?? a.name ?? String(a.id),
            },
      );
    }
    return [];
  }, [formOptions]);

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
    if (company) {
      candidates.push(company);
    }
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

  const countryConfig = useMemo(
    () => getCountryConfig(resolveCountryCode(formData.country)),
    [formData.country],
  );

  const billingCountryCode = useMemo(
    () =>
      resolveCountryCode(formData.billingAddress.country || formData.country),
    [formData.billingAddress.country, formData.country],
  );

  const shippingCountryCode = useMemo(
    () =>
      resolveCountryCode(formData.shippingAddress.country || formData.country),
    [formData.shippingAddress.country, formData.country],
  );

  const billingCountryConfig = useMemo(
    () => getCountryConfig(billingCountryCode),
    [billingCountryCode],
  );

  const shippingCountryConfig = useMemo(
    () => getCountryConfig(shippingCountryCode),
    [shippingCountryCode],
  );

  const { liveErrors, markTouched, validateAll } = useFormValidation(
    () => createCustomerSchema(countryConfig),
    formData,
    [countryConfig],
  );

  const setField = (key, value) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  const numberPreferences = useSelector(
    (s) => s.accountCustomers?.numberPreferences,
  );
  const [isNumberSettingsOpen, setIsNumberSettingsOpen] = useState(false);
  const autoNumber = numberPreferences?.autoGenerate ?? true;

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

  useEffect(() => {
    if (!isEdit) dispatch(fetchCustomerNumberPreferences());
  }, [dispatch, isEdit]);

  useEffect(() => {
    if (isEdit || !numberPreferences) return;
    const { autoGenerate, prefix, nextNumber } = numberPreferences;
    setField("customerNumber", autoGenerate ? `${prefix}${nextNumber}` : "");
  }, [isEdit, numberPreferences]);

  /* ---- fetch dropdown options once ---- */
  useEffect(() => {
    if (!formOptions.loaded) dispatch(fetchCustomerFormOptions());
  }, [dispatch, formOptions.loaded]);

  useEffect(() => {
    hasFetchedRef.current = false;
  }, [id]);

  useEffect(() => {
    if (!isEdit || hasFetchedRef.current) return;
    if (existingCustomer && String(existingCustomer.id) === String(id)) {
      hasFetchedRef.current = true;
      return;
    }
    hasFetchedRef.current = true;
    dispatch(fetchCustomerById(id));
  }, [dispatch, isEdit, id, existingCustomer]);

  useEffect(() => {
    if (!isEdit || !id) return;
    if (!contactPersons[id]) {
      dispatch(fetchContactPersons(id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, id]);

  useEffect(() => {
    if (!isEdit || !id) return;
    const list = contactPersons[id];
    if (Array.isArray(list)) {
      const dialCode = getCountryConfig(
        resolveCountryCode(existingCustomer?.country ?? ""),
      ).dialCode;
      setLocalContactPersons(
        list.map((cp) => ({
          id: cp.id,
          salutation: cp.salutation ?? "",
          firstName: cp.firstName ?? cp.first_name ?? "",
          lastName: cp.lastName ?? cp.last_name ?? "",
          email: cp.email ?? "",
          workPhone: stripDialCode(
            cp.workPhone ?? cp.work_phone ?? "",
            dialCode,
          ),
          mobile: stripDialCode(cp.mobile ?? "", dialCode),
        })),
      );
    }
  }, [isEdit, id, contactPersons, existingCustomer?.country]);

  /* ---- Hydrate form when existingCustomer AND options are ready ---- */
  useEffect(() => {
    if (!existingCustomer || !formOptions.loaded) return;

    const toCode = (v) => {
      if (!v) return "";
      const hit = CURRENCIES.find(
        (c) => c.value === v || c.code === v || c.label === v,
      );
      return hit?.value ?? v;
    };

    const country = existingCustomer.country ?? "";
    const { dialCode } = getCountryConfig(resolveCountryCode(country));

    const mapAddress = (customer, prefix, defaultPrefix) => {
      const nested =
        customer[`${prefix}Address`] || customer[`${prefix}_address`] || null;
      const src = nested || {};

      const pick = (camel, snake) =>
        src[camel] ?? src[snake] ?? customer[`${prefix}_${snake}`] ?? "";

      const rawPhone = pick("phone", "phone");
      const split = splitPhone(rawPhone, defaultPrefix);

      return {
        attention: pick("attention", "attention"),
        country: pick("country", "country") || customer.country || "",
        street1: pick("street1", "street1"),
        street2: pick("street2", "street2"),
        city: pick("city", "city"),
        state: pick("state", "state"),
        pinCode: pick("pinCode", "pin_code"),
        phone: split.digits,
        fax: pick("fax", "fax"),
        __phonePrefix: split.prefix,
      };
    };

    const modeRaw =
      existingCustomer.paymentMode ?? existingCustomer.payment_mode ?? "Credit";
    const paymentMode =
      String(modeRaw).toLowerCase() === "cash" ? "Cash" : "Credit";

    const { prefix: hydratedWorkPrefix, digits: workDigits } = splitPhone(
      existingCustomer.workPhone ?? existingCustomer.work_phone ?? "",
      getDialCode(resolveCountryCode(country)) || "+971",
    );
    const { prefix: hydratedMobilePrefix, digits: mobileDigits } = splitPhone(
      existingCustomer.mobile ?? "",
      getDialCode(resolveCountryCode(country)) || "+971",
    );

    const rawBilling = mapAddress(
      existingCustomer,
      "billing",
      getDialCode(resolveCountryCode(country)) || "+971",
    );
    const rawShipping = mapAddress(
      existingCustomer,
      "shipping",
      getDialCode(resolveCountryCode(country)) || "+971",
    );

    const { __phonePrefix: billingPhonePrefixFromHydrate, ...billingAddress } =
      rawBilling;
    const {
      __phonePrefix: shippingPhonePrefixFromHydrate,
      ...shippingAddress
    } = rawShipping;

    setFormData({
      type:
        existingCustomer.type ?? existingCustomer.customer_type ?? "Business",
      salutation: existingCustomer.salutation ?? "",
      firstName:
        existingCustomer.firstName ?? existingCustomer.first_name ?? "",
      lastName: existingCustomer.lastName ?? existingCustomer.last_name ?? "",
      companyName:
        existingCustomer.companyName ?? existingCustomer.company_name ?? "",
      displayName:
        existingCustomer.displayName ?? existingCustomer.display_name ?? "",
      displayNameSecondary:
        existingCustomer.displayNameSecondary ??
        existingCustomer.display_name_secondary ??
        "",
      email: existingCustomer.email ?? "",
      country,
      workPhone: workDigits,
      mobile: mobileDigits,
      language: existingCustomer.language ?? "English",

      tin: existingCustomer.tin ?? existingCustomer.tax_id ?? "",
      buyerId: existingCustomer.buyerId ?? existingCustomer.buyer_id ?? "",
      buyerIdLabel:
        existingCustomer.buyerIdLabel ?? existingCustomer.buyer_id_label ?? "",
      buyerIdAuthority:
        existingCustomer.buyerIdAuthority ??
        existingCustomer.buyer_id_authority ??
        "",
      legalName:
        existingCustomer.legalName ?? existingCustomer.legal_name ?? "",
      locationCodeType:
        existingCustomer.locationCodeType ??
        existingCustomer.location_code_type ??
        "",
      locationCodeValue:
        existingCustomer.locationCodeValue ??
        existingCustomer.location_code_value ??
        "",
      electronicAddress:
        existingCustomer.electronicAddress ??
        existingCustomer.electronic_address ??
        "",
      taxTreatment:
        existingCustomer.taxTreatment ??
        existingCustomer.tax_treatment ??
        "VAT Registered",
      pan:
        existingCustomer.pan ??
        existingCustomer.gstin_pan ??
        existingCustomer.tax_registration_number ??
        "",
      placeOfSupply:
        existingCustomer.placeOfSupply ??
        existingCustomer.place_of_supply ??
        "",

      paymentMode,
      immediatelyThrough:
        existingCustomer.immediatelyThrough ??
        existingCustomer.immediately_through ??
        "",

      currencies: (existingCustomer.currencies ?? [])
        .map(toCode)
        .filter(Boolean),
      exchangeRates: existingCustomer.exchangeRates ?? {},
      baseCurrency: toCode(
        existingCustomer.baseCurrency ?? existingCustomer.currency ?? "",
      ),
      receivableAccount:
        existingCustomer.receivableAccount ??
        existingCustomer.receivable_account ??
        "",
      openingBalance:
        existingCustomer.openingBalance ??
        existingCustomer.opening_balance ??
        0,
      paymentTerms:
        existingCustomer.paymentTerms ?? existingCustomer.payment_terms ?? "",
      portalAccess:
        existingCustomer.portalAccess ??
        existingCustomer.portal_access ??
        false,
      billingAddress,
      shippingAddress,
      accountManagerId:
        existingCustomer.accountManagerId ??
        existingCustomer.account_manager_id ??
        "",
      contactPersonName:
        existingCustomer.contactPersonName ??
        existingCustomer.contact_person_name ??
        "",
      remarks: existingCustomer.remarks ?? "",
      customerNumber:
        existingCustomer.customerNumber ??
        existingCustomer.customer_number ??
        "",
    });

    setWorkPrefix(hydratedWorkPrefix);
    setMobilePrefix(hydratedMobilePrefix);
    setBillingPhonePrefix(billingPhonePrefixFromHydrate);
    setShippingPhonePrefix(shippingPhonePrefixFromHydrate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingCustomer, formOptions.loaded]);

  /* ---- Seed defaults for a NEW customer once options are loaded ---- */
  useEffect(() => {
    if (isEdit || !formOptions.loaded) return;

    const settingsCode = regional?.country;
    const settingsName =
      regionalMeta?.countries?.find((c) => c.code === settingsCode)?.name ||
      COUNTRIES.find((c) => c.code === settingsCode)?.name;

    const settingsCountryOption = countryOptions.find(
      (o) =>
        o.value === settingsCode ||
        o.value === settingsName ||
        o.label === settingsName ||
        resolveCountryCode(o.value) === settingsCode,
    );

    const defaultCurrency =
      CURRENCIES.find((c) => c.value === regional?.currency)?.value ??
      CURRENCIES[0]?.value ??
      "";

    setFormData((prev) => {
      if (prev.country) return prev;

      const defaultCountry =
        settingsCountryOption?.value ?? countryOptions[0]?.value ?? "";

      return {
        ...prev,
        type: CUSTOMER_TYPES[0] ?? "Business",
        salutation: SALUTATIONS[0]?.value ?? "",
        country: defaultCountry,
        currencies: defaultCurrency ? [defaultCurrency] : [],
        baseCurrency: defaultCurrency,
        paymentMode: "Credit",
        receivableAccount: RECEIVABLE_ACCOUNTS[0]?.value ?? "",
        paymentTerms: PAYMENT_TERMS[0]?.value ?? "",
        accountManagerId: ACCOUNT_MANAGERS[0]?.value ?? "",
        billingAddress: {
          ...prev.billingAddress,
          country: defaultCountry,
        },
        shippingAddress: {
          ...prev.shippingAddress,
          country: defaultCountry,
        },
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, formOptions.loaded]);

  /* ---- Auto-sync display name ---- */
  useEffect(() => {
    const combinedName =
      formData.type === "Business"
        ? formData.companyName
        : `${formData.salutation ? formData.salutation + " " : ""}${formData.firstName} ${formData.lastName}`.trim();

    setFormData((prev) => {
      if (prev.displayName === combinedName) return prev;
      return { ...prev, displayName: combinedName };
    });
  }, [
    formData.type,
    formData.companyName,
    formData.salutation,
    formData.firstName,
    formData.lastName,
  ]);

  const handlePaymentModeChange = (mode) => {
    setFormData((prev) => {
      if (mode === "Cash") {
        return {
          ...prev,
          paymentMode: "Cash",
          immediatelyThrough: prev.immediatelyThrough || "",
        };
      }
      return {
        ...prev,
        paymentMode: "Credit",
        immediatelyThrough: "",
        receivableAccount:
          prev.receivableAccount || RECEIVABLE_ACCOUNTS[0]?.value || "",
      };
    });
  };

  const handleCurrencyToggle = (code) => {
    setFormData((prev) => {
      const isSel = prev.currencies.includes(code);
      let next;
      if (isSel) {
        next = prev.currencies.filter((c) => c !== code);
        if (next.length === 0) return prev;
      } else {
        next = [...prev.currencies, code];
      }
      return {
        ...prev,
        currencies: next,
        baseCurrency: next.includes(prev.baseCurrency)
          ? prev.baseCurrency
          : next[0],
      };
    });
  };

  const handleExchangeRateChange = (code, rate) =>
    setFormData((prev) => ({
      ...prev,
      exchangeRates: {
        ...prev.exchangeRates,
        [code]: rate === "" ? "" : Number(rate),
      },
    }));

  /* ---- Validate TRN ---- */
  const handleValidateTRN = () => {
    const trn = String(formData.pan || "").replace(/\D/g, "");
    if (!trn) {
      setTrnError("Please enter a TRN first.");
      setTrnValidated(false);
      return;
    }
    if (trn.length !== 15) {
      setTrnError("TRN should be 15 digits.");
      setTrnValidated(false);
      return;
    }
    setTrnError("");
    setTrnValidated(true);
  };

  /* ---------- submit ---------- */
  const handleSubmit = async (e) => {
    e?.preventDefault();
    setSubmitError(null);

    if (!formOptions.loaded) {
      setSubmitError("Options are still loading, please wait a moment…");
      return;
    }

    const finalDisplayName =
      formData.type === "Business"
        ? (formData.companyName || "").trim()
        : `${formData.salutation ? formData.salutation + " " : ""}${formData.firstName} ${formData.lastName}`.trim();

    if (formData.type === "Business" && !formData.companyName.trim()) {
      setSubmitError("Company name is required for business customers.");
      return;
    }

    const errors = validateAll();
    const firstKey = Object.keys(errors)[0];
    if (firstKey) {
      setSubmitError(errors[firstKey]);
      return;
    }

    const fpWork = (digits) => formatPhone(digits, workPrefix);
    const fpMobile = (digits) => formatPhone(digits, mobilePrefix);
    const fpBilling = (phone) => formatPhone(phone, billingPhonePrefix);
    const fpShipping = (phone) => formatPhone(phone, shippingPhonePrefix);

    const payload = {
      ...formData,
      workPhone: fpWork(formData.workPhone),
      mobile: fpMobile(formData.mobile),
      billingAddress: {
        ...formData.billingAddress,
        phone: fpBilling(formData.billingAddress.phone),
      },
      shippingAddress: {
        ...formData.shippingAddress,
        phone: fpShipping(formData.shippingAddress.phone),
      },
      displayName: finalDisplayName,
      openingBalance: Number(formData.openingBalance) || 0,
      receivableAccount:
        formData.paymentMode === "Credit"
          ? formData.receivableAccount || RECEIVABLE_ACCOUNTS[0]?.value || ""
          : formData.receivableAccount || "",
      immediatelyThrough:
        formData.paymentMode === "Cash" ? formData.immediatelyThrough : "",
      contactPersons: isEdit ? undefined : localContactPersons,
      attachment_document_id: attachmentId,
    };

    const action = isEdit
      ? updateCustomer({ id, ...payload })
      : createCustomer(payload);

    const result = await dispatch(action);

    if (!result.type.endsWith("/fulfilled")) {
      setSubmitError(
        result.payload || "Something went wrong. Please try again.",
      );
      return;
    }

    if (isEdit) {
      const existingList = contactPersons[id] ?? [];
      const existingIds = existingList.map((p) => p.id);

      const toCreate = localContactPersons
        .filter((cp) => !cp.id)
        .map((cp) => ({
          ...cp,
          workPhone: fpWork(cp.workPhone),
          mobile: fpMobile(cp.mobile),
        }));

      const normPhone = (v) => stripDialCode(v, countryConfig.dialCode);

      const toUpdate = localContactPersons
        .filter((cp) => {
          if (!cp.id) return false;
          const original = existingList.find((p) => p.id === cp.id);
          if (!original) return false;
          return (
            (original.salutation ?? "") !== (cp.salutation ?? "") ||
            (original.firstName ?? original.first_name ?? "") !==
              (cp.firstName ?? "") ||
            (original.lastName ?? original.last_name ?? "") !==
              (cp.lastName ?? "") ||
            (original.email ?? "") !== (cp.email ?? "") ||
            normPhone(original.workPhone ?? original.work_phone ?? "") !==
              normPhone(cp.workPhone ?? "") ||
            normPhone(original.mobile ?? "") !== normPhone(cp.mobile ?? "")
          );
        })
        .map((cp) => ({
          ...cp,
          workPhone: fpWork(cp.workPhone),
          mobile: fpMobile(cp.mobile),
        }));

      const localIds = new Set(
        localContactPersons.map((cp) => cp.id).filter(Boolean),
      );
      const toDelete = existingIds.filter((eid) => !localIds.has(eid));

      try {
        for (const cp of toCreate) {
          await dispatch(
            createContactPerson({ customerId: id, ...cp }),
          ).unwrap();
        }
        for (const cp of toUpdate) {
          await dispatch(
            updateContactPerson({ customerId: id, id: cp.id, ...cp }),
          ).unwrap();
        }
        for (const delId of toDelete) {
          await dispatch(
            deleteContactPerson({ customerId: id, id: delId }),
          ).unwrap();
        }
      } catch (err) {
        setSubmitError(
          typeof err === "string"
            ? err
            : "Customer saved, but contact persons could not be updated. Please retry from the edit screen.",
        );
        return;
      }

      dispatch(clearContactPersons(id));
    }

    const raw = result?.payload;
    const createdCustomer = raw?.data ?? raw?.customer ?? raw ?? null;

    if (returnTo) {
      navigate(returnTo, {
        replace: true,
        state: {
          createdCustomer: isEdit ? null : createdCustomer,
          fromCustomerForm: true,
        },
      });
      return;
    }
    navigate("/admin/accounts/sales/customers");
  };

  const handleCancel = () =>
    navigate(returnTo || "/admin/accounts/sales/customers");

  const addContactPerson = () => {
    setLocalContactPersons((prev) => [
      ...prev,
      {
        salutation: "",
        firstName: "",
        lastName: "",
        email: "",
        workPhone: "",
        mobile: "",
      },
    ]);
  };

  const handleUpdateContactPerson = (index, field, value) => {
    setLocalContactPersons((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const removeContactPerson = (index) => {
    setLocalContactPersons((prev) => prev.filter((_, i) => i !== index));
  };

  const title = isEdit ? "Edit customer" : "New Customer";
  const baseCurrencySymbol =
    CURRENCIES.find((c) => c.value === formData.baseCurrency)?.symbol ||
    formData.baseCurrency ||
    "";

  return (
    <div className="w-full overflow-x-hidden pb-24 px-2 md:px-4">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-start mb-4 md:mb-6 gap-3">
        <div className="min-w-0">
          <nav className="flex items-center gap-1.5 text-[11px] text-gray-500 mb-1.5 flex-wrap">
            <Link
              to="/admin/dashboard"
              className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              Home
            </Link>
            <ChevronRight size={11} className="text-gray-400" />
            <Link
              to="/admin/accounts/sales/customers"
              className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              Customers
            </Link>
            <ChevronRight size={11} className="text-gray-400" />
            <span className="text-gray-700 dark:text-gray-300 font-medium truncate">
              {isEdit ? existingCustomer?.displayName || "Edit" : "New"}
            </span>
          </nav>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            {title}
          </h2>
        </div>
        <button
          onClick={handleCancel}
          className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors shrink-0"
        >
          <X size={18} />
        </button>
      </div>

      {submitError && (
        <div className="mb-4 flex items-start gap-2 px-4 py-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs md:text-sm text-red-700 dark:text-red-300">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* ================= Basic information (multi-column) ================= */}
        <Card>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
            {/* Row 1: Customer ID | Customer Type */}
            <Field label="Customer ID">
              <div className="relative">
                <input
                  type="text"
                  className={`${inputCls} pr-10`}
                  value={formData.customerNumber}
                  onChange={(e) => setField("customerNumber", e.target.value)}
                  readOnly={!isEdit && autoNumber}
                  placeholder="CUS-000001"
                />
                {!isEdit && (
                  <button
                    type="button"
                    onClick={() => setIsNumberSettingsOpen(true)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 hover:text-green-700"
                    title="Configure Customer ID"
                  >
                    <Settings size={16} />
                  </button>
                )}
              </div>
            </Field>

            <Field
              label="Customer Type"
              required
              hint
              className="sm:col-span-2"
            >
              <div className="flex items-center gap-6 h-9">
                {CUSTOMER_TYPES.map((t) => (
                  <label
                    key={t}
                    className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="type"
                      checked={formData.type === t}
                      onChange={() => setField("type", t)}
                      className="text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    {t}
                  </label>
                ))}
              </div>
            </Field>

            {/* Row 2: Primary contact across 3 cols */}
            <div className="sm:col-span-2 lg:col-span-3">
              <div className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-300 mb-1.5">
                Primary Contact{" "}
                <HelpCircle size={12} className="text-gray-400" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <SearchableSelect
                  value={formData.salutation}
                  onChange={(v) => setField("salutation", v)}
                  options={SALUTATIONS}
                  placeholder="Salutation"
                  clearable={false}
                />
                <input
                  type="text"
                  className={inputCls}
                  placeholder="First Name"
                  value={formData.firstName}
                  onChange={(e) => setField("firstName", e.target.value)}
                />
                <input
                  type="text"
                  className={inputCls}
                  placeholder="Last Name"
                  value={formData.lastName}
                  onChange={(e) => setField("lastName", e.target.value)}
                />
              </div>
            </div>

            {/* Row 3: Company | Email | Country */}
            <Field label="Company Name">
              <input
                type="text"
                className={inputCls}
                value={formData.companyName}
                onChange={(e) => setField("companyName", e.target.value)}
              />
            </Field>

            <Field label="Email Address" hint>
              <div className="relative">
                <Mail
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="email"
                  className={`${inputCls} pl-9 ${
                    liveErrors.email
                      ? "!border-red-400 focus:!ring-red-400/30 focus:!border-red-400"
                      : ""
                  }`}
                  value={formData.email}
                  onChange={(e) => setField("email", e.target.value)}
                  onBlur={() => markTouched("email")}
                />
              </div>
              {liveErrors.email && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                  {liveErrors.email}
                </p>
              )}
            </Field>

            <Field label="Country" required>
              <SearchableSelect
                value={formData.country}
                onChange={(v) =>
                  setFormData((prev) =>
                    v === prev.country
                      ? prev
                      : { ...prev, country: v, placeOfSupply: "" },
                  )
                }
                options={countryOptions}
                placeholder="Select country"
                clearable={false}
              />
            </Field>

            {/* Row 4: Display name (span 2) | Language */}
            <Field label="Display Name" required hint className="sm:col-span-2">
              <div className="space-y-2">
                <SearchableSelect
                  value={formData.displayName}
                  onChange={(v) => setField("displayName", v)}
                  options={displayNameOptions}
                  placeholder="Select display name format"
                  clearable={false}
                />
                <p className="text-[11px] text-gray-500">In Primary Language</p>
                <input
                  type="text"
                  className={inputCls}
                  value={formData.displayNameSecondary}
                  onChange={(e) =>
                    setField("displayNameSecondary", e.target.value)
                  }
                  placeholder="In Secondary Language (Arabic)"
                />
              </div>
            </Field>

            <Field label="Customer Language" hint>
              <SearchableSelect
                value={formData.language}
                onChange={(v) => setField("language", v)}
                options={[
                  { value: "English", label: "English" },
                  { value: "Arabic", label: "Arabic" },
                ]}
                clearable={false}
              />
            </Field>

            {/* Row 5: Phone numbers across cols */}
            <div className="sm:col-span-2 lg:col-span-3">
              <div className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-300 mb-1.5">
                Phone <HelpCircle size={12} className="text-gray-400" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <PhoneInput
                  prefix={workPrefix}
                  prefixOptions={dialCodeOptions}
                  onPrefixChange={setWorkPrefix}
                  value={formData.workPhone}
                  onChange={(e) => setField("workPhone", e.target.value)}
                  placeholder="Work Phone"
                  maxDigits={maxPhoneDigits(countryConfig)}
                  error={liveErrors.workPhone}
                  onBlur={() => markTouched("workPhone")}
                />
                <PhoneInput
                  prefix={mobilePrefix}
                  prefixOptions={dialCodeOptions}
                  onPrefixChange={setMobilePrefix}
                  value={formData.mobile}
                  onChange={(e) => setField("mobile", e.target.value)}
                  placeholder="Mobile"
                  maxDigits={maxPhoneDigits(countryConfig)}
                  error={liveErrors.mobile}
                  onBlur={() => markTouched("mobile")}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* ================= Tabs ================= */}
        <Card className="!py-0">
          <div className="px-5 sm:px-6 pt-3">
            <div className="flex gap-1 overflow-x-auto border-b border-gray-200 dark:border-gray-700 -mx-5 sm:-mx-6 px-5 sm:px-6">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`relative whitespace-nowrap px-3 py-2.5 text-xs md:text-[12.5px] font-medium transition-colors border-b-2 -mb-px ${
                    activeTab === tab
                      ? "border-blue-500 text-blue-600 dark:text-blue-400"
                      : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-300"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="px-5 sm:px-6 py-5 min-h-[280px]">
            {activeTab === "Other details" && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-4">
                <Field label="TIN Number" hint>
                  <input
                    type="text"
                    className={inputCls}
                    placeholder="TIN Number"
                    value={formData.tin}
                    onChange={(e) => setField("tin", e.target.value)}
                  />
                </Field>

                <div>
                  <div className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-300 mb-1.5">
                    Buyer ID Value
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <SearchableSelect
                      value={formData.buyerIdLabel}
                      onChange={(v) => setField("buyerIdLabel", v)}
                      options={[
                        { value: "Buyer ID Label", label: "Buyer ID Label" },
                        { value: "GSTIN", label: "GSTIN" },
                        { value: "VAT", label: "VAT" },
                      ]}
                      placeholder="Label"
                      clearable
                    />
                    <input
                      type="text"
                      className={inputCls}
                      placeholder="Value"
                      value={formData.buyerId}
                      onChange={(e) => setField("buyerId", e.target.value)}
                    />
                  </div>
                </div>

                <Field label="Buyer ID Authority" hint>
                  <input
                    type="text"
                    className={inputCls}
                    placeholder="Buyer ID Authority"
                    value={formData.buyerIdAuthority}
                    onChange={(e) =>
                      setField("buyerIdAuthority", e.target.value)
                    }
                  />
                </Field>

                <Field label="Legal Name">
                  <input
                    type="text"
                    className={inputCls}
                    placeholder="Legal Name"
                    value={formData.legalName}
                    onChange={(e) => setField("legalName", e.target.value)}
                  />
                </Field>

                <Field label="Location Code Type">
                  <SearchableSelect
                    value={formData.locationCodeType}
                    onChange={(v) => setField("locationCodeType", v)}
                    options={[
                      { value: "UN/LOCODE", label: "UN/LOCODE" },
                      { value: "Other", label: "Other" },
                    ]}
                    placeholder="Location Code Type"
                    clearable
                  />
                </Field>

                <Field label="Location Code Value">
                  <input
                    type="text"
                    className={inputCls}
                    placeholder="Location Code Value"
                    value={formData.locationCodeValue}
                    onChange={(e) =>
                      setField("locationCodeValue", e.target.value)
                    }
                  />
                </Field>

                <Field label="Electronic Address">
                  <input
                    type="text"
                    className={inputCls}
                    placeholder="Electronic Address"
                    value={formData.electronicAddress}
                    onChange={(e) =>
                      setField("electronicAddress", e.target.value)
                    }
                  />
                </Field>

                <Field label="Tax Treatment">
                  <SearchableSelect
                    value={formData.taxTreatment}
                    onChange={(v) => setField("taxTreatment", v)}
                    options={TAX_TREATMENT_OPTIONS}
                    placeholder="Select tax treatment"
                    clearable={false}
                  />
                </Field>

                <Field label="Tax Registration Number (TRN)">
                  <div>
                    <input
                      type="text"
                      className={`${inputCls} ${
                        trnError
                          ? "!border-red-400 focus:!ring-red-400/30 focus:!border-red-400"
                          : ""
                      }`}
                      placeholder="Number"
                      value={formData.pan}
                      onChange={(e) => {
                        setField("pan", e.target.value);
                        setTrnValidated(false);
                        setTrnError("");
                      }}
                    />
                    <div className="mt-1.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleValidateTRN}
                        className="text-[11.5px] font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                      >
                        Validate TRN <HelpCircle size={11} />
                      </button>
                      {trnValidated && (
                        <span className="text-[11px] text-green-600 dark:text-green-400 font-medium">
                          ✓ Valid
                        </span>
                      )}
                    </div>
                    {trnError && (
                      <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                        {trnError}
                      </p>
                    )}
                  </div>
                </Field>

                <Field label="Place of Supply" required>
                  <StateSelect
                    country={formData.country}
                    value={formData.placeOfSupply}
                    onChange={(v) => {
                      setField("placeOfSupply", v);
                      markTouched("placeOfSupply");
                    }}
                    onBlur={() => markTouched("placeOfSupply")}
                    placeholder={`Select ${countryConfig.stateLabel}`}
                    error={liveErrors.placeOfSupply || false}
                    clearable={false}
                  />
                </Field>

                <Field label="Currency">
                  <SearchableSelect
                    value={formData.baseCurrency || ""}
                    onChange={(v) => {
                      setFormData((prev) => ({
                        ...prev,
                        baseCurrency: v,
                        currencies: v ? [v] : [],
                      }));
                    }}
                    options={CURRENCIES.map((c) => ({
                      value: c.value,
                      label: `${c.value}${c.name ? `- ${c.name}` : ""}`,
                    }))}
                    placeholder="Select currency"
                    clearable={false}
                  />
                </Field>

                <Field label="Opening Balance">
                  <div className="flex">
                    <span className="inline-flex items-center px-3 text-xs font-medium text-gray-500 bg-gray-50 dark:bg-gray-700/50 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg w-16 justify-center">
                      {formData.baseCurrency || baseCurrencySymbol}
                    </span>
                    <input
                      type="number"
                      className="flex-1 min-w-0 px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-r-lg text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition tabular-nums"
                      value={formData.openingBalance}
                      onChange={(e) =>
                        setField("openingBalance", e.target.value)
                      }
                    />
                  </div>
                </Field>

                <Field label="Payment Terms">
                  <SearchableSelect
                    value={formData.paymentTerms}
                    onChange={(v) => setField("paymentTerms", v)}
                    options={PAYMENT_TERMS}
                    clearable={false}
                  />
                </Field>

                <input type="hidden" value={formData.paymentMode} readOnly />

                <div className="md:col-span-2 xl:col-span-3 pt-1 flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.portalAccess}
                    onChange={(e) => setField("portalAccess", e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label className="text-xs md:text-[12.5px] text-gray-700 dark:text-gray-300">
                    Allow portal access for this customer
                  </label>
                </div>
              </div>
            )}

            {activeTab === "Address" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <AddressBlock
                  title="Billing address"
                  address={formData.billingAddress}
                  onChange={(k, v) => setAddressField("billingAddress", k, v)}
                  config={billingCountryConfig}
                  countryCode={billingCountryCode}
                  onBlurField={(k) => markTouched(`billingAddress.${k}`)}
                  countryOptions={countryOptions}
                  errors={{
                    pinCode: liveErrors["billingAddress.pinCode"],
                    phone: liveErrors["billingAddress.phone"],
                  }}
                  dialCodeOptions={dialCodeOptions}
                  phonePrefix={billingPhonePrefix}
                  onPhonePrefixChange={setBillingPhonePrefix}
                />
                <AddressBlock
                  title="Shipping address"
                  address={formData.shippingAddress}
                  onChange={(k, v) => setAddressField("shippingAddress", k, v)}
                  onCopyBilling={() =>
                    setField("shippingAddress", {
                      ...formData.billingAddress,
                    })
                  }
                  config={shippingCountryConfig}
                  countryCode={shippingCountryCode}
                  onBlurField={(k) => markTouched(`shippingAddress.${k}`)}
                  countryOptions={countryOptions}
                  errors={{
                    pinCode: liveErrors["shippingAddress.pinCode"],
                    phone: liveErrors["shippingAddress.phone"],
                  }}
                  dialCodeOptions={dialCodeOptions}
                  phonePrefix={shippingPhonePrefix}
                  onPhonePrefixChange={setShippingPhonePrefix}
                />
              </div>
            )}

            {activeTab === "Contact persons" && (
              <div>
                {contactPersonsLoading ? (
                  <div className="flex items-center justify-center py-10 text-gray-500 gap-2">
                    <Loader2
                      size={18}
                      className="animate-spin text-green-500"
                    />
                    <span className="text-sm">Loading contact persons…</span>
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
                      <div className="min-w-[700px] lg:min-w-0">
                        <table className="w-full border-collapse text-xs md:text-[12.5px]">
                          <thead>
                            <tr className="bg-gray-50 dark:bg-gray-700/50 border-y border-gray-200 dark:border-gray-700">
                              {[
                                "Salutation",
                                "First name",
                                "Last name",
                                "Email",
                                "Work phone",
                                "Mobile",
                              ].map((h) => (
                                <th
                                  key={h}
                                  className="text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 px-3 py-2 md:py-2.5"
                                >
                                  {h}
                                </th>
                              ))}
                              <th className="w-10"></th>
                            </tr>
                          </thead>
                          <tbody>
                            {localContactPersons.length > 0 ? (
                              localContactPersons.map((cp, i) => (
                                <tr
                                  key={cp.id ?? `new-${i}`}
                                  className="border-b border-gray-200 dark:border-gray-700"
                                >
                                  <td className="px-1 py-1">
                                    <select
                                      value={cp.salutation || ""}
                                      onChange={(e) =>
                                        handleUpdateContactPerson(
                                          i,
                                          "salutation",
                                          e.target.value,
                                        )
                                      }
                                      className="w-full px-2 py-1.5 text-xs md:text-[12.5px] bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-600 focus:border-green-400 focus:bg-white dark:focus:bg-gray-900 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/20 transition cursor-pointer"
                                    >
                                      <option value="">Select</option>
                                      {SALUTATIONS.map((s) => {
                                        const val =
                                          typeof s === "string" ? s : s.value;
                                        const label =
                                          typeof s === "string" ? s : s.label;
                                        return (
                                          <option key={val} value={val}>
                                            {label}
                                          </option>
                                        );
                                      })}
                                    </select>
                                  </td>
                                  <td className="px-1 py-1">
                                    <input
                                      type="text"
                                      value={cp.firstName || ""}
                                      onChange={(e) =>
                                        handleUpdateContactPerson(
                                          i,
                                          "firstName",
                                          e.target.value,
                                        )
                                      }
                                      className="w-full px-2 py-1.5 text-xs md:text-[12.5px] bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-600 focus:border-green-400 focus:bg-white dark:focus:bg-gray-900 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/20 transition"
                                    />
                                  </td>
                                  <td className="px-1 py-1">
                                    <input
                                      type="text"
                                      value={cp.lastName || ""}
                                      onChange={(e) =>
                                        handleUpdateContactPerson(
                                          i,
                                          "lastName",
                                          e.target.value,
                                        )
                                      }
                                      className="w-full px-2 py-1.5 text-xs md:text-[12.5px] bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-600 focus:border-green-400 focus:bg-white dark:focus:bg-gray-900 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/20 transition"
                                    />
                                  </td>
                                  <td className="px-1 py-1">
                                    <input
                                      type="email"
                                      value={cp.email || ""}
                                      onChange={(e) =>
                                        handleUpdateContactPerson(
                                          i,
                                          "email",
                                          e.target.value,
                                        )
                                      }
                                      className="w-full px-2 py-1.5 text-xs md:text-[12.5px] bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-600 focus:border-green-400 focus:bg-white dark:focus:bg-gray-900 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/20 transition"
                                    />
                                  </td>
                                  <td className="px-1 py-1">
                                    <div className="flex">
                                      <span className="inline-flex items-center px-2 text-xs text-gray-500 bg-transparent border border-transparent">
                                        {countryConfig.dialCode}
                                      </span>
                                      <input
                                        type="text"
                                        value={cp.workPhone || ""}
                                        onChange={(e) =>
                                          handleUpdateContactPerson(
                                            i,
                                            "workPhone",
                                            e.target.value,
                                          )
                                        }
                                        className="w-full min-w-0 px-2 py-1.5 text-xs md:text-[12.5px] bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-600 focus:border-green-400 focus:bg-white dark:focus:bg-gray-900 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/20 transition"
                                      />
                                    </div>
                                  </td>
                                  <td className="px-1 py-1">
                                    <div className="flex">
                                      <span className="inline-flex items-center px-2 text-xs text-gray-500 bg-transparent border border-transparent">
                                        {countryConfig.dialCode}
                                      </span>
                                      <input
                                        type="text"
                                        value={cp.mobile || ""}
                                        onChange={(e) =>
                                          handleUpdateContactPerson(
                                            i,
                                            "mobile",
                                            e.target.value,
                                          )
                                        }
                                        className="w-full min-w-0 px-2 py-1.5 text-xs md:text-[12.5px] bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-600 focus:border-green-400 focus:bg-white dark:focus:bg-gray-900 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/20 transition"
                                      />
                                    </div>
                                  </td>
                                  <td className="px-2 py-1 text-center align-middle">
                                    <button
                                      type="button"
                                      onClick={() => removeContactPerson(i)}
                                      className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                                    >
                                      <X size={14} />
                                    </button>
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td
                                  colSpan={7}
                                  className="py-10 text-center text-gray-500 dark:text-gray-400"
                                >
                                  No contact persons added yet. Click the button
                                  below to add one.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="flex justify-center mt-6">
                      <button
                        type="button"
                        onClick={addContactPerson}
                        className="inline-flex items-center gap-1.5 px-6 py-2 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all"
                      >
                        <Plus size={14} /> Add Contact Person
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === "Remarks" && (
              <Field label="Remarks (internal notes)">
                <textarea
                  rows={5}
                  className={inputCls}
                  placeholder="Add any internal notes about this customer…"
                  value={formData.remarks}
                  onChange={(e) => setField("remarks", e.target.value)}
                />
              </Field>
            )}
          </div>
        </Card>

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
        <div className="sticky bottom-0 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-gradient-to-t from-gray-50 dark:from-gray-900 via-gray-50/95 dark:via-gray-900/95 to-transparent">
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleCancel}
              disabled={submitting || contactPersonSubmitting}
              className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                submitting ||
                loading ||
                !formOptions.loaded ||
                contactPersonSubmitting
              }
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {(submitting || contactPersonSubmitting) && (
                <Loader2 size={13} className="animate-spin" />
              )}
              {isEdit ? "Save changes" : "Create customer"}
            </button>
          </div>
        </div>
      </form>

      <TransactionNumberSettingsModal
        isOpen={isNumberSettingsOpen}
        onClose={() => setIsNumberSettingsOpen(false)}
        title="Configure Customer ID Preferences"
        initialData={numberPreferences ?? DEFAULT_NUMBER_PREFS}
        onSave={async (data) => {
          try {
            await dispatch(saveCustomerNumberPreferences(data)).unwrap();
          } catch (err) {
            setSubmitError(err || "Failed to save number preferences");
          }
        }}
      />
    </div>
  );
};

export default CustomerForm;