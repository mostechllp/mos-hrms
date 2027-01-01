import { useState } from "react";
import toast from "react-hot-toast";
import {
  Info,
  Pencil,
  Plus,
  Settings,
  X,
  Check,
  ChevronDown,
} from "lucide-react";
import {
  Toggle,
  Input,
  Select,
  PrimaryButton,
  GhostButton,
} from "./FormPrimitives";

const DEFAULT_MODULES = [
  { key: "journal", module: "Journal", prefix: "", startingNumber: "3", restartNumbering: "None" },
  { key: "credit-note", module: "Credit Note", prefix: "CN-", startingNumber: "00001", restartNumbering: "None" },
  { key: "customer-payment", module: "Customer Payment", prefix: "", startingNumber: "1", restartNumbering: "None" },
  { key: "purchase-order", module: "Purchase Order", prefix: "PO-", startingNumber: "00001", restartNumbering: "None" },
  { key: "sales-order", module: "Sales Order", prefix: "SO-", startingNumber: "00001", restartNumbering: "None" },
  { key: "vendor-payment", module: "Vendor Payment", prefix: "", startingNumber: "1", restartNumbering: "None" },
  { key: "retainer-invoice", module: "Retainer Invoice", prefix: "RET-", startingNumber: "00001", restartNumbering: "None" },
  { key: "vendor-credits", module: "Vendor Credits", prefix: "DN-", startingNumber: "00001", restartNumbering: "None" },
  { key: "bill-of-supply", module: "Bill Of Supply", prefix: "BOS-", startingNumber: "000001", restartNumbering: "None" },
  { key: "debit-note", module: "Debit Note", prefix: "CDN-", startingNumber: "000001", restartNumbering: "None" },
  { key: "invoice", module: "Invoice", prefix: "INV-", startingNumber: "000002", restartNumbering: "None" },
  { key: "quote", module: "Quote", prefix: "QT-", startingNumber: "000001", restartNumbering: "None" },
  { key: "sales-return", module: "Sales Return", prefix: "RMA-", startingNumber: "00001", restartNumbering: "None" },
  { key: "delivery-challan", module: "Delivery Challan", prefix: "DC-", startingNumber: "00001", restartNumbering: "None" },
];

const RESTART_OPTIONS = ["None", "Monthly", "Yearly"];

const formatPreview = (prefix = "", startingNumber = "") =>
  `${prefix}${startingNumber}`;

const cloneRows = (rows) => rows.map((row) => ({ ...row }));

const HeaderInfo = ({ label, tooltip }) => (
  <span className="inline-flex items-center gap-1.5">
    <span>{label}</span>
    <span className="group relative inline-flex items-center">
      <Info
        className="h-3.5 w-3.5 text-gray-400 hover:text-green-600 cursor-help transition-colors"
        aria-label={tooltip}
      />
      <span className="pointer-events-none absolute left-1/2 top-full z-20 mt-1.5 w-56 -translate-x-1/2 rounded-lg bg-gray-900 px-2.5 py-1.5 text-[11px] font-normal normal-case tracking-normal text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
        {tooltip}
      </span>
    </span>
  </span>
);

