import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Search, Receipt, AlertCircle, ChevronLeft, ChevronRight, CheckCircle2,
  XCircle, Download, Clock, ShieldCheck, Image as ImageIcon,
} from "lucide-react";
import { fetchSubscriptions, fetchSubscriptionOptions } from "../../store/slices/subscriptionSlice";
import { createPortal } from "react-dom";

/* ---------- primitives ---------- */

const StatusPill = ({ status }) => {
  const styles = {
    Pending:  "bg-[#fff8e6] text-[#f59e0b] dark:bg-amber-900/30 dark:text-amber-400",
    Approved: "bg-[#eafaf1] text-[#10b981] dark:bg-green-900/30 dark:text-green-400",
    Rejected: "bg-[#fee2e2] text-[#ef4444] dark:bg-red-900/30 dark:text-red-400",
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] md:text-xs font-semibold ${styles[status] || styles.Pending}`}>
      {status}
    </span>
  );
};

const money = (v) => `₹${(Number(v) || 0).toLocaleString("en-IN")}`;

/* ---------- data (matches PDF page 3) ---------- */

const DUMMY_PAYMENTS = [
  { id: "pay1", client: "Nila Clinic",    amount: 999,   upiRef: "436512908871", submittedAt: "2026-12-30", status: "Pending",  screenshot: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=80", remarks: "" },
  { id: "pay2", client: "Acme Traders",   amount: 24990, upiRef: "436498120034", submittedAt: "2026-12-30", status: "Pending",  screenshot: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80", remarks: "" },
  { id: "pay3", client: "Orbit Schools",  amount: 24990, upiRef: "436201775520", submittedAt: "2026-12-28", status: "Approved", screenshot: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=1200&q=80", remarks: "Verified" },
  { id: "pay4", client: "Hill View Stay", amount: 999,   upiRef: "435900118264", submittedAt: "2026-12-27", status: "Rejected", screenshot: "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=1200&q=80", remarks: "Amount not received" },
];

const formatDate = (d) => {
  if (!d || d === "—") return "—";
  try { return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); } catch { return d; }
};

/* ---------- drawer ---------- */

const PaymentDrawer = ({ payment, onClose, onApprove, onReject }) => {
  const [remarks, setRemarks] = useState(payment?.remarks || "");
  useEffect(() => setRemarks(payment?.remarks || ""), [payment]);
  if (!payment) return null;
  const isPending = payment.status === "Pending";

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:justify-end">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <aside className="relative h-full w-full sm:w-[44vw] max-w-[620px] bg-white dark:bg-gray-800 shadow-2xl sm:border-l border-gray-200 dark:border-gray-700 overflow-y-auto flex flex-col">
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-gray-800/95 backdrop-blur border-b border-gray-100 dark:border-gray-700 px-5 py-4 flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">Payment request</p>
            <h3 className="text-base font-bold text-gray-900 dark:text-white truncate">
              {payment.client} · {money(payment.amount)}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
            <XCircle className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 flex-1">
          <div>
            <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 mb-2 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-[#10b981]" /> Payment screenshot
            </h4>
            {payment.screenshot ? (
              <a href={payment.screenshot} target="_blank" rel="noreferrer"
                className="block rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 group">
                <img src={payment.screenshot} alt="Payment screenshot" className="w-full h-64 object-contain bg-white dark:bg-gray-900" />
                <div className="px-3 py-2 flex items-center justify-between border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
                  <p className="text-[11px] text-gray-500">Ref: {payment.upiRef}</p>
                  <span className="text-[11px] font-semibold text-green-600 dark:text-green-400">Open ↗</span>
                </div>
              </a>
            ) : (
              <div className="rounded-xl border border-dashed border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 p-6 text-center text-gray-400">
                <ImageIcon className="w-8 h-8 mx-auto mb-2" /><p className="text-[12px]">No screenshot uploaded.</p>
              </div>
            )}
          </div>

          <dl className="text-[12px] divide-y divide-gray-100 dark:divide-gray-700/60 bg-gray-50 dark:bg-gray-900/40 rounded-xl border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between px-3 py-2"><dt className="text-gray-500 dark:text-gray-400">Client</dt><dd className="font-semibold text-gray-800 dark:text-gray-200">{payment.client}</dd></div>
            <div className="flex justify-between px-3 py-2"><dt className="text-gray-500 dark:text-gray-400">Amount</dt><dd className="font-semibold text-gray-800 dark:text-gray-200 tabular-nums">{money(payment.amount)}</dd></div>
            <div className="flex justify-between px-3 py-2"><dt className="text-gray-500 dark:text-gray-400">UPI reference</dt><dd className="font-semibold text-gray-800 dark:text-gray-200">{payment.upiRef}</dd></div>
            <div className="flex justify-between px-3 py-2"><dt className="text-gray-500 dark:text-gray-400">Submitted</dt><dd className="font-semibold text-gray-800 dark:text-gray-200">{formatDate(payment.submittedAt)}</dd></div>
            <div className="flex justify-between px-3 py-2"><dt className="text-gray-500 dark:text-gray-400">Status</dt><dd><StatusPill status={payment.status} /></dd></div>
          </dl>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Remarks</label>
            <textarea rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Add remarks…"
              className="mt-1 w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-400/40" />
          </div>
        </div>

        {isPending && (
          <div className="sticky bottom-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur border-t border-gray-100 dark:border-gray-700 px-5 py-4">
            <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Action required — verify this payment.
            </p>
            <div className="flex gap-2">
              <button onClick={() => onReject?.({ ...payment, remarks })}
                className="flex-1 bg-white dark:bg-gray-800 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 font-semibold py-2.5 rounded-xl text-sm hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center justify-center gap-1.5">
                <XCircle className="w-4 h-4" /> Reject
              </button>
              <button onClick={() => onApprove?.({ ...payment, remarks })}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Approve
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

const PaymentVerificationPage = () => {
  const dispatch = useDispatch();
  const { subscribers: apiSubscribers, loading, error } = useSelector((s) => s.subscriptions);

  const [payments, setPayments] = useState(DUMMY_PAYMENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewTarget, setViewTarget] = useState(null);
  const [page, setPage] = useState(1);
  const perPage = 15;

  useEffect(() => { setPage(1); }, [searchQuery, statusFilter]);

  const filtered = useMemo(() => payments.filter((p) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || p.client?.toLowerCase().includes(q) || p.upiRef?.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" || p.status?.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  }), [payments, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const stats = useMemo(() => ({
    pending: payments.filter((p) => p.status === "Pending").length,
    approved: payments.filter((p) => p.status === "Approved").length,
    rejected: payments.filter((p) => p.status === "Rejected").length,
  }), [payments]);

  const handleApprove = (p) => {
    setPayments((prev) => prev.map((x) => x.id === p.id ? { ...x, status: "Approved", remarks: p.remarks || "Verified" } : x));
    setViewTarget(null);
  };
  const handleReject = (p) => {
    setPayments((prev) => prev.map((x) => x.id === p.id ? { ...x, status: "Rejected", remarks: p.remarks || "Rejected" } : x));
    setViewTarget(null);
  };

  return (
    <div className="w-full overflow-x-hidden space-y-5 pb-8 px-1 sm:px-0">

      {/* stat cards */}
      <div className="stats-grid grid grid-cols-3 gap-3 md:gap-4 mb-6">
        {[
          { label: "Pending", value: stats.pending, icon: Clock, color: "#f59e0b", bg: "bg-[#fff8e6] dark:bg-amber-900/30", text: "text-[#f59e0b] dark:text-amber-400" },
          { label: "Approved this month", value: stats.approved, icon: CheckCircle2, color: "#10b981", bg: "bg-[#eafaf1] dark:bg-green-900/30", text: "text-[#10b981] dark:text-green-400" },
          { label: "Rejected", value: stats.rejected, icon: XCircle, color: "#ef4444", bg: "bg-[#fee2e2] dark:bg-red-900/30", text: "text-[#ef4444] dark:text-red-400" },
        ].map(({ label, value, icon: Icon, color, bg, text }) => (
          <div key={label} className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-200 dark:border-gray-700 shadow-xs flex items-center gap-3 md:gap-4">
            <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl ${bg} ${text} flex items-center justify-center flex-shrink-0`}>
              <Icon className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div>
              <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight">{value}</div>
              <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">{label}</div>
            </div>
            <div className="absolute bottom-0 left-0 w-20 md:w-24 h-1 rounded-r-full" style={{ background: color }} />
          </div>
        ))}
      </div>

      {/* heading */}
      <div className="flex justify-between items-center my-2 flex-wrap gap-3">
        <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent flex items-center gap-2">
          <Receipt className="text-[#10b981] w-5 h-5 md:w-6 md:h-6" /> Payment Verification
        </h2>
        <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all flex items-center gap-2 shadow-md hover:shadow-lg">
          <Download className="w-4 h-4" /> Export list
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 px-4 py-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/40 text-[12.5px] text-red-700 dark:text-red-300">
          <AlertCircle size={14} className="mt-0.5 shrink-0" /><span>{error}</span>
        </div>
      )}

      {/* toolbar */}
      <div className="flex flex-col md:flex-row gap-3 md:gap-4 justify-between items-center mb-5">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto flex-1">
          <div className="relative w-full sm:w-44">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full appearance-none bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full px-4 py-2 pr-8 text-sm font-medium text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-400/40 cursor-pointer">
              <option value="all">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none"></i>
          </div>
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search client or UPI ref…" value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400/40" />
          </div>
        </div>
      </div>

      {/* table */}
      <div className="min-h-[400px]">
        {loading ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
            <i className="fas fa-spinner fa-spin text-3xl text-[#10b981] mb-3"></i>
            <p className="text-gray-500 dark:text-gray-400 text-xs md:text-sm">Loading payments…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-50 dark:bg-gray-700 text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Receipt className="w-8 h-8 md:w-10 md:h-10" />
            </div>
            <h3 className="text-sm md:text-base font-bold text-gray-800 dark:text-white mb-1">No payment requests</h3>
            <p className="text-[10px] md:text-xs text-gray-400 mb-4">Try clearing filters.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-x-auto shadow-xs">
            <div className="min-w-[750px] md:min-w-0">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Client</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Amount</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">UPI reference</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Submitted</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                  {paginated.map((p) => (
                    <tr key={p.id} onClick={() => setViewTarget(p)} className="cursor-pointer hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                      <td className="px-3 md:px-4 py-2 md:py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#f0f4ff] dark:bg-blue-900/30 text-[#3b82f6] dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-xs">
                            {p.client?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                          <span className="font-bold text-gray-800 dark:text-gray-200 text-xs md:text-sm">{p.client}</span>
                        </div>
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm font-semibold text-gray-800 dark:text-gray-200 tabular-nums">{money(p.amount)}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 tabular-nums">{p.upiRef}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">{formatDate(p.submittedAt)}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3"><StatusPill status={p.status} /></td>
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
        Review submitted transaction references and screenshots. Approve or reject payment requests.
      </p>

      <PaymentDrawer payment={viewTarget} onClose={() => setViewTarget(null)} onApprove={handleApprove} onReject={handleReject} />
    </div>
  );
};

export default PaymentVerificationPage;