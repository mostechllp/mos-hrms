import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Check,
  Copy,
  Eye,
  MoreVertical,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  Input,
  Select,
  PrimaryButton,
  GhostButton,
} from "./FormPrimitives";

const PDF_MODULES = [
  { key: "quotes", label: "Quotes", docTitle: "QUOTE", docPrefix: "QT-000001" },
  { key: "sales-orders", label: "Sales Orders", docTitle: "SALES ORDER", docPrefix: "SO-00001" },
  { key: "delivery-challans", label: "Delivery Challans", docTitle: "DELIVERY CHALLAN", docPrefix: "DC-00001" },
  { key: "invoices", label: "Invoices", docTitle: "TAX INVOICE", docPrefix: "INV-000002" },
  { key: "credit-notes", label: "Credit Notes", docTitle: "CREDIT NOTE", docPrefix: "CN-00001" },
  { key: "purchase-orders", label: "Purchase Orders", docTitle: "PURCHASE ORDER", docPrefix: "PO-00001" },
  { key: "payment-receipts", label: "Payment Receipts", docTitle: "PAYMENT RECEIPT", docPrefix: "PR-00001" },
  { key: "checks", label: "Checks", docTitle: "CHECK", docPrefix: "CHK-00001" },
  { key: "customer-statements", label: "Customer Statements", docTitle: "CUSTOMER STATEMENT", docPrefix: "CS-00001" },
  { key: "bills", label: "Bills", docTitle: "BILL", docPrefix: "BILL-00001" },
  { key: "expenses", label: "Expenses", docTitle: "EXPENSE", docPrefix: "EXP-00001" },
  { key: "vendor-credits", label: "Vendor Credits", docTitle: "VENDOR CREDIT", docPrefix: "DN-00001" },
  { key: "vendor-payments", label: "Vendor Payments", docTitle: "VENDOR PAYMENT", docPrefix: "VP-00001" },
  { key: "vendor-statements", label: "Vendor Statements", docTitle: "VENDOR STATEMENT", docPrefix: "VS-00001" },
  { key: "journals", label: "Journals", docTitle: "JOURNAL", docPrefix: "JRN-00003" },
];

const LAYOUT_STYLES = [
  { id: "spreadsheet", label: "Spreadsheet" },
  { id: "standard", label: "Standard" },
  { id: "modern", label: "Modern" },
  { id: "compact", label: "Compact" },
];

const ACCENT_COLORS = [
  { id: "green", label: "Emerald Green", hex: "#22c55e" },
  { id: "slate", label: "Charcoal Slate", hex: "#334155" },
  { id: "teal", label: "Deep Teal", hex: "#0d9488" },
  { id: "amber", label: "Warm Amber", hex: "#d97706" },
];

const DEFAULT_COLUMNS = [
  { key: "index", label: "#", enabled: true },
  { key: "item", label: "Item & Description", enabled: true },
  { key: "qty", label: "Qty", enabled: true },
  { key: "rate", label: "Rate", enabled: true },
  { key: "discount", label: "Discount", enabled: false },
  { key: "tax", label: "Tax", enabled: true },
  { key: "amount", label: "Amount", enabled: true },
];

const buildInitialTemplates = () => {
  const map = {};
  PDF_MODULES.forEach((mod) => {
    map[mod.key] = [
      {
        id: `${mod.key}-spreadsheet`,
        name: "Spreadsheet Template",
        layout: "spreadsheet",
        docTitle: mod.docTitle,
        docNumber: mod.docPrefix,
        accentColor: "#22c55e",
        status: "active",
        isDefault: true,
        columns: DEFAULT_COLUMNS.map((c) => ({ ...c })),
      },
      {
        id: `${mod.key}-standard`,
        name: "Standard Template",
        layout: "standard",
        docTitle: mod.docTitle,
        docNumber: mod.docPrefix,
        accentColor: "#334155",
        status: "active",
        isDefault: false,
        columns: DEFAULT_COLUMNS.map((c) =>
          c.key === "discount" ? { ...c, enabled: true } : { ...c }
        ),
      },
    ];
  });
  return map;
};

