import { useState } from "react";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Landmark,
  Settings,
  Unplug,
  X,
} from "lucide-react";
import { GhostButton, Input, PrimaryButton } from "./FormPrimitives";

const BANK_PARTNERS = [
  {
    key: "sbi",
    name: "SBI",
    fullWidth: true,
    accent: "text-blue-700 bg-blue-50 border-blue-100",
    subtitle:
      "Setup your SBI Current Account in MOS Accounts to experience the following benefits:",
    bullets: [
      "Initiate payments to vendors directly from MOS Accounts.",
      "Fetch bank feeds to reconcile transactions.",
      "View transaction status and get real-time visibility into your account balance.",
    ],
  },
  {
    key: "hsbc",
    name: "HSBC",
    fullWidth: false,
    accent: "text-red-700 bg-red-50 border-red-100",
    subtitle:
      "Simplify payments and banking as MOS Accounts partners with HSBC and brings you these benefits:",
    bullets: [
      "Make cross-border payments directly from MOS Accounts to your international vendors.",
      "Pay taxes from MOS Accounts without switching platforms.",
      "Fetch HSBC bank feeds to reconcile transactions and track payment status all in one platform.",
      "View your real-time account balance anytime.",
    ],
  },
  {
    key: "standard-chartered",
    name: "Standard Chartered",
    fullWidth: false,
    accent: "text-emerald-700 bg-emerald-50 border-emerald-100",
    subtitle:
      "We have partnered with Standard Chartered to offer banking solutions for your business.",
    bullets: [
      "Update bank statements automatically in MOS Accounts.",
      "Pay suppliers and track payment status.",
      "Easy receivable reconciliation using Virtual Accounts.",
      "Avail preferential cross-border transfer cost through Standard Chartered's international network.",
    ],
  },
];

const VendorPayments = () => {
  const [connectedBanks, setConnectedBanks] = useState({});
  const [setupModal, setSetupModal] = useState(null);
  const [learnMoreBank, setLearnMoreBank] = useState(null);

  const openSetup = (bank) => {
    const existing = connectedBanks[bank.key];
    setSetupModal({
      key: bank.key,
      name: bank.name,
      accountNumber: existing?.accountNumber || "",
      customerId: existing?.customerId || "",
    });
  };

  const handleSaveBank = (e) => {
    e.preventDefault();
    if (!setupModal.accountNumber.trim() || !setupModal.customerId.trim()) {
      toast.error("Account Number and Corporate/Customer ID are required.");
      return;
    }
    setConnectedBanks((prev) => ({
      ...prev,
      [setupModal.key]: {
        accountNumber: setupModal.accountNumber.trim(),
        customerId: setupModal.customerId.trim(),
      },
    }));
    toast.success(`${setupModal.name} connected for vendor payments.`);
    setSetupModal(null);
  };

  const handleDisconnect = (bank) => {
    setConnectedBanks((prev) => {
      const next = { ...prev };
      delete next[bank.key];
      return next;
    });
    toast.success(`${bank.name} disconnected.`);
  };

  const featured = BANK_PARTNERS[0];
  const secondary = BANK_PARTNERS.slice(1);

  const renderBankCard = (bank) => {
    const isConnected = !!connectedBanks[bank.key];
    return (
      <div
        key={bank.key}
        className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-xs"
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${bank.accent}`}
              >
                <Landmark className="h-4 w-4" />
              </span>
              <span className="text-base font-bold text-gray-900">
                {bank.name}
              </span>
            </div>

            {isConnected && (
              <span className="inline-flex items-center gap-1 rounded-full border border-green-200 bg-green-50 px-2.5 py-0.5 text-[11px] font-medium text-green-700">
                <CheckCircle2 className="h-3 w-3 text-green-600" />
                Connected
              </span>
            )}
          </div>

          <p className="mt-3 text-xs font-medium text-gray-700">
            {bank.subtitle}
          </p>

          <ul className="mt-2.5 list-disc pl-5 space-y-1.5 text-xs leading-relaxed text-gray-600">
            {bank.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 pt-2">
          {isConnected ? (
            <>
              <GhostButton
                type="button"
                onClick={() => openSetup(bank)}
                className="!px-3 !py-1.5 !text-xs inline-flex items-center gap-1.5"
              >
                <Settings className="h-3.5 w-3.5" />
                Configure
              </GhostButton>
              <button
                type="button"
                onClick={() => handleDisconnect(bank)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <Unplug className="h-3.5 w-3.5" />
                Disconnect
              </button>
            </>
          ) : (
            <PrimaryButton
              type="button"
              onClick={() => openSetup(bank)}
              className="!px-4 !py-1.5 !text-xs"
            >
              Set Up Now
            </PrimaryButton>
          )}

          <button
            type="button"
            onClick={() => setLearnMoreBank(bank)}
            className="text-xs font-medium text-green-600 hover:text-green-700 hover:underline"
          >
            Learn More
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="border-b border-gray-100 px-6 py-4">
        <h1 className="text-base font-semibold text-gray-900">
          Vendor Payments
        </h1>
      </div>

      <div className="p-6 max-w-5xl space-y-5">
        {/* Maintenance / Registration Notice */}
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-xs text-rose-900">
          <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">
              Connected banking status notice
            </p>
            <p className="mt-0.5 text-rose-800">
              You can configure your corporate bank credentials below to prepare
              for direct vendor payouts and automated bank feed reconciliation.
            </p>
          </div>
        </div>

        {/* Featured Bank (SBI) */}
        {renderBankCard(featured)}

        {/* Secondary Banks Grid (HSBC & Standard Chartered) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {secondary.map((bank) => renderBankCard(bank))}
        </div>
      </div>

      {/* Bank Setup Modal */}
      {setupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-green-600" />
                <h3 className="text-sm font-semibold text-gray-900">
                  Set Up {setupModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSetupModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveBank} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Current Account Number <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={setupModal.accountNumber}
                  onChange={(e) =>
                    setSetupModal((p) => ({
                      ...p,
                      accountNumber: e.target.value,
                    }))
                  }
                  placeholder="Enter corporate account number"
                  className="font-mono"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Corporate / Customer ID{" "}
                  <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={setupModal.customerId}
                  onChange={(e) =>
                    setSetupModal((p) => ({ ...p, customerId: e.target.value }))
                  }
                  placeholder="Enter bank corporate ID"
                  className="font-mono"
                />
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setSetupModal(null)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Connect Bank</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Learn More Modal */}
      {learnMoreBank && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                {learnMoreBank.name} Integration Overview
              </h3>
              <button
                type="button"
                onClick={() => setLearnMoreBank(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs leading-relaxed text-gray-600">
              <p>{learnMoreBank.subtitle}</p>
              <ul className="list-disc pl-5 space-y-1.5">
                {learnMoreBank.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <div className="flex justify-end pt-2">
                <PrimaryButton
                  type="button"
                  onClick={() => setLearnMoreBank(null)}
                >
                  Close
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorPayments;
