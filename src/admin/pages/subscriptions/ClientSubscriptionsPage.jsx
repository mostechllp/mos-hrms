import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Search, Users, AlertCircle, LayoutGrid, List, ChevronLeft, ChevronRight,
  Calendar, Clock, ShieldCheck, X, Save, Ban, CheckCircle2, Plus,
} from "lucide-react";
import { createPortal } from "react-dom";

/* ---------- primitives ---------- */

const StatusPill = ({ status }) => {
  const styles = {
    Active:   "bg-[#eafaf1] text-[#10b981] dark:bg-green-900/30 dark:text-green-400",
    Expiring: "bg-[#fff8e6] text-[#f59e0b] dark:bg-amber-900/30 dark:text-amber-400",
    Expired:  "bg-[#fee2e2] text-[#ef4444] dark:bg-red-900/30 dark:text-red-400",
    Suspended:"bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] md:text-xs font-semibold ${styles[status] || styles.Active}`}>
      {status}
    </span>
  );
};

const formatDate = (d) => {
  if (!d || d === "—") return "—";
  try {
    return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  } catch { return d; }
};

/* ---------- data (matches PDF page 1) ---------- */

const DUMMY_CLIENTS = [
  { id: "c1", client: "Acme Traders",  plan: "Yearly Pro",    startDate: "2027-01-06", validUntil: "2027-01-05", status: "Expiring" },
  { id: "c2", client: "Nila Clinic",   plan: "Monthly Basic", startDate: "2026-12-09", validUntil: "2027-01-09", status: "Expiring" },
  { id: "c3", client: "Orbit Schools", plan: "Yearly Pro",    startDate: "2026-08-14", validUntil: "2027-08-14", status: "Active" },
  { id: "c4", client: "Hill View Stay",plan: "Monthly Basic", startDate: "2026-11-02", validUntil: "2026-12-02", status: "Expired" },
];

const PLAN_OPTIONS = ["Monthly Basic", "Yearly Pro", "Monthly Pro", "Enterprise"];

/* ---------- drawer ---------- */

const ClientDrawer = ({ client, onClose, onSave, onSuspend }) => {
  const [plan, setPlan] = useState(client?.plan || "");
  const [start, setStart] = useState(client?.startDate?.slice(0, 10) || "");
  const [end, setEnd] = useState(client?.validUntil?.slice(0, 10) || "");

  useEffect(() => {
    setPlan(client?.plan || "");
    setStart(client?.startDate?.slice(0, 10) || "");
    setEnd(client?.validUntil?.slice(0, 10) || "");
  }, [client]);

  if (!client) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:justify-end">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <aside className="relative h-full w-full sm:w-[44vw] max-w-[620px] bg-white dark:bg-gray-800 shadow-2xl sm:border-l border-gray-200 dark:border-gray-700 overflow-y-auto flex flex-col">
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-gray-800/95 backdrop-blur border-b border-gray-100 dark:border-gray-700 px-5 py-4 flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">Manage</p>
            <h3 className="text-base font-bold text-gray-900 dark:text-white truncate">{client.client}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 flex-1">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Plan</label>
            <select value={plan} onChange={(e) => setPlan(e.target.value)}
              className="mt-1 w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-400/40">
              {PLAN_OPTIONS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Start date</label>
              <input type="date" value={start} onChange={(e) => setStart(e.target.value)}
                className="mt-1 w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-400/40" />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">End date</label>
              <input type="date" value={end} onChange={(e) => setEnd(e.target.value)}
                className="mt-1 w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-400/40" />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Status</span>
            <StatusPill status={client.status} />
          </div>
        </div>

        <div className="sticky bottom-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur border-t border-gray-100 dark:border-gray-700 px-5 py-4 flex gap-2">
          <button onClick={() => onSuspend?.(client)}
            className="flex-1 bg-white dark:bg-gray-800 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 font-semibold py-2.5 rounded-xl text-sm hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center justify-center gap-1.5">
            <Ban className="w-4 h-4" /> Suspend access
          </button>
          <button onClick={() => onSave?.({ ...client, plan, startDate: start, validUntil: end })}
            className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5">
            <Save className="w-4 h-4" /> Save validity
          </button>
        </div>
      </aside>
    </div>,
    document.body
  );
};

/* ---------- page ---------- */

