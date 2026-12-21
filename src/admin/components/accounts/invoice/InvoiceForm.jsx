// src/admin/pages/accounts/InvoiceForm.jsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useParams, Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  createInvoice,
  updateInvoice,
  fetchInvoiceById,
  fetchInvoiceFormOptions,
  clearSelectedInvoice,
  saveNumberSettings,
} from "../../../store/slices/accounts/invoicesSlice";
import {
  X,
  ChevronRight,
  Plus,
  Trash2,
  Settings,
  Upload,
  FileText,
  UserPlus,
} from "lucide-react";
import { inputCls } from "../ui";
import SearchableSelect from "../../../../components/common/SearchableSelect";
import TransactionNumberSettingsModal from "../common/TransactionNumberSettingsModal";
import DateInput from "../../common/DateInput";
import { showToast } from "../../../components/common/Toast";

/* ---------- shared validation ---------- */
import { createInvoiceSchema } from "../../../../validation/schemas/invoiceSchema";
import { useFormValidation } from "../../../../validation/useFormValidation";

/* ---------- helpers ---------- */
const getTaxLabel = (currency) => {
  switch (currency) {
    case "INR":
      return "GST %";
    case "AED":
    case "SAR":
      return "VAT %";
    default:
      return "Tax %";
  }
};

const todayISO = () => new Date().toISOString().split("T")[0];
const plusDaysISO = (days) =>
  new Date(Date.now() + days * 86400000).toISOString().split("T")[0];
const numberInputCls =
  "w-full px-2 py-1.5 !text-[12.5px] !text-right bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition tabular-nums " +
  "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";

