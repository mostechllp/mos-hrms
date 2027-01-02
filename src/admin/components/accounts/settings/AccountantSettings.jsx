import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ChevronDown,
  ChevronRight,
  FileText,
  Gem,
  Info,
  Lock,
  Plus,
  Receipt,
  Shield,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Select,
} from "./FormPrimitives";

const TABS = [
  { key: "preferences", label: "Preferences" },
  { key: "default-tracking", label: "Default Account Tracking" },
  { key: "journal-approvals", label: "Journal Approvals" },
  { key: "journal-validation", label: "Journal Validation Rules" },
  { key: "coa-validation", label: "Chart of Accounts Validation Rules" },
  { key: "journal-locking", label: "Journal Record Locking" },
  { key: "journal-buttons", label: "Journal Buttons" },
  { key: "journal-fields", label: "Journal Fields" },
  { key: "coa-fields", label: "Chart of Accounts Fields" },
];

const EXPENSE_ACCOUNTS = [
  "Exchange Gain or Loss",
  "Bank Fees and Charges",
  "Other Expenses",
];

const INCOME_ACCOUNTS = [
  "Exchange Gain",
  "Other Income",
  "Interest Income",
];

const DEFAULT_TRACKING_GROUPS = [
  {
    key: "asset",
    label: "Asset",
    icon: Gem,
    iconColor: "text-pink-500",
    rows: [
      {
        key: "accountsReceivable",
        label: "Accounts Receivable",
        options: ["Accounts Receivable", "Trade Receivables"],
      },
      {
        key: "vendorAdvances",
        label: "Vendor Advances",
        options: ["Prepaid Expenses", "Vendor Advances"],
      },
    ],
  },
  {
    key: "liability",
    label: "Liability",
    icon: Shield,
    iconColor: "text-purple-500",
    rows: [
      {
        key: "accountsPayable",
        label: "Accounts Payable",
        options: ["Accounts Payable", "Trade Payables"],
      },
      {
        key: "customerAdvances",
        label: "Customer Advances",
        options: ["Unearned Revenue", "Customer Advances"],
      },
    ],
  },
  {
    key: "income",
    label: "Income",
    icon: Wallet,
    iconColor: "text-rose-500",
    rows: [
      {
        key: "defaultSales",
        label: "Default Sales Account",
        options: ["Sales", "Service Revenue", "Other Income"],
      },
    ],
  },
  {
    key: "expense",
    label: "Expense",
    icon: Receipt,
    iconColor: "text-amber-500",
    rows: [
      {
        key: "defaultPurchases",
        label: "Default Purchases Account",
        options: ["Cost of Goods Sold", "Purchases", "Other Expenses"],
      },
      {
        key: "bankCharges",
        label: "Bank Fees & Charges",
        options: ["Bank Fees and Charges", "Other Expenses"],
      },
    ],
  },
];

const INITIAL_JOURNAL_FIELDS = [
  { id: "jf-1", label: "Journal Date", dataType: "Date", mandatory: false, showInPdf: false, status: "Active", system: true },
  { id: "jf-2", label: "Notes", dataType: "Text Box (Multi-line)", mandatory: false, showInPdf: false, status: "Active", system: true },
  { id: "jf-3", label: "Branch", dataType: "Lookup", mandatory: false, showInPdf: false, status: "Active", system: true },
  { id: "jf-4", label: "Currency", dataType: "Lookup", mandatory: false, showInPdf: false, status: "Active", system: true },
  { id: "jf-5", label: "Journal#", dataType: "Text Box (Single Line)", mandatory: false, showInPdf: true, status: "Active", system: true },
  { id: "jf-6", label: "Reference Number", dataType: "Text Box (Single Line)", mandatory: false, showInPdf: false, status: "Active", system: true },
  { id: "jf-7", label: "Location", dataType: "Lookup", mandatory: false, showInPdf: false, status: "Active", system: true },
];

const DATA_TYPES = [
  "Text Box (Single Line)",
  "Number",
  "Decimal",
  "Date",
  "Dropdown",
  "Checkbox",
];

