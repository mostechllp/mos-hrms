// src/admin/pages/crm/Opportunities.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Plus, Search, Filter, Download, Eye, Pencil, Trash2,
  Briefcase, IndianRupee, CalendarClock, X, List, KanbanSquare,
  Target, CheckCircle2, XCircle,
  DollarSign,
} from "lucide-react";
import { showToast } from "../../../components/common/Toast";
import Pagination from "../../components/common/Paginations";
import ConfirmModal from "../../components/common/ConfirmModal";
import ExportModal from "../../../components/common/ExportModal";
import {
  fetchOpportunities, fetchOpportunityFormOptions, fetchOpportunityStats,
  fetchOpportunityPipeline, deleteOpportunityApi, exportOpportunities,
  fromOpportunityApi, setCurrentPage, setFilters, resetFilters,
} from "../../store/slices/opportunitySlice";

// ---------- primitives (mirror Leads / CRM Customers) ----------
const Card = ({ children, className = "" }) => (
  <div
    className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-soft ${className}`}
  >
    {children}
  </div>
);

const IconAction = ({ icon: Icon, label, onClick, tone = "default", disabled }) => {
  const tones = {
    default:
      "text-gray-400 hover:text-gray-900 hover:bg-gray-100 dark:hover:text-gray-100 dark:hover:bg-gray-700",
    danger:
      "text-red-500 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/30",
    primary:
      "text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-900/30",
    warning:
      "text-orange-500 hover:text-orange-700 hover:bg-orange-50 dark:text-orange-400 dark:hover:text-orange-300 dark:hover:bg-orange-900/30",
    success:
      "text-green-500 hover:text-green-700 hover:bg-green-50 dark:text-green-400 dark:hover:text-green-300 dark:hover:bg-green-900/30",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`p-2 rounded-full transition-all duration-200 ${tones[tone]} disabled:opacity-30 disabled:cursor-not-allowed`}
    >
      <Icon size={15} />
    </button>
  );
};

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------
const formatDate = (d) => {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
  });
};

const formatCurrency = (n, currency = "AED") => {
  const symbol =
    currency === "INR" ? "₹" : currency === "USD" ? "$" :
    currency === "AED" ? "AED " : currency === "EUR" ? "€" :
    currency === "GBP" ? "£" : currency === "SGD" ? "S$" : "";
  return `${symbol}${Number(n || 0).toLocaleString()}`;
};

const Badge = ({ badge, fallbackLabel, fallbackClass }) => {
  if (badge) {
    return (
      <span
        className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap"
        style={{
          backgroundColor: badge.bg,
          color: badge.color,
        }}
      >
        {badge.name}
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${fallbackClass}`}
    >
      {fallbackLabel}
    </span>
  );
};

const stageColorHex = (stage) => {
  const map = {
    New: "#3b82f6", Qualified: "#6366f1", "Proposal Sent": "#8b5cf6",
    Negotiation: "#f59e0b", Won: "#10b981", Lost: "#ef4444",
  };
  return map[stage] || "#6b7280";
};

