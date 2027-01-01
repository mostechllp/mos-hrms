import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Code2,
  GripVertical,
  History,
  Mail,
  Pencil,
  Plus,
  Power,
  Settings,
  Trash2,
  Webhook,
  Wrench,
  X,
} from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Select,
  Toggle,
} from "./FormPrimitives";

const MODULE_OPTIONS = [
  "Quotes",
  "Sales Orders",
  "Invoices",
  "Credit Notes",
  "Bills",
  "Expenses",
  "Purchase Orders",
  "Customers",
  "Vendors",
];

const TRIGGER_OPTIONS = [
  "On Create",
  "On Edit",
  "On Create or Edit",
  "On Delete",
];

const ACTION_OPTIONS = [
  "Email Alert",
  "Webhook",
  "Field Update",
  "Custom Function",
];

const EXAMPLE_RULES = [
  {
    name: "High-Value Invoice Alert",
    module: "Invoices",
    description: "Notify finance manager when an invoice exceeds 10,000.",
    trigger: "On Create",
    action: "Email Alert",
  },
  {
    name: "New Vendor Onboarding Webhook",
    module: "Vendors",
    description: "Sync newly created vendor records to external ERP.",
    trigger: "On Create",
    action: "Webhook",
  },
  {
    name: "Auto-Tag Approved Quotes",
    module: "Quotes",
    description: "Update status tag when a quote is modified.",
    trigger: "On Edit",
    action: "Field Update",
  },
];

const createEmptyRule = () => ({
  mode: "create",
  id: null,
  name: "",
  module: "Invoices",
  description: "",
  trigger: "On Create",
  action: "Email Alert",
});

