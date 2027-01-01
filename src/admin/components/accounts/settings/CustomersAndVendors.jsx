import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  ChevronDown,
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
  Toggle,
} from "./FormPrimitives";

const TABS = [
  { key: "preferences", label: "Preferences" },
  { key: "fields", label: "Fields" },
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
  "Email",
  "Phone",
];

const ADDRESS_PLACEHOLDERS = [
  "${CONTACT.CONTACT_DISPLAYNAME}",
  "${CONTACT.CONTACT_ADDRESS}",
  "${CONTACT.CONTACT_CITY}",
  "${CONTACT.CONTACT_CODE}",
  "${CONTACT.CONTACT_STATE}",
  "${CONTACT.CONTACT_COUNTRY}",
  "${CONTACT.PHONE}",
];

const ToggleRow = ({ title, description, note, checked, onChange }) => (
  <div className="flex items-start justify-between gap-6 py-4 border-b border-gray-100">
    <div className="space-y-1 max-w-2xl">
      <p className="text-sm font-medium text-gray-900">{title}</p>
      <p className="text-xs leading-relaxed text-gray-500">{description}</p>
      {note && (
        <p className="pt-1 text-xs leading-relaxed text-gray-500">
          <strong className="text-gray-700">Note:</strong> {note}
        </p>
      )}
    </div>
    <div className="flex items-center gap-2.5 shrink-0 pt-0.5">
      <span className="text-xs text-gray-500">
        {checked ? "Enabled" : "Disabled"}
      </span>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  </div>
);

