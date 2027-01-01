import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Layers, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Select,
} from "./FormPrimitives";

const TABS = [
  { key: "fields", label: "Fields" },
  { key: "buttons", label: "Buttons" },
  { key: "related-lists", label: "Related Lists" },
];

const DATA_TYPES = [
  "Text Box (Single Line)",
  "Number",
  "Decimal",
  "Date",
  "Dropdown",
  "Checkbox",
];

const ProjectsSettings = () => {
  const [activeTab, setActiveTab] = useState("fields");

  // 1. Fields
  const [filterBy, setFilterBy] = useState("Projects");
  const [fields, setFields] = useState([]);
  const [fieldModal, setFieldModal] = useState(null);

  // 2. Buttons
  const [buttonLocation, setButtonLocation] = useState("All");
  const [buttons, setButtons] = useState([]);
  const [buttonModal, setButtonModal] = useState(null);

  // 3. Related Lists
  const [relatedLists, setRelatedLists] = useState([]);
  const [listModal, setListModal] = useState(null);

  const filteredFields = useMemo(
    () => fields.filter((f) => f.scope === filterBy),
    [fields, filterBy]
  );

  const filteredButtons = useMemo(() => {
    if (buttonLocation === "All") return buttons;
    return buttons.filter((b) => b.location === buttonLocation);
  }, [buttons, buttonLocation]);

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
          id: `proj-cf-${Date.now()}`,
          label: fieldModal.label.trim(),
          dataType: fieldModal.dataType,
          mandatory: fieldModal.mandatory,
          scope: fieldModal.scope,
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

  const handleSaveButton = (e) => {
    e.preventDefault();
    if (!buttonModal.name.trim()) {
      toast.error("Button name is required.");
      return;
    }
    setButtons((prev) => [
      ...prev,
      {
        id: `proj-btn-${Date.now()}`,
        name: buttonModal.name.trim(),
        accessPermission: "Admins Only",
        location: buttonModal.location,
      },
    ]);
    setButtonModal(null);
    toast.success("Custom button created.");
  };

  const handleSaveList = (e) => {
    e.preventDefault();
    if (!listModal.name.trim()) {
      toast.error("Related list name is required.");
      return;
    }
    setRelatedLists((prev) => [
      ...prev,
      { id: `proj-rl-${Date.now()}`, name: listModal.name.trim() },
    ]);
    setListModal(null);
    toast.success("Related list created.");
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-4 pb-2">
        <h1 className="text-base font-semibold text-gray-900">Projects</h1>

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
                  scope: filterBy,
                })
              }
              className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              New Field
            </PrimaryButton>
          </div>
        )}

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

      {/* TAB 1: Fields */}
      {activeTab === "fields" && (
        <div>
          <div className="border-b border-gray-100 px-6 py-3">
            <div className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600">
              <span className="text-gray-400">Filter By :</span>
              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value)}
                aria-label="Filter fields by"
                className="bg-transparent font-medium text-gray-800 outline-none cursor-pointer"
              >
                <option value="Projects">Projects</option>
                <option value="Tasks">Tasks</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto min-h-[360px]">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-6 py-2.5 w-[32%]">Field Name</th>
                  <th className="px-4 py-2.5 w-[28%]">Data Type</th>
                  <th className="px-4 py-2.5 w-[18%]">Mandatory</th>
                  <th className="px-4 py-2.5 w-[12%]">Status</th>
                  {filteredFields.length > 0 && (
                    <th className="px-6 py-2.5 w-[10%] text-right">Actions</th>
                  )}
                </tr>
              </thead>
              {filteredFields.length > 0 ? (
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredFields.map((f) => (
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
                            onClick={() =>
                              setFieldModal({ mode: "edit", ...f })
                            }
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

          <div className="overflow-x-auto min-h-[360px]">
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

      {/* TAB 3: Related Lists */}
      {activeTab === "related-lists" && (
        <div className="p-6 min-h-[360px]">
          {relatedLists.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center max-w-md mx-auto">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 border border-green-100 text-green-600">
                <Layers className="h-8 w-8" />
              </div>
              <p className="mt-5 text-xs leading-relaxed text-gray-600">
                Create custom related lists to access relevant information
                available from inside or outside the application.
              </p>
              <PrimaryButton
                type="button"
                onClick={() => setListModal({ name: "" })}
                className="mt-5 !px-4 !py-2 !text-xs"
              >
                New Related List
              </PrimaryButton>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-end">
                <PrimaryButton
                  type="button"
                  onClick={() => setListModal({ name: "" })}
                  className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New Related List
                </PrimaryButton>
              </div>
              <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 overflow-hidden">
                {relatedLists.map((rl) => (
                  <div
                    key={rl.id}
                    className="flex items-center justify-between px-5 py-3 text-sm"
                  >
                    <span className="font-medium text-gray-800">
                      {rl.name}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRelatedLists((p) =>
                          p.filter((x) => x.id !== rl.id)
                        )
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

      {/* Related List Modal */}
      {listModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                New Related List
              </h3>
              <button
                type="button"
                onClick={() => setListModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveList} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Related List Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={listModal.name}
                  onChange={(e) => setListModal({ name: e.target.value })}
                  autoFocus
                />
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton type="button" onClick={() => setListModal(null)}>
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

export default ProjectsSettings;
