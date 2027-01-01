import { useState } from "react";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  MessageSquare,
  Send,
  Settings,
  Unplug,
  X,
} from "lucide-react";
import {
  GhostButton,
  Input,
  PrimaryButton,
  Toggle,
} from "./FormPrimitives";

const DEFAULT_TRIGGERS = [
  {
    key: "invoice-sent",
    label: "Invoice Notification",
    desc: "Send an SMS when an invoice is emailed or finalized for a customer.",
    enabled: true,
  },
  {
    key: "payment-received",
    label: "Payment Thank-you",
    desc: "Notify customers via SMS when a payment is recorded.",
    enabled: true,
  },
  {
    key: "payment-reminder",
    label: "Overdue Payment Reminder",
    desc: "Send automated SMS reminders for overdue invoices.",
    enabled: false,
  },
  {
    key: "quote-sent",
    label: "Quote Notification",
    desc: "Notify customers when a new quote is shared.",
    enabled: false,
  },
];

const maskSecret = (value) => {
  if (!value || value.length <= 6) return "••••••";
  return `${value.slice(0, 4)}••••••${value.slice(-4)}`;
};

const SmsNotifications = () => {
  const [twilioConfig, setTwilioConfig] = useState(null);
  const [connectModal, setConnectModal] = useState(null);
  const [showAuthToken, setShowAuthToken] = useState(false);

  const [testSmsModalOpen, setTestSmsModalOpen] = useState(false);
  const [testPhone, setTestPhone] = useState("");
  const [testMessage, setTestMessage] = useState(
    "Hello from MOS Accounts! Your Twilio SMS integration is working."
  );

  const [triggers, setTriggers] = useState(DEFAULT_TRIGGERS);

  const openConnectModal = () => {
    setShowAuthToken(false);
    setConnectModal({
      accountSid: twilioConfig?.accountSid || "",
      authToken: twilioConfig?.authToken || "",
      fromNumber: twilioConfig?.fromNumber || "",
    });
  };

  const handleSaveTwilio = (e) => {
    e.preventDefault();
    const accountSid = connectModal.accountSid.trim();
    const authToken = connectModal.authToken.trim();
    const fromNumber = connectModal.fromNumber.trim();

    if (!accountSid || !authToken || !fromNumber) {
      toast.error("Account SID, Auth Token, and From Number are required.");
      return;
    }

    setTwilioConfig({ accountSid, authToken, fromNumber });
    setConnectModal(null);
    toast.success(
      twilioConfig
        ? "Twilio configuration updated."
        : "Twilio connected successfully."
    );
  };

  const handleDisconnect = () => {
    setTwilioConfig(null);
    toast.success("Twilio disconnected.");
  };

  const handleSendTestSms = (e) => {
    e.preventDefault();
    if (!testPhone.trim()) {
      toast.error("Please enter a recipient phone number.");
      return;
    }
    setTestSmsModalOpen(false);
    toast.success(`Test SMS queued to ${testPhone.trim()}.`);
    setTestPhone("");
  };

  const handleToggleTrigger = (key, value) => {
    setTriggers((prev) =>
      prev.map((t) => (t.key === key ? { ...t, enabled: value } : t))
    );
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="border-b border-gray-100 px-6 py-4">
        <h1 className="text-base font-semibold text-gray-900">
          SMS Notifications
        </h1>
      </div>

      <div className="p-6 max-w-3xl space-y-6">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-900">
            External SMS Providers
          </h2>

          {/* Twilio Integration Card */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 rounded-xl border border-gray-200 bg-white p-5">
            {/* Twilio Brand Box */}
            <div className="flex h-24 w-28 shrink-0 flex-col items-center justify-center rounded-xl border border-gray-100 bg-gray-50 px-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-500 text-white shadow-xs">
                <MessageSquare className="h-4 w-4" />
              </div>
              <span className="mt-1.5 text-xs font-bold tracking-tight text-rose-600">
                twilio
              </span>
            </div>

            {/* Details & Actions */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-gray-900">
                  Twilio Integration
                </h3>
                {twilioConfig && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-50 border border-green-200 px-2 py-0.5 text-[11px] font-medium text-green-700">
                    <CheckCircle2 className="h-3 w-3 text-green-600" />
                    Connected
                  </span>
                )}
              </div>

              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                Twilio is an external SMS provider that can enable you to
                receive and send messages to your customers.
              </p>

              {twilioConfig && (
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
                  <span>
                    <strong className="text-gray-800">SID:</strong>{" "}
                    <span className="font-mono">
                      {maskSecret(twilioConfig.accountSid)}
                    </span>
                  </span>
                  <span>
                    <strong className="text-gray-800">From:</strong>{" "}
                    <span className="font-mono">{twilioConfig.fromNumber}</span>
                  </span>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {twilioConfig ? (
                  <>
                    <GhostButton
                      type="button"
                      onClick={openConnectModal}
                      className="!px-3 !py-1.5 !text-xs inline-flex items-center gap-1.5"
                    >
                      <Settings className="h-3.5 w-3.5 text-gray-500" />
                      Configure
                    </GhostButton>
                    <PrimaryButton
                      type="button"
                      onClick={() => setTestSmsModalOpen(true)}
                      className="!px-3 !py-1.5 !text-xs inline-flex items-center gap-1.5"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Test SMS
                    </PrimaryButton>
                    <button
                      type="button"
                      onClick={handleDisconnect}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Unplug className="h-3.5 w-3.5" />
                      Disconnect
                    </button>
                  </>
                ) : (
                  <PrimaryButton
                    type="button"
                    onClick={openConnectModal}
                    className="!px-4 !py-1.5 !text-xs"
                  >
                    Connect
                  </PrimaryButton>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SMS Notification Triggers (visible once connected) */}
        {twilioConfig && (
          <section className="space-y-3 pt-2">
            <h2 className="text-sm font-semibold text-gray-900">
              SMS Notification Preferences
            </h2>
            <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 overflow-hidden">
              {triggers.map((trigger) => (
                <div
                  key={trigger.key}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 bg-white"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {trigger.label}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {trigger.desc}
                    </p>
                  </div>
                  <Toggle
                    checked={trigger.enabled}
                    onChange={(val) => handleToggleTrigger(trigger.key, val)}
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Connect / Configure Twilio Modal */}
      {connectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                {twilioConfig ? "Configure Twilio" : "Connect Twilio"}
              </h3>
              <button
                type="button"
                onClick={() => setConnectModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTwilio} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Account SID <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={connectModal.accountSid}
                  onChange={(e) =>
                    setConnectModal((prev) => ({
                      ...prev,
                      accountSid: e.target.value,
                    }))
                  }
                  placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  className="font-mono"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Auth Token <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Input
                    type={showAuthToken ? "text" : "password"}
                    value={connectModal.authToken}
                    onChange={(e) =>
                      setConnectModal((prev) => ({
                        ...prev,
                        authToken: e.target.value,
                      }))
                    }
                    placeholder="Enter Twilio Auth Token"
                    className="pr-9 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAuthToken((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    aria-label={showAuthToken ? "Hide token" : "Show token"}
                  >
                    {showAuthToken ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Twilio Phone Number <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={connectModal.fromNumber}
                  onChange={(e) =>
                    setConnectModal((prev) => ({
                      ...prev,
                      fromNumber: e.target.value,
                    }))
                  }
                  placeholder="+1234567890"
                  className="font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setConnectModal(null)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">
                  {twilioConfig ? "Save Changes" : "Connect Twilio"}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Test SMS Modal */}
      {testSmsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Send Test SMS
              </h3>
              <button
                type="button"
                onClick={() => setTestSmsModalOpen(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSendTestSms} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Recipient Phone Number <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  placeholder="+971501234567"
                  className="font-mono"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Message
                </label>
                <textarea
                  rows={3}
                  value={testMessage}
                  onChange={(e) => setTestMessage(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setTestSmsModalOpen(false)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Send Test SMS</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SmsNotifications;
