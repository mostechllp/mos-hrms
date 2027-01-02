import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  HelpCircle,
  Info,
  Lightbulb,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  GhostButton,
  InfoBanner,
  Input,
  PrimaryButton,
  Toggle,
} from "./FormPrimitives";

const EMAIL_NAV_GROUPS = [
  {
    section: "PREFERENCES",
    items: [
      { key: "sender-preferences", label: "Sender Email Preferences", type: "preference" },
      { key: "email-insights", label: "Email Insights", type: "preference" },
    ],
  },
  {
    section: "TEMPLATES",
    subgroups: [
      {
        title: "GENERAL",
        items: [
          { key: "customer-review", label: "Customer Review Notification", variant: "review-disabled" },
          { key: "item-notification", label: "Item Notification", variant: "empty-with-new" },
        ],
      },
      {
        title: "SALES",
        items: [
          { key: "customer-notification", label: "Customer Notification", variant: "table" },
          { key: "customer-statement", label: "Customer Statement", variant: "table" },
          { key: "quote-notification", label: "Quote Notification", variant: "table" },
          { key: "sales-order-notification", label: "Sales Order Notification", variant: "table" },
          { key: "delivery-challan-notification", label: "Delivery Challan Notification", variant: "table" },
          { key: "invoice-notification", label: "Invoice Notification", variant: "table" },
          { key: "unpaid-invoice-notification", label: "Unpaid Invoice Notification", variant: "table" },
          { key: "recurring-invoice-notification", label: "Recurring Invoice Notification", variant: "table" },
          { key: "credit-note-notification", label: "Credit Note Notification", variant: "table" },
          { key: "customer-portal-invitation", label: "Customer Portal Invitation", variant: "table" },
          { key: "customer-portal-link", label: "Customer Portal Link", variant: "table" },
        ],
      },
      {
        title: "PURCHASES",
        items: [
          { key: "vendor-statement", label: "Vendor Statement", variant: "table" },
          { key: "vendor-credit-notification", label: "Vendor Credit Notification", variant: "table" },
          { key: "purchase-order-notification", label: "Purchase Order Notification", variant: "table" },
          { key: "vendor-payment-notification", label: "Vendor Payment Notification", variant: "table" },
          { key: "bill-notification", label: "Bill Notification", variant: "empty-plain" },
          { key: "recurring-bill-notification", label: "Recurring Bill Notification", variant: "empty-plain" },
          { key: "vendor-portal-invitation", label: "Vendor Portal Invitation", variant: "table" },
          { key: "vendor-portal-link", label: "Vendor Portal Link", variant: "table" },
        ],
      },
      {
        title: "TIME TRACKING",
        items: [
          { key: "project-notification", label: "Project Notification", variant: "table" },
          { key: "timesheet-notification", label: "Timesheet Notification", variant: "table" },
        ],
      },
      {
        title: "ACCOUNTING",
        items: [
          { key: "chart-of-accounts-notification", label: "Chart of Accounts Notification", variant: "empty-plain" },
          { key: "budget-notification", label: "Budget Notification", variant: "empty-plain" },
          { key: "transfer-fund-notification", label: "Transfer Fund Notification", variant: "empty-plain" },
          { key: "deposit-notification", label: "Deposit Notification", variant: "empty-plain" },
          { key: "owner-drawings-notification", label: "Owner Drawings Notification", variant: "empty-plain" },
          { key: "owner-contribution-notification", label: "Owner Contribution Notification", variant: "empty-plain" },
          { key: "other-income-notification", label: "Other Income Notification", variant: "empty-plain" },
          { key: "interest-income-notification", label: "Interest Income Notification", variant: "empty-plain" },
        ],
      },
      {
        title: "CUSTOMER PAYMENTS",
        items: [
          { key: "customer-payment-thank-you", label: "Payment Thank-you", variant: "table" },
          { key: "customer-payment-initiated", label: "Payment Initiated", variant: "table" },
          { key: "customer-payment-refund", label: "Payment Refund", variant: "table" },
          { key: "card-payment-notification", label: "Card Payment Notification", variant: "empty-plain" },
          { key: "refund-credit-notification", label: "Refund/Credit Notification", variant: "empty-plain" },
        ],
      },
      {
        title: "VENDOR PAYMENTS",
        items: [
          { key: "vendor-payment-initiated", label: "Payment Initiated", variant: "table" },
          { key: "vendor-payment-success", label: "Payment Success", variant: "table" },
          { key: "vendor-payment-failure", label: "Payment Failure", variant: "table" },
          { key: "vendor-payment-made-notification", label: "Payment Made Notification", variant: "table" },
          { key: "portal-notifications-notification", label: "PortalNotifications Notification", variant: "empty-plain" },
        ],
      },
    ],
  },
];

