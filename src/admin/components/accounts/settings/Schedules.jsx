import { useState } from "react";
import toast from "react-hot-toast";
import {
  Pencil,
  Play,
  Plus,
  Power,
  Trash2,
  X,
} from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Select,
} from "./FormPrimitives";

const FREQUENCY_OPTIONS = ["Daily", "Weekly", "Monthly", "Yearly"];
const END_OPTIONS = ["Never", "After Occurrences", "On Date"];
const ACTION_OPTIONS = [
  "Custom Function",
  "Email Summary Report",
  "Sync Ledger Balances",
  "Overdue Invoice Check",
];

const createEmptySchedule = () => ({
  mode: "create",
  id: null,
  name: "",
  frequency: "Daily",
  startDate: "2027-01-01",
  executionTime: "09:00",
  ends: "Never",
  action: "Custom Function",
  description: "",
});

const Schedules = () => {
  const [schedules, setSchedules] = useState([]);
  const [modal, setModal] = useState(null);
  const [showLogsModal, setShowLogsModal] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    const trimmedName = modal.name.trim();
    if (!trimmedName) {
      toast.error("Schedule name is required.");
      return;
    }

    const startDateTime = `${modal.startDate} ${modal.executionTime}`;

    if (modal.mode === "create") {
      const created = {
        id: `sch-${Date.now()}`,
        name: trimmedName,
        frequency: modal.frequency,
        startDate: modal.startDate,
        executionTime: modal.executionTime,
        startDateTime,
        nextExecution: startDateTime,
        ends: modal.ends,
        action: modal.action,
        description: modal.description.trim(),
        status: "active",
      };
      setSchedules((prev) => [...prev, created]);
      toast.success(`Schedule "${trimmedName}" created.`);
    } else {
      setSchedules((prev) =>
        prev.map((s) =>
          s.id === modal.id
            ? {
                ...s,
                name: trimmedName,
                frequency: modal.frequency,
                startDate: modal.startDate,
                executionTime: modal.executionTime,
                startDateTime,
                nextExecution: startDateTime,
                ends: modal.ends,
                action: modal.action,
                description: modal.description.trim(),
              }
            : s
        )
      );
      toast.success(`Schedule "${trimmedName}" updated.`);
    }
    setModal(null);
  };

  const handleToggleStatus = (schedule) => {
    const nextStatus = schedule.status === "active" ? "inactive" : "active";
    setSchedules((prev) =>
      prev.map((s) =>
        s.id === schedule.id ? { ...s, status: nextStatus } : s
      )
    );
    toast.success(`"${schedule.name}" marked as ${nextStatus}.`);
  };

  const handleRunNow = (schedule) => {
    toast.success(`Executed "${schedule.name}" manually.`);
  };

  const handleDelete = (schedule) => {
    setSchedules((prev) => prev.filter((s) => s.id !== schedule.id));
    toast.success(`"${schedule.name}" deleted.`);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-4">
        <h1 className="text-base font-semibold text-gray-900">Schedules</h1>
        <PrimaryButton
          type="button"
          onClick={() => setModal(createEmptySchedule())}
          className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          New Schedule
        </PrimaryButton>
      </div>

      {/* Table */}
      <div className="overflow-x-auto min-h-[380px]">
        <table className="w-full min-w-[740px] text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
              <th className="px-6 py-2.5 w-[24%]">Name</th>
              <th className="px-4 py-2.5 w-[20%]">Last Executed On</th>
              <th className="px-4 py-2.5 w-[20%]">Next Date</th>
              <th className="px-4 py-2.5 w-[14%]">Frequency</th>
              <th className="px-4 py-2.5 w-[10%]">Status</th>
              {schedules.length > 0 && (
                <th className="px-6 py-2.5 w-[12%] text-right">Actions</th>
              )}
            </tr>
          </thead>

          {schedules.length > 0 ? (
            <tbody className="divide-y divide-gray-100 text-sm">
              {schedules.map((sch) => (
                <tr
                  key={sch.id}
                  className="hover:bg-gray-50/70 transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <button
                      type="button"
                      onClick={() => setModal({ mode: "edit", ...sch })}
                      className="font-medium text-green-600 hover:text-green-700 hover:underline text-left"
                    >
                      {sch.name}
                    </button>
                    <p className="mt-0.5 text-[11px] text-gray-400">
                      {sch.action}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-600">
                    {sch.lastExecutedOn || "—"}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-600">
                    {sch.status === "active" ? sch.nextExecution : "Paused"}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-gray-700">
                    {sch.frequency}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${
                        sch.status === "active"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {sch.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        title="Run Now"
                        onClick={() => handleRunNow(sch)}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-green-50 hover:text-green-600"
                      >
                        <Play className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Edit Schedule"
                        onClick={() => setModal({ mode: "edit", ...sch })}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title={
                          sch.status === "active"
                            ? "Mark Inactive"
                            : "Mark Active"
                        }
                        onClick={() => handleToggleStatus(sch)}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-green-50 hover:text-green-600"
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete Schedule"
                        onClick={() => handleDelete(sch)}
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
                <td colSpan={5} className="px-6 py-24 text-center text-xs text-gray-500">
                  Create tasks and execute them in different time intervals with
                  Schedules.{" "}
                  <button
                    type="button"
                    onClick={() => setShowLogsModal(true)}
                    className="font-medium text-green-600 hover:text-green-700 hover:underline"
                  >
                    Learn More
                  </button>
                </td>
              </tr>
            </tbody>
          )}
        </table>
      </div>

      {/* Create / Edit Schedule Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="text-sm font-semibold text-gray-900">
                {modal.mode === "create"
                  ? "New Schedule"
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

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Schedule Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={modal.name}
                  onChange={(e) =>
                    setModal((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g. Daily Overdue Invoice Check"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Frequency
                  </label>
                  <Select
                    value={modal.frequency}
                    onChange={(e) =>
                      setModal((prev) => ({
                        ...prev,
                        frequency: e.target.value,
                      }))
                    }
                  >
                    {FREQUENCY_OPTIONS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Ends
                  </label>
                  <Select
                    value={modal.ends}
                    onChange={(e) =>
                      setModal((prev) => ({ ...prev, ends: e.target.value }))
                    }
                  >
                    {END_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Start Date
                  </label>
                  <Input
                    type="date"
                    value={modal.startDate}
                    onChange={(e) =>
                      setModal((prev) => ({
                        ...prev,
                        startDate: e.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Execution Time
                  </label>
                  <Input
                    type="time"
                    value={modal.executionTime}
                    onChange={(e) =>
                      setModal((prev) => ({
                        ...prev,
                        executionTime: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Action / Function to Execute
                </label>
                <Select
                  value={modal.action}
                  onChange={(e) =>
                    setModal((prev) => ({ ...prev, action: e.target.value }))
                  }
                >
                  {ACTION_OPTIONS.map((act) => (
                    <option key={act} value={act}>
                      {act}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={modal.description}
                  onChange={(e) =>
                    setModal((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Optional description..."
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton type="button" onClick={() => setModal(null)}>
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">
                  {modal.mode === "create" ? "Save Schedule" : "Update Schedule"}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Logs Modal */}
      {showLogsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Schedule Execution Logs
              </h3>
              <button
                type="button"
                onClick={() => setShowLogsModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 text-center text-xs text-gray-500">
              No scheduled executions recorded today.
            </div>
            <div className="flex justify-end border-t border-gray-100 px-5 py-3">
              <PrimaryButton
                type="button"
                onClick={() => setShowLogsModal(false)}
              >
                Close
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Schedules;