const WorkflowRules = () => {
  const [rules, setRules] = useState([]);
  const [moduleFilter, setModuleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modals
  const [ruleModal, setRuleModal] = useState(null);
  const [showExamplesModal, setShowExamplesModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderDraft, setOrderDraft] = useState([]);

  // Usage limit notification modal
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [limitNotifyEnabled, setLimitNotifyEnabled] = useState(true);
  const [limitThreshold, setLimitThreshold] = useState("80");
  const [limitEmail, setLimitEmail] = useState("accounts@mostech.ae");

  const filteredRules = useMemo(() => {
    return rules.filter((r) => {
      const modMatch = moduleFilter === "all" || r.module === moduleFilter;
      const statusMatch = statusFilter === "all" || r.status === statusFilter;
      return modMatch && statusMatch;
    });
  }, [rules, moduleFilter, statusFilter]);

  const usageCounts = useMemo(() => {
    const active = rules.filter((r) => r.status === "active");
    return {
      functions: active.filter((r) => r.action === "Custom Function").length,
      webhooks: active.filter((r) => r.action === "Webhook").length,
      emailAlerts: active.filter((r) => r.action === "Email Alert").length,
    };
  }, [rules]);

  const handleSaveRule = (e) => {
    e.preventDefault();
    const trimmedName = ruleModal.name.trim();
    if (!trimmedName) {
      toast.error("Workflow rule name is required.");
      return;
    }

    if (ruleModal.mode === "create") {
      const newRule = {
        id: `wf-${Date.now()}`,
        name: trimmedName,
        module: ruleModal.module,
        description: ruleModal.description.trim(),
        trigger: ruleModal.trigger,
        action: ruleModal.action,
        status: "active",
      };
      setRules((prev) => [...prev, newRule]);
      toast.success(`Workflow rule "${trimmedName}" created.`);
    } else {
      setRules((prev) =>
        prev.map((r) =>
          r.id === ruleModal.id
            ? {
                ...r,
                name: trimmedName,
                module: ruleModal.module,
                description: ruleModal.description.trim(),
                trigger: ruleModal.trigger,
                action: ruleModal.action,
              }
            : r
        )
      );
      toast.success(`Workflow rule "${trimmedName}" updated.`);
    }
    setRuleModal(null);
  };

  const handleToggleStatus = (rule) => {
    const nextStatus = rule.status === "active" ? "inactive" : "active";
    setRules((prev) =>
      prev.map((r) => (r.id === rule.id ? { ...r, status: nextStatus } : r))
    );
    toast.success(`"${rule.name}" marked as ${nextStatus}.`);
  };

  const handleDeleteRule = (rule) => {
    setRules((prev) => prev.filter((r) => r.id !== rule.id));
    toast.success(`"${rule.name}" deleted.`);
  };

  const handleUseExample = (ex) => {
    setShowExamplesModal(false);
    setRuleModal({
      mode: "create",
      id: null,
      name: ex.name,
      module: ex.module,
      description: ex.description,
      trigger: ex.trigger,
      action: ex.action,
    });
  };

  const openOrderModal = () => {
    if (rules.length < 2) {
      toast("Create at least two workflow rules to change execution order.");
      return;
    }
    setOrderDraft([...rules]);
    setShowOrderModal(true);
  };

  const moveOrderItem = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= orderDraft.length) return;
    const copy = [...orderDraft];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setOrderDraft(copy);
  };

  const handleSaveOrder = () => {
    setRules(orderDraft);
    setShowOrderModal(false);
    toast.success("Execution order updated.");
  };

  const handleSaveLimitNotification = (e) => {
    e.preventDefault();
    setShowLimitModal(false);
    toast.success("Usage limit notification preferences saved.");
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Top Info Banner */}
      <div className="flex flex-wrap items-center gap-4 border-b border-green-100 bg-green-50/60 px-6 py-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-green-200 text-green-600 shadow-xs">
          <Wrench className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900">
            Looking to streamline your business operations?
          </p>
          <p className="mt-0.5 text-xs text-gray-600">
            Try out workflow examples and discover how automation rules can be
            tailored to meet your unique business needs.{" "}
            <button
              type="button"
              onClick={() => setShowExamplesModal(true)}
              className="inline-flex items-center font-medium text-green-600 hover:text-green-700 hover:underline"
            >
              View Examples
              <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
            </button>
          </p>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <h1 className="text-base font-semibold text-gray-900">
          Workflow Rules
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            title="Execution Logs"
            onClick={() => setShowLogsModal(true)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors"
          >
            <History className="h-4 w-4" />
          </button>
          <PrimaryButton
            type="button"
            onClick={() => setRuleModal(createEmptyRule())}
            className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            New Workflow Rule
          </PrimaryButton>
        </div>
      </div>

      {/* Usage Stats Card */}
      <div className="px-6 pb-4">
        <div className="rounded-xl border border-gray-200 bg-gray-50/40 px-5 py-4">
          <p className="text-xs font-medium text-gray-500">
            Usage Stats{" "}
            <span className="font-normal text-gray-400">(per day)</span>
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-8">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500">
                  <Code2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Functions</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {usageCounts.functions} / 1000
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500">
                  <Webhook className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Webhooks</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {usageCounts.webhooks} / 1000
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Email Alerts</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {usageCounts.emailAlerts} / 500
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowLimitModal(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600 hover:text-green-700 hover:underline"
            >
              <Settings className="h-3.5 w-3.5" />
              Configure Usage Limit Notification
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Execution Order Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-6 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600">
            <span className="text-gray-400">Module :</span>
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              aria-label="Filter by module"
              className="bg-transparent font-medium text-gray-800 outline-none cursor-pointer"
            >
              <option value="all">All</option>
              {MODULE_OPTIONS.map((mod) => (
                <option key={mod} value={mod}>
                  {mod}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600">
            <span className="text-gray-400">Status :</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="bg-transparent font-medium text-gray-800 outline-none cursor-pointer"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <GhostButton
          type="button"
          onClick={openOrderModal}
          className="!px-3 !py-1.5 !text-xs inline-flex items-center gap-1.5"
        >
          <GripVertical className="h-3.5 w-3.5 text-gray-400" />
          Change Execution Order
        </GhostButton>
      </div>

      {/* Rules Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left border-collapse">
          <thead>
            <tr className="border-y border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
              <th className="px-6 py-2.5 w-[24%]">Name</th>
              <th className="px-4 py-2.5 w-[16%]">Module</th>
              <th className="px-4 py-2.5 w-[36%]">Description</th>
              <th className="px-4 py-2.5 w-[12%]">Status</th>
              {filteredRules.length > 0 && (
                <th className="px-6 py-2.5 w-[12%] text-right">Actions</th>
              )}
            </tr>
          </thead>

          {filteredRules.length > 0 ? (
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredRules.map((rule) => (
                <tr
                  key={rule.id}
                  className="hover:bg-gray-50/70 transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        setRuleModal({ mode: "edit", ...rule })
                      }
                      className="font-medium text-green-600 hover:text-green-700 hover:underline text-left"
                    >
                      {rule.name}
                    </button>
                    <p className="mt-0.5 text-[11px] text-gray-400">
                      {rule.trigger} • {rule.action}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-gray-700">
                    {rule.module}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-gray-600">
                    {rule.description || "—"}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${
                        rule.status === "active"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {rule.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        title="Edit Rule"
                        onClick={() =>
                          setRuleModal({ mode: "edit", ...rule })
                        }
                        className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title={
                          rule.status === "active"
                            ? "Mark Inactive"
                            : "Mark Active"
                        }
                        onClick={() => handleToggleStatus(rule)}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-green-50 hover:text-green-600"
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete Rule"
                        onClick={() => handleDeleteRule(rule)}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          ) : (
            <tbody>
              <tr>
                <td colSpan={4} className="px-6 py-16 text-center text-xs text-gray-500">
                  No workflow rules found. Click{" "}
                  <button
                    type="button"
                    onClick={() => setRuleModal(createEmptyRule())}
                    className="font-medium text-green-600 hover:underline"
                  >
                    + New Workflow Rule
                  </button>{" "}
                  to create one.
                </td>
              </tr>
            </tbody>
          )}
        </table>
      </div>

      {/* New / Edit Workflow Rule Modal */}
      {ruleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="text-sm font-semibold text-gray-900">
                {ruleModal.mode === "create"
                  ? "New Workflow Rule"
                  : `Edit ${ruleModal.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setRuleModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveRule} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Workflow Rule Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={ruleModal.name}
                  onChange={(e) =>
                    setRuleModal((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g. Send alert on high-value invoice"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Module
                  </label>
                  <Select
                    value={ruleModal.module}
                    onChange={(e) =>
                      setRuleModal((prev) => ({
                        ...prev,
                        module: e.target.value,
                      }))
                    }
                  >
                    {MODULE_OPTIONS.map((mod) => (
                      <option key={mod} value={mod}>
                        {mod}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Execute When
                  </label>
                  <Select
                    value={ruleModal.trigger}
                    onChange={(e) =>
                      setRuleModal((prev) => ({
                        ...prev,
                        trigger: e.target.value,
                      }))
                    }
                  >
                    {TRIGGER_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Immediate Action
                </label>
                <Select
                  value={ruleModal.action}
                  onChange={(e) =>
                    setRuleModal((prev) => ({
                      ...prev,
                      action: e.target.value,
                    }))
                  }
                >
                  {ACTION_OPTIONS.map((act) => (
                    <option key={act} value={act}>
                      {act}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={ruleModal.description}
                  onChange={(e) =>
                    setRuleModal((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Describe what this workflow rule automates..."
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton type="button" onClick={() => setRuleModal(null)}>
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">
                  {ruleModal.mode === "create" ? "Save Rule" : "Update Rule"}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Workflow Examples Modal */}
      {showExamplesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Workflow Rule Examples
              </h3>
              <button
                type="button"
                onClick={() => setShowExamplesModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              {EXAMPLE_RULES.map((ex) => (
                <div
                  key={ex.name}
                  className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 p-4 hover:border-green-200 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {ex.name}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {ex.description}
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium text-green-700">
                      {ex.module} • {ex.trigger} → {ex.action}
                    </p>
                  </div>
                  <GhostButton
                    type="button"
                    onClick={() => handleUseExample(ex)}
                    className="!px-3 !py-1.5 !text-xs shrink-0"
                  >
                    Use
                  </GhostButton>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Configure Usage Limit Notification Modal */}
      {showLimitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Configure Usage Limit Notification
              </h3>
              <button
                type="button"
                onClick={() => setShowLimitModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={handleSaveLimitNotification}
              className="p-5 space-y-4"
            >
              <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
                <span className="text-xs font-medium text-gray-800">
                  Notify when daily usage approaches limit
                </span>
                <Toggle
                  checked={limitNotifyEnabled}
                  onChange={setLimitNotifyEnabled}
                />
              </div>

              {limitNotifyEnabled && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">
                      Alert Threshold (%)
                    </label>
                    <Select
                      value={limitThreshold}
                      onChange={(e) => setLimitThreshold(e.target.value)}
                    >
                      <option value="75">75% of daily limit</option>
                      <option value="80">80% of daily limit</option>
                      <option value="90">90% of daily limit</option>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">
                      Notification Email
                    </label>
                    <Input
                      type="email"
                      value={limitEmail}
                      onChange={(e) => setLimitEmail(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setShowLimitModal(false)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Save</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Execution Order Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Change Execution Order
              </h3>
              <button
                type="button"
                onClick={() => setShowOrderModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-2 max-h-[60vh] overflow-y-auto">
              {orderDraft.map((rule, idx) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-semibold text-gray-400 mr-2">
                      #{idx + 1}
                    </span>
                    <span className="font-medium text-gray-800">
                      {rule.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveOrderItem(idx, -1)}
                      className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === orderDraft.length - 1}
                      onClick={() => moveOrderItem(idx, 1)}
                      className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-gray-100 px-5 py-4">
              <GhostButton
                type="button"
                onClick={() => setShowOrderModal(false)}
              >
                Cancel
              </GhostButton>
              <PrimaryButton type="button" onClick={handleSaveOrder}>
                Save Order
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}

      {/* Execution Logs Modal */}
      {showLogsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Recent Workflow Logs
              </h3>
              <button
                type="button"
                onClick={() => setShowLogsModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 text-center text-xs text-gray-500">
              No workflow executions recorded today.
            </div>
            <div className="flex justify-end border-t border-gray-100 px-5 py-3">
              <PrimaryButton
                type="button"
                onClick={() => setShowLogsModal(false)}
              >
                Close
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkflowRules;
