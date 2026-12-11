// src/admin/components/accounts/budget/BudgetForm.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  createBudget,
  updateBudget,
  fetchBudgetById,
  fetchBudgetFormOptions,
  clearBudgetErrors,
} from "../../../store/slices/accounts/budgetsSlice";
import {
  X,
  Plus,
  Minus,
  ChevronRight,
  Sparkles,
  AlertCircle,
  Loader2,
} from "lucide-react";
import SearchableSelect from "../../../../components/common/SearchableSelect";

const inputCls =
  "w-full px-3 py-2 text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-400 transition";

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
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
    )}
    <div className="px-5 sm:px-6 py-5">{children}</div>
  </section>
);

const AccountChipPicker = ({ label, accounts, selectedIds, onAdd, onRemove, loading }) => {
  const selectedAccounts = useMemo(
    () => accounts.filter((a) => selectedIds.includes(Number(a.id))),
    [accounts, selectedIds]
  );

  const availableOptions = useMemo(
    () =>
      accounts
        .filter((a) => !selectedIds.includes(Number(a.id)))
        .map((a) => ({
          value: String(a.id),
          label: a.code ? `${a.code} — ${a.name}` : a.name,
        })),
    [accounts, selectedIds]
  );

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-medium text-gray-600 dark:text-gray-300">{label}</label>

      {selectedAccounts.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedAccounts.map((acc) => (
            <span
              key={acc.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800/60"
            >
              <span>{acc.name}</span>
              <button
                type="button"
                onClick={() => onRemove(acc.id)}
                className="text-green-600 dark:text-green-400 hover:text-red-500 transition-colors"
                aria-label={`Remove ${acc.name}`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}

      <SearchableSelect
        value=""
        onChange={(val) => {
          if (val) onAdd(Number(val));
        }}
        loading={loading}
        clearable={false}
        placeholder="+ Add accounts"
        searchPlaceholder={`Search ${label.toLowerCase()}…`}
        emptyMessage="No more accounts available"
        options={availableOptions}
      />
    </div>
  );
};

const classifyAccountBucket = (groupCategory = "", account = {}) => {
  const text = `${groupCategory} ${account.category || ""} ${account.type || ""}`.toLowerCase();
  if (text.includes("income") || text.includes("revenue")) return "income";
  if (text.includes("expense") || text.includes("cost of goods") || text.includes("cogs")) {
    return "expense";
  }
  if (
    text.includes("asset") ||
    text.includes("cash") ||
    text.includes("bank") ||
    text.includes("receivable") ||
    text.includes("stock") ||
    text.includes("inventory")
  ) {
    return "asset";
  }
  if (text.includes("liability") || text.includes("payable") || text.includes("credit card")) {
    return "liability";
  }
  if (text.includes("equity") || text.includes("capital")) return "equity";
  return null;
};

/* ---------- page ---------- */

const BudgetForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    formOptions,
    selectedBudget,
    loadingOptions,
    loadingDetail,
    submitting,
    error,
  } = useSelector((state) => state.budgets);

  const [validationError, setValidationError] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    fiscalYear: "",
    period: "Monthly",
    includeBalanceSheet: false,
    accountIds: [],
  });

  useEffect(() => {
    dispatch(clearBudgetErrors());
    dispatch(fetchBudgetFormOptions());
    if (isEdit && id) {
      dispatch(fetchBudgetById(id));
    }
  }, [dispatch, isEdit, id]);

  useEffect(() => {
    if (!isEdit && formOptions.fiscalYears?.length && !formData.fiscalYear) {
      const first = formOptions.fiscalYears[0];
      const val = typeof first === "string" ? first : first?.value || "";
      if (val) setFormData((prev) => ({ ...prev, fiscalYear: val }));
    }
  }, [isEdit, formOptions.fiscalYears, formData.fiscalYear]);

  useEffect(() => {
    if (isEdit && selectedBudget && String(selectedBudget.id) === String(id)) {
      setFormData({
        name: selectedBudget.name || "",
        fiscalYear: selectedBudget.fiscalYear || "",
        period: selectedBudget.period || "Monthly",
        includeBalanceSheet: Boolean(selectedBudget.includeBalanceSheet),
        accountIds: selectedBudget.accountIds || [],
      });
    }
  }, [isEdit, id, selectedBudget]);

  const setField = (key, value) => setFormData((prev) => ({ ...prev, [key]: value }));

  // Group & deduplicate accounts into Income, Expense, Asset, Liability, Equity
  const buckets = useMemo(() => {
    const result = {
      income: [],
      expense: [],
      asset: [],
      liability: [],
      equity: [],
    };
    const seenIds = new Set();
    const seenNames = new Set();

    (formOptions.groupedAccounts || []).forEach((group) => {
      const cat = String(group.category || "").toLowerCase();
      if (cat === "all") return; // skip duplicate "all" bucket
      (group.accounts || []).forEach((acc) => {
        const numId = Number(acc.id);
        const nameKey = `${(acc.code || "").trim().toLowerCase()}::${(acc.name || "").trim().toLowerCase()}`;
        if (!numId || seenIds.has(numId) || seenNames.has(nameKey)) return;
        const bucket = classifyAccountBucket(group.category, acc);
        if (bucket && result[bucket]) {
          seenIds.add(numId);
          seenNames.add(nameKey);
          result[bucket].push(acc);
        }
      });
    });

    return result;
  }, [formOptions.groupedAccounts]);

  const addAccount = (accountId) => {
    const numId = Number(accountId);
    setFormData((prev) =>
      prev.accountIds.includes(numId)
        ? prev
        : { ...prev, accountIds: [...prev.accountIds, numId] }
    );
  };

  const removeAccount = (accountId) => {
    const numId = Number(accountId);
    setFormData((prev) => ({
      ...prev,
      accountIds: prev.accountIds.filter((x) => x !== numId),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError(null);
    if (!formData.name.trim()) {
      setValidationError("Budget name is required.");
      return;
    }
    if (!formData.fiscalYear) {
      setValidationError("Fiscal year is required.");
      return;
    }

    const payload = {
      ...formData,
      incomeAccounts: buckets.income
        .map((a) => Number(a.id))
        .filter((aid) => formData.accountIds.includes(aid)),
      expenseAccounts: buckets.expense
        .map((a) => Number(a.id))
        .filter((aid) => formData.accountIds.includes(aid)),
      assetAccounts: buckets.asset
        .map((a) => Number(a.id))
        .filter((aid) => formData.accountIds.includes(aid)),
      liabilityAccounts: buckets.liability
        .map((a) => Number(a.id))
        .filter((aid) => formData.accountIds.includes(aid)),
      equityAccounts: buckets.equity
        .map((a) => Number(a.id))
        .filter((aid) => formData.accountIds.includes(aid)),
    };

    try {
      let saved;
      if (isEdit) {
        saved = await dispatch(updateBudget({ id, formData: payload })).unwrap();
      } else {
        saved = await dispatch(createBudget(payload)).unwrap();
      }
      if (saved?.id) {
        navigate(`/admin/accounts/accountant/budgets/${saved.id}`);
      } else {
        navigate("/admin/accounts/accountant/budgets");
      }
    } catch (err) {
      setValidationError(
        typeof err === "string" ? err : err?.message || "Failed to save budget."
      );
    }
  };

  const fiscalYears = (
    formOptions.fiscalYears?.length > 0
      ? formOptions.fiscalYears
      : ["Apr 2026 - Mar 2027", "Apr 2025 - Mar 2026"]
  ).map((fy) => (typeof fy === "string" ? { value: fy, label: fy } : fy));

  const periods = (
    formOptions.periods?.length > 0
      ? formOptions.periods
      : ["Monthly", "Quarterly", "Half-Yearly", "Yearly"]
  ).map((p) => (typeof p === "string" ? { value: p, label: p } : p));

  return (
    <div className="w-full overflow-x-hidden pb-24">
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
              to="/admin/accounts/accountant/budgets"
              className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              Budgets
            </Link>
            <ChevronRight size={11} className="text-gray-400" />
            <span className="text-gray-700 dark:text-gray-300 font-medium">
              {isEdit ? "Edit" : "New"}
            </span>
          </nav>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            {isEdit ? "Edit budget" : "New budget"}
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            Define the fiscal year and period, then pick the accounts to track
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin/accounts/accountant/budgets")}
          className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors shrink-0"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>

      {/* ---- Info banner ---- */}
      <div className="mb-4 flex items-start gap-2.5 px-4 py-2.5 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200/80 dark:border-green-800/60 text-xs md:text-[12.5px] text-gray-700 dark:text-gray-300">
        <Sparkles size={14} className="text-green-600 dark:text-green-400 mt-0.5 shrink-0" />
        <p className="leading-relaxed">
          Budgets help you forecast income and expenses, and auto-fill amounts across
          periods.
        </p>
      </div>

      {(validationError || error) && (
        <div className="mb-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs md:text-sm text-red-700 dark:text-red-300">
          <AlertCircle size={15} className="shrink-0" />
          <span>{validationError || (typeof error === "string" ? error : "Error saving budget.")}</span>
        </div>
      )}

      {isEdit && loadingDetail ? (
        <Card>
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-gray-500">
            <Loader2 size={16} className="animate-spin" /> Loading budget…
          </div>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Budget details */}
          <Card
            title="Budget details"
            description="Name, fiscal year, and reporting frequency"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
              <Field label="Name" required className="md:col-span-2">
                <input
                  type="text"
                  className={`${inputCls} max-w-md`}
                  value={formData.name}
                  onChange={(e) => setField("name", e.target.value)}
                  required
                  autoFocus
                />
              </Field>

              <Field label="Fiscal year" required>
                <SearchableSelect
                  value={formData.fiscalYear}
                  onChange={(val) => setField("fiscalYear", val)}
                  clearable={false}
                  options={fiscalYears}
                />
              </Field>

              <Field label="Budget period" required>
                <SearchableSelect
                  value={formData.period}
                  onChange={(val) => setField("period", val)}
                  clearable={false}
                  options={periods}
                />
              </Field>
            </div>
          </Card>

          {/* Income & Expense accounts */}
          <Card
            title="Income and expense accounts"
            description="Select the accounts to forecast in this budget"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
              <AccountChipPicker
                label="Income accounts"
                accounts={buckets.income}
                selectedIds={formData.accountIds}
                onAdd={addAccount}
                onRemove={removeAccount}
                loading={loadingOptions}
              />

              <AccountChipPicker
                label="Expense accounts"
                accounts={buckets.expense}
                selectedIds={formData.accountIds}
                onAdd={addAccount}
                onRemove={removeAccount}
                loading={loadingOptions}
              />
            </div>

            <div className="mt-5 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={() =>
                  setField("includeBalanceSheet", !formData.includeBalanceSheet)
                }
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs md:text-[12.5px] font-medium text-gray-700 dark:text-gray-200 rounded-full hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
              >
                <span className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center">
                  {formData.includeBalanceSheet ? <Minus size={11} /> : <Plus size={11} />}
                </span>
                {formData.includeBalanceSheet
                  ? "Hide asset, liability, and equity accounts"
                  : "Include asset, liability, and equity accounts"}
              </button>

              {formData.includeBalanceSheet && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-5 gap-y-4 mt-4">
                  <AccountChipPicker
                    label="Asset accounts"
                    accounts={buckets.asset}
                    selectedIds={formData.accountIds}
                    onAdd={addAccount}
                    onRemove={removeAccount}
                    loading={loadingOptions}
                  />
                  <AccountChipPicker
                    label="Liability accounts"
                    accounts={buckets.liability}
                    selectedIds={formData.accountIds}
                    onAdd={addAccount}
                    onRemove={removeAccount}
                    loading={loadingOptions}
                  />
                  <AccountChipPicker
                    label="Equity accounts"
                    accounts={buckets.equity}
                    selectedIds={formData.accountIds}
                    onAdd={addAccount}
                    onRemove={removeAccount}
                    loading={loadingOptions}
                  />
                </div>
              )}
            </div>
          </Card>

          {/* Footer actions */}
          <div className="sticky bottom-0 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-gradient-to-t from-gray-50 dark:from-gray-900 via-gray-50/95 dark:via-gray-900/95 to-transparent">
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => navigate("/admin/accounts/accountant/budgets")}
                className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting
                  ? "Saving…"
                  : isEdit
                    ? "Save changes"
                    : "Create budget"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

export default BudgetForm;
