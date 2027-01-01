// src/admin/pages/accounts/BillForm.jsx
import { useState, useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  addBill,
  updateBill,
  fetchBillById,
  fetchBillFormOptions,
  deleteBillAttachment,
  clearError,
  clearSelectedBill,
} from "../../../store/slices/accounts/billsSlice";
import { fetchPurchaseOrderById } from "../../../store/slices/accounts/purchaseOrdersSlice";
import {
  X,
  Plus,
  Trash2,
  UserPlus,
  Upload,
  Settings,
  Info,
  Loader2,
  Paperclip,
  FileText,
} from "lucide-react";
import { inputCls } from "../ui";
import SearchableSelect from "../../../../components/common/SearchableSelect";
import DateInput from "../../common/DateInput";
import TransactionNumberSettingsModal from "../common/TransactionNumberSettingsModal";
import { useDefaultCurrency } from "../../../hooks/useDefaultCurrency";
import LineItemsTable from "../common/LineItemsTable";

/* ---------- tax options (mirrors InvoiceForm) ---------- */
const TAX_TYPE_OPTIONS = [
  { value: "Exempt", label: "Exempt", rate: 0 },
  { value: "Out of Scope", label: "Out of Scope", rate: 0 },
  { value: "Output Tax", label: "Output Tax", rate: 5 },
  { value: "Zero Rated Tax", label: "Zero Rated Tax", rate: 0 },
];

const getTaxRateFromType = (type) => {
  const found = TAX_TYPE_OPTIONS.find((o) => o.value === type);
  return found ? found.rate : 0;
};

const toOptions = (arr = []) =>
  (arr || []).map((v) => (typeof v === "string" ? { value: v, label: v } : v));

/* ---------- totals (includes line-level tax) ---------- */
const computeTotals = (
  items = [],
  taxType = "TDS",
  taxRate = 0,
  adjustment = 0,
) => {
  const subTotal = items.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const lineTaxTotal = items.reduce(
    (s, i) => s + (Number(i.amount) || 0) * ((Number(i.tax) || 0) / 100),
    0,
  );
  const rate = Number(taxRate) || 0;
  const taxAmount = subTotal * (rate / 100);
  const signedTax = taxType === "TCS" ? taxAmount : -taxAmount;
  const total = subTotal + lineTaxTotal + signedTax + (Number(adjustment) || 0);
  return { subTotal, taxAmount, lineTaxTotal, total };
};

const numberInputCls =
  "w-full px-2 py-1.5 !text-[12.5px] !text-right bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition tabular-nums " +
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