// ------------------------------------------------------------
// Component
// ------------------------------------------------------------
const Opportunities = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    opportunities = [], loading, totalCount, currentPage, perPage,
    filters, options, stats, pipeline = [], pipelineLoading,
    submitting,
  } = useSelector((s) => s.opportunities);

  const [searchInput, setSearchInput] = useState(filters.search || "");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [view, setView] = useState("table");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => { dispatch(fetchOpportunityFormOptions()); }, [dispatch]);
  useEffect(() => { dispatch(fetchOpportunityStats()); }, [dispatch]);

  useEffect(() => {
    dispatch(fetchOpportunities({
      page: currentPage, perPage,
      search: filters.search, stage: filters.stage,
      customer_id: filters.customer_id, assigned_to: filters.assigned_to,
      product: filters.product, priority: filters.priority,
      sort_by: filters.sort_by, sort_order: filters.sort_order,
    }));
  }, [dispatch, currentPage, perPage, filters]);

  useEffect(() => {
    if (view !== "pipeline") return;
    dispatch(fetchOpportunityPipeline({
      search: filters.search, stage: filters.stage,
      customer_id: filters.customer_id, assigned_to: filters.assigned_to,
      product: filters.product, priority: filters.priority,
    }));
  }, [dispatch, view, filters]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== filters.search) dispatch(setFilters({ search: searchInput }));
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]); // eslint-disable-line

  const refetchList = () => dispatch(fetchOpportunities({
    page: currentPage, perPage,
    search: filters.search, stage: filters.stage,
    customer_id: filters.customer_id, assigned_to: filters.assigned_to,
    product: filters.product, priority: filters.priority,
    sort_by: filters.sort_by, sort_order: filters.sort_order,
  }));

  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));
  const activeFilterCount = useMemo(
    () => ["stage", "customer_id", "assigned_to", "product", "priority"]
      .filter((k) => filters[k]).length,
    [filters],
  );

  const normalized = useMemo(
    () => (opportunities || []).map((o) => fromOpportunityApi(o)),
    [opportunities],
  );

  const summary = useMemo(() => {
    if (stats) {
      return {
        total: stats.total ?? totalCount,
        open: stats.open ?? 0,
        pipelineValue: Number(stats.pipeline_value ?? stats.total_value ?? 0),
        won: stats.won ?? 0,
        lost: stats.lost ?? 0,
        closingThisMonth: stats.closing_this_month ?? 0,
      };
    }
    return {
      total: totalCount,
      open: 0,
      pipelineValue: 0,
      won: 0,
      lost: 0,
      closingThisMonth: 0,
    };
  }, [stats, totalCount]);

  const handleDeleteClick = (o) => { setPendingDelete(o); setConfirmOpen(true); };
  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await dispatch(deleteOpportunityApi(pendingDelete.id)).unwrap();
      showToast(`Opportunity "${pendingDelete.name}" deleted`, "success");
      setConfirmOpen(false); setPendingDelete(null);
      await refetchList();
    } catch (err) {
      showToast(err || "Failed to delete opportunity", "error");
    }
  };

  const clearFilters = () => {
    setSearchInput("");
    dispatch(resetFilters());
  };

  const updateFilter = (key, value) => dispatch(setFilters({ [key]: value }));

  const customerOptions = useMemo(
    () =>
      (options.customers || []).map((c) =>
        typeof c === "string"
          ? { value: c, label: c }
          : { value: String(c.id), label: c.company_name || c.name || `#${c.id}` },
      ),
    [options.customers],
  );

  const assignedOptions = useMemo(
    () =>
      (options.salespersons || options.sales_people || []).map((s) =>
        typeof s === "string"
          ? { value: s, label: s }
          : { value: String(s.id), label: s.name || s.full_name || `#${s.id}` },
      ),
    [options.salespersons, options.sales_people],
  );

  const productOptions = useMemo(
    () =>
      (options.products || options.products_services || []).map((p) =>
        typeof p === "string"
          ? { value: p, label: p }
          : { value: String(p.id ?? p.name), label: p.name || p.product_name || String(p) },
      ),
    [options.products, options.products_services],
  );

  const stageOptions = useMemo(
    () =>
      (options.stages || []).map((s) =>
        typeof s === "string" ? s : s.name || s.stage || s.value,
      ),
    [options.stages],
  );

  const priorityOptions = useMemo(
    () => options.priorities || ["Low", "Medium", "High"],
    [options.priorities],
  );

  const handleExport = async (format) => {
    try {
      await dispatch(exportOpportunities({
        format,
        filters: {
          search: filters.search, stage: filters.stage,
          customer_id: filters.customer_id, assigned_to: filters.assigned_to,
          product: filters.product, priority: filters.priority,
        },
      })).unwrap();
      showToast("Export downloaded successfully", "success");
    } catch (err) {
      showToast(err || "Failed to export opportunities", "error");
    }
  };

  const pipelineGroups = useMemo(() => {
    if (!Array.isArray(pipeline)) return [];
    return pipeline.map((col) => {
      const items = col.opportunities || col.items || [];
      return {
        key: col.stage || col.key || col.name,
        label: col.stage || col.label || col.name || col.key,
        items: items.map((o) => fromOpportunityApi(o)),
        total: Number(col.total_value ?? col.total ?? 0),
        badge: col.badge || col.stage_badge || null,
      };
    });
  }, [pipeline]);

  return (
    <div className="w-full overflow-x-hidden px-2 md:px-4">
      {/* ---- Stats ---- */}
      <div className="stats-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 mb-6">
        <MiniStat label="Total" value={summary.total} icon={Briefcase} color="blue" />
        <MiniStat label="Open" value={summary.open} icon={Target} color="indigo" />
        <MiniStat label="Pipeline Value" value={formatCurrency(summary.pipelineValue)} icon={DollarSign} color="purple" />
        <MiniStat label="Won" value={summary.won} icon={CheckCircle2} color="green" />
        <MiniStat label="Lost" value={summary.lost} icon={XCircle} color="red" />
        <MiniStat label="Closing This Month" value={summary.closingThisMonth} icon={CalendarClock} color="amber" />
      </div>

      {/* ---- Header ---- */}
      <div className="flex flex-wrap justify-between items-center mb-4 md:mb-6 gap-3">
        <div>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            Opportunities
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {totalCount === 0
              ? "No opportunities yet"
              : `${totalCount} ${totalCount === 1 ? "opportunity" : "opportunities"} in your pipeline`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setExportOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            <Download size={14} /> Export
          </button>
          <button
            onClick={() => navigate("/admin/crm/opportunities/new")}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all"
          >
            <Plus size={14} /> Add Opportunity
          </button>
        </div>
      </div>

      {/* ---- Table / Pipeline card ---- */}
      <Card className="overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 px-4 sm:px-5 py-3 border-b border-gray-200 dark:border-gray-700">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, customer, ID, or product…"
              className="w-full pl-9 pr-3 py-1.5 text-xs md:text-sm bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 rounded-full text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition"
            />
          </div>

          <div className="h-5 w-px bg-gray-200 dark:bg-gray-700 hidden sm:block" />

          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-medium rounded-full transition-colors ${
              activeFilterCount > 0
                ? "bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400"
                : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50"
            }`}
          >
            <Filter size={14} />
            Filters
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="inline-flex items-center rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
            <button
              onClick={() => setView("table")}
              className={`px-2.5 py-1.5 text-xs md:text-sm flex items-center gap-1.5 transition-colors ${
                view === "table"
                  ? "bg-green-500 text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
              title="Table view"
            >
              <List size={14} />
            </button>
            <button
              onClick={() => setView("pipeline")}
              className={`px-2.5 py-1.5 text-xs md:text-sm flex items-center gap-1.5 transition-colors ${
                view === "pipeline"
                  ? "bg-green-500 text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
              title="Pipeline view"
            >
              <KanbanSquare size={14} />
            </button>
          </div>

          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="text-xs text-red-500 hover:text-red-600 hover:underline font-medium ml-auto"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Filters panel */}
        {filtersOpen && (
          <div className="px-4 sm:px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-700/20">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <FilterSelect label="Stage" value={filters.stage} onChange={(v) => updateFilter("stage", v)} options={stageOptions} />
              <FilterSelect label="Customer" value={filters.customer_id} onChange={(v) => updateFilter("customer_id", v)} options={customerOptions} />
              <FilterSelect label="Assigned" value={filters.assigned_to} onChange={(v) => updateFilter("assigned_to", v)} options={assignedOptions} />
              <FilterSelect label="Product" value={filters.product} onChange={(v) => updateFilter("product", v)} options={productOptions} />
              <FilterSelect label="Priority" value={filters.priority} onChange={(v) => updateFilter("priority", v)} options={priorityOptions} />
            </div>
          </div>
        )}

        {/* ---- TABLE VIEW ---- */}
        {view === "table" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                  {[
                    { label: "Opp ID", cls: "w-[100px]" },
                    { label: "Opportunity", cls: "w-[18%]" },
                    { label: "Customer", cls: "w-[15%]" },
                    { label: "Product", cls: "w-[13%]" },
                    { label: "Value", cls: "w-[110px]" },
                    { label: "Stage", cls: "w-[110px]" },
                    { label: "Prob.", cls: "w-[60px]" },
                    { label: "Expected Close", cls: "w-[110px]" },
                    { label: "Assigned", cls: "w-[12%]" },
                    { label: "Priority", cls: "w-[90px]" },
                  ].map((h) => (
                    <th
                      key={h.label}
                      className={`${h.cls} px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap`}
                    >
                      {h.label}
                    </th>
                  ))}
                  <th className="px-3 md:px-4 py-2 md:py-3 text-right text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                      Loading opportunities…
                    </td>
                  </tr>
                ) : normalized.length > 0 ? (
                  normalized.map((o) => (
                    <tr
                      key={o.id}
                      onClick={() => navigate(`/admin/crm/opportunities/${o.id}`)}
                      className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer group"
                    >
                      <td className="px-3 md:px-4 py-2 md:py-3 text-[11px] font-mono text-gray-500 dark:text-gray-400 truncate">
                        {o.opportunityId}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">
                        {o.name}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-700 dark:text-gray-300 truncate">
                        {o.customerName}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 truncate">
                        {o.productDisplay || "—"}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm font-semibold text-gray-800 dark:text-gray-200 whitespace-nowrap tabular-nums">
                        {o.formattedValue || formatCurrency(o.estimatedValue, o.currency)}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3">
                        <Badge
                          badge={o.stageBadge}
                          fallbackLabel={o.stage}
                          fallbackClass="bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                        />
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap tabular-nums">
                        {o.probability}%
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                        {o.formattedExpectedClose || formatDate(o.expectedClose)}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 truncate">
                        {o.assignedTo}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3">
                        <Badge
                          badge={o.priorityBadge}
                          fallbackLabel={o.priority}
                          fallbackClass="bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                        />
                      </td>
                      <td
                        className="px-3 md:px-4 py-2 md:py-3 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1">
                          <IconAction icon={Eye} label="View" tone="primary" onClick={() => navigate(`/admin/crm/opportunities/${o.id}`)} />
                          <IconAction icon={Pencil} label="Edit" tone="warning" onClick={() => navigate(`/admin/crm/opportunities/${o.id}/edit`)} />
                          <IconAction icon={Trash2} label="Delete" tone="danger" onClick={() => handleDeleteClick(o)} disabled={submitting} />
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={11} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                      No opportunities found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ---- PIPELINE VIEW ---- */}
        {view === "pipeline" && (
          <div className="overflow-x-auto p-4 sm:p-5">
            {pipelineLoading ? (
              <div className="text-center py-12 text-xs text-gray-400 dark:text-gray-500">
                Loading pipeline…
              </div>
            ) : pipelineGroups.length === 0 ? (
              <div className="text-center py-12 text-xs text-gray-400 dark:text-gray-500">
                No pipeline data available
              </div>
            ) : (
              <div className="flex gap-4 min-w-max">
                {pipelineGroups.map((col) => (
                  <div
                    key={col.key}
                    className="w-72 flex-shrink-0 bg-gray-50 dark:bg-gray-900/40 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col"
                  >
                    <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{
                              backgroundColor:
                                col.badge?.color || stageColorHex(col.key),
                            }}
                          />
                          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">
                            {col.label}
                          </h3>
                        </div>
                        <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-gray-700 rounded-full px-2 py-0.5 tabular-nums">
                          {col.items.length}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">
                        {formatCurrency(col.total)}
                      </p>
                    </div>
                    <div className="p-3 space-y-2 flex-1 max-h-[600px] overflow-y-auto">
                      {col.items.length > 0 ? col.items.map((o) => (
                        <div
                          key={o.id}
                          onClick={() => navigate(`/admin/crm/opportunities/${o.id}`)}
                          className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 cursor-pointer hover:shadow-soft hover:-translate-y-0.5 transition-all"
                        >
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <p className="text-xs font-bold text-gray-800 dark:text-gray-200 leading-tight">
                              {o.customerName}
                            </p>
                            <Badge
                              badge={o.priorityBadge}
                              fallbackLabel={o.priority}
                              fallbackClass="bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                            />
                          </div>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 mb-2 truncate">
                            {o.productDisplay || "—"} · {o.formattedValue || formatCurrency(o.estimatedValue, o.currency)}
                          </p>
                          <div className="flex items-center justify-between text-[10px] text-gray-500 dark:text-gray-400">
                            <span>Assigned: {o.assignedTo}</span>
                            <span className="tabular-nums">{o.probability}%</span>
                          </div>
                        </div>
                      )) : (
                        <div className="text-center py-6 text-[11px] text-gray-400 dark:text-gray-500">
                          No opportunities
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Pagination */}
      {view === "table" && totalCount > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(p) => dispatch(setCurrentPage(p))}
          totalItems={totalCount}
          itemsPerPage={perPage}
        />
      )}

      <ConfirmModal
        isOpen={confirmOpen}
        onClose={() => { setConfirmOpen(false); setPendingDelete(null); }}
        onConfirm={handleConfirmDelete}
        title="Delete Opportunity"
        message={`Are you sure you want to delete "${pendingDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        loading={submitting}
      />

      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        onExport={handleExport}
        title="Export Opportunities"
        subtitle="Download the current filtered list"
        totalRecords={totalCount}
        formats={["csv", "xlsx", "pdf"]}
        defaultFormat="xlsx"
      />
    </div>
  );
};

// ---- building blocks (mirror Leads / CRM Customers) ----
const MiniStat = ({ label, value, icon: Icon, color }) => {
  const bg =
    {
      green: "bg-green-100 dark:bg-green-900/30",
      blue: "bg-blue-100 dark:bg-blue-900/30",
      amber: "bg-amber-100 dark:bg-amber-900/30",
      red: "bg-red-100 dark:bg-red-900/30",
      violet: "bg-violet-100 dark:bg-violet-900/30",
      indigo: "bg-indigo-100 dark:bg-indigo-900/30",
      purple: "bg-purple-100 dark:bg-purple-900/30",
      gray: "bg-gray-100 dark:bg-gray-700",
    }[color] || "bg-gray-100 dark:bg-gray-700";

  const fg =
    {
      green: "text-green-600 dark:text-green-400",
      blue: "text-blue-600 dark:text-blue-400",
      amber: "text-amber-600 dark:text-amber-400",
      red: "text-red-600 dark:text-red-400",
      violet: "text-violet-600 dark:text-violet-400",
      indigo: "text-indigo-600 dark:text-indigo-400",
      purple: "text-purple-600 dark:text-purple-400",
      gray: "text-gray-600 dark:text-gray-400",
    }[color] || "text-gray-600 dark:text-gray-400";

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-200 dark:border-gray-700 transition-all hover:-translate-y-0.5 hover:shadow-soft">
      <div className="flex justify-between items-start mb-1 md:mb-2">
        <div
          className={`w-8 h-8 md:w-10 md:h-10 ${bg} rounded-xl flex items-center justify-center`}
        >
          <Icon className={`w-4 h-4 md:w-5 md:h-5 ${fg}`} />
        </div>
      </div>
      <div
        className={`${typeof value === "string" && value.length > 8 ? "text-base md:text-lg" : "text-xl md:text-2xl"} font-bold ${fg} tabular-nums truncate`}
      >
        {value ?? 0}
      </div>
      <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium">
        {label}
      </div>
    </div>
  );
};

const FilterSelect = ({ label, value, onChange, options }) => (
  <div>
    <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
      {label}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 cursor-pointer"
    >
      <option value="">All</option>
      {options.map((o) =>
        typeof o === "string" ? (
          <option key={o} value={o}>{o}</option>
        ) : (
          <option key={o.value} value={o.value}>{o.label}</option>
        ),
      )}
    </select>
  </div>
);

export default Opportunities;