const PLACEHOLDERS = [
  "%CustomerName%",
  "%CompanyName%",
  "%DocumentNumber%",
  "%DocumentDate%",
  "%DueDate%",
  "%Total%",
];

const buildInitialTemplates = () => {
  const templates = {};
  EMAIL_NAV_GROUPS[1].subgroups.forEach((group) => {
    group.items.forEach((item) => {
      if (item.variant !== "table") {
        templates[item.key] = [];
        return;
      }
      templates[item.key] = [
        {
          id: `${item.key}-default`,
          name: "Default",
          subject: item.label,
          body: `Dear %CustomerName%,\n\nPlease find attached your ${item.label
            .replace(" Notification", "")
            .toLowerCase()} (%DocumentNumber%) dated %DocumentDate% for the amount of %Total%.\n\nIf you have any questions, feel free to reply to this email.\n\nRegards,\n%CompanyName%`,
          attachPdf: true,
          isDefault: true,
        },
      ];
    });
  });
  return templates;
};

const EmailNotifications = () => {
  const [activeKey, setActiveKey] = useState("sender-preferences");

  // Sender Email Preferences state
  const [senders, setSenders] = useState([
    {
      id: "sender-1",
      name: "Admin",
      email: "accounts@mostech.ae",
      isPrimary: true,
    },
  ]);
  const [senderModal, setSenderModal] = useState(null);
  const [showPageTips, setShowPageTips] = useState(false);

  // Email Insights state
  const [trackOpens, setTrackOpens] = useState(true);
  const [notifyOnOpen, setNotifyOnOpen] = useState(false);

  // Email Templates state
  const [templatesByModule, setTemplatesByModule] = useState(
    buildInitialTemplates
  );
  const [expandedMailIds, setExpandedMailIds] = useState({});
  const [editingTemplate, setEditingTemplate] = useState(null);

  // Signature state
  const [signature, setSignature] = useState(
    "Regards,\nAccounts Team\nMostech Solutions"
  );
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);
  const [signatureDraft, setSignatureDraft] = useState("");

  const allTemplateItems = useMemo(
    () => EMAIL_NAV_GROUPS[1].subgroups.flatMap((g) => g.items),
    []
  );

  const primarySender = useMemo(
    () => senders.find((s) => s.isPrimary) || senders[0],
    [senders]
  );

  const activeTemplateMeta = allTemplateItems.find((i) => i.key === activeKey);
  const activeTemplateList = templatesByModule[activeKey] || [];

  // Sender handlers
  const handleSaveSender = (e) => {
    e.preventDefault();
    const trimmedName = senderModal.name.trim();
    const trimmedEmail = senderModal.email.trim();
    if (!trimmedName || !trimmedEmail) {
      toast.error("Name and email address are required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (senderModal.mode === "create") {
      const newSender = {
        id: `sender-${Date.now()}`,
        name: trimmedName,
        email: trimmedEmail,
        isPrimary: senderModal.isPrimary,
      };
      setSenders((prev) => {
        const base = senderModal.isPrimary
          ? prev.map((s) => ({ ...s, isPrimary: false }))
          : prev;
        return [...base, newSender];
      });
      toast.success("Sender email added.");
    } else {
      setSenders((prev) =>
        prev.map((s) => {
          if (s.id === senderModal.id) {
            return {
              ...s,
              name: trimmedName,
              email: trimmedEmail,
              isPrimary: senderModal.isPrimary ? true : s.isPrimary,
            };
          }
          return senderModal.isPrimary ? { ...s, isPrimary: false } : s;
        })
      );
      toast.success("Sender email updated.");
    }
    setSenderModal(null);
  };

  const handleSetPrimarySender = (id) => {
    setSenders((prev) => prev.map((s) => ({ ...s, isPrimary: s.id === id })));
    toast.success("Primary sender updated.");
  };

  const handleDeleteSender = (sender) => {
    if (sender.isPrimary) {
      toast.error("Primary sender cannot be deleted.");
      return;
    }
    setSenders((prev) => prev.filter((s) => s.id !== sender.id));
    toast.success("Sender removed.");
  };

  // Template handlers
  const openNewTemplateModal = () => {
    setEditingTemplate({
      mode: "create",
      moduleKey: activeKey,
      id: `${activeKey}-${Date.now()}`,
      name: "",
      subject: `${activeTemplateMeta?.label.replace(" Notification", "")} - %DocumentNumber%`,
      body: `Dear %CustomerName%,\n\nPlease find attached your ${activeTemplateMeta?.label
        .replace(" Notification", "")
        .toLowerCase()} (%DocumentNumber%).\n\nRegards,\n%CompanyName%`,
      attachPdf: true,
      isDefault: activeTemplateList.length === 0,
    });
  };

  const handleSaveTemplate = (e) => {
    e.preventDefault();
    const trimmedName = editingTemplate.name.trim();
    if (
      !trimmedName ||
      !editingTemplate.subject.trim() ||
      !editingTemplate.body.trim()
    ) {
      toast.error("Template name, subject, and body are required.");
      return;
    }

    const saved = {
      id: editingTemplate.id,
      name: trimmedName,
      subject: editingTemplate.subject.trim(),
      body: editingTemplate.body,
      attachPdf: editingTemplate.attachPdf,
      isDefault: editingTemplate.isDefault,
    };

    setTemplatesByModule((prev) => {
      const current = prev[editingTemplate.moduleKey] || [];
      const next =
        editingTemplate.mode === "create"
          ? [...current, saved]
          : current.map((t) => (t.id === saved.id ? saved : t));
      return { ...prev, [editingTemplate.moduleKey]: next };
    });

    setEditingTemplate(null);
    toast.success(
      editingTemplate.mode === "create"
        ? "Email template created."
        : "Email template updated."
    );
  };

  const handleSetDefaultTemplate = (tplId) => {
    setTemplatesByModule((prev) => ({
      ...prev,
      [activeKey]: (prev[activeKey] || []).map((t) => ({
        ...t,
        isDefault: t.id === tplId,
      })),
    }));
    toast.success("Default template updated.");
  };

  const handleCloneTemplate = (tpl) => {
    const cloned = {
      ...tpl,
      id: `${activeKey}-${Date.now()}`,
      name: `${tpl.name} (Copy)`,
      isDefault: false,
    };
    setTemplatesByModule((prev) => ({
      ...prev,
      [activeKey]: [...(prev[activeKey] || []), cloned],
    }));
    toast.success("Template cloned.");
  };

  const handleDeleteTemplate = (tpl) => {
    if (tpl.isDefault) {
      toast.error("Default template cannot be deleted.");
      return;
    }
    setTemplatesByModule((prev) => ({
      ...prev,
      [activeKey]: (prev[activeKey] || []).filter((t) => t.id !== tpl.id),
    }));
    toast.success("Template deleted.");
  };

  const toggleMailContent = (id) => {
    setExpandedMailIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const insertPlaceholder = (tag) => {
    setEditingTemplate((prev) => ({
      ...prev,
      body: `${prev.body}${
        prev.body.endsWith(" ") || prev.body.endsWith("\n") ? "" : " "
      }${tag}`,
    }));
  };

  const handleSaveSignature = (e) => {
    e.preventDefault();
    setSignature(signatureDraft);
    setSignatureModalOpen(false);
    toast.success("Email signature updated.");
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] min-h-[650px]">
        {/* Left Emails Sidebar */}
        <aside className="border-b md:border-b-0 md:border-r border-gray-100 bg-gray-50/50 flex flex-col">
          <div className="border-b border-gray-100 px-4 py-3.5">
            <h2 className="text-base font-semibold text-gray-900">Emails</h2>
          </div>

          <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5 max-h-[650px]">
            {/* Preferences */}
            <div>
              <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                PREFERENCES
              </p>
              <ul className="space-y-0.5">
                {EMAIL_NAV_GROUPS[0].items.map((item) => {
                  const active = activeKey === item.key;
                  return (
                    <li key={item.key}>
                      <button
                        type="button"
                        onClick={() => setActiveKey(item.key)}
                        className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors ${
                          active
                            ? "bg-green-50 text-green-700 font-medium"
                            : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900"
                        }`}
                      >
                        {item.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Templates */}
            <div>
              <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                TEMPLATES
              </p>
              <div className="space-y-4">
                {EMAIL_NAV_GROUPS[1].subgroups.map((sub) => (
                  <div key={sub.title}>
                    <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                      {sub.title}
                    </p>
                    <ul className="space-y-0.5">
                      {sub.items.map((item) => {
                        const active = activeKey === item.key;
                        return (
                          <li key={item.key}>
                            <button
                              type="button"
                              onClick={() => setActiveKey(item.key)}
                              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                                active
                                  ? "bg-green-50 text-green-700 font-medium"
                                  : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900"
                              }`}
                            >
                              {item.label}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Content Area */}
        <div className="flex flex-col">
          {/* 1. Sender Email Preferences */}
          {activeKey === "sender-preferences" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-3.5">
                <h1 className="text-base font-semibold text-gray-900">
                  Sender Email Preferences
                </h1>
                <div className="flex items-center gap-3">
                  <PrimaryButton
                    type="button"
                    onClick={() =>
                      setSenderModal({
                        mode: "create",
                        name: "",
                        email: "",
                        isPrimary: false,
                      })
                    }
                    className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    New Sender
                  </PrimaryButton>
                  <button
                    type="button"
                    onClick={() => setShowPageTips((p) => !p)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600 hover:text-green-700"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    Page Tips
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-5">
                {showPageTips && (
                  <InfoBanner tone="blue">
                    <p className="font-medium text-blue-900">
                      Tips for Sender Email Addresses
                    </p>
                    <p className="mt-0.5 text-xs text-blue-800">
                      Use a custom domain email (e.g., billing@yourcompany.com)
                      for better deliverability, or set your primary reply-to
                      address below.
                    </p>
                  </InfoBanner>
                )}

                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm font-semibold text-gray-900">
                    Public Domains
                  </h2>
                  <span
                    title="Emails sent from public domains like gmail.com or outlook.com are relayed through the system mail server."
                    className="text-gray-400 hover:text-green-600 cursor-help"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                  </span>
                </div>

                {/* System Relay Info Box */}
                <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] rounded-xl border border-gray-200 bg-gray-50/60 overflow-hidden">
                  <div className="p-4 border-b lg:border-b-0 lg:border-r border-gray-200 bg-white/70">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                      EMAILS ARE SENT THROUGH
                    </p>
                    <p className="mt-2 text-xs font-semibold text-gray-800">
                      Email address of MOS Accounts
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      (message-service@sender.mos-hrms.ae)
                    </p>
                  </div>

                  <div className="flex gap-3 p-4 text-xs leading-relaxed text-gray-600">
                    <Info className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                    <p>
                      Emails sent from a public domain may be flagged as spam.
                      If you use a public domain address, the email will be
                      delivered via{" "}
                      <span className="font-semibold text-gray-800">
                        message-service@sender.mos-hrms.ae
                      </span>
                      . In all cases, the{" "}
                      <span className="font-semibold text-gray-800">
                        Reply-To
                      </span>{" "}
                      address will be set to your configured sender address.
                    </p>
                  </div>
                </div>

                {/* Senders Table */}
                <div className="rounded-xl border border-gray-200 overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                        <th className="px-5 py-2.5 w-[35%]">Name</th>
                        <th className="px-5 py-2.5 w-[45%]">Email Address</th>
                        <th className="px-5 py-2.5 w-[20%] text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                      {senders.map((sender) => (
                        <tr
                          key={sender.id}
                          className="hover:bg-gray-50/70 transition-colors"
                        >
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-800">
                                {sender.name}
                              </span>
                              {sender.isPrimary && (
                                <span className="rounded bg-green-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                                  PRIMARY
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-3 text-gray-600">
                            {sender.email}
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              {!sender.isPrimary && (
                                <button
                                  type="button"
                                  title="Set as Primary"
                                  onClick={() =>
                                    handleSetPrimarySender(sender.id)
                                  }
                                  className="rounded-md p-1.5 text-gray-400 hover:bg-green-50 hover:text-green-600 transition-colors"
                                >
                                  <Star className="h-3.5 w-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                title="Edit Sender"
                                onClick={() =>
                                  setSenderModal({
                                    mode: "edit",
                                    ...sender,
                                  })
                                }
                                className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              {!sender.isPrimary && (
                                <button
                                  type="button"
                                  title="Delete Sender"
                                  onClick={() => handleDeleteSender(sender)}
                                  className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* 2. Email Insights */}
          {activeKey === "email-insights" && (
            <>
              <div className="border-b border-gray-100 px-6 py-4">
                <h1 className="text-base font-semibold text-gray-900">
                  Email Insights
                </h1>
              </div>

              <div className="p-6 max-w-2xl space-y-6">
                <InfoBanner tone="blue">
                  Track when customers open transaction emails such as Invoices,
                  Quotes, and Sales Orders so your team can follow up at the
                  right time.
                </InfoBanner>

                <div className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 p-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Track Email Opens
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Embed an invisible tracking pixel in outgoing transaction
                      emails to record viewed timestamps.
                    </p>
                  </div>
                  <Toggle
                    checked={trackOpens}
                    onChange={(val) => {
                      setTrackOpens(val);
                      toast.success(
                        val
                          ? "Email open tracking enabled."
                          : "Email open tracking disabled."
                      );
                    }}
                  />
                </div>

                <div className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 p-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Notify on First Open
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Receive an in-app notification the first time a customer
                      opens a sent invoice or quote.
                    </p>
                  </div>
                  <Toggle
                    checked={notifyOnOpen}
                    onChange={(val) => {
                      setNotifyOnOpen(val);
                      toast.success(
                        val
                          ? "First-open notifications enabled."
                          : "First-open notifications disabled."
                      );
                    }}
                  />
                </div>
              </div>
            </>
          )}

          {/* 3. Template Views (Images 1, 3, 4, 5 models) */}
          {activeTemplateMeta && (
            <div className="flex flex-col flex-1">
              {/* Top Bar (Hidden in Image 5 empty-plain if desired, or clean header) */}
              {activeTemplateMeta.variant !== "empty-plain" && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-3.5">
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-base font-semibold text-gray-900">
                      {activeTemplateMeta.label}
                    </h1>
                    {activeTemplateMeta.variant === "review-disabled" && (
                      <span
                        title="Customer review notifications are sent when a client rates your service in the portal."
                        className="text-gray-400 hover:text-green-600 cursor-help"
                      >
                        <Info className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>

                  {(activeTemplateMeta.variant === "table" ||
                    activeTemplateMeta.variant === "empty-with-new") && (
                    <PrimaryButton
                      type="button"
                      onClick={openNewTemplateModal}
                      className="!px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      New
                    </PrimaryButton>
                  )}
                </div>
              )}

              {/* Table Header (Images 1, 3, 4) */}
              {activeTemplateMeta.variant !== "empty-plain" && (
                <div className="grid grid-cols-[240px_1fr] border-b border-gray-100 bg-gray-50 px-6 py-2.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                  <span>Name</span>
                  <span>Subject and Content</span>
                </div>
              )}

              {/* Body */}
              <div className="flex-1 flex flex-col">
                {/* Image 1: Customer Review Notification */}
                {activeTemplateMeta.variant === "review-disabled" && (
                  <div className="px-6 py-16 text-center">
                    <p className="text-sm text-gray-700">
                      Enable customer review to access{" "}
                      <span className="font-semibold text-gray-900">
                        Client Review Notification template
                      </span>
                    </p>
                    <p className="mt-1.5 text-xs text-gray-600">
                      Go to <span className="font-medium">Settings</span>{" "}
                      <span className="text-green-600">→</span>{" "}
                      <span className="font-medium">Preferences</span>{" "}
                      <span className="text-green-600">→</span>{" "}
                      <span className="font-medium">Portal</span> and mark the{" "}
                      <span className="font-medium">
                        Enable customer review for my services
                      </span>{" "}
                      option.
                    </p>
                  </div>
                )}

                {/* Image 3 & Image 5: Empty State ("There are no templates for this module") */}
                {(activeTemplateMeta.variant === "empty-with-new" ||
                  activeTemplateMeta.variant === "empty-plain") &&
                  activeTemplateList.length === 0 && (
                    <div className="px-6 py-20 text-center">
                      <p className="text-sm text-gray-700">
                        There are no templates for this module
                      </p>
                    </div>
                  )}

                {/* Image 4 (and newly added templates for Image 3): Rows */}
                {activeTemplateList.length > 0 && (
                  <div className="divide-y divide-gray-100">
                    {activeTemplateList.map((tpl) => {
                      const isExpanded = !!expandedMailIds[tpl.id];
                      return (
                        <div
                          key={tpl.id}
                          className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-3 px-6 py-4 text-sm hover:bg-gray-50/50 transition-colors"
                        >
                          {/* Name Column */}
                          <div className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingTemplate({
                                  mode: "edit",
                                  moduleKey: activeKey,
                                  ...tpl,
                                })
                              }
                              className="font-medium text-green-600 hover:text-green-700 hover:underline text-left"
                            >
                              {tpl.name}
                            </button>
                            {tpl.isDefault && (
                              <span className="rounded bg-green-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                                DEFAULT
                              </span>
                            )}
                          </div>

                          {/* Subject & Content Column */}
                          <div className="flex flex-col gap-1">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="text-sm font-medium text-gray-800">
                                  {tpl.subject}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => toggleMailContent(tpl.id)}
                                  className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-green-600 hover:text-green-700 hover:underline"
                                >
                                  {isExpanded
                                    ? "Hide Mail Content"
                                    : "Show Mail Content"}
                                  {isExpanded ? (
                                    <ChevronUp className="h-3.5 w-3.5" />
                                  ) : (
                                    <ChevronDown className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                {!tpl.isDefault && (
                                  <button
                                    type="button"
                                    title="Set as Default"
                                    onClick={() =>
                                      handleSetDefaultTemplate(tpl.id)
                                    }
                                    className="rounded-md p-1.5 text-gray-400 hover:bg-green-50 hover:text-green-600"
                                  >
                                    <Star className="h-3.5 w-3.5" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  title="Edit Template"
                                  onClick={() =>
                                    setEditingTemplate({
                                      mode: "edit",
                                      moduleKey: activeKey,
                                      ...tpl,
                                    })
                                  }
                                  className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  title="Clone Template"
                                  onClick={() => handleCloneTemplate(tpl)}
                                  className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </button>
                                {!tpl.isDefault && (
                                  <button
                                    type="button"
                                    title="Delete Template"
                                    onClick={() => handleDeleteTemplate(tpl)}
                                    className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {isExpanded && (
                              <div className="mt-3 rounded-xl border border-gray-200 bg-gray-50/70 p-4 text-xs space-y-2.5">
                                <div className="flex flex-wrap gap-x-6 gap-y-1 text-gray-500 border-b border-gray-200 pb-2">
                                  <span>
                                    <strong className="text-gray-700">
                                      From:
                                    </strong>{" "}
                                    {primarySender?.name} &lt;
                                    {primarySender?.email}&gt;
                                  </span>
                                  <span>
                                    <strong className="text-gray-700">
                                      Attachment:
                                    </strong>{" "}
                                    {tpl.attachPdf ? "PDF Attached" : "None"}
                                  </span>
                                </div>
                                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-gray-700">
                                  {tpl.body}
                                </pre>
                                {signature && (
                                  <pre className="whitespace-pre-wrap font-sans text-xs text-gray-500 border-t border-dashed border-gray-200 pt-2">
                                    {signature}
                                  </pre>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Left Edit Signature Button (Images 1, 3, 4, 5) */}
                <div className="px-6 py-5">
                  <GhostButton
                    type="button"
                    onClick={() => {
                      setSignatureDraft(signature);
                      setSignatureModalOpen(true);
                    }}
                    className="!px-3.5 !py-1.5 !text-xs"
                  >
                    Edit Signature
                  </GhostButton>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Sender Modal */}
      {senderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                {senderModal.mode === "create"
                  ? "New Sender Email"
                  : "Edit Sender Email"}
              </h3>
              <button
                type="button"
                onClick={() => setSenderModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSender} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={senderModal.name}
                  onChange={(e) =>
                    setSenderModal((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="e.g. Billing Team"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <Input
                  type="email"
                  value={senderModal.email}
                  onChange={(e) =>
                    setSenderModal((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  placeholder="e.g. billing@yourcompany.com"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-gray-700 pt-1">
                <input
                  type="checkbox"
                  checked={senderModal.isPrimary}
                  onChange={(e) =>
                    setSenderModal((prev) => ({
                      ...prev,
                      isPrimary: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                Mark as Primary Sender
              </label>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setSenderModal(null)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">
                  {senderModal.mode === "create" ? "Add Sender" : "Save"}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Email Template Modal */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                {editingTemplate.mode === "create"
                  ? `New ${activeTemplateMeta?.label} Template`
                  : `Edit ${editingTemplate.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTemplate(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTemplate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Template Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={editingTemplate.name}
                  onChange={(e) =>
                    setEditingTemplate((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="e.g. Default, Formal Reminder"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Subject <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={editingTemplate.subject}
                  onChange={(e) =>
                    setEditingTemplate((prev) => ({
                      ...prev,
                      subject: e.target.value,
                    }))
                  }
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="text-xs font-medium text-gray-700">
                    Email Body <span className="text-red-500">*</span>
                  </label>
                  <div className="flex flex-wrap items-center gap-1">
                    {PLACEHOLDERS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => insertPlaceholder(tag)}
                        className="rounded border border-green-200 bg-green-50 px-1.5 py-0.5 text-[10px] font-mono text-green-700 hover:bg-green-100"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={7}
                  value={editingTemplate.body}
                  onChange={(e) =>
                    setEditingTemplate((prev) => ({
                      ...prev,
                      body: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-2.5">
                <span className="text-xs font-medium text-gray-700">
                  Attach transaction PDF automatically
                </span>
                <Toggle
                  checked={editingTemplate.attachPdf}
                  onChange={(val) =>
                    setEditingTemplate((prev) => ({
                      ...prev,
                      attachPdf: val,
                    }))
                  }
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setEditingTemplate(null)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5" />
                    Save Template
                  </span>
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Signature Modal */}
      {signatureModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-semibold text-gray-900">
                Edit Email Signature
              </h3>
              <button
                type="button"
                onClick={() => setSignatureModalOpen(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSignature} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Signature Content
                </label>
                <textarea
                  rows={5}
                  value={signatureDraft}
                  onChange={(e) => setSignatureDraft(e.target.value)}
                  placeholder="Enter your organization email signature..."
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                <GhostButton
                  type="button"
                  onClick={() => setSignatureModalOpen(false)}
                >
                  Cancel
                </GhostButton>
                <PrimaryButton type="submit">Save Signature</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailNotifications;
