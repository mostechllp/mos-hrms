// src/admin/pages/accounts/SalesOrderForm.jsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useParams, Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  createSalesOrder,
  updateSalesOrder,
  fetchSalesOrderById,
  fetchSalesOrderFormOptions,
  fetchSalesOrderCustomerDetails,
  fetchSalesOrderNumberPreferences,
  updateSalesOrderNumberPreferences,
  uploadSalesOrderAttachments,
  deleteSalesOrderAttachment,
  clearSelectedOrder,
  clearError,
} from "../../../store/slices/accounts/salesOrdersSlice";
import {
  X,
  ChevronRight,
  Plus,
  Trash2,
  Upload,
  Settings,
  Loader2,
  AlertCircle,
  Paperclip,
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
import { createSalesOrderSchema } from "../../../../validation/schemas/salesOrderSchema";
import { useFormValidation } from "../../../../validation/useFormValidation";

/* ---------- helpers ---------- */

const LIST_PATH = "/admin/accounts/sales/orders";
const MAX_FILES = 10;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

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
const num = (v) => Number(v) || 0;
const toDate = (v) => (v ? String(v).slice(0, 10) : "");

const emptyItem = (currency = "") => ({
  id: `item-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  itemId: null,
  name: "",
  description: "",
  qty: 1,
  rate: 0,
  currency,
  tax: 0,
});

const matchOption = (options, wanted) => {
  if (wanted === undefined || wanted === null || wanted === "")
    return undefined;
  const w = String(wanted).toLowerCase();
  const hit = options.find(
    (o) =>
      String(o.value).toLowerCase() === w ||
      String(o.label).toLowerCase() === w,
  );
  return hit?.value;
};

const formatSize = (bytes) => {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const numberInputCls =
  "w-full px-2 py-1.5 !text-[12.5px] !text-right bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition tabular-nums " +
  "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";

const summaryInputCls =
  "px-1.5 py-1 !text-[11.5px] !text-right bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 tabular-nums " +
  "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";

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

const SalesOrderForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const location = useLocation();
  const sourceDocument = location.state?.sourceDocument || null;

  const [attachmentId, setAttachmentId] = useState(sourceDocument?.id || null);
  const [attachmentMeta, setAttachmentMeta] = useState(sourceDocument);

  const clearAttachment = () => {
    setAttachmentId(null);
    setAttachmentMeta(null);
  };

  const slice = useSelector((s) => s.salesOrders) || {};
  const formOptions = slice.formOptions || {};
  const selectedOrder = slice.selectedOrder;
  const submitting = slice.submitting;
  const error = slice.error;

  const [initialized, setInitialized] = useState(false);
  const [isNumberSettingsOpen, setIsNumberSettingsOpen] = useState(false);
  const [newFiles, setNewFiles] = useState([]);
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);
  const defaultsApplied = useRef(false);
  const optionsFetchedRef = useRef(false);

  const [createdItems, setCreatedItems] = useState([]);
  const pendingItemRef = useRef(null);

  /* ---- option lists ---- */
  const customerOptions = useMemo(
    () => formOptions.customers || [],
    [formOptions.customers],
  );
 const { currencies, defaultCurrency } = useDefaultCurrency(
  formOptions.currencies,
  [
    selectedOrder?.currency,
    ...(selectedOrder?.items || []).map((i) => i.currency),
  ],
);

  const itemOptions = useMemo(() => {
    const base = Array.isArray(formOptions.items) ? formOptions.items : [];
    if (!createdItems.length) return base;

    const seen = new Set(base.map((b) => String(b.value)));
    const extras = createdItems
      .filter((c) => c && c.value != null && !seen.has(String(c.value)))
      .map((c) => ({
        value: c.value ?? c.id,
        label: c.label ?? c.name ?? "",
        rate: num(c.rate ?? c.cost_price ?? c.selling_price),
        description: c.description ?? c.sales_description ?? "",
        currency: c.currency ?? c.selling_currency ?? defaultCurrency,
        tax: num(c.tax ?? c.tax_rate),
      }));

    return [...base, ...extras];
  }, [formOptions.items, createdItems, defaultCurrency]);
  const salespersonOptions = useMemo(
    () => formOptions.salespersons || [],
    [formOptions.salespersons],
  );
  const paymentTermOptions = useMemo(
    () => formOptions.paymentTerms || [],
    [formOptions.paymentTerms],
  );
  const deliveryOptions = useMemo(
    () => formOptions.deliveryMethods || [],
    [formOptions.deliveryMethods],
  );

  const numberSettings = formOptions.numberPreferences || {
    autoGenerate: true,
    prefix: "",
    nextNumber: "",
    restartFiscalYear: false,
  };

  /* ---- form state ---- */
  const [formData, setFormData] = useState({
    orderNumber: "",
    customerId: null,
    customerName: "",
    reference: "",
    orderDate: todayISO(),
    expectedShipmentDate: "",
    paymentTerms: "",
    deliveryMethod: "",
    salespersonId: "",
    status: "draft",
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
  const { liveErrors, markTouched, validateAll } = useFormValidation(
    () => createSalesOrderSchema(),
    formData,
    [],
  );

  /* ---- load form options once per mount ---- */
  useEffect(() => {
    if (optionsFetchedRef.current) return;
    optionsFetchedRef.current = true;
    dispatch(fetchSalesOrderFormOptions());
  }, [dispatch]);

  useEffect(() => {
    if (formOptions.loaded && !formOptions.numberPreferences) {
      dispatch(fetchSalesOrderNumberPreferences());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, formOptions.loaded]);

  /* ---- load/reset on route change ---- */
  useEffect(() => {
    setInitialized(false);
    defaultsApplied.current = false;
    optionsFetchedRef.current = false;
    dispatch(clearError());
    if (isEdit) dispatch(fetchSalesOrderById(id));
    else dispatch(clearSelectedOrder());
    return () => {
      dispatch(clearSelectedOrder());
      dispatch(clearError());
    };
  }, [dispatch, id, isEdit]);

  /* ---- create mode: apply API defaults ---- */
  useEffect(() => {
    if (isEdit || !formOptions.loaded || defaultsApplied.current) return;
    defaultsApplied.current = true;

    const d = formOptions.defaults || {};
    const cur = defaultCurrency;
    const dType = d.discount_type;

    setFormData((prev) => {
      const nextNumber =
        numberSettings.autoGenerate !== false
          ? formOptions.nextNumber ||
            (numberSettings.prefix || numberSettings.nextNumber
              ? `${numberSettings.prefix}${numberSettings.nextNumber}`
              : "")
          : "";
      return {
        ...prev,
        orderNumber: nextNumber || prev.orderNumber,
        orderDate:
          toDate(d.order_date ?? d.sales_order_date ?? d.date) ||
          prev.orderDate,
        expectedShipmentDate:
          toDate(d.expected_shipment_date ?? d.shipment_date) ||
          prev.expectedShipmentDate,
        currency: cur,
        paymentTerms:
          matchOption(paymentTermOptions, d.payment_terms) ??
          paymentTermOptions[0]?.value ??
          prev.paymentTerms,
        discountType: dType
          ? dType === "fixed" || dType === "amount"
            ? "amount"
            : "percentage"
          : prev.discountType,
        notes: d.customer_notes ?? prev.notes,
        items: prev.items.map((it) =>
          it.itemId || it.name ? it : { ...it, currency: cur },
        ),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, formOptions.loaded]);

  /* ---- edit mode: hydrate ---- */
  useEffect(() => {
    if (
      isEdit &&
      selectedOrder &&
      String(selectedOrder.id) === String(id) &&
      !initialized
    ) {
      setFormData({
        orderNumber: selectedOrder.orderNumber || "",
        customerId: selectedOrder.customerId ?? null,
        customerName: selectedOrder.customerName || "",
        reference: selectedOrder.reference || "",
        orderDate: selectedOrder.orderDate || todayISO(),
        expectedShipmentDate: selectedOrder.expectedShipmentDate || "",
        paymentTerms: selectedOrder.paymentTerms || "",
        deliveryMethod: selectedOrder.deliveryMethod || "",
        salespersonId: selectedOrder.salespersonId ?? "",
        status: selectedOrder.status || "draft",
        currency: selectedOrder.currency || defaultCurrency,
        notes: selectedOrder.notes || "",
        terms: selectedOrder.terms || "",
        discount: selectedOrder.discount || 0,
        discountType: selectedOrder.discountType || "percentage",
        adjustment: selectedOrder.adjustment || 0,
        items: selectedOrder.items?.length
          ? selectedOrder.items.map((it) => ({ ...it }))
          : [emptyItem(selectedOrder.currency || defaultCurrency)],
      });
      setExistingAttachments(selectedOrder.attachments || []);
      setInitialized(true);
    }
  }, [isEdit, selectedOrder, id, initialized, defaultCurrency]);

  /* ---- preselect customer created via "+ New" ---- */
  const pendingCustomerRef = useRef(null);

  useEffect(() => {
    const created = location.state?.createdCustomer;
    if (created) pendingCustomerRef.current = created;
  }, [location.state?.createdCustomer]);

  useEffect(() => {
    const created = pendingCustomerRef.current;
    if (!created || !formOptions.loaded) return;

    const createdId = created.id ?? created.customer?.id;
    const createdName =
      created.displayName ??
      created.display_name ??
      created.name ??
      created.customer?.display_name ??
      "";

    if (!createdId) {
      pendingCustomerRef.current = null;
      return;
    }

    if (isEdit && !initialized) return;

    const inOptions = customerOptions.some(
      (c) => String(c.value) === String(createdId),
    );

    if (!inOptions) {
      dispatch(fetchSalesOrderFormOptions());
      return;
    }

    setFormData((prev) => ({
      ...prev,
      customerId: createdId,
      customerName: createdName,
    }));

    dispatch(fetchSalesOrderCustomerDetails(createdId))
      .unwrap()
      .then((details) => {
        const term = matchOption(paymentTermOptions, details?.payment_terms);
        if (term) setField("paymentTerms", term);
      })
      .catch(() => {});

    pendingCustomerRef.current = null;
    navigate(location.pathname + location.search, {
      replace: true,
      state: {},
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    formOptions.loaded,
    customerOptions,
    isEdit,
    initialized,
    location.pathname,
    location.search,
  ]);

  // Capture createdItem from navigation state and stash it until options load.
  useEffect(() => {
    const created = location.state?.createdItem;
    if (!created) return;

    pendingItemRef.current = {
      ...(pendingItemRef.current || {}),
      item: created,
      rowIndex:
        typeof location.state?.returnForRowIndex === "number"
          ? location.state.returnForRowIndex
          : 0,
    };
  }, [location.state?.createdItem, location.state?.returnForRowIndex]);

  // Apply the pending created item once options are available (or regardless —
  // we hydrate the row directly and also push the item into createdItems).
  useEffect(() => {
    const pending = pendingItemRef.current;
    if (!pending?.item) return;
    if (isEdit && !initialized) return;

    const created = pending.item;
    const newOpt = {
      value: created.id ?? created.value,
      label: created.name ?? created.label ?? "",
      rate: num(created.selling_price ?? created.cost_price ?? created.rate),
      description:
        created.sales_description ??
        created.purchase_description ??
        created.description ??
        "",
      currency:
        created.selling_currency ?? created.cost_currency ?? defaultCurrency,
      tax: num(created.tax ?? created.tax_rate),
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
  }, [isEdit, initialized, location.pathname, location.search]);

  /* ---- calculations ---- */
  const subtotal = formData.items.reduce(
    (a, i) => a + num(i.qty) * num(i.rate),
    0,
  );
  const taxTotal = formData.items.reduce(
    (a, i) => a + num(i.qty) * num(i.rate) * (num(i.tax) / 100),
    0,
  );
  const discountAmount =
    formData.discountType === "percentage"
      ? subtotal * (num(formData.discount) / 100)
      : num(formData.discount);
  const finalTotal =
    subtotal + taxTotal - discountAmount + num(formData.adjustment);

  const primaryCurrency =
    formData.items[0]?.currency || formData.currency || defaultCurrency;
  const taxLabel = getTaxLabel(primaryCurrency);

  /* ---- item handlers ---- */
  const handleItemChange = (index, field, value) => {
    setFormData((prev) => {
      const items = [...prev.items];
      items[index] = { ...items[index], [field]: value };
      return { ...prev, items };
    });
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
            rate: num(match.rate),
            description: match.description || items[index].description || "",
            currency: match.currency || prev.currency,
            tax: num(match.tax),
          }
        : { ...items[index], itemId: null, name: "" };
      return { ...prev, items };
    });
  };

  const addItem = () =>
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, emptyItem(prev.currency || defaultCurrency)],
    }));

  const removeItem = (index) =>
    setFormData((prev) => ({
      ...prev,
      items:
        prev.items.length > 1
          ? prev.items.filter((_, i) => i !== index)
          : prev.items,
    }));

  /* ---- customer handler ---- */
  const handleCustomerChange = async (val) => {
    const found = customerOptions.find((c) => String(c.value) === String(val));
    setFormData((prev) => ({
      ...prev,
      customerId: found ? found.value : null,
      customerName: found ? found.label : "",
    }));
    if (!found) return;

    try {
      const details = await dispatch(
        fetchSalesOrderCustomerDetails(found.value),
      ).unwrap();
      const term = matchOption(paymentTermOptions, details?.payment_terms);
      if (term) setField("paymentTerms", term);
    } catch {
      /* non-blocking */
    }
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

  /* ---- attachments ---- */
  const handlePickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = "";
    const tooBig = picked.find((f) => f.size > MAX_FILE_BYTES);
    if (tooBig) {
      showToast(`"${tooBig.name}" is larger than 5 MB`, "error");
      return;
    }
    if (
      existingAttachments.length + newFiles.length + picked.length >
      MAX_FILES
    ) {
      showToast(`You can attach up to ${MAX_FILES} files`, "error");
      return;
    }
    setNewFiles((prev) => [...prev, ...picked]);
  };

  const removeNewFile = (index) =>
    setNewFiles((prev) => prev.filter((_, i) => i !== index));

  const removeExistingAttachment = async (att) => {
    try {
      await dispatch(
        deleteSalesOrderAttachment({ id, attachmentId: att.id }),
      ).unwrap();
      setExistingAttachments((prev) => prev.filter((a) => a.id !== att.id));
    } catch (err) {
      showToast(
        typeof err === "string" ? err : "Could not remove file",
        "error",
      );
    }
  };

  /* ---- number settings ---- */
  const handleSaveNumberSettings = async (data) => {
    try {
      const saved = await dispatch(
        updateSalesOrderNumberPreferences(data),
      ).unwrap();
      setField(
        "orderNumber",
        saved.autoGenerate
          ? `${saved.prefix || ""}${saved.nextNumber || ""}`
          : "",
      );
      showToast("Number settings saved", "success");
    } catch (err) {
      showToast(
        typeof err === "string" ? err : "Could not save settings",
        "error",
      );
    }
  };

  /* ---- submit ---- */
  const submit = async (statusOverride) => {
    if (submitting || saving) return;

    // ✅ Shared Zod validation
    const errors = validateAll();
    const firstKey = Object.keys(errors)[0];
    if (firstKey) {
      showToast(errors[firstKey], "error");
      return;
    }

    const lines = formData.items.filter(
      (it) => it.itemId || (it.name || "").trim(),
    );

    const payload = {
      ...formData,
      status: statusOverride || formData.status || "draft",
      currency: primaryCurrency,
      items: lines,
      subtotal,
      taxTotal,
      total: finalTotal,
      attachment_document_id: attachmentId,
    };

    setSaving(true);
    try {
      const saved = isEdit
        ? await dispatch(updateSalesOrder({ id, ...payload })).unwrap()
        : await dispatch(createSalesOrder(payload)).unwrap();

      showToast(
        isEdit ? "Sales order updated" : "Sales order created",
        "success",
      );

      const orderId = saved?.id ?? id;
      if (newFiles.length > 0 && orderId) {
        try {
          await dispatch(
            uploadSalesOrderAttachments({ id: orderId, files: newFiles }),
          ).unwrap();
        } catch (err) {
          showToast(
            `Order saved, but attachments failed: ${typeof err === "string" ? err : "upload error"}`,
            "error",
          );
        }
      }
      navigate(LIST_PATH);
    } catch (err) {
      showToast(typeof err === "string" ? err : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    submit(isEdit ? undefined : "draft");
  };

  const title = isEdit ? "Edit sales order" : "New sales order";
  const busy = submitting || saving;

  if (isEdit && !initialized && !error) {
    return (
      <div className="w-full px-4 py-16 flex flex-col items-center gap-3 text-gray-500">
        <Loader2 size={22} className="animate-spin text-green-500" />
        <span className="text-sm">Loading sales order…</span>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-hidden pb-24">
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
              to={LIST_PATH}
              className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              Sales orders
            </Link>
            <ChevronRight size={11} className="text-gray-400" />
            <span className="text-gray-700 dark:text-gray-300 font-medium truncate">
              {isEdit ? formData.orderNumber || "Edit" : "New"}
            </span>
          </nav>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            {title}
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {isEdit
              ? "Update line items, dates, and terms"
              : "Create a sales order to confirm a sale"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(LIST_PATH)}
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

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Customer & meta */}
        <Card
          title="Customer & details"
          description="Who the order is for and its reference numbers"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-6 gap-y-5">
            <div className="lg:col-span-2 space-y-4">
              <Field label="Customer" required>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <SearchableSelect
                      value={formData.customerId ?? ""}
                      onChange={handleCustomerChange}
                      options={customerOptions}
                      placeholder={
                        formOptions.loaded
                          ? "Select a customer…"
                          : "Loading customers…"
                      }
                      searchPlaceholder="Search customers..."
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate("/admin/accounts/sales/customers/new", {
                        state: { returnTo: location.pathname },
                      })
                    }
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

              <Field label="Reference #">
                <input
                  type="text"
                  className={`${inputCls} ${
                    liveErrors.reference
                      ? "!border-red-400 focus:!ring-red-400/30 focus:!border-red-400"
                      : ""
                  }`}
                  placeholder="Optional reference number"
                  value={formData.reference}
                  onChange={(e) => setField("reference", e.target.value)}
                  onBlur={() => markTouched("reference")}
                />
                {liveErrors.reference && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                    {liveErrors.reference}
                  </p>
                )}
              </Field>
            </div>

            <div className="space-y-4">
              <Field label="Sales order #" required>
                <div className="relative">
                  <input
                    type="text"
                    className={`${inputCls} pr-10 ${
                      liveErrors.orderNumber
                        ? "!border-red-400 focus:!ring-red-400/30 focus:!border-red-400"
                        : ""
                    }`}
                    value={formData.orderNumber}
                    onChange={(e) => setField("orderNumber", e.target.value)}
                    onBlur={() => markTouched("orderNumber")}
                  />
                  <button
                    type="button"
                    onClick={() => setIsNumberSettingsOpen(true)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 hover:text-green-700 transition-colors"
                    title="Configure Sales Order Number"
                  >
                    <Settings size={16} />
                  </button>
                </div>
                {liveErrors.orderNumber && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                    {liveErrors.orderNumber}
                  </p>
                )}
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Order date" required>
                  <DateInput
                    value={formData.orderDate}
                    onChange={(val) => setField("orderDate", val)}
                    placeholder="dd/mm/yyyy"
                  />
                </Field>
                <Field label="Shipment date">
                  <DateInput
                    value={formData.expectedShipmentDate}
                    onChange={(val) => setField("expectedShipmentDate", val)}
                    placeholder="dd/mm/yyyy"
                  />
                  {liveErrors.expectedShipmentDate && (
                    <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                      {liveErrors.expectedShipmentDate}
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
                options={paymentTermOptions}
                placeholder="Select payment terms"
                clearable={false}
              />
            </Field>
            <Field label="Delivery method">
              <SearchableSelect
                value={formData.deliveryMethod}
                onChange={(val) => setField("deliveryMethod", val)}
                options={deliveryOptions}
                placeholder="Select delivery method"
              />
            </Field>
            <Field label="Salesperson">
              <SearchableSelect
                value={formData.salespersonId}
                onChange={(val) => setField("salespersonId", val)}
                options={salespersonOptions}
                placeholder="Select salesperson"
              />
            </Field>
          </div>
        </Card>

        {/* Line items */}
        <Card
          title="Line items"
          description="Add the products or services being ordered"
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
                  <th className="text-right text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-3 w-24">
                    Qty
                  </th>
                  <th className="text-right text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-3 w-32">
                    Rate
                  </th>
                  <th className="text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-3 w-28">
                    Currency
                  </th>
                  <th className="text-right text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-3 w-24">
                    {taxLabel}
                  </th>
                  <th className="text-right text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2.5 px-3 w-32">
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
                        searchPlaceholder="Search items..."
                        onAddNew={() => handleCreateItem(index)}
                        addNewLabel="Add new item"
                      />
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
                        step="any"
                        className={numberInputCls}
                        value={item.qty}
                        onChange={(e) =>
                          handleItemChange(index, "qty", e.target.value)
                        }
                      />
                    </td>

                    <td className="py-3 px-3">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={numberInputCls}
                        value={item.rate}
                        onChange={(e) =>
                          handleItemChange(index, "rate", e.target.value)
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
                        step="any"
                        className={numberInputCls}
                        value={item.tax}
                        onChange={(e) =>
                          handleItemChange(index, "tax", e.target.value)
                        }
                      />
                    </td>

                    <td className="text-right py-3 px-3 font-medium text-gray-800 dark:text-gray-100 tabular-nums">
                      {(num(item.qty) * num(item.rate)).toFixed(2)}
                    </td>

                    <td className="py-3 text-center">
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        disabled={formData.items.length === 1}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-0 disabled:cursor-not-allowed"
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

          <div className="pt-3 pb-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all"
            >
              <Plus size={13} /> Add row
            </button>
          </div>
        </Card>

        {/* Notes & totals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card title="Notes & terms">
            <div className="space-y-4">
              <Field label="Customer notes">
                <textarea
                  rows={3}
                  className={inputCls}
                  placeholder="Enter any notes to be displayed in your transaction"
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
                    min="0"
                    step="any"
                    className={`w-16 ${summaryInputCls}`}
                    value={formData.discount}
                    onChange={(e) => setField("discount", e.target.value)}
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
                    step="any"
                    className={`w-20 ${summaryInputCls}`}
                    value={formData.adjustment}
                    onChange={(e) => setField("adjustment", e.target.value)}
                  />
                </div>
                <span className="font-medium text-gray-700 dark:text-gray-300 tabular-nums">
                  {num(formData.adjustment).toFixed(2)}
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

        {/* Attachments */}
        <Card
          title="Attachments"
          description={`Up to ${MAX_FILES} files, 5 MB each`}
        >
          {(existingAttachments.length > 0 || newFiles.length > 0) && (
            <ul className="mb-3 space-y-1.5">
              {existingAttachments.map((att) => (
                <li
                  key={att.id}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-gray-700 dark:text-gray-200 rounded-lg bg-gray-50 dark:bg-gray-700/40"
                >
                  <Paperclip size={13} className="text-gray-400 shrink-0" />
                  <span className="truncate flex-1">{att.name}</span>
                  <span className="text-gray-400 shrink-0">
                    {formatSize(att.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeExistingAttachment(att)}
                    className="text-gray-400 hover:text-red-600 shrink-0"
                    aria-label={`Remove ${att.name}`}
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
              {newFiles.map((file, i) => (
                <li
                  key={`${file.name}-${i}`}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-gray-700 dark:text-gray-200 rounded-lg bg-green-50 dark:bg-green-900/20"
                >
                  <Paperclip size={13} className="text-green-600 shrink-0" />
                  <span className="truncate flex-1">{file.name}</span>
                  <span className="text-gray-400 shrink-0">
                    {formatSize(file.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeNewFile(i)}
                    className="text-gray-400 hover:text-red-600 shrink-0"
                    aria-label={`Remove ${file.name}`}
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={handlePickFiles}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 border border-dashed border-gray-300 dark:border-gray-600 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            <Upload size={13} /> Upload file
          </button>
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
          <div className="flex items-center justify-end gap-2 pt-2 flex-wrap">
            <button
              type="button"
              onClick={() => navigate(LIST_PATH)}
              className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              Cancel
            </button>
            {formData.status !== "confirmed" &&
              formData.status !== "invoiced" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => submit("confirmed")}
                  className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-60"
                >
                  Save &amp; confirm
                </button>
              )}
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {busy && <Loader2 size={14} className="animate-spin" />}
              {isEdit ? "Save changes" : "Save as draft"}
            </button>
          </div>
        </div>
      </form>

      <TransactionNumberSettingsModal
        isOpen={isNumberSettingsOpen}
        onClose={() => setIsNumberSettingsOpen(false)}
        title="Configure Sales Order Number Preferences"
        initialData={numberSettings}
        onSave={handleSaveNumberSettings}
      />
    </div>
  );
};

export default SalesOrderForm;
