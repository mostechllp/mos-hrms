// src/admin/pages/accounts/CreditNoteForm.jsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  createCreditNote,
  updateCreditNote,
  fetchCreditNoteById,
  fetchCreditNoteFormOptions,
  fetchCustomerDetails,
  fetchNumberPreferences,
  updateNumberPreferences,
  clearCustomerDetails,
} from "../../../store/slices/accounts/creditNotesSlice";
import {
  X,
  Plus,
  Trash2,
  Settings,
  Loader2,
  UserPlus,
  ChevronRight,
  FileText,
  Check,
  ListChecks,
} from "lucide-react";
import { inputCls } from "../ui";
import SearchableSelect from "../../../../components/common/SearchableSelect";
import DateInput from "../../common/DateInput";
import TransactionNumberSettingsModal from "../common/TransactionNumberSettingsModal";
import { showToast } from "../../../components/common/Toast";
import { useDefaultCurrency } from "../../../hooks/useDefaultCurrency";
import CustomerQuickDrawer from "../customers/CustomerQuickDrawer";
import LineItemsTable from "../common/LineItemsTable";

/* ---------- tax options ---------- */
const TAX_TYPE_OPTIONS = [
  { value: "Exempt", label: "Exempt", rate: 0 },
  { value: "Out of Scope", label: "Out of Scope", rate: 0 },
  { value: "Output Tax", label: "Output Tax", rate: 5 },
  { value: "Zero Rated Tax", label: "Zero Rated Tax", rate: 0 },
];

/* ---------- helpers ---------- */

const getTaxLabel = (currency) => {
  switch (currency) {
    case "INR":
      return "GST";
    case "AED":
    case "SAR":
      return "VAT";
    case "USD":
    case "EUR":
    case "GBP":
      return "Tax";
    default:
      return "Tax";
  }
};

