import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Search, Users, AlertCircle, LayoutGrid, List,
  Mail, Calendar, TrendingUp, UserCheck, Sparkles,
  ChevronLeft, ChevronRight, X, ShieldCheck, Receipt, Clock,
  Image as ImageIcon, CheckCircle2, XCircle, CreditCard,
} from "lucide-react";
import { fetchSubscriptions, fetchSubscriptionOptions } from "../store/slices/subscriptionSlice";
import { createPortal } from "react-dom";

/* ---------- primitives ---------- */

const StatusPill = ({ status }) => {
  const styles = {
    Active:    "bg-[#eafaf1] text-[#10b981] dark:bg-green-900/30 dark:text-green-400",
    Trialing:  "bg-[#f0f4ff] text-[#3b82f6] dark:bg-blue-900/30 dark:text-blue-400",
    "Past due":"bg-[#fff8e6] text-[#f59e0b] dark:bg-amber-900/30 dark:text-amber-400",
    Cancelled: "bg-[#fee2e2] text-[#ef4444] dark:bg-red-900/30 dark:text-red-400",
    "Pending Verification": "bg-[#fff8e6] text-[#f59e0b] dark:bg-amber-900/30 dark:text-amber-400",
    "Upgrade Requested": "bg-[#f4f0fd] text-[#7c5cfc] dark:bg-purple-900/30 dark:text-purple-400",
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] md:text-xs font-semibold ${styles[status] || styles.Active}`}>
      {status}
    </span>
  );
};

const money = (v, currency = "INR") => {
  const n = Number(v) || 0;
  return `${currency === "INR" ? "₹" : currency + " "}${n.toLocaleString("en-IN")}`;
};

const formatDate = (dateString) => {
  if (!dateString || dateString === "—") return "—";
  try {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit", month: "short", year: "numeric",
    });
  } catch {
    return dateString;
  }
};

/* ---------- dummy data (fallback when API returns nothing) ---------- */

const DUMMY_SUBSCRIBERS = [
  {
    id: "sub_1001",
    customer: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    plan: "Starter",
    status: "Pending Verification",
    startedAt: "2025-01-10T09:15:00Z",
    nextBillingAt: "2025-02-10T09:15:00Z",
    mrr: 499,
    paymentScreenshotName: "payment-aarav.png",
    paymentScreenshotPreview:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=80",
    paymentRef: "UPI-2384A9F1",
    paymentMethod: "UPI",
    notes: "Screenshot shows ₹499 paid via UPI on 10 Jan.",
  },
  {
    id: "sub_1002",
    customer: "Diya Verma",
    email: "diya.verma@example.com",
    plan: "Growth",
    status: "Active",
    startedAt: "2024-11-02T12:00:00Z",
    nextBillingAt: "2025-02-02T12:00:00Z",
    mrr: 1499,
    paymentScreenshotName: "payment-diya.png",
    paymentScreenshotPreview:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80",
    paymentRef: "CARD-8841-22KD",
    paymentMethod: "Card",
    notes: "Auto-renewed successfully.",
  },
  {
    id: "sub_1003",
    customer: "Kabir Nair",
    email: "kabir.nair@example.com",
    plan: "Starter",
    status: "Trialing",
    startedAt: "2025-01-20T08:30:00Z",
    nextBillingAt: "2025-02-03T08:30:00Z",
    mrr: 0,
    paymentScreenshotName: null,
    paymentScreenshotPreview: null,
    paymentRef: "—",
    paymentMethod: "—",
    notes: "14-day trial ends soon.",
  },
  {
    id: "sub_1004",
    customer: "Meera Iyer",
    email: "meera.iyer@example.com",
    plan: "Enterprise",
    status: "Active",
    startedAt: "2024-09-15T10:45:00Z",
    nextBillingAt: "2025-02-15T10:45:00Z",
    mrr: 4999,
    paymentScreenshotName: "payment-meera.png",
    paymentScreenshotPreview:
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=1200&q=80",
    paymentRef: "NEFT-9920-XM",
    paymentMethod: "Bank Transfer",
    notes: "Annual contract, monthly billing.",
  },
  {
    id: "sub_1005",
    customer: "Rohan Patel",
    email: "rohan.patel@example.com",
    plan: "Growth",
    status: "Past due",
    startedAt: "2024-10-01T14:20:00Z",
    nextBillingAt: "2025-01-01T14:20:00Z",
    mrr: 1499,
    paymentScreenshotName: "payment-rohan.png",
    paymentScreenshotPreview:
      "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=1200&q=80",
    paymentRef: "UPI-7712-LM",
    paymentMethod: "UPI",
    notes: "Card declined — reminder sent.",
  },
  {
    id: "sub_1006",
    customer: "Ananya Reddy",
    email: "ananya.reddy@example.com",
    plan: "Starter",
    status: "Cancelled",
    startedAt: "2024-08-11T16:00:00Z",
    nextBillingAt: "2024-12-11T16:00:00Z",
    mrr: 0,
    paymentScreenshotName: null,
    paymentScreenshotPreview: null,
    paymentRef: "—",
    paymentMethod: "—",
    notes: "Cancelled by user.",
  },
];

const DUMMY_PLANS = [
  { id: "p1", name: "Starter", price: 499, currency: "INR", interval: "Monthly", billingCycle: "Monthly", status: "Active", features: ["1 user", "5 invoices/mo", "Email support"] },
  { id: "p2", name: "Growth", price: 1499, currency: "INR", interval: "Monthly", billingCycle: "Monthly", status: "Active", features: ["5 users", "Unlimited invoices", "Priority support"] },
  { id: "p3", name: "Enterprise", price: 4999, currency: "INR", interval: "Monthly", billingCycle: "Monthly", status: "Active", features: ["Unlimited users", "Dedicated manager", "Custom integrations"] },
];

/* ---------- side drawer / half-page modal ---------- */

const SubscriberDrawer = ({ subscriber, plan, onClose, onVerify, onReject }) => {
  if (!subscriber) return null;
  const isPending = subscriber.status === "Pending Verification";

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:justify-end">
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* panel — half width on desktop, near full width on mobile */}
      <aside className="relative h-full sm:h-full w-full sm:w-[48vw] lg:w-[50vw] max-w-[820px] bg-white dark:bg-gray-800 shadow-2xl sm:border-l border-gray-200 dark:border-gray-700 overflow-y-auto animate-slide-in flex flex-col">
        {/* header */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-gray-800/95 backdrop-blur border-b border-gray-100 dark:border-gray-700 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#f0f4ff] dark:bg-blue-900/30 text-[#3b82f6] dark:text-blue-400 flex items-center justify-center font-bold text-sm flex-shrink-0">
              {subscriber.customer?.charAt(0)?.toUpperCase() || "?"}
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-gray-900 dark:text-white truncate">
                {subscriber.customer}
              </h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                {subscriber.email}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 flex-1">
          {/* status */}
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Status
            </span>
            <StatusPill status={subscriber.status} />
          </div>

          {/* two-column layout on wider drawer */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* left column */}
            <div className="space-y-5">
              {/* plan summary */}
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Plan
                    </p>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                      {subscriber.plan}
                    </p>
                    {plan && (
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        {plan.interval} · {plan.billingCycle}
                      </p>
                    )}
                  </div>
                  <p className="text-lg font-bold text-gray-900 dark:text-white tabular-nums">
                    {money(subscriber.mrr)}
                  </p>
                </div>
                {plan?.features?.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    {plan.features.map((f, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-[11.5px] text-gray-600 dark:text-gray-300"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* key dates */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                    Started
                  </p>
                  <p className="text-[12.5px] font-medium text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    {formatDate(subscriber.startedAt)}
                  </p>
                </div>
                <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                    Next billing
                  </p>
                  <p className="text-[12.5px] font-medium text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    {formatDate(subscriber.nextBillingAt)}
                  </p>
                </div>
              </div>

              {/* payment details */}
              <div>
                <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 mb-2 flex items-center gap-1.5">
                  <Receipt className="w-4 h-4 text-[#10b981]" /> Payment details
                </h4>
                <dl className="text-[12px] divide-y divide-gray-100 dark:divide-gray-700/60 bg-gray-50 dark:bg-gray-900/40 rounded-xl border border-gray-100 dark:border-gray-700">
                  <div className="flex justify-between px-3 py-2">
                    <dt className="text-gray-500 dark:text-gray-400">Reference</dt>
                    <dd className="font-semibold text-gray-800 dark:text-gray-200">
                      {subscriber.paymentRef || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between px-3 py-2">
                    <dt className="text-gray-500 dark:text-gray-400">Method</dt>
                    <dd className="font-semibold text-gray-800 dark:text-gray-200">
                      {subscriber.paymentMethod || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between px-3 py-2">
                    <dt className="text-gray-500 dark:text-gray-400">Amount</dt>
                    <dd className="font-semibold text-gray-800 dark:text-gray-200 tabular-nums">
                      {money(subscriber.mrr)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* right column — screenshot + notes */}
            <div className="space-y-5">
              <div>
                <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 mb-2 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-[#10b981]" /> Payment screenshot
                </h4>

                {subscriber.paymentScreenshotPreview ? (
                  <a
                    href={subscriber.paymentScreenshotPreview}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 group"
                  >
                    <img
                      src={subscriber.paymentScreenshotPreview}
                      alt={subscriber.paymentScreenshotName || "Payment screenshot"}
                      className="w-full h-64 object-contain bg-white dark:bg-gray-900 group-hover:opacity-95 transition-opacity"
                    />
                    <div className="px-3 py-2 flex items-center justify-between border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
                      <p className="text-[11px] text-gray-500 truncate max-w-[220px]">
                        {subscriber.paymentScreenshotName || "Screenshot"}
                      </p>
                      <span className="text-[11px] font-semibold text-green-600 dark:text-green-400">
                        Open ↗
                      </span>
                    </div>
                  </a>
                ) : (
                  <div className="rounded-xl border border-dashed border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 p-6 text-center text-gray-400">
                    <ImageIcon className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-[12px]">No payment screenshot uploaded.</p>
                  </div>
                )}
              </div>

              {subscriber.notes && (
                <div>
                  <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 mb-2">
                    Notes
                  </h4>
                  <p className="text-[12px] text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-900/40 rounded-xl border border-gray-100 dark:border-gray-700 px-3 py-2 leading-relaxed">
                    {subscriber.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* sticky footer actions for pending verification */}
        {isPending && (
          <div className="sticky bottom-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur border-t border-gray-100 dark:border-gray-700 px-5 py-4">
            <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Action required — verify this payment.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => onReject?.(subscriber)}
                className="flex-1 bg-white dark:bg-gray-800 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 font-semibold py-2.5 rounded-xl text-sm hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Reject
              </button>
              <button
                onClick={() => onVerify?.(subscriber)}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Verify & Activate
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>,
    document.body
  );
};

/* ---------- page ---------- */

const SubscribersPage = () => {
  const dispatch = useDispatch();
  const { plans: apiPlans, subscribers: apiSubscribers, loading, error } = useSelector(
    (s) => s.subscriptions
  );

  const plans = apiPlans?.length ? apiPlans : DUMMY_PLANS;
  const subscribers = apiSubscribers?.length ? apiSubscribers : DUMMY_SUBSCRIBERS;

  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("list");
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [refreshLoading, setRefreshLoading] = useState(false);

  const [viewTarget, setViewTarget] = useState(null);

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);

  useEffect(() => {
    if (apiPlans.length === 0 && apiSubscribers.length === 0) {
      dispatch(fetchSubscriptions());
      dispatch(fetchSubscriptionOptions());
    }
  }, [dispatch, apiPlans.length, apiSubscribers.length]);

  useEffect(() => { setPage(1); }, [searchQuery, statusFilter, planFilter, perPage]);

  const filteredSubscribers = useMemo(() => {
    return subscribers.filter((s) => {
      const matchesSearch =
        !searchQuery ||
        s.customer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.plan?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || s.status?.toLowerCase() === statusFilter.toLowerCase();
      const matchesPlan =
        planFilter === "all" || s.plan?.toLowerCase() === planFilter.toLowerCase();
      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [subscribers, searchQuery, statusFilter, planFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredSubscribers.length / perPage));
  const paginatedSubscribers = useMemo(() => {
    const start = (page - 1) * perPage;
    return filteredSubscribers.slice(start, start + perPage);
  }, [filteredSubscribers, page, perPage]);

  const stats = useMemo(() => {
    const active = subscribers.filter((s) => s.status === "Active").length;
    const trialing = subscribers.filter((s) => s.status === "Trialing").length;
    const pastDue = subscribers.filter((s) => s.status === "Past due").length;
    const mrr = subscribers
      .filter((s) => s.status === "Active")
      .reduce((sum, s) => sum + (Number(s.mrr) || 0), 0);
    return { active, trialing, pastDue, mrr };
  }, [subscribers]);

  const planOptions = useMemo(
    () => [{ value: "all", label: "All plans" }, ...plans.map((p) => ({ value: p.name, label: p.name }))],
    [plans]
  );

  const viewTargetPlan = useMemo(() => {
    if (!viewTarget) return null;
    return plans.find((p) => p.name === viewTarget.plan) || null;
  }, [viewTarget, plans]);

  const handleRefresh = async () => {
    setRefreshLoading(true);
    await Promise.all([
      dispatch(fetchSubscriptions()),
      dispatch(fetchSubscriptionOptions()),
    ]);
    setRefreshLoading(false);
  };

  const handleVerify = (sub) => {
    console.log("Verify payment for", sub.id);
    setViewTarget(null);
  };
  const handleReject = (sub) => {
    console.log("Reject payment for", sub.id);
    setViewTarget(null);
  };

  return (
    <div className="w-full overflow-x-hidden space-y-5 pb-8 px-1 sm:px-0">
      {/* Stat cards */}
      <div className="stats-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-200 dark:border-gray-700 shadow-xs flex items-center gap-3 md:gap-4">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#eafaf1] dark:bg-green-900/30 text-[#10b981] dark:text-green-400 flex items-center justify-center flex-shrink-0">
            <UserCheck className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
              {stats.active}
            </div>
            <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
              Active
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-20 md:w-24 h-1 bg-[#10b981] rounded-r-full"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-200 dark:border-gray-700 shadow-xs flex items-center gap-3 md:gap-4">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#f0f4ff] dark:bg-blue-900/30 text-[#3b82f6] dark:text-blue-400 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
              {stats.trialing}
            </div>
            <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
              Trialing
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-20 md:w-24 h-1 bg-[#3b82f6] rounded-r-full"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-200 dark:border-gray-700 shadow-xs flex items-center gap-3 md:gap-4">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#fff8e6] dark:bg-amber-900/30 text-[#f59e0b] dark:text-amber-400 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
              {stats.pastDue}
            </div>
            <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
              Past due
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-20 md:w-24 h-1 bg-[#f59e0b] rounded-r-full"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-200 dark:border-gray-700 shadow-xs flex items-center gap-3 md:gap-4">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#f4f0fd] dark:bg-purple-900/30 text-[#7c5cfc] dark:text-purple-400 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight tabular-nums">
              {money(stats.mrr)}
            </div>
            <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
              Active MRR
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-20 md:w-24 h-1 bg-[#7c5cfc] rounded-r-full"></div>
        </div>
      </div>

      {/* Heading + view switcher */}
      <div className="flex justify-between items-center my-2 flex-wrap gap-3">
        <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent flex items-center gap-2">
          <Users className="text-[#10b981] w-5 h-5 md:w-6 md:h-6" />
          Subscribers
        </h2>

        <div className="flex items-center bg-gray-100 dark:bg-gray-800 p-1 rounded-full border border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setViewMode("list")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 shadow-sm ${
              viewMode === "list"
                ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                : "bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <List className="w-4 h-4" /> List
          </button>
          <button
            onClick={() => setViewMode("grid")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 shadow-sm ${
              viewMode === "grid"
                ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                : "bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <LayoutGrid className="w-4 h-4" /> Grid
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 px-4 py-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/40 text-[12.5px] text-red-700 dark:text-red-300">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 md:gap-4 justify-between items-center mb-5">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto flex-1">
          <div className="relative w-full sm:w-44">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full appearance-none bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full px-4 py-2 pr-8 text-sm font-medium text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-400/40 cursor-pointer"
            >
              <option value="all">All statuses</option>
              <option value="Active">Active</option>
              <option value="Trialing">Trialing</option>
              <option value="Past due">Past due</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Pending Verification">Pending Verification</option>
            </select>
            <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none"></i>
          </div>

          <div className="relative w-full sm:w-44">
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="w-full appearance-none bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full px-4 py-2 pr-8 text-sm font-medium text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-400/40 cursor-pointer"
            >
              {planOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none"></i>
          </div>

          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search subscribers…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400/40"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={handleRefresh}
            disabled={refreshLoading}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg w-full sm:w-auto"
          >
            <i className={`fas fa-sync-alt ${refreshLoading ? "fa-spin text-green-500" : ""}`}></i> Refresh
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="min-h-[400px]">
        {loading && subscribers.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
            <i className="fas fa-spinner fa-spin text-3xl text-[#10b981] mb-3"></i>
            <p className="text-gray-500 dark:text-gray-400 text-xs md:text-sm">Loading subscribers…</p>
          </div>
        ) : filteredSubscribers.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-50 dark:bg-gray-700 text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 md:w-10 md:h-10" />
            </div>
            <h3 className="text-sm md:text-base font-bold text-gray-800 dark:text-white mb-1">No subscribers found</h3>
            <p className="text-[10px] md:text-xs text-gray-400 mb-4">Try clearing filters or search terms.</p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {paginatedSubscribers.map((s) => (
              <div
                key={s.id}
                onClick={() => setViewTarget(s)}
                className="cursor-pointer bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 md:p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-3 gap-2">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-[#f0f4ff] dark:bg-blue-900/30 text-[#3b82f6] dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">
                        {s.customer?.charAt(0)?.toUpperCase() || "?"}
                      </div>
                      <div className="overflow-hidden">
                        <h3 className="font-bold text-gray-800 dark:text-gray-200 text-sm md:text-base leading-tight truncate">
                          {s.customer}
                        </h3>
                        <p className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5 truncate">
                          {s.plan}
                        </p>
                      </div>
                    </div>
                    <div className="flex-shrink-0 ml-2">
                      <StatusPill status={s.status} />
                    </div>
                  </div>

                  <div className="space-y-1.5 mb-3 text-[10px] md:text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3 h-3 text-gray-400" />
                      <span className="truncate">{s.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-gray-400" />
                      <span>Started {formatDate(s.startedAt)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-gray-400" />
                      <span>Next: {formatDate(s.nextBillingAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-gray-700/60 mt-2">
                  <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5">
                    <TrendingUp className="w-3 h-3 text-gray-400" />
                    <span className="font-semibold text-gray-800 dark:text-gray-200 tabular-nums">
                      {money(s.mrr)} MRR
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-x-auto shadow-xs">
            <div className="min-w-[750px] md:min-w-0">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">S.L.NO.</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">CUSTOMER</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">PLAN</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">EMAIL</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">STARTED</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">NEXT BILLING</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-right text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">MRR</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                  {paginatedSubscribers.map((s, index) => (
                    <tr
                      key={s.id}
                      onClick={() => setViewTarget(s)}
                      className="cursor-pointer hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors"
                    >
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">
                        {(page - 1) * perPage + index + 1}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#f0f4ff] dark:bg-blue-900/30 text-[#3b82f6] dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-xs">
                            {s.customer?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                          <span className="font-bold text-gray-800 dark:text-gray-200">{s.customer}</span>
                        </div>
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">{s.plan}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">{s.email}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">{formatDate(s.startedAt)}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">{formatDate(s.nextBillingAt)}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-right font-semibold text-gray-800 dark:text-gray-200 tabular-nums">
                        {money(s.mrr)}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3">
                        <StatusPill status={s.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredSubscribers.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6">
          <div className="text-[11px] md:text-xs text-gray-500 dark:text-gray-400">
            Showing <span className="font-semibold text-gray-700 dark:text-gray-200">
              {(page - 1) * perPage + 1}
            </span>–<span className="font-semibold text-gray-700 dark:text-gray-200">
              {Math.min(page * perPage, filteredSubscribers.length)}
            </span> of <span className="font-semibold text-gray-700 dark:text-gray-200">{filteredSubscribers.length}</span>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={perPage}
              onChange={(e) => setPerPage(Number(e.target.value))}
              className="appearance-none bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-400/40 cursor-pointer"
            >
              {[10, 15, 25, 50].map((n) => (
                <option key={n} value={n}>{n} / page</option>
              ))}
            </select>

            <div className="flex items-center bg-gray-100 dark:bg-gray-800 p-1 rounded-full border border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-full text-gray-600 dark:text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white dark:hover:bg-gray-700 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 text-xs font-semibold text-gray-700 dark:text-gray-200 tabular-nums">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded-full text-gray-600 dark:text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white dark:hover:bg-gray-700 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="text-[11px] md:text-xs text-gray-400 text-center py-4">
        Subscribers are customers currently attached to a plan. Manage pricing from the Plans page.
      </p>

      <SubscriberDrawer
        subscriber={viewTarget}
        plan={viewTargetPlan}
        onClose={() => setViewTarget(null)}
        onVerify={handleVerify}
        onReject={handleReject}
      />
    </div>
  );
};

export default SubscribersPage;