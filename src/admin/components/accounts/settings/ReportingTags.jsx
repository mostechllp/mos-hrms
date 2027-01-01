import { useState } from "react";
import toast from "react-hot-toast";
import {
  FileText,
  Pencil,
  Plus,
  Power,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Toggle,
} from "./FormPrimitives";

const MODULE_CHOICES = [
  { key: "sales", label: "Sales Transactions" },
  { key: "purchases", label: "Purchase Transactions" },
  { key: "journals", label: "Journals" },
  { key: "customers", label: "Customers" },
  { key: "vendors", label: "Vendors" },
  { key: "items", label: "Items" },
];

const createEmptyDraft = () => ({
  mode: "create",
  id: null,
  name: "",
  description: "",
  mandatory: false,
  options: [""],
  modules: ["sales", "purchases"],
});

const ReportingTags = () => {
  const [tags, setTags] = useState([]);
  const [modal, setModal] = useState(null);

  const openCreateModal = () => setModal(createEmptyDraft());

  const openEditModal = (tag) => {
    setModal({
      mode: "edit",
      id: tag.id,
      name: tag.name,
      description: tag.description || "",
      mandatory: tag.mandatory,
      options: tag.options.length > 0 ? [...tag.options] : [""],
      modules: [...tag.modules],
    });
  };

  const handleOptionChange = (index, value) => {
    setModal((prev) => ({
      ...prev,
      options: prev.options.map((opt, idx) => (idx === index ? value : opt)),
    }));
  };

  const handleAddOption = () => {
    setModal((prev) => ({
      ...prev,
      options: [...prev.options, ""],
    }));
  };

  const handleRemoveOption = (index) => {
    setModal((prev) => {
      if (prev.options.length <= 1) return prev;
      return {
        ...prev,
        options: prev.options.filter((_, idx) => idx !== index),
      };
    });
  };

  const handleToggleModule = (modKey) => {
    setModal((prev) => {
      const exists = prev.modules.includes(modKey);
      return {
        ...prev,
        modules: exists
          ? prev.modules.filter((m) => m !== modKey)
          : [...prev.modules, modKey],
      };
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    const trimmedName = modal.name.trim();
    const cleanedOptions = modal.options
      .map((o) => o.trim())
      .filter(Boolean);

    if (!trimmedName) {
      toast.error("Reporting tag name is required.");
      return;
    }
    if (cleanedOptions.length === 0) {
      toast.error("Please add at least one tag option.");
      return;
    }
    if (
      tags.some(
        (t) =>
          t.name.toLowerCase() === trimmedName.toLowerCase() &&
          t.id !== modal.id
      )
    ) {
      toast.error("A reporting tag with this name already exists.");
      return;
    }

    if (modal.mode === "create") {
      const newTag = {
        id: `tag-${Date.now()}`,
        name: trimmedName,
        description: modal.description.trim(),
        mandatory: modal.mandatory,
        options: cleanedOptions,
        modules: modal.modules,
        status: "active",
      };
      setTags((prev) => [...prev, newTag]);
      toast.success(`Reporting tag "${trimmedName}" created.`);
    } else {
      setTags((prev) =>
        prev.map((t) =>
          t.id === modal.id
            ? {
                ...t,
                name: trimmedName,
                description: modal.description.trim(),
                mandatory: modal.mandatory,
                options: cleanedOptions,
                modules: modal.modules,
              }
            : t
        )
      );
      toast.success(`Reporting tag "${trimmedName}" updated.`);
    }
    setModal(null);
  };

  const handleToggleStatus = (tag) => {
    const nextStatus = tag.status === "active" ? "inactive" : "active";
    setTags((prev) =>
      prev.map((t) => (t.id === tag.id ? { ...t, status: nextStatus } : t))
    );
    toast.success(`"${tag.name}" marked as ${nextStatus}.`);
  };

  const handleDelete = (tag) => {
    setTags((prev) => prev.filter((t) => t.id !== tag.id));
    toast.success(`"${tag.name}" deleted.`);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-4">
        <h1 className="text-base font-semibold text-gray-900">
          Reporting Tags
        </h1>
        {tags.length > 0 && (
          <PrimaryButton
            type="button"
            onClick={openCreateModal}
            className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            New Reporting Tag
          </PrimaryButton>
        )}
      </div>

      {/* Empty State (matches reference) */}
      {tags.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-28 text-center">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 border border-gray-100">
            <FileText className="h-8 w-8 text-gray-300" />
            <span className="absolute -right-1.5 -top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-green-100 text-green-600 shadow-xs">
              <Tag className="h-3.5 w-3.5" />
            </span>
          </div>

          <p className="mt-5 max-w-md text-xs leading-relaxed text-gray-600">
            Reporting tags are labels that can be associated with your
            transactions, records and reports. You can use these tags to filter
            reports and gain insights into your business.
          </p>

          <PrimaryButton
            type="button"
            onClick={openCreateModal}
            className="mt-5 !px-4 !py-2 !text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            New Reporting Tag
          </PrimaryButton>
        </div>
      ) : (
        /* Tags Table */
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-6 py-3 w-[24%]">Tag Name</th>
                <th className="px-4 py-3 w-[36%]">Options</th>
                <th className="px-4 py-3 w-[14%]">Mandatory</th>
                <th className="px-4 py-3 w-[12%]">Status</th>
                <th className="px-6 py-3 w-[14%] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {tags.map((tag) => (
                <tr
                  key={tag.id}
                  className="hover:bg-gray-50/70 transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(tag)}
                      className="font-medium text-green-600 hover:text-green-700 hover:underline text-left"
                    >
                      {tag.name}
                    </button>
                    {tag.description && (
                      <p className="mt-0.5 text-xs text-gray-400 truncate max-w-[200px]">
                        {tag.description}
                      </p>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {tag.options.slice(0, 4).map((opt) => (
                        <span
                          key={opt}
                          className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-700"
                        >
                          {opt}
                        </span>
                      ))}
                      {tag.options.length > 4 && (
                        <span className="rounded-md bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                          +{tag.options.length - 4} more
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 text-xs text-gray-600">
                    {tag.mandatory ? "Yes" : "No"}
                  </td>

                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${
                        tag.status === "active"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {tag.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        title="Edit Tag"
                        onClick={() => openEditModal(tag)}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title={
                          tag.status === "active"
                            ? "Mark Inactive"
                            : "Mark Active"
                        }
                        onClick={() => handleToggleStatus(tag)}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-green-50 hover:text-green-600"
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete Tag"
                        onClick={() => handleDelete(tag)}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Reporting Tag Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="text-sm font-semibold text-gray-900">
                {modal.mode === "create"
                  ? "New Reporting Tag"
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

            <form
              onSubmit={handleSave}
              className="p-6 space-y-5 max-h-[80vh] overflow-y-auto"
            >
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Reporting Tag Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={modal.name}
                  onChange={(e) =>
                    setModal((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g. Department, Cost Center, Branch"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Description
                </label>
                <Input
                  type="text"
                  value={modal.description}
                  onChange={(e) =>
                    setModal((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Optional description for internal reference"
                />
              </div>

              {/* Options */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-gray-700">
                    Options <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddOption}
                    className="inline-flex items-center gap-1 text-xs font-medium text-green-600 hover:text-green-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Option
                  </button>
                </div>

                <div className="space-y-2">
                  {modal.options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        type="text"
                        value={opt}
                        onChange={(e) =>
                          handleOptionChange(idx, e.target.value)
                        }
                        placeholder={`Option ${idx + 1}`}
                      />
                      {modal.options.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveOption(idx)}
                          className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                          aria-label="Remove option"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Mandatory Toggle */}
              <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
                <div>
                  <p className="text-xs font-medium text-gray-800">
                    Make this reporting tag mandatory
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Users must select a value before saving transactions.
                  </p>
                </div>
                <Toggle
                  checked={modal.mandatory}
                  onChange={(val) =>
                    setModal((prev) => ({ ...prev, mandatory: val }))
                  }
                />
              </div>

              {/* Associate Modules */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">
                  Associate with Modules
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl border border-gray-200 bg-gray-50/50 p-3">
                  {MODULE_CHOICES.map((mod) => (
                    <label
                      key={mod.key}
                      className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={modal.modules.includes(mod.key)}
                        onChange={() => handleToggleModule(mod.key)}
                        className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      {mod.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton type="button" onClick={() => setModal(null)}>
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">
                  {modal.mode === "create" ? "Save Tag" : "Update Tag"}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportingTags;
