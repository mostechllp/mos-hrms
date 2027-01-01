import { useState } from "react";
import toast from "react-hot-toast";
import { Layers, PenTool, Plus, Trash2, X } from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Select,
} from "./FormPrimitives";

const CustomModulesOverviewSettings = () => {
  const [modules, setModules] = useState([]);
  const [modal, setModal] = useState(null);

  const openCreateModal = () =>
    setModal({
      name: "",
      pluralName: "",
      primaryField: "Name",
      visibility: "All Users",
      description: "",
    });

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {modules.length === 0 ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center px-6 py-16 text-center">
          {/* Illustration matching reference */}
          <div className="relative mb-6 flex h-28 w-36 items-center justify-center rounded-2xl bg-gray-100/80 p-4">
            <div className="w-full rounded-lg border border-dashed border-green-300 bg-white p-2.5 shadow-sm">
              <div className="mb-2 h-2.5 w-full rounded-sm bg-gradient-to-r from-green-500 to-green-400" />
              <div className="grid grid-cols-3 gap-1.5">
                <div className="h-6 rounded-sm bg-gray-100" />
                <div className="h-6 rounded-sm bg-gray-100" />
                <div className="h-6 rounded-sm bg-gray-100" />
              </div>
            </div>
            <div className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full bg-green-500 text-white shadow-md ring-4 ring-white">
              <PenTool className="h-4 w-4" />
            </div>
          </div>

          <h1 className="text-base font-semibold text-gray-900">
            Introducing Custom Modules
          </h1>
          <p className="mt-2 max-w-xl text-xs leading-relaxed text-gray-500">
            Create Custom Modules to record and track information that cannot be
            recorded in the pre-defined modules.
          </p>

          <PrimaryButton
            type="button"
            onClick={openCreateModal}
            className="mt-6 !px-5 !py-2 !text-xs"
          >
            Create Module
          </PrimaryButton>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-6 py-4">
            <div>
              <h1 className="text-base font-semibold text-gray-900">
                Custom Modules
              </h1>
              <p className="mt-0.5 text-xs text-gray-500">
                Manage custom modules created for your organization.
              </p>
            </div>
            <PrimaryButton
              type="button"
              onClick={openCreateModal}
              className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Module
            </PrimaryButton>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-gray-200 bg-gray-50 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-3">Module Name</th>
                  <th className="px-4 py-3">Plural Name</th>
                  <th className="px-4 py-3">Primary Field</th>
                  <th className="px-4 py-3">Visibility</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {modules.map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50/60">
                    <td className="px-6 py-3 font-medium text-gray-800">
                      <div className="flex items-center gap-2">
                        <Layers className="h-3.5 w-3.5 text-green-600" />
                        <span>{m.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{m.pluralName}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {m.primaryField}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{m.visibility}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700">
                        Active
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setModules((prev) =>
                            prev.filter((x) => x.id !== m.id)
                          )
                        }
                        className="text-gray-400 hover:text-red-500"
                        title="Delete module"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-semibold text-gray-900">
                Create Custom Module
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Singular Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={modal.name}
                  onChange={(e) =>
                    setModal((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Warranty Claim"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Plural Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={modal.pluralName}
                  onChange={(e) =>
                    setModal((p) => ({ ...p, pluralName: e.target.value }))
                  }
                  placeholder="e.g. Warranty Claims"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Primary Field Label
                </label>
                <Input
                  value={modal.primaryField}
                  onChange={(e) =>
                    setModal((p) => ({ ...p, primaryField: e.target.value }))
                  }
                  placeholder="Name"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Visibility
                </label>
                <Select
                  value={modal.visibility}
                  onChange={(e) =>
                    setModal((p) => ({ ...p, visibility: e.target.value }))
                  }
                >
                  <option value="All Users">All Users</option>
                  <option value="Admins Only">Admins Only</option>
                </Select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={modal.description}
                  onChange={(e) =>
                    setModal((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Describe what this module tracks..."
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs text-gray-800 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <GhostButton type="button" onClick={() => setModal(null)}>
                Cancel
              </GhostButton>
              <PrimaryButton
                type="button"
                onClick={() => {
                  if (!modal.name.trim() || !modal.pluralName.trim()) {
                    toast.error("Please enter both singular and plural names.");
                    return;
                  }
                  setModules((prev) => [
                    ...prev,
                    {
                      id: `cm-${Date.now()}`,
                      name: modal.name.trim(),
                      pluralName: modal.pluralName.trim(),
                      primaryField: modal.primaryField.trim() || "Name",
                      visibility: modal.visibility,
                      description: modal.description.trim(),
                    },
                  ]);
                  setModal(null);
                  toast.success("Custom module created.");
                }}
              >
                Save
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomModulesOverviewSettings;
