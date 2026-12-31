import React, { useMemo, useState } from "react";
import {
  Search, Calendar, AlertCircle, Download, ChevronLeft, ChevronRight, History,
} from "lucide-react";

/* ---------- primitives ---------- */

const DecisionPill = ({ decision }) => {
  const styles = {
    Approved: "bg-[#eafaf1] text-[#10b981] dark:bg-green-900/30 dark:text-green-400",
    Rejected: "bg-[#fee2e2] text-[#ef4444] dark:bg-red-900/30 dark:text-red-400",
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] md:text-xs font-semibold ${styles[decision] || styles.Approved}`}>
      {decision}
    </span>
  );
};

const money = (v) => `₹${(Number(v) || 0).toLocaleString("en-IN")}`;

const formatDate = (d) => {
  if (!d || d === "—") return "—";
  try { return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); } catch { return d; }
};

/* ---------- data (matches PDF page 4) ---------- */

const DUMMY_HISTORY = [
  { id: "h1", date: "2026-12-28", client: "Orbit Schools",  plan: "Yearly Pro",    amount: 24990, validPeriod: "Aug 26 – Aug 27", decision: "Approved", reviewedBy: "Admin",   remarks: "Verified" },
  { id: "h2", date: "2026-12-27", client: "Hill View Stay", plan: "Monthly Basic", amount: 999,   validPeriod: "—",              decision: "Rejected", reviewedBy: "Admin",   remarks: "Amount not received" },
  { id: "h3", date: "2026-12-09", client: "Nila Clinic",    plan: "Monthly Basic", amount: 999,   validPeriod: "09 Dec – 09 Jan", decision: "Approved", reviewedBy: "Finance", remarks: "Verified" },
  { id: "h4", date: "2026-12-18", client: "Coastline Foods",plan: "Monthly Pro",   amount: 2499,  validPeriod: "18 Dec – 18 Jan", decision: "Approved", reviewedBy: "Finance", remarks: "Verified" },
];

/* ---------- page ---------- */

const RenewalHistoryPage = () => {
  const [history] = useState(DUMMY_HISTORY);
  const [searchQuery, setSearchQuery] = useState("");
  const [decisionFilter, setDecisionFilter] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 15;

  const filtered = useMemo(() => history.filter((h) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || h.client?.toLowerCase().includes(q) || h.plan?.toLowerCase().includes(q) || h.remarks?.toLowerCase().includes(q);
    const matchesDecision = decisionFilter === "all" || h.decision?.toLowerCase() === decisionFilter.toLowerCase();
    return matchesSearch && matchesDecision;
  }), [history, searchQuery, decisionFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const stats = useMemo(() => ({
    total: history.length,
    approved: history.filter((h) => h.decision === "Approved").length,
    rejected: history.filter((h) => h.decision === "Rejected").length,
    totalValue: history.filter((h) => h.decision === "Approved").reduce((s, h) => s + h.amount, 0),
  }), [history]);

  return (
    <div className="w-full overflow-x-hidden space-y-5 pb-8 px-1 sm:px-0">

      {/* stat cards */}
      <div className="stats-grid grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        {[
          { label: "Total renewals", value: stats.total, icon: History, color: "#7c5cfc", bg: "bg-[#f4f0fd] dark:bg-purple-900/30", text: "text-[#7c5cfc] dark:text-purple-400" },
          { label: "Approved", value: stats.approved, icon: Calendar, color: "#10b981", bg: "bg-[#eafaf1] dark:bg-green-900/30", text: "text-[#10b981] dark:text-green-400" },
          { label: "Rejected", value: stats.rejected, icon: AlertCircle, color: "#ef4444", bg: "bg-[#fee2e2] dark:bg-red-900/30", text: "text-[#ef4444] dark:text-red-400" },
          { label: "Approved value", value: money(stats.totalValue), icon: Download, color: "#3b82f6", bg: "bg-[#f0f4ff] dark:bg-blue-900/30", text: "text-[#3b82f6] dark:text-blue-400" },
        ].map(({ label, value, icon: Icon, color, bg, text }) => (
          <div key={label} className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-200 dark:border-gray-700 shadow-xs flex items-center gap-3 md:gap-4">
            <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl ${bg} ${text} flex items-center justify-center flex-shrink-0`}>
              <Icon className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div>
              <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight tabular-nums">{value}</div>
              <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">{label}</div>
            </div>
            <div className="absolute bottom-0 left-0 w-20 md:w-24 h-1 rounded-r-full" style={{ background: color }} />
          </div>
        ))}
      </div>

      {/* heading */}
      <div className="flex justify-between items-center my-2 flex-wrap gap-3">
        <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent flex items-center gap-2">
          <History className="text-[#10b981] w-5 h-5 md:w-6 md:h-6" /> Renewal History
        </h2>
        <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all flex items-center gap-2 shadow-md hover:shadow-lg">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* toolbar */}
      <div className="flex flex-col md:flex-row gap-3 md:gap-4 justify-between items-center mb-5">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto flex-1">
          <div className="relative w-full sm:w-48">
            <select value={decisionFilter} onChange={(e) => setDecisionFilter(e.target.value)}
              className="w-full appearance-none bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full px-4 py-2 pr-8 text-sm font-medium text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-400/40 cursor-pointer">
              <option value="all">All decisions</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none"></i>
          </div>
          <div className="relative w-full sm:w-48">
            <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}
              className="w-full appearance-none bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full px-4 py-2 pr-8 text-sm font-medium text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-400/40 cursor-pointer">
              <option value="all">All time</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
            <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none"></i>
          </div>
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search client or reference…" value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400/40" />
          </div>
        </div>
      </div>

      {/* table */}
      <div className="min-h-[400px]">
        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-50 dark:bg-gray-700 text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <History className="w-8 h-8 md:w-10 md:h-10" />
            </div>
            <h3 className="text-sm md:text-base font-bold text-gray-800 dark:text-white mb-1">No renewal history</h3>
            <p className="text-[10px] md:text-xs text-gray-400 mb-4">Try clearing filters.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-x-auto shadow-xs">
            <div className="min-w-[900px] md:min-w-0">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                    {["Date", "Client", "Plan", "Amount", "Valid period", "Decision", "Reviewed by", "Remarks"].map((h) => (
                      <th key={h} className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                  {paginated.map((h) => (
                    <tr key={h.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 tabular-nums">{formatDate(h.date)}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm font-bold text-gray-800 dark:text-gray-200">{h.client}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">{h.plan}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm font-semibold text-gray-800 dark:text-gray-200 tabular-nums">{money(h.amount)}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">{h.validPeriod}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3"><DecisionPill decision={h.decision} /></td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">{h.reviewedBy}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">{h.remarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* pagination */}
      {filtered.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6">
          <div className="text-[11px] md:text-xs text-gray-500 dark:text-gray-400">
            Showing <span className="font-semibold text-gray-700 dark:text-gray-200">{(page - 1) * perPage + 1}</span>–
            <span className="font-semibold text-gray-700 dark:text-gray-200">{Math.min(page * perPage, filtered.length)}</span> of{" "}
            <span className="font-semibold text-gray-700 dark:text-gray-200">{filtered.length}</span>
          </div>
          <div className="flex items-center bg-gray-100 dark:bg-gray-800 p-1 rounded-full border border-gray-200 dark:border-gray-700">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="p-1.5 rounded-full text-gray-600 dark:text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white dark:hover:bg-gray-700 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-xs font-semibold text-gray-700 dark:text-gray-200 tabular-nums">{page} / {totalPages}</span>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="p-1.5 rounded-full text-gray-600 dark:text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white dark:hover:bg-gray-700 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <p className="text-[11px] md:text-xs text-gray-400 text-center py-4">
        All renewal decisions — approvals and rejections — with reviewer and remarks.
      </p>
    </div>
  );
};

export default RenewalHistoryPage;