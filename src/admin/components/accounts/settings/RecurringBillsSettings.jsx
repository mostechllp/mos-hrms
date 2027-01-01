import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FileText, History, Lock, Plus, Trash2, X } from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Select,
} from "./FormPrimitives";

const TABS = [
  { key: "record-locking", label: "Record Locking" },
  { key: "buttons", label: "Buttons" },
];

const RecurringBillsSettings = () => {
  const [activeTab, setActiveTab] = useState("record-locking");

  // 1. Record Locking
  const [lockRules, setLockRules] = useState([]);
  const [lockModal, setLockModal] = useState(null);

  // 2. Buttons
  const [buttonLocation, setButtonLocation] = useState("All");
  const [buttons, setButtons] = useState([]);
  const [buttonModal, setButtonModal] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showLogs, setShowLogs] = useState(false);

  const filteredButtons = useMemo(() => {
    if (buttonLocation === "All") return buttons;
    return buttons.filter((b) => b.location === buttonLocation);
  }, [buttons, buttonLocation]);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-4 pb-2">
        <h1 className="text-base font-semibold text-gray-900">
          Recurring Bills
        </h1>

        {activeTab === "buttons" && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowHelp(true)}
              className="text-xs font-medium text-green-600 hover:underline"
            >
              What&apos;s this?
            </button>
            <button
              type="button"
              onClick={() => setShowLogs(true)}
              className="inline-flex items-center gap-1 text-xs font-medium text-green-600 hover:underline"
            >
              <History className="h-3.5 w-3.5" />
              View Logs
            </button>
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

      {/* TAB 1: Record Locking */}
      {activeTab === "record-locking" && (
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
                Record Locking
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-gray-500">
                Control updates to recurring bills after they are locked to
                prevent accidental changes.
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

      {/* TAB 2: Buttons */}
      {activeTab === "buttons" && (
        <div>
          <div className="border-b border-gray-100 px-6 py-3">
            <div className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600">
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
                      Create buttons which perform actions set by you. What are
                      you waiting for!
                    </td>
                  </tr>
                </tbody>
              )}
            </table>
          </div>
        </div>
      )}

      {/* Lock Modal */}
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
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!lockModal.name.trim()) return;
                setLockRules((p) => [
                  ...p,
                  { id: `rb-lock-${Date.now()}`, name: lockModal.name.trim() },
                ]);
                setLockModal(null);
                toast.success("Rule added.");
              }}
              className="p-5 space-y-4"
            >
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

      {/* Button Modal */}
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
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!buttonModal.name.trim()) return;
                setButtons((p) => [
                  ...p,
                  {
                    id: `rb-btn-${Date.now()}`,
                    name: buttonModal.name.trim(),
                    accessPermission: "Admins Only",
                    location: buttonModal.location,
                  },
                ]);
                setButtonModal(null);
                toast.success("Button created.");
              }}
              className="p-5 space-y-4"
            >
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

      {/* Help & Logs Modals */}
      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                What are Custom Buttons?
              </h3>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs leading-relaxed text-gray-600">
              <p>
                Custom buttons let you trigger custom actions, open external
                links, or run webhooks directly from Recurring Bills records.
              </p>
              <div className="flex justify-end">
                <PrimaryButton type="button" onClick={() => setShowHelp(false)}>
                  Got it
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      )}

      {showLogs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Button Execution Logs
              </h3>
              <button
                type="button"
                onClick={() => setShowLogs(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 text-center text-xs text-gray-500">
              No button executions recorded yet.
            </div>
            <div className="flex justify-end border-t border-gray-100 px-5 py-3">
              <PrimaryButton type="button" onClick={() => setShowLogs(false)}>
                Close
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecurringBillsSettings;
