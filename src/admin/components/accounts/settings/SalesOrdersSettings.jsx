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
  { key: "preferences", label: "Preferences" },
  { key: "approvals", label: "Approvals" },
  { key: "fields", label: "Fields" },
  { key: "validation-rules", label: "Validation Rules" },
  { key: "record-locking", label: "Record Locking" },
  { key: "statuses", label: "Statuses" },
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
  { id: "sof-1", label: "Sales Order#", dataType: "Text Box (Single Line)", mandatory: false, showInPdf: true, status: "Active", system: true },
  { id: "sof-2", label: "Reference#", dataType: "Text Box (Single Line)", mandatory: false, showInPdf: true, status: "Active", system: true },
  { id: "sof-3", label: "Salesperson", dataType: "Text Box (Single Line)", mandatory: false, showInPdf: true, status: "Active", system: true },
  { id: "sof-4", label: "Terms & Conditions", dataType: "Text Box (Multi-line)", mandatory: false, showInPdf: true, status: "Active", system: true },
];

const SalesOrdersSettings = () => {
  const [activeTab, setActiveTab] = useState("preferences");

  // 1. Preferences state
  const [updateInvoiceFields, setUpdateInvoiceFields] = useState({
    address: true,
    customerNotes: false,
    termsAndConditions: false,
  });
  const [closeCondition, setCloseCondition] = useState("invoice");
  const [restrictClosedEdit, setRestrictClosedEdit] = useState(false);
  const [termsAndConditions, setTermsAndConditions] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");

  // 2. Approvals
  const [approvalType, setApprovalType] = useState("none");

  // 3. Fields
  const [fields, setFields] = useState(INITIAL_FIELDS);
  const [fieldModal, setFieldModal] = useState(null);

  // 4. Validation Rules
  const [validationRules, setValidationRules] = useState([]);
  const [validationModal, setValidationModal] = useState(null);

  // 5. Record Locking
  const [lockRules, setLockRules] = useState([]);
  const [lockModal, setLockModal] = useState(null);

  // 6. Statuses
  const [statuses, setStatuses] = useState([]);
  const [statusModal, setStatusModal] = useState(null);

  // 7. Buttons
  const [buttonLocation, setButtonLocation] = useState("All");
  const [buttons, setButtons] = useState([]);
  const [buttonModal, setButtonModal] = useState(null);

  // 8. Related Lists
  const [relatedLists, setRelatedLists] = useState([]);
  const [listModal, setListModal] = useState(null);

  const filteredButtons = useMemo(() => {
    if (buttonLocation === "All") return buttons;
    return buttons.filter((b) => b.location === buttonLocation);
  }, [buttons, buttonLocation]);

  const handleSavePreferences = (e) => {
    e.preventDefault();
    toast.success("Sales Orders preferences saved.");
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-4 pb-2">
        <h1 className="text-base font-semibold text-gray-900">
          Sales Orders
        </h1>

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
              setValidationModal({ name: "", condition: "" })
            }
            className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            New Validation Rule
          </PrimaryButton>
        )}

        {activeTab === "statuses" && (
          <PrimaryButton
            type="button"
            onClick={() =>
              setStatusModal({ name: "", parentStatus: "Open" })
            }
            className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            New Status
          </PrimaryButton>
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

      {/* TAB 1: Preferences */}
      {activeTab === "preferences" && (
        <form
          onSubmit={handleSavePreferences}
          className="p-6 max-w-3xl space-y-6"
        >
          {/* Fields to update in Invoices */}
          <div className="space-y-2.5 pb-5 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-900">
              Which of the following fields of Sales Orders do you want to
              update in the respective Invoices?
            </h2>
            <div className="space-y-2 pt-1">
              {[
                { key: "address", label: "Address" },
                { key: "customerNotes", label: "Customer Notes" },
                { key: "termsAndConditions", label: "Terms & Conditions" },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-2.5 text-xs text-gray-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={updateInvoiceFields[item.key]}
                    onChange={(e) =>
                      setUpdateInvoiceFields((p) => ({
                        ...p,
                        [item.key]: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </div>

          {/* When should Sales Orders be closed */}
          <div className="space-y-3 pb-5 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-900">
              When do you want your Sales Orders to be closed?
            </h2>
            <div className="space-y-2 pt-1">
              {[
                { value: "invoice", label: "When invoice is created" },
                { value: "shipment", label: "When shipment is fulfilled" },
                {
                  value: "both",
                  label: "When shipment is fulfilled and invoice is created",
                },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-2.5 text-xs text-gray-700 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="soCloseCondition"
                    checked={closeCondition === opt.value}
                    onChange={() => setCloseCondition(opt.value)}
                    className="h-3.5 w-3.5 text-green-600 focus:ring-green-500"
                  />
                  {opt.label}
                </label>
              ))}
            </div>

            <label className="flex items-center gap-2.5 text-xs text-gray-700 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={restrictClosedEdit}
                onChange={(e) => setRestrictClosedEdit(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              Restrict closed sales orders from being edited
            </label>
          </div>

          {/* Terms & Conditions */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1.5">
              Terms &amp; Conditions
            </label>
            <textarea
              rows={5}
              value={termsAndConditions}
              onChange={(e) => setTermsAndConditions(e.target.value)}
              placeholder="Enter the terms and conditions of your business to be displayed in your transaction"
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 placeholder:text-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
            />
          </div>

          {/* Customer Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1.5">
              Customer Notes
            </label>
            <textarea
              rows={4}
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="Enter any notes to be displayed in your transaction"
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 placeholder:text-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
            />
          </div>

          <div className="pt-1">
            <PrimaryButton type="submit">Save</PrimaryButton>
          </div>
        </form>
      )}

      {/* TAB 2: Approvals */}
      {activeTab === "approvals" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            toast.success("Sales Orders approval settings saved.");
          }}
          className="p-6 max-w-5xl space-y-5"
        >
          <p className="text-xs font-medium text-gray-700">Approval Type</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                value: "none",
                label: "No Approval",
                desc: "Create Sales Order and perform further actions without approval.",
              },
              {
                value: "simple",
                label: "Simple Approval",
                desc: "Any user with approve permission can approve the Sales Order.",
              },
              {
                value: "multi",
                label: "Multi-Level Approval",
                desc: "Set many levels of approval for sales orders.",
              },
              {
                value: "custom",
                label: "Custom Approval",
                desc: "Create a customized approval flow using criteria.",
              },
            ].map((opt) => {
              const selected = approvalType === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex flex-col gap-1.5 rounded-xl border p-4 cursor-pointer transition-colors ${
                    selected
                      ? "border-green-400 bg-green-50/40"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="soApproval"
                      checked={selected}
                      onChange={() => setApprovalType(opt.value)}
                      className="h-3.5 w-3.5 text-green-600 focus:ring-green-500"
                    />
                    <span className="text-xs font-semibold text-gray-900">
                      {opt.label}
                    </span>
                  </div>
                  <p className="pl-5 text-[11px] leading-relaxed text-gray-500">
                    {opt.desc}
                  </p>
                </label>
              );
            })}
          </div>
          <div className="border-t border-gray-100 pt-4">
            <PrimaryButton type="submit">Save</PrimaryButton>
          </div>
        </form>
      )}

      {/* TAB 3: Fields */}
      {activeTab === "fields" && (
        <div className="overflow-x-auto min-h-[360px]">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-6 py-2.5 w-[26%]">Field Name</th>
                <th className="px-4 py-2.5 w-[24%]">Data Type</th>
                <th className="px-4 py-2.5 w-[16%]">Mandatory</th>
                <th className="px-4 py-2.5 w-[16%]">Show in All PDFs</th>
                <th className="px-4 py-2.5 w-[10%]">Status</th>
                {fields.some((f) => !f.system) && (
                  <th className="px-6 py-2.5 w-[8%] text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {fields.map((f) => (
                <tr key={f.id} className="hover:bg-gray-50/70">
                  <td className="px-6 py-3 font-medium text-gray-800">
                    <span className="inline-flex items-center gap-2">
                      {f.system && (
                        <Lock className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                      )}
                      <span className={f.system ? "" : "text-green-600"}>
                        {f.label}
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    {f.dataType}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    {f.mandatory ? "Yes" : "No"}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    {f.showInPdf ? "Yes" : "No"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                      {f.status}
                    </span>
                  </td>
                  {fields.some((item) => !item.system) && (
                    <td className="px-6 py-3 text-right">
                      {!f.system && (
                        <button
                          type="button"
                          onClick={() =>
                            setFields((p) => p.filter((x) => x.id !== f.id))
                          }
                          className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: Validation Rules */}
      {activeTab === "validation-rules" && (
        <div className="overflow-x-auto min-h-[360px]">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-6 py-2.5">Rule Name</th>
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
                        onClick={() =>
                          setValidationRules((p) =>
                            p.filter((x) => x.id !== vr.id)
                          )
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
                    There are no validation rules configured for Sales Orders.
                  </td>
                </tr>
              </tbody>
            )}
          </table>
        </div>
      )}

      {/* TAB 5: Record Locking */}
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
                Control updates to sales orders after they are locked to prevent
                accidental changes.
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

      {/* TAB 6: Statuses */}
      {activeTab === "statuses" && (
        <div className="overflow-x-auto min-h-[360px]">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-6 py-2.5">Status Name</th>
                <th className="px-4 py-2.5">Consider As</th>
                <th className="px-4 py-2.5">Status</th>
                {statuses.length > 0 && (
                  <th className="px-6 py-2.5 text-right">Actions</th>
                )}
              </tr>
            </thead>
            {statuses.length > 0 ? (
              <tbody className="divide-y divide-gray-100 text-sm">
                {statuses.map((st) => (
                  <tr key={st.id} className="hover:bg-gray-50/70">
                    <td className="px-6 py-3 font-medium text-green-600">
                      {st.name}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {st.parentStatus}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                        Active
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setStatuses((p) => p.filter((x) => x.id !== st.id))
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
                    There are no custom statuses configured for Sales Orders.
                  </td>
                </tr>
              </tbody>
            )}
          </table>
        </div>
      )}

      {/* TAB 7: Buttons */}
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

      {/* TAB 8: Related Lists */}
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

      {/* Modals */}
      {fieldModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">New Field</h3>
              <button
                type="button"
                onClick={() => setFieldModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!fieldModal.label.trim()) return;
                setFields((p) => [
                  ...p,
                  {
                    id: `so-cf-${Date.now()}`,
                    label: fieldModal.label.trim(),
                    dataType: fieldModal.dataType,
                    mandatory: fieldModal.mandatory,
                    showInPdf: false,
                    status: "Active",
                    system: false,
                  },
                ]);
                setFieldModal(null);
                toast.success("Field added.");
              }}
              className="p-5 space-y-4"
            >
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
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!validationModal.name.trim()) return;
                setValidationRules((p) => [
                  ...p,
                  {
                    id: `so-vr-${Date.now()}`,
                    name: validationModal.name.trim(),
                    condition: validationModal.condition.trim(),
                    status: "Active",
                  },
                ]);
                setValidationModal(null);
                toast.success("Validation rule added.");
              }}
              className="p-5 space-y-4"
            >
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
                  Condition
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
                  { id: `so-lock-${Date.now()}`, name: lockModal.name.trim() },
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

      {statusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                New Custom Status
              </h3>
              <button
                type="button"
                onClick={() => setStatusModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!statusModal.name.trim()) return;
                setStatuses((p) => [
                  ...p,
                  {
                    id: `so-st-${Date.now()}`,
                    name: statusModal.name.trim(),
                    parentStatus: statusModal.parentStatus,
                  },
                ]);
                setStatusModal(null);
                toast.success("Custom status added.");
              }}
              className="p-5 space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Status Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={statusModal.name}
                  onChange={(e) =>
                    setStatusModal((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Ready for Dispatch"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Consider As
                </label>
                <Select
                  value={statusModal.parentStatus}
                  onChange={(e) =>
                    setStatusModal((p) => ({
                      ...p,
                      parentStatus: e.target.value,
                    }))
                  }
                >
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                </Select>
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setStatusModal(null)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Save</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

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
                    id: `so-btn-${Date.now()}`,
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
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!listModal.name.trim()) return;
                setRelatedLists((p) => [
                  ...p,
                  { id: `so-rl-${Date.now()}`, name: listModal.name.trim() },
                ]);
                setListModal(null);
                toast.success("Related list created.");
              }}
              className="p-5 space-y-4"
            >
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

export default SalesOrdersSettings;