const emptyItem = (defaultCurrency = "INR") => ({
  id: `item-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  itemId: null,
  name: "",
  description: "",
  qty: 1,
  rate: 0,
  currency: defaultCurrency,
  tax: 0,
});

/* ---------- primitives ---------- */
const Field = ({ label, required, children, className = "" }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-300">
      {label}
      {required && <span className="text-red-500">*</span>}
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

const SummaryRow = ({ label, value, valueClass = "" }) => (
  <div className="flex items-center justify-between">
    <span className="text-gray-600 dark:text-gray-300">{label}</span>
    <span
      className={`font-medium text-gray-800 dark:text-gray-100 tabular-nums ${valueClass}`}
    >
      {value}
    </span>
  </div>
);

/* ---------- main form ---------- */
const InvoiceForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const fileInputRef = useRef(null);
  const initializedRef = useRef(false);

  const location = useLocation();
  const sourceDocument = location.state?.sourceDocument || null;

  const [attachmentId, setAttachmentId] = useState(sourceDocument?.id || null);
  const [attachmentMeta, setAttachmentMeta] = useState(sourceDocument);

  const clearAttachment = () => {
    setAttachmentId(null);
    setAttachmentMeta(null);
  };

  const formOptions = useSelector((s) => s.invoices.formOptions);
  const selectedInvoice = useSelector((s) => s.invoices.selectedInvoice);
  const { submitting, loading } = useSelector((s) => s.invoices);

  const [isNumberSettingsOpen, setIsNumberSettingsOpen] = useState(false);
  const [newFiles, setNewFiles] = useState([]);

  const [createdItems, setCreatedItems] = useState([]);
  const [createdCustomer, setCreatedCustomer] = useState(null);
  const pendingItemRef = useRef(null);
  const pendingCustomerRef = useRef(null);

  const currencies = useMemo(() => {
    const raw = formOptions.currencies;
    if (!Array.isArray(raw) || raw.length === 0)
      return [{ value: "INR", label: "INR" }];
    return raw.map((c) => (typeof c === "string" ? { value: c, label: c } : c));
  }, [formOptions.currencies]);

  const defaultCurrency = currencies[0]?.value || "INR";

  const itemOptions = useMemo(() => {
    const base = Array.isArray(formOptions.items) ? formOptions.items : [];
    if (!createdItems.length) return base;

    const seen = new Set(base.map((b) => String(b.value)));
    const extras = createdItems
      .filter((c) => c && c.value != null && !seen.has(String(c.value)))
      .map((c) => ({
        value: c.value ?? c.id,
        label: c.label ?? c.name ?? "",
        rate: Number(c.rate ?? c.cost_price ?? c.selling_price ?? 0) || 0,
        description:
          c.sales_description ?? c.purchase_description ?? c.description ?? "",
        currency: c.selling_currency ?? c.cost_currency ?? defaultCurrency,
        tax: Number(c.tax ?? c.tax_rate ?? 0) || 0,
      }));

    return [...base, ...extras];
  }, [formOptions.items, createdItems, defaultCurrency]);

  const customerOptions = useMemo(() => {
    const base = Array.isArray(formOptions.customers)
      ? formOptions.customers
      : [];
    if (!createdCustomer) return base;
    const exists = base.some(
      (c) => String(c.value) === String(createdCustomer.value),
    );
    return exists ? base : [...base, createdCustomer];
  }, [formOptions.customers, createdCustomer]);

  const [formData, setFormData] = useState({
    invoiceNumber: formOptions.nextInvoiceNumber || "",
    orderNumber: "",
    customerId: null,
    customerName: "",
    invoiceDate: todayISO(),
    dueDate: plusDaysISO(30),
    paymentTerms: formOptions.paymentTerms?.[0]?.value || "Due on Receipt",
    salesperson: "",
    subject: "",
    status: "Draft",
    currency: defaultCurrency,
    notes: "",
    terms: "",
    discount: 0,
    discountType: "percentage",
    adjustment: 0,
    items: [emptyItem(defaultCurrency)],
  });

  const setField = (key, value) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  /* ---- shared zod validation ---- */
  const existingNumbers = (formOptions.invoices || []).map((inv) => ({
    id: inv.id,
    invoiceNumber: inv.invoiceNumber ?? inv.invoice_number,
  }));

  const { liveErrors, markTouched, validateAll } = useFormValidation(
    () => createInvoiceSchema({ existingNumbers, currentId: id }),
    formData,
    [existingNumbers, id],
  );

  useEffect(() => {
    if (!formOptions.loaded) dispatch(fetchInvoiceFormOptions());
    if (isEdit) dispatch(fetchInvoiceById(id));
    else dispatch(clearSelectedInvoice());
  }, [dispatch, id, isEdit, formOptions.loaded]);

  useEffect(() => {
    if (!isEdit) {
      initializedRef.current = false;
      return;
    }
    if (!selectedInvoice) return;
    if (String(selectedInvoice.id) !== String(id)) return;
    if (initializedRef.current) return;

    setFormData({
      invoiceNumber: selectedInvoice.invoiceNumber || "",
      orderNumber: selectedInvoice.orderNumber || "",
      customerId: selectedInvoice.customerId ?? null,
      customerName: selectedInvoice.customerName || "",
      invoiceDate: selectedInvoice.invoiceDate || todayISO(),
      dueDate: selectedInvoice.dueDate || plusDaysISO(30),
      paymentTerms: selectedInvoice.paymentTerms || "Due on Receipt",
      salesperson: selectedInvoice.salesperson || "",
      subject: selectedInvoice.subject || "",
      status: selectedInvoice.status || "Draft",
      currency: selectedInvoice.currency || defaultCurrency,
      notes: selectedInvoice.notes || "",
      terms: selectedInvoice.terms || "",
      discount: selectedInvoice.discount || 0,
      discountType: selectedInvoice.discountType || "percentage",
      adjustment: selectedInvoice.adjustment || 0,
      items:
        selectedInvoice.items?.length > 0
          ? selectedInvoice.items.map((it, idx) => ({
              id: it.id || `item-${idx}-${Date.now()}`,
              itemId: it.itemId ?? null,
              name: it.name || "",
              description: it.description || "",
              qty: Number(it.qty) || 1,
              rate: Number(it.rate) || 0,
              currency:
                it.currency || selectedInvoice.currency || defaultCurrency,
              tax: Number(it.tax) || 0,
            }))
          : [emptyItem(defaultCurrency)],
    });
    initializedRef.current = true;
  }, [isEdit, selectedInvoice, id, defaultCurrency]);

  useEffect(() => {
    if (!isEdit && formOptions.nextInvoiceNumber && !formData.invoiceNumber) {
      setField("invoiceNumber", formOptions.nextInvoiceNumber);
    }
  }, [isEdit, formOptions.nextInvoiceNumber]);

  // Capture createdCustomer / createdItem from navigation state into refs
  // so they survive option reloads and are applied exactly once.
  useEffect(() => {
    const created = location.state?.createdCustomer;
    if (created) pendingCustomerRef.current = created;
  }, [location.state?.createdCustomer]);

  useEffect(() => {
    const created = location.state?.createdItem;
    if (created) {
      pendingItemRef.current = {
        ...(pendingItemRef.current || {}),
        item: created,
        rowIndex:
          typeof location.state?.returnForRowIndex === "number"
            ? location.state.returnForRowIndex
            : (pendingItemRef.current?.rowIndex ?? 0),
      };
    }
  }, [location.state?.createdItem, location.state?.returnForRowIndex]);

  // Apply the pending created customer once options are available.
  useEffect(() => {
    const created = pendingCustomerRef.current;
    if (!created) return;
    if (!formOptions.loaded) return;

    const value = created.id ?? created.value ?? created.customer?.id;
    const label =
      created.displayName ??
      created.display_name ??
      created.name ??
      created.customerName ??
      created.customer?.display_name ??
      "";

    if (value == null) {
      pendingCustomerRef.current = null;
      return;
    }

    setCreatedCustomer({ value, label: label || String(value) });
    setFormData((prev) => ({
      ...prev,
      customerId: value,
      customerName: label,
    }));

    pendingCustomerRef.current = null;
    navigate(location.pathname + location.search, {
      replace: true,
      state: {},
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formOptions.loaded, location.pathname, location.search]);

  // Apply the pending created item into its target row.
  useEffect(() => {
    const pending = pendingItemRef.current;
    if (!pending?.item) return;

    const created = pending.item;
    const newOpt = {
      value: created.id ?? created.value,
      label: created.name ?? created.label ?? "",
      rate:
        Number(
          created.selling_price ?? created.cost_price ?? created.rate ?? 0,
        ) || 0,
      description:
        created.sales_description ??
        created.purchase_description ??
        created.description ??
        "",
      currency:
        created.selling_currency ?? created.cost_currency ?? defaultCurrency,
      tax: Number(created.tax ?? created.tax_rate ?? 0) || 0,
    };

    if (newOpt.value == null) {
      pendingItemRef.current = null;
      return;
    }

    setCreatedItems((prev) => {
      const exists = prev.some((c) => String(c.value) === String(newOpt.value));
      return exists ? prev : [...prev, newOpt];
    });

    const rowIndex = pending.rowIndex ?? 0;

    setFormData((prev) => {
      const items = [...prev.items];
      const current = items[rowIndex] || {};
      items[rowIndex] = {
        ...current,
        itemId: newOpt.value,
        name: newOpt.label,
        rate: newOpt.rate,
        description: current.description || newOpt.description,
        currency: newOpt.currency || prev.currency,
        tax: newOpt.tax,
      };
      return { ...prev, items };
    });

    pendingItemRef.current = null;
    navigate(location.pathname + location.search, {
      replace: true,
      state: {},
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultCurrency, location.pathname, location.search]);

  const subtotal = formData.items.reduce(
    (a, i) => a + (Number(i.qty) || 0) * (Number(i.rate) || 0),
    0,
  );
  const taxTotal = formData.items.reduce(
    (a, i) =>
      a +
      (Number(i.qty) || 0) *
        (Number(i.rate) || 0) *
        ((Number(i.tax) || 0) / 100),
    0,
  );
  const discountAmount =
    formData.discountType === "percentage"
      ? subtotal * ((Number(formData.discount) || 0) / 100)
      : Number(formData.discount) || 0;
  const finalTotal =
    subtotal + taxTotal - discountAmount + (Number(formData.adjustment) || 0);

  const primaryCurrency =
    formData.items[0]?.currency || formData.currency || defaultCurrency;
  const taxLabel = getTaxLabel(primaryCurrency);

  const handleItemChange = (index, field, value) => {
    const next = [...formData.items];
    next[index] = { ...next[index], [field]: value };
    setField("items", next);
  };

  const handleItemSelect = (index, val) => {
    const match = itemOptions.find((it) => String(it.value) === String(val));
    setFormData((prev) => {
      const items = [...prev.items];
      items[index] = match
        ? {
            ...items[index],
            itemId: match.value,
            name: match.label,
            rate: Number(match.rate) || 0,
            description: match.description || items[index].description || "",
            currency: match.currency || prev.currency,
            tax: Number(match.tax) || 0,
          }
        : { ...items[index], itemId: null, name: "" };
      return { ...prev, items };
    });
  };

  const addItem = () =>
    setField("items", [
      ...formData.items,
      emptyItem(formData.currency || defaultCurrency),
    ]);
  const removeItem = (index) =>
    setField(
      "items",
      formData.items.filter((_, i) => i !== index),
    );

  const handleCustomerChange = (val) => {
    const found = customerOptions.find((c) => String(c.value) === String(val));
    setFormData((prev) => ({
      ...prev,
      customerId: found?.value ?? null,
      customerName: found?.label ?? "",
      currency: found?.baseCurrency || prev.currency,
      paymentTerms: found?.paymentTerms || prev.paymentTerms,
    }));
  };

  const handleCreateCustomer = () => {
    navigate("/admin/accounts/sales/customers/new", {
      state: { returnTo: location.pathname + location.search },
    });
  };

  const handleCreateItem = (index) => {
    pendingItemRef.current = { rowIndex: index };
    navigate("/admin/accounts/items/new", {
      state: {
        returnTo: location.pathname + location.search,
        returnForRowIndex: index,
      },
    });
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (newFiles.length + files.length > 10) {
      showToast("You can only upload up to 10 files.", "error");
      return;
    }
    setNewFiles((prev) => [...prev, ...files]);
  };

  const handleSaveNumberSettings = async (settings) => {
    await dispatch(saveNumberSettings(settings));
    if (settings.autoGenerate) {
      setField(
        "invoiceNumber",
        `${settings.prefix || ""}${settings.nextNumber || ""}`,
      );
    }
  };

  const handleSubmit = async (e, saveStatus) => {
    e?.preventDefault();
    if (submitting) return;

    // client-side zod validation
    const errors = validateAll();
    const firstKey = Object.keys(errors)[0];
    if (firstKey) {
      showToast(errors[firstKey], "error");
      return;
    }

    const payload = {
      ...formData,
      status: saveStatus,
      subtotal,
      taxTotal,
      total: finalTotal,
      balanceDue: finalTotal,
      newFiles,
      attachment_document_id: attachmentId,
    };

    const result = isEdit
      ? await dispatch(updateInvoice({ id, ...payload }))
      : await dispatch(createInvoice(payload));

    if (result.meta.requestStatus === "fulfilled") {
      navigate("/admin/accounts/sales/invoices");
      return;
    }

    // ✅ Map backend validation errors (Laravel-style { errors: { field: [msg] } })
    const backendErrors =
      result.payload?.errors ?? result.payload?.data?.errors ?? null;

    if (backendErrors && typeof backendErrors === "object") {
      const camelMap = {
        invoice_number: "invoiceNumber",
        order_number: "orderNumber",
        customer_id: "customerId",
        invoice_date: "invoiceDate",
        due_date: "dueDate",
        payment_terms: "paymentTerms",
        salesperson: "salesperson",
        subject: "subject",
        discount: "discount",
        adjustment: "adjustment",
        items: "items",
      };

      Object.keys(backendErrors).forEach((k) => {
        markTouched(camelMap[k] || k);
      });

      const firstVal = Object.values(backendErrors)[0];
      const firstMsg =
        (Array.isArray(firstVal) ? firstVal[0] : firstVal) ||
        result.payload?.message ||
        "Validation failed";

      showToast(String(firstMsg), "error");
      return;
    }

    // fallback: generic error message
    const fallback =
      typeof result.payload === "string"
        ? result.payload
        : result.payload?.message || "Save failed";
    showToast(fallback, "error");
  };

  if (isEdit && loading && !initializedRef.current) {
    return (
      <div className="w-full px-4 py-16 text-center text-gray-500">
        Loading invoice…
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-hidden pb-24">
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
              to="/admin/accounts/sales/invoices"
              className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              Invoices
            </Link>
            <ChevronRight size={11} className="text-gray-400" />
            <span className="text-gray-700 dark:text-gray-300 font-medium truncate">
              {isEdit ? formData.invoiceNumber || "Edit" : "New"}
            </span>
          </nav>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            {isEdit ? "Edit invoice" : "New invoice"}
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {isEdit
              ? "Update line items, dates, and terms"
              : "Create an invoice to bill your customer"}
          </p>
        </div>

        <button
          onClick={() => navigate("/admin/accounts/sales/invoices")}
          className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors shrink-0"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>

      <form
        onSubmit={(e) => handleSubmit(e, formData.status)}
        className="space-y-4"
      >
        <Card
          title="Customer & details"
          description="Who the invoice is for and its reference numbers"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-6 gap-y-5">
            <div className="lg:col-span-2 space-y-4">
              <Field label="Customer" required>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <SearchableSelect
                      value={formData.customerId}
                      onChange={handleCustomerChange}
                      options={customerOptions}
                      placeholder="Select or add a customer…"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleCreateCustomer}
                    title="Create new customer"
                    aria-label="Create new customer"
                    className="inline-flex items-center justify-center px-3 py-2 text-xs md:text-sm font-medium text-white bg-green-500 hover:bg-green-600 border border-green-500 rounded-full shadow-sm hover:shadow transition-colors shrink-0"
                  >
                    <UserPlus size={14} />
                  </button>
                </div>
                {liveErrors.customerId && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                    {liveErrors.customerId}
                  </p>
                )}
              </Field>
              <Field label="Order #">
                <input
                  type="text"
                  className={`${inputCls} ${
                    liveErrors.orderNumber
                      ? "!border-red-400 focus:!ring-red-400/30 focus:!border-red-400"
                      : ""
                  }`}
                  placeholder="Optional order number"
                  value={formData.orderNumber}
                  onChange={(e) => setField("orderNumber", e.target.value)}
                  onBlur={() => markTouched("orderNumber")}
                />
                {liveErrors.orderNumber && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                    {liveErrors.orderNumber}
                  </p>
                )}
              </Field>
              <Field label="Subject">
                <textarea
                  rows={2}
                  className={`${inputCls} ${
                    liveErrors.subject
                      ? "!border-red-400 focus:!ring-red-400/30 focus:!border-red-400"
                      : ""
                  }`}
                  placeholder="Let your customer know what this invoice is for"
                  value={formData.subject}
                  onChange={(e) => setField("subject", e.target.value)}
                  onBlur={() => markTouched("subject")}
                />
                {liveErrors.subject && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                    {liveErrors.subject}
                  </p>
                )}
              </Field>
            </div>

            <div className="space-y-4">
              <Field label="Invoice #" required>
                <div className="relative">
                  <input
                    type="text"
                    className={`${inputCls} pr-10 ${
                      liveErrors.invoiceNumber
                        ? "!border-red-400 focus:!ring-red-400/30 focus:!border-red-400"
                        : ""
                    }`}
                    value={formData.invoiceNumber}
                    onChange={(e) => setField("invoiceNumber", e.target.value)}
                    onBlur={() => markTouched("invoiceNumber")}
                  />
                  <button
                    type="button"
                    onClick={() => setIsNumberSettingsOpen(true)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 hover:text-green-700 transition-colors"
                    title="Configure Invoice Number"
                  >
                    <Settings size={16} />
                  </button>
                </div>
                {liveErrors.invoiceNumber && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                    {liveErrors.invoiceNumber}
                  </p>
                )}
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Invoice date" required>
                  <DateInput
                    value={formData.invoiceDate}
                    onChange={(val) => setField("invoiceDate", val)}
                    placeholder="dd/mm/yyyy"
                  />
                </Field>
                <Field label="Due date">
                  <DateInput
                    value={formData.dueDate}
                    onChange={(val) => setField("dueDate", val)}
                    placeholder="dd/mm/yyyy"
                  />
                  {liveErrors.dueDate && (
                    <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                      {liveErrors.dueDate}
                    </p>
                  )}
                </Field>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-5 mt-5 pt-5 border-t border-gray-200 dark:border-gray-700">
            <Field label="Payment terms">
              <SearchableSelect
                value={formData.paymentTerms}
                onChange={(val) => setField("paymentTerms", val)}
                options={formOptions.paymentTerms}
                clearable={false}
              />
            </Field>
            <Field label="Accounts receivable">
              <SearchableSelect
                value="Accounts Receivable"
                onChange={() => {}}
                options={[
                  {
                    value: "Accounts Receivable",
                    label: "Accounts Receivable",
                  },
                ]}
                clearable={false}
              />
            </Field>
            <Field label="Salesperson">
              <SearchableSelect
                value={formData.salesperson}
                onChange={(val) => setField("salesperson", val)}
                options={formOptions.salespersons}
                placeholder="Select or add salesperson"
              />
            </Field>
          </div>
        </Card>

        <Card
          title="Line items"
          description="Add the products or services you're billing"
          className="!py-0"
        >
          <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
            <table className="w-full min-w-[850px] border-collapse text-xs md:text-[12.5px]">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-y border-gray-200 dark:border-gray-700">
                  <th className="text-center text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2.5 w-10">
                    #
                  </th>
                  <th className="text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-3">
                    Item
                  </th>
                  <th className="text-right text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-3 w-20">
                    Qty
                  </th>
                  <th className="text-right text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-3 w-24">
                    Rate
                  </th>
                  <th className="text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-3 w-24">
                    Currency
                  </th>
                  <th className="text-right text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-3 w-24">
                    {taxLabel}
                  </th>
                  <th className="text-right text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-3 w-28">
                    Amount
                  </th>
                  <th className="w-10 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {formData.items.map((item, index) => (
                  <tr
                    key={item.id}
                    className="align-top group border-b border-gray-200 dark:border-gray-700"
                  >
                    <td className="text-center py-3 text-gray-400 tabular-nums">
                      {index + 1}
                    </td>
                    <td className="py-3 px-3">
                      <SearchableSelect
                        value={item.itemId ?? ""}
                        onChange={(val) => handleItemSelect(index, val)}
                        options={itemOptions}
                        placeholder="Select item…"
                        onAddNew={() => handleCreateItem(index)}
                        addNewLabel="Add new item"
                      />
                      {liveErrors[`items.${index}.itemId`] && (
                        <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                          {liveErrors[`items.${index}.itemId`]}
                        </p>
                      )}
                      <input
                        type="text"
                        placeholder="Description (optional)"
                        className="w-full mt-1 px-2 py-1 text-[11.5px] bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-600 focus:border-green-400 focus:bg-white dark:focus:bg-gray-900 rounded-md text-gray-600 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 transition"
                        value={item.description}
                        onChange={(e) =>
                          handleItemChange(index, "description", e.target.value)
                        }
                      />
                    </td>
                    <td className="py-3 px-3">
                      <input
                        type="number"
                        min="0"
                        className={numberInputCls}
                        value={item.qty}
                        onChange={(e) =>
                          handleItemChange(index, "qty", Number(e.target.value))
                        }
                      />
                    </td>
                    <td className="py-3 px-3">
                      <input
                        type="number"
                        min="0"
                        className={numberInputCls}
                        value={item.rate}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            "rate",
                            Number(e.target.value),
                          )
                        }
                      />
                    </td>
                    <td className="py-3 px-3">
                      <SearchableSelect
                        value={item.currency}
                        onChange={(val) =>
                          handleItemChange(index, "currency", val)
                        }
                        options={currencies}
                        clearable={false}
                      />
                    </td>
                    <td className="py-3 px-3">
                      <input
                        type="number"
                        min="0"
                        className={numberInputCls}
                        value={item.tax}
                        onChange={(e) =>
                          handleItemChange(index, "tax", Number(e.target.value))
                        }
                      />
                    </td>
                    <td className="text-right py-3 px-3 font-medium text-gray-800 dark:text-gray-100 tabular-nums">
                      {(
                        (Number(item.qty) || 0) * (Number(item.rate) || 0)
                      ).toFixed(2)}
                    </td>
                    <td className="py-3 text-center">
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        disabled={formData.items.length === 1}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-0"
                        title="Remove line"
                        aria-label="Remove line"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pt-3 pb-5">
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all"
            >
              <Plus size={13} /> Add row
            </button>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card title="Notes & terms">
            <div className="space-y-4">
              <Field label="Customer notes">
                <textarea
                  rows={3}
                  className={inputCls}
                  placeholder="Thanks for your business."
                  value={formData.notes}
                  onChange={(e) => setField("notes", e.target.value)}
                />
              </Field>
              <Field label="Terms & conditions">
                <textarea
                  rows={3}
                  className={inputCls}
                  placeholder="Enter the terms and conditions of your business"
                  value={formData.terms}
                  onChange={(e) => setField("terms", e.target.value)}
                />
              </Field>
            </div>
          </Card>

          <Card title="Summary" className="h-fit">
            <div className="space-y-3 text-xs md:text-[12.5px]">
              <SummaryRow label="Subtotal" value={subtotal.toFixed(2)} />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-600 dark:text-gray-300">
                    Discount
                  </span>
                  <input
                    type="number"
                    className="w-16 px-1.5 py-1 text-[11.5px] text-right bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 tabular-nums"
                    value={formData.discount}
                    onChange={(e) =>
                      setField("discount", Number(e.target.value))
                    }
                  />
                  <div className="w-24">
                    <SearchableSelect
                      value={formData.discountType}
                      onChange={(val) => setField("discountType", val)}
                      options={[
                        { value: "percentage", label: "%" },
                        { value: "amount", label: primaryCurrency },
                      ]}
                      clearable={false}
                    />
                  </div>
                </div>
                <span className="font-medium text-red-600 dark:text-red-400 tabular-nums">
                  -{discountAmount.toFixed(2)}
                </span>
              </div>
              <SummaryRow
                label={taxLabel.replace(" %", "")}
                value={taxTotal.toFixed(2)}
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-600 dark:text-gray-300">
                    Adjustment
                  </span>
                  <input
                    type="number"
                    className="w-20 px-1.5 py-1 text-[11.5px] text-right bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 tabular-nums"
                    value={formData.adjustment}
                    onChange={(e) =>
                      setField("adjustment", Number(e.target.value))
                    }
                  />
                </div>
                <span className="font-medium text-gray-700 dark:text-gray-300 tabular-nums">
                  {(Number(formData.adjustment) || 0).toFixed(2)}
                </span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-1 flex items-baseline justify-between">
                <span className="text-xs font-semibold text-gray-800 dark:text-gray-100">
                  Total ({primaryCurrency})
                </span>
                <span className="text-lg font-bold text-gray-800 dark:text-gray-50 tabular-nums">
                  {finalTotal.toFixed(2)}
                </span>
              </div>
            </div>
          </Card>
        </div>

        <Card title="Attachments" description="Up to 10 files, 10 MB each">
          <input
            type="file"
            multiple
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 border border-dashed border-gray-300 dark:border-gray-600 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            <Upload size={13} /> Upload file
          </button>
          {newFiles.length > 0 && (
            <ul className="mt-3 space-y-2">
              {newFiles.map((file, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400"
                >
                  <FileText size={14} /> {file.name}
                  <button
                    type="button"
                    onClick={() =>
                      setNewFiles(newFiles.filter((_, idx) => idx !== i))
                    }
                    className="text-red-500 hover:text-red-700"
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {selectedInvoice?.attachments?.length > 0 && (
            <ul className="mt-3 space-y-2">
              {selectedInvoice.attachments.map((att) => (
                <li
                  key={att.id}
                  className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400"
                >
                  <FileText size={14} /> {att.name}
                  <button
                    type="button"
                    className="text-red-500 hover:text-red-700"
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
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

        <div className="sticky bottom-0 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-gradient-to-t from-gray-50 dark:from-gray-900 via-gray-50/95 dark:via-gray-900/95 to-transparent">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-3 text-[11.5px] text-gray-500">
              <span>
                Total{" "}
                <span className="font-medium text-gray-700 dark:text-gray-300 tabular-nums">
                  {primaryCurrency} {finalTotal.toFixed(2)}
                </span>
              </span>
              <span className="text-gray-300 dark:text-gray-700">·</span>
              <span>
                Qty{" "}
                <span className="font-medium text-gray-700 dark:text-gray-300 tabular-nums">
                  {formData.items.reduce((a, i) => a + Number(i.qty), 0)}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => navigate("/admin/accounts/sales/invoices")}
                className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={(e) => handleSubmit(e, "Sent")}
                disabled={submitting}
                className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
              >
                Save & send
              </button>
              <button
                type="button"
                onClick={(e) => handleSubmit(e, "Draft")}
                disabled={submitting}
                className="px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-60"
              >
                {submitting
                  ? "Saving…"
                  : isEdit
                    ? "Save changes"
                    : "Save as draft"}
              </button>
            </div>
          </div>
        </div>
      </form>

      <TransactionNumberSettingsModal
        isOpen={isNumberSettingsOpen}
        onClose={() => setIsNumberSettingsOpen(false)}
        title="Configure Invoice Number Preferences"
        initialData={
          formOptions.numberSettings || {
            autoGenerate: true,
            prefix: "INV-",
            nextNumber: "000002",
            restartFiscalYear: false,
          }
        }
        onSave={handleSaveNumberSettings}
      />
    </div>
  );
};

export default InvoiceForm;
