import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Users, UserCheck, AlertCircle, Clock, Receipt, CreditCard,
  TrendingUp, ShieldCheck, Calendar, CheckCircle2, XCircle,
  ChevronRight, Sparkles, Layers, Mail, ArrowRight
} from "lucide-react";
import { fetchSubscriptions, fetchSubscriptionOptions } from "../../store/slices/subscriptionSlice";

/* ---------- primitives (matching existing pages) ---------- */

const StatusPill = ({ status }) => {
  const styles = {
    Active:    "bg-[#eafaf1] text-[#10b981] dark:bg-green-900/30 dark:text-green-400",
    Trialing:  "bg-[#f0f4ff] text-[#3b82f6] dark:bg-blue-900/30 dark:text-blue-400",
    "Past due":"bg-[#fff8e6] text-[#f59e0b] dark:bg-amber-900/30 dark:text-amber-400",
    Cancelled: "bg-[#fee2e2] text-[#ef4444] dark:bg-red-900/30 dark:text-red-400",
    "Pending Verification": "bg-[#fff8e6] text-[#f59e0b] dark:bg-amber-900/30 dark:text-amber-400",
    "Due soon": "bg-[#fff8e6] text-[#f59e0b] dark:bg-amber-900/30 dark:text-amber-400",
    Expired:   "bg-[#fee2e2] text-[#ef4444] dark:bg-red-900/30 dark:text-red-400",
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

/* ---------- fallback data (ensures dashboard always renders) ---------- */

const DUMMY_SUBSCRIBERS = [
  { id: "sub_1001", customer: "Metrostar Care", email: "billing@metrostar.care", plan: "Growth", status: "Active", startedAt: "2024-11-02T12:00:00Z", nextBillingAt: "2027-01-02T12:00:00Z", mrr: 1499, paymentRef: "UPI-2384A9F1", paymentMethod: "UPI", notes: "Renewal due soon.", paymentScreenshotPreview: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=80", paymentScreenshotName: "payment-metrostar.png" },
  { id: "sub_1002", customer: "Superlight", email: "accounts@superlight.io", plan: "Starter", status: "Active", startedAt: "2024-11-04T10:00:00Z", nextBillingAt: "2027-01-04T10:00:00Z", mrr: 499, paymentRef: "CARD-8841-22KD", paymentMethod: "Card", notes: "Auto-renewed.", paymentScreenshotPreview: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80", paymentScreenshotName: "payment-superlight.png" },
  { id: "sub_1003", customer: "Mostech", email: "finance@mostech.com", plan: "Enterprise", status: "Active", startedAt: "2024-09-15T10:45:00Z", nextBillingAt: "2027-01-18T10:45:00Z", mrr: 4999, paymentRef: "NEFT-9920-XM", paymentMethod: "Bank Transfer", notes: "Annual contract.", paymentScreenshotPreview: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=1200&q=80", paymentScreenshotName: "payment-mostech.png" },
  { id: "sub_1004", customer: "Aarav Sharma", email: "aarav.sharma@example.com", plan: "Starter", status: "Pending Verification", startedAt: "2025-01-10T09:15:00Z", nextBillingAt: "2025-02-10T09:15:00Z", mrr: 499, paymentRef: "UPI-2384A9F1", paymentMethod: "UPI", notes: "Screenshot shows ₹499 paid via UPI on 10 Jan.", paymentScreenshotPreview: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=80", paymentScreenshotName: "payment-aarav.png" },
  { id: "sub_1005", customer: "Diya Verma", email: "diya.verma@example.com", plan: "Growth", status: "Pending Verification", startedAt: "2025-01-12T12:00:00Z", nextBillingAt: "2025-02-12T12:00:00Z", mrr: 1499, paymentRef: "UPI-7712-LM", paymentMethod: "UPI", notes: "Awaiting verification.", paymentScreenshotPreview: "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=1200&q=80", paymentScreenshotName: "payment-diya.png" },
  { id: "sub_1006", customer: "Rohan Patel", email: "rohan.patel@example.com", plan: "Growth", status: "Pending Verification", startedAt: "2025-01-14T14:20:00Z", nextBillingAt: "2025-02-14T14:20:00Z", mrr: 1499, paymentRef: "CARD-7712-LM", paymentMethod: "Card", notes: "Card payment pending review.", paymentScreenshotPreview: "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=1200&q=80", paymentScreenshotName: "payment-rohan.png" },
  { id: "sub_1007", customer: "Kabir Nair", email: "kabir.nair@example.com", plan: "Starter", status: "Trialing", startedAt: "2025-01-20T08:30:00Z", nextBillingAt: "2025-02-03T08:30:00Z", mrr: 0, paymentRef: "—", paymentMethod: "—", notes: "14-day trial ends soon.", paymentScreenshotPreview: null, paymentScreenshotName: null },
  { id: "sub_1008", customer: "Meera Iyer", email: "meera.iyer@example.com", plan: "Enterprise", status: "Active", startedAt: "2024-09-15T10:45:00Z", nextBillingAt: "2025-02-15T10:45:00Z", mrr: 4999, paymentRef: "NEFT-9920-XM", paymentMethod: "Bank Transfer", notes: "Annual contract, monthly billing.", paymentScreenshotPreview: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=1200&q=80", paymentScreenshotName: "payment-meera.png" },
  { id: "sub_1009", customer: "Ananya Reddy", email: "ananya.reddy@example.com", plan: "Starter", status: "Expired", startedAt: "2024-08-11T16:00:00Z", nextBillingAt: "2024-12-11T16:00:00Z", mrr: 0, paymentRef: "—", paymentMethod: "—", notes: "Subscription expired.", paymentScreenshotPreview: null, paymentScreenshotName: null },
  { id: "sub_1010", customer: "Vikram Singh", email: "vikram.singh@example.com", plan: "Growth", status: "Expired", startedAt: "2024-07-05T09:00:00Z", nextBillingAt: "2024-12-05T09:00:00Z", mrr: 0, paymentRef: "—", paymentMethod: "—", notes: "Expired — no renewal.", paymentScreenshotPreview: null, paymentScreenshotName: null },
];

const DUMMY_PLANS = [
  { id: "p1", name: "Starter", price: 499, currency: "INR", interval: "Monthly", billingCycle: "Monthly", status: "Active", features: ["1 user", "5 invoices/mo", "Email support"] },
  { id: "p2", name: "Growth", price: 1499, currency: "INR", interval: "Monthly", billingCycle: "Monthly", status: "Active", features: ["5 users", "Unlimited invoices", "Priority support"] },
  { id: "p3", name: "Enterprise", price: 4999, currency: "INR", interval: "Monthly", billingCycle: "Monthly", status: "Active", features: ["Unlimited users", "Dedicated manager", "Custom integrations"] },
];

/* ---------- page ---------- */

const SubscriptionDashboardPage = () => {
  const dispatch = useDispatch();
  const { plans: apiPlans, subscribers: apiSubscribers, loading, error } = useSelector(
    (s) => s.subscriptions
  );

  const plans = apiPlans?.length ? apiPlans : DUMMY_PLANS;
  const subscribers = apiSubscribers?.length ? apiSubscribers : DUMMY_SUBSCRIBERS;

  const [refreshLoading, setRefreshLoading] = useState(false);

  useEffect(() => {
    if (apiPlans.length === 0 && apiSubscribers.length === 0) {
      dispatch(fetchSubscriptions());
      dispatch(fetchSubscriptionOptions());
    }
  }, [dispatch, apiPlans.length, apiSubscribers.length]);

  /* ---- derived stats ---- */

  const stats = useMemo(() => {
    const totalClients = subscribers.length;
    const active = subscribers.filter((s) => s.status === "Active").length;
    const pending = subscribers.filter((s) => s.status === "Pending Verification").length;
    const expired = subscribers.filter((s) => s.status === "Expired").length;
    const trialing = subscribers.filter((s) => s.status === "Trialing").length;
    const mrr = subscribers
      .filter((s) => s.status === "Active")
      .reduce((sum, s) => sum + (Number(s.mrr) || 0), 0);
    return { totalClients, active, pending, expired, trialing, mrr };
  }, [subscribers]);

  /* ---- upcoming expirations ---- */

  const upcomingExpirations = useMemo(() => {
    const now = new Date();
    const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    return subscribers
      .filter((s) => {
        if (!s.nextBillingAt) return false;
        const d = new Date(s.nextBillingAt);
        return d >= now && d <= thirtyDays;
      })
      .sort((a, b) => new Date(a.nextBillingAt) - new Date(b.nextBillingAt))
      .slice(0, 5)
      .map((s) => {
        const d = new Date(s.nextBillingAt);
        const daysLeft = Math.ceil((d - now) / (1000 * 60 * 60 * 24));
        const isDueSoon = daysLeft <= 7;
        return {
          ...s,
          daysLeft,
          displayStatus: isDueSoon ? "Due soon" : s.status,
        };
      });
  }, [subscribers]);

  /* ---- pending payment requests ---- */

  const pendingPayments = useMemo(() => {
    return subscribers
      .filter((s) => s.status === "Pending Verification")
      .sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
  }, [subscribers]);

  const handleRefresh = async () => {
    setRefreshLoading(true);
    await Promise.all([
      dispatch(fetchSubscriptions()),
      dispatch(fetchSubscriptionOptions()),
    ]);
    setRefreshLoading(false);
  };

  /* ---- render ---- */

  return (
    <div className="w-full overflow-x-hidden space-y-5 pb-8 px-1 sm:px-0">

      {/* ---- Heading ---- */}
      <div className="flex justify-between items-center my-2 flex-wrap gap-3">
        <div>
          <h1 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent flex items-center gap-2">
            <Layers className="text-[#10b981] w-5 h-5 md:w-6 md:h-6" />
            Subscription Dashboard
          </h1>
          <p className="text-[11px] md:text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Overview of all client subscriptions
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshLoading}
          className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
        >
          <i className={`fas fa-sync-alt ${refreshLoading ? "fa-spin text-green-500" : ""}`}></i> Refresh
        </button>
      </div>

      {/* ---- Error ---- */}
      {error && (
        <div className="flex items-start gap-2 px-4 py-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/40 text-[12.5px] text-red-700 dark:text-red-300">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ---- Stat cards ---- */}
      <div className="stats-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 mb-6">

        {/* Total Clients */}
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-200 dark:border-gray-700 shadow-xs flex items-center gap-3 md:gap-4">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#f4f0fd] dark:bg-purple-900/30 text-[#7c5cfc] dark:text-purple-400 flex items-center justify-center flex-shrink-0">
            <Users className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
              {stats.totalClients}
            </div>
            <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
              Total clients
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-20 md:w-24 h-1 bg-[#7c5cfc] rounded-r-full"></div>
        </div>

        {/* Active Subscriptions */}
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-200 dark:border-gray-700 shadow-xs flex items-center gap-3 md:gap-4">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#eafaf1] dark:bg-green-900/30 text-[#10b981] dark:text-green-400 flex items-center justify-center flex-shrink-0">
            <UserCheck className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
              {stats.active}
            </div>
            <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
              Active subscriptions
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-20 md:w-24 h-1 bg-[#10b981] rounded-r-full"></div>
        </div>

        {/* Pending Payments */}
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-200 dark:border-gray-700 shadow-xs flex items-center gap-3 md:gap-4">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#fff8e6] dark:bg-amber-900/30 text-[#f59e0b] dark:text-amber-400 flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
              {stats.pending}
            </div>
            <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
              Pending payments
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-20 md:w-24 h-1 bg-[#f59e0b] rounded-r-full"></div>
        </div>

        {/* Expired */}
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-200 dark:border-gray-700 shadow-xs flex items-center gap-3 md:gap-4">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#fee2e2] dark:bg-red-900/30 text-[#ef4444] dark:text-red-400 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
              {stats.expired}
            </div>
            <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
              Expired
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-20 md:w-24 h-1 bg-[#ef4444] rounded-r-full"></div>
        </div>
      </div>

      {/* ---- Upcoming Expirations ---- */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs overflow-hidden">
        <div className="px-4 md:px-5 py-3 md:py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-sm md:text-base font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <Calendar className="w-4 h-4 md:w-5 md:h-5 text-[#10b981]" />
            Upcoming Expirations
          </h2>
          <span className="text-[10px] md:text-xs text-gray-400 font-medium">
            Next 30 days
          </span>
        </div>

        {upcomingExpirations.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-xs">No upcoming expirations in the next 30 days.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                  <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Client</th>
                  <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Expires</th>
                  <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="px-3 md:px-4 py-2 md:py-3 text-right text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Days left</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {upcomingExpirations.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-3 md:px-4 py-2 md:py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#f0f4ff] dark:bg-blue-900/30 text-[#3b82f6] dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-xs">
                          {s.customer?.charAt(0)?.toUpperCase() || "?"}
                        </div>
                        <div>
                          <p className="font-bold text-gray-800 dark:text-gray-200 text-xs md:text-sm">{s.customer}</p>
                          <p className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400">{s.plan}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 tabular-nums">
                      {formatDate(s.nextBillingAt)}
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3">
                      <StatusPill status={s.displayStatus} />
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-right tabular-nums font-semibold text-gray-700 dark:text-gray-300">
                      {s.daysLeft}d
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ---- Recent Payment Requests ---- */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs overflow-hidden">
        <div className="px-4 md:px-5 py-3 md:py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm md:text-base font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <Receipt className="w-4 h-4 md:w-5 md:h-5 text-[#10b981]" />
            Recent Payment Requests
          </h2>
          {pendingPayments.length > 0 && (
            <span className="px-2.5 py-1 rounded-full text-[10px] md:text-xs font-semibold bg-[#fff8e6] text-[#f59e0b] dark:bg-amber-900/30 dark:text-amber-400">
              {pendingPayments.length} pending
            </span>
          )}
        </div>

        {pendingPayments.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <ShieldCheck className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-xs">No pending payment requests.</p>
          </div>
        ) : (
          <>
            <div className="px-4 md:px-5 py-2 text-[11px] md:text-xs text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
              Review submitted transaction references and screenshots in{" "}
              <span className="font-semibold text-[#10b981]">Payment Verification</span>.
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-700/60">
              {pendingPayments.slice(0, 5).map((s) => (
                <div
                  key={s.id}
                  className="px-4 md:px-5 py-3 flex items-center justify-between gap-3 hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-[#fff8e6] dark:bg-amber-900/30 text-[#f59e0b] dark:text-amber-400 flex items-center justify-center flex-shrink-0 font-bold text-xs">
                      {s.customer?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-gray-800 dark:text-gray-200 text-xs md:text-sm truncate">
                        {s.customer}
                      </p>
                      <p className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 truncate">
                        {s.plan} · {money(s.mrr)} · {s.paymentRef || "No ref"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <StatusPill status={s.status} />
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
            {pendingPayments.length > 5 && (
              <div className="px-4 md:px-5 py-2 border-t border-gray-100 dark:border-gray-700 text-center">
                <span className="text-[11px] text-gray-400">
                  +{pendingPayments.length - 5} more pending requests
                </span>
              </div>
            )}
          </>
        )}
      </div>

      {/* ---- Footer ---- */}
      <p className="text-[11px] md:text-xs text-gray-400 text-center py-4">
        Subscription Management · Dashboard overview · Sample records only
      </p>
    </div>
  );
};

export default SubscriptionDashboardPage;