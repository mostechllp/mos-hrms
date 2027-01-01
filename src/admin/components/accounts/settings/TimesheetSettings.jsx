import { useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Select,
} from "./FormPrimitives";

const TABS = [
  { key: "preferences", label: "Preferences" },
  { key: "fields", label: "Fields" },
];

const ROUND_OFF_OPTIONS = [
  "Don't Round-off",
  "Nearest 15 minutes",
  "Nearest 30 minutes",
  "Nearest 1 hour",
  "Up to 15 minutes",
  "Up to 30 minutes",
  "Up to 1 hour",
];

const DATA_TYPES = [
  "Text Box (Single Line)",
  "Number",
  "Decimal",
  "Date",
  "Dropdown",
  "Checkbox",
];

const TimesheetSettings = () => {
  const [activeTab, setActiveTab] = useState("preferences");

  // Preferences state
  const [roundOffTime, setRoundOffTime] = useState("Don't Round-off");
  const [setMaxHours, setSetMaxHours] = useState(true);
  const [maxHoursPerDay, setMaxHoursPerDay] = useState("24:00");
  const [trackCosts, setTrackCosts] = useState(false);
  const [enableApprovals, setEnableApprovals] = useState(false);
  const [enableCustomerApprovals, setEnableCustomerApprovals] = useState(false);

  // Fields state
  const [fields, setFields] = useState([]);
  const [fieldModal, setFieldModal] = useState(null);

  const handleSavePreferences = (e) => {
    e.preventDefault();
    if (setMaxHours && !/^\d{1,2}:\d{2}$/.test(maxHoursPerDay.trim())) {
      toast.error("Please enter maximum hours in HH:MM format (e.g. 24:00).");
      return;
    }
    toast.success("Timesheet preferences saved.");
  };

  const handleSaveField = (e) => {
    e.preventDefault();
    if (!fieldModal.label.trim()) {
      toast.error("Field name is required.");
      return;
    }
    if (fieldModal.mode === "create") {
      setFields((prev) => [
        ...prev,
        {
          id: `ts-cf-${Date.now()}`,
          label: fieldModal.label.trim(),
          dataType: fieldModal.dataType,
          mandatory: fieldModal.mandatory,
          status: "Active",
        },
      ]);
      toast.success("Custom field created.");
    } else {
      setFields((prev) =>
        prev.map((f) =>
          f.id === fieldModal.id
            ? {
                ...f,
                label: fieldModal.label.trim(),
                dataType: fieldModal.dataType,
                mandatory: fieldModal.mandatory,
              }
            : f
        )
      );
      toast.success("Custom field updated.");
    }
    setFieldModal(null);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-4 pb-2">
        <h1 className="text-base font-semibold text-gray-900">Timesheet</h1>
        {activeTab === "fields" && (
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-green-600">
              Custom Fields Usage: {fields.length}/135
            </span>
            <PrimaryButton
              type="button"
              onClick={() =>
                setFieldModal({
                  mode: "create",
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
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-100 px-6">
        <div className="flex items-center gap-6 overflow-x-auto">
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
          {/* Round Off Time */}
          <div className="space-y-3 pb-5 border-b border-gray-100">
            <div>
              <h2 className="text-sm font-medium text-gray-900">
                Round Off Time{" "}
                <span className="text-xs font-normal text-gray-400">
                  (Time entries will appear on your invoices and reports based
                  on the selected round-off format.)
                </span>
              </h2>
            </div>

            <Select
              value={roundOffTime}
              onChange={(e) => setRoundOffTime(e.target.value)}
              className="max-w-xs !text-xs"
            >
              {ROUND_OFF_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </Select>

            <div className="pt-2 space-y-2.5">
              <label className="flex items-center gap-2.5 text-xs font-medium text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={setMaxHours}
                  onChange={(e) => setSetMaxHours(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                Set maximum hours/day for logging time
              </label>

              {setMaxHours && (
                <div className="pl-6">
                  <Input
                    type="text"
                    value={maxHoursPerDay}
                    onChange={(e) => setMaxHoursPerDay(e.target.value)}
                    placeholder="24:00"
                    className="w-28 !text-xs font-mono"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Track costs */}
          <div className="pb-5 border-b border-gray-100">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={trackCosts}
                onChange={(e) => setTrackCosts(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <div>
                <p className="text-xs font-medium text-gray-800">
                  Track costs for time entries
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  Enabling this option allows you to track the cost associated
                  with paying your staff for their time entries.
                </p>
              </div>
            </label>
          </div>

          {/* Timesheet Approvals */}
          <div className="space-y-4 pb-2">
            <h2 className="text-sm font-medium text-gray-900">
              Timesheet Approvals
            </h2>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={enableApprovals}
                onChange={(e) => setEnableApprovals(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <div>
                <p className="text-xs font-medium text-gray-800">
                  Enable Approvals for time entries
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  Enabling this option lets you submit time entries to the
                  project manager for their approval before you invoice them.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={enableCustomerApprovals}
                onChange={(e) => setEnableCustomerApprovals(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <div>
                <p className="text-xs font-medium text-gray-800">
                  Enable Customer Approvals for time entries.
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  Enabling this option allows you to submit time entries to your
                  customers and get their approval before you invoice them.
                </p>
              </div>
            </label>
          </div>

          <div>
            <PrimaryButton type="submit">Save</PrimaryButton>
          </div>
        </form>
      )}

      {/* TAB 2: Fields */}
      {activeTab === "fields" && (
        <div className="overflow-x-auto min-h-[360px]">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-6 py-2.5 w-[32%]">Field Name</th>
                <th className="px-4 py-2.5 w-[28%]">Data Type</th>
                <th className="px-4 py-2.5 w-[18%]">Mandatory</th>
                <th className="px-4 py-2.5 w-[12%]">Status</th>
                {fields.length > 0 && (
                  <th className="px-6 py-2.5 w-[10%] text-right">Actions</th>
                )}
              </tr>
            </thead>
            {fields.length > 0 ? (
              <tbody className="divide-y divide-gray-100 text-sm">
                {fields.map((f) => (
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
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                        {f.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setFieldModal({ mode: "edit", ...f })}
                          className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFields((p) => p.filter((x) => x.id !== f.id));
                            toast.success("Field deleted.");
                          }}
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
                  <td
                    colSpan={4}
                    className="px-6 py-24 text-center text-xs text-gray-500"
                  >
                    Do you have information that doesn&apos;t go under any
                    existing field? Go ahead and create a new field.
                  </td>
                </tr>
              </tbody>
            )}
          </table>
        </div>
      )}

      {/* Field Modal */}
      {fieldModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                {fieldModal.mode === "create"
                  ? "New Field"
                  : `Edit ${fieldModal.label}`}
              </h3>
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

export default TimesheetSettings;
