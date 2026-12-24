// src/admin/pages/CRM/Activities.jsx
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Plus,
  Search,
  Filter,
  Download,
  Eye,
  Pencil,
  Trash2,
  Check,
  CalendarDays,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  Flag,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  Users,
  FileText,
  Building2,
  Briefcase,
  List,
} from "lucide-react";
import { showToast } from "../../../components/common/Toast";
import Pagination from "../../components/common/Paginations";
import ConfirmModal from "../../components/common/ConfirmModal";
import ActivityModal from "../../components/crm/ActivityModal";
import ExportModal from "../../../components/common/ExportModal";
import ViewActivityModal from "../../components/crm/ViewActivityModal";
import {
  fetchActivities,
  fetchActivityFormOptions,
  createActivity,
  updateActivity,
  deleteActivityApi,
  exportActivities,
  fromActivityApi,
  setCurrentPage,
  setFilters,
  resetFilters,
  fetchActivityEmployees,
  fetchLeadLookup,
  fetchCustomerLookup,
  fetchOpportunityLookup,
} from "../../store/slices/activitySlice";

// ---------- primitives (mirror Leads / Opportunities) ----------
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
const parseDate = (s) => new Date(s);
const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const formatDate = (d) => {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (d) => {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDateTime = (d) => {
  if (!d) return "—";
  return `${formatDate(d)} · ${formatTime(d)}`;
};

const priorityBadge = (priority) => {
  const map = {
    High: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    Medium:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    Low: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  };
  return map[priority] || map.Medium;
};

const statusBadge = (status) => {
  const map = {
    Planned: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    "In Progress":
      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    Completed:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    Overdue: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    Cancelled: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  };
  return map[status] || map.Planned;
};

const typeIcon = (type) => {
  const map = {
    Call: Phone,
    Email: Mail,
    Meeting: Users,
    Task: FileText,
    "Site Visit": Building2,
  };
  return map[type] || FileText;
};

const typeColor = (type) => {
  const map = {
    Call: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
    Email: "bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400",
    Meeting:
      "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400",
    Task: "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400",
    "Site Visit":
      "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400",
  };
  return map[type] || map.Task;
};

const relatedIcon = (relatedToType) => {
  const map = {
    Lead: Users,
    Customer: Building2,
    Opportunity: Briefcase,
    Internal: FileText,
  };
  return map[relatedToType] || FileText;
};

// ---------- component ----------
const Activities = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const linkedOpportunityId = searchParams.get("opportunity");

  const {
    activities = [],
    loading,
    totalCount,
    currentPage,
    perPage,
    filters,
    options,
    submitting,
    employeesLookup = [],
    employeesLookupLoading = false,
    leadsLookup = [],
    leadsLookupLoading = false,
    customersLookup = [],
    customersLookupLoading = false,
    opportunitiesLookup = [],
    opportunitiesLookupLoading = false,
  } = useSelector((state) => state.activities);

  const [searchInput, setSearchInput] = useState(filters.search || "");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [view, setView] = useState("list");

  const [viewOpen, setViewOpen] = useState(false);
  const [viewingActivity, setViewingActivity] = useState(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [prefillDate, setPrefillDate] = useState(null);
  const [prefillRelated, setPrefillRelated] = useState(null);

  const [exportOpen, setExportOpen] = useState(false);

  const today = new Date();
  const [calendarDate, setCalendarDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), today.getDate()),
  );
  const [calendarMode, setCalendarMode] = useState("month");

  useEffect(() => {
    dispatch(fetchActivityFormOptions());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchActivityEmployees());
    dispatch(fetchLeadLookup());
    dispatch(fetchCustomerLookup());
    dispatch(fetchOpportunityLookup());
  }, [dispatch]);

  useEffect(() => {
    if (!linkedOpportunityId) return;
    setEditingActivity(null);
    setPrefillDate(null);
    setPrefillRelated({
      relatedToType: "Opportunity",
      relatedToId: linkedOpportunityId,
    });
    setModalOpen(true);
  }, [linkedOpportunityId]);

  useEffect(() => {
    dispatch(
      fetchActivities({
        page: currentPage,
        perPage,
        search: filters.search,
        type: filters.type,
        status: filters.status,
        priority: filters.priority,
        assigned_to: filters.assigned_to,
        related_type: filters.related_type,
        date_from: filters.date_from,
        date_to: filters.date_to,
        sort_by: filters.sort_by,
        sort_order: filters.sort_order,
      }),
    );
  }, [dispatch, currentPage, perPage, filters]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== filters.search)
        dispatch(setFilters({ search: searchInput }));
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]); // eslint-disable-line

  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));

  const activeFilterCount = useMemo(
    () =>
      ["type", "assigned_to", "priority", "status"].filter((k) => filters[k])
        .length,
    [filters],
  );

  const normalized = useMemo(
    () => (activities || []).map((a) => fromActivityApi(a)),
    [activities],
  );

  const summary = useMemo(() => {
    const now = new Date();
    const todayEnd = new Date(now);
    todayEnd.setHours(23, 59, 59, 999);

    const todays = normalized.filter(
      (a) => a.startAt && isSameDay(parseDate(a.startAt), now),
    );
    const upcoming = normalized.filter(
      (a) =>
        a.startAt && parseDate(a.startAt) > todayEnd && a.status === "Planned",
    );
    const completed = normalized.filter((a) => a.status === "Completed");
    const overdue = normalized.filter((a) => a.status === "Overdue");
    const highPriority = normalized.filter(
      (a) => a.priority === "High" && a.status !== "Completed",
    );

    return {
      today: todays.length,
      upcoming: upcoming.length,
      completed: completed.length,
      overdue: overdue.length,
      highPriority: highPriority.length,
    };
  }, [normalized]);

  const refetchList = () =>
    dispatch(
      fetchActivities({
        page: currentPage,
        perPage,
        search: filters.search,
        type: filters.type,
        status: filters.status,
        priority: filters.priority,
        assigned_to: filters.assigned_to,
        related_type: filters.related_type,
        date_from: filters.date_from,
        date_to: filters.date_to,
        sort_by: filters.sort_by,
        sort_order: filters.sort_order,
      }),
    );

  // ---------- handlers ----------
  const openCreate = (date = null) => {
    setEditingActivity(null);
    setPrefillDate(date);
    setPrefillRelated(null);
    setModalOpen(true);
  };

  const openEdit = (activity) => {
    setEditingActivity(activity);
    setPrefillDate(null);
    setPrefillRelated(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingActivity(null);
    setPrefillDate(null);
    setPrefillRelated(null);
  };

  const openView = (activity) => {
    setViewingActivity(activity);
    setViewOpen(true);
  };
  const closeView = () => {
    setViewOpen(false);
    setViewingActivity(null);
  };
  const handleEditFromView = (activity) => {
    closeView();
    openEdit(activity);
  };

  const handleDeleteClick = (activity) => {
    setPendingDelete(activity);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await dispatch(deleteActivityApi(pendingDelete.id)).unwrap();
      showToast(`Activity "${pendingDelete.title}" deleted`, "success");
      setConfirmOpen(false);
      setPendingDelete(null);
      await refetchList();
    } catch (err) {
      showToast(err || "Failed to delete activity", "error");
    }
  };

  const handleComplete = async (activity) => {
    try {
      await dispatch(
        updateActivity({
          id: activity.id,
          data: {
            title: activity.title,
            type: activity.type,
            relatedToType: activity.relatedToType,
            relatedToId: activity.relatedToId,
            assignedTo: activity.assignedToId || activity.assignedTo,
            startAt: activity.startAt,
            endAt: activity.endAt,
            priority: activity.priority,
            status: "Completed",
            reminder: activity.reminder,
            description: activity.description,
          },
        }),
      ).unwrap();
      showToast(`Marked "${activity.title}" as completed`, "success");
      await refetchList();
    } catch (err) {
      showToast(err || "Failed to update activity", "error");
    }
  };

  const handleModalSubmit = async (payload, isEdit) => {
    try {
      if (isEdit && editingActivity) {
        await dispatch(
          updateActivity({ id: editingActivity.id, data: payload }),
        ).unwrap();
        showToast("Activity updated successfully", "success");
      } else {
        await dispatch(createActivity(payload)).unwrap();
        showToast("Activity created successfully", "success");
      }
      closeModal();
      await refetchList();
    } catch (err) {
      showToast(err || "Failed to save activity", "error");
    }
  };

  const handleExport = async (format) => {
    const exportFilters = {
      search: filters.search,
      type: filters.type,
      status: filters.status,
      priority: filters.priority,
      assigned_to: filters.assigned_to,
      related_type: filters.related_type,
      date_from: filters.date_from,
      date_to: filters.date_to,
    };
    try {
      const serverFormat =
        format === "pdf" ? "pdf" : format === "csv" ? "csv" : "xlsx";
      await dispatch(
        exportActivities({ format: serverFormat, filters: exportFilters }),
      ).unwrap();
      showToast("Export downloaded successfully", "success");
    } catch (err) {
      showToast(err || "Failed to export activities", "error");
    }
  };

  const clearFilters = () => {
    setSearchInput("");
    dispatch(resetFilters());
  };

  const updateFilter = (key, value) => dispatch(setFilters({ [key]: value }));

  const typeOptions = useMemo(
    () =>
      options.activity_types || [
        "Call",
        "Email",
        "Meeting",
        "Task",
        "Site Visit",
      ],
    [options.activity_types],
  );

  const statusOptions = useMemo(
    () =>
      options.statuses || ["Pending", "In Progress", "Completed", "Cancelled"],
    [options.statuses],
  );

  const priorityOptions = useMemo(() => {
    if (options.priority_names?.length > 0) {
      return options.priority_names;
    }
    if (options.priorities?.length > 0) {
      return options.priorities.map((p) => p.name);
    }
    return ["Low", "Medium", "High"];
  }, [options.priority_names, options.priorities]);

  const assignedOptions = useMemo(
    () =>
      (employeesLookup || []).map((e) => ({
        value: String(e.id),
        label: e.name || e.full_name || e.username || `Employee #${e.id}`,
      })),
    [employeesLookup],
  );

  // ---------- calendar helpers ----------
  const navigateCalendar = (dir) => {
    const d = new Date(calendarDate);
    if (calendarMode === "day") d.setDate(d.getDate() + dir);
    else if (calendarMode === "week") d.setDate(d.getDate() + dir * 7);
    else d.setMonth(d.getMonth() + dir);
    setCalendarDate(d);
  };

  const goToday = () => {
    const now = new Date();
    setCalendarDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  };

  const calendarTitle = useMemo(() => {
    if (calendarMode === "day") {
      return calendarDate.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    }
    if (calendarMode === "week") {
      const startOfWeek = new Date(calendarDate);
      startOfWeek.setDate(calendarDate.getDate() - calendarDate.getDay());
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      return `${startOfWeek.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} – ${endOfWeek.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`;
    }
    return calendarDate.toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
    });
  }, [calendarDate, calendarMode]);

  const monthGrid = useMemo(() => {
    if (calendarMode !== "month") return [];
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startDayOfWeek = firstOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startDayOfWeek; i++) {
      cells.push({
        date: new Date(year, month, i - startDayOfWeek + 1),
        inMonth: false,
      });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      cells.push({ date: new Date(year, month, i), inMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const last = cells[cells.length - 1].date;
      const d = new Date(last);
      d.setDate(d.getDate() + 1);
      cells.push({ date: d, inMonth: false });
    }
    return cells;
  }, [calendarDate, calendarMode]);

  const weekDays = useMemo(() => {
    if (calendarMode !== "week") return [];
    const startOfWeek = new Date(calendarDate);
    startOfWeek.setDate(calendarDate.getDate() - calendarDate.getDay());
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      days.push(d);
    }
    return days;
  }, [calendarDate, calendarMode]);

  const dayActivities = (date) =>
    normalized.filter(
      (a) => a.startAt && isSameDay(parseDate(a.startAt), date),
    );

  // ---------- render ----------
  return (
    <div className="w-full overflow-x-hidden px-2 md:px-4">
      {/* ---- Stats ---- */}
      <div className="stats-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4 mb-6">
        <MiniStat
          label="Today's Activities"
          value={summary.today}
          icon={CalendarDays}
          color="blue"
        />
        <MiniStat
          label="Upcoming"
          value={summary.upcoming}
          icon={TrendingUp}
          color="indigo"
        />
        <MiniStat
          label="Completed"
          value={summary.completed}
          icon={CheckCircle2}
          color="green"
        />
        <MiniStat
          label="Overdue"
          value={summary.overdue}
          icon={AlertCircle}
          color="red"
        />
        <MiniStat
          label="High Priority"
          value={summary.highPriority}
          icon={Flag}
          color="amber"
        />
      </div>

      {/* ---- Header ---- */}
      <div className="flex flex-wrap justify-between items-center mb-4 md:mb-6 gap-3">
        <div>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            Activities
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {totalCount === 0
              ? "No activities yet"
              : `${totalCount} ${totalCount === 1 ? "activity" : "activities"} in your schedule`}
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
            onClick={() => openCreate()}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all"
          >
            <Plus size={14} /> Add Activity
          </button>
        </div>
      </div>

      {/* ---- List / Calendar card ---- */}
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
              placeholder="Search by title, related record, or assignee…"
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
              onClick={() => setView("list")}
              className={`px-2.5 py-1.5 text-xs md:text-sm flex items-center gap-1.5 transition-colors ${
                view === "list"
                  ? "bg-green-500 text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
              title="List view"
            >
              <List size={14} />
            </button>
            <button
              onClick={() => setView("calendar")}
              className={`px-2.5 py-1.5 text-xs md:text-sm flex items-center gap-1.5 transition-colors ${
                view === "calendar"
                  ? "bg-green-500 text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
              title="Calendar view"
            >
              <CalendarDays size={14} />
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
                label="Type"
                value={filters.type}
                onChange={(v) => updateFilter("type", v)}
                options={typeOptions}
              />
              <FilterSelect
                label="Assigned To"
                value={filters.assigned_to}
                onChange={(v) => updateFilter("assigned_to", v)}
                options={assignedOptions}
              />
              <FilterSelect
                label="Priority"
                value={filters.priority}
                onChange={(v) => updateFilter("priority", v)}
                options={priorityOptions}
              />
              <FilterSelect
                label="Status"
                value={filters.status}
                onChange={(v) => updateFilter("status", v)}
                options={statusOptions}
              />
            </div>
          </div>
        )}

        {/* ---- LIST VIEW ---- */}
        {view === "list" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] table-fixed border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                  {[
                    { label: "Activity", cls: "w-[28%]" },
                    { label: "Type", cls: "w-[110px]" },
                    { label: "Related To", cls: "w-[16%]" },
                    { label: "Assigned", cls: "w-[12%]" },
                    { label: "Due", cls: "w-[150px]" },
                    { label: "Priority", cls: "w-[90px]" },
                    { label: "Status", cls: "w-[100px]" },
                  ].map((h) => (
                    <th
                      key={h.label}
                      className={`${h.cls} px-3 md:px-4 py-2 md:py-3 text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap`}
                    >
                      {h.label}
                    </th>
                  ))}
                  <th className="w-[140px] px-3 md:px-4 py-2 md:py-3 text-right text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400">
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
                      Loading activities…
                    </td>
                  </tr>
                ) : normalized.length > 0 ? (
                  normalized.map((a) => {
                    const TypeIcon = typeIcon(a.type);
                    const RelatedIcon = relatedIcon(a.relatedToType);
                    return (
                      <tr
                        key={a.id}
                        onClick={() => openView(a)}
                        className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer group"
                      >
                        <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm font-semibold text-gray-800 dark:text-gray-200">
                          <div
                            className="truncate max-w-[280px] md:max-w-[340px]"
                            title={a.title}
                          >
                            {a.title}
                          </div>
                        </td>
                        <td
                          className="px-3 md:px-4 py-2 md:py-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${typeColor(a.type)}`}
                          >
                            <TypeIcon size={11} /> {a.type}
                          </span>
                        </td>
                        <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <RelatedIcon
                              size={12}
                              className="text-gray-400 flex-shrink-0"
                            />
                            <span className="truncate">
                              {a.relatedToLabel || a.relatedToId || "—"}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 truncate">
                          {a.assignedTo || "—"}
                        </td>
                        <td className="px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap tabular-nums">
                          {formatDateTime(a.startAt)}
                        </td>
                        <td className="px-3 md:px-4 py-2 md:py-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${priorityBadge(a.priority)}`}
                          >
                            {a.priority}
                          </span>
                        </td>
                        <td className="px-3 md:px-4 py-2 md:py-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusBadge(a.status)}`}
                          >
                            {a.status}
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
                              onClick={() => openView(a)}
                            />
                            <IconAction
                              icon={Pencil}
                              label="Edit"
                              tone="warning"
                              onClick={() => openEdit(a)}
                            />
                            {a.status !== "Completed" && (
                              <IconAction
                                icon={Check}
                                label="Mark as Completed"
                                tone="success"
                                onClick={() => handleComplete(a)}
                              />
                            )}
                            <IconAction
                              icon={Trash2}
                              label="Delete"
                              tone="danger"
                              onClick={() => handleDeleteClick(a)}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-8 text-center text-gray-500 dark:text-gray-400"
                    >
                      No activities found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ---- CALENDAR VIEW ---- */}
        {view === "calendar" && (
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigateCalendar(-1)}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={goToday}
                  className="px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Today
                </button>
                <button
                  onClick={() => navigateCalendar(1)}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
                <h3 className="text-sm md:text-base font-bold text-gray-800 dark:text-gray-100 ml-2">
                  {calendarTitle}
                </h3>
              </div>
              <div className="inline-flex items-center rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
                {["day", "week", "month"].map((m) => (
                  <button
                    key={m}
                    onClick={() => setCalendarMode(m)}
                    className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                      calendarMode === m
                        ? "bg-green-500 text-white"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {calendarMode === "month" && (
              <div>
                <div className="grid grid-cols-7 bg-gray-50 dark:bg-gray-700/30 border-b border-gray-200 dark:border-gray-700">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                    (d) => (
                      <div
                        key={d}
                        className="px-2 py-2 text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase text-center"
                      >
                        {d}
                      </div>
                    ),
                  )}
                </div>
                <div className="grid grid-cols-7">
                  {monthGrid.map((cell, i) => {
                    const evts = dayActivities(cell.date);
                    const isToday = isSameDay(cell.date, new Date());
                    return (
                      <div
                        key={i}
                        onClick={() => openCreate(cell.date)}
                        className={`min-h-[100px] border-r border-b border-gray-200 dark:border-gray-700/50 p-1.5 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors ${!cell.inMonth ? "bg-gray-50/50 dark:bg-gray-900/20" : ""}`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span
                            className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full ${isToday ? "bg-green-500 text-white" : cell.inMonth ? "text-gray-700 dark:text-gray-300" : "text-gray-400 dark:text-gray-600"}`}
                          >
                            {cell.date.getDate()}
                          </span>
                          {evts.length > 0 && (
                            <span className="text-[9px] font-bold text-gray-400 tabular-nums">
                              {evts.length}
                            </span>
                          )}
                        </div>
                        <div className="space-y-0.5">
                          {evts.slice(0, 3).map((e) => (
                            <div
                              key={e.id}
                              onClick={(ev) => {
                                ev.stopPropagation();
                                openView(e);
                              }}
                              className={`text-[10px] px-1.5 py-0.5 rounded truncate cursor-pointer ${typeColor(e.type)} hover:opacity-80`}
                            >
                              {formatTime(e.startAt)} {e.title}
                            </div>
                          ))}
                          {evts.length > 3 && (
                            <div className="text-[9px] text-gray-400 pl-1">
                              +{evts.length - 3} more
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {calendarMode === "week" && (
              <div className="grid grid-cols-7 divide-x divide-gray-200 dark:divide-gray-700/50">
                {weekDays.map((d, i) => {
                  const evts = dayActivities(d);
                  const isToday = isSameDay(d, new Date());
                  return (
                    <div key={i} className="min-h-[400px] flex flex-col">
                      <div
                        className={`px-2 py-3 text-center border-b border-gray-200 dark:border-gray-700/50 ${isToday ? "bg-green-50 dark:bg-green-900/20" : ""}`}
                      >
                        <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase">
                          {d.toLocaleDateString("en-GB", { weekday: "short" })}
                        </div>
                        <div
                          className={`text-sm font-bold mt-0.5 ${isToday ? "text-green-600 dark:text-green-400" : "text-gray-800 dark:text-gray-200"}`}
                        >
                          {d.getDate()}
                        </div>
                      </div>
                      <div
                        onClick={() => openCreate(d)}
                        className="p-2 space-y-1 flex-1 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors"
                      >
                        {evts.map((e) => (
                          <div
                            key={e.id}
                            onClick={(ev) => {
                              ev.stopPropagation();
                              openView(e);
                            }}
                            className={`text-[11px] px-2 py-1.5 rounded cursor-pointer ${typeColor(e.type)} hover:opacity-80`}
                          >
                            <div className="font-semibold truncate">
                              {e.title}
                            </div>
                            <div className="text-[9px] opacity-80 mt-0.5">
                              {formatTime(e.startAt)} · {e.assignedTo}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {calendarMode === "day" && (
              <div className="p-4">
                <div className="max-w-3xl mx-auto">
                  {dayActivities(calendarDate).length > 0 ? (
                    <div className="space-y-2">
                      {dayActivities(calendarDate)
                        .sort(
                          (a, b) => new Date(a.startAt) - new Date(b.startAt),
                        )
                        .map((e) => {
                          const TypeIcon = typeIcon(e.type);
                          return (
                            <div
                              key={e.id}
                              onClick={() => openView(e)}
                              className="flex items-start gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/20 cursor-pointer transition-colors"
                            >
                              <div
                                className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${typeColor(e.type)}`}
                              >
                                <TypeIcon size={16} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="text-sm font-bold text-gray-800 dark:text-gray-200">
                                    {e.title}
                                  </p>
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${priorityBadge(e.priority)}`}
                                  >
                                    {e.priority}
                                  </span>
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusBadge(e.status)}`}
                                  >
                                    {e.status}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                  {formatTime(e.startAt)} –{" "}
                                  {formatTime(e.endAt)} · {e.assignedTo}
                                </p>
                                {e.description && (
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                                    {e.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <CalendarDays
                        size={40}
                        className="mx-auto text-gray-300 dark:text-gray-600"
                      />
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
                        No activities on {formatDate(calendarDate)}
                      </p>
                      <button
                        onClick={() => openCreate(calendarDate)}
                        className="mt-4 inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all"
                      >
                        <Plus size={13} /> Add Activity
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Pagination */}
      {view === "list" && totalCount > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(p) => dispatch(setCurrentPage(p))}
          totalItems={totalCount}
          itemsPerPage={perPage}
        />
      )}

      {/* Delete confirm */}
      <ConfirmModal
        isOpen={confirmOpen}
        onClose={() => {
          setConfirmOpen(false);
          setPendingDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Activity"
        message={`Are you sure you want to delete "${pendingDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        loading={submitting}
      />

      {/* Add / Edit modal */}
      <ActivityModal
        isOpen={modalOpen}
        onClose={closeModal}
        activity={editingActivity}
        prefillDate={prefillDate}
        prefillRelated={prefillRelated}
        onSubmit={handleModalSubmit}
        submitting={submitting}
        employees={employeesLookup}
        employeesLoading={employeesLookupLoading}
        leads={leadsLookup}
        leadsLoading={leadsLookupLoading}
        customers={customersLookup}
        customersLoading={customersLookupLoading}
        opportunities={opportunitiesLookup}
        opportunitiesLoading={opportunitiesLookupLoading}
      />

      {/* Export */}
      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        onExport={handleExport}
        title="Export Activities"
        subtitle="Download the current filtered list"
        totalRecords={totalCount}
        formats={["csv", "xlsx", "pdf"]}
        defaultFormat="xlsx"
      />

      {/* View activity */}
      <ViewActivityModal
        isOpen={viewOpen}
        onClose={closeView}
        activity={viewingActivity}
        onEdit={handleEditFromView}
        onComplete={handleComplete}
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
      <div className={`text-xl md:text-2xl font-bold ${fg} tabular-nums`}>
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

export default Activities;