const TemplateDocumentPreview = ({ template, compact = true }) => {
  const enabledCols = template.columns.filter((c) => c.enabled);
  const isSpreadsheet = template.layout === "spreadsheet";
  const isModern = template.layout === "modern";
  const headerBg = isSpreadsheet ? "#f3f4f6" : template.accentColor;
  const headerText = isSpreadsheet ? "#111827" : "#ffffff";

  return (
    <div
      className={`w-full bg-white text-gray-800 select-none ${
        compact ? "p-3.5 text-[7px] leading-[1.35]" : "p-6 text-xs leading-relaxed"
      }`}
    >
      {/* Top Header */}
      <div
        className={`flex items-start justify-between ${
          isModern ? "border-b-2 pb-2.5" : "pb-2"
        }`}
        style={isModern ? { borderColor: template.accentColor } : undefined}
      >
        <div className="flex items-start gap-2">
          <div
            className={`flex items-center justify-center rounded-full font-bold text-white shrink-0 ${
              compact ? "h-6 w-6 text-[10px]" : "h-10 w-10 text-base"
            }`}
            style={{ backgroundColor: template.accentColor }}
          >
            M
          </div>
          <div>
            <p className={`font-semibold text-gray-900 ${compact ? "text-[8px]" : "text-sm"}`}>
              Mostech Solutions
            </p>
            <p className="text-gray-400">Business Bay, Dubai</p>
            <p className="text-gray-400">TRN: 100458291000003</p>
          </div>
        </div>
        <div className="text-right">
          <p
            className={`font-bold tracking-wide ${
              compact ? "text-[10px]" : "text-lg"
            }`}
            style={{ color: isModern ? template.accentColor : "#111827" }}
          >
            {template.docTitle}
          </p>
          <p className="text-gray-500"># {template.docNumber}</p>
        </div>
      </div>

      {/* Meta Grid */}
      <div
        className={`grid grid-cols-2 gap-2 ${
          isSpreadsheet ? "border border-gray-200 p-1.5 my-2" : "my-2.5"
        }`}
      >
        <div>
          <p className="font-semibold text-gray-600">Bill To</p>
          <p className="font-medium text-gray-900">Acme Trading LLC</p>
          <p className="text-gray-400">Sheikh Zayed Road, Dubai</p>
        </div>
        <div className="text-right">
          <p className="text-gray-500">
            Date: <span className="text-gray-800 font-medium">01/01/2027</span>
          </p>
          <p className="text-gray-500">
            Terms: <span className="text-gray-800 font-medium">Net 30</span>
          </p>
        </div>
      </div>

      {/* Line Items Table */}
      <table
        className={`w-full border-collapse ${
          isSpreadsheet ? "border border-gray-200" : ""
        }`}
      >
        <thead>
          <tr style={{ backgroundColor: headerBg, color: headerText }}>
            {enabledCols.map((col) => (
              <th
                key={col.key}
                className={`font-semibold text-left ${
                  compact ? "px-1.5 py-1" : "px-2.5 py-1.5"
                } ${isSpreadsheet ? "border border-gray-200" : ""}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[
            { index: "1", item: "HRMS Enterprise License", qty: "1.00", rate: "500.00", discount: "0.00", tax: "25.00", amount: "525.00" },
            { index: "2", item: "Implementation & Setup", qty: "1.00", rate: "250.00", discount: "0.00", tax: "12.50", amount: "262.50" },
          ].map((sample) => (
            <tr key={sample.index} className="border-b border-gray-100">
              {enabledCols.map((col) => (
                <td
                  key={col.key}
                  className={`${compact ? "px-1.5 py-1" : "px-2.5 py-1.5"} ${
                    isSpreadsheet ? "border border-gray-200" : ""
                  } text-gray-700`}
                >
                  {sample[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="mt-2.5 flex justify-end">
        <div className={compact ? "w-28 space-y-0.5" : "w-48 space-y-1"}>
          <div className="flex justify-between text-gray-500">
            <span>Sub Total</span>
            <span>750.00</span>
          </div>
          <div className="flex justify-between text-gray-500">
            <span>VAT (5%)</span>
            <span>37.50</span>
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-1 font-semibold text-gray-900">
            <span>Total</span>
            <span>787.50</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-3 border-t border-gray-100 pt-1.5 text-gray-400">
        <p className="font-medium text-gray-500">Terms & Conditions</p>
        <p>Thank you for your business.</p>
      </div>
    </div>
  );
};

const PdfTemplates = () => {
  const [activeModuleKey, setActiveModuleKey] = useState("quotes");
  const [statusFilter, setStatusFilter] = useState("all");
  const [templatesByModule, setTemplatesByModule] = useState(
    buildInitialTemplates
  );
  const [openMenuId, setOpenMenuId] = useState(null);

  // Preview modal
  const [previewTemplate, setPreviewTemplate] = useState(null);

  // Gallery / Customizer modal
  const [editorState, setEditorState] = useState(null);

  const activeModule = useMemo(
    () => PDF_MODULES.find((m) => m.key === activeModuleKey) || PDF_MODULES[0],
    [activeModuleKey]
  );

  const moduleTemplates = useMemo(
    () => templatesByModule[activeModule.key] || [],
    [templatesByModule, activeModule.key]
  );

  const filteredTemplates = useMemo(() => {
    if (statusFilter === "all") return moduleTemplates;
    return moduleTemplates.filter((t) => t.status === statusFilter);
  }, [moduleTemplates, statusFilter]);

  const openNewTemplateModal = () => {
    setEditorState({
      mode: "create",
      template: {
        id: `${activeModule.key}-${Date.now()}`,
        name: "",
        layout: "standard",
        docTitle: activeModule.docTitle,
        docNumber: activeModule.docPrefix,
        accentColor: "#22c55e",
        status: "active",
        isDefault: false,
        columns: DEFAULT_COLUMNS.map((c) => ({ ...c })),
      },
    });
  };

  const openEditTemplateModal = (template) => {
    setOpenMenuId(null);
    setEditorState({
      mode: "edit",
      template: {
        ...template,
        columns: template.columns.map((c) => ({ ...c })),
      },
    });
  };

  const handleSetDefault = (templateId) => {
    setOpenMenuId(null);
    setTemplatesByModule((prev) => ({
      ...prev,
      [activeModule.key]: prev[activeModule.key].map((t) => ({
        ...t,
        isDefault: t.id === templateId,
        status: t.id === templateId ? "active" : t.status,
      })),
    }));
    toast.success("Default template updated.");
  };

  const handleToggleStatus = (template) => {
    setOpenMenuId(null);
    if (template.isDefault && template.status === "active") {
      toast.error("Default template cannot be marked inactive.");
      return;
    }
    const nextStatus = template.status === "active" ? "inactive" : "active";
    setTemplatesByModule((prev) => ({
      ...prev,
      [activeModule.key]: prev[activeModule.key].map((t) =>
        t.id === template.id ? { ...t, status: nextStatus } : t
      ),
    }));
    toast.success(`Template marked as ${nextStatus}.`);
  };

  const handleCloneTemplate = (template) => {
    setOpenMenuId(null);
    const cloned = {
      ...template,
      id: `${activeModule.key}-${Date.now()}`,
      name: `${template.name} (Copy)`,
      isDefault: false,
      columns: template.columns.map((c) => ({ ...c })),
    };
    setTemplatesByModule((prev) => ({
      ...prev,
      [activeModule.key]: [...prev[activeModule.key], cloned],
    }));
    toast.success("Template cloned.");
  };

  const handleDeleteTemplate = (template) => {
    setOpenMenuId(null);
    if (template.isDefault) {
      toast.error("Default template cannot be deleted.");
      return;
    }
    setTemplatesByModule((prev) => ({
      ...prev,
      [activeModule.key]: prev[activeModule.key].filter(
        (t) => t.id !== template.id
      ),
    }));
    toast.success("Template deleted.");
  };

  const handleSaveEditor = (e) => {
    e.preventDefault();
    const { mode, template } = editorState;
    const trimmedName = template.name.trim();
    if (!trimmedName) {
      toast.error("Please enter a template name.");
      return;
    }
    if (!template.columns.some((c) => c.enabled)) {
      toast.error("Enable at least one line-item column.");
      return;
    }

    const updatedTemplate = { ...template, name: trimmedName };
    setTemplatesByModule((prev) => {
      const current = prev[activeModule.key] || [];
      const next =
        mode === "create"
          ? [...current, updatedTemplate]
          : current.map((t) =>
              t.id === updatedTemplate.id ? updatedTemplate : t
            );
      return { ...prev, [activeModule.key]: next };
    });

    setEditorState(null);
    toast.success(
      mode === "create"
        ? `Template "${trimmedName}" added to ${activeModule.label}.`
        : `Template "${trimmedName}" updated.`
    );
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-[210px_1fr] min-h-[640px]">
        {/* Left Module List */}
        <aside className="border-b md:border-b-0 md:border-r border-gray-100 bg-gray-50/50 py-2">
          <ul className="flex md:flex-col overflow-x-auto md:overflow-x-visible px-2 gap-0.5">
            {PDF_MODULES.map((mod) => {
              const isActive = mod.key === activeModule.key;
              return (
                <li key={mod.key} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModuleKey(mod.key);
                      setOpenMenuId(null);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      isActive
                        ? "bg-green-50 text-green-700 font-medium"
                        : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900"
                    }`}
                  >
                    {mod.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Right Template Area */}
        <div className="flex flex-col">
          {/* Top Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600">
                <span className="text-gray-400">Status :</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter templates by status"
                  className="bg-transparent font-medium text-gray-800 outline-none cursor-pointer"
                >
                  <option value="all">All</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <span className="text-xs text-gray-400 hidden sm:inline">
                {activeModule.label} ({filteredTemplates.length})
              </span>
            </div>

            <PrimaryButton
              type="button"
              onClick={openNewTemplateModal}
              className="!px-3 !py-1.5 !text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              New Template
            </PrimaryButton>
          </div>

          {/* Cards Grid */}
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredTemplates.map((template) => (
              <div key={template.id} className="group flex flex-col">
                <div className="relative rounded-xl border border-gray-200 bg-gray-50/40 overflow-hidden shadow-xs transition-all hover:border-green-300 hover:shadow-md h-[320px] flex flex-col">
                  {/* Miniature Document Preview */}
                  <div className="flex-1 overflow-hidden">
                    <TemplateDocumentPreview template={template} compact />
                  </div>

                  {/* Hover Action Overlay */}
                  <div className="absolute inset-0 bg-gray-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(template)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-gray-800 shadow hover:bg-gray-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditTemplateModal(template)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-green-500 px-3 py-1.5 text-xs font-medium text-white shadow hover:bg-green-600"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Customize
                    </button>
                  </div>

                  {/* Bottom Badges & Menu */}
                  <div className="relative z-10 flex items-center justify-between border-t border-gray-100 bg-white/95 px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      {template.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                          <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                          Default
                        </span>
                      )}
                      {template.status === "inactive" && (
                        <span className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
                          Inactive
                        </span>
                      )}
                    </div>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId(
                            openMenuId === template.id ? null : template.id
                          )
                        }
                        aria-label="Template options"
                        className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>

                      {openMenuId === template.id && (
                        <div className="absolute bottom-full right-0 mb-1 w-44 rounded-xl border border-gray-200 bg-white py-1 shadow-lg z-30 text-xs">
                          <button
                            type="button"
                            onClick={() => openEditTemplateModal(template)}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-50"
                          >
                            <Pencil className="h-3.5 w-3.5 text-gray-400" />
                            Edit / Customize
                          </button>
                          {!template.isDefault && (
                            <button
                              type="button"
                              onClick={() => handleSetDefault(template.id)}
                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-50"
                            >
                              <Check className="h-3.5 w-3.5 text-green-500" />
                              Set as Default
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCloneTemplate(template)}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-50"
                          >
                            <Copy className="h-3.5 w-3.5 text-gray-400" />
                            Clone
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(template)}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-50"
                          >
                            <Eye className="h-3.5 w-3.5 text-gray-400" />
                            {template.status === "active"
                              ? "Mark as Inactive"
                              : "Mark as Active"}
                          </button>
                          {!template.isDefault && (
                            <button
                              type="button"
                              onClick={() => handleDeleteTemplate(template)}
                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <p className="mt-2.5 text-sm font-medium text-gray-800">
                  {template.name}
                </p>
              </div>
            ))}

            {/* New Template Card */}
            <div className="flex flex-col">
              <div className="h-[320px] rounded-xl border border-dashed border-gray-300 bg-gray-50/40 p-6 flex flex-col items-start justify-center transition-colors hover:border-green-400 hover:bg-green-50/20">
                <h2 className="text-base font-semibold text-gray-900">
                  New Template
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-gray-500">
                  Click to add a template from our gallery. You can customize
                  the template title, columns, and headers in line item table.
                </p>
                <PrimaryButton
                  type="button"
                  onClick={openNewTemplateModal}
                  className="mt-4 !px-3.5 !py-2 !text-xs inline-flex items-center gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  {previewTemplate.name}
                </h3>
                <p className="text-xs text-gray-500">{activeModule.label}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-y-auto bg-gray-100 p-6">
              <div className="mx-auto max-w-xl rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
                <TemplateDocumentPreview
                  template={previewTemplate}
                  compact={false}
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-gray-100 px-5 py-3">
              <GhostButton
                type="button"
                onClick={() => setPreviewTemplate(null)}
              >
                Close
              </GhostButton>
              <PrimaryButton
                type="button"
                onClick={() => {
                  const target = previewTemplate;
                  setPreviewTemplate(null);
                  openEditTemplateModal(target);
                }}
              >
                Customize Template
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}

      {/* Template Gallery & Customizer Modal */}
      {editorState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-4xl rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <div>
                <h3 className="text-base font-semibold text-gray-900">
                  {editorState.mode === "create"
                    ? `New ${activeModule.label} Template`
                    : `Customize ${editorState.template.name}`}
                </h3>
                <p className="text-xs text-gray-500">
                  Choose a gallery layout and customize title, accent color, and
                  line-item columns.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorState(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditor}>
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] max-h-[75vh] overflow-y-auto">
                {/* Left Controls */}
                <div className="p-6 space-y-5 border-b lg:border-b-0 lg:border-r border-gray-100">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Template Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="text"
                        value={editorState.template.name}
                        onChange={(e) =>
                          setEditorState((prev) => ({
                            ...prev,
                            template: {
                              ...prev.template,
                              name: e.target.value,
                            },
                          }))
                        }
                        placeholder="e.g. Modern Green Template"
                        autoFocus
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Document Title
                      </label>
                      <Input
                        type="text"
                        value={editorState.template.docTitle}
                        onChange={(e) =>
                          setEditorState((prev) => ({
                            ...prev,
                            template: {
                              ...prev.template,
                              docTitle: e.target.value,
                            },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Gallery Layout
                      </label>
                      <Select
                        value={editorState.template.layout}
                        onChange={(e) =>
                          setEditorState((prev) => ({
                            ...prev,
                            template: {
                              ...prev.template,
                              layout: e.target.value,
                            },
                          }))
                        }
                      >
                        {LAYOUT_STYLES.map((style) => (
                          <option key={style.id} value={style.id}>
                            {style.label}
                          </option>
                        ))}
                      </Select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Accent Color
                      </label>
                      <div className="flex items-center gap-2.5 pt-1">
                        {ACCENT_COLORS.map((c) => {
                          const selected =
                            editorState.template.accentColor === c.hex;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              title={c.label}
                              onClick={() =>
                                setEditorState((prev) => ({
                                  ...prev,
                                  template: {
                                    ...prev.template,
                                    accentColor: c.hex,
                                  },
                                }))
                              }
                              className={`h-7 w-7 rounded-full border-2 transition-transform ${
                                selected
                                  ? "border-gray-900 scale-110"
                                  : "border-transparent hover:scale-105"
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Line Item Columns */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-2">
                      Line Item Table Columns & Headers
                    </label>
                    <div className="space-y-2 rounded-xl border border-gray-200 bg-gray-50/50 p-3">
                      {editorState.template.columns.map((col) => (
                        <div
                          key={col.key}
                          className="flex items-center gap-3"
                        >
                          <input
                            type="checkbox"
                            checked={col.enabled}
                            onChange={(e) =>
                              setEditorState((prev) => ({
                                ...prev,
                                template: {
                                  ...prev.template,
                                  columns: prev.template.columns.map((c) =>
                                    c.key === col.key
                                      ? { ...c, enabled: e.target.checked }
                                      : c
                                  ),
                                },
                              }))
                            }
                            className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                          />
                          <Input
                            type="text"
                            value={col.label}
                            disabled={!col.enabled}
                            onChange={(e) =>
                              setEditorState((prev) => ({
                                ...prev,
                                template: {
                                  ...prev.template,
                                  columns: prev.template.columns.map((c) =>
                                    c.key === col.key
                                      ? { ...c, label: e.target.value }
                                      : c
                                  ),
                                },
                              }))
                            }
                            className="!py-1.5 !text-xs disabled:bg-gray-100 disabled:text-gray-400"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Live Preview */}
                <div className="bg-gray-100 p-5 flex flex-col">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 mb-2.5">
                    Live Preview
                  </span>
                  <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                    <TemplateDocumentPreview
                      template={editorState.template}
                      compact
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 px-6 py-4">
                <GhostButton
                  type="button"
                  onClick={() => setEditorState(null)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">
                  {editorState.mode === "create"
                    ? "Save Template"
                    : "Update Template"}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PdfTemplates;
