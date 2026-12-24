// src/admin/pages/crm/AddQuotation.jsx

import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useLocation, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Save,
  Send,
  Plus,
  Trash2,
  X,
  ChevronRight,
} from "lucide-react";
import { showToast } from "../../../components/common/Toast";
import SearchableSelect from "../../../components/common/SearchableSelect";
import {
  createQuotation,
  updateQuotation,
  fetchQuotationById,
  fetchQuotationFormOptions,
  updateQuotationStatusApi,
  fromQuotationApi,
  clearCurrentQuotation,
} from "../../store/slices/quotationSlice";

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------
const formatCurrency = (n, currency = "AED") => {
  const symbol =
    currency === "INR" ? "₹" : currency === "USD" ? "$" :
    currency === "AED" ? "AED " : currency === "EUR" ? "€" :
    currency === "GBP" ? "£" : currency === "SGD" ? "S$" : "";
  return `${symbol}${Number(n || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const todayISO = () => new Date().toISOString().split("T")[0];
const thirtyDaysFromNowISO = () =>
  new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

const emptyItem = (id = Date.now()) => ({
  id,
  product_service: "",
  description: "",
  quantity: 1,
  unit_price: 0,
  discount_type: "percent",
  discount: 0,
  tax_percent: 0,
});

const emptyForm = () => ({
  customerId: "",
  contactPerson: "",
  billingAddress: "",
  email: "",
  phone: "",
  leadId: "",
  number: "Auto-generated",
  quotationDate: todayISO(),
  validUntil: thirtyDaysFromNowISO(),
  currency: "AED",
  paymentTerms: "Net 30",
  deliveryTimeline: "",
  notes: "",
  termsAndConditions:
    "1. This quotation is valid for 30 days from the issue date.\n2. Prices are exclusive of any additional taxes unless mentioned.\n3. Payment as per agreed terms.",
  additionalCharges: 0,
});

// ------------------------------------------------------------
// UI primitives (mirror AddLead / AddCustomer / AddOpportunity)
// ------------------------------------------------------------
const inputCls =
  "w-full px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition";

const cellInputCls =
  "w-full px-2 py-1.5 text-xs bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition";

const Field = ({ label, required, children, hint, className = "" }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-300">
      {label}
      {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {hint && <p className="text-[11px] text-gray-400">{hint}</p>}
  </div>
);

const Input = (props) => <input {...props} className={inputCls} />;

const Textarea = (props) => (
  <textarea {...props} className={`${inputCls} resize-none`} />
);

const Select = ({ options, ...props }) => (
  <select {...props} className={inputCls}>
    {options.map((o) =>
      typeof o === "string" ? (
        <option key={o} value={o}>{o}</option>
      ) : (
        <option key={o.value} value={o.value}>{o.label}</option>
      ),
    )}
  </select>
);

const Card = ({ title, description, rightSlot, children, className = "" }) => (
  <section
    className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-soft ${className}`}
  >
    {(title || description || rightSlot) && (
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
        {rightSlot}
      </div>
    )}
    <div className="px-5 sm:px-6 py-5">{children}</div>
  </section>
);

