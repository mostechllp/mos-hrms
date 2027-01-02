import { useState } from "react";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  CreditCard,
  FileText,
  PenTool,
  Play,
  Printer,
  Send,
  Settings,
  ShieldCheck,
  User,
  UserCheck,
  X,
} from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Toggle,
} from "./FormPrimitives";

const SIGNABLE_MODULES = [
  { key: "invoices", label: "Invoices", default: true },
  { key: "quotes", label: "Quotes", default: false },
  { key: "credit-notes", label: "Credit Notes", default: true },
  { key: "purchase-orders", label: "Purchase Orders", default: false },
];

const DigitalSignature = () => {
  const [enabled, setEnabled] = useState(false);
  const [signatoryName, setSignatoryName] = useState("Authorized Signatory");
  const [signatoryTitle, setSignatoryTitle] = useState("Finance Manager");
  const [moduleRules, setModuleRules] = useState(
    Object.fromEntries(SIGNABLE_MODULES.map((m) => [m.key, m.default]))
  );

  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  const handleEnable = () => {
    setEnabled(true);
    toast.success("Digital Signature enabled for documents.");
  };

  const handleDisable = () => {
    setEnabled(false);
    toast.success("Digital Signature disabled.");
  };

  const handleSaveConfig = (e) => {
    e.preventDefault();
    if (!signatoryName.trim()) {
      toast.error("Signatory name is required.");
      return;
    }
    setEnabled(true);
    setShowConfigModal(false);
    toast.success("Digital Signature settings saved.");
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <h1 className="text-base font-semibold text-gray-900">
            Digital Signature
          </h1>
          {enabled && (
            <span className="inline-flex items-center gap-1 rounded-full border border-green-200 bg-green-50 px-2.5 py-0.5 text-[11px] font-medium text-green-700">
              <CheckCircle2 className="h-3 w-3 text-green-600" />
              Enabled
            </span>
          )}
        </div>
      </div>

      {/* Top Section */}
      <div className="p-6 border-b border-gray-100">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start max-w-4xl">
          {/* Left Preview Card */}
          <div className="rounded-xl border border-gray-200 bg-gradient-to-br from-green-50/70 via-white to-gray-50 overflow-hidden shadow-xs">
            <div className="border-b border-gray-100 bg-white/80 px-3.5 py-2 text-[11px] font-medium text-gray-600">
              Digital Signature
            </div>
            <div className="flex flex-col items-center justify-center px-5 py-7 text-center">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-800">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                <span>MOS Accounts</span>
              </div>
              <p className="mt-2 text-xs text-gray-600 leading-relaxed">
                Authenticating Documents Using{" "}
                <strong className="text-gray-900">Digital Signature</strong>
              </p>
              <button
                type="button"
                onClick={() => setShowGuideModal(true)}
                aria-label="How Digital Signature works"
                className="mt-4 flex h-10 w-10 items-center justify-center rounded-full bg-green-500 text-white shadow-md hover:bg-green-600 transition-colors"
              >
                <Play className="h-4 w-4 fill-white ml-0.5" />
              </button>
            </div>
          </div>

          {/* Right Action Panel */}
          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">
                Digital Signature for Documents
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                Enabling this option allows you to digitally sign and
                authenticate your documents before sending them to your
                customers.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {enabled ? (
                <>
                  <PrimaryButton
                    type="button"
                    onClick={() => setShowConfigModal(true)}
                    className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Configure Signature
                  </PrimaryButton>
                  <GhostButton
                    type="button"
                    onClick={handleDisable}
                    className="!px-3.5 !py-1.5 !text-xs"
                  >
                    Disable
                  </GhostButton>
                </>
              ) : (
                <PrimaryButton
                  type="button"
                  onClick={handleEnable}
                  className="!px-4 !py-2 !text-xs"
                >
                  Enable Signature
                </PrimaryButton>
              )}
            </div>

            {enabled && (
              <div className="rounded-xl border border-green-100 bg-green-50/50 px-4 py-3 text-xs text-gray-700 flex flex-wrap gap-x-6 gap-y-1">
                <span>
                  <strong className="text-gray-900">Signatory:</strong>{" "}
                  {signatoryName}
                </span>
                <span>
                  <strong className="text-gray-900">Designation:</strong>{" "}
                  {signatoryTitle}
                </span>
              </div>
            )}

            <div className="rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3 text-xs text-gray-600">
              <strong className="text-gray-800">Note:</strong> Only authorized
              users with signing permissions can apply digital signatures to
              finalized PDF documents.
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Document Signature Cycle */}
      <div className="bg-gray-50/40 px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-center text-sm font-semibold text-gray-800">
            Document Signature Cycle
          </h3>

          <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs overflow-x-auto">
            <div className="min-w-[660px]">
              <div className="mb-4 inline-block border-b-2 border-green-500 pb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                FOR INVOICES
              </div>

              <div className="grid grid-cols-[150px_1fr_130px_130px_170px] items-center gap-3">
                {/* Row 1: Admin Users */}
                <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/60 px-3 py-2 text-xs font-medium text-gray-800">
                  <UserCheck className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>ADMIN USERS</span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="h-px flex-1 border-t border-dashed border-amber-300" />
                  <span className="text-[9px] font-medium uppercase tracking-wide text-gray-400">
                    CREATE TRANSACTIONS
                  </span>
                  <div className="h-px flex-1 border-t border-dashed border-amber-300" />
                </div>

                <div className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700">
                  <FileText className="h-3.5 w-3.5 text-gray-500" />
                  <span>DRAFT</span>
                </div>

                <div className="flex items-center justify-center gap-1.5 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
                  <PenTool className="h-3.5 w-3.5 text-green-600" />
                  <span>SIGNED</span>
                </div>

                {/* Actions Box (spans 2 rows visually) */}
                <div className="row-span-2 rounded-xl border border-green-200 bg-green-50/30 p-3 space-y-2 text-[11px] font-medium text-gray-700">
                  <div className="flex items-center gap-2">
                    <Send className="h-3.5 w-3.5 text-green-600" />
                    <span>SEND</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-3.5 w-3.5 text-green-600" />
                    <span>RECORD PAYMENT</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Printer className="h-3.5 w-3.5 text-green-600" />
                    <span>PRINT</span>
                  </div>
                  <div className="pt-1 text-[10px] text-gray-400">
                    &amp; OTHER ACTIONS
                  </div>
                </div>

                {/* Row 2: Other Users */}
                <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700">
                  <User className="h-4 w-4 text-gray-500 shrink-0" />
                  <span>OTHER USERS</span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="h-px flex-1 border-t border-dashed border-gray-300" />
                  <span className="text-[9px] font-medium uppercase tracking-wide text-gray-400">
                    CREATE TRANSACTIONS
                  </span>
                  <div className="h-px flex-1 border-t border-dashed border-gray-300" />
                </div>

                <div className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700">
                  <FileText className="h-3.5 w-3.5 text-gray-500" />
                  <span>DRAFT</span>
                </div>

                <div className="flex items-center justify-center">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-green-300 bg-green-50 text-green-600">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs text-gray-500">
            <strong className="text-gray-700">Note:</strong> Any changes made to
            a signed document will not reflect in the PDF unless it is signed
            again to ensure its authenticity.
          </p>
        </div>
      </div>

      {/* Configure Signature Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Configure Digital Signature
              </h3>
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveConfig} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Signatory Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={signatoryName}
                  onChange={(e) => setSignatoryName(e.target.value)}
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Designation / Title
                </label>
                <Input
                  type="text"
                  value={signatoryTitle}
                  onChange={(e) => setSignatoryTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">
                  Apply Signature to Modules
                </label>
                <div className="space-y-2 rounded-xl border border-gray-200 bg-gray-50/50 p-3">
                  {SIGNABLE_MODULES.map((mod) => (
                    <div
                      key={mod.key}
                      className="flex items-center justify-between text-xs text-gray-700"
                    >
                      <span>{mod.label}</span>
                      <Toggle
                        checked={!!moduleRules[mod.key]}
                        onChange={(val) =>
                          setModuleRules((prev) => ({
                            ...prev,
                            [mod.key]: val,
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Save Configuration</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Guide Modal */}
      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                How Digital Signature Works
              </h3>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs leading-relaxed text-gray-600">
              <p>
                1. Click <strong className="text-gray-800">Enable Signature</strong>{" "}
                and configure your authorized signatory details.
              </p>
              <p>
                2. When an invoice or document is finalized, authorized admins
                can sign it before sending or printing.
              </p>
              <p>
                3. Any subsequent edit to a signed transaction invalidates the
                previous signature until it is re-signed.
              </p>
              <div className="flex justify-end pt-2">
                <PrimaryButton
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                >
                  Got it
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DigitalSignature;
