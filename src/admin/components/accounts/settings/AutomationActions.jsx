import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Plus, Settings, Trash2, X } from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Select,
  Toggle,
} from "./FormPrimitives";

const ACTION_TABS = [
  {
    key: "email-alerts",
    label: "Email Alerts",
    singular: "Email Alert",
    middleCol: "Email Template",
    emptyText: "There are no email alerts",
  },
  {
    key: "in-app-notifications",
    label: "In-app Notifications",
    singular: "In-app Notification",
    middleCol: "Message",
    emptyText: "There are no in-app notifications",
  },
  {
    key: "field-updates",
    label: "Field Updates",
    singular: "Field Update",
    middleCol: "Field to Update",
    emptyText: "There are no field updates",
  },
  {
    key: "webhooks",
    label: "Webhooks",
    singular: "Webhook",
    middleCol: "URL",
    emptyText: "There are no webhooks",
  },
  {
    key: "functions",
    label: "Functions",
    singular: "Function",
    middleCol: "Description",
    emptyText: "There are no functions",
  },
];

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

const createEmptyItem = (tabKey) => ({
  mode: "create",
  tabKey,
  id: null,
  name: "",
  module: "Invoices",
  detail: "",
  extra: tabKey === "webhooks" ? "POST" : "",
});

const AutomationActions = () => {
  const [activeTabKey, setActiveTabKey] = useState("email-alerts");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [itemsByTab, setItemsByTab] = useState({
    "email-alerts": [],
    "in-app-notifications": [],
    "field-updates": [],
    webhooks: [],
    functions: [],
  });

  const [itemModal, setItemModal] = useState(null);
  const [showFailureModal, setShowFailureModal] = useState(false);
  const [notifyOnFailure, setNotifyOnFailure] = useState(true);
  const [retryFailed, setRetryFailed] = useState(false);
  const [failureEmail, setFailureEmail] = useState("accounts@mostech.ae");

  const activeTab = useMemo(
    () => ACTION_TABS.find((t) => t.key === activeTabKey) || ACTION_TABS[0],
    [activeTabKey]
  );

  const filteredItems = useMemo(() => {
    const list = itemsByTab[activeTab.key] || [];
    if (moduleFilter === "all") return list;
    return list.filter((i) => i.module === moduleFilter);
  }, [itemsByTab, activeTab.key, moduleFilter]);

  const handleSaveItem = (e) => {
    e.preventDefault();
    const trimmedName = itemModal.name.trim();
    const trimmedDetail = itemModal.detail.trim();

    if (!trimmedName || !trimmedDetail) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (
      itemModal.tabKey === "webhooks" &&
      !/^https?:\/\/.+/i.test(trimmedDetail)
    ) {
      toast.error("Webhook URL must start with http:// or https://");
      return;
    }

    if (itemModal.mode === "create") {
      const created = {
        id: `${itemModal.tabKey}-${Date.now()}`,
        name: trimmedName,
        module: itemModal.module,
        detail: trimmedDetail,
        extra: itemModal.extra.trim(),
        relatedRules: "—",
        relatedButtons: "—",
      };
      setItemsByTab((prev) => ({
        ...prev,
        [itemModal.tabKey]: [...(prev[itemModal.tabKey] || []), created],
      }));
      toast.success(`${activeTab.singular} "${trimmedName}" created.`);
    } else {
      setItemsByTab((prev) => ({
        ...prev,
        [itemModal.tabKey]: (prev[itemModal.tabKey] || []).map((item) =>
          item.id === itemModal.id
            ? {
                ...item,
                name: trimmedName,
                module: itemModal.module,
                detail: trimmedDetail,
                extra: itemModal.extra.trim(),
              }
            : item
        ),
      }));
      toast.success(`${activeTab.singular} "${trimmedName}" updated.`);
    }
    setItemModal(null);
  };

  const handleDeleteItem = (item) => {
    setItemsByTab((prev) => ({
      ...prev,
      [activeTab.key]: (prev[activeTab.key] || []).filter(
        (i) => i.id !== item.id
      ),
    }));
    toast.success(`"${item.name}" deleted.`);
  };

  const handleSaveFailurePrefs = (e) => {
    e.preventDefault();
    setShowFailureModal(false);
    toast.success("Failure preferences saved.");
  };

  const getDetailFieldLabel = (tabKey) => {
    switch (tabKey) {
      case "email-alerts":
        return "Email Template";
      case "in-app-notifications":
        return "Notification Message";
      case "field-updates":
        return "Field to Update";
      case "webhooks":
        return "Webhook URL";
      case "functions":
        return "Description";
      default:
        return "Details";
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-[210px_1fr] min-h-[600px]">
        {/* Left Actions Sidebar */}
        <aside className="border-b md:border-b-0 md:border-r border-gray-100 bg-gray-50/50 flex flex-col">
          <div className="border-b border-gray-100 px-4 py-3.5">
            <h2 className="text-base font-semibold text-gray-900">Actions</h2>
          </div>
          <ul className="flex md:flex-col overflow-x-auto md:overflow-x-visible p-2 gap-0.5">
            {ACTION_TABS.map((tab) => {
              const active = tab.key === activeTab.key;
              return (
                <li key={tab.key} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTabKey(tab.key)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                      active
                        ? "bg-green-50 text-green-700 font-medium"
                        : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Right Content */}
        <div className="flex flex-col">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-3.5">
            <h1 className="text-base font-semibold text-gray-900">
              {activeTab.label}
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowFailureModal(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600 hover:text-green-700 hover:underline"
              >
                <Settings className="h-3.5 w-3.5" />
                Configure Failure Preferences
              </button>

              <PrimaryButton
                type="button"
                onClick={() => setItemModal(createEmptyItem(activeTab.key))}
                className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                New {activeTab.singular}
              </PrimaryButton>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="border-b border-gray-100 px-6 py-3">
            <div className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600">
              <span className="text-gray-400">Module :</span>
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                aria-label="Filter actions by module"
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
          </div>

          {/* Table */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full min-w-[700px] text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-6 py-2.5 w-[20%]">Name</th>
                  <th className="px-4 py-2.5 w-[16%]">Module</th>
                  <th className="px-4 py-2.5 w-[26%]">
                    {activeTab.middleCol}
                  </th>
                  <th className="px-4 py-2.5 w-[16%]">Related Rules</th>
                  <th className="px-4 py-2.5 w-[14%]">Related Buttons</th>
                  {filteredItems.length > 0 && (
                    <th className="px-6 py-2.5 w-[8%] text-right">Actions</th>
                  )}
                </tr>
              </thead>

              {filteredItems.length > 0 ? (
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredItems.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-gray-50/70 transition-colors"
                    >
                      <td className="px-6 py-3.5 font-medium text-green-600">
                        <button
                          type="button"
                          onClick={() =>
                            setItemModal({
                              mode: "edit",
                              tabKey: activeTab.key,
                              ...item,
                            })
                          }
                          className="hover:underline text-left"
                        >
                          {item.name}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-gray-700">
                        {item.module}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-gray-600 truncate max-w-[220px]">
                        {item.detail}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-gray-500">
                        {item.relatedRules}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-gray-500">
                        {item.relatedButtons}
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            title="Edit"
                            onClick={() =>
                              setItemModal({
                                mode: "edit",
                                tabKey: activeTab.key,
                                ...item,
                              })
                            }
                            className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete"
                            onClick={() => handleDeleteItem(item)}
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
                      colSpan={5}
                      className="px-6 py-24 text-center text-xs text-gray-500"
                    >
                      {activeTab.emptyText}
                    </td>
                  </tr>
                </tbody>
              )}
            </table>
          </div>
        </div>
      </div>

      {/* Create / Edit Action Modal */}
      {itemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-gray-900">
                {itemModal.mode === "create"
                  ? `New ${activeTab.singular}`
                  : `Edit ${itemModal.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setItemModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={itemModal.name}
                  onChange={(e) =>
                    setItemModal((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder={`e.g. ${activeTab.singular} Name`}
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Module
                </label>
                <Select
                  value={itemModal.module}
                  onChange={(e) =>
                    setItemModal((prev) => ({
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

              {itemModal.tabKey === "webhooks" && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    HTTP Method
                  </label>
                  <Select
                    value={itemModal.extra || "POST"}
                    onChange={(e) =>
                      setItemModal((prev) => ({
                        ...prev,
                        extra: e.target.value,
                      }))
                    }
                  >
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="GET">GET</option>
                  </Select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  {getDetailFieldLabel(itemModal.tabKey)}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={itemModal.detail}
                  onChange={(e) =>
                    setItemModal((prev) => ({
                      ...prev,
                      detail: e.target.value,
                    }))
                  }
                  placeholder={
                    itemModal.tabKey === "webhooks"
                      ? "https://api.example.com/webhook"
                      : `Enter ${getDetailFieldLabel(itemModal.tabKey).toLowerCase()}`
                  }
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton type="button" onClick={() => setItemModal(null)}>
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">
                  {itemModal.mode === "create" ? "Save" : "Update"}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Configure Failure Preferences Modal */}
      {showFailureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Configure Failure Preferences
              </h3>
              <button
                type="button"
                onClick={() => setShowFailureModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveFailurePrefs} className="p-5 space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
                <div>
                  <p className="text-xs font-medium text-gray-800">
                    Notify on action failure
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Send an email alert if a webhook or function fails.
                  </p>
                </div>
                <Toggle
                  checked={notifyOnFailure}
                  onChange={setNotifyOnFailure}
                />
              </div>

              {notifyOnFailure && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Notification Email
                  </label>
                  <Input
                    type="email"
                    value={failureEmail}
                    onChange={(e) => setFailureEmail(e.target.value)}
                  />
                </div>
              )}

              <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
                <div>
                  <p className="text-xs font-medium text-gray-800">
                    Auto-retry failed webhooks
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Retry failed webhook deliveries up to 3 times.
                  </p>
                </div>
                <Toggle checked={retryFailed} onChange={setRetryFailed} />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setShowFailureModal(false)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Save Preferences</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AutomationActions;
