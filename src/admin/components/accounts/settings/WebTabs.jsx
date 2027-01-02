import { useState } from "react";
import toast from "react-hot-toast";
import {
  ExternalLink,
  Info,
  Pencil,
  Plus,
  Power,
  Trash2,
  X,
} from "lucide-react";
import {
  GhostButton,
  InfoBanner,
  Input,
  PrimaryButton,
  Select,
} from "./FormPrimitives";

const VISIBILITY_OPTIONS = [
  { value: "everyone", label: "Everyone" },
  { value: "admins", label: "Admins Only" },
  { value: "only-me", label: "Only Me" },
];

const createEmptyDraft = () => ({
  mode: "create",
  id: null,
  name: "",
  url: "",
  visibility: "everyone",
  openInNewTab: false,
});

const formatDate = (date = new Date()) =>
  date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const WebTabs = () => {
  const [webTabs, setWebTabs] = useState([]);
  const [modal, setModal] = useState(null);
  const [showLearnMore, setShowLearnMore] = useState(false);

  const openCreateModal = () => setModal(createEmptyDraft());

  const openEditModal = (tab) => {
    setModal({
      mode: "edit",
      id: tab.id,
      name: tab.name,
      url: tab.url,
      visibility: tab.visibility,
      openInNewTab: tab.openInNewTab,
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    const trimmedName = modal.name.trim();
    const trimmedUrl = modal.url.trim();

    if (!trimmedName || !trimmedUrl) {
      toast.error("Tab name and URL are required.");
      return;
    }
    if (!/^https?:\/\/.+/i.test(trimmedUrl)) {
      toast.error("Please enter a valid URL starting with http:// or https://");
      return;
    }

    const now = formatDate();

    if (modal.mode === "create") {
      const newTab = {
        id: `webtab-${Date.now()}`,
        name: trimmedName,
        url: trimmedUrl,
        visibility: modal.visibility,
        openInNewTab: modal.openInNewTab,
        lastUpdated: now,
        status: "active",
      };
      setWebTabs((prev) => [...prev, newTab]);
      toast.success(`Web Tab "${trimmedName}" created.`);
    } else {
      setWebTabs((prev) =>
        prev.map((t) =>
          t.id === modal.id
            ? {
                ...t,
                name: trimmedName,
                url: trimmedUrl,
                visibility: modal.visibility,
                openInNewTab: modal.openInNewTab,
                lastUpdated: now,
              }
            : t
        )
      );
      toast.success(`Web Tab "${trimmedName}" updated.`);
    }
    setModal(null);
  };

  const handleToggleStatus = (tab) => {
    const nextStatus = tab.status === "active" ? "inactive" : "active";
    setWebTabs((prev) =>
      prev.map((t) => (t.id === tab.id ? { ...t, status: nextStatus } : t))
    );
    toast.success(`"${tab.name}" marked as ${nextStatus}.`);
  };

  const handleDelete = (tab) => {
    setWebTabs((prev) => prev.filter((t) => t.id !== tab.id));
    toast.success(`"${tab.name}" deleted.`);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-4">
        <h1 className="text-base font-semibold text-gray-900">Web Tabs</h1>
        <PrimaryButton
          type="button"
          onClick={openCreateModal}
          className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          New Web Tab
        </PrimaryButton>
      </div>

      {/* Table Header */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
              <th className="px-6 py-2.5 w-[22%]">Name</th>
              <th className="px-4 py-2.5 w-[38%]">URL</th>
              <th className="px-4 py-2.5 w-[16%]">Last Updated</th>
              <th className="px-4 py-2.5 w-[12%]">Status</th>
              {webTabs.length > 0 && (
                <th className="px-6 py-2.5 w-[12%] text-right">Actions</th>
              )}
            </tr>
          </thead>

          {webTabs.length > 0 && (
            <tbody className="divide-y divide-gray-100 text-sm">
              {webTabs.map((tab) => (
                <tr
                  key={tab.id}
                  className="hover:bg-gray-50/70 transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(tab)}
                      className="font-medium text-green-600 hover:text-green-700 hover:underline text-left"
                    >
                      {tab.name}
                    </button>
                  </td>

                  <td className="px-4 py-3.5">
                    <a
                      href={tab.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-gray-600 hover:text-green-600 hover:underline max-w-[300px] truncate"
                    >
                      <span className="truncate">{tab.url}</span>
                      <ExternalLink className="h-3 w-3 shrink-0 text-gray-400" />
                    </a>
                  </td>

                  <td className="px-4 py-3.5 text-xs text-gray-600">
                    {tab.lastUpdated}
                  </td>

                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${
                        tab.status === "active"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {tab.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        title="Edit Web Tab"
                        onClick={() => openEditModal(tab)}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title={
                          tab.status === "active"
                            ? "Mark Inactive"
                            : "Mark Active"
                        }
                        onClick={() => handleToggleStatus(tab)}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-green-50 hover:text-green-600"
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete Web Tab"
                        onClick={() => handleDelete(tab)}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>

      {/* Empty State (matches reference) */}
      {webTabs.length === 0 && (
        <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
          <p className="text-xs text-gray-500">
            You haven&apos;t created any web tabs yet.
          </p>

          <PrimaryButton
            type="button"
            onClick={openCreateModal}
            className="mt-4 !px-5 !py-2 !text-xs font-semibold uppercase tracking-wide"
          >
            CREATE WEB TAB
          </PrimaryButton>

          <p className="mt-4 text-xs text-gray-600">
            Learn more about{" "}
            <button
              type="button"
              onClick={() => setShowLearnMore((p) => !p)}
              className="font-medium text-green-600 hover:text-green-700 hover:underline"
            >
              Web Tabs
            </button>
          </p>

          {showLearnMore && (
            <div className="mt-5 max-w-lg text-left">
              <InfoBanner tone="blue">
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 shrink-0 mt-0.5 text-blue-500" />
                  <p className="text-xs text-blue-800">
                    Web Tabs let you embed external web applications, internal
                    dashboards, or frequently used links directly inside your
                    Accounts navigation for quick access.
                  </p>
                </div>
              </InfoBanner>
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Web Tab Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-gray-900">
                {modal.mode === "create"
                  ? "New Web Tab"
                  : `Edit ${modal.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Tab Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={modal.name}
                  onChange={(e) =>
                    setModal((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g. Company Portal, BI Dashboard"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  URL <span className="text-red-500">*</span>
                </label>
                <Input
                  type="url"
                  value={modal.url}
                  onChange={(e) =>
                    setModal((prev) => ({ ...prev, url: e.target.value }))
                  }
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Visibility
                </label>
                <Select
                  value={modal.visibility}
                  onChange={(e) =>
                    setModal((prev) => ({
                      ...prev,
                      visibility: e.target.value,
                    }))
                  }
                >
                  {VISIBILITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </div>

              <label className="flex items-center gap-2 text-xs text-gray-700 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={modal.openInNewTab}
                  onChange={(e) =>
                    setModal((prev) => ({
                      ...prev,
                      openInNewTab: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                Open URL in a new browser tab
              </label>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton type="button" onClick={() => setModal(null)}>
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">
                  {modal.mode === "create" ? "Save" : "Update"}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WebTabs;
