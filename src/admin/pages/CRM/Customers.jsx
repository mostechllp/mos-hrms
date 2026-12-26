// src/admin/pages/CRM/Customers.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Plus, Search, Filter, Download, Eye, Pencil, Trash2,
  X, Users, UserCheck, UserX, UserPlus2, Briefcase as BriefcaseIcon,
  Clock, LayoutGrid, List,
} from "lucide-react";
import { showToast } from "../../../components/common/Toast";
import Pagination from "../../components/common/Paginations";
import ConfirmModal from "../../components/common/ConfirmModal";
import ExportModal from "../../../components/common/ExportModal";
import {
  fetchCustomers,
  fetchCustomerStats,
  fetchCustomerFormOptions,
  deleteCustomerApi,
  exportCustomersExcel,
  exportCustomersPdf,
  setCurrentPage,
  setFilters,
  resetFilters,
} from "../../store/slices/customerSlice";

// ---------- primitives (mirror Leads / Accounts Customers) ----------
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

// ---------- helpers ----------
const formatDate = (d) => {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
  });
};

const statusBadge = (status) => {
  const map = {
    Active: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    Inactive: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
    Blacklisted: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };
  return map[status] || map.Active;
};

const getCompany = (c) => c?.company_name || "—";
const getContactName = (c) => c?.contact_person_name || "—";
const getContactEmail = (c) => c?.contact_email || "—";
const getContactPhone = (c) => c?.contact_phone || "—";
const getIndustry = (c) => c?.industry || "—";
const getStatus = (c) => c?.customer_status || "Active";
const getCustomerSince = (c) => c?.customer_since || "";
const getCustomerId = (c) => c?.customer_id || c?.id || "—";
const getCity = (c) => c?.city || "—";
const getType = (c) => c?.customer_type || "Company";

const getAccountManager = (c) => {
  const am = c?.account_manager;
  if (am) {
    const full = `${am.first_name || ""} ${am.last_name || ""}`.trim();
    if (full) return full;
    if (am.name) return am.name;
  }
  return c?.account_manager_name || "—";
};

