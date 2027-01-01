import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown, Download, Filter, X } from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Toggle,
} from "./FormPrimitives";

const LOG_TABS = [
  { key: "email-alerts", label: "Email Alerts" },
  { key: "webhooks", label: "Webhooks" },
  { key: "functions", label: "Functions" },
  { key: "schedules", label: "Schedules" },
  { key: "buttons", label: "Buttons" },
];

const MODULE_OPTIONS = [
  "Quotes",
  "Sales Orders",
  "Invoices",
  "Credit Notes",
  "Bills",
  "Expenses",
  "Purchase Orders",
  "Customers",
  "Vendors",
];

const DATE_RANGES = [
  "Today",
  "Last 7 Days",
  "Last 30 Days",
  "Last Three Months",
  "Last Year",
];

const AutomationLogs = () => {
  const [activeTab, setActiveTab] = useState("email-alerts");
  const [logs] = useState([]);

  // Pending filter controls & applied filters
  const [statusDraft, setStatusDraft] = useState("all");
  const [moduleDraft, setModuleDraft] = useState("all");
  const [dateRangeDraft, setDateRangeDraft] = useState("Last Three Months");
  const [appliedFilters, setAppliedFilters] = useState({
    status: "all",
    module: "all",
    dateRange: "Last Three Months",
  });

  // Export dropdown
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  // Failure preferences modal
  const [showFailureModal, setShowFailureModal] = useState(false);
  const [notifyOnFailure, setNotifyOnFailure] = useState(true);
  const [retryFailed, setRetryFailed] = useState(false);
  const [failureEmail, setFailureEmail] = useState("accounts@mostech.ae");

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (log.category !== activeTab) return false;
      if (
        appliedFilters.status !== "all" &&
        log.status !== appliedFilters.status
      ) {
        return false;
      }
      if (
        appliedFilters.module !== "all" &&
        log.entityType !== appliedFilters.module
      ) {
        return false;
      }
      return true;
    });
  }, [logs, activeTab, appliedFilters]);

  const handleApplyFilter = () => {
    setAppliedFilters({
      status: statusDraft,
      module: moduleDraft,
      dateRange: dateRangeDraft,
    });
    toast.success("Filters applied.");
  };

  const handleExport = (format) => {
    setExportMenuOpen(false);
    if (filteredLogs.length === 0) {
      toast("No logs available to export.");
      return;
    }
    toast.success(`Exported logs as ${format}.`);
  };

  const handleSaveFailurePrefs = (e) => {
    e.preventDefault();
    setShowFailureModal(false);
    toast.success("Failure preferences saved.");
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-4 pb-2">
        <h1 className="text-base font-semibold text-gray-900">Logs</h1>
        <GhostButton
          type="button"
          onClick={() => setShowFailureModal(true)}
          className="!px-3.5 !py-1.5 !text-xs"
        >
          Configure Failure Preferences
        </GhostButton>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-100 px-6">
        <div className="flex items-center gap-6 overflow-x-auto">
          {LOG_TABS.map((tab) => {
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

      {/* Filter & Export Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
            <Filter className="h-3.5 w-3.5 text-gray-400" />
            Filters :
          </span>

          <div className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-600">
            <span className="text-gray-400">Status :</span>
            <select
              value={statusDraft}
              onChange={(e) => setStatusDraft(e.target.value)}
              aria-label="Filter by status"
              className="bg-transparent font-medium text-gray-800 outline-none cursor-pointer"
            >
              <option value="all">All</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-600">
            <span className="text-gray-400">Modules :</span>
            <select
              value={moduleDraft}
              onChange={(e) => setModuleDraft(e.target.value)}
              aria-label="Filter by module"
              className="bg-transparent font-medium text-gray-800 outline-none cursor-pointer"
            >
              <option value="all">All</option>
              {MODULE_OPTIONS.map((mod) => (
                <option key={mod} value={mod}>
                  {mod}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-600">
            <span className="text-gray-400">Date Range :</span>
            <select
              value={dateRangeDraft}
              onChange={(e) => setDateRangeDraft(e.target.value)}
              aria-label="Filter by date range"
              className="bg-transparent font-medium text-gray-800 outline-none cursor-pointer"
            >
              {DATE_RANGES.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
          </div>

          <PrimaryButton
            type="button"
            onClick={handleApplyFilter}
            className="!px-3.5 !py-1.5 !text-xs"
          >
            Apply Filter
          </PrimaryButton>
        </div>

        {/* Export Dropdown */}
        <div className="relative">
          <GhostButton
            type="button"
            onClick={() => setExportMenuOpen((p) => !p)}
            className="!px-3 !py-1.5 !text-xs inline-flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5 text-gray-400" />
            Export
            <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
          </GhostButton>

          {exportMenuOpen && (
            <div className="absolute right-0 mt-1 w-36 rounded-xl border border-gray-200 bg-white py-1 shadow-lg z-20 text-xs">
              <button
                type="button"
                onClick={() => handleExport("CSV")}
                className="block w-full px-3.5 py-2 text-left text-gray-700 hover:bg-gray-50"
              >
                Export as CSV
              </button>
              <button
                type="button"
                onClick={() => handleExport("JSON")}
                className="block w-full px-3.5 py-2 text-left text-gray-700 hover:bg-gray-50"
              >
                Export as JSON
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto min-h-[380px]">
        <table className="w-full min-w-[720px] text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
              <th className="px-6 py-2.5 w-[20%]">Occurred At</th>
              <th className="px-4 py-2.5 w-[24%]">Name</th>
              <th className="px-4 py-2.5 w-[20%]">Log ID</th>
              <th className="px-4 py-2.5 w-[20%]">Entity Type</th>
              <th className="px-6 py-2.5 w-[16%]">Status</th>
            </tr>
          </thead>

          {filteredLogs.length > 0 ? (
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredLogs.map((log) => (
                <tr
                  key={log.id}
                  className="hover:bg-gray-50/70 transition-colors"
                >
                  <td className="px-6 py-3.5 text-xs text-gray-600">
                    {log.occurredAt}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-gray-800">
                    {log.name}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-500">
                    {log.id}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-gray-700">
                    {log.entityType}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${
                        log.status === "success"
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {log.status === "success" ? "Success" : "Failed"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          ) : (
            <tbody>
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-24 text-center text-xs text-gray-500"
                >
                  There are no logs
                </td>
              </tr>
            </tbody>
          )}
        </table>
      </div>

      {/* Configure Failure Preferences Modal */}
      {showFailureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Configure Failure Preferences
              </h3>
              <button
                type="button"
                onClick={() => setShowFailureModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveFailurePrefs} className="p-5 space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
                <div>
                  <p className="text-xs font-medium text-gray-800">
                    Notify on action failure
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Send an email alert if a webhook, function, or schedule
                    fails.
                  </p>
                </div>
                <Toggle
                  checked={notifyOnFailure}
                  onChange={setNotifyOnFailure}
                />
              </div>

              {notifyOnFailure && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Notification Email
                  </label>
                  <Input
                    type="email"
                    value={failureEmail}
                    onChange={(e) => setFailureEmail(e.target.value)}
                  />
                </div>
              )}

              <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
                <div>
                  <p className="text-xs font-medium text-gray-800">
                    Auto-retry failed webhooks
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Retry failed webhook deliveries up to 3 times.
                  </p>
                </div>
                <Toggle checked={retryFailed} onChange={setRetryFailed} />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setShowFailureModal(false)}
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

export default AutomationLogs;
