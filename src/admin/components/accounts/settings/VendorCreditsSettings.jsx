import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FileText, Layers, Lock, Plus, Trash2, X } from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Select,
} from "./FormPrimitives";

const TABS = [
  { key: "approvals", label: "Approvals" },
  { key: "fields", label: "Fields" },
  { key: "validation-rules", label: "Validation Rules" },
  { key: "record-locking", label: "Record Locking" },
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

const INITIAL_FIELDS = [
  {
    id: "vcf-1",
    label: "Vendor Credit#",
    dataType: "Text Box (Single Line)",
    mandatory: false,
    showInPdf: true,
    status: "Active",
    system: true,
  },
  {
    id: "vcf-2",
    label: "Reference#",
    dataType: "Text Box (Single Line)",
    mandatory: false,
    showInPdf: true,
    status: "Active",
    system: true,
  },
  {
    id: "vcf-3",
    label: "Terms & Conditions",
    dataType: "Text Box (Multi-line)",
    mandatory: false,
    showInPdf: true,
    status: "Active",
    system: true,
  },
];

const APPROVAL_OPTIONS = [
  {
    key: "none",
    title: "No Approval",
    description:
      "Create Vendor Credits and perform further actions without approval.",
  },
  {
    key: "simple",
    title: "Simple Approval",
    description:
      "Any user with approve permission can approve the Vendor Credits.",
  },
  {
    key: "multi",
    title: "Multi-Level Approval",
    description:
      "Set many levels of approval. The Vendor Credits will be approved only when all the approvers approve.",
  },
  {
    key: "custom",
    title: "Custom Approval",
    description:
      "Create a customized approval flow by adding one or more criteria.",
  },
];

const VendorCreditsSettings = () => {
  const [activeTab, setActiveTab] = useState("approvals");

  // 1. Approvals
  const [approvalType, setApprovalType] = useState("none");

  // 2. Fields
  const [fields, setFields] = useState(INITIAL_FIELDS);
  const [fieldModal, setFieldModal] = useState(null);

  // 3. Validation Rules
  const [validationRules, setValidationRules] = useState([]);
  const [validationModal, setValidationModal] = useState(null);

  // 4. Record Locking
  const [lockRules, setLockRules] = useState([]);
  const [lockModal, setLockModal] = useState(null);

  // 5. Buttons
  const [buttonLocation, setButtonLocation] = useState("All");
  const [buttons, setButtons] = useState([]);
  const [buttonModal, setButtonModal] = useState(null);

  // 6. Related Lists
  const [relatedLists, setRelatedLists] = useState([]);
  const [listModal, setListModal] = useState(null);

  const filteredButtons = useMemo(() => {
    if (buttonLocation === "All") return buttons;
    return buttons.filter((b) => b.location === buttonLocation);
  }, [buttons, buttonLocation]);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-4 pb-2">
        <h1 className="text-base font-semibold text-gray-900">Vendor Credits</h1>

        {activeTab === "fields" && (
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-green-600">
              Custom Fields Usage: {fields.filter((f) => !f.system).length}/135
            </span>
            <PrimaryButton
              type="button"
              onClick={() =>
                setFieldModal({
                  label: "",
                  dataType: DATA_TYPES[0],
                  mandatory: false,
                  showInPdf: false,
                })
              }
              className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              New Field
            </PrimaryButton>
          </div>
        )}

        {activeTab === "validation-rules" && (
          <PrimaryButton
            type="button"
            onClick={() =>
              setValidationModal({
                name: "",
                field: "Vendor Credit#",
                condition: "Is Empty",
                message: "",
              })
            }
            className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            New Validation Rule
          </PrimaryButton>
        )}

        {activeTab === "record-locking" && (
          <PrimaryButton
            type="button"
            onClick={() =>
              setLockModal({
                name: "",
                lockWhen: "Status is Closed",
                allowAdmin: true,
              })
            }
            className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            New
          </PrimaryButton>
        )}

        {activeTab === "buttons" && (
          <PrimaryButton
            type="button"
            onClick={() =>
              setButtonModal({
                name: "",
                permission: "All Users",
                location: "Details Page",
              })
            }
            className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            New Button
          </PrimaryButton>
        )}

        {activeTab === "related-lists" && (
          <PrimaryButton
            type="button"
            onClick={() =>
              setListModal({
                name: "",
                module: "Bills",
                visibility: "All Users",
              })
            }
            className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            New Related List
          </PrimaryButton>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 overflow-x-auto border-b border-gray-200 px-6">
        {TABS.map((t) => {
          const isActive = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`whitespace-nowrap border-b-2 py-2.5 text-xs font-medium transition-colors ${
                isActive
                  ? "border-green-500 text-green-700"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. Approvals */}
      {activeTab === "approvals" && (
        <div className="p-6 space-y-5">
          <div className="space-y-3">
            <h2 className="text-xs font-semibold text-gray-700">
              Approval Type
            </h2>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {APPROVAL_OPTIONS.map((opt) => {
                const selected = approvalType === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setApprovalType(opt.key)}
                    className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all ${
                      selected
                        ? "border-green-500 bg-green-50/50 ring-1 ring-green-500/30"
                        : "border-gray-200 bg-gray-50/60 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? "border-green-500 bg-green-500"
                            : "border-gray-300 bg-white"
                        }`}
                      >
                        {selected && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <span className="text-xs font-semibold text-gray-900">
                        {opt.title}
                      </span>
                    </div>
                    <p className="mt-2 pl-6 text-xs leading-relaxed text-gray-500">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <PrimaryButton
              type="button"
              onClick={() =>
                toast.success("Vendor Credits approval settings saved.")
              }
              className="!px-4 !py-1.5 !text-xs"
            >
              Save
            </PrimaryButton>
          </div>
        </div>
      )}

      {/* 2. Fields */}
      {activeTab === "fields" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-50 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-6 py-3">Field Name</th>
                <th className="px-4 py-3">Data Type</th>
                <th className="px-4 py-3">Mandatory</th>
                <th className="px-4 py-3">Show in All PDFs</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {fields.map((f) => (
                <tr key={f.id} className="hover:bg-gray-50/60">
                  <td className="px-6 py-3 font-medium text-gray-800">
                    <div className="flex items-center gap-2">
                      {f.system && (
                        <Lock className="h-3.5 w-3.5 text-gray-400" />
                      )}
                      <span>{f.label}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{f.dataType}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {f.mandatory ? "Yes" : "No"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {f.showInPdf ? "Yes" : "No"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700">
                      {f.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-right">
                    {!f.system && (
                      <button
                        type="button"
                        onClick={() =>
                          setFields((prev) => prev.filter((x) => x.id !== f.id))
                        }
                        className="text-gray-400 hover:text-red-500"
                        title="Delete field"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 3. Validation Rules */}
      {activeTab === "validation-rules" && (
        <div className="p-6">
          {validationRules.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/50 py-14 text-center">
              <FileText className="h-8 w-8 text-gray-300" />
              <p className="mt-3 text-sm font-medium text-gray-700">
                No validation rules configured
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Create rules to validate Vendor Credit fields before saving.
              </p>
              <PrimaryButton
                type="button"
                onClick={() =>
                  setValidationModal({
                    name: "",
                    field: "Vendor Credit#",
                    condition: "Is Empty",
                    message: "",
                  })
                }
                className="mt-4 !px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                New Validation Rule
              </PrimaryButton>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-gray-200 bg-gray-50 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-2.5">Rule Name</th>
                    <th className="px-4 py-2.5">Field</th>
                    <th className="px-4 py-2.5">Condition</th>
                    <th className="px-4 py-2.5">Error Message</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {validationRules.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-2.5 font-medium text-gray-800">
                        {r.name}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">{r.field}</td>
                      <td className="px-4 py-2.5 text-gray-600">
                        {r.condition}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">{r.message}</td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setValidationRules((prev) =>
                              prev.filter((x) => x.id !== r.id)
                            )
                          }
                          className="text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 4. Record Locking */}
      {activeTab === "record-locking" && (
        <div className="p-6">
          {lockRules.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/50 py-14 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-600">
                <Lock className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-gray-700">
                No record locking rules
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Prevent unauthorized edits by locking Vendor Credits based on
                status or criteria.
              </p>
              <PrimaryButton
                type="button"
                onClick={() =>
                  setLockModal({
                    name: "",
                    lockWhen: "Status is Closed",
                    allowAdmin: true,
                  })
                }
                className="mt-4 !px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                New Lock Rule
              </PrimaryButton>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-gray-200 bg-gray-50 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-2.5">Rule Name</th>
                    <th className="px-4 py-2.5">Lock Condition</th>
                    <th className="px-4 py-2.5">Admin Override</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {lockRules.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-2.5 font-medium text-gray-800">
                        {l.name}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">
                        {l.lockWhen}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">
                        {l.allowAdmin ? "Allowed" : "Restricted"}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setLockRules((prev) =>
                              prev.filter((x) => x.id !== l.id)
                            )
                          }
                          className="text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 5. Buttons */}
      {activeTab === "buttons" && (
        <div className="space-y-4 p-6">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-600">
              Location :
            </span>
            <Select
              value={buttonLocation}
              onChange={(e) => setButtonLocation(e.target.value)}
              className="!w-44 !py-1.5 !text-xs"
            >
              <option value="All">All</option>
              <option value="Details Page">Details Page</option>
              <option value="List Page">List Page</option>
            </Select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-gray-200 bg-gray-50 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-2.5">Button Name</th>
                  <th className="px-4 py-2.5">Access Permission</th>
                  <th className="px-4 py-2.5">Location</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredButtons.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-12 text-center text-xs text-gray-500"
                    >
                      Create buttons which perform actions set by you.
                    </td>
                  </tr>
                ) : (
                  filteredButtons.map((b) => (
                    <tr key={b.id}>
                      <td className="px-4 py-2.5 font-medium text-gray-800">
                        {b.name}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">
                        {b.permission}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">
                        {b.location}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setButtons((prev) =>
                              prev.filter((x) => x.id !== b.id)
                            )
                          }
                          className="text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. Related Lists */}
      {activeTab === "related-lists" && (
        <div className="p-6">
          {relatedLists.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/50 py-14 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-600">
                <Layers className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-gray-700">
                No related lists added
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Display custom related data alongside Vendor Credit records.
              </p>
              <PrimaryButton
                type="button"
                onClick={() =>
                  setListModal({
                    name: "",
                    module: "Bills",
                    visibility: "All Users",
                  })
                }
                className="mt-4 !px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                New Related List
              </PrimaryButton>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-gray-200 bg-gray-50 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-2.5">List Name</th>
                    <th className="px-4 py-2.5">Module</th>
                    <th className="px-4 py-2.5">Visibility</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {relatedLists.map((rl) => (
                    <tr key={rl.id}>
                      <td className="px-4 py-2.5 font-medium text-gray-800">
                        {rl.name}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">{rl.module}</td>
                      <td className="px-4 py-2.5 text-gray-600">
                        {rl.visibility}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setRelatedLists((prev) =>
                              prev.filter((x) => x.id !== rl.id)
                            )
                          }
                          className="text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal: New Field */}
      {fieldModal && (
        <ModalShell
          title="New Custom Field"
          onClose={() => setFieldModal(null)}
        >
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Label Name
              </label>
              <Input
                value={fieldModal.label}
                onChange={(e) =>
                  setFieldModal((p) => ({ ...p, label: e.target.value }))
                }
                placeholder="e.g. Return Reason"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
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
                  setFieldModal((p) => ({ ...p, mandatory: e.target.checked }))
                }
                className="h-4 w-4 rounded border-gray-300 accent-green-600"
              />
              Mandatory
            </label>
            <label className="flex items-center gap-2 text-xs text-gray-700">
              <input
                type="checkbox"
                checked={fieldModal.showInPdf}
                onChange={(e) =>
                  setFieldModal((p) => ({ ...p, showInPdf: e.target.checked }))
                }
                className="h-4 w-4 rounded border-gray-300 accent-green-600"
              />
              Show in All PDFs
            </label>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <GhostButton type="button" onClick={() => setFieldModal(null)}>
              Cancel
            </GhostButton>
            <PrimaryButton
              type="button"
              onClick={() => {
                if (!fieldModal.label.trim()) {
                  toast.error("Please enter a field label.");
                  return;
                }
                setFields((prev) => [
                  ...prev,
                  {
                    id: `vcf-${Date.now()}`,
                    label: fieldModal.label.trim(),
                    dataType: fieldModal.dataType,
                    mandatory: fieldModal.mandatory,
                    showInPdf: fieldModal.showInPdf,
                    status: "Active",
                    system: false,
                  },
                ]);
                setFieldModal(null);
                toast.success("Custom field added.");
              }}
            >
              Save
            </PrimaryButton>
          </div>
        </ModalShell>
      )}

      {/* Modal: New Validation Rule */}
      {validationModal && (
        <ModalShell
          title="New Validation Rule"
          onClose={() => setValidationModal(null)}
        >
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Rule Name
              </label>
              <Input
                value={validationModal.name}
                onChange={(e) =>
                  setValidationModal((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Require Reference Number"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Field
              </label>
              <Select
                value={validationModal.field}
                onChange={(e) =>
                  setValidationModal((p) => ({ ...p, field: e.target.value }))
                }
              >
                <option value="Vendor Credit#">Vendor Credit#</option>
                <option value="Reference#">Reference#</option>
                <option value="Terms & Conditions">Terms & Conditions</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Condition
              </label>
              <Select
                value={validationModal.condition}
                onChange={(e) =>
                  setValidationModal((p) => ({
                    ...p,
                    condition: e.target.value,
                  }))
                }
              >
                <option value="Is Empty">Is Empty</option>
                <option value="Greater Than">Greater Than</option>
                <option value="Less Than">Less Than</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Error Message
              </label>
              <Input
                value={validationModal.message}
                onChange={(e) =>
                  setValidationModal((p) => ({ ...p, message: e.target.value }))
                }
                placeholder="Enter error message shown to user"
              />
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <GhostButton
              type="button"
              onClick={() => setValidationModal(null)}
            >
              Cancel
            </GhostButton>
            <PrimaryButton
              type="button"
              onClick={() => {
                if (!validationModal.name.trim()) {
                  toast.error("Please enter a rule name.");
                  return;
                }
                setValidationRules((prev) => [
                  ...prev,
                  { id: `vcr-${Date.now()}`, ...validationModal },
                ]);
                setValidationModal(null);
                toast.success("Validation rule added.");
              }}
            >
              Save
            </PrimaryButton>
          </div>
        </ModalShell>
      )}

      {/* Modal: New Lock Rule */}
      {lockModal && (
        <ModalShell
          title="New Record Locking Rule"
          onClose={() => setLockModal(null)}
        >
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Rule Name
              </label>
              <Input
                value={lockModal.name}
                onChange={(e) =>
                  setLockModal((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Lock Closed Vendor Credits"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Lock When
              </label>
              <Select
                value={lockModal.lockWhen}
                onChange={(e) =>
                  setLockModal((p) => ({ ...p, lockWhen: e.target.value }))
                }
              >
                <option value="Status is Closed">Status is Closed</option>
                <option value="Status is Open">Status is Open</option>
              </Select>
            </div>
            <label className="flex items-center gap-2 text-xs text-gray-700">
              <input
                type="checkbox"
                checked={lockModal.allowAdmin}
                onChange={(e) =>
                  setLockModal((p) => ({ ...p, allowAdmin: e.target.checked }))
                }
                className="h-4 w-4 rounded border-gray-300 accent-green-600"
              />
              Allow Admins to edit locked records
            </label>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <GhostButton type="button" onClick={() => setLockModal(null)}>
              Cancel
            </GhostButton>
            <PrimaryButton
              type="button"
              onClick={() => {
                if (!lockModal.name.trim()) {
                  toast.error("Please enter a rule name.");
                  return;
                }
                setLockRules((prev) => [
                  ...prev,
                  { id: `vcl-${Date.now()}`, ...lockModal },
                ]);
                setLockModal(null);
                toast.success("Record locking rule added.");
              }}
            >
              Save
            </PrimaryButton>
          </div>
        </ModalShell>
      )}

      {/* Modal: New Button */}
      {buttonModal && (
        <ModalShell title="New Custom Button" onClose={() => setButtonModal(null)}>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Button Name
              </label>
              <Input
                value={buttonModal.name}
                onChange={(e) =>
                  setButtonModal((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Apply to Bill"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Location
              </label>
              <Select
                value={buttonModal.location}
                onChange={(e) =>
                  setButtonModal((p) => ({ ...p, location: e.target.value }))
                }
              >
                <option value="Details Page">Details Page</option>
                <option value="List Page">List Page</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Access Permission
              </label>
              <Select
                value={buttonModal.permission}
                onChange={(e) =>
                  setButtonModal((p) => ({ ...p, permission: e.target.value }))
                }
              >
                <option value="All Users">All Users</option>
                <option value="Admins Only">Admins Only</option>
              </Select>
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <GhostButton type="button" onClick={() => setButtonModal(null)}>
              Cancel
            </GhostButton>
            <PrimaryButton
              type="button"
              onClick={() => {
                if (!buttonModal.name.trim()) {
                  toast.error("Please enter a button name.");
                  return;
                }
                setButtons((prev) => [
                  ...prev,
                  { id: `vcb-${Date.now()}`, ...buttonModal },
                ]);
                setButtonModal(null);
                toast.success("Custom button added.");
              }}
            >
              Save
            </PrimaryButton>
          </div>
        </ModalShell>
      )}

      {/* Modal: New Related List */}
      {listModal && (
        <ModalShell title="New Related List" onClose={() => setListModal(null)}>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Related List Name
              </label>
              <Input
                value={listModal.name}
                onChange={(e) =>
                  setListModal((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Linked Bills"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Module
              </label>
              <Select
                value={listModal.module}
                onChange={(e) =>
                  setListModal((p) => ({ ...p, module: e.target.value }))
                }
              >
                <option value="Bills">Bills</option>
                <option value="Purchase Orders">Purchase Orders</option>
                <option value="Payments Made">Payments Made</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Visibility
              </label>
              <Select
                value={listModal.visibility}
                onChange={(e) =>
                  setListModal((p) => ({ ...p, visibility: e.target.value }))
                }
              >
                <option value="All Users">All Users</option>
                <option value="Admins Only">Admins Only</option>
              </Select>
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <GhostButton type="button" onClick={() => setListModal(null)}>
              Cancel
            </GhostButton>
            <PrimaryButton
              type="button"
              onClick={() => {
                if (!listModal.name.trim()) {
                  toast.error("Please enter a related list name.");
                  return;
                }
                setRelatedLists((prev) => [
                  ...prev,
                  { id: `vcrl-${Date.now()}`, ...listModal },
                ]);
                setListModal(null);
                toast.success("Related list added.");
              }}
            >
              Save
            </PrimaryButton>
          </div>
        </ModalShell>
      )}
    </div>
  );
};

const ModalShell = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-xl">
      <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {children}
    </div>
  </div>
);

export default VendorCreditsSettings;
