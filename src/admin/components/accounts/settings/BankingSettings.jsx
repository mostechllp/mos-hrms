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
  { key: "deposit-fields", label: "Deposit Fields" },
  { key: "transfer-fund-fields", label: "Transfer Fund Fields" },
  { key: "deposit-validation", label: "Deposit Validation Rules" },
];

const DATA_TYPES = [
  "Text Box (Single Line)",
  "Number",
  "Decimal",
  "Date",
  "Dropdown",
  "Checkbox",
];

const BankingSettings = () => {
  const [activeTab, setActiveTab] = useState("deposit-fields");

  const [fieldsByTab, setFieldsByTab] = useState({
    "deposit-fields": [],
    "transfer-fund-fields": [],
  });
  const [fieldModal, setFieldModal] = useState(null);

  const [validationRules, setValidationRules] = useState([]);
  const [validationModal, setValidationModal] = useState(null);

  const isFieldTab =
    activeTab === "deposit-fields" || activeTab === "transfer-fund-fields";

  const handleSaveField = (e) => {
    e.preventDefault();
    if (!fieldModal.label.trim()) {
      toast.error("Field name is required.");
      return;
    }
    if (fieldModal.mode === "create") {
      setFieldsByTab((prev) => ({
        ...prev,
        [fieldModal.target]: [
          ...(prev[fieldModal.target] || []),
          {
            id: `bank-cf-${Date.now()}`,
            label: fieldModal.label.trim(),
            dataType: fieldModal.dataType,
            mandatory: fieldModal.mandatory,
            status: "Active",
          },
        ],
      }));
      toast.success("Custom field created.");
    } else {
      setFieldsByTab((prev) => ({
        ...prev,
        [fieldModal.target]: (prev[fieldModal.target] || []).map((f) =>
          f.id === fieldModal.id
            ? {
                ...f,
                label: fieldModal.label.trim(),
                dataType: fieldModal.dataType,
                mandatory: fieldModal.mandatory,
              }
            : f
        ),
      }));
      toast.success("Custom field updated.");
    }
    setFieldModal(null);
  };

  const handleSaveValidation = (e) => {
    e.preventDefault();
    if (!validationModal.name.trim() || !validationModal.condition.trim()) {
      toast.error("Rule name and condition are required.");
      return;
    }
    setValidationRules((prev) => [
      ...prev,
      {
        id: `bank-vr-${Date.now()}`,
        name: validationModal.name.trim(),
        field: validationModal.field,
        condition: validationModal.condition.trim(),
        status: "Active",
      },
    ]);
    setValidationModal(null);
    toast.success("Validation rule added.");
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-4 pb-2">
        <h1 className="text-base font-semibold text-gray-900">Banking</h1>

        {isFieldTab ? (
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-green-600">
              Custom Fields Usage: {(fieldsByTab[activeTab] || []).length}/135
            </span>
            <PrimaryButton
              type="button"
              onClick={() =>
                setFieldModal({
                  mode: "create",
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
        ) : (
          <PrimaryButton
            type="button"
            onClick={() =>
              setValidationModal({
                name: "",
                field: "Amount",
                condition: "",
              })
            }
            className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            New Validation Rule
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

      {/* Deposit Fields & Transfer Fund Fields */}
      {isFieldTab && (
        <div className="overflow-x-auto min-h-[380px]">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-6 py-2.5 w-[32%]">Field Name</th>
                <th className="px-4 py-2.5 w-[28%]">Data Type</th>
                <th className="px-4 py-2.5 w-[18%]">Mandatory</th>
                <th className="px-4 py-2.5 w-[12%]">Status</th>
                {(fieldsByTab[activeTab] || []).length > 0 && (
                  <th className="px-6 py-2.5 w-[10%] text-right">Actions</th>
                )}
              </tr>
            </thead>
            {(fieldsByTab[activeTab] || []).length > 0 ? (
              <tbody className="divide-y divide-gray-100 text-sm">
                {(fieldsByTab[activeTab] || []).map((f) => (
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
                            setFieldModal({
                              mode: "edit",
                              target: activeTab,
                              ...f,
                            })
                          }
                          className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFieldsByTab((p) => ({
                              ...p,
                              [activeTab]: p[activeTab].filter(
                                (x) => x.id !== f.id
                              ),
                            }));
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

      {/* Deposit Validation Rules */}
      {activeTab === "deposit-validation" && (
        <div className="overflow-x-auto min-h-[380px]">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-6 py-2.5">Rule Name</th>
                <th className="px-4 py-2.5">Field</th>
                <th className="px-4 py-2.5">Condition</th>
                <th className="px-4 py-2.5">Status</th>
                {validationRules.length > 0 && (
                  <th className="px-6 py-2.5 text-right">Actions</th>
                )}
              </tr>
            </thead>
            {validationRules.length > 0 ? (
              <tbody className="divide-y divide-gray-100 text-sm">
                {validationRules.map((vr) => (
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
                        onClick={() => {
                          setValidationRules((p) =>
                            p.filter((x) => x.id !== vr.id)
                          );
                          toast.success("Validation rule deleted.");
                        }}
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
                    There are no validation rules configured for Deposits.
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

      {/* Validation Rule Modal */}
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
                  Field
                </label>
                <Select
                  value={validationModal.field}
                  onChange={(e) =>
                    setValidationModal((p) => ({ ...p, field: e.target.value }))
                  }
                >
                  <option value="Amount">Amount</option>
                  <option value="Reference#">Reference#</option>
                  <option value="Deposit To">Deposit To</option>
                </Select>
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
                  placeholder="e.g. Amount must be greater than 0"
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
    </div>
  );
};

export default BankingSettings;