const AddressFormatEditor = ({ label, value, onChange }) => {
  const [open, setOpen] = useState(false);

  const insertTag = (tag) => {
    onChange(`${value}${value.endsWith("\n") || !value ? "" : "\n"}${tag}`);
    setOpen(false);
  };

  return (
    <div className="space-y-2 max-w-xl">
      <div className="flex items-center gap-1.5">
        <span className="text-sm font-medium text-gray-900">{label}</span>
        <span className="text-xs text-gray-400">(Displayed in PDF only)</span>
        <Info
          className="h-3.5 w-3.5 text-gray-400"
          title="This format is used when rendering addresses on PDF documents."
        />
      </div>

      <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">
        <div className="relative border-b border-gray-200 bg-gray-50/70 px-3 py-2">
          <button
            type="button"
            onClick={() => setOpen((p) => !p)}
            className="inline-flex items-center gap-1 text-xs font-medium text-gray-700 hover:text-green-700"
          >
            Insert Placeholders
            <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
          </button>

          {open && (
            <div className="absolute left-3 top-full mt-1 w-64 rounded-xl border border-gray-200 bg-white py-1 shadow-lg z-20 text-xs">
              {ADDRESS_PLACEHOLDERS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => insertTag(tag)}
                  className="block w-full px-3 py-1.5 text-left font-mono text-gray-700 hover:bg-green-50 hover:text-green-700"
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        <textarea
          rows={5}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3.5 py-2.5 font-mono text-xs leading-relaxed text-gray-700 outline-none focus:ring-2 focus:ring-green-500/20"
        />
      </div>
    </div>
  );
};

const CustomersAndVendors = () => {
  const [activeTab, setActiveTab] = useState("preferences");

  // 1. Preferences state
  const [allowDuplicates, setAllowDuplicates] = useState(false);
  const [enableCustomerNumbers, setEnableCustomerNumbers] = useState(false);
  const [enableVendorNumbers, setEnableVendorNumbers] = useState(false);
  const [defaultCustomerType, setDefaultCustomerType] = useState("Business");
  const [creditLimit, setCreditLimit] = useState(false);
  const [multiCurrency, setMultiCurrency] = useState(false);
  const [gravatarImages, setGravatarImages] = useState(false);

  const [billingAddressFormat, setBillingAddressFormat] = useState(
    "${CONTACT.CONTACT_DISPLAYNAME}\n${CONTACT.CONTACT_ADDRESS}\n${CONTACT.CONTACT_CITY}\n${CONTACT.CONTACT_CODE} ${CONTACT.CONTACT_STATE}\n${CONTACT.CONTACT_COUNTRY}"
  );
  const [shippingAddressFormat, setShippingAddressFormat] = useState(
    "${CONTACT.CONTACT_ADDRESS}\n${CONTACT.CONTACT_CITY}\n${CONTACT.CONTACT_CODE} ${CONTACT.CONTACT_STATE}\n${CONTACT.CONTACT_COUNTRY}"
  );

  // 2. Fields state
  const [fieldsScope, setFieldsScope] = useState("Customers & Vendors");
  const [customFields, setCustomFields] = useState([]);
  const [fieldModal, setFieldModal] = useState(null);

  // 3. Record Locking state
  const [lockRules, setLockRules] = useState([]);
  const [lockModal, setLockModal] = useState(null);

  // 4. Buttons state
  const [buttonContactType, setButtonContactType] = useState("All");
  const [buttonLocation, setButtonLocation] = useState("All");
  const [customButtons, setCustomButtons] = useState([]);
  const [buttonModal, setButtonModal] = useState(null);

  // 5. Related Lists state
  const [relatedLists, setRelatedLists] = useState([]);
  const [listModal, setListModal] = useState(null);

  const filteredFields = useMemo(() => {
    if (fieldsScope === "Customers & Vendors") return customFields;
    return customFields.filter(
      (f) => f.appliesTo === fieldsScope || f.appliesTo === "Customers & Vendors"
    );
  }, [customFields, fieldsScope]);

  const filteredButtons = useMemo(() => {
    return customButtons.filter((b) => {
      const typeOk =
        buttonContactType === "All" || b.contactType === buttonContactType;
      const locOk =
        buttonLocation === "All" || b.location === buttonLocation;
      return typeOk && locOk;
    });
  }, [customButtons, buttonContactType, buttonLocation]);

  const handleSavePreferences = (e) => {
    e.preventDefault();
    toast.success("Customers and Vendors preferences saved.");
  };

  const handleSaveField = (e) => {
    e.preventDefault();
    if (!fieldModal.label.trim()) {
      toast.error("Field name is required.");
      return;
    }
    if (fieldModal.mode === "create") {
      setCustomFields((prev) => [
        ...prev,
        {
          id: `cf-${Date.now()}`,
          label: fieldModal.label.trim(),
          dataType: fieldModal.dataType,
          appliesTo: fieldModal.appliesTo,
          mandatory: fieldModal.mandatory,
          status: "Active",
        },
      ]);
      toast.success("Custom field created.");
    } else {
      setCustomFields((prev) =>
        prev.map((f) =>
          f.id === fieldModal.id
            ? {
                ...f,
                label: fieldModal.label.trim(),
                dataType: fieldModal.dataType,
                appliesTo: fieldModal.appliesTo,
                mandatory: fieldModal.mandatory,
              }
            : f
        )
      );
      toast.success("Custom field updated.");
    }
    setFieldModal(null);
  };

  const handleSaveLockRule = (e) => {
    e.preventDefault();
    if (!lockModal.name.trim()) {
      toast.error("Rule name is required.");
      return;
    }
    setLockRules((prev) => [
      ...prev,
      {
        id: `lock-${Date.now()}`,
        name: lockModal.name.trim(),
        appliesTo: lockModal.appliesTo,
        restrictUpdates: lockModal.restrictUpdates,
      },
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
        id: `btn-${Date.now()}`,
        name: buttonModal.name.trim(),
        accessPermission: buttonModal.accessPermission,
        contactType: buttonModal.contactType,
        location: buttonModal.location,
      },
    ]);
    setButtonModal(null);
    toast.success("Custom button created.");
  };

  const handleSaveRelatedList = (e) => {
    e.preventDefault();
    if (!listModal.name.trim()) {
      toast.error("Related list name is required.");
      return;
    }
    setRelatedLists((prev) => [
      ...prev,
      {
        id: `rl-${Date.now()}`,
        name: listModal.name.trim(),
        appliesTo: listModal.appliesTo,
      },
    ]);
    setListModal(null);
    toast.success("Related list created.");
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 pt-4 pb-2">
        <h1 className="text-base font-semibold text-gray-900">
          Customers and Vendors
        </h1>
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
          <label className="flex items-center gap-2.5 text-xs text-gray-700 cursor-pointer pb-4 border-b border-gray-100">
            <input
              type="checkbox"
              checked={allowDuplicates}
              onChange={(e) => setAllowDuplicates(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
            />
            Allow duplicates for customer and vendor display name.
          </label>

          {/* Customer & Vendor Numbers */}
          <div className="space-y-3 pb-4 border-b border-gray-100">
            <div>
              <h2 className="text-sm font-medium text-gray-900">
                Customer &amp; Vendor Numbers
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Generate customer and vendor numbers automatically. You can
                configure the series in which numbers are generated while
                creating new records.
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableCustomerNumbers}
                  onChange={(e) => setEnableCustomerNumbers(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                Enable Customer Numbers
              </label>
              <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableVendorNumbers}
                  onChange={(e) => setEnableVendorNumbers(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                Enable Vendor Numbers
              </label>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
              <p className="flex items-center gap-1.5 font-semibold">
                <Info className="h-3.5 w-3.5 text-amber-600" />
                Note:
              </p>
              <ul className="mt-1.5 list-disc pl-5 space-y-1 text-amber-800">
                <li>
                  Generating these numbers may take a few minutes to a few
                  hours, depending on the number of records that you have. The
                  Customer and Vendor Number field will be available once this
                  process is done.
                </li>
                <li>Once you&apos;ve enabled this feature, you cannot disable it.</li>
              </ul>
            </div>
          </div>

          {/* Default Customer Type */}
          <div className="space-y-2.5 pb-4 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-900">
              Default Customer Type
            </h2>
            <p className="text-xs text-gray-500">
              Select the default customer type based on the kind of customers
              you usually sell your products or services to. The default
              customer type will be pre-selected in the customer creation form.
            </p>
            <div className="space-y-1.5 pt-1">
              {["Business", "Individual"].map((type) => (
                <label
                  key={type}
                  className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="defaultCustomerType"
                    value={type}
                    checked={defaultCustomerType === type}
                    onChange={() => setDefaultCustomerType(type)}
                    className="h-3.5 w-3.5 text-green-600 focus:ring-green-500"
                  />
                  {type}
                </label>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div>
            <ToggleRow
              title="Customer Credit Limit"
              description="Credit Limit enables you to set limit on the outstanding receivable amount of the customers."
              checked={creditLimit}
              onChange={setCreditLimit}
            />
            <ToggleRow
              title="Multi-currency Transactions for Each Contact"
              description="Create sales and purchase transactions in multiple currencies for each of your customers and vendors. You can then run reports in the base and associated foreign currencies."
              checked={multiCurrency}
              onChange={setMultiCurrency}
            />
            <ToggleRow
              title="Gravatar Profile Images"
              description="Enable this option to automatically fetch profile images for your customers, vendors, and their contact persons from Gravatar using their email addresses. If a matching Gravatar profile exists, the associated profile image will be displayed in MOS Accounts."
              note="When you disable this setting, all profile images previously fetched from Gravatar will be removed from your customers, vendors, and their contact persons. This will not affect manually uploaded images."
              checked={gravatarImages}
              onChange={setGravatarImages}
            />
          </div>

          {/* Address Formats */}
          <div className="space-y-6 pt-2">
            <AddressFormatEditor
              label="Customer and Vendor Billing Address Format"
              value={billingAddressFormat}
              onChange={setBillingAddressFormat}
            />
            <AddressFormatEditor
              label="Customer and Vendor Shipping Address Format"
              value={shippingAddressFormat}
              onChange={setShippingAddressFormat}
            />
          </div>

          <div className="pt-2">
            <PrimaryButton type="submit">Save</PrimaryButton>
          </div>
        </form>
      )}

      {/* TAB 2: Fields */}
      {activeTab === "fields" && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-3">
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600">
              <span className="text-gray-400">Show Fields For:</span>
              <select
                value={fieldsScope}
                onChange={(e) => setFieldsScope(e.target.value)}
                aria-label="Show fields for"
                className="bg-transparent font-medium text-gray-800 outline-none cursor-pointer"
              >
                <option value="Customers & Vendors">
                  Customers &amp; Vendors
                </option>
                <option value="Customers">Customers</option>
                <option value="Vendors">Vendors</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-green-600">
                Custom Fields Usage: {customFields.length}/135
              </span>
              <PrimaryButton
                type="button"
                onClick={() =>
                  setFieldModal({
                    mode: "create",
                    label: "",
                    dataType: DATA_TYPES[0],
                    appliesTo: "Customers & Vendors",
                    mandatory: false,
                  })
                }
                className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                New Field
              </PrimaryButton>
            </div>
          </div>

          <div className="overflow-x-auto min-h-[340px]">
            <table className="w-full min-w-[660px] text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-6 py-2.5 w-[32%]">Field Name</th>
                  <th className="px-4 py-2.5 w-[24%]">Data Type</th>
                  <th className="px-4 py-2.5 w-[18%]">Mandatory</th>
                  <th className="px-4 py-2.5 w-[14%]">Status</th>
                  {filteredFields.length > 0 && (
                    <th className="px-6 py-2.5 w-[12%] text-right">Actions</th>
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
                              setCustomFields((p) =>
                                p.filter((x) => x.id !== f.id)
                              );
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

      {/* TAB 3: Record Locking */}
      {activeTab === "record-locking" && (
        <div className="p-6 min-h-[380px]">
          {lockRules.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center max-w-lg mx-auto">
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
                Record Locking helps you control updates to records. You can
                specify which actions and field updates to allow or restrict
                after records are locked, and choose who can perform these
                actions. This is useful for protecting important information and
                preventing accidental changes.
              </p>
              <PrimaryButton
                type="button"
                onClick={() =>
                  setLockModal({
                    name: "",
                    appliesTo: "Customers & Vendors",
                    restrictUpdates: true,
                  })
                }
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
                  onClick={() =>
                    setLockModal({
                      name: "",
                      appliesTo: "Customers & Vendors",
                      restrictUpdates: true,
                    })
                  }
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
                    <div>
                      <p className="font-medium text-gray-800">{rule.name}</p>
                      <p className="text-xs text-gray-400">{rule.appliesTo}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setLockRules((p) => p.filter((r) => r.id !== rule.id));
                        toast.success("Rule removed.");
                      }}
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

      {/* TAB 4: Buttons */}
      {activeTab === "buttons" && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600">
                <span className="text-gray-400">Contact Type :</span>
                <select
                  value={buttonContactType}
                  onChange={(e) => setButtonContactType(e.target.value)}
                  className="bg-transparent font-medium text-gray-800 outline-none cursor-pointer"
                >
                  <option value="All">All</option>
                  <option value="Customers">Customers</option>
                  <option value="Vendors">Vendors</option>
                </select>
              </div>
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
            </div>

            <PrimaryButton
              type="button"
              onClick={() =>
                setButtonModal({
                  name: "",
                  accessPermission: "Admins Only",
                  contactType: "Customers",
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
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-6 py-2.5 w-[28%]">Button Name</th>
                  <th className="px-4 py-2.5 w-[26%]">Access Permission</th>
                  <th className="px-4 py-2.5 w-[22%]">Contact Type</th>
                  <th className="px-4 py-2.5 w-[16%]">Location</th>
                  {filteredButtons.length > 0 && (
                    <th className="px-6 py-2.5 w-[8%] text-right">Actions</th>
                  )}
                </tr>
              </thead>
              {filteredButtons.length > 0 ? (
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredButtons.map((btn) => (
                    <tr key={btn.id} className="hover:bg-gray-50/70">
                      <td className="px-6 py-3 font-medium text-green-600">
                        {btn.name}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {btn.accessPermission}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {btn.contactType}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {btn.location}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setCustomButtons((p) =>
                              p.filter((x) => x.id !== btn.id)
                            );
                            toast.success("Button deleted.");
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

      {/* TAB 5: Related Lists */}
      {activeTab === "related-lists" && (
        <div className="p-6 min-h-[380px]">
          {relatedLists.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center max-w-md mx-auto">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 border border-green-100 text-green-600">
                <Layers className="h-8 w-8" />
              </div>
              <p className="mt-5 text-xs leading-relaxed text-gray-600">
                Create custom related lists to access relevant information
                available from inside or outside the application.
              </p>
              <PrimaryButton
                type="button"
                onClick={() =>
                  setListModal({ name: "", appliesTo: "Customers & Vendors" })
                }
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
                  onClick={() =>
                    setListModal({ name: "", appliesTo: "Customers & Vendors" })
                  }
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
                    <div>
                      <p className="font-medium text-gray-800">{rl.name}</p>
                      <p className="text-xs text-gray-400">{rl.appliesTo}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setRelatedLists((p) =>
                          p.filter((x) => x.id !== rl.id)
                        );
                        toast.success("Related list deleted.");
                      }}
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

      {/* Custom Field Modal */}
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

      {/* Record Locking Modal */}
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
            <form onSubmit={handleSaveLockRule} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Rule Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={lockModal.name}
                  onChange={(e) =>
                    setLockModal((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Lock Approved Contacts"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Applies To
                </label>
                <Select
                  value={lockModal.appliesTo}
                  onChange={(e) =>
                    setLockModal((p) => ({ ...p, appliesTo: e.target.value }))
                  }
                >
                  <option value="Customers & Vendors">
                    Customers &amp; Vendors
                  </option>
                  <option value="Customers">Customers</option>
                  <option value="Vendors">Vendors</option>
                </Select>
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

      {/* New Button Modal */}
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
                  placeholder="e.g. Sync to CRM"
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Contact Type
                  </label>
                  <Select
                    value={buttonModal.contactType}
                    onChange={(e) =>
                      setButtonModal((p) => ({
                        ...p,
                        contactType: e.target.value,
                      }))
                    }
                  >
                    <option value="Customers">Customers</option>
                    <option value="Vendors">Vendors</option>
                  </Select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Location
                  </label>
                  <Select
                    value={buttonModal.location}
                    onChange={(e) =>
                      setButtonModal((p) => ({
                        ...p,
                        location: e.target.value,
                      }))
                    }
                  >
                    <option value="Details Page">Details Page</option>
                    <option value="List View">List View</option>
                  </Select>
                </div>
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
            <form onSubmit={handleSaveRelatedList} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Related List Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={listModal.name}
                  onChange={(e) =>
                    setListModal((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Support Tickets, Contracts"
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

export default CustomersAndVendors;
