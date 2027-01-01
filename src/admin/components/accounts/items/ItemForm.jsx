// src/admin/pages/accounts/ItemForm.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams, Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  createItem,
  updateItem,
  fetchItemById,
  fetchItemFormOptions,
  clearSelectedItem,
  clearError,
} from "../../../store/slices/accounts/itemsSlice";
import {
  X,
  HelpCircle,
  ChevronRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { inputCls } from "../ui";
import SearchableSelect from "../../../../components/common/SearchableSelect";
import { showToast } from "../../../components/common/Toast";
import { fetchVendorsForPicker } from "../../../store/slices/accounts/vendorsSlice";
import VendorFormModal from "../vendors/VendorFormModal";
import { useDefaultCurrency } from "../../../hooks/useDefaultCurrency";

/* ---------- default VAT options (fallback when API doesn't provide) ---------- */
const DEFAULT_VAT_OPTIONS = [
  { value: 5, label: "5% Standard Rated" },
  { value: 0, label: "0% Zero Rated" },
  { value: -1, label: "Exempt" },
  { value: -2, label: "Out of Scope" },
  { value: -3, label: "Reverse Charge" },
];

const TAX_TYPE_OPTIONS = [
  { value: "Exclusive", label: "Exclusive" },
  { value: "Inclusive", label: "Inclusive" },
];

/* ---------- tax calculation helpers ---------- */
const computeTaxBreakdown = (price, rate, taxType) => {
  const p = Number(price) || 0;
  const r = Number(rate) > 0 ? Number(rate) : 0;
  if (taxType === "Inclusive") {
    const net = r > 0 ? p / (1 + r / 100) : p;
    const tax = p - net;
    return { net, tax, gross: p };
  }
  // Exclusive (default)
  const tax = (p * r) / 100;
  return { net: p, tax, gross: p + tax };
};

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

const Card = ({ title, description, children, className = "" }) => (
  <section
    className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-soft ${className}`}
  >
    {(title || description) && (
      <div className="px-5 sm:px-6 pt-5 pb-1">
        {title && (
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 tracking-tight">
            {title}
          </h2>
        )}
        {description && (
          <p className="text-xs text-gray-500 mt-0.5">{description}</p>
        )}
      </div>
    )}
    <div className="px-5 sm:px-6 py-5">{children}</div>
  </section>
);

const CurrencyInput = ({
  value,
  onChange,
  required,
  currency = "",
  currencies = [],
  onCurrencyChange,
}) => (
  <div className="flex">
    {onCurrencyChange && currencies.length > 1 ? (
      <select
        value={currency}
        onChange={(e) => onCurrencyChange(e.target.value)}
        className="px-2 text-xs font-medium text-gray-600 bg-gray-50 dark:bg-gray-700/50 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg focus:outline-none"
      >
        {currencies.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>
    ) : (
      <span className="inline-flex items-center px-3 text-xs font-medium text-gray-500 bg-gray-50 dark:bg-gray-700/50 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg">
        {currency}
      </span>
    )}
    <input
      type="number"
      step="0.01"
      min="0"
      value={value}
      onChange={onChange}
      required={required}
      className="flex-1 min-w-0 px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-r-lg text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition tabular-nums"
    />
  </div>
);

/* ---------- tax preview box ---------- */
const TaxPreview = ({ price, rate, taxType, currency }) => {
  const { net, tax, gross } = computeTaxBreakdown(price, rate, taxType);
  if (!Number(price)) return null;
  return (
    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">
      <span>
        Net: <span className="font-medium text-gray-700 dark:text-gray-300">{currency} {net.toFixed(2)}</span>
      </span>
      <span className="text-gray-300 dark:text-gray-600">·</span>
      <span>
        VAT: <span className="font-medium text-gray-700 dark:text-gray-300">{currency} {tax.toFixed(2)}</span>
      </span>
      <span className="text-gray-300 dark:text-gray-600">·</span>
      <span>
        Gross: <span className="font-medium text-gray-700 dark:text-gray-300">{currency} {gross.toFixed(2)}</span>
      </span>
    </div>
  );
};

/* ---------- page ---------- */

const ItemForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { id } = useParams();
  const isEdit = !!id;

  const itemsSlice = useSelector((state) => state.items) || {};
  const vendorsSlice = useSelector((state) => state.vendors) || {};

  const formOptions = itemsSlice.formOptions;
  const selectedItem = itemsSlice.selectedItem;
  const submitting = itemsSlice.submitting;
  const loading = itemsSlice.loading;
  const error = itemsSlice.error;

  const { currencies, defaultCurrency } = useDefaultCurrency(
    formOptions?.currencies,
    [selectedItem?.selling_currency, selectedItem?.cost_currency],
  );

  const vendorsFromApi = vendorsSlice.vendorOptions || [];
  const vendorsLoading = vendorsSlice.optionsLoading;

  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  /* ---------- VAT options (prefer API, fallback to defaults) ---------- */
  const vatOptions = useMemo(() => {
    const apiRates = formOptions?.tax_rates || formOptions?.taxes || [];
    if (apiRates.length > 0) {
      return apiRates.map((t) =>
        typeof t === "string"
          ? { value: t, label: t }
          : {
              value: t.rate ?? t.value ?? t.percentage ?? 0,
              label: t.label ?? t.name ?? `${t.rate ?? t.value ?? 0}%`,
            },
      );
    }
    return DEFAULT_VAT_OPTIONS;
  }, [formOptions]);

  /* ---------- helpers: convert API payload <-> form state ---------- */

  const toFormState = (item) => ({
    name: item?.name ?? "",
    type: item?.type ?? "Goods",
    usage_unit: item?.usage_unit ?? item?.usageUnit ?? "",
    selling_price: item?.selling_price ?? item?.rate ?? "",
    selling_tax_rate:
      item?.selling_tax_rate ?? item?.sales_tax_rate ?? item?.tax_rate ?? 5,
    selling_tax_type:
      item?.selling_tax_type ?? item?.sales_tax_type ?? item?.tax_type ?? "Exclusive",
    sales_account: item?.sales_account ?? item?.salesAccount ?? "",
    sales_description: item?.sales_description ?? item?.description ?? "",
    cost_price: item?.cost_price ?? item?.purchaseRate ?? "",
    cost_tax_rate:
      item?.cost_tax_rate ?? item?.purchase_tax_rate ?? item?.tax_rate ?? 5,
    cost_tax_type:
      item?.cost_tax_type ?? item?.purchase_tax_type ?? item?.tax_type ?? "Exclusive",
    purchase_account: item?.purchase_account ?? item?.purchaseAccount ?? "",
    preferred_vendor_id:
      item?.preferred_vendor_id ?? item?.preferredVendorId ?? "",
    purchase_description:
      item?.purchase_description ?? item?.purchaseDescription ?? "",
    status: item?.status ?? "active",
    selling_currency: item?.selling_currency ?? item?.sellingCurrency ?? "",
    cost_currency: item?.cost_currency ?? item?.costCurrency ?? "",
  });

  const toApiPayload = (form, fallbackCurrency = "AED") => {
    const isService = form.type === "Service";
    const sellTax = computeTaxBreakdown(
      form.selling_price,
      form.selling_tax_rate,
      form.selling_tax_type,
    );
    const costTax = computeTaxBreakdown(
      form.cost_price,
      form.cost_tax_rate,
      form.cost_tax_type,
    );

    return {
      name: form.name.trim(),
      type: form.type,
      // Hide & bypass usage_unit for Service items
      usage_unit: isService ? null : form.usage_unit || null,
      selling_price: Number(form.selling_price) || 0,
      selling_currency: form.selling_currency || fallbackCurrency,
      selling_tax_rate: Number(form.selling_tax_rate) || 0,
      selling_tax_type: form.selling_tax_type || "Exclusive",
      selling_tax_amount: Number(sellTax.tax.toFixed(2)),
      selling_net_amount: Number(sellTax.net.toFixed(2)),
      sales_account: form.sales_account || null,
      sales_description: form.sales_description || null,
      cost_price: Number(form.cost_price) || 0,
      cost_currency: form.cost_currency || fallbackCurrency,
      cost_tax_rate: Number(form.cost_tax_rate) || 0,
      cost_tax_type: form.cost_tax_type || "Exclusive",
      cost_tax_amount: Number(costTax.tax.toFixed(2)),
      cost_net_amount: Number(costTax.net.toFixed(2)),
      purchase_account: form.purchase_account || null,
      preferred_vendor_id:
        form.preferred_vendor_id !== "" && form.preferred_vendor_id != null
          ? Number(form.preferred_vendor_id) || null
          : null,
      purchase_description: form.purchase_description || null,
      status: form.status || "active",
    };
  };

  const [formData, setFormData] = useState(() => toFormState(null));

  /* ---- Handle returning from vendor creation ---- */
  useEffect(() => {
    const searchString = window.location.search || location.search;
    const searchParams = new URLSearchParams(searchString);
    const newVendorId = searchParams.get("newVendorId");

    if (newVendorId) {
      setFormData((prev) => ({
        ...prev,
        preferred_vendor_id: Number(newVendorId),
      }));
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [location.search]);

  useEffect(() => {
    setHydrated(false);
    setFormData(toFormState(null));
    dispatch(clearSelectedItem());
    dispatch(clearError());
  }, [id, dispatch]);

  /* ---- load form options on mount (once) ---- */
  useEffect(() => {
    if (!formOptions?.loaded) dispatch(fetchItemFormOptions());
  }, [dispatch, formOptions?.loaded]);

  /* ---- load current item when editing ---- */
  useEffect(() => {
    if (isEdit && String(selectedItem?.id) !== String(id)) {
      dispatch(fetchItemById(id));
    }
  }, [dispatch, id, isEdit, selectedItem?.id]);

  /* ---- hydrate form once data is available ---- */
  useEffect(() => {
    if (
      isEdit &&
      selectedItem &&
      String(selectedItem.id) === String(id) &&
      !hydrated
    ) {
      setFormData(toFormState(selectedItem));
      setHydrated(true);
    }
  }, [isEdit, selectedItem, id, hydrated]);

  /* ---- load vendor list for the preferred-vendor dropdown ---- */
  useEffect(() => {
    if (vendorsFromApi.length === 0) {
      dispatch(fetchVendorsForPicker());
    }
  }, [dispatch, vendorsFromApi.length]);

  /* ---- cleanup on unmount ---- */
  useEffect(() => {
    return () => {
      dispatch(clearSelectedItem());
      dispatch(clearError());
    };
  }, [dispatch]);

  const handleVendorCreated = (vendor) => {
    dispatch(fetchVendorsForPicker());
    setField("preferred_vendor_id", Number(vendor.id));
    setVendorModalOpen(false);
  };

  const handleCreateVendor = () => {
    const returnUrl = encodeURIComponent(
      isEdit ? `/admin/accounts/items/edit/${id}` : `/admin/accounts/items/new`,
    );
    navigate(
      `/admin/accounts/purchases/vendors/new?returnTo=${returnUrl}&returnField=preferred_vendor_id`,
    );
  };

  const handleClose = () => {
    const returnTo = location.state?.returnTo;
    if (returnTo) {
      navigate(returnTo, { replace: true });
      return;
    }
    navigate("/admin/accounts/items");
  };

  /* ---- derived options ---- */
  const unitOptions = useMemo(
    () => formOptions?.usage_units || [],
    [formOptions],
  );

  const salesAccountOptions = useMemo(
    () => formOptions?.sales_accounts || [],
    [formOptions],
  );

  const purchaseAccountOptions = useMemo(
    () => formOptions?.purchase_accounts || [],
    [formOptions],
  );

  const vendorOptions = useMemo(() => {
    const list =
      vendorsFromApi.length > 0 ? vendorsFromApi : formOptions?.vendors || [];
    const seen = new Set();
    return list.filter((o) => {
      if (seen.has(o.value)) return false;
      seen.add(o.value);
      return true;
    });
  }, [vendorsFromApi, formOptions]);

  const setField = (key, value) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  const handleTypeChange = (newType) => {
    setFormData((prev) => ({
      ...prev,
      type: newType,
      // Clear usage_unit when switching to Service so it's truly bypassed
      usage_unit: newType === "Service" ? "" : prev.usage_unit,
    }));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (submitting) return;

    // Only name is strictly required; sales/purchase fields are optional
    if (!formData.name.trim()) {
      showToast("Name is required", "error");
      return;
    }

    const payload = toApiPayload(formData, defaultCurrency);

    try {
      let result;
      if (isEdit) {
        result = await dispatch(updateItem({ id, ...payload })).unwrap();
        showToast("Item updated", "success");
      } else {
        result = await dispatch(createItem(payload)).unwrap();
        showToast("Item created", "success");
      }

      const returnTo = location.state?.returnTo;
      if (returnTo) {
        navigate(returnTo, {
          replace: true,
          state: { createdItem: result },
        });
        return;
      }

      navigate("/admin/accounts/items");
    } catch (err) {
      showToast(typeof err === "string" ? err : "Save failed", "error");
    }
  };

  const title = isEdit ? "Edit item" : "New item";
  const isService = formData.type === "Service";

  return (
    <div className="w-full overflow-x-hidden pb-24 px-2 md:px-4">
      {/* ---- Header ---- */}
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
              to="/admin/accounts/items"
              className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              Items
            </Link>
            <ChevronRight size={11} className="text-gray-400" />
            <span className="text-gray-700 dark:text-gray-300 font-medium truncate">
              {isEdit ? selectedItem?.name || "Edit" : "New"}
            </span>
          </nav>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            {title}
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {isEdit
              ? "Update pricing, accounts, and vendor defaults"
              : "Add a good or service you buy or sell"}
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
            <span className="text-sm">Loading item…</span>
          </div>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Basic Information */}
          <Card
            title="Basic information"
            description="Name, type, and unit of measure"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
              <Field label="Name" required className="md:col-span-2">
                <input
                  type="text"
                  className={inputCls}
                  value={formData.name}
                  onChange={(e) => setField("name", e.target.value)}
                  required
                  autoFocus={!isEdit}
                />
              </Field>

              <Field label="Type" required>
                <div className="flex items-center gap-5 h-9">
                  {(formOptions?.types?.length
                    ? formOptions.types
                    : ["Goods", "Service"]
                  ).map((t) => (
                    <label
                      key={t}
                      className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="type"
                        checked={formData.type === t}
                        onChange={() => handleTypeChange(t)}
                        className="text-green-500 focus:ring-green-400 border-gray-300"
                      />
                      {t}
                    </label>
                  ))}
                </div>
              </Field>

              {/* Usage Unit: hidden for Service items */}
              {!isService && (
                <Field label="Usage unit" hint>
                  <SearchableSelect
                    value={formData.usage_unit}
                    onChange={(val) => setField("usage_unit", val)}
                    options={unitOptions}
                    placeholder="Select or type to add"
                    searchPlaceholder="Search units..."
                    clearable
                  />
                </Field>
              )}
            </div>
          </Card>

          {/* Sales Information */}
          <Card
            title="Sales information"
            description="How this item is priced and posted when you sell it"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
              {/* Selling price */}
              <Field label="Selling price">
                <CurrencyInput
                  currency={formData.selling_currency || defaultCurrency}
                  currencies={currencies}
                  onCurrencyChange={(c) => setField("selling_currency", c)}
                  value={formData.selling_price}
                  onChange={(e) => setField("selling_price", e.target.value)}
                />
                <TaxPreview
                  price={formData.selling_price}
                  rate={formData.selling_tax_rate}
                  taxType={formData.selling_tax_type}
                  currency={formData.selling_currency || defaultCurrency}
                />
              </Field>

              {/* VAT dropdown */}
              <Field label="VAT" hint>
                <SearchableSelect
                  value={formData.selling_tax_rate}
                  onChange={(val) => setField("selling_tax_rate", val)}
                  options={vatOptions}
                  placeholder="Select VAT"
                  clearable={false}
                />
              </Field>

              {/* Tax Type */}
              <Field label="Tax Type" hint>
                <SearchableSelect
                  value={formData.selling_tax_type}
                  onChange={(val) => setField("selling_tax_type", val)}
                  options={TAX_TYPE_OPTIONS}
                  placeholder="Select tax type"
                  clearable={false}
                />
              </Field>

              <Field label="Sales account">
                <SearchableSelect
                  value={formData.sales_account}
                  onChange={(val) => setField("sales_account", val)}
                  options={salesAccountOptions}
                  placeholder="Select account"
                  searchPlaceholder="Search accounts..."
                  clearable
                />
              </Field>

              <Field label="Description" className="md:col-span-2">
                <textarea
                  rows={2}
                  className={inputCls}
                  value={formData.sales_description}
                  onChange={(e) =>
                    setField("sales_description", e.target.value)
                  }
                  placeholder="Optional notes shown on invoices"
                />
              </Field>
            </div>
          </Card>

          {/* Purchase Information */}
          <Card
            title="Purchase information"
            description="Cost, expense account, and preferred vendor"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
              {/* Cost price */}
              <Field label="Cost price">
                <CurrencyInput
                  currency={formData.cost_currency || defaultCurrency}
                  currencies={currencies}
                  onCurrencyChange={(c) => setField("cost_currency", c)}
                  value={formData.cost_price}
                  onChange={(e) => setField("cost_price", e.target.value)}
                />
                <TaxPreview
                  price={formData.cost_price}
                  rate={formData.cost_tax_rate}
                  taxType={formData.cost_tax_type}
                  currency={formData.cost_currency || defaultCurrency}
                />
              </Field>

              {/* VAT dropdown */}
              <Field label="VAT" hint>
                <SearchableSelect
                  value={formData.cost_tax_rate}
                  onChange={(val) => setField("cost_tax_rate", val)}
                  options={vatOptions}
                  placeholder="Select VAT"
                  clearable={false}
                />
              </Field>

              {/* Tax Type */}
              <Field label="Tax Type" hint>
                <SearchableSelect
                  value={formData.cost_tax_type}
                  onChange={(val) => setField("cost_tax_type", val)}
                  options={TAX_TYPE_OPTIONS}
                  placeholder="Select tax type"
                  clearable={false}
                />
              </Field>

              <Field label="Purchase account">
                <SearchableSelect
                  value={formData.purchase_account}
                  onChange={(val) => setField("purchase_account", val)}
                  options={purchaseAccountOptions}
                  placeholder="Select account"
                  searchPlaceholder="Search accounts..."
                  clearable
                />
              </Field>

              <Field label="Preferred vendor" className="md:col-span-2">
                <SearchableSelect
                  value={formData.preferred_vendor_id}
                  onChange={(val) => setField("preferred_vendor_id", val)}
                  options={vendorOptions}
                  placeholder={
                    vendorsLoading && vendorOptions.length === 0
                      ? "Loading vendors…"
                      : "Select vendor"
                  }
                  searchPlaceholder="Search vendors..."
                  clearable
                  disabled={vendorsLoading && vendorOptions.length === 0}
                  onAddNew={() => setVendorModalOpen(true)}
                  addNewLabel="Add new vendor"
                />
              </Field>

              <Field label="Description" className="md:col-span-2">
                <textarea
                  rows={2}
                  className={inputCls}
                  value={formData.purchase_description}
                  onChange={(e) =>
                    setField("purchase_description", e.target.value)
                  }
                  placeholder="Optional notes shown on bills"
                />
              </Field>
            </div>
          </Card>

          {/* Footer actions */}
          <div className="sticky bottom-0 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-gradient-to-t from-gray-50 dark:from-gray-900 via-gray-50/95 dark:via-gray-900/95 to-transparent">
            <div className="flex items-center justify-end gap-2 pt-2">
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
                {isEdit ? "Save changes" : "Create item"}
              </button>
            </div>
          </div>
        </form>
      )}
      {vendorModalOpen && (
        <VendorFormModal
          onClose={() => setVendorModalOpen(false)}
          onCreated={handleVendorCreated}
        />
      )}
    </div>
  );
};

export default ItemForm;