const emptyItem = (defaultCurrency = "") => ({
  id: `item-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  itemId: null,
  name: "",
  description: "",
  account: "",
  quantity: 1,
  rate: 0,
  discount: 0,
  amount: 0,
  currency: defaultCurrency,
  customer: "",
  tax: 0,
  taxType: "Exempt",
});

/* ---------- page ---------- */

const BillForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const fileInputRef = useRef(null);

  const location = useLocation(); // move the existing line up here, don't declare it twice
  const poId = isEdit ? null : new URLSearchParams(location.search).get("poId");
  const poAppliedRef = useRef(false);
  // remember whether we just came back from "New vendor" / "New item"
  const returnedRef = useRef({
    vendor: Boolean(location.state?.createdVendor),
    row: location.state?.createdItem
      ? (location.state?.returnForRowIndex ?? 0)
      : null,
  });
  const sourceDocument = location.state?.sourceDocument || null;

  const [attachmentId, setAttachmentId] = useState(sourceDocument?.id || null);
  const [attachmentMeta, setAttachmentMeta] = useState(sourceDocument);

  const clearAttachment = () => {
    setAttachmentId(null);
    setAttachmentMeta(null);
  };

  const formOptions = useSelector((state) => state.bills.formOptions);
  const storeSelected = useSelector((state) => state.bills.selectedBill);
  const listBill = useSelector((state) =>
    state.bills.bills?.find((b) => String(b.id) === String(id)),
  );
  const existingBill =
    isEdit && storeSelected && String(storeSelected.id) === String(id)
      ? storeSelected
      : listBill;

  const detailLoading = useSelector((state) => state.bills.detailLoading);
  const submitting = useSelector((state) => state.bills.submitting);
  const sliceError = useSelector((state) => state.bills.error);

  const {
    vendors = [],
    items: itemCatalog = [],
    customers = [],
    accounts = [],
    accountsPayable = [],
    paymentTerms = [],
    taxTypes = ["TDS", "TCS"],
    nextBillNumber = "",
    defaultAccountsPayable = "Accounts Payable",
    defaultPaymentTerms = "Due on Receipt",
    loaded: optionsLoaded = false,
  } = formOptions || {};

  const { currencies: currencyOptions, defaultCurrency } = useDefaultCurrency(
    formOptions?.currencies,
    [
      existingBill?.currency,
      ...(existingBill?.items || []).map((i) => i.currency),
    ],
  );

  const [isNumberSettingsOpen, setIsNumberSettingsOpen] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [newAttachments, setNewAttachments] = useState([]);
  const [deletingAttachmentId, setDeletingAttachmentId] = useState(null);

  /* ---- newly-created entities coming back from their forms ---- */
  const [createdVendors, setCreatedVendors] = useState([]);
  const [createdItems, setCreatedItems] = useState([]);
  const pendingVendorRef = useRef(null);
  const pendingItemRef = useRef(null);

  /* ---- local number settings (no thunk in billsSlice) ---- */
  const [numberSettings, setNumberSettings] = useState({
    autoGenerate: true,
    prefix: "BILL-",
    nextNumber: "",
    restartFiscalYear: false,
  });

  const today = new Date().toISOString().split("T")[0];

  const [formData, setFormData] = useState(() => ({
    billNumber: "",
    vendor: "",
    vendorId: null,
    orderNumber: "",
    date: today,
    dueDate: today,
    paymentTerms: defaultPaymentTerms || "Due on Receipt",
    accountsPayable: defaultAccountsPayable || "Accounts Payable",
    subject: "",
    currency: defaultCurrency || "INR",
    items: [emptyItem(defaultCurrency || "INR")],
    subTotal: 0,
    taxType: "TDS",
    taxName: "",
    taxRate: 0,
    adjustment: 0,
    total: 0,
    balanceDue: 0,
    notes: "",
    status: "Draft",
  }));

  /* ---- always fetch fresh options on mount ---- */
  useEffect(() => {
    dispatch(fetchBillFormOptions());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  useEffect(() => {
    if (isEdit) {
      dispatch(fetchBillById(id));
    }
    return () => {
      dispatch(clearSelectedBill());
    };
  }, [dispatch, id, isEdit]);

  /* ---- seed bill number from API (new mode) ---- */
  useEffect(() => {
    if (isEdit) return;
    if (!optionsLoaded) return;
    if (!nextBillNumber) return;

    const match = String(nextBillNumber).match(/^(.*?)(\d+)$/);
    const prefix = match ? match[1] || "BILL-" : "BILL-";
    const nextNumber = match ? match[2] : "";

    setNumberSettings((prev) => ({
      ...prev,
      prefix: prefix || prev.prefix,
      nextNumber: nextNumber || prev.nextNumber,
    }));
    setFormData((prev) =>
      prev.billNumber ? prev : { ...prev, billNumber: nextBillNumber },
    );
  }, [isEdit, optionsLoaded, nextBillNumber]);

  /* ---- apply default values when options arrive ---- */
  useEffect(() => {
    if (!isEdit && optionsLoaded) {
      setFormData((prev) => ({
        ...prev,
        billNumber: prev.billNumber || nextBillNumber || "",
        currency: prev.currency || defaultCurrency || "INR",
        accountsPayable:
          prev.accountsPayable || defaultAccountsPayable || "Accounts Payable",
        paymentTerms:
          prev.paymentTerms || defaultPaymentTerms || "Due on Receipt",
      }));
    }
  }, [
    isEdit,
    optionsLoaded,
    nextBillNumber,
    defaultCurrency,
    defaultAccountsPayable,
    defaultPaymentTerms,
  ]);

  useEffect(() => {
    if (!isEdit || !existingBill) return;
    const hydratedItems = existingBill.items?.length
      ? existingBill.items.map((it, idx) => {
          const matchedCatalogItem = itemCatalog.find(
            (c) => c.label === it.name || c.name === it.name,
          );

          const taxType =
            it.taxType ??
            it.tax_type ??
            (Number(it.tax ?? it.tax_rate) > 0 ? "Output Tax" : "Exempt");

          return {
            id: it.id ?? `item-${idx}`,
            itemId: it.itemId || matchedCatalogItem?.value || null,
            name: it.name || "",
            description: it.description || "",
            account: it.account || "",
            quantity: Number(it.quantity) || 0,
            rate: Number(it.rate) || 0,
            discount: Number(it.discount) || 0,
            amount: Number(it.amount) || 0,
            currency: it.currency || existingBill.currency || defaultCurrency,
            customer: it.customer || "",
            tax: Number(it.tax ?? it.tax_rate) || 0,
            taxType,
            poItemId: it.poItemId ?? null,
          };
        })
      : [emptyItem(defaultCurrency)];

    const taxType = existingBill.taxType || "TDS";
    const taxRate = Number(existingBill.taxRate) || 0;
    const adjustment = Number(existingBill.adjustment) || 0;
    const { subTotal, total } = computeTotals(
      hydratedItems,
      taxType,
      taxRate,
      adjustment,
    );

    setFormData({
      billNumber: existingBill.billNumber || "",
      vendor: existingBill.vendor || "",
      vendorId: existingBill.vendorId ?? null,
      orderNumber: existingBill.orderNumber || "",
      date: existingBill.date || today,
      dueDate: existingBill.dueDate || today,
      paymentTerms:
        existingBill.paymentTerms || defaultPaymentTerms || "Due on Receipt",
      accountsPayable:
        existingBill.accountsPayable ||
        defaultAccountsPayable ||
        "Accounts Payable",
      subject: existingBill.subject || "",
      currency: existingBill.currency || defaultCurrency || "INR",
      items: hydratedItems,
      subTotal: existingBill.subTotal ?? subTotal,
      taxType,
      taxName: existingBill.taxName || "",
      taxRate,
      adjustment,
      total: existingBill.total ?? total,
      balanceDue: existingBill.balanceDue ?? existingBill.total ?? total,
      notes: existingBill.notes || "",
      status: existingBill.status || "Draft",
    });
  }, [
    isEdit,
    existingBill,
    today,
    defaultCurrency,
    defaultAccountsPayable,
    defaultPaymentTerms,
    itemCatalog,
  ]);

  useEffect(() => {
    if (!sliceError) return;
    const t = setTimeout(() => dispatch(clearError()), 5000);
    return () => clearTimeout(t);
  }, [sliceError, dispatch]);

  /* ---- consume createdVendor / createdItem from nav state ---- */
  useEffect(() => {
    const created = location.state?.createdVendor;
    if (created) pendingVendorRef.current = created;
  }, [location.state?.createdVendor]);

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

  useEffect(() => {
    const created = pendingVendorRef.current;
    if (!created) return;
    if (!optionsLoaded) return;

    const value = created.id ?? created.value ?? created.vendorId;
    const label =
      created.displayName ??
      created.display_name ??
      created.name ??
      created.vendorName ??
      created.companyName ??
      "";

    if (value == null) {
      pendingVendorRef.current = null;
      return;
    }

    setCreatedVendors((prev) => {
      const exists = prev.some((v) => String(v.value) === String(value));
      return exists
        ? prev
        : [...prev, { value, label: label || String(value) }];
    });

    setFormData((prev) => ({
      ...prev,
      vendorId: value,
      vendor: label || String(value),
    }));

    pendingVendorRef.current = null;
    navigate(location.pathname + location.search, {
      replace: true,
      state: {},
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [optionsLoaded, location.pathname, location.search]);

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
      account:
        created.sales_account ??
        created.purchase_account ??
        created.account ??
        "",
      currency:
        created.selling_currency ??
        created.cost_currency ??
        formData.currency ??
        defaultCurrency,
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
      const updated = {
        ...current,
        itemId: newOpt.value,
        name: newOpt.label,
        rate: newOpt.rate,
        description: current.description || newOpt.description,
        account: current.account || newOpt.account,
        currency: newOpt.currency || prev.currency,
        quantity: Number(current.quantity) || 1,
        tax: newOpt.tax,
        taxType: newOpt.tax > 0 ? "Output Tax" : "Exempt",
      };
      updated.amount =
        Number(updated.quantity) *
        Number(updated.rate) *
        (1 - (Number(updated.discount) || 0) / 100);
      items[rowIndex] = updated;

      const { subTotal, total } = computeTotals(
        items,
        prev.taxType,
        prev.taxRate,
        prev.adjustment,
      );
      return { ...prev, items, subTotal, total, balanceDue: total };
    });

    pendingItemRef.current = null;
    navigate(location.pathname + location.search, {
      replace: true,
      state: {},
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!poId || !optionsLoaded || poAppliedRef.current) return;
    poAppliedRef.current = true;

    dispatch(fetchPurchaseOrderById(poId))
      .unwrap()
      .then((po) => {
        const lineDiscount =
          po.discountType === "percentage" ? Number(po.discount) || 0 : 0;
        // a flat PO discount has no bill field, so it goes into adjustment
        const flatDiscount =
          po.discountType === "percentage" ? 0 : Number(po.discount) || 0;

        const term = toOptions(paymentTerms).find(
          (t) =>
            String(t.value).toLowerCase() ===
            String(po.paymentTerms).toLowerCase(),
        );
        const days =
          Number(String(po.paymentTerms).match(/net\s*(\d+)/i)?.[1]) || 0;
        const due = new Date();
        due.setDate(due.getDate() + days);

        setFormData((prev) => {
          const items = po.items
            .filter((it) => it.remainingQty > 0)
            .map((it) => ({
              ...emptyItem(po.currency),
              poItemId: it.id,
              itemId: it.itemId,
              name: it.name,
              description: it.description,
              account: it.account,
              quantity: it.remainingQty,
              rate: it.rate,
              discount: lineDiscount,
              amount: it.remainingQty * it.rate * (1 - lineDiscount / 100),
            }));

          // keep an item that was just created for one of the rows
          const { row, vendor } = returnedRef.current;
          const created = row != null ? prev.items[row] : null;
          if (created?.itemId) {
            const base = items[row] || emptyItem(po.currency);
            const merged = {
              ...base,
              itemId: created.itemId,
              name: created.name,
              rate: created.rate,
              tax: created.tax,
              taxType: created.taxType,
            };
            merged.amount =
              merged.quantity * merged.rate * (1 - merged.discount / 100);
            items[row] = merged;
          }

          const keepVendor = vendor && prev.vendorId != null;
          const taxType = po.taxType || "TDS";
          const taxRate = po.taxRate || 0;
          const firstBill = po.billingStatus === "not_billed";
          const adjustment = firstBill
            ? (po.adjustment || 0) - flatDiscount
            : 0;
          const { subTotal, total } = computeTotals(
            items,
            taxType,
            taxRate,
            adjustment,
          );

          return {
            ...prev,
            vendorId: keepVendor ? prev.vendorId : po.vendorId,
            vendor: keepVendor ? prev.vendor : po.vendor,
            orderNumber: po.orderNumber,
            paymentTerms: term?.value ?? prev.paymentTerms,
            dueDate: due.toISOString().split("T")[0],
            currency: po.currency,
            items: items.length ? items : prev.items,
            taxType,
            taxName: po.taxName,
            taxRate,
            adjustment,
            notes: po.notes,
            subTotal,
            total,
            balanceDue: total,
          };
        });
      })
      .catch((err) => setLocalError(String(err)));
  }, [poId, optionsLoaded, paymentTerms, dispatch]);

  /* ---- derived options ---- */

  const vendorOptions = useMemo(() => {
    const base = toOptions(vendors);
    if (!createdVendors.length) return base;
    const seen = new Set(base.map((v) => String(v.value)));
    const extras = createdVendors
      .filter((v) => v && v.value != null && !seen.has(String(v.value)))
      .map((v) => ({ value: v.value, label: v.label ?? v.value }));
    return [...base, ...extras];
  }, [vendors, createdVendors]);

  const accountOptions = useMemo(() => {
    const opts = toOptions(accounts);
    return opts.length
      ? opts
      : [
          { value: "Inventory", label: "Inventory" },
          { value: "Office Supplies", label: "Office Supplies" },
        ];
  }, [accounts]);
  const customerOptions = useMemo(() => toOptions(customers), [customers]);
  const paymentTermOptions = useMemo(() => {
    const opts = toOptions(paymentTerms);
    return opts.length
      ? opts
      : [
          { value: "Due on Receipt", label: "Due on receipt" },
          { value: "Net 15", label: "Net 15" },
          { value: "Net 30", label: "Net 30" },
        ];
  }, [paymentTerms]);
  const accountsPayableOptions = useMemo(() => {
    const opts = toOptions(accountsPayable);
    return opts.length
      ? opts
      : [{ value: "Accounts Payable", label: "Accounts Payable" }];
  }, [accountsPayable]);

  const itemOptions = useMemo(() => {
    const base = (itemCatalog || []).map((it) => ({
      ...it,
      currency: it.currency || defaultCurrency,
    }));

    if (!createdItems.length) return base;

    const seen = new Set(base.map((b) => String(b.value)));
    const extras = createdItems
      .filter((c) => c && c.value != null && !seen.has(String(c.value)))
      .map((c) => ({
        ...c,
        value: c.value ?? c.id,
        label: c.label ?? c.name ?? "",
        currency: c.currency || defaultCurrency,
      }));

    return [...base, ...extras];
  }, [itemCatalog, createdItems, defaultCurrency]);

  const selectedVendorValue = useMemo(() => {
    if (formData.vendorId != null) return formData.vendorId;
    const byLabel = vendorOptions.find((v) => v.label === formData.vendor);
    return byLabel ? byLabel.value : formData.vendor;
  }, [formData.vendorId, formData.vendor, vendorOptions]);

  const handleVendorSelect = (val) => {
    const match = vendorOptions.find((v) => String(v.value) === String(val));
    setFormData((prev) => ({
      ...prev,
      vendorId: match ? match.value : null,
      vendor: match ? match.label : val || "",
    }));
  };

  /* ---- create flows ---- */
  const handleCreateVendor = () => {
    navigate("/admin/accounts/purchases/vendors/new", {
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

  const setField = (key, value) => {
    setFormData((prev) => {
      const next = { ...prev, [key]: value };
      if (["taxType", "taxRate", "adjustment"].includes(key)) {
        const { subTotal, total } = computeTotals(
          next.items,
          next.taxType,
          next.taxRate,
          next.adjustment,
        );
        next.subTotal = subTotal;
        next.total = total;
        next.balanceDue = total;
      }
      return next;
    });
  };

  /* ---- item handlers ---- */

  const recomputeItemAmount = (item) => {
    const qty = Number(item.quantity) || 0;
    const rate = Number(item.rate) || 0;
    const disc = Number(item.discount) || 0;
    return qty * rate * (1 - disc / 100);
  };
  const handleFilesSelected = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setNewAttachments((prev) => [...prev, ...files].slice(0, 5));
    e.target.value = "";
  };

  const handleRemoveNewAttachment = (idx) => {
    setNewAttachments((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleDeleteExistingAttachment = async (attachmentId) => {
    if (!id || !attachmentId) return;
    setDeletingAttachmentId(attachmentId);
    try {
      await dispatch(
        deleteBillAttachment({ billId: id, attachmentId }),
      ).unwrap();
    } catch {
      /* error stored in slice */
    } finally {
      setDeletingAttachmentId(null);
    }
  };

  const handleSubmit = async (e, statusOverride) => {
    e?.preventDefault();
    setLocalError(null);

    if (!formData.vendor.trim()) {
      setLocalError("Vendor is required.");
      return;
    }

    const lines = formData.items.filter((it) => it.itemId || it.name?.trim());
    if (lines.length === 0) {
      setLocalError("Add at least one line item.");
      return;
    }

    const finalStatus = statusOverride || formData.status;
    const finalData = {
      ...formData,
      items: lines,
      status: finalStatus,
      attachments: newAttachments,
      attachment_document_id: attachmentId,
      ...(poId && { purchaseOrderId: poId }),
    };

    try {
      if (isEdit) await dispatch(updateBill({ id, ...finalData })).unwrap();
      else await dispatch(addBill(finalData)).unwrap();
      navigate("/admin/accounts/purchases/bills");
    } catch (err) {
      setLocalError(
        typeof err === "string"
          ? err
          : err?.message || "Something went wrong. Please try again.",
      );
    }
  };

  const title = isEdit ? "Edit bill" : "New bill";
  const displayError = localError || sliceError;
  const { taxAmount, lineTaxTotal } = computeTotals(
    formData.items,
    formData.taxType,
    formData.taxRate,
    formData.adjustment,
  );

  return (
    <div className="w-full overflow-x-hidden pb-24">
      {/* ---- Header ---- */}
      <div className="flex flex-wrap justify-between items-start mb-4 md:mb-6 gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-gray-500 uppercase tracking-wider mb-1">
            Purchases · Bills
          </p>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            {title}
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {id
              ? "Update vendor, dates, and line items"
              : "Record a bill to track money you owe"}
          </p>
        </div>

        <button
          onClick={() => navigate("/admin/accounts/purchases/bills")}
          className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors shrink-0"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>

      {detailLoading && isEdit && !existingBill ? (
        <Card className="py-16 px-6 flex items-center justify-center">
          <Loader2 size={26} className="animate-spin text-green-500" />
        </Card>
      ) : (
        <form onSubmit={(e) => handleSubmit(e, "Open")} className="space-y-4">
          {/* ---- Error banner ---- */}
          {displayError && (
            <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/60 text-xs md:text-[12.5px] text-red-700 dark:text-red-300">
              <Info size={14} className="mt-0.5 shrink-0" />
              <span className="flex-1">{String(displayError)}</span>
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  dispatch(clearError());
                }}
                aria-label="Dismiss"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {/* ---- Vendor & details ---- */}
          <Card
            title="Vendor & details"
            description="Who the bill is from and its reference numbers"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-6 gap-y-5">
              <div className="lg:col-span-3">
                <Field label="Vendor" required>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <SearchableSelect
                        options={vendorOptions}
                        value={selectedVendorValue}
                        onChange={handleVendorSelect}
                        placeholder="Select a vendor…"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleCreateVendor}
                      title="Create new vendor"
                      aria-label="Create new vendor"
                      className="inline-flex items-center justify-center px-3 py-2 text-xs md:text-sm font-medium text-white bg-green-500 hover:bg-green-600 border border-green-500 rounded-full shadow-sm hover:shadow transition-colors shrink-0"
                    >
                      <UserPlus size={14} />
                    </button>
                  </div>
                </Field>
              </div>

              <Field label="Bill #" required>
                <div className="relative">
                  <input
                    type="text"
                    className={`${inputCls} pr-10`}
                    value={formData.billNumber}
                    onChange={(e) => setField("billNumber", e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setIsNumberSettingsOpen(true)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 hover:text-green-700 transition-colors"
                    title="Configure Bill Number"
                  >
                    <Settings size={16} />
                  </button>
                </div>
              </Field>
              <Field label="Order number">
                <input
                  type="text"
                  className={inputCls}
                  value={formData.orderNumber}
                  onChange={(e) => setField("orderNumber", e.target.value)}
                />
              </Field>
              <Field label="Bill date" required>
                <DateInput
                  value={formData.date}
                  onChange={(val) => setField("date", val)}
                  placeholder="dd/mm/yyyy"
                />
              </Field>
              <Field label="Payment terms">
                <select
                  className={inputCls}
                  value={formData.paymentTerms}
                  onChange={(e) => setField("paymentTerms", e.target.value)}
                >
                  {paymentTermOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Due date">
                <DateInput
                  value={formData.dueDate}
                  onChange={(val) => setField("dueDate", val)}
                  placeholder="dd/mm/yyyy"
                />
              </Field>
              <Field label="Accounts payable">
                <select
                  className={inputCls}
                  value={formData.accountsPayable}
                  onChange={(e) => setField("accountsPayable", e.target.value)}
                >
                  {accountsPayableOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Subject" className="lg:col-span-3">
                <input
                  type="text"
                  className={inputCls}
                  placeholder="Enter a subject within 250 characters"
                  value={formData.subject}
                  onChange={(e) => setField("subject", e.target.value)}
                  maxLength={250}
                />
              </Field>
            </div>
          </Card>

          <Card
            title="Line items"
            description="What is being billed"
            className="!py-0"
          >
            <LineItemsTable
              items={formData.items}
              onChange={(next) => {
                const items = next.map((it) => ({
                  ...it,
                  amount:
                    (Number(it.quantity) || 0) *
                    (Number(it.rate) || 0) *
                    (1 - (Number(it.discount) || 0) / 100),
                }));
                const { subTotal, total } = computeTotals(
                  items,
                  formData.taxType,
                  formData.taxRate,
                  formData.adjustment,
                );
                setFormData((prev) => ({
                  ...prev,
                  items,
                  subTotal,
                  total,
                  balanceDue: total,
                }));
              }}
              itemOptions={itemOptions}
              currencies={currencyOptions}
              accountOptions={accountOptions}
              defaultCurrency={formData.currency || defaultCurrency}
              emptyItem={emptyItem}
              taxLabel="Taxes"
              allowedTaxTypes={[
                "Exempt",
                "Out of Scope",
                "Output Tax",
                "Zero Rated Tax",
              ]}
              taxPrefill={{ "Output Tax": 5 }}
              onAddNewItem={handleCreateItem}
              showAccount
              showCurrency
              showDiscount
              showTaxType
              discountTypes={[{ value: "percentage", label: "%" }]}
              taxPrefill={{ "Output Tax": 5, "Input Tax": 5 }}
              qtyKey="quantity"
              extraColumn={{
                header: "Customer",
                width: "w-36",
                cell: (item, index) => (
                  <SearchableSelect
                    value={item.customer ?? ""}
                    onChange={(val) => {
                      const items = [...formData.items];
                      items[index] = { ...items[index], customer: val };
                      setFormData((prev) => ({ ...prev, items }));
                    }}
                    options={customerOptions}
                    placeholder="Select customer…"
                  />
                ),
              }}
              lineAmountFn={(it) =>
                (Number(it.quantity) || 0) *
                (Number(it.rate) || 0) *
                (1 - (Number(it.discount) || 0) / 100)
              }
              addButtonLabel="Add row"
            />
          </Card>

          {/* ---- Notes & totals ---- */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card title="Notes & attachments">
              <div className="space-y-4">
                <Field label="Notes">
                  <textarea
                    rows={3}
                    className={inputCls}
                    placeholder="Will not be shown in the PDF"
                    value={formData.notes}
                    onChange={(e) => setField("notes", e.target.value)}
                  />
                </Field>
                <Field label="Attachments">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={handleFilesSelected}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 border border-dashed border-gray-300 dark:border-gray-600 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <Upload size={13} /> Upload file
                  </button>
                  <p className="text-[11px] text-gray-500 mt-2">
                    Up to 5 files, 10 MB each.
                  </p>

                  {(existingBill?.attachments?.length > 0 ||
                    newAttachments.length > 0) && (
                    <ul className="mt-2 space-y-1.5">
                      {(existingBill?.attachments || []).map((att, idx) => (
                        <li
                          key={att.id ?? `att-${idx}`}
                          className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-700/40 text-xs text-gray-700 dark:text-gray-200"
                        >
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <Paperclip
                              size={12}
                              className="shrink-0 text-gray-400"
                            />
                            <span className="truncate">
                              {att.name ||
                                att.file_name ||
                                `Attachment ${idx + 1}`}
                            </span>
                          </span>
                          {att.id && (
                            <button
                              type="button"
                              disabled={deletingAttachmentId === att.id}
                              onClick={() =>
                                handleDeleteExistingAttachment(att.id)
                              }
                              className="text-gray-400 hover:text-red-500 p-0.5 disabled:opacity-50"
                              aria-label="Delete attachment"
                            >
                              {deletingAttachmentId === att.id ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <X size={13} />
                              )}
                            </button>
                          )}
                        </li>
                      ))}
                      {newAttachments.map((file, idx) => (
                        <li
                          key={`${file.name}-${idx}`}
                          className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-green-50/70 dark:bg-green-900/20 text-xs text-gray-700 dark:text-gray-200"
                        >
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <Paperclip
                              size={12}
                              className="shrink-0 text-green-600"
                            />
                            <span className="truncate">{file.name}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveNewAttachment(idx)}
                            className="text-gray-400 hover:text-red-500 p-0.5"
                            aria-label="Remove file"
                          >
                            <X size={13} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </Field>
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
              </div>
            </Card>

            <Card title="Summary" className="h-fit">
              <div className="space-y-3 text-xs md:text-[12.5px]">
                <SummaryRow
                  label="Subtotal"
                  value={formData.subTotal.toFixed(2)}
                />

                {/* Line-level tax total */}
                <SummaryRow label="Tax" value={lineTaxTotal.toFixed(2)} />

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {(taxTypes?.length ? taxTypes : ["TDS", "TCS"]).map((t) => (
                      <label
                        key={t}
                        className="inline-flex items-center gap-1 text-[11.5px] text-gray-600 dark:text-gray-300 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="taxType"
                          checked={formData.taxType === t}
                          onChange={() => setField("taxType", t)}
                          className="text-green-500 focus:ring-green-400 border-gray-300"
                        />{" "}
                        {t}
                      </label>
                    ))}
                    <div className="inline-flex items-center gap-1">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={formData.taxRate}
                        onChange={(e) => setField("taxRate", e.target.value)}
                        placeholder="0"
                        className="w-16 text-[11.5px] text-right px-1.5 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 tabular-nums"
                      />
                      <span className="text-[11.5px] text-gray-500">%</span>
                    </div>
                  </div>
                  <span className="font-medium text-gray-700 dark:text-gray-300 tabular-nums">
                    {formData.taxType === "TCS" ? "+" : "-"}
                    {taxAmount.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-600 dark:text-gray-300">
                      Adjustment
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.adjustment}
                      onChange={(e) => setField("adjustment", e.target.value)}
                      className="w-20 px-1.5 py-1 text-[11.5px] text-right bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 tabular-nums"
                      placeholder="0.00"
                    />
                  </div>
                  <span className="font-medium text-gray-700 dark:text-gray-300 tabular-nums">
                    {(Number(formData.adjustment) || 0).toFixed(2)}
                  </span>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-1 flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-gray-800 dark:text-gray-100">
                    Total
                  </span>
                  <span className="text-lg font-bold text-gray-800 dark:text-gray-50 tabular-nums">
                    {formData.currency || defaultCurrency}{" "}
                    {formData.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </Card>
          </div>

          {/* ---- Additional fields note ---- */}
          <p className="text-[11.5px] text-gray-500 px-1">
            Additional fields: manage custom fields for bills under{" "}
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Settings → Purchases → Bills
            </span>
            .
          </p>

          {/* ---- Footer ---- */}
          <div className="sticky bottom-0 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-gradient-to-t from-gray-50 dark:from-gray-900 via-gray-50/95 dark:via-gray-900/95 to-transparent">
            <div className="flex items-center justify-end gap-2 pt-2 flex-wrap">
              <button
                type="button"
                disabled={submitting}
                onClick={() => navigate("/admin/accounts/purchases/bills")}
                className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={(e) => handleSubmit(e, "Draft")}
                className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
              >
                {submitting ? "Saving…" : "Save as draft"}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-50"
              >
                {submitting ? "Saving…" : "Save as open"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Number Settings Modal */}
      <TransactionNumberSettingsModal
        isOpen={isNumberSettingsOpen}
        onClose={() => setIsNumberSettingsOpen(false)}
        title="Configure Bill Number Preferences"
        initialData={numberSettings}
        onSave={(data) => {
          setNumberSettings(data);
          if (data.autoGenerate) {
            const generated = `${data.prefix || ""}${data.nextNumber || ""}`;
            setField("billNumber", generated);
          } else {
            setField("billNumber", "");
          }
        }}
      />
    </div>
  );
};

export default BillForm;