// ------------------------------------------------------------
// Component
// ------------------------------------------------------------
const AddQuotation = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id: editId } = useParams();
  const isEdit = Boolean(editId);
  const location = useLocation();

  const {
    options,
    optionsLoading,
    optionsLoaded,
    currentQuotation,
    currentQuotationLoading,
  } = useSelector((state) => state.quotations);

  const [form, setForm] = useState(emptyForm());
  const [items, setItems] = useState([emptyItem(1)]);
  const [submitting, setSubmitting] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    dispatch(fetchQuotationFormOptions());
  }, [dispatch]);

  useEffect(() => {
    if (isEdit) {
      dispatch(fetchQuotationById(editId));
    } else {
      dispatch(clearCurrentQuotation());
      setHydrated(false);
    }
    return () => { if (isEdit) dispatch(clearCurrentQuotation()); };
  }, [dispatch, isEdit, editId]);

  useEffect(() => {
    if (!isEdit || !currentQuotation || hydrated) return;
    const q = fromQuotationApi(currentQuotation);
    setForm({
      customerId: q.customerId ? String(q.customerId) : "",
      contactPerson: q.contactPerson || "",
      billingAddress: q.billingAddress || "",
      email: q.contactEmail || "",
      phone: q.contactPhone || "",
      leadId: q.leadId ? String(q.leadId) : "",
      number: q.quotationNumber || "Auto-generated",
      quotationDate: q.quotationDate || todayISO(),
      validUntil: q.validUntil || thirtyDaysFromNowISO(),
      currency: q.currency || "AED",
      paymentTerms: q.paymentTerms || "Net 30",
      deliveryTimeline: q.deliveryTimeline || "",
      notes: q.notes || "",
      termsAndConditions: q.termsAndConditions || "",
      additionalCharges: q.additionalCharges || 0,
    });
    setItems(
      Array.isArray(q.items) && q.items.length > 0
        ? q.items.map((it, idx) => ({ ...it, id: it.id ?? Date.now() + idx }))
        : [emptyItem(1)],
    );
    setHydrated(true);
  }, [isEdit, currentQuotation, hydrated]);

  useEffect(() => {
    const { newProduct, itemId } = location.state || {};
    if (!newProduct) return;

    dispatch(fetchQuotationFormOptions());

    setItems((prev) =>
      prev.map((it) =>
        it.id === itemId
          ? {
              ...it,
              product_service: newProduct.name,
              description: it.description || newProduct.description || "",
              unit_price: Number(
                newProduct.default_price ?? newProduct.price ?? 0,
              ),
              tax_percent: Number(newProduct.tax_percent ?? it.tax_percent ?? 0),
            }
          : it,
      ),
    );

    navigate(location.pathname, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  // ── Options ──
  const customerOptions = useMemo(
    () =>
      (options.customers || []).map((c) => ({
        value: String(c.id),
        label: c.company_name || c.contact_person || `Customer #${c.id}`,
      })),
    [options.customers],
  );

  const leadOptions = useMemo(
    () =>
      (options.leads || []).map((l) => ({
        value: String(l.id),
        label: l.label || l.lead_id || `Lead #${l.id}`,
      })),
    [options.leads],
  );

  const currencyOptions = options.currencies || ["AED", "INR", "USD", "GBP"];
  const paymentTermOptions = options.payment_terms || ["Net 30"];
  const discountTypeOptions = options.discount_types || ["percent", "fixed"];
  const productOptions = useMemo(
    () =>
      (options.products_detail || []).map((p) => ({
        value: String(p.id),
        label: `${p.name}${p.code ? ` (${p.code})` : ""}`,
      })),
    [options.products_detail],
  );

  const applyProductToItem = (itemId, productId) => {
    const product = (options.products_detail || []).find(
      (p) => String(p.id) === String(productId),
    );
    if (!product) return;

    setItems((prev) =>
      prev.map((it) =>
        it.id === itemId
          ? {
              ...it,
              product_service: product.name,
              description: it.description || product.description || "",
              unit_price: Number(product.default_price ?? product.price ?? 0),
              tax_percent: Number(product.tax_percent ?? it.tax_percent ?? 0),
            }
          : it,
      ),
    );
  };

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleCustomerSelect = (customerId) => {
    const c = (options.customers || []).find(
      (x) => String(x.id) === String(customerId),
    );
    setForm((f) => ({
      ...f,
      customerId,
      contactPerson: c?.contact_person || f.contactPerson,
      email: c?.email || f.email,
      phone: c?.phone || f.phone,
      billingAddress: c?.billing_address || f.billingAddress,
      paymentTerms: c?.payment_terms || f.paymentTerms,
    }));
  };

  const addItem = () => setItems((prev) => [...prev, emptyItem()]);
  const updateItem = (id, field, value) =>
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)),
    );
  const removeItem = (id) =>
    setItems((prev) => prev.filter((it) => it.id !== id));

  const totals = useMemo(() => {
    let subtotal = 0, discountTotal = 0, taxTotal = 0;
    items.forEach((it) => {
      const qty = Number(it.quantity) || 0;
      const unit = Number(it.unit_price) || 0;
      const lineBase = qty * unit;
      const discountValue =
        it.discount_type === "percent"
          ? (lineBase * (Number(it.discount) || 0)) / 100
          : Number(it.discount) || 0;
      const taxable = lineBase - discountValue;
      const taxValue = (taxable * (Number(it.tax_percent) || 0)) / 100;
      subtotal += lineBase;
      discountTotal += discountValue;
      taxTotal += taxValue;
    });
    const additional = Number(form.additionalCharges) || 0;
    return {
      subtotal,
      discountTotal,
      taxTotal,
      additional,
      grandTotal: subtotal - discountTotal + taxTotal + additional,
    };
  }, [items, form.additionalCharges]);

  const lineTotal = (it) => {
    const qty = Number(it.quantity) || 0;
    const unit = Number(it.unit_price) || 0;
    const base = qty * unit;
    const discountValue =
      it.discount_type === "percent"
        ? (base * (Number(it.discount) || 0)) / 100
        : Number(it.discount) || 0;
    const taxable = base - discountValue;
    const taxValue = (taxable * (Number(it.tax_percent) || 0)) / 100;
    return taxable + taxValue;
  };

  const validate = () => {
    if (!form.customerId) { showToast("Please select a customer", "error"); return false; }
    if (items.length === 0) { showToast("Please add at least one line item", "error"); return false; }
    if (items.some((it) => !it.product_service || it.quantity <= 0 || it.unit_price < 0)) {
      showToast("Please complete all line items", "error");
      return false;
    }
    return true;
  };

  const buildPayload = (status = "draft") => ({
    ...form,
    contactEmail: form.email,
    contactPhone: form.phone,
    status,
    items,
  });

  const handleSaveDraft = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (isEdit) {
        await dispatch(
          updateQuotation({ id: editId, data: buildPayload("draft") }),
        ).unwrap();
        showToast("Quotation updated", "success");
        navigate(`/admin/crm/quotations/${editId}`);
      } else {
        const created = await dispatch(
          createQuotation(buildPayload("draft")),
        ).unwrap();
        showToast("Quotation saved as draft", "success");
        navigate("/admin/crm/quotations");
      }
    } catch (err) {
      showToast(err || "Failed to save quotation", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSend = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      let quotationId = editId;

      if (isEdit) {
        await dispatch(
          updateQuotation({ id: editId, data: buildPayload("draft") }),
        ).unwrap();
      } else {
        const created = await dispatch(
          createQuotation(buildPayload("draft")),
        ).unwrap();
        quotationId = created?.id ?? created?.data?.id;
        if (!quotationId) throw new Error("Quotation created but no id returned");
      }

      await dispatch(
        updateQuotationStatusApi({ id: quotationId, status: "sent" }),
      ).unwrap();

      showToast("Quotation sent successfully", "success");
      navigate(`/admin/crm/quotations/${quotationId}`);
    } catch (err) {
      showToast(err || "Failed to send quotation", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const currency = form.currency;

  if (isEdit && currentQuotationLoading && !hydrated) {
    return (
      <div className="w-full max-w-6xl mx-auto py-16 flex justify-center">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-hidden pb-24 px-2 md:px-4">
      <div className="max-w-6xl mx-auto">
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
                to="/admin/crm/quotations"
                className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
              >
                Quotations
              </Link>
              <ChevronRight size={11} className="text-gray-400" />
              <span className="text-gray-700 dark:text-gray-300 font-medium truncate">
                {isEdit ? form.number || "Edit" : "New"}
              </span>
            </nav>
            <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
              {isEdit ? "Edit quotation" : "New quotation"}
            </h2>
            <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
              {isEdit
                ? "Update this price proposal, its line items, and terms"
                : "Build a formal price proposal for your customer"}
            </p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors shrink-0"
            title="Close"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          {/* Customer Information */}
          <Card
            title="Customer information"
            description="Who this quotation is for and how to reach them"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
              <SearchableSelect
                label="Customer"
                required
                value={form.customerId}
                onChange={handleCustomerSelect}
                options={customerOptions}
                placeholder="Select customer..."
                searchPlaceholder="Search customers..."
                loading={optionsLoading}
                emptyMessage="No customers found"
              />
              <Field label="Contact person">
                <Input value={form.contactPerson} onChange={(e) => update("contactPerson", e.target.value)} />
              </Field>
              <Field label="Email">
                <Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
              </Field>
              <Field label="Phone">
                <Input value={form.phone} onChange={(e) => update("phone", e.target.value)} />
              </Field>
              <div className="md:col-span-2">
                <Field label="Billing address">
                  <Textarea rows={2} value={form.billingAddress} onChange={(e) => update("billingAddress", e.target.value)} />
                </Field>
              </div>
              <div className="md:col-span-2">
                <SearchableSelect
                  label="Related lead / opportunity"
                  value={form.leadId}
                  onChange={(v) => update("leadId", v)}
                  options={leadOptions}
                  placeholder="Link to lead (optional)..."
                  searchPlaceholder="Search leads..."
                  loading={optionsLoading}
                  emptyMessage="No leads found"
                />
              </div>
            </div>
          </Card>

          {/* Quotation Details */}
          <Card
            title="Quotation details"
            description="Dates, currency, and payment terms"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-5 gap-y-4">
              <Field label="Quotation number">
                <Input value={form.number} readOnly disabled className="!bg-gray-50 dark:!bg-gray-800/50 cursor-not-allowed" />
              </Field>
              <Field label="Quotation date" required>
                <Input type="date" value={form.quotationDate} onChange={(e) => update("quotationDate", e.target.value)} />
              </Field>
              <Field label="Valid until" required>
                <Input type="date" value={form.validUntil} onChange={(e) => update("validUntil", e.target.value)} />
              </Field>
              <Field label="Currency">
                <Select value={form.currency} onChange={(e) => update("currency", e.target.value)} options={currencyOptions} />
              </Field>
              <Field label="Payment terms">
                <Select value={form.paymentTerms} onChange={(e) => update("paymentTerms", e.target.value)} options={paymentTermOptions} />
              </Field>
              <Field label="Delivery / implementation timeline">
                <Input value={form.deliveryTimeline} onChange={(e) => update("deliveryTimeline", e.target.value)} placeholder="e.g. 4-6 weeks from PO" />
              </Field>
            </div>
          </Card>

          {/* Line Items */}
          <Card
            title="Line items"
            description="Products or services included in this quotation"
            rightSlot={
              <button
                onClick={addItem}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-medium text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-full hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
              >
                <Plus size={13} /> Add Item
              </button>
            }
          >
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-700/20">
                    {["Product / service", "Description", "Qty", "Unit price", "Discount", "Tax %", "Line total", ""].map((h) => (
                      <th key={h} className="px-3 py-2 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((it) => (
                    <tr key={it.id} className="border-b border-gray-200 dark:border-gray-700">
                      <td className="px-3 py-2 min-w-[220px]">
                        <SearchableSelect
                          value={
                            (options.products_detail || []).find(
                              (p) => p.name === it.product_service,
                            )?.id
                              ? String(
                                  (options.products_detail || []).find(
                                    (p) => p.name === it.product_service,
                                  ).id,
                                )
                              : ""
                          }
                          onChange={(val) => applyProductToItem(it.id, val)}
                          options={productOptions}
                          placeholder="Select product / service…"
                          searchPlaceholder="Search products…"
                          loading={optionsLoading}
                          emptyMessage="No products found"
                          clearable
                          onAddNew={() =>
                            navigate("/admin/crm/products", {
                              state: { returnTo: "quotation", itemId: it.id, openCreate: true },
                            })
                          }
                          addNewLabel="Add new product / service"
                        />
                      </td>
                      <td className="px-3 py-2 min-w-[160px]">
                        <input
                          value={it.description}
                          onChange={(e) => updateItem(it.id, "description", e.target.value)}
                          placeholder="Optional"
                          className={cellInputCls}
                        />
                      </td>
                      <td className="px-3 py-2 w-20">
                        <input
                          type="number"
                          min="1"
                          value={it.quantity}
                          onChange={(e) => updateItem(it.id, "quantity", e.target.value)}
                          className={cellInputCls}
                        />
                      </td>
                      <td className="px-3 py-2 w-28">
                        <input
                          type="number"
                          min="0"
                          value={it.unit_price}
                          onChange={(e) => updateItem(it.id, "unit_price", e.target.value)}
                          className={cellInputCls}
                        />
                      </td>
                      <td className="px-3 py-2 w-40">
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="0"
                            value={it.discount}
                            onChange={(e) => updateItem(it.id, "discount", e.target.value)}
                            className={cellInputCls}
                          />
                          <select
                            value={it.discount_type}
                            onChange={(e) => updateItem(it.id, "discount_type", e.target.value)}
                            className={`${cellInputCls} w-20`}
                          >
                            {discountTypeOptions.map((dt) => (
                              <option key={dt} value={dt}>{dt === "percent" ? "%" : "Flat"}</option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-3 py-2 w-20">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={it.tax_percent}
                          onChange={(e) => updateItem(it.id, "tax_percent", e.target.value)}
                          className={cellInputCls}
                        />
                      </td>
                      <td className="px-3 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 whitespace-nowrap tabular-nums">
                        {formatCurrency(lineTotal(it), currency)}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          onClick={() => removeItem(it.id)}
                          disabled={items.length === 1}
                          className="p-2 rounded-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          title="Remove"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile */}
            <div className="md:hidden space-y-3">
              {items.map((it) => (
                <div key={it.id} className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 space-y-2">
                  <Field label="Product / service">
                    <SearchableSelect
                      value={
                        (options.products_detail || []).find(
                          (p) => p.name === it.product_service,
                        )?.id
                          ? String(
                              (options.products_detail || []).find(
                                (p) => p.name === it.product_service,
                              ).id,
                            )
                          : ""
                      }
                      onChange={(val) => applyProductToItem(it.id, val)}
                      options={productOptions}
                      placeholder="Select product / service…"
                      searchPlaceholder="Search products…"
                      loading={optionsLoading}
                      emptyMessage="No products found"
                      clearable
                      onAddNew={() =>
                        navigate("/admin/crm/products", {
                          state: { returnTo: "quotation", itemId: it.id, openCreate: true },
                        })
                      }
                      addNewLabel="Add new product / service"
                    />
                  </Field>
                  <Field label="Description">
                    <input
                      value={it.description}
                      onChange={(e) => updateItem(it.id, "description", e.target.value)}
                      className={cellInputCls}
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Qty">
                      <input
                        type="number" min="1" value={it.quantity}
                        onChange={(e) => updateItem(it.id, "quantity", e.target.value)}
                        className={cellInputCls}
                      />
                    </Field>
                    <Field label="Unit price">
                      <input
                        type="number" min="0" value={it.unit_price}
                        onChange={(e) => updateItem(it.id, "unit_price", e.target.value)}
                        className={cellInputCls}
                      />
                    </Field>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Field label="Discount">
                      <input
                        type="number" min="0" value={it.discount}
                        onChange={(e) => updateItem(it.id, "discount", e.target.value)}
                        className={cellInputCls}
                      />
                    </Field>
                    <Field label="Type">
                      <select
                        value={it.discount_type}
                        onChange={(e) => updateItem(it.id, "discount_type", e.target.value)}
                        className={cellInputCls}
                      >
                        {discountTypeOptions.map((dt) => (
                          <option key={dt} value={dt}>{dt === "percent" ? "%" : "Flat"}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Tax %">
                      <input
                        type="number" min="0" max="100" value={it.tax_percent}
                        onChange={(e) => updateItem(it.id, "tax_percent", e.target.value)}
                        className={cellInputCls}
                      />
                    </Field>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-xs font-semibold text-gray-800 dark:text-gray-200 tabular-nums">
                      Line total: {formatCurrency(lineTotal(it), currency)}
                    </span>
                    <button
                      onClick={() => removeItem(it.id)}
                      disabled={items.length === 1}
                      className="p-2 rounded-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Totals */}
          <Card
            title="Totals"
            description="Additional charges, notes, and the final amount"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Field label="Additional charges">
                  <Input
                    type="number" min="0" value={form.additionalCharges}
                    onChange={(e) => update("additionalCharges", e.target.value)}
                  />
                </Field>
                <Field label="Notes">
                  <Textarea
                    rows={3} value={form.notes}
                    onChange={(e) => update("notes", e.target.value)}
                    placeholder="Any additional notes for the customer..."
                  />
                </Field>
              </div>
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
                <div className="space-y-3">
                  <TotalRow label="Subtotal" value={formatCurrency(totals.subtotal, currency)} />
                  <TotalRow label="Discount total" value={`- ${formatCurrency(totals.discountTotal, currency)}`} muted="red" />
                  <TotalRow label="Tax total" value={formatCurrency(totals.taxTotal, currency)} />
                  <TotalRow label="Additional charges" value={formatCurrency(totals.additional, currency)} />
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                        Grand total
                      </span>
                      <span className="text-xl md:text-2xl font-bold text-green-600 dark:text-green-400 tabular-nums">
                        {formatCurrency(totals.grandTotal, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Terms */}
          <Card
            title="Terms & conditions"
            description="Printed on the quotation PDF"
          >
            <Textarea
              rows={5}
              value={form.termsAndConditions}
              onChange={(e) => update("termsAndConditions", e.target.value)}
            />
          </Card>
        </div>

        {/* Sticky footer */}
        <div className="sticky bottom-0 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-gradient-to-t from-gray-50 dark:from-gray-900 via-gray-50/95 dark:via-gray-900/95 to-transparent">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={submitting}
              className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSend}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-medium text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-full hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors disabled:opacity-50"
            >
              <Send size={13} /> Save & Send
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Save size={13} /> {isEdit ? "Save changes" : "Save quotation"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------
const TotalRow = ({ label, value, muted }) => (
  <div className="flex items-center justify-between text-sm">
    <span className="text-gray-600 dark:text-gray-400 font-medium">{label}</span>
    <span className={`font-semibold tabular-nums ${muted === "red" ? "text-red-500 dark:text-red-400" : "text-gray-800 dark:text-gray-200"}`}>
      {value}
    </span>
  </div>
);

export default AddQuotation;