const ClientSubscriptionsPage = () => {
  const dispatch = useDispatch();
  const { subscribers: apiSubscribers, loading, error } = useSelector((s) => s.subscriptions);

  const [clients, setClients] = useState(apiSubscribers?.length ? apiSubscribers : DUMMY_CLIENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("list");
  const [viewTarget, setViewTarget] = useState(null);
  const [page, setPage] = useState(1);
  const perPage = 15;

  useEffect(() => {
    if (apiSubscribers?.length) setClients(apiSubscribers);
  }, [apiSubscribers]);

  useEffect(() => { setPage(1); }, [searchQuery, statusFilter]);

  const filtered = useMemo(() => clients.filter((c) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || c.client?.toLowerCase().includes(q) || c.plan?.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" || c.status?.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  }), [clients, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const stats = useMemo(() => {
    const active = clients.filter((c) => c.status === "Active").length;
    const expiring = clients.filter((c) => c.status === "Expiring").length;
    const expired = clients.filter((c) => c.status === "Expired").length;
    return { total: clients.length, active, expiring, expired };
  }, [clients]);

  const handleSave = (updated) => {
    setClients((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setViewTarget(null);
  };
  const handleSuspend = (c) => {
    setClients((prev) => prev.map((x) => (x.id === c.id ? { ...x, status: "Suspended" } : x)));
    setViewTarget(null);
  };

  const statusOptions = ["all", "Active", "Expiring", "Expired"];

  return (
    <div className="w-full overflow-x-hidden space-y-5 pb-8 px-1 sm:px-0">

      {/* stat cards */}
      <div className="stats-grid grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        {[
          { label: "Total clients", value: stats.total, icon: Users, color: "#7c5cfc", bg: "bg-[#f4f0fd] dark:bg-purple-900/30", text: "text-[#7c5cfc] dark:text-purple-400" },
          { label: "Active", value: stats.active, icon: CheckCircle2, color: "#10b981", bg: "bg-[#eafaf1] dark:bg-green-900/30", text: "text-[#10b981] dark:text-green-400" },
          { label: "Expiring", value: stats.expiring, icon: Clock, color: "#f59e0b", bg: "bg-[#fff8e6] dark:bg-amber-900/30", text: "text-[#f59e0b] dark:text-amber-400" },
          { label: "Expired", value: stats.expired, icon: AlertCircle, color: "#ef4444", bg: "bg-[#fee2e2] dark:bg-red-900/30", text: "text-[#ef4444] dark:text-red-400" },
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

      {/* heading + view switcher */}
      <div className="flex justify-between items-center my-2 flex-wrap gap-3">
        <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent flex items-center gap-2">
          <Users className="text-[#10b981] w-5 h-5 md:w-6 md:h-6" /> Client Subscriptions
        </h2>
        <div className="flex items-center bg-gray-100 dark:bg-gray-800 p-1 rounded-full border border-gray-200 dark:border-gray-700">
          <button onClick={() => setViewMode("list")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 shadow-sm ${viewMode === "list" ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white" : "bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400"}`}>
            <List className="w-4 h-4" /> List
          </button>
          <button onClick={() => setViewMode("grid")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 shadow-sm ${viewMode === "grid" ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white" : "bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400"}`}>
            <LayoutGrid className="w-4 h-4" /> Grid
          </button>
        </div>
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
              {statusOptions.map((o) => <option key={o} value={o}>{o === "all" ? "All" : o}</option>)}
            </select>
            <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none"></i>
          </div>
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search client…" value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400/40" />
          </div>
        </div>
        <button onClick={() => setViewTarget({ id: "", client: "New Client", plan: PLAN_OPTIONS[0], startDate: "", validUntil: "", status: "Active" })}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg w-full sm:w-auto">
          <Plus className="w-4 h-4" /> Assign plan
        </button>
      </div>

      {/* content */}
      <div className="min-h-[400px]">
        {loading && clients.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
            <i className="fas fa-spinner fa-spin text-3xl text-[#10b981] mb-3"></i>
            <p className="text-gray-500 dark:text-gray-400 text-xs md:text-sm">Loading clients…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-50 dark:bg-gray-700 text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 md:w-10 md:h-10" />
            </div>
            <h3 className="text-sm md:text-base font-bold text-gray-800 dark:text-white mb-1">No clients found</h3>
            <p className="text-[10px] md:text-xs text-gray-400 mb-4">Try clearing filters or search terms.</p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {paginated.map((c) => (
              <div key={c.id} onClick={() => setViewTarget(c)}
                className="cursor-pointer bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 md:p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3 gap-2">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-[#f0f4ff] dark:bg-blue-900/30 text-[#3b82f6] dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">
                        {c.client?.charAt(0)?.toUpperCase() || "?"}
                      </div>
                      <div className="overflow-hidden">
                        <h3 className="font-bold text-gray-800 dark:text-gray-200 text-sm md:text-base leading-tight truncate">{c.client}</h3>
                        <p className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5 truncate">{c.plan}</p>
                      </div>
                    </div>
                    <StatusPill status={c.status} />
                  </div>
                  <div className="space-y-1.5 mb-3 text-[10px] md:text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1.5"><Calendar className="w-3 h-3 text-gray-400" /><span>Valid until {formatDate(c.validUntil)}</span></div>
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
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Client</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Plan</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Valid until</th>
                    <th className="px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                  {paginated.map((c) => (
                    <tr key={c.id} onClick={() => setViewTarget(c)} className="cursor-pointer hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                      <td className="px-3 md:px-4 py-2 md:py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#f0f4ff] dark:bg-blue-900/30 text-[#3b82f6] dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-xs">
                            {c.client?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                          <span className="font-bold text-gray-800 dark:text-gray-200 text-xs md:text-sm">{c.client}</span>
                        </div>
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">{c.plan}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 tabular-nums">{formatDate(c.validUntil)}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3"><StatusPill status={c.status} /></td>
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
        Client subscriptions show which plan each client is on and when it expires.
      </p>

      <ClientDrawer client={viewTarget} onClose={() => setViewTarget(null)} onSave={handleSave} onSuspend={handleSuspend} />
    </div>
  );
};

export default ClientSubscriptionsPage;