const Customers = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    customers = [],
    loading,
    totalCount,
    currentPage,
    perPage,
    filters,
    stats,
    submitting,
    options,
    exporting,
  } = useSelector((state) => state.customers);

  const [searchInput, setSearchInput] = useState(filters.search || "");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [view, setView] = useState("table");

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const [exportOpen, setExportOpen] = useState(false);

  // ── initial load ──
  useEffect(() => {
    dispatch(fetchCustomerFormOptions());
    dispatch(fetchCustomerStats());
  }, [dispatch]);

  // ── list fetch ──
  useEffect(() => {
    dispatch(
      fetchCustomers({
        page: currentPage,
        perPage,
        search: filters.search,
        customer_status: filters.customer_status,
        customer_type: filters.customer_type,
        customer_category: filters.customer_category,
        industry: filters.industry,
        account_manager_id: filters.account_manager_id,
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
        "customer_status", "customer_type", "customer_category",
        "industry", "account_manager_id",
      ].filter((k) => filters[k]).length,
    [filters],
  );

  const handleDeleteClick = (c) => {
    setPendingDelete(c);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await dispatch(deleteCustomerApi(pendingDelete.id)).unwrap();
      showToast(`Customer ${getCompany(pendingDelete)} deleted`, "success");
      setConfirmOpen(false);
      setPendingDelete(null);
      dispatch(fetchCustomerStats());
    } catch (err) {
      showToast(err || "Failed to delete customer", "error");
    }
  };

  const handleExport = async (format) => {
    const exportFilters = {
      search: filters.search,
      customer_status: filters.customer_status,
      customer_type: filters.customer_type,
      customer_category: filters.customer_category,
      industry: filters.industry,
      account_manager_id: filters.account_manager_id,
      sort_by: filters.sort_by,
      sort_order: filters.sort_order,
    };

    if (format === "pdf") {
      await dispatch(exportCustomersPdf({ filters: exportFilters })).unwrap();
    } else {
      const serverFormat = format === "csv" ? "csv" : "xlsx";
      await dispatch(
        exportCustomersExcel({ format: serverFormat, filters: exportFilters }),
      ).unwrap();
    }
    showToast("Export downloaded successfully", "success");
  };

  const clearFilters = () => {
    setSearchInput("");
    dispatch(resetFilters());
  };

  const updateFilter = (key, value) => dispatch(setFilters({ [key]: value }));

  const summary = useMemo(
    () => ({
      total: stats.total_customers,
      active: stats.active_customers,
      inactive: stats.inactive_customers,
      newThisMonth: stats.new_this_month,
      withOpenOpps: stats.with_open_opportunities,
      needsFollowUp: stats.needs_follow_up,
    }),
    [stats],
  );

  return (
    <div className="w-full overflow-x-hidden px-2 md:px-4">
      {/* ---- Stats ---- */}
      <div className="stats-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 mb-6">
        <MiniStat label="Total" value={summary.total} icon={Users} color="blue" />
        <MiniStat label="Active" value={summary.active} icon={UserCheck} color="green" />
        <MiniStat label="Inactive" value={summary.inactive} icon={UserX} color="gray" />
        <MiniStat label="New This Month" value={summary.newThisMonth} icon={UserPlus2} color="indigo" />
        <MiniStat label="With Open Deals" value={summary.withOpenOpps} icon={BriefcaseIcon} color="purple" />
        <MiniStat label="Needs Follow-up" value={summary.needsFollowUp} icon={Clock} color="amber" />
      </div>

      {/* ---- Header ---- */}
      <div className="flex flex-wrap justify-between items-center mb-4 md:mb-6 gap-3">
        <div>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            Customers
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {totalCount === 0
              ? "No customers yet"
              : `${totalCount} ${totalCount === 1 ? "customer" : "customers"} in your directory`}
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
            onClick={() => navigate("/admin/crm/customers/new")}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all"
          >
            <Plus size={14} /> Add Customer
          </button>
        </div>
      </div>

      {/* ---- Table / Grid card ---- */}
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
              placeholder="Search by company, contact, email, phone, or ID…"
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
              onClick={() => setView("grid")}
              className={`px-2.5 py-1.5 text-xs md:text-sm flex items-center gap-1.5 transition-colors ${
                view === "grid"
                  ? "bg-green-500 text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
              title="Grid view"
            >
              <LayoutGrid size={14} />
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
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <FilterSelect
                label="Status"
                value={filters.customer_status}
                onChange={(v) => updateFilter("customer_status", v)}
                options={options.customer_statuses || []}
              />
              <FilterSelect
                label="Type"
                value={filters.customer_type}
                onChange={(v) => updateFilter("customer_type", v)}
                options={options.customer_types || []}
              />
              <FilterSelect
                label="Category"
                value={filters.customer_category}
                onChange={(v) => updateFilter("customer_category", v)}
                options={options.customer_categories || []}
              />
              <FilterSelect
                label="Industry"
                value={filters.industry}
                onChange={(v) => updateFilter("industry", v)}
                options={options.industries || []}
              />
            </div>
          </div>
        )}

        {/* Table view */}
        {view === "table" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                  {[
                    { label: "Customer ID", cls: "w-[100px]" },
                    { label: "Company", cls: "w-[18%]" },
                    { label: "Primary Contact", cls: "w-[15%]" },
                    { label: "Email", cls: "w-[16%]" },
                    { label: "Phone", cls: "w-[120px]" },
                    { label: "Industry", cls: "w-[12%]" },
                    { label: "Account Manager", cls: "w-[13%]" },
                    { label: "Status", cls: "w-[100px]" },
                    { label: "Since", cls: "w-[100px]" },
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
                      colSpan={10}
                      className="px-4 py-8 text-center text-gray-500 dark:text-gray-400"
                    >
                      Loading customers…
                    </td>
                  </tr>
                ) : customers.length > 0 ? (
                  customers.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => navigate(`/admin/crm/customers/${c.id}`)}
                      className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer group"
                    >
                      <td className="px-3 md:px-4 py-2 md:py-3 text-[11px] font-mono text-gray-500 dark:text-gray-400 truncate">
                        {getCustomerId(c)}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">
                        {getCompany(c)}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-700 dark:text-gray-300 truncate">
                        {getContactName(c)}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 truncate">
                        {getContactEmail(c)}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                        {getContactPhone(c)}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 truncate">
                        {getIndustry(c)}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 truncate">
                        {getAccountManager(c)}
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${statusBadge(
                            getStatus(c),
                          )}`}
                        >
                          {getStatus(c)}
                        </span>
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                        {formatDate(getCustomerSince(c))}
                      </td>
                      <td
                        className="px-3 md:px-4 py-2 md:py-3 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1">
                          <IconAction
                            icon={Eye}
                            label="View"
                            tone="primary"
                            onClick={() => navigate(`/admin/crm/customers/${c.id}`)}
                          />
                          <IconAction
                            icon={Pencil}
                            label="Edit"
                            tone="warning"
                            onClick={() => navigate(`/admin/crm/customers/${c.id}/edit`)}
                          />
                          <IconAction
                            icon={Trash2}
                            label="Delete"
                            tone="danger"
                            onClick={() => handleDeleteClick(c)}
                            disabled={submitting}
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-4 py-8 text-center text-gray-500 dark:text-gray-400"
                    >
                      No customers found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Grid view */}
        {view === "grid" && (
          <div className="p-4 sm:p-5">
            {loading ? (
              <div className="py-10 text-center text-xs text-gray-400 dark:text-gray-500">
                Loading customers…
              </div>
            ) : customers.length === 0 ? (
              <div className="py-10 text-center text-xs text-gray-400 dark:text-gray-500">
                No customers found
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {customers.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => navigate(`/admin/crm/customers/${c.id}`)}
                    className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 hover:shadow-soft hover:-translate-y-0.5 transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white font-bold text-lg">
                        {getCompany(c).charAt(0)}
                      </div>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusBadge(
                          getStatus(c),
                        )}`}
                      >
                        {getStatus(c)}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-gray-800 dark:text-gray-100 truncate">
                      {getCompany(c)}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                      {getIndustry(c)} · {getCity(c)}
                    </p>
                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <Users size={12} /> {getContactName(c)}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <UserCheck size={12} /> {getAccountManager(c)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Pagination */}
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
        onClose={() => { setConfirmOpen(false); setPendingDelete(null); }}
        onConfirm={handleConfirmDelete}
        title="Delete Customer"
        message={`Are you sure you want to delete "${getCompany(pendingDelete)}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        loading={submitting}
      />

      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        onExport={handleExport}
        title="Export Customers"
        subtitle="Download the current filtered list"
        totalRecords={totalCount}
        formats={["csv", "xlsx", "pdf"]}
        defaultFormat="xlsx"
      />
    </div>
  );
};

// ---- building blocks (mirror Leads page) ----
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

export default Customers;