const TransactionNumberSeries = () => {
  const [multipleSeriesEnabled, setMultipleSeriesEnabled] = useState(false);
  const [seriesList, setSeriesList] = useState([
    {
      id: "default",
      name: "Default Series",
      isDefault: true,
      rows: cloneRows(DEFAULT_MODULES),
    },
  ]);
  const [activeSeriesId, setActiveSeriesId] = useState("default");
  const [isEditing, setIsEditing] = useState(false);
  const [draftRows, setDraftRows] = useState([]);

  // New Series modal state
  const [showNewSeriesModal, setShowNewSeriesModal] = useState(false);
  const [newSeriesName, setNewSeriesName] = useState("");

  // Prevent Duplicate Transaction Numbers modal state
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [preventDuplicates, setPreventDuplicates] = useState(true);
  const [duplicateScope, setDuplicateScope] = useState("fiscal-year");

  const activeSeries =
    seriesList.find((s) => s.id === activeSeriesId) || seriesList[0];
  const displayedRows = isEditing ? draftRows : activeSeries.rows;

  const handleStartEdit = () => {
    setDraftRows(cloneRows(activeSeries.rows));
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraftRows([]);
    setIsEditing(false);
  };

  const handleSaveEdit = () => {
    const hasEmptyStart = draftRows.some(
      (row) => !String(row.startingNumber).trim()
    );
    if (hasEmptyStart) {
      toast.error("Starting number cannot be empty.");
      return;
    }

    setSeriesList((prev) =>
      prev.map((series) =>
        series.id === activeSeries.id
          ? { ...series, rows: cloneRows(draftRows) }
          : series
      )
    );
    setIsEditing(false);
    setDraftRows([]);
    toast.success(`${activeSeries.name} updated successfully.`);
  };

  const handleRowChange = (key, field, value) => {
    setDraftRows((prev) =>
      prev.map((row) => {
        if (row.key !== key) return row;
        if (field === "startingNumber") {
          const digitsOnly = value.replace(/[^0-9]/g, "");
          return { ...row, startingNumber: digitsOnly };
        }
        return { ...row, [field]: value };
      })
    );
  };

  const handleToggleMultipleSeries = (checked) => {
    setMultipleSeriesEnabled(checked);
    if (!checked && activeSeriesId !== "default") {
      setActiveSeriesId("default");
      setIsEditing(false);
    }
    toast.success(
      checked
        ? "Multiple Transaction Series enabled."
        : "Switched back to Default Series."
    );
  };

  const handleCreateSeries = (e) => {
    e.preventDefault();
    const trimmed = newSeriesName.trim();
    if (!trimmed) {
      toast.error("Please enter a series name.");
      return;
    }
    if (seriesList.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      toast.error("A series with this name already exists.");
      return;
    }

    const newId = `series-${Date.now()}`;
    const newSeries = {
      id: newId,
      name: trimmed,
      isDefault: false,
      rows: cloneRows(DEFAULT_MODULES),
    };
    setSeriesList((prev) => [...prev, newSeries]);
    setActiveSeriesId(newId);
    setNewSeriesName("");
    setShowNewSeriesModal(false);
    setIsEditing(false);
    toast.success(`"${trimmed}" series created.`);
  };

  const handleSaveDuplicateSettings = (e) => {
    e.preventDefault();
    setShowDuplicateModal(false);
    toast.success("Duplicate transaction number preferences saved.");
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 px-6 py-4">
        <div className="flex flex-wrap items-center gap-4">
          {multipleSeriesEnabled ? (
            <div className="relative flex items-center gap-2">
              <select
                value={activeSeries.id}
                onChange={(e) => {
                  setActiveSeriesId(e.target.value);
                  setIsEditing(false);
                }}
                aria-label="Select Transaction Series"
                className="appearance-none rounded-lg border border-gray-200 bg-white py-1.5 pl-3 pr-8 text-base font-semibold text-gray-900 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
              >
                {seriesList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 h-4 w-4 text-gray-400" />
            </div>
          ) : (
            <h1 className="text-base font-semibold text-gray-900">
              {activeSeries.name}
            </h1>
          )}

          <div className="h-5 w-px bg-gray-200 hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <Toggle
              checked={multipleSeriesEnabled}
              onChange={handleToggleMultipleSeries}
            />
            <span className="text-sm text-gray-700">
              Enable Multiple Transaction Series
            </span>
          </div>

          {multipleSeriesEnabled && (
            <button
              type="button"
              onClick={() => setShowNewSeriesModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-2.5 py-1.5 text-xs font-medium text-green-700 hover:bg-green-100 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              New Series
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowDuplicateModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-green-600 hover:bg-green-50 hover:text-green-700 transition-colors"
          >
            <Settings className="h-3.5 w-3.5" />
            Prevent Duplicate Transaction Numbers
          </button>

          {isEditing ? (
            <div className="flex items-center gap-2">
              <GhostButton
                type="button"
                onClick={handleCancelEdit}
                className="!px-3 !py-1.5 !text-xs inline-flex items-center gap-1.5"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </GhostButton>
              <PrimaryButton
                type="button"
                onClick={handleSaveEdit}
                className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
              >
                <Check className="h-3.5 w-3.5" />
                Save
              </PrimaryButton>
            </div>
          ) : (
            <GhostButton
              type="button"
              onClick={handleStartEdit}
              className="!px-3 !py-1.5 !text-xs inline-flex items-center gap-1.5"
            >
              <Pencil className="h-3.5 w-3.5 text-gray-500" />
              Edit
            </GhostButton>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
              <th className="px-6 py-3 w-[22%]">Module</th>
              <th className="px-4 py-3 w-[18%]">Prefix</th>
              <th className="px-4 py-3 w-[20%]">
                <HeaderInfo
                  label="Starting Number"
                  tooltip="The initial sequence number used when generating new transactions for this module."
                />
              </th>
              <th className="px-4 py-3 w-[20%]">
                <HeaderInfo
                  label="Restart Numbering"
                  tooltip="Choose whether the transaction sequence resets automatically every month or fiscal year."
                />
              </th>
              <th className="px-6 py-3 w-[20%]">Preview</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {displayedRows.map((row) => (
              <tr
                key={row.key}
                className="hover:bg-gray-50/70 transition-colors"
              >
                <td className="px-6 py-3.5 font-medium text-gray-800">
                  {row.module}
                </td>

                <td className="px-4 py-2.5 text-gray-700">
                  {isEditing ? (
                    <Input
                      type="text"
                      value={row.prefix}
                      maxLength={15}
                      placeholder="e.g. INV-"
                      onChange={(e) =>
                        handleRowChange(row.key, "prefix", e.target.value)
                      }
                      className="!py-1.5 !text-xs max-w-[140px]"
                    />
                  ) : (
                    <span className="text-gray-700">{row.prefix || ""}</span>
                  )}
                </td>

                <td className="px-4 py-2.5 text-gray-700">
                  {isEditing ? (
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={row.startingNumber}
                      maxLength={12}
                      onChange={(e) =>
                        handleRowChange(
                          row.key,
                          "startingNumber",
                          e.target.value
                        )
                      }
                      className="!py-1.5 !text-xs max-w-[140px] font-mono"
                    />
                  ) : (
                    <span className="font-mono text-gray-700">
                      {row.startingNumber}
                    </span>
                  )}
                </td>

                <td className="px-4 py-2.5 text-gray-700">
                  {isEditing ? (
                    <Select
                      value={row.restartNumbering}
                      onChange={(e) =>
                        handleRowChange(
                          row.key,
                          "restartNumbering",
                          e.target.value
                        )
                      }
                      className="!py-1.5 !text-xs max-w-[140px]"
                    >
                      {RESTART_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <span className="text-gray-700">
                      {row.restartNumbering}
                    </span>
                  )}
                </td>

                <td className="px-6 py-3.5">
                  <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-0.5 font-mono text-xs font-medium text-green-700 border border-green-100">
                    {formatPreview(row.prefix, row.startingNumber)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* New Series Modal */}
      {showNewSeriesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-gray-900">
                New Transaction Number Series
              </h2>
              <button
                type="button"
                onClick={() => setShowNewSeriesModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSeries} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Series Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={newSeriesName}
                  onChange={(e) => setNewSeriesName(e.target.value)}
                  placeholder="e.g. Branch - Dubai, FY 2027-28"
                  autoFocus
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <GhostButton
                  type="button"
                  onClick={() => setShowNewSeriesModal(false)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Create Series</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Prevent Duplicate Transaction Numbers Modal */}
      {showDuplicateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-gray-900">
                Prevent Duplicate Transaction Numbers
              </h2>
              <button
                type="button"
                onClick={() => setShowDuplicateModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={handleSaveDuplicateSettings}
              className="p-5 space-y-5"
            >
              <div className="flex items-start justify-between gap-4 rounded-xl border border-gray-100 bg-gray-50/70 p-4">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Enforce unique transaction numbers
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Block saving manual or auto-generated transactions if the
                    same number already exists in the selected module.
                  </p>
                </div>
                <Toggle
                  checked={preventDuplicates}
                  onChange={setPreventDuplicates}
                />
              </div>

              {preventDuplicates && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Uniqueness Scope
                  </label>
                  <Select
                    value={duplicateScope}
                    onChange={(e) => setDuplicateScope(e.target.value)}
                  >
                    <option value="fiscal-year">
                      Unique within each Fiscal Year
                    </option>
                    <option value="all-time">
                      Unique across all time (Never reuse)
                    </option>
                  </Select>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setShowDuplicateModal(false)}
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

export default TransactionNumberSeries;