const emptyItem = (currency = "", account = "") => ({
  id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  itemId: null,
  name: "",
  description: "",
  account,
  qty: 1,
  rate: 0,
  currency,
  tax: 0,
  taxType: "Exempt",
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

const SummaryRow = ({ label, value }) => (
  <div className="flex items-center justify-between">
    <span className="text-gray-600 dark:text-gray-300">{label}</span>
    <span className="font-medium text-gray-800 dark:text-gray-100 tabular-nums">
      {value}
    </span>
  </div>
);

/* ---------- page ---------- */

const CreditNoteForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const location = useLocation();
  const sourceInvoice = location.state?.sourceInvoice || null;

  const selectedNote = useSelector((s) => s.creditNotes.selectedNote);
  const formOptions = useSelector((s) => s.creditNotes.formOptions);
  const customerDetails = useSelector((s) => s.creditNotes.customerDetails);
  const numberPreferences = useSelector((s) => s.creditNotes.numberPreferences);
  const submitting = useSelector((s) => s.creditNotes.submitting);
  const optionsLoading = useSelector((s) => s.creditNotes.optionsLoading);
  const error = useSelector((s) => s.creditNotes.error);

  // Invoices for the selected customer (fetched from invoices slice / API)
  const [customerInvoices, setCustomerInvoices] = useState([]);
  const [customerInvoicesLoading, setCustomerInvoicesLoading] = useState(false);
  const [invoiceDropdownOpen, setInvoiceDropdownOpen] = useState(false);
  const [invoiceDrawerOpen, setInvoiceDrawerOpen] = useState(false);

  const { currencies: currencyOptions, defaultCurrency } = useDefaultCurrency(
    formOptions.currencies,
    [
      selectedNote?.currency,
      ...(selectedNote?.items || []).map((i) => i.currency),
    ],
  );

  const [isNumberSettingsOpen, setIsNumberSettingsOpen] = useState(false);
  const [isCustomerDrawerOpen, setIsCustomerDrawerOpen] = useState(false);

  /* ---- newly-created entities coming back from their forms ---- */
  const [createdCustomer, setCreatedCustomer] = useState(null);
  const [createdItems, setCreatedItems] = useState([]);
  const pendingCustomerRef = useRef(null);
  const pendingItemRef = useRef(null);

  const [formData, setFormData] = useState({
    creditNoteNumber: "",
    customerId: "",
    customerName: "",
    date: new Date().toISOString().split("T")[0],
    reference: "",
    invoiceNumbers: [], // NEW: multiple invoice numbers
    status: "Draft",
    currency: defaultCurrency,
    subject: "",
    salesperson: "",
    notes: "",
    terms: "",
    discount: 0,
    discountType: "percentage",
    adjustment: 0,
    items: [emptyItem(defaultCurrency, "")],
  });

  /* ---- load options, customers, number prefs ---- */
  useEffect(() => {
    dispatch(fetchCreditNoteFormOptions());
    dispatch(fetchNumberPreferences());
    return () => dispatch(clearCustomerDetails());
  }, [dispatch]);

  /* ---- fetch existing note on edit ---- */
  useEffect(() => {
    if (id) dispatch(fetchCreditNoteById(id));
  }, [dispatch, id]);

  /* ---- hydrate from existing note ---- */
  useEffect(() => {
    if (id && selectedNote && String(selectedNote.id) === String(id)) {
      setFormData({
        creditNoteNumber: selectedNote.creditNoteNumber || "",
        customerId: selectedNote.customerId ?? "",
        customerName: selectedNote.customerName || "",
        date: selectedNote.date || new Date().toISOString().split("T")[0],
        reference: selectedNote.reference || "",
        invoiceNumbers:
          selectedNote.invoiceNumbers ??
          selectedNote.invoice_numbers ??
          (selectedNote.invoiceNumber
            ? [selectedNote.invoiceNumber]
            : selectedNote.invoice_number
              ? [selectedNote.invoice_number]
              : []),
        status: selectedNote.status || "Draft",
        currency: selectedNote.currency || defaultCurrency,
        subject: selectedNote.subject || "",
        salesperson: selectedNote.salesperson || "",
        notes: selectedNote.notes || "",
        terms: selectedNote.terms || "",
        discount: Number(selectedNote.discount) || 0,
        discountType: selectedNote.discountType || "percentage",
        adjustment: Number(selectedNote.adjustment) || 0,
        items:
          selectedNote.items && selectedNote.items.length
            ? selectedNote.items.map((it) => {
                const taxType =
                  it.taxType ??
                  it.tax_type ??
                  (Number(it.tax ?? it.tax_rate) > 0 ? "Output Tax" : "Exempt");
                return {
                  id: it.id || emptyItem().id,
                  itemId: it.itemId ?? it.item_id ?? null,
                  name: it.name || "",
                  description: it.description || "",
                  account: it.account || "",
                  qty: Number(it.qty) || 1,
                  rate: Number(it.rate) || 0,
                  currency: it.currency || defaultCurrency,
                  tax: Number(it.tax ?? it.tax_rate) || 0,
                  taxType,
                };
              })
            : [emptyItem()],
      });
    }
  }, [id, selectedNote]);

  /* ---- hydrate defaults for new form, or prefill from sourceInvoice ---- */
  useEffect(() => {
    if (id || !formOptions.loaded) return;

    const d = formOptions.defaults || {};
    const defaultAccount =
      d.item_account ??
      formOptions.accounts?.[0]?.value ??
      formOptions.accounts?.[0] ??
      "";

    setFormData((prev) => {
      let next = {
        ...prev,
        creditNoteNumber:
          prev.creditNoteNumber || formOptions.next_credit_note_number || "",
        currency: prev.currency || defaultCurrency,
        notes:
          prev.notes || d.customer_notes || formOptions.default_notes || "",
        terms:
          prev.terms ||
          d.terms_and_conditions ||
          formOptions.default_terms ||
          "",
        discountType:
          d.discount_type === "percent"
            ? "percentage"
            : d.discount_type || prev.discountType,
        items:
          prev.items.length === 1 && !prev.items[0].account
            ? [
                {
                  ...prev.items[0],
                  account: defaultAccount,
                  currency: defaultCurrency,
                },
              ]
            : prev.items,
      };

      // Prefill from sourceInvoice
      if (sourceInvoice) {
        const inv = sourceInvoice;
        next = {
          ...next,
          customerId: inv.customerId ?? next.customerId,
          customerName: inv.customerName ?? next.customerName,
          currency: inv.currency || next.currency,
          reference: next.reference || inv.invoiceNumber || "",
          invoiceNumbers: inv.invoiceNumber
            ? [inv.invoiceNumber]
            : next.invoiceNumbers,
          items:
            Array.isArray(inv.items) && inv.items.length > 0
              ? inv.items.map((it, idx) => {
                  const tax = Number(it.tax ?? 0) || 0;
                  return {
                    id: it.id || `item-${idx}-${Date.now()}`,
                    itemId: it.itemId ?? it.item_id ?? null,
                    name: it.name || "",
                    description: it.description || "",
                    account: it.account || defaultAccount || "",
                    qty: Number(it.qty) ?? 1,
                    rate: Number(it.rate) ?? 0,
                    currency:
                      it.currency ||
                      inv.currency ||
                      next.currency ||
                      defaultCurrency,
                    tax,
                    taxType:
                      it.taxType ??
                      it.tax_type ??
                      (tax > 0 ? "Input Tax" : "Exempt"),
                  };
                })
              : next.items,
        };
      }

      return next;
    });

    if (sourceInvoice) {
      navigate(location.pathname + location.search, {
        replace: true,
        state: {},
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formOptions.loaded, id, sourceInvoice, defaultCurrency]);

  /* ---- fetch customer details when customerId changes ---- */
  useEffect(() => {
    if (formData.customerId) {
      dispatch(fetchCustomerDetails(formData.customerId));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, formData.customerId]);

  /* ---- fetch invoices for the selected customer ---- */
  useEffect(() => {
    if (!formData.customerId) {
      setCustomerInvoices([]);
      return;
    }
    let cancelled = false;
    const load = async () => {
      setCustomerInvoicesLoading(true);
      try {
        // Try the standard invoices endpoint filtered by customer.
        // Adjust the URL/params to match your backend if it differs.
        const { default: apiClient } = await import("../../../../utils/apiClient");
        const { data } = await apiClient.get("/accounts/sales/invoices", {
          params: { customer_id: formData.customerId, per_page: 100 },
        });
        if (cancelled) return;
        const raw = data?.data ?? data;
        const list = Array.isArray(raw) ? raw : raw?.data ?? [];
        const normalized = list.map((inv) => ({
          id: inv.id,
          invoiceNumber: inv.invoice_number ?? inv.invoiceNumber ?? "",
          invoiceDate: (inv.invoice_date ?? inv.invoiceDate ?? "").slice(0, 10),
          total: Number(inv.total ?? 0),
          balanceDue: Number(inv.balance_due ?? inv.balanceDue ?? 0),
          status: inv.status ?? "Sent",
          items: inv.items || [],
        }));
        setCustomerInvoices(normalized);
      } catch {
        if (!cancelled) setCustomerInvoices([]);
      } finally {
        if (!cancelled) setCustomerInvoicesLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [formData.customerId]);

  /* ---- close invoice dropdown on outside click ---- */
  useEffect(() => {
    if (!invoiceDropdownOpen) return;
    const onDocClick = (e) => {
      if (e.target.closest?.("[data-invoice-dropdown]")) return;
      setInvoiceDropdownOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [invoiceDropdownOpen]);

  /* ---- sync customer name + base currency from customerDetails ---- */
  useEffect(() => {
    if (!customerDetails) return;
    setFormData((prev) => ({
      ...prev,
      customerName: prev.customerName || customerDetails.name || "",
      currency: prev.currency || customerDetails.baseCurrency || "INR",
    }));
  }, [customerDetails]);

  /* ---- capture createdCustomer / createdItem from nav state ---- */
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

  /* ---- apply created customer once options are loaded ---- */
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

  /* ---- apply created item into its target row ---- */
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
        created.selling_currency ??
        created.cost_currency ??
        formData.currency ??
        "INR",
      account:
        created.sales_account ??
        created.purchase_account ??
        created.account ??
        "",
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
        account: current.account || newOpt.account,
        tax: newOpt.tax,
        taxType: newOpt.tax > 0 ? "Output Tax" : "Exempt",
      };
      return { ...prev, items };
    });

    pendingItemRef.current = null;
    navigate(location.pathname + location.search, {
      replace: true,
      state: {},
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);

  const setField = (key, value) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  /* ---- option lists from API ---- */
  const customerOptions = useMemo(() => {
    const base = (formOptions.customers || []).map((c) => ({
      value: c.value,
      label: c.label,
    }));
    if (!createdCustomer) return base;
    const exists = base.some(
      (c) => String(c.value) === String(createdCustomer.value),
    );
    return exists ? base : [...base, createdCustomer];
  }, [formOptions.customers, createdCustomer]);

  const accountOptions = useMemo(
    () =>
      (formOptions.accounts || []).map((a) =>
        typeof a === "string"
          ? { value: a, label: a }
          : { value: a.value ?? a.id, label: a.label ?? a.name ?? a.value },
      ),
    [formOptions.accounts],
  );

  const salespersonOptions = useMemo(
    () =>
      (formOptions.salespersons || []).map((s) =>
        typeof s === "string"
          ? { value: s, label: s }
          : { value: s.value ?? s.id, label: s.label ?? s.name ?? s.value },
      ),
    [formOptions.salespersons],
  );

  const discountTypeOptions = useMemo(
    () => [
      { value: "percentage", label: "%" },
      { value: "amount", label: formData.currency || "INR" },
    ],
    [formData.currency],
  );

  const itemOptions = useMemo(() => {
    const base = (formOptions.items || []).map((it) =>
      typeof it === "string"
        ? {
            value: it,
            label: it,
            rate: 0,
            description: "",
            currency: "INR",
            account: "",
            tax: 0,
          }
        : {
            value: it.value ?? it.id,
            label: it.label ?? it.name ?? "",
            rate: Number(it.rate ?? it.selling_price ?? 0),
            description: it.description ?? it.sales_description ?? "",
            currency: it.currency ?? it.selling_currency ?? "INR",
            account: it.account ?? it.sales_account ?? "",
            tax: Number(it.tax ?? 0),
          },
    );

    if (!createdItems.length) return base;

    const seen = new Set(base.map((b) => String(b.value)));
    const extras = createdItems
      .filter((c) => c && c.value != null && !seen.has(String(c.value)))
      .map((c) => ({
        value: c.value ?? c.id,
        label: c.label ?? c.name ?? "",
        rate: Number(c.rate ?? c.cost_price ?? c.selling_price) || 0,
        description:
          c.sales_description ?? c.purchase_description ?? c.description ?? "",
        currency: c.selling_currency ?? c.cost_currency ?? "INR",
        account: c.sales_account ?? c.purchase_account ?? c.account ?? "",
        tax: Number(c.tax ?? c.tax_rate) || 0,
      }));

    return [...base, ...extras];
  }, [formOptions.items, createdItems]);

  /* ---- customer change ---- */
  const handleCustomerChange = (customerId) => {
    setIsCustomerDrawerOpen(false);
    const match = (formOptions.customers || []).find(
      (c) => String(c.value) === String(customerId),
    );
    setFormData((prev) => ({
      ...prev,
      customerId,
      customerName: match?.label || prev.customerName,
      currency: match?.baseCurrency || prev.currency,
      invoiceNumbers: [], // reset selected invoices when customer changes
    }));
    // Open the invoice drawer automatically once a customer is chosen
    if (customerId) setInvoiceDrawerOpen(true);
  };

  /* ---- toggle an invoice selection (from drawer or dropdown) ---- */
  const toggleInvoiceNumber = (invoiceNumber) => {
    setFormData((prev) => {
      const list = prev.invoiceNumbers || [];
      return list.includes(invoiceNumber)
        ? { ...prev, invoiceNumbers: list.filter((n) => n !== invoiceNumber) }
        : { ...prev, invoiceNumbers: [...list, invoiceNumber] };
    });
  };

  const removeInvoiceNumber = (invoiceNumber) =>
    setFormData((prev) => ({
      ...prev,
      invoiceNumbers: (prev.invoiceNumbers || []).filter(
        (n) => n !== invoiceNumber,
      ),
    }));

  const clearInvoiceNumbers = () =>
    setFormData((prev) => ({ ...prev, invoiceNumbers: [] }));

  /* ---- create flows ---- */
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

  /* ---- totals ---- */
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
    formData.items[0]?.currency || formData.currency || "INR";
  const taxLabel = getTaxLabel(primaryCurrency);

  /* ---- submit ---- */
  const handleSubmit = async (e, overrideStatus) => {
    e?.preventDefault();
    const status = overrideStatus || formData.status || "Draft";
    const payload = {
      ...formData,
      status,
      subtotal,
      taxTotal,
      total: finalTotal,
      creditsRemaining: finalTotal,
      // Ship both the array and the first value for backwards compat
      invoiceNumbers: formData.invoiceNumbers,
      invoiceNumber: formData.invoiceNumbers?.[0] || "",
    };
    const action = id
      ? updateCreditNote({ id, ...payload })
      : createCreditNote(payload);
    const res = await dispatch(action);
    if ((id ? updateCreditNote : createCreditNote).fulfilled.match(res)) {
      showToast(id ? "Credit note updated" : "Credit note created", "success");
      navigate("/admin/accounts/sales/credit-notes");
    } else {
      showToast(res.payload || "Save failed", "error");
    }
  };

  const title = id ? "Edit credit note" : "New credit note";
  const selectedInvoiceNumbers = formData.invoiceNumbers || [];

  return (
    <div className="w-full overflow-x-hidden pb-24">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-start mb-4 md:mb-6 gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-gray-500 uppercase tracking-wider mb-1">
            Sales · Credit notes
          </p>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            {title}
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {id
              ? "Update credit note details"
              : "Issue a credit note for a return, refund, or adjustment"}
          </p>
        </div>
        <button
          onClick={() => navigate("/admin/accounts/sales/credit-notes")}
          className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors shrink-0"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>

      {error && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {optionsLoading ? (
        <div className="py-16 text-center">
          <Loader2 size={22} className="animate-spin mx-auto text-gray-400" />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Customer & meta */}
          <Card
            title="Customer & details"
            description="Who the credit note is for"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-6 gap-y-5">
              <div className="lg:col-span-2 space-y-4">
                <Field label="Customer" required>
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
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors shrink-0"
                      >
                        {formData.customerName
                          ? `${formData.customerName}'s Details`
                          : "Customer Details"}
                        <ChevronRight size={14} />
                      </button>
                    )}
                  </div>
                  {customerDetails && (
                    <p className="text-[11px] text-gray-500 mt-1">
                      Unused credits:{" "}
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {customerDetails.baseCurrency}{" "}
                        {Number(customerDetails.unusedCredits || 0).toFixed(2)}
                      </span>
                    </p>
                  )}
                </Field>

                {/* ============ INVOICE # MULTI-SELECT DROPDOWN ============ */}
                <Field label="Invoice #" required>
                  <div className="relative" data-invoice-dropdown>
                    <button
                      type="button"
                      onClick={() => {
                        if (!formData.customerId) {
                          showToast("Select a customer first", "info");
                          return;
                        }
                        setInvoiceDropdownOpen((v) => !v);
                      }}
                      className="w-full min-h-[42px] flex items-center flex-wrap gap-1.5 px-3 py-2 text-left text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-gray-300 dark:hover:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition"
                    >
                      {selectedInvoiceNumbers.length === 0 ? (
                        <span className="text-gray-400">
                          {formData.customerId
                            ? "Select invoices to credit…"
                            : "Choose a customer first"}
                        </span>
                      ) : (
                        selectedInvoiceNumbers.map((num) => (
                          <span
                            key={num}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full"
                          >
                            {num}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeInvoiceNumber(num);
                              }}
                              className="hover:text-red-600"
                              aria-label={`Remove ${num}`}
                            >
                              <X size={11} />
                            </button>
                          </span>
                        ))
                      )}
                      <ChevronRight
                        size={14}
                        className={`ml-auto text-gray-400 transition-transform ${invoiceDropdownOpen ? "rotate-90" : ""}`}
                      />
                    </button>

                    {invoiceDropdownOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl z-30 overflow-hidden">
                        <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                            Invoices
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setInvoiceDrawerOpen(true)}
                              className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                            >
                              <ListChecks size={11} /> Open drawer
                            </button>
                            {selectedInvoiceNumbers.length > 0 && (
                              <button
                                type="button"
                                onClick={clearInvoiceNumbers}
                                className="text-[11px] font-medium text-gray-500 hover:text-red-600"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        </div>

                        {customerInvoicesLoading ? (
                          <div className="px-3 py-6 flex items-center justify-center gap-2 text-xs text-gray-500">
                            <Loader2 size={14} className="animate-spin" />
                            Loading invoices…
                          </div>
                        ) : customerInvoices.length === 0 ? (
                          <div className="px-3 py-6 text-xs text-center text-gray-500">
                            No invoices for this customer.
                          </div>
                        ) : (
                          <ul className="max-h-64 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700">
                            {customerInvoices.map((inv) => {
                              const selected = selectedInvoiceNumbers.includes(
                                inv.invoiceNumber,
                              );
                              return (
                                <li key={inv.id}>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      toggleInvoiceNumber(inv.invoiceNumber)
                                    }
                                    className={`w-full text-left px-3 py-2.5 flex items-start gap-2.5 hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors ${
                                      selected
                                        ? "bg-blue-50 dark:bg-blue-900/20"
                                        : ""
                                    }`}
                                  >
                                    <span
                                      className={`mt-0.5 w-4 h-4 shrink-0 flex items-center justify-center border rounded ${
                                        selected
                                          ? "bg-blue-600 border-blue-600 text-white"
                                          : "border-gray-300 dark:border-gray-600"
                                      }`}
                                    >
                                      {selected && <Check size={11} />}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs font-semibold text-gray-800 dark:text-gray-100">
                                          {inv.invoiceNumber}
                                        </span>
                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                                          {inv.status}
                                        </span>
                                      </div>
                                      <div className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-2">
                                        <span>{inv.invoiceDate || "—"}</span>
                                        <span>·</span>
                                        <span className="tabular-nums">
                                          {formData.currency} {inv.total.toFixed(2)}
                                        </span>
                                        {inv.balanceDue > 0 && (
                                          <>
                                            <span>·</span>
                                            <span className="text-amber-600 dark:text-amber-400 tabular-nums">
                                              Due {inv.balanceDue.toFixed(2)}
                                            </span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                </Field>

                <Field label="Subject">
                  <textarea
                    rows={2}
                    className={inputCls}
                    placeholder="Let your customer know what this credit note is for"
                    value={formData.subject}
                    onChange={(e) => setField("subject", e.target.value)}
                  />
                </Field>
              </div>

              <div className="space-y-4">
                <Field label="Credit note #" required>
                  <div className="relative">
                    <input
                      type="text"
                      className={`${inputCls} pr-10`}
                      value={formData.creditNoteNumber}
                      onChange={(e) =>
                        setField("creditNoteNumber", e.target.value)
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setIsNumberSettingsOpen(true)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 hover:text-green-700 transition-colors"
                      title="Configure Credit Note Number"
                    >
                      <Settings size={16} />
                    </button>
                  </div>
                </Field>
                <Field label="Reference #">
                  <input
                    type="text"
                    className={inputCls}
                    value={formData.reference}
                    onChange={(e) => setField("reference", e.target.value)}
                  />
                </Field>
                <Field label="Credit note date" required>
                  <DateInput
                    value={formData.date}
                    onChange={(val) => setField("date", val)}
                    placeholder="dd/mm/yyyy"
                  />
                </Field>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-5 mt-5 pt-5 border-t border-gray-200 dark:border-gray-700">
              <Field label="Currency">
                <SearchableSelect
                  value={formData.currency}
                  onChange={(val) => setField("currency", val)}
                  options={currencyOptions}
                  clearable={false}
                />
              </Field>
              <Field label="Salesperson">
                <SearchableSelect
                  value={formData.salesperson}
                  onChange={(val) => setField("salesperson", val)}
                  options={salespersonOptions}
                  placeholder="Select salesperson"
                />
              </Field>
              <Field label="Status">
                <SearchableSelect
                  value={formData.status}
                  onChange={(val) => setField("status", val)}
                  options={[
                    { value: "Draft", label: "Draft" },
                    { value: "Open", label: "Open" },
                    { value: "Closed", label: "Closed" },
                    { value: "Void", label: "Void" },
                  ]}
                  clearable={false}
                />
              </Field>
            </div>
          </Card>

          <Card
            title="Line items"
            description="Items being credited"
            className="!py-0"
          >
            <LineItemsTable
              items={formData.items}
              onChange={(next) => setField("items", next)}
              itemOptions={itemOptions}
              currencies={currencyOptions}
              accountOptions={accountOptions}
              taxTypes={TAX_TYPE_OPTIONS}
              defaultCurrency={formData.currency || defaultCurrency}
              emptyItem={(cur) =>
                emptyItem(cur, accountOptions[0]?.value || "")
              }
              taxLabel="Taxes"
              allowedTaxTypes={[
                "Exempt",
                "Out of Scope",
                "Input Tax",
                "Zero Rated Tax",
              ]}
              taxPrefill={{ "Input Tax": 5 }}
              onAddNewItem={handleCreateItem}
              showAccount
              showCurrency
              showTaxType
              showDiscount={false}
              addButtonLabel="Add row"
            />
          </Card>

          {/* Notes & totals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card title="Notes & terms">
              <div className="space-y-4">
                <Field label="Customer notes">
                  <textarea
                    rows={3}
                    className={inputCls}
                    placeholder="Will be displayed on the credit note"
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
                  <div className="flex items-center gap-1.5 flex-1">
                    <span className="text-gray-600 dark:text-gray-300 whitespace-nowrap">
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
                        options={discountTypeOptions}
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
                    {Number(formData.adjustment || 0).toFixed(2)}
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

          {/* Footer */}
          <div className="sticky bottom-0 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-gradient-to-t from-gray-50 dark:from-gray-900 via-gray-50/95 dark:via-gray-900/95 to-transparent">
            <div className="flex items-center justify-end gap-2 pt-2 flex-wrap">
              <button
                type="button"
                onClick={() => navigate("/admin/accounts/sales/credit-notes")}
                className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={(e) => handleSubmit(e, "Open")}
                disabled={submitting}
                className="inline-flex items-center gap-2 px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-60"
              >
                {submitting && <Loader2 size={13} className="animate-spin" />}
                Save &amp; open
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-60"
              >
                {submitting && <Loader2 size={13} className="animate-spin" />}
                {id ? "Save changes" : "Save as draft"}
              </button>
            </div>
          </div>
        </form>
      )}

      <TransactionNumberSettingsModal
        isOpen={isNumberSettingsOpen}
        onClose={() => setIsNumberSettingsOpen(false)}
        title="Configure Credit Note Number Preferences"
        initialData={{
          autoGenerate: numberPreferences.autoGenerate ?? true,
          prefix: numberPreferences.prefix ?? "CN-",
          nextNumber: numberPreferences.nextNumber ?? "000001",
          restartFiscalYear: numberPreferences.restartFiscalYear ?? false,
        }}
        onSave={async (data) => {
          const res = await dispatch(updateNumberPreferences(data));
          if (updateNumberPreferences.fulfilled.match(res)) {
            showToast("Number preferences saved", "success");
            try {
              const fresh = await dispatch(fetchNumberPreferences()).unwrap();
              const auto = fresh?.autoGenerate !== false;
              const prefix = fresh?.prefix ?? "";
              const nextNumber = fresh?.nextNumber ?? "";
              setField(
                "creditNoteNumber",
                auto ? `${prefix}${nextNumber}`.trim() : "",
              );
            } catch {
              if (res.payload?.nextNumber)
                setField("creditNoteNumber", res.payload.nextNumber);
            }
            setIsNumberSettingsOpen(false);
          } else {
            showToast(res.payload || "Failed to save preferences", "error");
          }
        }}
      />

      <CustomerQuickDrawer
        isOpen={isCustomerDrawerOpen}
        onClose={() => setIsCustomerDrawerOpen(false)}
        customerId={formData.customerId}
      />

      {/* ============ SLIDING INVOICE DRAWER ============ */}
      {invoiceDrawerOpen && (
        <>
          <div
            className="fixed inset-0 bg-gray-900/30 backdrop-blur-[1px] z-40"
            onClick={() => setInvoiceDrawerOpen(false)}
          />
          <aside className="fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white dark:bg-gray-900 shadow-2xl z-50 flex flex-col border-l border-gray-200 dark:border-gray-700 animate-slide-in">
            {/* Header */}
            <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <FileText size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-gray-400 leading-tight">
                    Customer invoices
                  </p>
                  <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">
                    {formData.customerName || "Select a customer"}
                  </h2>
                </div>
              </div>
              <button
                onClick={() => setInvoiceDrawerOpen(false)}
                className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 p-4 space-y-3">
              {customerInvoicesLoading ? (
                <div className="flex flex-col items-center justify-center py-16 text-gray-500 gap-2">
                  <Loader2 size={22} className="animate-spin text-green-500" />
                  <span className="text-xs">Loading invoices…</span>
                </div>
              ) : customerInvoices.length === 0 ? (
                <div className="text-center py-16 text-xs text-gray-500">
                  No invoices for this customer.
                </div>
              ) : (
                customerInvoices.map((inv) => {
                  const selected = selectedInvoiceNumbers.includes(
                    inv.invoiceNumber,
                  );
                  return (
                    <button
                      key={inv.id}
                      type="button"
                      onClick={() => toggleInvoiceNumber(inv.invoiceNumber)}
                      className={`w-full text-left bg-white dark:bg-gray-800 border rounded-xl p-3.5 transition-all ${
                        selected
                          ? "border-blue-400 ring-2 ring-blue-500/20"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 w-4 h-4 shrink-0 flex items-center justify-center border rounded ${
                            selected
                              ? "bg-blue-600 border-blue-600 text-white"
                              : "border-gray-300 dark:border-gray-600"
                          }`}
                        >
                          {selected && <Check size={11} />}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                              {inv.invoiceNumber}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 shrink-0">
                              {inv.status}
                            </span>
                          </div>
                          <div className="text-[11.5px] text-gray-500 mt-1">
                            {inv.invoiceDate || "—"}
                          </div>
                          <div className="mt-2 grid grid-cols-2 gap-2 text-[11.5px]">
                            <div>
                              <p className="text-gray-400">Total</p>
                              <p className="font-medium text-gray-800 dark:text-gray-200 tabular-nums">
                                {formData.currency} {inv.total.toFixed(2)}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400">Balance due</p>
                              <p
                                className={`font-medium tabular-nums ${
                                  inv.balanceDue > 0
                                    ? "text-amber-600 dark:text-amber-400"
                                    : "text-green-600 dark:text-green-400"
                                }`}
                              >
                                {formData.currency} {inv.balanceDue.toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center justify-between gap-2">
              <span className="text-[11.5px] text-gray-500">
                {selectedInvoiceNumbers.length} selected
              </span>
              <div className="flex items-center gap-2">
                {selectedInvoiceNumbers.length > 0 && (
                  <button
                    type="button"
                    onClick={clearInvoiceNumbers}
                    className="px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-red-600 transition-colors"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInvoiceDrawerOpen(false)}
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-full shadow-sm transition-colors"
                >
                  Apply selection
                </button>
              </div>
            </div>
          </aside>
        </>
      )}
    </div>
  );
};

export default CreditNoteForm;