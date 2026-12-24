// src/admin/pages/CRM/Quotations.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Plus,
  Search,
  Filter,
  Download,
  Eye,
  Pencil,
  Trash2,
  FileDown,
  Send,
  Check,
  XCircle,
  Copy,
  FileText,
  FileEdit,
  Send as SendIcon,
  CheckCircle2,
  XOctagon,
  IndianRupee,
  Clock,
  DollarSign,
} from "lucide-react";
import { showToast } from "../../../components/common/Toast";
import Pagination from "../../components/common/Paginations";
import ConfirmModal from "../../components/common/ConfirmModal";
import SendQuotationModal from "../../components/crm/SendQuotationModal";
import {
  fetchQuotations,
  fetchQuotationFormOptions,
  deleteQuotationApi,
  updateQuotationStatusApi,
  sendQuotationEmailApi,
  downloadQuotationPdfApi,
  exportQuotations,
  fromQuotationApi,
  setCurrentPage,
  setFilters,
  resetFilters,
} from "../../store/slices/quotationSlice";
import ExportModal from "../../../components/common/ExportModal";

// ---------- primitives (mirror Leads / Opportunities) ----------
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
    indigo:
      "text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:text-indigo-300 dark:hover:bg-indigo-900/30",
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
  if (isNaN(date.getTime())) return d;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (n, currency = "AED") => {
  const symbol =
    currency === "INR"
      ? "₹"
      : currency === "USD"
        ? "$"
        : currency === "AED"
          ? "AED "
          : "";
  return `${symbol}${Number(n || 0).toLocaleString()}`;
};

const statusBadge = (status) => {
  const s = String(status || "").toLowerCase();
  const map = {
    draft: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
    sent: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    viewed:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
    accepted:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    expired:
      "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    cancelled: "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400",
  };
  return map[s] || map.draft;
};

