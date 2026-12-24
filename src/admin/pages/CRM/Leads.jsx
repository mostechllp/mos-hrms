// src/admin/pages/CRM/Leads.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Eye,
  Pencil,
  Trash2,
  UserCog,
  UserCheck,
  Briefcase,
  CalendarClock,
  X,
  Users,
  UserPlus,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import { showToast } from "../../../components/common/Toast";
import Pagination from "../../components/common/Paginations";
import ConfirmModal from "../../components/common/ConfirmModal";
import ConvertLeadModal from "../../components/crm/ConvertLeadModal";
import ExportModal from "../../../components/common/ExportModal";
import {
  fetchLeads,
  deleteLeadApi,
  convertLeadApi,
  fetchLeadStats,
  fetchLeadFormOptions,
  setCurrentPage,
  setFilters,
  resetFilters,
  fetchPendingFollowUps,
  exportLeadsPdf,
  exportLeadsExcel,
} from "../../store/slices/leadSlice";

// ---------- primitives (mirror Customers page) ----------
const Card = ({ children, className = "" }) => (
  <div
    className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-soft ${className}`}
  >
    {children}
  </div>
);

const IconAction = ({
  icon: Icon,
  label,
  onClick,
  tone = "default",
  disabled,
}) => {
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

// ---------- helpers ----------
const formatDate = (d) => {
  if (!d || d === "—") return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusBadge = (status) => {
  const map = {
    New: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    Contacted:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    Working: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
    Qualified:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    Unqualified:
      "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
    Converted:
      "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    Lost: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };
  return map[status] || map.New;
};

const priorityBadge = (priority) => {
  const map = {
    Low: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    Medium:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    High: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    Urgent: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
  };
  return (
    map[priority] ||
    "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
  );
};

// ── getters ──
const getLeadName = (l) => l?.lead_name || "—";
const getLeadCompany = (l) => l?.company_name || "—";
const getLeadType = (l) => l?.lead_type || "—";
const getLeadStatus = (l) => l?.lead_status || "New";
const getLeadSource = (l) => l?.lead_source || "—";
const getLeadPriority = (l) => l?.priority || "—";
const getLeadIndustry = (l) => l?.industry || "—";
const getLeadDesignation = (l) => l?.designation || "—";
const getLeadEmail = (l) => l?.email || "—";
const getLeadPhone = (l) => l?.primary_phone || "—";
const getLeadAltPhone = (l) => l?.alternate_phone || "—";

const getLeadAssigned = (l) => {
  const sp = l?.assigned_salesperson;
  if (sp) {
    const full = `${sp.first_name || ""} ${sp.last_name || ""}`.trim();
    if (full) return full;
  }
  return l?.assigned_salesperson_name || "—";
};

const getLeadSalesTeam = (l) => l?.sales_team || "—";

const getLeadProducts = (l) =>
  Array.isArray(l?.interested_products) && l.interested_products.length > 0
    ? l.interested_products
    : [];

const getLeadExpectedValue = (l) => {
  if (l?.expected_value === null || l?.expected_value === undefined) return "—";
  const n = Number(l.expected_value);
  if (isNaN(n)) return "—";
  return `₹${n.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

const getLeadExpectedClosing = (l) => l?.expected_closing_date || "—";

const getLeadNextFollowUp = (l) => l?.next_follow_up_at || "—";
const getLeadFollowUpType = (l) => l?.follow_up_type || "—";
const getLeadCreatedAt = (l) => l?.created_at || "";
const priorityDot = (priority) => {
  switch (priority) {
    case "Low":
      return "bg-green-500";
    case "Medium":
      return "bg-amber-500";
    case "High":
      return "bg-red-500";
    case "Urgent":
      return "bg-rose-500";
    default:
      return "bg-gray-300 dark:bg-gray-600";
  }
};

// ---------- component ----------
const Leads = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    leads = [],
    loading,
    totalCount,
    currentPage,
    perPage,
    filters,
    stats,
    submitting,
    convertingId,
    options,
    exporting,
  } = useSelector((state) => state.leads);

  const { pendingFollowUpsTotal } = useSelector((s) => s.leads);

  useEffect(() => {
    dispatch(fetchPendingFollowUps({ perPage: 15 }));
  }, [dispatch]);

  const [searchInput, setSearchInput] = useState(filters.search || "");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const [convertOpen, setConvertOpen] = useState(false);
  const [pendingConvert, setPendingConvert] = useState(null);

  const [exportOpen, setExportOpen] = useState(false);

  // ── initial load ──
  useEffect(() => {
    dispatch(fetchLeadFormOptions());
    dispatch(fetchLeadStats());
  }, [dispatch]);

  // ── fetch list on filter/page change ──
  useEffect(() => {
    dispatch(
      fetchLeads({
        page: currentPage,
        perPage,
        search: filters.search,
        lead_status: filters.lead_status,
        priority: filters.priority,
        lead_source: filters.lead_source,
        lead_type: filters.lead_type,
        assigned_salesperson_id: filters.assigned_salesperson_id,
        sales_team: filters.sales_team,
        industry: filters.industry,
        date_from: filters.date_from,
        date_to: filters.date_to,
        sort_by: filters.sort_by,
        sort_order: filters.sort_order,
      }),
    );
  }, [dispatch, currentPage, perPage, filters]);

  // ── debounced search ──
  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== filters.search) {
        dispatch(setFilters({ search: searchInput }));
      }
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));

  const activeFilterCount = useMemo(
    () =>
      [
        "lead_status",
        "priority",
        "lead_source",
        "lead_type",
        "assigned_salesperson_id",
        "sales_team",
        "industry",
        "date_from",
        "date_to",
      ].filter((k) => filters[k]).length,
    [filters],
  );

  // ── handlers ──
  const handleDeleteClick = (l) => {
    setPendingDelete(l);
    setConfirmOpen(true);
  };

  const handleExport = async (format) => {
    const exportFilters = {
      search: filters.search,
      lead_status: filters.lead_status,
      priority: filters.priority,
      lead_source: filters.lead_source,
      lead_type: filters.lead_type,
      assigned_salesperson_id: filters.assigned_salesperson_id,
      sales_team: filters.sales_team,
      industry: filters.industry,
      date_from: filters.date_from,
      date_to: filters.date_to,
      sort_by: filters.sort_by,
      sort_order: filters.sort_order,
    };

    if (format === "pdf") {
      await dispatch(exportLeadsPdf({ filters: exportFilters })).unwrap();
    } else {
      const serverFormat = format === "csv" ? "csv" : "xlsx";
      await dispatch(
        exportLeadsExcel({ format: serverFormat, filters: exportFilters }),
      ).unwrap();
    }

    showToast("Export downloaded successfully", "success");
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await dispatch(deleteLeadApi(pendingDelete.id)).unwrap();
      showToast(`Lead ${getLeadName(pendingDelete)} deleted`, "success");
      setConfirmOpen(false);
      setPendingDelete(null);
      dispatch(fetchLeadStats());
    } catch (err) {
      showToast(err || "Failed to delete lead", "error");
    }
  };

  const handleConvertClick = (l) => {
    setPendingConvert(l);
    setConvertOpen(true);
  };

  const handleConvertSubmit = async ({ converted_value, conversion_note }) => {
    if (!pendingConvert) return;
    try {
      await dispatch(
        convertLeadApi({
          id: pendingConvert.id,
          converted_value,
          conversion_note,
        }),
      ).unwrap();
      showToast(`${getLeadName(pendingConvert)} converted`, "success");
      setConvertOpen(false);
      setPendingConvert(null);
      dispatch(fetchLeadStats());
    } catch (err) {
      showToast(err || "Failed to convert lead", "error");
    }
  };

  const clearFilters = () => {
    setSearchInput("");
    dispatch(resetFilters());
  };

  const updateFilter = (key, value) => dispatch(setFilters({ [key]: value }));

  return (
    <div className="w-full overflow-x-hidden px-2 md:px-4">
      {/* ---- Stats ---- */}
      <div className="stats-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 mb-6">
        <MiniStat
          label="Total Leads"
          value={stats.total_leads}
          icon={Users}
          color="blue"
        />
        <MiniStat
          label="New"
          value={stats.new_leads}
          icon={UserPlus}
          color="indigo"
        />
        <MiniStat
          label="Qualified"
          value={stats.qualified_leads}
          icon={CheckCircle2}
          color="green"
        />
        <MiniStat
          label="Unqualified"
          value={stats.leads_by_status?.Unqualified || 0}
          icon={XCircle}
          color="gray"
        />
        <MiniStat
          label="Converted"
          value={stats.converted_leads}
          icon={UserCheck}
          color="purple"
        />
        <MiniStat
          label="Follow-ups Due"
          value={pendingFollowUpsTotal}
          icon={Clock}
          color="amber"
        />
      </div>

      {/* ---- Header ---- */}
      <div className="flex flex-wrap justify-between items-center mb-4 md:mb-6 gap-3">
        <div>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            Leads
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {totalCount === 0
              ? "No leads yet"
              : `${totalCount} ${totalCount === 1 ? "lead" : "leads"} in your pipeline`}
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
            onClick={() => navigate("/admin/crm/leads/new")}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all"
          >
            <Plus size={14} /> Add Lead
          </button>
        </div>
      </div>

      {/* ---- Table card ---- */}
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
              placeholder="Search by name, company, email, phone, or ID…"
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
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <FilterSelect
                label="Status"
                value={filters.lead_status}
                onChange={(v) => updateFilter("lead_status", v)}
                options={options.lead_statuses || []}
              />
              <FilterSelect
                label="Source"
                value={filters.lead_source}
                onChange={(v) => updateFilter("lead_source", v)}
                options={options.lead_sources || []}
              />
              <FilterSelect
                label="Type"
                value={filters.lead_type}
                onChange={(v) => updateFilter("lead_type", v)}
                options={options.lead_types || []}
              />
              <FilterSelect
                label="Priority"
                value={filters.priority}
                onChange={(v) => updateFilter("priority", v)}
                options={options.priorities || []}
              />
              <FilterSelect
                label="Industry"
                value={filters.industry}
                onChange={(v) => updateFilter("industry", v)}
                options={options.industries || []}
              />
              <FilterSelect
                label="Sales Team"
                value={filters.sales_team}
                onChange={(v) => updateFilter("sales_team", v)}
                options={options.sales_teams || []}
              />
              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                  From
                </label>
                <input
                  type="date"
                  value={filters.date_from}
                  onChange={(e) => updateFilter("date_from", e.target.value)}
                  className="w-full px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                  To
                </label>
                <input
                  type="date"
                  value={filters.date_to}
                  onChange={(e) => updateFilter("date_to", e.target.value)}
                  className="w-full px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400"
                />
              </div>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                {[
                  { label: "Lead ID", cls: "w-[90px]" },
                  { label: "Name", cls: "w-[20%]" },
                  { label: "Contact", cls: "w-[16%]" },
                  { label: "Source", cls: "w-[10%]" },
                  { label: "Status", cls: "w-[11%]" },
                  { label: "Assigned To", cls: "w-[14%]" },
                  { label: "Created", cls: "w-[100px]" },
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
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-gray-500 dark:text-gray-400"
                  >
                    Loading leads…
                  </td>
                </tr>
              ) : leads.length > 0 ? (
                leads.map((l) => (
                  <tr
                    key={l.id}
                    onClick={() => navigate(`/admin/crm/leads/${l.id}`)}
                    className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer group"
                  >
                    {/* LEAD ID */}
                    <td className="px-3 md:px-4 py-2 md:py-3 text-[11px] font-mono text-gray-500 dark:text-gray-400 truncate">
                      {l.lead_id || l.id}
                    </td>

                    {/* NAME + COMPANY */}
                    <td className="px-3 md:px-4 py-2 md:py-3 min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${priorityDot(
                            getLeadPriority(l),
                          )}`}
                          title={`Priority: ${getLeadPriority(l)}`}
                        />
                        <div className="min-w-0">
                          <div
                            className="text-xs md:text-sm font-semibold text-gray-800 dark:text-gray-200 truncate"
                            title={getLeadName(l)}
                          >
                            {getLeadName(l)}
                          </div>
                          <div
                            className="text-[11px] text-gray-400 dark:text-gray-500 truncate"
                            title={getLeadCompany(l)}
                          >
                            {getLeadCompany(l)}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* CONTACT */}
                    <td className="px-3 md:px-4 py-2 md:py-3 min-w-0">
                      <div
                        className="text-xs md:text-sm text-gray-700 dark:text-gray-300 truncate"
                        title={getLeadPhone(l)}
                      >
                        {getLeadPhone(l)}
                      </div>
                      <div
                        className="text-[11px] text-gray-400 dark:text-gray-500 truncate"
                        title={getLeadEmail(l)}
                      >
                        {getLeadEmail(l)}
                      </div>
                    </td>

                    {/* SOURCE */}
                    <td
                      className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 truncate"
                      title={getLeadSource(l)}
                    >
                      {getLeadSource(l)}
                    </td>

                    {/* STATUS */}
                    <td className="px-3 md:px-4 py-2 md:py-3">
                      <span
                        className={`inline-flex items-center max-w-full truncate px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusBadge(
                          getLeadStatus(l),
                        )}`}
                        title={getLeadStatus(l)}
                      >
                        {getLeadStatus(l)}
                      </span>
                    </td>

                    {/* ASSIGNED TO + TEAM */}
                    <td className="px-3 md:px-4 py-2 md:py-3 min-w-0">
                      <div
                        className="text-xs md:text-sm text-gray-700 dark:text-gray-300 truncate"
                        title={getLeadAssigned(l)}
                      >
                        {getLeadAssigned(l)}
                      </div>
                      <div
                        className="text-[11px] text-gray-400 dark:text-gray-500 truncate"
                        title={getLeadSalesTeam(l)}
                      >
                        {getLeadSalesTeam(l)}
                      </div>
                    </td>

                    {/* CREATED */}
                    <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                      {formatDate(getLeadCreatedAt(l))}
                    </td>

                    {/* ACTIONS */}
                    <td
                      className="px-3 md:px-4 py-2 md:py-3 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-1">
                        <IconAction
                          icon={Eye}
                          label="View"
                          tone="primary"
                          onClick={() => navigate(`/admin/crm/leads/${l.id}`)}
                        />
                        <IconAction
                          icon={Pencil}
                          label="Edit"
                          tone="warning"
                          onClick={() =>
                            navigate(`/admin/crm/leads/${l.id}/edit`)
                          }
                        />
                        <IconAction
                          icon={UserCheck}
                          label="Convert"
                          tone="success"
                          onClick={() => handleConvertClick(l)}
                          disabled={
                            getLeadStatus(l) === "Converted" ||
                            convertingId === l.id
                          }
                        />
                        <IconAction
                          icon={Trash2}
                          label="Delete"
                          tone="danger"
                          onClick={() => handleDeleteClick(l)}
                          disabled={submitting}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-gray-500 dark:text-gray-400"
                  >
                    No leads found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {totalCount > 0 && (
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
        onClose={() => {
          setConfirmOpen(false);
          setPendingDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Lead"
        message={`Are you sure you want to delete "${getLeadName(pendingDelete)}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        loading={submitting}
      />

      <ConvertLeadModal
        isOpen={convertOpen}
        onClose={() => {
          setConvertOpen(false);
          setPendingConvert(null);
        }}
        lead={pendingConvert}
        onSubmit={handleConvertSubmit}
      />
      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        onExport={handleExport}
        title="Export Leads"
        subtitle="Download the current filtered list"
        totalRecords={totalCount}
        formats={["csv", "xlsx", "pdf"]}
        defaultFormat="xlsx"
      />
    </div>
  );
};

// ---- building blocks (mirror Customers page) ----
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
      <div className={`text-xl md:text-2xl font-bold ${fg} tabular-nums`}>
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
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  </div>
);

export default Leads;