const AccountantSettings = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("preferences");

  // 1. Preferences state
  const [mandatoryAccountCode, setMandatoryAccountCode] = useState(false);
  const [uniqueAccountCode, setUniqueAccountCode] = useState(false);
  const [exchangeMode, setExchangeMode] = useState("same");
  const [sameExchangeAccount, setSameExchangeAccount] = useState(
    "Exchange Gain or Loss"
  );
  const [gainAccount, setGainAccount] = useState("Exchange Gain");
  const [lossAccount, setLossAccount] = useState("Exchange Gain or Loss");
  const [adjustmentAccount, setAdjustmentAccount] = useState(
    "Exchange Gain or Loss"
  );
  const [allow13thMonth, setAllow13thMonth] = useState(false);
  const [showOciInPnl, setShowOciInPnl] = useState(true);

  // 2. Default Account Tracking
  const [openTrackingGroups, setOpenTrackingGroups] = useState({
    asset: true,
    liability: false,
    income: false,
    expense: false,
  });
  const [trackingAccounts, setTrackingAccounts] = useState({
    accountsReceivable: "Accounts Receivable",
    vendorAdvances: "Prepaid Expenses",
    accountsPayable: "Accounts Payable",
    customerAdvances: "Unearned Revenue",
    defaultSales: "Sales",
    defaultPurchases: "Cost of Goods Sold",
    bankCharges: "Bank Fees and Charges",
  });

  // 3. Journal Approvals
  const [approvalType, setApprovalType] = useState("none");

  // 4 & 5. Validation Rules
  const [validationRules, setValidationRules] = useState({
    "journal-validation": [],
    "coa-validation": [],
  });
  const [validationModal, setValidationModal] = useState(null);

  // 6. Journal Record Locking
  const [lockRules, setLockRules] = useState([]);
  const [lockModal, setLockModal] = useState(null);

  // 7. Journal Buttons
  const [buttonLocation, setButtonLocation] = useState("All");
  const [buttons, setButtons] = useState([]);
  const [buttonModal, setButtonModal] = useState(null);

  // 8 & 9. Fields
  const [journalFieldScope, setJournalFieldScope] = useState("Journal");
  const [customFields, setCustomFields] = useState({
    "journal-fields": INITIAL_JOURNAL_FIELDS,
    "coa-fields": [],
  });
  const [fieldModal, setFieldModal] = useState(null);

  const filteredButtons = useMemo(() => {
    if (buttonLocation === "All") return buttons;
    return buttons.filter((b) => b.location === buttonLocation);
  }, [buttons, buttonLocation]);

  const handleSavePreferences = (e) => {
    e.preventDefault();
    toast.success("Accountant preferences saved.");
  };

  const handleSaveTracking = (e) => {
    e.preventDefault();
    toast.success("Default account tracking saved.");
  };

  const handleSaveApprovals = (e) => {
    e.preventDefault();
    toast.success("Journal approval preferences saved.");
  };

  const handleSaveValidation = (e) => {
    e.preventDefault();
    if (!validationModal.name.trim() || !validationModal.condition.trim()) {
      toast.error("Rule name and condition are required.");
      return;
    }
    setValidationRules((prev) => ({
      ...prev,
      [validationModal.target]: [
        ...(prev[validationModal.target] || []),
        {
          id: `acc-vr-${Date.now()}`,
          name: validationModal.name.trim(),
          field: validationModal.field,
          condition: validationModal.condition.trim(),
          status: "Active",
        },
      ],
    }));
    setValidationModal(null);
    toast.success("Validation rule added.");
  };

  const handleSaveLock = (e) => {
    e.preventDefault();
    if (!lockModal.name.trim()) {
      toast.error("Rule name is required.");
      return;
    }
    setLockRules((prev) => [
      ...prev,
      { id: `jlock-${Date.now()}`, name: lockModal.name.trim() },
    ]);
    setLockModal(null);
    toast.success("Record locking rule added.");
  };

  const handleSaveButton = (e) => {
    e.preventDefault();
    if (!buttonModal.name.trim()) {
      toast.error("Button name is required.");
      return;
    }
    setButtons((prev) => [
      ...prev,
      {
        id: `jbtn-${Date.now()}`,
        name: buttonModal.name.trim(),
        accessPermission: "Admins Only",
        location: buttonModal.location,
      },
    ]);
    setButtonModal(null);
    toast.success("Custom button created.");
  };

  const handleSaveField = (e) => {
    e.preventDefault();
    if (!fieldModal.label.trim()) {
      toast.error("Field name is required.");
      return;
    }
    setCustomFields((prev) => ({
      ...prev,
      [fieldModal.target]: [
        ...(prev[fieldModal.target] || []),
        {
          id: `acc-cf-${Date.now()}`,
          label: fieldModal.label.trim(),
          dataType: fieldModal.dataType,
          mandatory: fieldModal.mandatory,
          showInPdf: false,
          status: "Active",
          system: false,
        },
      ],
    }));
    setFieldModal(null);
    toast.success("Custom field added.");
  };

  const isValidationTab =
    activeTab === "journal-validation" || activeTab === "coa-validation";
  const isFieldTab = activeTab === "journal-fields" || activeTab === "coa-fields";

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 pt-4 pb-2">
        <h1 className="text-base font-semibold text-gray-900">Accountant</h1>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-100 px-6">
        <div className="flex items-center gap-5 overflow-x-auto">
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`whitespace-nowrap border-b-2 py-2.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-green-500 text-green-700"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Preferences */}
      {activeTab === "preferences" && (
        <form
          onSubmit={handleSavePreferences}
          className="p-6 max-w-3xl space-y-6"
        >
          {/* Chart of Accounts */}
          <div className="space-y-2.5 pb-5 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-900">
              Chart of Accounts
            </h2>
            <label className="flex items-center gap-2.5 text-xs text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={mandatoryAccountCode}
                onChange={(e) => setMandatoryAccountCode(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              Make Account Code mandatory for new accounts.
            </label>
            <label className="flex items-center gap-2.5 text-xs text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={uniqueAccountCode}
                onChange={(e) => setUniqueAccountCode(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              Enter a unique Account Code for accounts created.
            </label>
          </div>

          {/* Default Account for Currency Exchange Gain/Loss */}
          <div className="space-y-3 pb-5 border-b border-gray-100">
            <div>
              <h2 className="text-sm font-medium text-gray-900">
                Default Account for Currency Exchange Gain/Loss
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-gray-500">
                Exchange rates affect the value of your base currency during
                conversions. Set a default account to track these gains or
                losses and keep your financial records accurate.
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="radio"
                    name="exchangeMode"
                    checked={exchangeMode === "same"}
                    onChange={() => setExchangeMode("same")}
                    className="mt-0.5 h-3.5 w-3.5 text-green-600 focus:ring-green-500"
                  />
                  <div>
                    <p className="text-xs font-medium text-gray-800">
                      Track gains and losses in the same expense account
                    </p>
                    <p className="text-[11px] text-gray-500">
                      You can track both gains and losses in the same expense
                      account for a consolidated view.
                    </p>
                  </div>
                </label>

                {exchangeMode === "same" && (
                  <div className="mt-2.5 pl-6">
                    <Select
                      value={sameExchangeAccount}
                      onChange={(e) => setSameExchangeAccount(e.target.value)}
                      className="max-w-xs !text-xs"
                    >
                      {EXPENSE_ACCOUNTS.map((acc) => (
                        <option key={acc} value={acc}>
                          {acc}
                        </option>
                      ))}
                    </Select>
                  </div>
                )}
              </div>

              <div>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="radio"
                    name="exchangeMode"
                    checked={exchangeMode === "separate"}
                    onChange={() => setExchangeMode("separate")}
                    className="mt-0.5 h-3.5 w-3.5 text-green-600 focus:ring-green-500"
                  />
                  <div>
                    <p className="text-xs font-medium text-gray-800">
                      Track gains and losses in separate accounts
                    </p>
                    <p className="text-[11px] text-gray-500">
                      You can track gains in an income account and losses in an
                      expense account for better categorization.
                    </p>
                  </div>
                </label>

                {exchangeMode === "separate" && (
                  <div className="mt-2.5 pl-6 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                    <div>
                      <label className="block text-[11px] font-medium text-gray-600 mb-1">
                        Gain Account (Income)
                      </label>
                      <Select
                        value={gainAccount}
                        onChange={(e) => setGainAccount(e.target.value)}
                        className="!text-xs"
                      >
                        {INCOME_ACCOUNTS.map((acc) => (
                          <option key={acc} value={acc}>
                            {acc}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-gray-600 mb-1">
                        Loss Account (Expense)
                      </label>
                      <Select
                        value={lossAccount}
                        onChange={(e) => setLossAccount(e.target.value)}
                        className="!text-xs"
                      >
                        {EXPENSE_ACCOUNTS.map((acc) => (
                          <option key={acc} value={acc}>
                            {acc}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Default Account for Exchange Adjustments in Transactions */}
          <div className="space-y-3 pb-5 border-b border-gray-100">
            <div>
              <h2 className="text-sm font-medium text-gray-900">
                Default Account for Exchange Adjustments in Transactions
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-gray-500">
                When transactions are created in foreign currencies, there may
                be decimal value variations between the debit and credit amounts
                while the journal entries are being posted. These variations are
                recorded as adjustments. Select the default account using which
                these adjustments must be recorded.
              </p>
            </div>
            <Select
              value={adjustmentAccount}
              onChange={(e) => setAdjustmentAccount(e.target.value)}
              className="max-w-xs !text-xs"
            >
              {EXPENSE_ACCOUNTS.map((acc) => (
                <option key={acc} value={acc}>
                  {acc}
                </option>
              ))}
            </Select>
          </div>

          {/* Journals */}
          <div className="space-y-2.5 pb-5 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-900">Journals</h2>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={allow13thMonth}
                onChange={(e) => setAllow13thMonth(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <div>
                <p className="text-xs font-medium text-gray-800">
                  Allow 13th Month Adjustments in manual journals
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-gray-500">
                  Enable this option to create a 13th month adjustment journal
                  entry for the selected fiscal year. Once enabled, you can make
                  end-of-period corrections or balance adjustments to your
                  accounts for accurate financial reporting.
                </p>
              </div>
            </label>
          </div>

          {/* Reports */}
          <div className="space-y-2.5 pb-5 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-900">Reports</h2>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showOciInPnl}
                onChange={(e) => setShowOciInPnl(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <div>
                <p className="text-xs font-medium text-gray-800">
                  Show Other Comprehensive Income section in Profit and Loss
                  report
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  When enabled, the Other Comprehensive Income section will be
                  included in Profit and Loss report.
                </p>
              </div>
            </label>
          </div>

          {/* Recurring Journals */}
          <div className="space-y-1.5 pb-2">
            <h2 className="text-sm font-medium text-gray-900">
              Recurring Journals
            </h2>
            <p className="text-xs text-gray-600">
              You can enable this from the{" "}
              <button
                type="button"
                onClick={() => navigate("../general")}
                className="font-medium text-green-600 hover:text-green-700 hover:underline"
              >
                General
              </button>{" "}
              preferences section.
            </p>
          </div>

          <div>
            <PrimaryButton type="submit">Save</PrimaryButton>
          </div>
        </form>
      )}

      {/* TAB 2: Default Account Tracking */}
      {activeTab === "default-tracking" && (
        <form
          onSubmit={handleSaveTracking}
          className="p-6 max-w-4xl space-y-5"
        >
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Select Default Accounts for Each Account Type
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              The default accounts you select here will automatically be applied
              when you create new transactions.
            </p>
          </div>

          <div className="space-y-3">
            {DEFAULT_TRACKING_GROUPS.map((group) => {
              const IconComp = group.icon;
              const isOpen = !!openTrackingGroups[group.key];
              return (
                <div
                  key={group.key}
                  className="rounded-xl border border-gray-200 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenTrackingGroups((p) => ({
                        ...p,
                        [group.key]: !isOpen,
                      }))
                    }
                    className="flex w-full items-center gap-2.5 bg-gray-50/70 px-4 py-3 text-left text-sm font-medium text-gray-800 hover:bg-gray-50"
                  >
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 text-green-600" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    )}
                    <IconComp className={`h-4 w-4 ${group.iconColor}`} />
                    <span>{group.label}</span>
                  </button>

                  {isOpen && (
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-y border-gray-100 bg-gray-50/40 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                          <th className="px-5 py-2 w-[45%]">Accounts</th>
                          <th className="px-5 py-2 w-[55%]">Mapped Account</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-xs">
                        {group.rows.map((row) => (
                          <tr key={row.key}>
                            <td className="px-5 py-3 font-medium text-gray-700">
                              <span className="inline-flex items-center gap-1.5">
                                {row.label}
                                <Info className="h-3.5 w-3.5 text-gray-400" />
                              </span>
                            </td>
                            <td className="px-5 py-2.5">
                              <Select
                                value={trackingAccounts[row.key]}
                                onChange={(e) =>
                                  setTrackingAccounts((p) => ({
                                    ...p,
                                    [row.key]: e.target.value,
                                  }))
                                }
                                className="max-w-xs !py-1.5 !text-xs"
                              >
                                {row.options.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </Select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-1">
            <PrimaryButton type="submit">Save</PrimaryButton>
          </div>
        </form>
      )}

      {/* TAB 3: Journal Approvals */}
      {activeTab === "journal-approvals" && (
        <form
          onSubmit={handleSaveApprovals}
          className="p-6 max-w-5xl space-y-5"
        >
          <p className="text-xs font-medium text-gray-700">Approval Type</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                value: "none",
                label: "No Approval",
                desc: "Create Journal and perform further actions without approval.",
              },
              {
                value: "simple",
                label: "Simple Approval",
                desc: "Any user with approve permission can approve the Journal.",
              },
              {
                value: "multi",
                label: "Multi-Level Approval",
                desc: "Set many levels of approval. The Journal will be approved only when all the approvers approve.",
              },
              {
                value: "custom",
                label: "Custom Approval",
                desc: "Create a customized approval flow by adding one or more criteria.",
              },
            ].map((opt) => {
              const selected = approvalType === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex flex-col gap-1.5 rounded-xl border p-4 cursor-pointer transition-colors ${
                    selected
                      ? "border-green-400 bg-green-50/40"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="journalApproval"
                      checked={selected}
                      onChange={() => setApprovalType(opt.value)}
                      className="h-3.5 w-3.5 text-green-600 focus:ring-green-500"
                    />
                    <span className="text-xs font-semibold text-gray-900">
                      {opt.label}
                    </span>
                  </div>
                  <p className="pl-5 text-[11px] leading-relaxed text-gray-500">
                    {opt.desc}
                  </p>
                </label>
              );
            })}
          </div>
          <div className="border-t border-gray-100 pt-4">
            <PrimaryButton type="submit">Save</PrimaryButton>
          </div>
        </form>
      )}

      {/* TABS 4 & 5: Validation Rules */}
      {isValidationTab && (
        <div>
          <div className="flex items-center justify-end border-b border-gray-100 px-6 py-3">
            <PrimaryButton
              type="button"
              onClick={() =>
                setValidationModal({
                  target: activeTab,
                  name: "",
                  field:
                    activeTab === "journal-validation"
                      ? "Reference Number"
                      : "Account Code",
                  condition: "",
                })
              }
              className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              New Validation Rule
            </PrimaryButton>
          </div>
          <div className="overflow-x-auto min-h-[340px]">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-6 py-2.5">Rule Name</th>
                  <th className="px-4 py-2.5">Field</th>
                  <th className="px-4 py-2.5">Condition</th>
                  <th className="px-4 py-2.5">Status</th>
                  {(validationRules[activeTab] || []).length > 0 && (
                    <th className="px-6 py-2.5 text-right">Actions</th>
                  )}
                </tr>
              </thead>
              {(validationRules[activeTab] || []).length > 0 ? (
                <tbody className="divide-y divide-gray-100 text-sm">
                  {(validationRules[activeTab] || []).map((vr) => (
                    <tr key={vr.id} className="hover:bg-gray-50/70">
                      <td className="px-6 py-3 font-medium text-green-600">
                        {vr.name}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {vr.field}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {vr.condition}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                          {vr.status}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setValidationRules((p) => ({
                              ...p,
                              [activeTab]: p[activeTab].filter(
                                (x) => x.id !== vr.id
                              ),
                            }))
                          }
                          className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              ) : (
                <tbody>
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-24 text-center text-xs text-gray-500"
                    >
                      There are no validation rules configured.
                    </td>
                  </tr>
                </tbody>
              )}
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: Journal Record Locking */}
      {activeTab === "journal-locking" && (
        <div className="p-6 min-h-[360px]">
          {lockRules.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center max-w-lg mx-auto">
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 border border-gray-100">
                <FileText className="h-8 w-8 text-gray-300" />
                <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-green-100 text-green-600">
                  <Lock className="h-3.5 w-3.5" />
                </span>
              </div>
              <h2 className="mt-4 text-base font-semibold text-gray-900">
                Journal Record Locking
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-gray-500">
                Control updates to posted journal entries after they are locked
                to protect accounting integrity.
              </p>
              <PrimaryButton
                type="button"
                onClick={() => setLockModal({ name: "" })}
                className="mt-5 !px-4 !py-2 !text-xs inline-flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                New
              </PrimaryButton>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-end">
                <PrimaryButton
                  type="button"
                  onClick={() => setLockModal({ name: "" })}
                  className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New
                </PrimaryButton>
              </div>
              <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 overflow-hidden">
                {lockRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between px-5 py-3 text-sm"
                  >
                    <span className="font-medium text-gray-800">
                      {rule.name}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLockRules((p) => p.filter((x) => x.id !== rule.id))
                      }
                      className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 7: Journal Buttons */}
      {activeTab === "journal-buttons" && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-3">
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600">
              <span className="text-gray-400">Location :</span>
              <select
                value={buttonLocation}
                onChange={(e) => setButtonLocation(e.target.value)}
                className="bg-transparent font-medium text-gray-800 outline-none cursor-pointer"
              >
                <option value="All">All</option>
                <option value="Details Page">Details Page</option>
                <option value="List View">List View</option>
              </select>
            </div>
            <PrimaryButton
              type="button"
              onClick={() =>
                setButtonModal({ name: "", location: "Details Page" })
              }
              className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              New Button
            </PrimaryButton>
          </div>
          <div className="overflow-x-auto min-h-[340px]">
            <table className="w-full min-w-[600px] text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-6 py-2.5">Button Name</th>
                  <th className="px-4 py-2.5">Access Permission</th>
                  <th className="px-4 py-2.5">Location</th>
                  {filteredButtons.length > 0 && (
                    <th className="px-6 py-2.5 text-right">Actions</th>
                  )}
                </tr>
              </thead>
              {filteredButtons.length > 0 ? (
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredButtons.map((b) => (
                    <tr key={b.id} className="hover:bg-gray-50/70">
                      <td className="px-6 py-3 font-medium text-green-600">
                        {b.name}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {b.accessPermission}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {b.location}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setButtons((p) => p.filter((x) => x.id !== b.id))
                          }
                          className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              ) : (
                <tbody>
                  <tr>
                    <td
                      colSpan={3}
                      className="px-6 py-24 text-center text-xs text-gray-500"
                    >
                      Create buttons which perform actions set by you.
                    </td>
                  </tr>
                </tbody>
              )}
            </table>
          </div>
        </div>
      )}

      {/* TABS 8 & 9: Fields */}
      {isFieldTab && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-3">
            {activeTab === "journal-fields" ? (
              <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600">
                <span className="text-gray-400">Show Fields For:</span>
                <select
                  value={journalFieldScope}
                  onChange={(e) => setJournalFieldScope(e.target.value)}
                  className="bg-transparent font-medium text-gray-800 outline-none cursor-pointer"
                >
                  <option value="Journal">Journal</option>
                  <option value="Recurring Journal">Recurring Journal</option>
                </select>
              </div>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-green-600">
                Custom Fields Usage:{" "}
                {(customFields[activeTab] || []).filter((f) => !f.system).length}
                /135
              </span>
              <PrimaryButton
                type="button"
                onClick={() =>
                  setFieldModal({
                    target: activeTab,
                    label: "",
                    dataType: DATA_TYPES[0],
                    mandatory: false,
                  })
                }
                className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                New Field
              </PrimaryButton>
            </div>
          </div>
          <div className="overflow-x-auto min-h-[340px]">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-6 py-2.5 w-[24%]">Field Name</th>
                  <th className="px-4 py-2.5 w-[24%]">Data Type</th>
                  <th className="px-4 py-2.5 w-[16%]">Mandatory</th>
                  <th className="px-4 py-2.5 w-[18%]">Show in All PDFs</th>
                  <th className="px-4 py-2.5 w-[10%]">Status</th>
                  {(customFields[activeTab] || []).some((f) => !f.system) && (
                    <th className="px-6 py-2.5 w-[8%] text-right">Actions</th>
                  )}
                </tr>
              </thead>
              {(customFields[activeTab] || []).length > 0 ? (
                <tbody className="divide-y divide-gray-100 text-sm">
                  {(customFields[activeTab] || []).map((f) => (
                    <tr key={f.id} className="hover:bg-gray-50/70">
                      <td className="px-6 py-3 font-medium text-green-600">
                        {f.label}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {f.dataType}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {f.mandatory ? "Yes" : "No"}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {f.showInPdf ? "Yes" : "No"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                          {f.status}
                        </span>
                      </td>
                      {(customFields[activeTab] || []).some(
                        (item) => !item.system
                      ) && (
                        <td className="px-6 py-3 text-right">
                          {!f.system && (
                            <button
                              type="button"
                              onClick={() =>
                                setCustomFields((p) => ({
                                  ...p,
                                  [activeTab]: p[activeTab].filter(
                                    (x) => x.id !== f.id
                                  ),
                                }))
                              }
                              className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              ) : (
                <tbody>
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-24 text-center text-xs text-gray-500"
                    >
                      There are no custom fields configured.
                    </td>
                  </tr>
                </tbody>
              )}
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      {validationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                New Validation Rule
              </h3>
              <button
                type="button"
                onClick={() => setValidationModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveValidation} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Rule Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={validationModal.name}
                  onChange={(e) =>
                    setValidationModal((p) => ({ ...p, name: e.target.value }))
                  }
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Condition <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={validationModal.condition}
                  onChange={(e) =>
                    setValidationModal((p) => ({
                      ...p,
                      condition: e.target.value,
                    }))
                  }
                  placeholder="e.g. Must not be empty"
                />
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setValidationModal(null)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Save</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {lockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                New Record Locking Rule
              </h3>
              <button
                type="button"
                onClick={() => setLockModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveLock} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Rule Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={lockModal.name}
                  onChange={(e) => setLockModal({ name: e.target.value })}
                  autoFocus
                />
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton type="button" onClick={() => setLockModal(null)}>
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Save</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {buttonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                New Custom Button
              </h3>
              <button
                type="button"
                onClick={() => setButtonModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveButton} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Button Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={buttonModal.name}
                  onChange={(e) =>
                    setButtonModal((p) => ({ ...p, name: e.target.value }))
                  }
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Location
                </label>
                <Select
                  value={buttonModal.location}
                  onChange={(e) =>
                    setButtonModal((p) => ({ ...p, location: e.target.value }))
                  }
                >
                  <option value="Details Page">Details Page</option>
                  <option value="List View">List View</option>
                </Select>
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setButtonModal(null)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Save</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {fieldModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">New Field</h3>
              <button
                type="button"
                onClick={() => setFieldModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveField} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Field Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={fieldModal.label}
                  onChange={(e) =>
                    setFieldModal((p) => ({ ...p, label: e.target.value }))
                  }
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Data Type
                </label>
                <Select
                  value={fieldModal.dataType}
                  onChange={(e) =>
                    setFieldModal((p) => ({ ...p, dataType: e.target.value }))
                  }
                >
                  {DATA_TYPES.map((dt) => (
                    <option key={dt} value={dt}>
                      {dt}
                    </option>
                  ))}
                </Select>
              </div>
              <label className="flex items-center gap-2 text-xs text-gray-700">
                <input
                  type="checkbox"
                  checked={fieldModal.mandatory}
                  onChange={(e) =>
                    setFieldModal((p) => ({
                      ...p,
                      mandatory: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                Is Mandatory
              </label>
              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setFieldModal(null)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Save</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountantSettings;