const statusLabel = (status) => {
  const s = String(status || "").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const iconForStatus = (status) => {
  const s = String(status || "").toLowerCase();
  const map = {
    draft: FileEdit,
    sent: SendIcon,
    viewed: Eye,
    accepted: CheckCircle2,
    rejected: XOctagon,
    expired: Clock,
    cancelled: XCircle,
  };
  return map[s] || FileText;
};

const Quotations = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    quotations = [],
    loading,
    totalCount,
    currentPage,
    perPage,
    filters,
    options,
    submitting,
    exporting,
  } = useSelector((state) => state.quotations);

  const [searchInput, setSearchInput] = useState(filters.search || "");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const [sendOpen, setSendOpen] = useState(false);
  const [pendingSend, setPendingSend] = useState(null);

  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchQuotationFormOptions());
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      fetchQuotations({
        page: currentPage,
        perPage,
        search: filters.search,
        status: filters.status,
        customer_id: filters.customer_id,
      }),
    );
  }, [dispatch, currentPage, perPage, filters]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== filters.search) {
        dispatch(setFilters({ search: searchInput }));
      }
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const refetchList = () =>
    dispatch(
      fetchQuotations({
        page: currentPage,
        perPage,
        search: filters.search,
        status: filters.status,
        customer_id: filters.customer_id,
      }),
    );

  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));

  const activeFilterCount = useMemo(
    () => ["status", "customer_id"].filter((k) => filters[k]).length,
    [filters],
  );

  const normalized = useMemo(
    () => (quotations || []).map((q) => fromQuotationApi(q)),
    [quotations],
  );

  const summary = useMemo(() => {
    const by = (s) =>
      normalized.filter((q) => String(q.status).toLowerCase() === s).length;
    const totalValue = normalized.reduce(
      (sum, q) => sum + Number(q.grandTotal || 0),
      0,
    );
    return {
      total: totalCount || normalized.length,
      draft: by("draft"),
      sent: by("sent"),
      accepted: by("accepted"),
      rejected: by("rejected"),
      totalValue,
    };
  }, [normalized, totalCount]);

  const handleDeleteClick = (q) => {
    setPendingDelete(q);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await dispatch(deleteQuotationApi(pendingDelete.id)).unwrap();
      showToast(
        `Quotation ${pendingDelete.quotationNumber} deleted`,
        "success",
      );
      setConfirmOpen(false);
      setPendingDelete(null);
      await refetchList();
    } catch (err) {
      showToast(err || "Failed to delete quotation", "error");
    }
  };

  const handleSendClick = (q) => {
    setPendingSend(q);
    setSendOpen(true);
  };

  const handleSendConfirm = async ({ id, to, cc, subject, message, attach_pdf }) => {
    if (!pendingSend) return;
    try {
      await dispatch(
        sendQuotationEmailApi({
          id: pendingSend.id,
          to,
          cc,
          subject,
          message,
          attach_pdf,
        }),
      ).unwrap();

      await dispatch(
        updateQuotationStatusApi({ id: pendingSend.id, status: "sent" }),
      ).unwrap();

      showToast(
        `Quotation ${pendingSend.quotationNumber} sent${to ? ` to ${to}` : ""}`,
        "success",
      );
      setSendOpen(false);
      setPendingSend(null);
      await refetchList();
    } catch (err) {
      showToast(err || "Failed to send quotation", "error");
    }
  };

  const handleMarkStatus = async (q, status) => {
    try {
      await dispatch(updateQuotationStatusApi({ id: q.id, status })).unwrap();
      showToast(`${q.quotationNumber} marked as ${status}`, "success");
      await refetchList();
    } catch (err) {
      showToast(err || "Failed to update status", "error");
    }
  };

  const handleDuplicate = (q) => {
    navigate(`/admin/crm/quotations/new?duplicate=${q.id}`);
  };

  const handleDownloadPdf = async (q) => {
    try {
      await dispatch(
        downloadQuotationPdfApi({ id: q.id, quotationNumber: q.quotationNumber }),
      ).unwrap();
      showToast("PDF downloaded", "success");
    } catch (err) {
      showToast(err || "Failed to download PDF", "error");
    }
  };

  const handleExport = async (format) => {
    const exportFilters = {
      status: filters.status,
      customer_id: filters.customer_id,
      search: filters.search,
    };
    try {
      const serverFormat =
        format === "pdf" ? "pdf" : format === "csv" ? "csv" : "xlsx";
      await dispatch(
        exportQuotations({ format: serverFormat, filters: exportFilters }),
      ).unwrap();
      showToast("Export downloaded successfully", "success");
    } catch (err) {
      showToast(err || "Failed to export quotations", "error");
    }
  };

  const clearFilters = () => {
    setSearchInput("");
    dispatch(resetFilters());
  };

  const updateFilter = (key, value) => dispatch(setFilters({ [key]: value }));

  const customerOptions = (options.customers || []).map((c) =>
    typeof c === "string"
      ? { value: c, label: c }
      : { value: String(c.id), label: c.company_name || c.name || `#${c.id}` },
  );

  return (
    <div className="w-full overflow-x-hidden px-2 md:px-4">
      {/* ---- Stats ---- */}
      <div className="stats-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 mb-6">
        <MiniStat label="Total" value={summary.total} icon={FileText} color="blue" />
        <MiniStat label="Draft" value={summary.draft} icon={FileEdit} color="gray" />
        <MiniStat label="Sent" value={summary.sent} icon={SendIcon} color="indigo" />
        <MiniStat label="Accepted" value={summary.accepted} icon={CheckCircle2} color="green" />
        <MiniStat label="Rejected" value={summary.rejected} icon={XOctagon} color="red" />
        <MiniStat label="Total Value" value={formatCurrency(summary.totalValue)} icon={DollarSign} color="purple" />
      </div>

      {/* ---- Header ---- */}
      <div className="flex flex-wrap justify-between items-center mb-4 md:mb-6 gap-3">
        <div>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            Quotations
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {totalCount === 0
              ? "No quotations yet"
              : `${totalCount} ${totalCount === 1 ? "quotation" : "quotations"} in your list`}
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
            onClick={() => navigate("/admin/crm/quotations/new")}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all"
          >
            <Plus size={14} /> Add Quotation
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
              placeholder="Search by number, customer, or opportunity…"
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
                value={filters.status}
                onChange={(v) => updateFilter("status", v)}
                options={options.statuses || []}
              />
              <FilterSelect
                label="Customer"
                value={filters.customer_id}
                onChange={(v) => updateFilter("customer_id", v)}
                options={customerOptions}
              />
            </div>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                {[
                  { label: "Quotation #", cls: "w-[140px]" },
                  { label: "Customer", cls: "w-[22%]" },
                  { label: "Issue Date", cls: "w-[120px]" },
                  { label: "Valid Until", cls: "w-[120px]" },
                  { label: "Amount", cls: "w-[130px]" },
                  { label: "Status", cls: "w-[110px]" },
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
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    Loading quotations…
                  </td>
                </tr>
              ) : normalized.length > 0 ? (
                normalized.map((q) => (
                  <tr
                    key={q.id}
                    onClick={() => navigate(`/admin/crm/quotations/${q.id}`)}
                    className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer group"
                  >
                    <td className="px-3 md:px-4 py-2 md:py-3 text-[11px] font-mono font-semibold text-gray-700 dark:text-gray-300 truncate">
                      {q.quotationNumber}
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">
                      {q.customerName}
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                      {formatDate(q.quotationDate)}
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                      {formatDate(q.validUntil)}
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm font-semibold text-gray-800 dark:text-gray-200 whitespace-nowrap tabular-nums">
                      {formatCurrency(q.grandTotal, q.currency)}
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${statusBadge(
                          q.status,
                        )}`}
                      >
                        {statusLabel(q.status)}
                      </span>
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
                          onClick={() => navigate(`/admin/crm/quotations/${q.id}`)}
                        />
                        <IconAction
                          icon={Pencil}
                          label="Edit"
                          tone="warning"
                          onClick={() => navigate(`/admin/crm/quotations/${q.id}/edit`)}
                        />
                        <IconAction
                          icon={FileDown}
                          label="Download PDF"
                          tone="default"
                          onClick={() => handleDownloadPdf(q)}
                        />
                        {q.status === "draft" && (
                          <IconAction
                            icon={Send}
                            label="Send"
                            tone="indigo"
                            onClick={() => handleSendClick(q)}
                          />
                        )}
                        <IconAction
                          icon={Check}
                          label="Mark Accepted"
                          tone="success"
                          onClick={() => handleMarkStatus(q, "accepted")}
                          disabled={q.status === "accepted" || q.status === "rejected"}
                        />
                        <IconAction
                          icon={XCircle}
                          label="Mark Rejected"
                          tone="danger"
                          onClick={() => handleMarkStatus(q, "rejected")}
                          disabled={q.status === "accepted" || q.status === "rejected"}
                        />
                        <IconAction
                          icon={Trash2}
                          label="Delete"
                          tone="danger"
                          onClick={() => handleDeleteClick(q)}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    No quotations found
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
        title="Delete Quotation"
        message={`Are you sure you want to delete ${pendingDelete?.quotationNumber}? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        loading={submitting}
      />

      <SendQuotationModal
        isOpen={sendOpen}
        onClose={() => {
          setSendOpen(false);
          setPendingSend(null);
        }}
        quotation={pendingSend}
        onSend={handleSendConfirm}
      />

      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        onExport={handleExport}
        title="Export Quotations"
        subtitle="Download the current filtered list"
        totalRecords={totalCount}
        formats={["csv", "xlsx", "pdf"]}
        defaultFormat="xlsx"
      />
    </div>
  );
};

// ---- building blocks (mirror Leads / Opportunities) ----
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

const FilterSelect = ({ label, value, onChange, options = [] }) => (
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
          <option key={o} value={o}>
            {o}
          </option>
        ) : (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ),
      )}
    </select>
  </div>
);

export default Quotations;