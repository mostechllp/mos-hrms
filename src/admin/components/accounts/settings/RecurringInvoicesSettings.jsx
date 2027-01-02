import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Trash2, X } from "lucide-react";
import {
  GhostButton,
  InfoBanner,
  Input,
  PrimaryButton,
  Select,
} from "./FormPrimitives";

const TABS = [
  { key: "preferences", label: "Preferences" },
  { key: "buttons", label: "Buttons" },
];

const RecurringInvoicesSettings = () => {
  const [activeTab, setActiveTab] = useState("preferences");

  // Preferences state
  const [mode, setMode] = useState("draft");
  const [notifyDrafts, setNotifyDrafts] = useState(true);

  // Buttons state
  const [buttonLocation, setButtonLocation] = useState("All");
  const [buttons, setButtons] = useState([]);
  const [buttonModal, setButtonModal] = useState(null);

  const filteredButtons = useMemo(() => {
    if (buttonLocation === "All") return buttons;
    return buttons.filter((b) => b.location === buttonLocation);
  }, [buttons, buttonLocation]);

  const handleSavePreferences = (e) => {
    e.preventDefault();
    toast.success("Recurring Invoices preferences saved.");
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-4 pb-2">
        <h1 className="text-base font-semibold text-gray-900">
          Recurring Invoices
        </h1>
        {activeTab === "buttons" && (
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
          <InfoBanner tone="blue">
            <p className="text-xs leading-relaxed">
              Recurring Invoices are automatically created based on a configured
              schedule. Here you can configure the auto-charging option and the
              process of sending these invoices to your customers.
            </p>
          </InfoBanner>

          <div className="space-y-5">
            {/* Option 1: Drafts */}
            <div>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="radio"
                  name="recurringMode"
                  checked={mode === "draft"}
                  onChange={() => setMode("draft")}
                  className="mt-0.5 h-3.5 w-3.5 text-green-600 focus:ring-green-500"
                />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Create Invoices as Drafts
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Invoices will be saved as drafts. You can review and send
                    them to your customers for payment.
                  </p>
                </div>
              </label>

              {mode === "draft" && (
                <div className="mt-3 ml-6 border-l-2 border-gray-200 pl-4 space-y-2">
                  <p className="text-xs font-semibold text-gray-800">
                    Notification Preferences
                  </p>
                  <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifyDrafts}
                      onChange={(e) => setNotifyDrafts(e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                    />
                    Send email notifications when invoices are created as
                    drafts.
                  </label>
                </div>
              )}
            </div>

            {/* Option 2: Create and Send */}
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="recurringMode"
                checked={mode === "send"}
                onChange={() => setMode("send")}
                className="mt-0.5 h-3.5 w-3.5 text-green-600 focus:ring-green-500"
              />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Create and Send Invoices
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  Invoices will be automatically sent to your customers for
                  payment.
                </p>
              </div>
            </label>

            {/* Option 3: Create, Charge and Send */}
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="recurringMode"
                checked={mode === "charge"}
                onChange={() => setMode("charge")}
                className="mt-0.5 h-3.5 w-3.5 text-green-600 focus:ring-green-500"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-gray-900">
                    Create, Charge and Send Invoices
                  </p>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                    Available only in the Professional plan
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-gray-500">
                  Your customer&apos;s credit card associated with the recurring
                  invoice is charged automatically and invoices are sent for
                  their reference.
                </p>
              </div>
            </label>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <PrimaryButton type="submit">Save</PrimaryButton>
          </div>
        </form>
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
                      Create buttons which perform actions set by you.
                    </td>
                  </tr>
                </tbody>
              )}
            </table>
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
                    id: `ri-btn-${Date.now()}`,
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
    </div>
  );
};

export default RecurringInvoicesSettings;
