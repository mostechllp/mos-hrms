import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Car, Layers, Plus, Trash2, X } from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Select,
} from "./FormPrimitives";

const TABS = [
  { key: "preferences", label: "Preferences" },
  { key: "vehicle", label: "Vehicle" },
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

const ExpensesSettings = () => {
  const [activeTab, setActiveTab] = useState("preferences");

  // 1. Preferences state
  const [associateEmployees, setAssociateEmployees] = useState(false);
  const [mileageCategory, setMileageCategory] = useState(
    "Fuel/Mileage Expenses"
  );
  const [defaultUnit, setDefaultUnit] = useState("Km");
  const [mileageRates, setMileageRates] = useState([
    { id: "mr-1", startDate: "", rate: "" },
  ]);

  // 2. Vehicle state
  const [vehicles, setVehicles] = useState([]);
  const [vehicleModal, setVehicleModal] = useState(null);

  // 3. Fields state
  const [fields, setFields] = useState([]);
  const [fieldModal, setFieldModal] = useState(null);

  // 4. Buttons state
  const [buttonLocation, setButtonLocation] = useState("All");
  const [buttons, setButtons] = useState([]);
  const [buttonModal, setButtonModal] = useState(null);

  // 5. Related Lists state
  const [relatedLists, setRelatedLists] = useState([]);
  const [listModal, setListModal] = useState(null);

  const filteredButtons = useMemo(() => {
    if (buttonLocation === "All") return buttons;
    return buttons.filter((b) => b.location === buttonLocation);
  }, [buttons, buttonLocation]);

  const handleAddMileageRate = () => {
    setMileageRates((prev) => [
      ...prev,
      { id: `mr-${Date.now()}`, startDate: "", rate: "" },
    ]);
  };

  const handleUpdateMileageRate = (id, key, val) => {
    setMileageRates((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [key]: val } : row))
    );
  };

  const handleRemoveMileageRate = (id) => {
    setMileageRates((prev) =>
      prev.length <= 1 ? prev : prev.filter((row) => row.id !== id)
    );
  };

  const handleSavePreferences = (e) => {
    e.preventDefault();
    toast.success("Expenses preferences saved.");
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-4 pb-2">
        <h1 className="text-base font-semibold text-gray-900">Expenses</h1>

        {activeTab === "vehicle" && (
          <PrimaryButton
            type="button"
            onClick={() =>
              setVehicleModal({ name: "", number: "", fuelType: "Petrol" })
            }
            className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            New Vehicle
          </PrimaryButton>
        )}

        {activeTab === "fields" && (
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-green-600">
              Custom Fields Usage: {fields.length}/135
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
          <div className="pb-5 border-b border-gray-100">
            <label className="flex items-center gap-2.5 text-xs text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={associateEmployees}
                onChange={(e) => setAssociateEmployees(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              Associate employees to expenses
            </label>
          </div>

          {/* Mileage Preference */}
          <div className="space-y-4 pb-5 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-900">
              Mileage Preference
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-3 items-center">
              <label className="text-xs font-medium text-gray-700">
                Default Mileage Category
              </label>
              <Select
                value={mileageCategory}
                onChange={(e) => setMileageCategory(e.target.value)}
                className="max-w-xs !text-xs"
              >
                <option value="Fuel/Mileage Expenses">
                  Fuel/Mileage Expenses
                </option>
                <option value="Automobile Expense">Automobile Expense</option>
                <option value="Travel Expense">Travel Expense</option>
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-3 items-center">
              <label className="text-xs font-medium text-gray-700">
                Default Unit
              </label>
              <div className="flex items-center gap-5">
                {["Km", "Mile"].map((unit) => (
                  <label
                    key={unit}
                    className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="mileageUnit"
                      checked={defaultUnit === unit}
                      onChange={() => setDefaultUnit(unit)}
                      className="h-3.5 w-3.5 text-green-600 focus:ring-green-500"
                    />
                    {unit}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Mileage Rates */}
          <div className="space-y-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-700">
                MILEAGE RATES
              </p>
              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                Any mileage expense recorded on or after the start date will
                have the corresponding mileage rate. You can create a default
                rate (created without specifying a date), which will be
                applicable for mileage expenses recorded before the initial start
                date.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                    <th className="px-4 py-2.5 w-[42%]">Start Date</th>
                    <th className="px-4 py-2.5 w-[48%]">Mileage Rate</th>
                    <th className="px-4 py-2.5 w-[10%]" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {mileageRates.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-2.5">
                        <Input
                          type="date"
                          value={row.startDate}
                          onChange={(e) =>
                            handleUpdateMileageRate(
                              row.id,
                              "startDate",
                              e.target.value
                            )
                          }
                          className="max-w-[180px] !py-1.5 !text-xs"
                        />
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex max-w-[180px] items-center rounded-lg border border-gray-200 bg-white overflow-hidden focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-500/20">
                          <span className="border-r border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-600">
                            INR
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={row.rate}
                            onChange={(e) =>
                              handleUpdateMileageRate(
                                row.id,
                                "rate",
                                e.target.value
                              )
                            }
                            placeholder="0.00"
                            className="w-full px-2.5 py-1.5 text-xs text-gray-800 outline-none"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {mileageRates.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveMileageRate(row.id)}
                            className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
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

            <button
              type="button"
              onClick={handleAddMileageRate}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600 hover:text-green-700 hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Mileage Rate
            </button>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <PrimaryButton type="submit">Save</PrimaryButton>
          </div>
        </form>
      )}

      {/* TAB 2: Vehicle */}
      {activeTab === "vehicle" && (
        <div className="overflow-x-auto min-h-[360px]">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-6 py-2.5">Vehicle Name</th>
                <th className="px-4 py-2.5">Vehicle Number</th>
                <th className="px-4 py-2.5">Fuel Type</th>
                <th className="px-4 py-2.5">Status</th>
                {vehicles.length > 0 && (
                  <th className="px-6 py-2.5 text-right">Actions</th>
                )}
              </tr>
            </thead>
            {vehicles.length > 0 ? (
              <tbody className="divide-y divide-gray-100 text-sm">
                {vehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-gray-50/70">
                    <td className="px-6 py-3 font-medium text-green-600">
                      {v.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">
                      {v.number}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {v.fuelType}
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
                          setVehicles((p) => p.filter((x) => x.id !== v.id))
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
                  <td colSpan={4} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center">
                      <Car className="h-8 w-8 text-gray-300" />
                      <p className="mt-2 text-xs text-gray-500">
                        No vehicles added yet. Click + New Vehicle to add one.
                      </p>
                    </div>
                  </td>
                </tr>
              </tbody>
            )}
          </table>
        </div>
      )}

      {/* TAB 3: Fields */}
      {activeTab === "fields" && (
        <div className="overflow-x-auto min-h-[360px]">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-6 py-2.5">Field Name</th>
                <th className="px-4 py-2.5">Data Type</th>
                <th className="px-4 py-2.5">Mandatory</th>
                <th className="px-4 py-2.5">Status</th>
                {fields.length > 0 && (
                  <th className="px-6 py-2.5 text-right">Actions</th>
                )}
              </tr>
            </thead>
            {fields.length > 0 ? (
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
                      <button
                        type="button"
                        onClick={() =>
                          setFields((p) => p.filter((x) => x.id !== f.id))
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

      {/* TAB 4: Buttons */}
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

      {/* TAB 5: Related Lists */}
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
      {vehicleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                New Vehicle
              </h3>
              <button
                type="button"
                onClick={() => setVehicleModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!vehicleModal.name.trim()) return;
                setVehicles((p) => [
                  ...p,
                  {
                    id: `veh-${Date.now()}`,
                    name: vehicleModal.name.trim(),
                    number: vehicleModal.number.trim() || "—",
                    fuelType: vehicleModal.fuelType,
                  },
                ]);
                setVehicleModal(null);
                toast.success("Vehicle added.");
              }}
              className="p-5 space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Vehicle Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={vehicleModal.name}
                  onChange={(e) =>
                    setVehicleModal((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Delivery Van 1"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Vehicle Number
                </label>
                <Input
                  type="text"
                  value={vehicleModal.number}
                  onChange={(e) =>
                    setVehicleModal((p) => ({ ...p, number: e.target.value }))
                  }
                  placeholder="e.g. DXB-12345"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Fuel Type
                </label>
                <Select
                  value={vehicleModal.fuelType}
                  onChange={(e) =>
                    setVehicleModal((p) => ({ ...p, fuelType: e.target.value }))
                  }
                >
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Electric">Electric</option>
                  <option value="Hybrid">Hybrid</option>
                </Select>
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setVehicleModal(null)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Save</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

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
                    id: `exp-cf-${Date.now()}`,
                    label: fieldModal.label.trim(),
                    dataType: fieldModal.dataType,
                    mandatory: fieldModal.mandatory,
                    status: "Active",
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
                    id: `exp-btn-${Date.now()}`,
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
                  { id: `exp-rl-${Date.now()}`, name: listModal.name.trim() },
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

export default ExpensesSettings;
