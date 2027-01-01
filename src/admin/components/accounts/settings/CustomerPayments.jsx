import { useState } from "react";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Landmark,
  Settings,
  ShieldCheck,
  Smartphone,
  Star,
  Unplug,
  X,
} from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Toggle,
} from "./FormPrimitives";

const GATEWAYS = [
  {
    key: "razorpay",
    name: "Razorpay",
    desc: "Razorpay is a payments platform supporting both domestic and international payments. Enjoy high success rates & 100+ payment options to grow your business.",
    feeLabel: "View Razorpay's Transaction Fees",
    autochargeNote: null,
  },
  {
    key: "paytm",
    name: "Paytm PG",
    desc: "Paytm Payment Gateway enables you to accept payments easily through payment modes such as UPI, debit & credit cards, net banking, and wallets.",
    feeLabel: "View Paytm's Transaction Fees",
    autochargeNote: "Autocharge is not available",
  },
];

const CustomerPayments = () => {
  const [connectedGateways, setConnectedGateways] = useState({});
  const [setupModal, setSetupModal] = useState(null);

  // Card Verification Settings Modal
  const [showCardModal, setShowCardModal] = useState(false);
  const [requireCvv, setRequireCvv] = useState(true);
  const [require3ds, setRequire3ds] = useState(true);
  const [saveCardConsent, setSaveCardConsent] = useState(true);

  const openSetupModal = (key, name) => {
    const existing = connectedGateways[key];
    setSetupModal({
      key,
      name,
      merchantId: existing?.merchantId || "",
      secretKey: existing?.secretKey || "",
      testMode: existing?.testMode ?? false,
    });
  };

  const handleSaveGateway = (e) => {
    e.preventDefault();
    if (!setupModal.merchantId.trim() || !setupModal.secretKey.trim()) {
      toast.error("Merchant ID / Key ID and Secret Key are required.");
      return;
    }
    setConnectedGateways((prev) => ({
      ...prev,
      [setupModal.key]: {
        merchantId: setupModal.merchantId.trim(),
        secretKey: setupModal.secretKey.trim(),
        testMode: setupModal.testMode,
      },
    }));
    toast.success(`${setupModal.name} configured successfully.`);
    setSetupModal(null);
  };

  const handleDisconnect = (key, name) => {
    setConnectedGateways((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    toast.success(`${name} disconnected.`);
  };

  const handleSaveCardSettings = (e) => {
    e.preventDefault();
    setShowCardModal(false);
    toast.success("Card verification settings saved.");
  };

  const mosConnected = !!connectedGateways.mos;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-4">
        <h1 className="text-base font-semibold text-gray-900">
          Customer Payments
        </h1>
        <button
          type="button"
          onClick={() => setShowCardModal(true)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600 hover:text-green-700 hover:underline"
        >
          <CreditCard className="h-3.5 w-3.5" />
          Card Verification Settings
        </button>
      </div>

      <div className="p-6 space-y-6 max-w-5xl">
        {/* Featured Unified Gateway Card (MOS Payments) */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500 text-white font-bold text-sm">
                  M
                </div>
                <span className="text-base font-semibold text-gray-900">
                  MOS Payments
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                Preferred Gateway
              </span>
              {mosConnected && (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-50 border border-green-200 px-2.5 py-0.5 text-[11px] font-medium text-green-700">
                  <CheckCircle2 className="h-3 w-3 text-green-600" />
                  Connected
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {mosConnected ? (
                <>
                  <GhostButton
                    type="button"
                    onClick={() => openSetupModal("mos", "MOS Payments")}
                    className="!px-3 !py-1.5 !text-xs inline-flex items-center gap-1.5"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Configure
                  </GhostButton>
                  <button
                    type="button"
                    onClick={() => handleDisconnect("mos", "MOS Payments")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <Unplug className="h-3.5 w-3.5" />
                    Disconnect
                  </button>
                </>
              ) : (
                <PrimaryButton
                  type="button"
                  onClick={() => openSetupModal("mos", "MOS Payments")}
                  className="!px-4 !py-1.5 !text-xs"
                >
                  Set Up Now
                </PrimaryButton>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-1">
            <h2 className="text-sm font-semibold text-gray-900">
              Our{" "}
              <span className="underline decoration-green-500 decoration-2 underline-offset-4">
                unified payments solution
              </span>{" "}
              that&apos;s built for your business apps
            </h2>
            <p className="text-xs leading-relaxed text-gray-500 max-w-3xl">
              With MOS Payments, you can collect payments online and in person,
              all in one place. It works seamlessly with MOS Accounts to
              automate reconciliation and give you a secure, efficient payment
              experience.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-100 pt-5">
            {/* Online Payments */}
            <div className="space-y-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                ONLINE PAYMENTS
              </p>
              <p className="text-xs font-medium text-gray-700">
                Supported Payment Methods
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-700">
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="h-3.5 w-3.5 text-green-600" />
                  UPI
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5 text-green-600" />
                  Cards
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Landmark className="h-3.5 w-3.5 text-green-600" />
                  Net Banking
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  toast("Standard platform rates apply based on payment mode.")
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-green-600 hover:underline pt-1"
              >
                View Platform Fee Details
                <ExternalLink className="h-3 w-3" />
              </button>
            </div>

            {/* In-person Payments */}
            <div className="space-y-1.5 md:border-l md:border-gray-100 md:pl-6">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                IN-PERSON PAYMENTS
              </p>
              <p className="text-xs font-semibold text-gray-800">
                Start accepting in-person payments
              </p>
              <p className="text-xs leading-relaxed text-gray-500">
                Collect in-person payments with the same MOS Payments account
                you use for online payments. Accept card, UPI, and contactless
                payments with a POS device.
              </p>
            </div>
          </div>
        </div>

        {/* Third-Party Gateways Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {GATEWAYS.map((gw) => {
            const isConnected = !!connectedGateways[gw.key];
            return (
              <div
                key={gw.key}
                className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-gray-900">
                        {gw.name}
                      </span>
                      {isConnected && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-50 border border-green-200 px-2 py-0.5 text-[11px] font-medium text-green-700">
                          <CheckCircle2 className="h-3 w-3 text-green-600" />
                          Connected
                        </span>
                      )}
                    </div>
                    {gw.autochargeNote && (
                      <span className="text-[11px] font-medium text-orange-600">
                        {gw.autochargeNote}
                      </span>
                    )}
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-gray-500">
                    {gw.desc}
                  </p>
                </div>

                <div className="mt-5 border-t border-gray-100 pt-4 space-y-3">
                  <div>
                    <p className="text-[11px] text-gray-500">
                      Online Transaction Fees
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        toast(`Standard ${gw.name} gateway fees apply.`)
                      }
                      className="text-xs font-medium text-green-600 hover:underline"
                    >
                      {gw.feeLabel}
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    {isConnected ? (
                      <>
                        <GhostButton
                          type="button"
                          onClick={() => openSetupModal(gw.key, gw.name)}
                          className="!px-3 !py-1.5 !text-xs"
                        >
                          Configure
                        </GhostButton>
                        <button
                          type="button"
                          onClick={() => handleDisconnect(gw.key, gw.name)}
                          className="text-xs font-medium text-red-600 hover:underline"
                        >
                          Disconnect
                        </button>
                      </>
                    ) : (
                      <PrimaryButton
                        type="button"
                        onClick={() => openSetupModal(gw.key, gw.name)}
                        className="!px-4 !py-1.5 !text-xs"
                      >
                        Set Up Now
                      </PrimaryButton>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gateway Setup Modal */}
      {setupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Set Up {setupModal.name}
              </h3>
              <button
                type="button"
                onClick={() => setSetupModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveGateway} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Merchant ID / Key ID <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={setupModal.merchantId}
                  onChange={(e) =>
                    setSetupModal((p) => ({ ...p, merchantId: e.target.value }))
                  }
                  placeholder="Enter Merchant or API Key ID"
                  className="font-mono"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Secret Key <span className="text-red-500">*</span>
                </label>
                <Input
                  type="password"
                  value={setupModal.secretKey}
                  onChange={(e) =>
                    setSetupModal((p) => ({ ...p, secretKey: e.target.value }))
                  }
                  placeholder="Enter Secret Key"
                  className="font-mono"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
                <span className="text-xs font-medium text-gray-700">
                  Enable Sandbox / Test Mode
                </span>
                <Toggle
                  checked={setupModal.testMode}
                  onChange={(val) =>
                    setSetupModal((p) => ({ ...p, testMode: val }))
                  }
                />
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setSetupModal(null)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Save &amp; Connect</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Card Verification Settings Modal */}
      {showCardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                <h3 className="text-sm font-semibold text-gray-900">
                  Card Verification Settings
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCardModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveCardSettings} className="p-5 space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
                <div>
                  <p className="text-xs font-medium text-gray-800">
                    Require CVV Verification
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Prompt customers for CVV on every card transaction.
                  </p>
                </div>
                <Toggle checked={requireCvv} onChange={setRequireCvv} />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
                <div>
                  <p className="text-xs font-medium text-gray-800">
                    Enforce 3D Secure (OTP)
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Verify card payments with 3D Secure authentication.
                  </p>
                </div>
                <Toggle checked={require3ds} onChange={setRequire3ds} />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
                <div>
                  <p className="text-xs font-medium text-gray-800">
                    Ask consent before saving card
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Require explicit customer consent for tokenization.
                  </p>
                </div>
                <Toggle
                  checked={saveCardConsent}
                  onChange={setSaveCardConsent}
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setShowCardModal(false)}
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

export default CustomerPayments;
