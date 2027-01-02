import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  FileText,
  Info,
  Layers,
  Lock,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Select,
} from "./FormPrimitives";

const TABS = [
  { key: "preferences", label: "Preferences" },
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

const ItemsSettings = () => {
  const [activeTab, setActiveTab] = useState("preferences");

  // 1. Preferences state
  const [decimalRate, setDecimalRate] = useState("2");
  const [valuationMethod, setValuationMethod] = useState(
    "FIFO (First In, First Out)"
  );
  const [allowDuplicateNames, setAllowDuplicateNames] = useState(false);
  const [enhancedSearch, setEnhancedSearch] = useState(false);
  const [enablePriceLists, setEnablePriceLists] = useState(false);
  const [enableInventory, setEnableInventory] = useState(false);
  const [inventoryStartDate, setInventoryStartDate] = useState("2027-01-01");

  // 2. Fields state
  const [fields, setFields] = useState([
    {
      id: "sku",
      label: "SKU",
      dataType: "Text Box (Single Line)",
      mandatory: false,
      status: "Active",
      system: true,
    },
  ]);
  const [fieldModal, setFieldModal] = useState(null);

  // 3. Validation Rules state
  const [validationRules, setValidationRules] = useState([]);
  const [validationModal, setValidationModal] = useState(null);

  // 4. Record Locking state
  const [lockRules, setLockRules] = useState([]);
  const [lockModal, setLockModal] = useState(null);

  // 5. Buttons state
  const [buttonLocation, setButtonLocation] = useState("All");
  const [customButtons, setCustomButtons] = useState([]);
  const [buttonModal, setButtonModal] = useState(null);

  // 6. Related Lists state
  const [relatedLists, setRelatedLists] = useState([]);
  const [listModal, setListModal] = useState(null);

  const filteredButtons = useMemo(() => {
    if (buttonLocation === "All") return customButtons;
    return customButtons.filter((b) => b.location === buttonLocation);
  }, [customButtons, buttonLocation]);

  const handleSavePreferences = (e) => {
    e.preventDefault();
    toast.success("Item preferences saved.");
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
          id: `item-cf-${Date.now()}`,
          label: fieldModal.label.trim(),
          dataType: fieldModal.dataType,
          mandatory: fieldModal.mandatory,
          status: "Active",
          system: false,
        },
      ]);
      toast.success("Item field created.");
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
      toast.success("Item field updated.");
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
        id: `vr-${Date.now()}`,
        name: validationModal.name.trim(),
        field: validationModal.field,
        condition: validationModal.condition.trim(),
        status: "Active",
      },
    ]);
    setValidationModal(null);
    toast.success("Validation rule added.");
  };

  const handleSaveLock = (e) => {
    e.preventDefault();
    if (!lockModal.name.trim()) {
      toast.error("Rule name is required.");
      return;
    }
    setLockRules((prev) => [
      ...prev,
      { id: `ilock-${Date.now()}`, name: lockModal.name.trim() },
    ]);
    setLockModal(null);
    toast.success("Record locking rule added.");
  };

  const handleSaveButton = (e) => {
    e.preventDefault();
    if (!buttonModal.name.trim()) {
      toast.error("Button name is required.");
      return;
    }
    setCustomButtons((prev) => [
      ...prev,
      {
        id: `ibtn-${Date.now()}`,
        name: buttonModal.name.trim(),
        accessPermission: buttonModal.accessPermission,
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
      { id: `irl-${Date.now()}`, name: listModal.name.trim() },
    ]);
    setListModal(null);
    toast.success("Related list created.");
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 pt-4 pb-2">
        <h1 className="text-base font-semibold text-gray-900">Items</h1>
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
          {/* Decimal Rate */}
          <div className="grid grid-cols-1 sm:grid-cols-[240px_1fr] gap-3 items-center pb-5 border-b border-gray-100">
            <label className="text-xs font-medium text-gray-700">
              Set a decimal rate for your item quantity
            </label>
            <Select
              value={decimalRate}
              onChange={(e) => setDecimalRate(e.target.value)}
              className="w-24 !text-xs"
            >
              {["0", "1", "2", "3", "4", "5", "6"].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </Select>
          </div>

          {/* Inventory Valuation Method */}
          <div className="space-y-3 pb-5 border-b border-gray-100">
            <div>
              <h2 className="text-sm font-medium text-gray-900">
                Default Inventory Valuation Method
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                This valuation method will be used by default when creating
                items, variants and composite items.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[240px_1fr] gap-3 items-center pt-1">
              <label className="text-xs font-medium text-gray-700">
                Inventory Valuation Method
              </label>
              <Select
                value={valuationMethod}
                onChange={(e) => setValuationMethod(e.target.value)}
                className="max-w-xs !text-xs"
              >
                <option value="FIFO (First In, First Out)">
                  FIFO (First In, First Out)
                </option>
                <option value="WAC (Weighted Average Cost)">
                  WAC (Weighted Average Cost)
                </option>
              </Select>
            </div>
          </div>

          {/* Duplicate Item Name */}
          <div className="space-y-3 pb-5 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-900">
              Duplicate Item Name
            </h2>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={allowDuplicateNames}
                onChange={(e) => setAllowDuplicateNames(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <div>
                <p className="text-xs font-medium text-gray-800">
                  Allow duplicate item names
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  If you allow duplicate item names, all imports involving items
                  will use SKU as the primary field for mapping.
                </p>
              </div>
            </label>

            <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
              <span>
                Before you enable this option, make{" "}
                <button
                  type="button"
                  onClick={() => setActiveTab("fields")}
                  className="font-medium text-green-700 hover:underline"
                >
                  the SKU field active and mandatory
                </button>
                .
              </span>
            </div>
          </div>

          {/* Enhanced Item Search */}
          <div className="space-y-3 pb-5 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-900">
              Enhanced Item Search
            </h2>
            <label className="flex items-center gap-2.5 text-xs font-medium text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={enhancedSearch}
                onChange={(e) => setEnhancedSearch(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              Enable Enhanced Item Search
            </label>

            <div className="flex items-start gap-2.5 max-w-lg rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
              <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Enabling this option makes it easier to find any item using
                relevant keywords in any order.
              </span>
            </div>
          </div>

          {/* Price Lists */}
          <div className="space-y-2.5 pb-5 border-b border-gray-100">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-medium text-gray-900">Price Lists</h2>
              <Info
                className="h-3.5 w-3.5 text-green-600"
                title="Customize item rates per customer or transaction."
              />
            </div>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={enablePriceLists}
                onChange={(e) => setEnablePriceLists(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <div>
                <p className="text-xs font-medium text-gray-800">
                  Enable Price Lists
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  Price Lists enables you to customise the rates of the items in
                  your sales and purchase transactions.
                </p>
              </div>
            </label>
          </div>

          {/* Inventory */}
          <div className="space-y-3">
            <h2 className="text-sm font-medium text-gray-900">Inventory</h2>
            <label className="flex items-center gap-2.5 text-xs font-medium text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={enableInventory}
                onChange={(e) => setEnableInventory(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              Enable Inventory Tracking
            </label>

            {enableInventory && (
              <div className="grid grid-cols-1 sm:grid-cols-[240px_1fr] gap-3 items-center pt-1">
                <label className="text-xs font-medium text-gray-700">
                  Inventory Start Date
                </label>
                <Input
                  type="date"
                  value={inventoryStartDate}
                  onChange={(e) => setInventoryStartDate(e.target.value)}
                  className="max-w-[180px] !text-xs"
                />
              </div>
            )}
          </div>

          <div className="pt-2">
            <PrimaryButton type="submit">Save</PrimaryButton>
          </div>
        </form>
      )}

      {/* TAB 2: Fields */}
      {activeTab === "fields" && (
        <div>
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-3">
            <span className="text-xs font-medium text-green-600">
              Custom Fields Usage: {fields.filter((f) => !f.system).length}/135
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

          <div className="overflow-x-auto min-h-[340px]">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-6 py-2.5 w-[34%]">Field Name</th>
                  <th className="px-4 py-2.5 w-[26%]">Data Type</th>
                  <th className="px-4 py-2.5 w-[16%]">Mandatory</th>
                  <th className="px-4 py-2.5 w-[12%]">Status</th>
                  <th className="px-6 py-2.5 w-[12%] text-right">Actions</th>
                </tr>
              </thead>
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
                        {!f.system && (
                          <button
                            type="button"
                            onClick={() => {
                              setFields((p) =>
                                p.filter((x) => x.id !== f.id)
                              );
                              toast.success("Field deleted.");
                            }}
                            className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Validation Rules */}
      {activeTab === "validation-rules" && (
        <div>
          <div className="flex items-center justify-end border-b border-gray-100 px-6 py-3">
            <PrimaryButton
              type="button"
              onClick={() =>
                setValidationModal({
                  name: "",
                  field: "Selling Price",
                  condition: "",
                })
              }
              className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              New Validation Rule
            </PrimaryButton>
          </div>
          <div className="overflow-x-auto min-h-[340px]">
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
                      There are no validation rules configured for Items.
                    </td>
                  </tr>
                </tbody>
              )}
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Record Locking */}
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
                Control updates to item records after they are locked to prevent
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

      {/* TAB 5: Buttons */}
      {activeTab === "buttons" && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-3">
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600">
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
            <PrimaryButton
              type="button"
              onClick={() =>
                setButtonModal({
                  name: "",
                  accessPermission: "Admins Only",
                  location: "Details Page",
                })
              }
              className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              New Button
            </PrimaryButton>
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
                            setCustomButtons((p) =>
                              p.filter((x) => x.id !== b.id)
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
                      Create buttons which perform actions set by you.
                    </td>
                  </tr>
                </tbody>
              )}
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: Related Lists */}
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
                    setValidationModal((p) => ({
                      ...p,
                      field: e.target.value,
                    }))
                  }
                >
                  <option value="Selling Price">Selling Price</option>
                  <option value="Purchase Price">Purchase Price</option>
                  <option value="SKU">SKU</option>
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
                  placeholder="e.g. Must be greater than 0"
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

      {/* Lock Rule Modal */}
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
            <form onSubmit={handleSaveLock} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Rule Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={lockModal.name}
                  onChange={(e) =>
                    setLockModal({ name: e.target.value })
                  }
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

export default ItemsSettings;
