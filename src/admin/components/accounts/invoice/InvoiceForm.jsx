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
import { useDefaultCurrency } from "../../../hooks/useDefaultCurrency";

/* ---------- shared validation ---------- */
import { createInvoiceSchema } from "../../../../validation/schemas/invoiceSchema";
import { useFormValidation } from "../../../../validation/useFormValidation";
import CustomerQuickDrawer from "../customers/CustomerQuickDrawer";
import LineItemsTable, {
  lineSubtotal,
  lineDiscount,
  lineTaxable,
} from "../common/LineItemsTable";

/* ---------- helpers ---------- */
const getTaxLabel = (currency) => {
  switch (currency) {
    case "INR":
      return "GST";
    case "AED":
    case "SAR":
      return "VAT";
    default:
      return "Tax";
  }
};

const toLocalISO = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};
const todayISO = () => toLocalISO(new Date());
const plusDaysISO = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toLocalISO(d);
};

const numberInputCls =
  "w-full px-2 py-1.5 !text-[12.5px] !text-right bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition tabular-nums " +
  "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";

const emptyItem = (defaultCurrency = "") => ({
  id: `item-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  itemId: null,
  name: "",
  description: "",
  qty: 1,
  rate: 0,
  currency: defaultCurrency,
  tax: 0,
  taxType: "Exempt",
  discount: 0,
  discountType: "percentage",
});

/* ---------- UAE emirates for Place of Supply ---------- */
const EMIRATE_OPTIONS = [
  "Abu Dhabi",
  "Ajman",
  "Dubai",
  "Fujairah",
  "Ras Al Khaimah",
  "Sharjah",
  "Umm Al Quwain",
].map((e) => ({ value: e, label: e }));

/* ---------- tax options ---------- */
const TAX_TYPE_OPTIONS = [
  { value: "Exempt", label: "Exempt" },
  { value: "Out of Scope", label: "Out of Scope" },
  { value: "Output Tax", label: "Output Tax" },
  { value: "Input Tax", label: "Input Tax" },
  { value: "Zero Rated Tax", label: "Zero Rated Tax" },
];

/* ---------- paid-channel options ---------- */
const PAID_CHANNEL_OPTIONS = [
  { value: "Cash", label: "Cash" },
  { value: "Bank Transfer", label: "Bank Transfer" },
  { value: "Link", label: "Link" },
  { value: "Cheque", label: "Cheque" },
];

/* ---------- due date calculation ---------- */
const TERM_DAY_MAP = {
  "due on receipt": 0,
  "net 0": 0,
  immediate: 0,
  "net 7": 7,
  "net 10": 10,
  "net 15": 15,
  "net 30": 30,
  "net 45": 45,
  "net 60": 60,
  "net 90": 90,
};

const calcDueDate = (invoiceDateISO, paymentTermsLabel) => {
  if (!invoiceDateISO) return "";
  const term = String(paymentTermsLabel || "")
    .trim()
    .toLowerCase();

  const netMatch = term.match(/net\s*(\d+)/);
  let days = null;
  if (netMatch) days = parseInt(netMatch[1], 10);
  else if (term in TERM_DAY_MAP) days = TERM_DAY_MAP[term];
  else {
    const numMatch = term.match(/(\d+)/);
    days = numMatch ? parseInt(numMatch[1], 10) : 0;
  }

  const [y, m, d] = String(invoiceDateISO).slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return "";
  const base = new Date(y, m - 1, d);
  base.setDate(base.getDate() + (Number.isFinite(days) ? days : 0));
  return toLocalISO(base);
};

const lineAmount = (i) =>
  lineTaxable(i) + lineTaxable(i) * ((Number(i.tax) || 0) / 100);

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

  const [isCustomerDrawerOpen, setIsCustomerDrawerOpen] = useState(false);
  const pendingItemRef = useRef(null);
  const pendingCustomerRef = useRef(null);

  const { currencies, defaultCurrency } = useDefaultCurrency(
    formOptions.currencies,
    [
      selectedInvoice?.currency,
      ...(selectedInvoice?.items || []).map((i) => i.currency),
    ],
  );

  /* ---------- paid-channel options (merged with any API accounts) ---------- */
  const immediateThroughOptions = useMemo(() => {
    const apiList =
      formOptions.cashBankAccounts ??
      formOptions.cash_bank_accounts ??
      formOptions.bankAccounts ??
      formOptions.bank_accounts ??
      formOptions.paymentAccounts ??
      formOptions.payment_accounts ??
      [];
    const apiOptions = apiList.map((a) =>
      typeof a === "string"
        ? { value: a, label: a }
        : {
            value: a.value ?? a.id,
            label: a.label ?? a.name ?? String(a.id),
          },
    );
    const have = new Set(apiOptions.map((o) => String(o.value)));
    const extras = PAID_CHANNEL_OPTIONS.filter(
      (o) => !have.has(String(o.value)),
    );
    return [
      ...PAID_CHANNEL_OPTIONS,
      ...extras.filter((o) => !have.has(String(o.value))),
    ].length
      ? [
          ...PAID_CHANNEL_OPTIONS,
          ...apiOptions.filter(
            (o) =>
              !PAID_CHANNEL_OPTIONS.some(
                (p) => String(p.value) === String(o.value),
              ),
          ),
        ]
      : PAID_CHANNEL_OPTIONS;
  }, [formOptions]);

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
    dueDate: plusDaysISO(0),
    paymentTerms: formOptions.paymentTerms?.[0]?.value || "Due on Receipt",
    paymentMode: "Credit", // "Paid" | "Credit"
    immediatelyThrough: "",
    paymentDate: todayISO(),
    paymentReference: "",
    salesperson: "",
    subject: "",
    status: "Draft",
    currency: defaultCurrency,
    notes: "",
    terms: "",
    adjustment: 0,
    placeOfSupply: "",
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

    const rawMode = String(
      selectedInvoice.paymentMode ?? selectedInvoice.payment_mode ?? "Credit",
    ).toLowerCase();
    // Legacy "cash" values map to "Paid"
    const paymentMode =
      rawMode === "paid" || rawMode === "cash" ? "Paid" : "Credit";

    setFormData({
      invoiceNumber: selectedInvoice.invoiceNumber || "",
      orderNumber: selectedInvoice.orderNumber || "",
      customerId: selectedInvoice.customerId ?? null,
      customerName: selectedInvoice.customerName || "",
      invoiceDate: selectedInvoice.invoiceDate || todayISO(),
      dueDate: selectedInvoice.dueDate || plusDaysISO(0),
      paymentTerms: selectedInvoice.paymentTerms || "Due on Receipt",
      paymentMode,
      immediatelyThrough:
        selectedInvoice.immediatelyThrough ??
        selectedInvoice.immediately_through ??
        "",
      paymentDate:
        selectedInvoice.paymentDate ??
        selectedInvoice.payment_date ??
        todayISO(),
      paymentReference:
        selectedInvoice.paymentReference ??
        selectedInvoice.payment_reference ??
        selectedInvoice.immediatelyThroughReference ??
        "",
      salesperson: selectedInvoice.salesperson || "",
      subject: selectedInvoice.subject || "",
      status: selectedInvoice.status || "Draft",
      currency: selectedInvoice.currency || defaultCurrency,
      notes: selectedInvoice.notes || "",
      terms: selectedInvoice.terms || "",
      adjustment: selectedInvoice.adjustment || 0,
      placeOfSupply:
        selectedInvoice.placeOfSupply ?? selectedInvoice.place_of_supply ?? "",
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
              taxType: it.taxType ?? it.tax_type ?? "Exempt",
              discount: Number(it.discount) || 0,
              discountType: it.discountType ?? it.discount_type ?? "percentage",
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

  /* ---- auto-calc due date whenever invoice date or payment terms change ---- */
  useEffect(() => {
    if (!formData.invoiceDate) return;
    const computed = calcDueDate(formData.invoiceDate, formData.paymentTerms);
    if (computed && computed !== formData.dueDate) {
      setFormData((prev) => ({ ...prev, dueDate: computed }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.invoiceDate, formData.paymentTerms]);

  // Capture createdCustomer / createdItem from navigation state into refs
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

    const customerOpt = {
      value,
      label: label || String(value),
      baseCurrency: created.baseCurrency ?? created.base_currency ?? undefined,
      paymentTerms: created.paymentTerms ?? created.payment_terms ?? undefined,
      placeOfSupply:
        created.placeOfSupply ??
        created.place_of_supply ??
        created.billing_state ??
        created.state ??
        "",
    };

    setCreatedCustomer(customerOpt);
    setFormData((prev) => ({
      ...prev,
      customerId: value,
      customerName: label,
      currency: customerOpt.baseCurrency ?? prev.currency,
      paymentTerms: customerOpt.paymentTerms ?? prev.paymentTerms,
      placeOfSupply: customerOpt.placeOfSupply || prev.placeOfSupply || "",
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

  /* ---------- totals ---------- */
  const subtotal = formData.items.reduce((a, i) => a + lineSubtotal(i), 0);
  const discountAmount = formData.items.reduce(
    (a, i) => a + lineDiscount(i),
    0,
  );
  const taxTotal = formData.items.reduce(
    (a, i) => a + lineTaxable(i) * ((Number(i.tax) || 0) / 100),
    0,
  );
  const finalTotal =
    subtotal - discountAmount + taxTotal + (Number(formData.adjustment) || 0);

  const primaryCurrency =
    formData.items[0]?.currency || formData.currency || defaultCurrency;
  const taxLabel = getTaxLabel(primaryCurrency);
  const isUAE =
    String(primaryCurrency || "").toUpperCase() === "AED" ||
    String(formData.currency || "").toUpperCase() === "AED";

  const handleCustomerChange = (val) => {
    setIsCustomerDrawerOpen(false);
    const found = customerOptions.find((c) => String(c.value) === String(val));
    setFormData((prev) => ({
      ...prev,
      customerId: found?.value ?? null,
      customerName: found?.label ?? "",
      currency: found?.baseCurrency || prev.currency,
      paymentTerms:
        found?.paymentTerms ?? found?.payment_terms ?? prev.paymentTerms,
      placeOfSupply:
        found?.placeOfSupply ||
        found?.place_of_supply ||
        found?.state ||
        found?.billing_state ||
        prev.placeOfSupply ||
        "",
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

    if (!String(formData.placeOfSupply || "").trim()) {
      markTouched("placeOfSupply");
      showToast("Place of Supply is required.", "error");
      return;
    }

    const errors = validateAll();
    const firstKey = Object.keys(errors)[0];
    if (firstKey) {
      showToast(errors[firstKey], "error");
      return;
    }

    const isPaid = formData.paymentMode === "Paid";

    const payload = {
      ...formData,
      status: saveStatus,
      subtotal,
      discount: discountAmount,
      taxTotal,
      total: finalTotal,
      balanceDue: finalTotal,
      receivableAccount: "Accounts Receivable",
      // Paid-only fields — cleared when Credit
      immediatelyThrough: isPaid ? formData.immediatelyThrough : "",
      paymentDate: isPaid ? formData.paymentDate : "",
      paymentReference: isPaid ? formData.paymentReference : "",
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
        adjustment: "adjustment",
        place_of_supply: "placeOfSupply",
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
              <Field label="Customer Name" required>
                <div className="flex gap-2 items-center flex-wrap">
                  <div className="flex-1 min-w-[220px]">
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

                  {formData.customerId && (
                    <button
                      type="button"
                      onClick={() => setIsCustomerDrawerOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-300 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700/50 transition-colors shrink-0"
                    >
                      {formData.customerName
                        ? `${formData.customerName}'s Details`
                        : "Customer Details"}
                      <ChevronRight size={14} />
                    </button>
                  )}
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

          {/* Payment terms / Place of Supply / Salesperson */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-5 mt-5 pt-5 border-t border-gray-200 dark:border-gray-700">
            <Field label="Payment terms">
              <SearchableSelect
                value={formData.paymentTerms}
                onChange={(val) => setField("paymentTerms", val)}
                options={formOptions.paymentTerms}
                clearable={false}
              />
            </Field>

            {/* Place of Supply — mandatory */}
            <Field label="Place of Supply" required>
              {isUAE ? (
                <SearchableSelect
                  value={formData.placeOfSupply || ""}
                  onChange={(val) => {
                    setField("placeOfSupply", val);
                    markTouched("placeOfSupply");
                  }}
                  options={EMIRATE_OPTIONS}
                  placeholder="Select emirate"
                  clearable
                />
              ) : (
                <input
                  type="text"
                  className={`${inputCls} ${
                    liveErrors.placeOfSupply
                      ? "!border-red-400 focus:!ring-red-400/30 focus:!border-red-400"
                      : ""
                  }`}
                  placeholder="State / Province"
                  value={formData.placeOfSupply}
                  onChange={(e) => setField("placeOfSupply", e.target.value)}
                  onBlur={() => markTouched("placeOfSupply")}
                />
              )}
              {(liveErrors.placeOfSupply ||
                (!formData.placeOfSupply && false)) && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                  {liveErrors.placeOfSupply || "Place of Supply is required"}
                </p>
              )}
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

          {/* Payment Mode: Paid / Credit */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-5 mt-5 pt-5 border-t border-gray-200 dark:border-gray-700">
            <Field label="Payment Mode">
              <div className="flex items-center gap-6 h-9">
                {["Paid", "Credit"].map((mode) => (
                  <label
                    key={mode}
                    className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="paymentMode"
                      checked={formData.paymentMode === mode}
                      onChange={() =>
                        setFormData((prev) => ({
                          ...prev,
                          paymentMode: mode,
                          immediatelyThrough:
                            mode === "Paid" ? prev.immediatelyThrough : "",
                          paymentDate:
                            mode === "Paid"
                              ? prev.paymentDate || todayISO()
                              : "",
                          paymentReference:
                            mode === "Paid" ? prev.paymentReference : "",
                        }))
                      }
                      className="text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    {mode}
                  </label>
                ))}
              </div>
            </Field>

            {formData.paymentMode === "Paid" ? (
              <Field label="Immediately through" required>
                <SearchableSelect
                  value={formData.immediatelyThrough}
                  onChange={(val) => setField("immediatelyThrough", val)}
                  options={immediateThroughOptions}
                  placeholder="Select payment channel"
                  clearable={false}
                />
              </Field>
            ) : (
              <Field label="Accounts">
                <input
                  type="text"
                  className={`${inputCls} bg-gray-50 dark:bg-gray-800/50 cursor-not-allowed`}
                  value="Accounts Receivable"
                  readOnly
                />
              </Field>
            )}

            {formData.paymentMode === "Paid" && formData.immediatelyThrough && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Payment date">
                  <DateInput
                    value={formData.paymentDate}
                    onChange={(val) => setField("paymentDate", val)}
                    placeholder="dd/mm/yyyy"
                  />
                </Field>
                <Field label="Reference #">
                  <input
                    type="text"
                    className={inputCls}
                    placeholder="Transaction / receipt ref"
                    value={formData.paymentReference}
                    onChange={(e) =>
                      setField("paymentReference", e.target.value)
                    }
                  />
                </Field>
              </div>
            )}
          </div>
        </Card>

        <Card
          title="Line items"
          description="Add the products or services you're billing"
          className="!py-0"
        >
          <LineItemsTable
            items={formData.items}
            onChange={(next) => setField("items", next)}
            itemOptions={itemOptions}
            currencies={currencies}
            defaultCurrency={defaultCurrency}
            emptyItem={emptyItem}
            liveErrors={liveErrors}
            taxLabel="Taxes"
            onAddNewItem={handleCreateItem}
            showDiscount
            showCurrency
            showTaxType
            allowedTaxTypes={[
              "Exempt",
              "Out of Scope",
              "Input Tax",
              "Zero Rated Tax",
            ]}
            taxPrefill={{ "Input Tax": 5 }}
            addButtonLabel="Add row"
            minWidth="1100px"
          />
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
              <SummaryRow
                label="Discount"
                value={`-${discountAmount.toFixed(2)}`}
                valueClass="text-red-600 dark:text-red-400"
              />
              <SummaryRow label={taxLabel} value={taxTotal.toFixed(2)} />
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
      <CustomerQuickDrawer
        isOpen={isCustomerDrawerOpen}
        onClose={() => setIsCustomerDrawerOpen(false)}
        customerId={formData.customerId}
      />
    </div>
  );
};

export default InvoiceForm;
